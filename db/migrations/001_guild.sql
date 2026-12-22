-- Apply once to a Neon branch with Managed Better Auth enabled.
-- The app sets the verified user ID inside a single transaction, then runs
-- the request as an unprivileged role. No browser can open a DB connection.
create extension if not exists btree_gist;
create schema guild;
revoke all on schema guild from public;
do $$ begin
  if not exists (select from pg_roles where rolname='gdg_site') then
    create role gdg_site nologin noinherit;
  elsif exists (select from pg_roles where rolname='gdg_site'
    and (rolcanlogin or rolbypassrls or rolsuper or rolcreaterole)) then
    raise exception 'Unexpected privileges on gdg_site';
  end if;
end $$;
grant gdg_site to current_user;
grant usage on schema guild to gdg_site;

create table guild.guild_admins (
  email text primary key check (email = lower(btrim(email)) and email <> ''),
  created_at timestamptz not null default now()
);

-- Look up the current address, so an old token cannot retain access after
-- an email change. This helper never accepts a user ID from the caller.
create function guild.current_user_id() returns uuid
language sql stable security invoker set search_path = '' as $$
  select nullif(current_setting('gdg.user_id',true),'')::uuid;
$$;
revoke all on function guild.current_user_id() from public;
grant execute on function guild.current_user_id() to gdg_site;

create function guild.confirmed_email() returns text
language sql stable security definer set search_path = '' as $$
  select lower(email) from neon_auth."user" u
  where id = (select guild.current_user_id()) and "emailVerified" is true
    and not coalesce((to_jsonb(u)->>'banned')::boolean,false);
$$;
revoke all on function guild.confirmed_email() from public, gdg_site;
grant execute on function guild.confirmed_email() to gdg_site;

create table guild.guild_profiles (
  user_id uuid primary key default guild.current_user_id() references neon_auth."user"(id) on delete cascade,
  email text not null default guild.confirmed_email(),
  member_type text not null check (member_type in ('new','returning')),
  first_name text not null check (length(btrim(first_name)) between 1 and 80),
  last_name text not null check (length(btrim(last_name)) between 1 and 80),
  discord varchar(100) not null default '',
  upi varchar(30) not null default '',
  student_id varchar(20) not null default '' check (student_id ~ '^[0-9]*$'),
  study text[] not null default '{}',
  year_of_study varchar(160) not null default '',
  interests text[] not null default '{}',
  experience text check (experience in ('Yes','No')),
  experience_detail varchar(2000) not null default '',
  engines text[] not null default '{}',
  familiarity smallint check (familiarity between 0 and 10),
  duration text not null check (duration in ('semester','year','other')),
  duration_other varchar(160) not null default '',
  check (duration <> 'other' or length(btrim(duration_other)) > 0),
  studying_next_year text check (studying_next_year in ('Yes','No','Maybe')),
  comments varchar(2000) not null default '',
  created_at timestamptz not null default now(),
  check (member_type = 'returning' or
    (cardinality(interests) > 0 and experience is not null and
     cardinality(engines) > 0 and familiarity is not null)),
  check (octet_length(study::text) + octet_length(engines::text) +
         octet_length(interests::text) < 8000)
);

-- A registrar records an existing membership. No checkout, bank details or
-- self-reported payments. Historical periods survive renewals and corrections.
create table guild.guild_terms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references guild.guild_profiles(user_id) on delete cascade,
  basis text not null check (basis in ('paid','waived')),
  amount_cents integer not null check (
    (basis = 'paid' and amount_cents between 1 and 1000000) or
    (basis = 'waived' and amount_cents = 0)),
  starts_on date not null check (starts_on >= '2020-01-01'),
  ends_on date not null check (ends_on >= starts_on and ends_on <= '2100-12-31'),
  note varchar(500) not null default '',
  recorded_by uuid default guild.current_user_id() references neon_auth."user"(id) on delete set null,
  created_at timestamptz not null default now(),
  void_reason varchar(500) check (length(btrim(void_reason)) > 0),
  voided_at timestamptz,
  voided_by uuid references neon_auth."user"(id) on delete set null,
  exclude using gist (user_id with =, daterange(starts_on, ends_on, '[]') with &&)
    where (voided_at is null)
);
create index guild_terms_member on guild.guild_terms(user_id, ends_on desc);
create index guild_terms_registrar on guild.guild_terms(recorded_by);
create index guild_terms_voided_by on guild.guild_terms(voided_by);

