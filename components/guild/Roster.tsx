"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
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
      <div className="g-filters">
        {filters.map((f) => (
          <button
            key={f}
            aria-pressed={f === filter}
            onClick={() => {
              setFilter(f);
              setLimit(40);
            }}
          >
            {f} <span>{members.filter((m) => matches(m, f)).length}</span>
          </button>
        ))}
      </div>
      <div className="g-panel g-roster">
        <label className="g-search">
          <Search size={20} />
          <input
            type="search"
            placeholder="Search by name, email, Discord or UPI"
            aria-label="Search members"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(40);
            }}
          />
        </label>
        <div className="g-listrow g-listhead" aria-hidden="true">
          <span>Member</span>
          <span>Status</span>
          <span>Fee</span>
          <span>Covered through</span>
          <span />
        </div>
        {shown.slice(0, limit).map((m) => (
          <Link
            key={m.user_id}
            href={"/admin/" + m.user_id}
            className="g-listrow"
          >
            <div>
              <strong>
                {m.first_name} {m.last_name}
              </strong>
              <small>{m.email}</small>
              {m.review && (
                <small className="g-accent">Exec review requested</small>
              )}
            </div>
            <span className={"g-tag " + m.status.toLowerCase()}>
              {m.status}
            </span>
            <span>
              {m.basis === "paid"
                ? money(m.amount!) + " paid"
                : m.basis === "waived"
                  ? "Waived"
                  : "Unrecorded"}
            </span>
            <span>{m.through ? formatDate(m.through) : "No dates"}</span>
            <ArrowRight size={17} />
          </Link>
        ))}
        {!shown.length && (
          <p className="g-empty">
            {members.length
              ? "No members match those filters."
              : "No registrations yet. Completed member profiles will appear here."}
          </p>
        )}
        {shown.length > limit && (
          <button className="g-link" onClick={() => setLimit(limit + 40)}>
            Show more members
          </button>
        )}
      </div>
    </>
  );
}
