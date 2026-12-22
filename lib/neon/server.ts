import "server-only";
import { neon } from "@neondatabase/serverless";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth, configured } from "./auth";
import type { Profile, Application, Term } from "@/lib/guild/membership";

// Only a server-verified session supplies this ID. Both the role and user ID
// are transaction-local so pooled connections never retain a member's identity.
function memberQuery(userId: string) {
  const sql = neon(process.env.DATABASE_URL!);
  return async function query<T = Record<string, unknown>>(
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<T[]> {
    const rows = await sql.transaction([
      sql`set local role gdg_site`,
      sql`select set_config('gdg.user_id',${userId},true)`,
      sql(strings, ...values),
    ]);
    return rows[2] as T[];
  };
}

export const session = cache(async () => {
  if (!configured || !auth) return null;
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user?.emailVerified) return null;
  const db = memberQuery(user.id);
  const [identity] = await db<{ email: string | null; admin: boolean }>`
    select guild.confirmed_email() as email,exists(select 1 from guild.guild_admins) as admin`;
  if (!identity.email || identity.email !== user.email.toLowerCase())
    return null;
  return { user, db, admin: identity.admin };
});

export async function requireSession(adminOnly = false) {
  const current = await session();
  if (!current) redirect(adminOnly ? "/join?mode=admin" : "/join?mode=signin");
  if (adminOnly && !current.admin) redirect("/account?notice=restricted");
  return current;
}

export const memberData = cache(async (memberId?: string) => {
  const current = await requireSession(Boolean(memberId));
  const id = memberId ?? current.user.id;
  const [data] = await current.db<{
    profile: Profile | null;
    terms: Term[];
    applications: Application[];
  }>`
    select
      (select to_jsonb(p) from guild.guild_profiles p where user_id=${id}) as profile,
      coalesce((select jsonb_agg(t order by starts_on desc) from guild.guild_terms t where user_id=${id}),'[]') as terms,
      coalesce((select jsonb_agg(a order by created_at desc) from guild.guild_executive_applications a where user_id=${id}),'[]') as applications`;
  return { ...current, ...data };
});
