import { requireSession } from "@/lib/neon/server";
import { membership, todayNZ, type Term } from "@/lib/guild/membership";
import { Notice, Topbar } from "@/components/guild/Shared";
import Roster from "@/components/guild/Roster";
export const metadata = { title: "Council" };

type Row = {
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  discord: string;
  upi: string;
  guild_terms: Pick<
    Term,
    "starts_on" | "ends_on" | "basis" | "amount_cents" | "voided_at"
  >[];
  review: boolean;
};

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { db } = await requireSession(true);
  const today = todayNZ();
  const data = await db<Row>`
    select p.user_id,p.first_name,p.last_name,p.email,p.discord,p.upi,
      coalesce((select jsonb_agg(jsonb_build_object('starts_on',t.starts_on,'ends_on',t.ends_on,
        'basis',t.basis,'amount_cents',t.amount_cents,'voided_at',t.voided_at))
        from guild.guild_terms t where t.user_id=p.user_id),'[]') as guild_terms,
      exists(select 1 from guild.guild_executive_applications a where a.user_id=p.user_id and a.status='pending') as review
    from guild.guild_profiles p order by p.created_at desc,p.user_id`;
  const members = data.map(({ guild_terms: terms, ...member }) => {
    const { status, term, through } = membership(terms, today);
    return {
      ...member,
      status,
      through,
      basis: term?.basis,
      amount: term?.amount_cents,
    };
  });
  return (
    <div className="g-admin">
      <Topbar back="/account" />
      <Notice code={(await searchParams).notice} />
      <div className="g-kicker">Council dashboard</div>
      <h1>Members</h1>
      <Roster members={members} />
    </div>
  );
}
