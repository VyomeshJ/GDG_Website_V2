"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { recordTerm } from "@/app/(guild)/actions";
import { nextPeriod, periodEnd } from "@/lib/guild/membership";

export function Submit({
  children,
  decision,
  secondary = false,
}: {
  children: React.ReactNode;
  decision?: string;
  secondary?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      className={secondary ? "g-btn g-secondary" : "g-btn"}
      disabled={pending}
      name="decision"
      value={decision}
    >
      {pending ? "Saving…" : children}
    </button>
  );
}
export default function RecordTerm({
  id,
  today,
  previousEnd,
  fullYear,
}: {
  id: string;
  today: string;
  previousEnd?: string;
  fullYear: boolean;
}) {
  const [year, setYear] = useState(fullYear);
  const [waived, setWaived] = useState(false);
  const period = nextPeriod(today, previousEnd, year);
  const [start, setStart] = useState(period.start);
  const [end, setEnd] = useState(period.end);
  return (
    <form action={recordTerm} className="g-panel g-stack">
      <h2>Record membership</h2>
      <p>
        Confirm the fee or waiver first. Saving these dates updates the member’s
        dashboard. No payment is taken here.
      </p>
      <input type="hidden" name="user_id" value={id} />
      <label className="g-field">
        Duration
        <select
          value={year ? "2" : "1"}
          onChange={(e) => {
            const full = e.target.value === "2";
            setYear(full);
            if (start) setEnd(periodEnd(start, full));
          }}
        >
          <option value="1">One semester</option>
          <option value="2">Two semesters</option>
        </select>
      </label>
      <div className="g-fields">
        <label className="g-field">
          Start date
          <input
            type="date"
            name="starts_on"
            required
            min="2020-01-01"
            max="2100-12-31"
            value={start}
            onChange={(e) => {
              setStart(e.target.value);
              if (e.target.value) setEnd(periodEnd(e.target.value, year));
            }}
          />
        </label>
        <label className="g-field">
          End date
          <input
            type="date"
            name="ends_on"
            required
            min={start || "2020-01-01"}
            max="2100-12-31"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
      </div>
      <div className="g-fields">
        <label className="g-field">
          Fee status
          <select
            name="basis"
            onChange={(e) => setWaived(e.target.value === "waived")}
          >
            <option value="paid">Paid</option>
            <option value="waived">Waived</option>
          </select>
        </label>
        <label className="g-field">
          Amount (NZ$)
          <input
            type="number"
            key={String(year) + waived}
            min={waived ? 0 : 0.01}
            max={10000}
            step="0.01"
            required
            readOnly={waived}
            name="amount"
            defaultValue={waived ? 0 : year ? 9 : 5}
          />
        </label>
      </div>
      <label className="g-field">
        Note for member (optional)
        <textarea rows={2} name="note" maxLength={500} />
      </label>
      <Submit>Confirm dates</Submit>
    </form>
  );
}
