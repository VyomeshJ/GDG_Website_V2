"use client";

import { useEffect, useState, useRef, type FormEvent } from "react";
import Link from "next/link";
import { saveForm } from "@/app/(guild)/actions";
import {
  profileSteps,
  executiveSteps,
  initialAnswers,
  validateStep,
  displayChoice,
  type Question,
  type Answers,
  type Answer,
} from "@/lib/guild/questions";
import type { Profile } from "@/lib/guild/membership";

type FormType = "new" | "returning" | "executive";
type Draft = { type: FormType; step: number; answers: Answers; apply: boolean };
function Field({
  q,
  answers,
  set,
}: {
  q: Question;
  answers: Answers;
  set: (key: string, value: Answer) => void;
}) {
  const value = answers[q.name] ?? "";
  const list = Array.isArray(value) ? value : [];
  const options =
    q.kind === "scale"
      ? Array.from({ length: 11 }, (_, i) => String(i))
      : [...(q.options ?? []), ...(q.other ? ["other"] : [])];
  const text = Array.isArray(value) ? "" : value;
  const label = (
    <>
      {q.label}
      {q.required ? (
        <span className="g-accent"> *</span>
      ) : (
        <small> (optional)</small>
      )}
    </>
  );
  const helper = q.help && <span className="g-help">{q.help}</span>;
  const other = q.other && (list.includes("other") || text === "other") && (
    <label className="g-field">
      Please specify
      <input
        type="text"
        aria-label={"Other answer for " + q.label}
        maxLength={160}
        required
        value={answers[q.name + "_other"] ?? ""}
        onChange={(e) => set(q.name + "_other", e.target.value)}
      />
    </label>
  );
  if (q.kind === "multiple" || q.kind === "radio" || q.kind === "scale") {
    return (
      <fieldset className="g-field g-wide">
        <legend>{label}</legend>
        {helper}
        <div
          className={
            q.kind === "scale"
              ? "g-scale"
              : q.kind === "multiple"
                ? "g-choices"
                : "g-choices g-radio"
          }
        >
          {options.map((option) => {
            const multi = q.kind === "multiple";
            const chosen = multi ? list.includes(option) : text === option;
            return (
              <label key={option} data-selected={chosen}>
                <input
                  name={q.name}
                  type={multi ? "checkbox" : "radio"}
                  className={q.kind === "scale" ? "sr-only" : ""}
                  checked={chosen}
                  value={option}
                  required={!multi && q.required}
                  onChange={() =>
                    set(
                      q.name,
                      multi
                        ? chosen
                          ? list.filter((v) => v !== option)
                          : [...list, option]
                        : option,
                    )
                  }
                />
                {displayChoice(q, option)}
              </label>
            );
          })}
        </div>
        {q.ends && (
          <div className="g-ends">
            <span>{q.ends[0]}</span>
            <span>{q.ends[1]}</span>
          </div>
        )}
        {other}
      </fieldset>
    );
  }
  if (q.kind === "select")
    return (
      <div className="g-field g-wide">
        <label htmlFor={q.name}>{label}</label>
        {helper}
        <select
          id={q.name}
          required={q.required}
          value={text}
          onChange={(e) => set(q.name, e.target.value)}
        >
          <option value="">Choose an option</option>
          {options.map((o) => (
            <option key={o} value={o}>
              {displayChoice(q, o)}
            </option>
          ))}
        </select>
        {other}
      </div>
    );
  return (
    <label
      className={
        "g-field " +
        (q.kind === "textarea" || q.help || q.name === "contact"
          ? "g-wide"
          : "")
      }
    >
      <span>{label}</span>
      {helper}
      {q.kind === "textarea" ? (
        <textarea
          required={q.required}
          maxLength={2000}
          rows={3}
          value={text}
          onChange={(e) => set(q.name, e.target.value)}
        />
      ) : (
        <input
          type="text"
          autoComplete={
            q.name === "first_name"
              ? "given-name"
              : q.name === "last_name"
                ? "family-name"
                : q.name === "full_name"
                  ? "name"
                  : "off"
          }
          required={q.required}
          inputMode={q.name === "student_id" ? "numeric" : undefined}
          maxLength={q.limit ?? 160}
          placeholder={q.placeholder}
          value={text}
          onChange={(e) => set(q.name, e.target.value)}
        />
      )}
    </label>
  );
}

