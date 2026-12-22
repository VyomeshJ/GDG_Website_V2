import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import SignOut from "./SignOut";
import { formatDate, money, type Term } from "@/lib/guild/membership";

const messages: Record<string, string> = {
  restricted: "This account doesn’t have council access.",
  saved: "Your profile has been saved.",
  applied: "Application submitted. Please let the Guildmaster know on Discord.",
  recorded: "Membership dates recorded.",
  reviewed: "The record has been updated.",
  overlap:
    "These dates overlap another membership. Check the previous period or correct it first.",
  invalid:
    "That change couldn’t be saved. Check the details and whether the record has already been reviewed.",
};
export function Notice({ code }: { code?: string }) {
  if (!code || !Object.hasOwn(messages, code)) return null;
  return (
    <p
      role="status"
      className={
        ["invalid", "overlap", "restricted"].includes(code)
          ? "g-alert"
          : "g-notice"
      }
    >
      {messages[code]}
    </p>
  );
}
export function Topbar({
  admin = false,
  back,
}: {
  admin?: boolean;
  back?: string;
}) {
  return (
    <div className="g-row g-topbar">
      {back ? (
        <Link className="g-link" href={back}>
          <ArrowLeft size={16} />
          {back === "/admin" ? "All members" : "My account"}
        </Link>
      ) : (
        <span className="g-kicker">
          <span className="g-pixel" /> Member dashboard
        </span>
      )}
      <div>
        {admin && (
          <Link href="/admin" className="g-link">
            <ShieldCheck size={17} /> Council
          </Link>
        )}
        <SignOut />
      </div>
    </div>
  );
}

export function TermRow({ term }: { term: Term }) {
  return (
    <div className="g-row g-term">
      <div>
        <strong>
          {formatDate(term.starts_on)} – {formatDate(term.ends_on)}
        </strong>
        <small>
          {term.voided_at
            ? "Corrected · " + term.void_reason
            : term.note || "Recorded " + formatDate(term.created_at)}
        </small>
      </div>
      <span className={"g-tag " + (term.voided_at ? "" : "active")}>
        {term.voided_at
          ? "Void"
          : term.basis === "waived"
            ? "Fee waived"
            : money(term.amount_cents) + " paid"}
      </span>
    </div>
  );
}
