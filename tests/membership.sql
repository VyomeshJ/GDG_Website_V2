-- Use an empty, disposable local Postgres database. All objects and rows roll back.
\set ON_ERROR_STOP on
begin;
create schema neon_auth;
create table neon_auth."user" (
  id uuid primary key, email text not null, "emailVerified" boolean not null, banned boolean
);
\ir ../db/migrations/001_guild.sql

insert into neon_auth."user" (id,email,"emailVerified") values
 ('00000000-0000-4000-8000-000000000001','player@example.invalid',true),
 ('00000000-0000-4000-8000-000000000002','other@example.invalid',true),
 ('00000000-0000-4000-8000-000000000003','admin@example.invalid',false);
insert into guild.guild_admins(email) values ('admin@example.invalid');

do $$ begin
  if has_schema_privilege('public', 'guild', 'USAGE') then raise exception 'Unrestricted schema'; end if;
end $$;
set local role gdg_site;
set local gdg.user_id = '00000000-0000-4000-8000-000000000001';
insert into guild.guild_profiles(first_name,last_name,member_type,duration,discord,experience,interests,engines,familiarity)
  values ('First','Player','new','year','player','No','{Programming}','{Godot}',0);
insert into guild.guild_profiles as p(first_name,last_name,member_type,duration,experience,interests,engines,familiarity)
  values ('Edited','Player','new','year','Yes','{Programming}','{Godot}',3)
  on conflict (user_id) do update set first_name=excluded.first_name where p.member_type=excluded.member_type;
insert into guild.guild_executive_applications(full_name,discord,last_semesters,availability,mondays,roles)
  values ('First Player','player','{"S2 2027"}',0,'No','{"Casual Exec"}');
do $$ begin
  if (select first_name from guild.guild_profiles) is distinct from 'Edited' then raise exception 'Profile edit failed'; end if;
  if exists (select 1 from guild.guild_admins) then raise exception 'Spoofed role'; end if;
  begin
    insert into guild.guild_admins(email) values ('player@example.invalid');
    raise exception 'Role escalation';
  exception when insufficient_privilege then null; end;
  begin
    insert into guild.guild_terms(user_id,basis,amount_cents,starts_on,ends_on)
      values (guild.current_user_id(),'paid',500,'2027-01-01','2027-06-30');
    raise exception 'Self confirmation';
  exception when insufficient_privilege then null; end;
  update guild.guild_executive_applications set status='approved';
  if found then raise exception 'Self approval'; end if;
  begin
    insert into guild.guild_executive_applications(full_name,discord,last_semesters,availability,mondays,roles)
      values ('First Player','player','{"S2 2027"}',0,'No','{"Casual Exec"}');
    raise exception 'Duplicate executive application';
  exception when unique_violation then null; end;
end $$;
set local gdg.user_id = '00000000-0000-4000-8000-000000000002';
do $$ begin
  if exists (select from guild.guild_profiles) or exists (select from guild.guild_terms)
    or exists (select from guild.guild_executive_applications) then raise exception 'Cross-account read'; end if;
  update guild.guild_profiles set first_name='Not mine';
  if found then raise exception 'Cross-account update'; end if;
end $$;
insert into guild.guild_profiles(first_name,last_name,member_type,duration) values ('Second','Player','returning','semester');
set local gdg.user_id = '00000000-0000-4000-8000-000000000003';
do $$ begin
  if exists (select from guild.guild_admins) then raise exception 'Unverified admin'; end if;
end $$;
reset role;
update neon_auth."user" set "emailVerified"=true where email='admin@example.invalid';
set local role gdg_site;
do $$ begin
  if (select count(*) from guild.guild_profiles) <> 2 then raise exception 'Expected both profiles'; end if;
  insert into guild.guild_terms(user_id,basis,amount_cents,starts_on,ends_on)
    values ('00000000-0000-4000-8000-000000000001','paid',900,'2027-01-01','2027-12-31');
  update guild.guild_executive_applications set status='approved';
  if not found then raise exception 'Missing review'; end if;
  begin
    insert into guild.guild_terms(user_id,basis,amount_cents,starts_on,ends_on,note)
      values ('00000000-0000-4000-8000-000000000001','waived',0,'2027-07-01','2027-12-31','Test');
    raise exception 'Overlapping membership';
  exception when exclusion_violation then null; end;
  insert into guild.guild_terms(user_id,basis,amount_cents,starts_on,ends_on,note)
    values ('00000000-0000-4000-8000-000000000001','waived',0,'2028-01-01','2028-06-30','Test');
  update guild.guild_terms set void_reason='Correction' where basis='waived';
  if not exists(select from guild.guild_terms where voided_at is not null and voided_by=guild.current_user_id())
    then raise exception 'Missing correction history'; end if;
end $$;
reset role;
update neon_auth."user" set banned=true where email='admin@example.invalid';
set local role gdg_site;
do $$ begin
  if exists (select from guild.guild_admins) then raise exception 'Banned admin'; end if;
end $$;
set local gdg.user_id = '00000000-0000-4000-8000-000000000001';
do $$ begin
  update guild.guild_terms set void_reason='Not allowed';
  if found then raise exception 'Member edited term'; end if;
  if not exists (select from guild.guild_terms where amount_cents=900 and recorded_by is not null and voided_at is null)
    or not exists (select from guild.guild_executive_applications where status='approved')
    or exists (select from guild.guild_admins) then raise exception 'Review or role failure'; end if;
end $$;
rollback;
