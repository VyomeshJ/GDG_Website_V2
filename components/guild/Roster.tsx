"use client";
import { useState } from "react";
import Link from "next/link";
import { formatDate, money } from "@/lib/guild/membership";

type Member = {
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  discord: string;
  upi: string;
  status: string;
  through?: string;
  basis?: string;
  amount?: number;
  review: boolean;
};
export default function Roster({ members }: { members: Member[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [limit, setLimit] = useState(40);
  const filters = [
    "All",
    "Active",
    "Pending",
    "Upcoming",
    "Expired",
    "Paid",
    "Waived",
    "Exec review",
  ];
  const matches = (m: Member, f: string) =>
    f === "All" ||
    f === m.status ||
    (f === "Exec review" && m.review) ||
    m.basis === f.toLowerCase();
  const shown = members.filter(
    (m) =>
      matches(m, filter) &&
      [m.first_name + " " + m.last_name, m.email, m.discord, m.upi].some((s) =>
        s.toLowerCase().includes(query.trim().toLowerCase()),
      ),
  );

  return (
    <>
      <div className="g-roster-controls">
        <label className="g-field">
          Search members
          <input
            type="search"
            placeholder="Name, email, Discord or UPI"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setLimit(40);
            }}
          />
        </label>
        <label>
          Filter by
          <select
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value);
              setLimit(40);
            }}
          >
            {filters.map((f) => (
              <option key={f} value={f}>
                {f} ({members.filter((m) => matches(m, f)).length})
              </option>
            ))}
          </select>
        </label>
        {(query || filter !== "All") && (
          <button
            className="text-button"
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("All");
              setLimit(40);
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      <p className="muted" role="status">
        {shown.length
          ? shown.length > limit
            ? `Showing ${limit} of ${shown.length} members`
            : shown.length === 1
              ? "1 member"
              : `${shown.length} members`
          : members.length
            ? "No members match those filters."
            : "No registrations yet. Completed profiles will appear here."}
      </p>
      {shown.length > 0 && (
        <table className="g-roster">
          <caption className="sr-only">
            Member records and membership dates
          </caption>
          <thead>
            <tr>
              <th scope="col">Member</th>
              <th scope="col">Status</th>
              <th scope="col">Fee</th>
              <th scope="col">Covered through</th>
            </tr>
          </thead>
          <tbody>
            {shown.slice(0, limit).map((m) => (
              <tr key={m.user_id}>
                <th scope="row">
                  <Link href={"/admin/" + m.user_id}>
                    {m.first_name} {m.last_name}
                  </Link>
                  <small>{m.email}</small>
                  {m.review && (
                    <small className="g-accent">Exec review requested</small>
                  )}
                </th>
                <td className={m.status === "Active" ? "g-accent" : undefined}>
                  {m.status}
                </td>
                <td>
                  {m.basis === "paid"
                    ? money(m.amount!) + " paid"
                    : m.basis === "waived"
                      ? "Waived"
                      : "Unrecorded"}
                </td>
                <td>
                  {m.through ? (
                    <>
                      <span className="g-mobile-label">Through </span>
                      {formatDate(m.through)}
                    </>
                  ) : (
                    "No dates"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {shown.length > limit && (
        <button
          className="g-link"
          type="button"
          onClick={() => setLimit(limit + 40)}
        >
          Show more members
        </button>
      )}
    </>
  );
}