create table guild.guild_executive_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default guild.current_user_id() references guild.guild_profiles(user_id) on delete cascade,
  full_name text not null check (length(btrim(full_name)) between 1 and 160),
  upi varchar(30) not null default '',
  discord text not null check (length(btrim(discord)) between 1 and 100),
  contact varchar(200) not null default '',
  last_semesters text[] not null check (cardinality(last_semesters) > 0),
  availability smallint not null check (availability between 0 and 10),
  mondays text not null check (length(btrim(mondays)) between 1 and 160),
  skills text[] not null default '{}',
  roles text[] not null check (cardinality(roles) > 0),
  motivation varchar(2000) not null default '',
  clubs varchar(2000) not null default '',
  comments varchar(2000) not null default '',
  status text not null default 'pending' check (status in ('pending','approved','declined')),
  review_note varchar(500) not null default '',
  reviewed_at timestamptz,
  reviewed_by uuid references neon_auth."user"(id) on delete set null,
  created_at timestamptz not null default now(),
  check (octet_length(last_semesters::text) + octet_length(roles::text) +
         octet_length(skills::text) < 8000)
);
create unique index guild_one_open_application on guild.guild_executive_applications(user_id)
  where status in ('pending','approved');
create index guild_applications_member on guild.guild_executive_applications(user_id, created_at desc);
create index guild_applications_reviewer on guild.guild_executive_applications(reviewed_by);

-- The invoker is already subject to the grants and policies below.
create function guild.guild_review() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_table_name = 'guild_terms' then
    if old.voided_at is not null or new.void_reason is null then
      raise exception 'A correction requires a reason and an active record';
    end if;
    new.voided_by := guild.current_user_id();
    new.voided_at := now();
  else
    if old.status <> 'pending' or new.status not in ('approved','declined') then
      raise exception 'Application already reviewed';
    end if;
    new.reviewed_by := guild.current_user_id();
    new.reviewed_at := now();
  end if;
  return new;
end;
$$;
revoke all on function guild.guild_review() from public, gdg_site;
create trigger guild_term_correction before update on guild.guild_terms
  for each row execute function guild.guild_review();
create trigger guild_application_review before update on guild.guild_executive_applications
  for each row execute function guild.guild_review();

alter table guild.guild_admins enable row level security;
alter table guild.guild_profiles enable row level security;
alter table guild.guild_terms enable row level security;
alter table guild.guild_executive_applications enable row level security;

revoke all on guild.guild_admins, guild.guild_profiles, guild.guild_terms,
  guild.guild_executive_applications from public, gdg_site;
grant select on guild.guild_admins, guild.guild_profiles, guild.guild_terms,
  guild.guild_executive_applications to gdg_site;
grant insert (user_id, member_type, first_name, last_name, discord, upi, student_id, study,
  year_of_study, interests, experience, experience_detail, engines, familiarity, duration, duration_other, studying_next_year, comments),
  update (member_type, first_name, last_name, discord, upi, student_id, study,
  year_of_study, interests, experience, experience_detail, engines, familiarity, duration, duration_other, studying_next_year, comments)
  on guild.guild_profiles to gdg_site;
grant insert (user_id, basis, amount_cents, starts_on, ends_on, note),
  update (void_reason) on guild.guild_terms to gdg_site;
grant insert (full_name, upi, discord, contact, last_semesters, availability, mondays, skills,
  roles, motivation, clubs, comments), update (status, review_note)
  on guild.guild_executive_applications to gdg_site;

create policy own_admin_role on guild.guild_admins for select to gdg_site
  using (email = (select guild.confirmed_email()));
create policy read_profile on guild.guild_profiles for select to gdg_site
  using (user_id = (select guild.current_user_id()) or exists (select 1 from guild.guild_admins));
create policy create_profile on guild.guild_profiles for insert to gdg_site
  with check (user_id = (select guild.current_user_id()));
create policy edit_profile on guild.guild_profiles for update to gdg_site
  using (user_id = (select guild.current_user_id())) with check (user_id = (select guild.current_user_id()));
create policy read_term on guild.guild_terms for select to gdg_site
  using (user_id = (select guild.current_user_id()) or exists (select 1 from guild.guild_admins));
create policy record_term on guild.guild_terms for insert to gdg_site
  with check (exists (select 1 from guild.guild_admins));
create policy correct_term on guild.guild_terms for update to gdg_site
  using (exists (select 1 from guild.guild_admins)) with check (exists (select 1 from guild.guild_admins));
create policy read_application on guild.guild_executive_applications for select to gdg_site
  using (user_id = (select guild.current_user_id()) or exists (select 1 from guild.guild_admins));
create policy submit_application on guild.guild_executive_applications for insert to gdg_site
  with check (user_id = (select guild.current_user_id()) and status = 'pending');
create policy review_application on guild.guild_executive_applications for update to gdg_site
  using (exists (select 1 from guild.guild_admins)) with check (exists (select 1 from guild.guild_admins));
