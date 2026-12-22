import test from "node:test";
import assert from "node:assert/strict";
import { membership, nextPeriod, todayNZ } from "../lib/guild/membership.ts";
import {
  cleanAnswers,
  executiveSteps,
  initialAnswers,
  profileSteps,
  validateStep,
} from "../lib/guild/questions.ts";

const term = (starts_on, ends_on, voided_at = null) => ({
  starts_on,
  ends_on,
  voided_at,
});

test("Auckland dates roll over at local midnight even in daylight savings", () => {
  assert.equal(todayNZ(new Date("2026-12-31T11:00:00Z")), "2027-01-01");
  assert.equal(todayNZ(new Date("2027-06-30T11:59:59Z")), "2027-06-30");
});

test("the final day is included and expiry starts the following day", () => {
  const terms = [term("2026-07-01", "2026-12-31")];
  assert.equal(membership(terms, "2026-06-30").status, "Upcoming");
  assert.equal(membership(terms, "2026-12-31").remaining, 1);
  assert.equal(membership(terms, "2027-01-01").status, "Expired");
  assert.equal(membership([], "2027-01-01").status, "Pending");
});

test("only adjacent, valid periods extend a pass", () => {
  const terms = [
    term("2027-07-01", "2027-12-31"),
    term("2027-01-01", "2027-06-30"),
    term("2028-01-01", "2028-06-30", "2026-12-23"),
    term("2028-07-01", "2028-12-31"),
  ];
  const pass = membership(terms, "2027-01-01");
  assert.equal(pass.through, "2027-12-31");
  assert.equal(pass.remaining, 365);
  assert.equal(membership(terms, "2028-01-01").status, "Upcoming");
  assert.equal(membership([terms[2]], "2028-02-01").status, "Pending");
});

test("renewal suggestions account for term breaks and leap years", () => {
  assert.deepEqual(nextPeriod("2026-12-22"), {
    start: "2027-01-01",
    end: "2027-06-30",
  });
  assert.deepEqual(nextPeriod("2027-06-02", undefined, true), {
    start: "2027-07-01",
    end: "2028-06-30",
  });
  assert.deepEqual(nextPeriod("2028-02-29", "2028-06-30"), {
    start: "2028-07-01",
    end: "2028-12-31",
  });
  assert.equal(
    membership([term("2028-01-01", "2028-12-31")], "2028-01-01").remaining,
    366,
  );
});

test("new members can select zero and custom engines, and keep them when editing", () => {
  const answers = {
    first_name: "Jo",
    last_name: "Li",
    experience: "No",
    interests: ["Programming"],
    engines: ["other"],
    engines_other: "PICO-8",
    familiarity: "0",
    duration: "semester",
  };
  const steps = profileSteps(false);
  for (const s of steps) assert.equal(validateStep(s, answers), "");
  const fields = cleanAnswers(steps, answers);
  assert.equal(fields.familiarity, 0);
  assert.deepEqual(fields.engines, ["PICO-8"]);
  assert.deepEqual(cleanAnswers(steps, initialAnswers(steps, fields)), fields);
  assert.ok(validateStep(steps[2], { ...answers, engines: [] }));
  assert.ok(validateStep(steps[2], { ...answers, familiarity: "11" }));
});

test("returning members skip study and experience, extra fields cannot set a role", () => {
  const steps = profileSteps(true);
  assert.equal(steps.length, 2);
  const answers = {
    first_name: "Sam",
    last_name: "Taylor",
    duration: "other",
    duration_other: "One custom period",
    admin: "true",
    email: "unverified@example.invalid",
  };
  for (const s of steps) assert.equal(validateStep(s, answers), "");
  const clean = cleanAnswers(steps, answers);
  assert.equal(clean.duration_other, answers.duration_other);
  assert.ok(!("admin" in clean || "email" in clean || "experience" in clean));
  assert.ok(validateStep(steps[0], { ...answers, student_id: "wrong" }));
});

test("executive applications require a listed or custom role and a Discord handle", () => {
  assert.ok(
    validateStep(executiveSteps[0], {
      full_name: "Sam",
      last_semesters: ["S1 2027"],
    }),
  );
  const answers = { availability: "5", mondays: "No", roles: ["other"] };
  assert.ok(validateStep(executiveSteps[1], answers));
  assert.equal(
    validateStep(executiveSteps[1], { ...answers, roles_other: "Mentor" }),
    "",
  );
});
