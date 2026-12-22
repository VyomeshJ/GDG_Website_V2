"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/neon/server";
import {
  cleanAnswers,
  executiveSteps,
  profileSteps,
  validateStep,
} from "@/lib/guild/questions";

const answerSchema = z.record(
  z.string().max(60),
  z.union([z.string().max(2000), z.array(z.string().max(160)).max(25)]),
);

export async function saveForm(
  type: "new" | "returning" | "executive",
  raw: unknown,
  apply: boolean,
) {
  const { db } = await requireSession();
  const parsed = answerSchema.safeParse(raw);
  if (!parsed.success || !["new", "returning", "executive"].includes(type))
    return "Please check the length of your answers.";
  const answers = parsed.data;
  const steps =
    type === "executive" ? executiveSteps : profileSteps(type === "returning");
  for (const step of steps) {
    const error = validateStep(step, answers);
    if (error) return error;
    for (const q of step.questions) {
      if (q.other && String(answers[q.name + "_other"] ?? "").length > 160)
        return "Please shorten your Other answer.";
    }
  }
  const f = cleanAnswers(steps, answers);
  try {
    if (type === "executive") {
      await db`insert into guild.guild_executive_applications
        (full_name,upi,discord,contact,last_semesters,availability,mondays,skills,roles,motivation,clubs,comments)
        values (${f.full_name},${f.upi},${f.discord},${f.contact},${f.last_semesters},${f.availability},
                ${f.mondays},${f.skills},${f.roles},${f.motivation},${f.clubs},${f.comments})`;
    } else {
      const rows = await db`insert into guild.guild_profiles as p
        (member_type,first_name,last_name,discord,upi,student_id,study,year_of_study,interests,experience,
         experience_detail,engines,familiarity,duration,duration_other,studying_next_year,comments)
        values (${type},${f.first_name},${f.last_name},${f.discord},${f.upi},${f.student_id},${f.study ?? []},
          ${f.year_of_study ?? ""},${f.interests ?? []},${f.experience ?? null},${f.experience_detail ?? ""},
          ${f.engines ?? []},${f.familiarity ?? null},${f.duration},${f.duration_other},${f.studying_next_year},${f.comments})
        on conflict(user_id) do update set
          first_name=excluded.first_name,last_name=excluded.last_name,discord=excluded.discord,upi=excluded.upi,
          student_id=excluded.student_id,study=excluded.study,year_of_study=excluded.year_of_study,
          interests=excluded.interests,experience=excluded.experience,experience_detail=excluded.experience_detail,
          engines=excluded.engines,familiarity=excluded.familiarity,duration=excluded.duration,
          duration_other=excluded.duration_other,studying_next_year=excluded.studying_next_year,comments=excluded.comments
        where p.member_type=excluded.member_type returning user_id`;
      if (!rows.length) return "Your profile has changed. Refresh to load it.";
    }
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "23505") return "You already have an application on file.";
    if (code === "23503") return "Complete your member profile first.";
    return "Couldn’t save those details. Check your answers and try again.";
  }
  return {
    destination:
      type === "executive"
        ? "/account?notice=applied"
        : apply
          ? "/account/executive"
          : "/account?notice=saved",
  };
}

const termSchema = z.object({
  user_id: z.uuid(),
  basis: z.enum(["paid", "waived"]),
  starts_on: z.iso.date(),
  ends_on: z.iso.date(),
  amount: z.string().regex(/^\d{1,5}(\.\d{1,2})?$/),
  note: z.string().trim().max(500),
});
export async function recordTerm(form: FormData) {
  const { db } = await requireSession(true);
  const parsed = termSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/admin?notice=invalid");
  const { amount, ...term } = parsed.data;
  const cents = Math.round(Number(amount) * 100);
  if (
    term.starts_on > term.ends_on ||
    (term.basis === "waived") !== (cents === 0) ||
    cents > 1000000
  )
    redirect("/admin/" + term.user_id + "?notice=invalid");
  let notice = "recorded";
  try {
    await db`insert into guild.guild_terms (user_id,basis,amount_cents,starts_on,ends_on,note)
      values (${term.user_id},${term.basis},${cents},${term.starts_on},${term.ends_on},${term.note})`;
  } catch (error) {
    notice =
      (error as { code?: string }).code === "23P01" ? "overlap" : "invalid";
  }
  redirect("/admin/" + term.user_id + "?notice=" + notice);
}

export async function review(form: FormData) {
  const { db } = await requireSession(true);
  const parsed = z
    .object({
      user_id: z.uuid(),
      id: z.uuid(),
      decision: z.enum(["void", "approved", "declined"]),
      note: z.string().trim().max(500),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/admin?notice=invalid");
  const { user_id, id, decision, note } = parsed.data;
  if (decision === "void" && !note)
    redirect("/admin/" + user_id + "?notice=invalid");
  let changed = false;
  try {
    const rows =
      decision === "void"
        ? await db`update guild.guild_terms set void_reason=${note}
        where user_id=${user_id} and id=${id} and voided_at is null returning id`
        : await db`update guild.guild_executive_applications set status=${decision},review_note=${note}
        where user_id=${user_id} and id=${id} and status='pending' returning id`;
    changed = rows.length === 1;
  } catch {
    changed = false;
  }
  redirect(
    "/admin/" + user_id + "?notice=" + (changed ? "reviewed" : "invalid"),
  );
}