export default function Questionnaire({
  userId,
  profile,
  initial,
  executive = false,
  applyAfter = false,
}: {
  userId: string;
  profile: Profile | null;
  initial: FormType;
  executive?: boolean;
  applyAfter?: boolean;
}) {
  const key = "gdg-draft-" + userId + (executive ? "-exec" : "-member");
  const [draft, setDraft] = useState<Draft>(() => ({
    type: initial,
    step: 0,
    apply: applyAfter,
    answers: profile
      ? initialAnswers(
          executive ? executiveSteps : profileSteps(initial === "returning"),
          executive
            ? {
                full_name: profile.first_name + " " + profile.last_name,
                upi: profile.upi,
                discord: profile.discord,
              }
            : profile,
        )
      : {},
  }));
  const [resume, setResume] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const { type, step, answers, apply } = draft;
  const steps = executive ? executiveSteps : profileSteps(type === "returning");
  const current = steps[step];
  const last = step === steps.length - 1;
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(key);
      if (!stored) return;
      const saved: Draft = JSON.parse(stored);
      const count = executive
        ? executiveSteps.length
        : profileSteps(saved.type === "returning").length;
      if (
        saved.step >= 0 &&
        saved.step < count &&
        (saved.type === "executive") === executive &&
        saved.answers
      )
        queueMicrotask(() => setResume(saved));
    } catch {
      /* Drafts are optional in private browsing. */
    }
  }, [key, executive]);
  function update(change: Partial<Draft>) {
    const next = { ...draft, ...change };
    setDraft(next);
    setError("");
    setResume(null);
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* Keep in-memory answers. */
    }
  }
  function move(index: number) {
    update({ step: index });
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      headingRef.current?.focus({ preventScroll: true }),
    );
  }
  function report(message: string) {
    setError(message);
    requestAnimationFrame(() => errorRef.current?.focus());
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    const problem = validateStep(current, answers);
    if (problem) return report(problem);
    if (!last) return move(step + 1);
    setPending(true);
    try {
      const result = await saveForm(type, answers, apply);
      if (typeof result === "string") {
        setPending(false);
        return report(result);
      }
      try {
        sessionStorage.removeItem(key);
      } catch {}
      window.location.assign(result.destination);
    } catch {
      setPending(false);
      report("We couldn’t save your answers. Please try again.");
    }
  }
  return (
    <section className="g-narrow">
      <div className="g-row g-formhead">
        <Link href="/account" className="g-link">
          My account
        </Link>
        <span className="muted">
          {executive
            ? "Executive team · 2027"
            : profile
              ? "Edit profile"
              : "Member registration"}{" "}
          · Step {step + 1} of {steps.length}
        </span>
      </div>
      <form method="post" className="g-wizard" onSubmit={submit}>
        <h1 tabIndex={-1} ref={headingRef}>
          {current.title}
        </h1>
        {current.intro && <p>{current.intro}</p>}
        {resume && (
          <div className="g-notice g-row">
            You have a saved draft in this tab.
            <button
              type="button"
              className="g-link"
              onClick={() => {
                update(resume);
                requestAnimationFrame(() => headingRef.current?.focus());
              }}
            >
              Resume
            </button>
            <button
              type="button"
              className="g-link"
              onClick={() => {
                sessionStorage.removeItem(key);
                setResume(null);
              }}
            >
              Discard
            </button>
          </div>
        )}
        {!executive && !profile && step === 0 && (
          <fieldset className="g-track">
            <legend className="sr-only">Membership type</legend>
            <div className="g-radio g-choices">
              {(["new", "returning"] as const).map((t) => (
                <label key={t} data-selected={type === t}>
                  <input
                    type="radio"
                    name="member-type"
                    checked={type === t}
                    onChange={() => update({ type: t })}
                  />
                  {t === "new" ? "New member" : "Returning member"}
                </label>
              ))}
            </div>
            <label className="g-apply">
              <input
                type="checkbox"
                checked={apply}
                onChange={(e) => update({ apply: e.target.checked })}
              />{" "}
              I’d also like to apply for the executive team.
            </label>
          </fieldset>
        )}
        <div className="g-fields" key={step}>
          {current.questions.map((q) => (
            <Field
              key={q.name}
              q={q}
              answers={answers}
              set={(key, value) =>
                update({ answers: { ...answers, [key]: value } })
              }
            />
          ))}
        </div>
        {error && (
          <p className="g-alert" role="alert" tabIndex={-1} ref={errorRef}>
            {error}
          </p>
        )}
        <div className="g-row g-formfoot">
          {step > 0 ? (
            <button
              type="button"
              className="g-link"
              disabled={pending}
              onClick={() => move(step - 1)}
            >
              Back
            </button>
          ) : (
            <small>* Required fields</small>
          )}
          <button className="g-btn" type="submit" disabled={pending}>
            {pending
              ? "Saving…"
              : !last
                ? "Continue"
                : executive
                  ? "Submit application"
                  : apply
                    ? "Save and apply"
                    : "Save profile"}
          </button>
        </div>
        <small className="g-privacy">
          Only you and authorised council members can see your answers. Drafts
          stay in this tab until you submit or sign out.
        </small>
      </form>
    </section>
  );
}
