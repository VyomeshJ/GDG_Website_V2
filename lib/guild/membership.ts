export type Profile = {
  user_id: string;
  email: string;
  member_type: "new" | "returning";
  first_name: string;
  last_name: string;
  discord: string;
  upi: string;
  student_id: string;
  study: string[];
  year_of_study: string;
  interests: string[];
  experience: "Yes" | "No" | null;
  experience_detail: string;
  engines: string[];
  familiarity: number | null;
  studying_next_year: "Yes" | "No" | "Maybe" | null;
  duration: "semester" | "year" | "other";
  duration_other: string;
  comments: string;
  created_at: string;
};

export type Term = {
  id: string;
  user_id: string;
  basis: "paid" | "waived";
  amount_cents: number;
  starts_on: string;
  ends_on: string;
  note: string;
  voided_at: string | null;
  void_reason: string | null;
  created_at: string;
};

export type Application = {
  id: string;
  user_id: string;
  full_name: string;
  upi: string;
  discord: string;
  contact: string;
  last_semesters: string[];
  availability: number;
  mondays: string;
  skills: string[];
  roles: string[];
  motivation: string;
  clubs: string;
  comments: string;
  status: "pending" | "approved" | "declined";
  review_note: string;
  created_at: string;
};

export function todayNZ(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Pacific/Auckland",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-NZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: iso.length === 10 ? "UTC" : "Pacific/Auckland",
  }).format(new Date(iso));
}

export function money(cents: number) {
  return new Intl.NumberFormat("en-NZ", {
    style: "currency",
    currency: "NZD",
  }).format(cents / 100);
}

export function durationLabel(
  profile: Pick<Profile, "duration" | "duration_other">,
) {
  if (profile.duration === "other") return profile.duration_other;
  return profile.duration === "year" ? "Two semesters" : "One semester";
}

const day = 86400000;
function after(date: string) {
  return new Date(Date.parse(date) + day).toISOString().slice(0, 10);
}

export function membership<
  T extends Pick<Term, "starts_on" | "ends_on" | "voided_at">,
>(terms: T[], today = todayNZ()) {
  const sorted = terms
    .filter((t) => !t.voided_at)
    .sort((a, b) => a.starts_on.localeCompare(b.starts_on));
  const current = sorted.find(
    (t) => t.starts_on <= today && today <= t.ends_on,
  );
  const next = sorted.find((t) => t.starts_on > today);
  const term = current ?? next ?? sorted.at(-1);
  const status = current
    ? "Active"
    : next
      ? "Upcoming"
      : term
        ? "Expired"
        : "Pending";
  let through = term?.ends_on;
  // Consecutive renewals extend a pass. Gaps must never grant membership.
  if (through && (current || next)) {
    for (const candidate of sorted) {
      if (candidate.starts_on === after(through)) through = candidate.ends_on;
    }
  }
  const total =
    term && through
      ? (Date.parse(through) - Date.parse(term.starts_on)) / day + 1
      : 0;
  const remaining =
    current && through
      ? (Date.parse(through) - Date.parse(today)) / day + 1
      : 0;
  return { status, term, through, remaining, total, latest: sorted.at(-1) };
}

export function nextPeriod(today: string, previousEnd?: string, year = false) {
  const month = today.slice(5, 7);
  // During the June and December breaks, suggest the upcoming half-year.
  const suggested =
    month === "12"
      ? Number(today.slice(0, 4)) + 1 + "-01-01"
      : today.slice(0, 4) + (month < "06" ? "-01-01" : "-07-01");
  const start =
    previousEnd && previousEnd >= today ? after(previousEnd) : suggested;
  return { start, end: periodEnd(start, year) };
}

export function periodEnd(start: string, year: boolean) {
  const end = new Date(start);
  const targetMonth = end.getUTCMonth() + (year ? 12 : 6);
  const date = end.getUTCDate();
  end.setUTCMonth(targetMonth, 1);
  const last = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0),
  ).getUTCDate();
  end.setUTCDate(Math.min(date, last) - 1);
  return end.toISOString().slice(0, 10);
}
