import { notFound } from "next/navigation";
import { z } from "zod";
import { review } from "../../actions";
import { memberData } from "@/lib/neon/server";
import {
  membership,
  formatDate,
  todayNZ,
  durationLabel,
} from "@/lib/guild/membership";
import { Notice, Topbar, TermRow } from "@/components/guild/Shared";
import { executiveSteps, profileSteps, type Step } from "@/lib/guild/questions";
import RecordTerm, { Submit } from "@/components/guild/RecordTerm";

export const metadata = { title: "Member record" };
function Answers({
  steps,
  source,
}: {
  steps: Step[];
  source: Record<string, unknown>;
}) {
  return (
    <dl className="g-answers">
      {steps
        .flatMap((step) => step.questions)
        .map((q) => {
          const value = source[q.name];
          if (
            value == null ||
            value === "" ||
            (Array.isArray(value) && !value.length) ||
            q.name === "duration"
          )
            return null;
          return (
            <div key={q.name}>
              <dt>{q.label}</dt>
              <dd>
                {Array.isArray(value) ? value.join(", ") : String(value)}
                {q.kind === "scale" ? "/10" : ""}
              </dd>
            </div>
          );
        })}
    </dl>
  );
}
export default async function MemberRecord({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { profile, terms, applications } = await memberData(id);
  if (!profile) notFound();
  const today = todayNZ();
  const pass = membership(terms, today);
  return (
    <div className="g-record">
      <Topbar back="/admin" />
      <Notice code={(await searchParams).notice} />
      <h1>
        {profile.first_name} {profile.last_name}
      </h1>
      <p>
        <a href={"mailto:" + profile.email}>{profile.email}</a>
      </p>
      <p className="muted">
        {profile.member_type === "new" ? "New member" : "Returning member"} ·{" "}
        {pass.status} · Requested {durationLabel(profile).toLowerCase()}
      </p>
      <div className="g-dashboard-grid">
        <div>
          <section className="g-panel">
            <h2>Membership history</h2>
            {!terms.length && <p>No periods recorded.</p>}
            {terms.map((term) => (
              <div key={term.id}>
                <TermRow term={term} />
                {!term.voided_at && (
                  <details>
                    <summary>Correct this period</summary>
                    <form action={review} className="g-stack">
                      <input type="hidden" name="user_id" value={id} />
                      <input type="hidden" name="id" value={term.id} />
                      <label className="g-field">
                        Reason shown to the member
                        <input required name="note" maxLength={500} />
                      </label>
                      <p>
                        This voids the period and keeps its history. Record
                        corrected dates separately.
                      </p>
                      <Submit decision="void" secondary>
                        Void period
                      </Submit>
                    </form>
                  </details>
                )}
              </div>
            ))}
          </section>
          {applications.map((a) => (
            <section key={a.id} className="g-panel">
              <div className="g-row">
                <h2>Executive application</h2>
                <span className="g-status">{a.status}</span>
              </div>
              <p>Submitted {formatDate(a.created_at)}</p>
              <Answers steps={executiveSteps} source={a} />
              {a.status === "pending" ? (
                <form className="g-stack" action={review}>
                  <input type="hidden" name="user_id" value={id} />
                  <input type="hidden" name="id" value={a.id} />
                  <label className="g-field">
                    Message for applicant
                    <textarea name="note" rows={2} maxLength={500} />
                  </label>
                  <p>
                    Approval does not grant admin permissions or waive fees.
                  </p>
                  <div className="actions">
                    <Submit decision="approved">Approve</Submit>
                    <Submit decision="declined" secondary>
                      Decline
                    </Submit>
                  </div>
                </form>
              ) : (
                <p>{a.review_note}</p>
              )}
            </section>
          ))}
          <section className="g-panel">
            <h2>Member profile</h2>
            <Answers
              steps={profileSteps(profile.member_type === "returning")}
              source={profile}
            />
          </section>
        </div>
        <RecordTerm
          key={pass.latest?.id ?? "first"}
          id={id}
          today={today}
          previousEnd={pass.latest?.ends_on}
          fullYear={profile.duration === "year"}
        />
      </div>
    </div>
  );
}
