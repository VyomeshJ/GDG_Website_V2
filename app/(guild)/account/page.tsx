import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Gamepad2,
  PencilLine,
  ShieldCheck,
  UsersRound,
  MessagesSquare,
} from "lucide-react";
import { memberData } from "@/lib/neon/server";
import { membership, formatDate, durationLabel } from "@/lib/guild/membership";
import { getUpcomingEvents } from "@/data/events";
import { Notice, TermRow, Topbar } from "@/components/guild/Shared";

export const metadata = { title: "My account" };

export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { profile, admin, user, terms, applications } = await memberData();
  const { notice } = await searchParams;
  const pass = membership(terms);
  const application = applications[0];
  const events = profile ? await getUpcomingEvents() : [];
  const next = events[0];
  const discord =
    profile?.member_type === "returning"
      ? "https://discord.gg/DsMgyE3"
      : "https://discord.gg/AQC7WCxCgG";
  const character =
    application?.status === "approved"
      ? "b"
      : profile?.member_type === "returning"
        ? "r"
        : "g";

  return (
    <div className="g-dashboard">
      <Topbar admin={admin} />
      <Notice code={notice} />
      {!profile ? (
        <section className="g-panel g-start">
          <Image
            src="/assets/g_dude.png"
            alt=""
            width={122}
            height={122}
            unoptimized
          />
          <div className="g-kicker">
            {admin ? "Council account" : "Email verified"}
          </div>
          <h1>{admin ? "Welcome, council" : "Welcome to GDG!"}</h1>
          <p>
            You’re signed in as <strong>{user.email}</strong>.{" "}
            {admin
              ? "Manage member records and review executive applications."
              : "Complete your member profile to register with the club. This takes about 3–5 minutes."}
          </p>
          {admin && (
            <Link href="/admin" className="g-btn">
              <ShieldCheck size={18} /> Manage members
            </Link>
          )}
          <Link href="/account/profile" className={admin ? "g-link" : "g-btn"}>
            Complete my profile <ArrowRight size={18} />
          </Link>
        </section>
      ) : (
        <>
          <h1>
            Hey, <em>{profile.first_name}!</em>
          </h1>
          <div className="g-dashboard-grid">
            <div className="g-stack">
              <section className="g-pass g-panel">
                <div className="g-row">
                  <span className="g-kicker">GDG membership</span>
                  <span className={"g-tag " + pass.status.toLowerCase()}>
                    {pass.status === "Pending"
                      ? "Awaiting confirmation"
                      : pass.status}
                  </span>
                </div>
                <div className="g-passbody">
                  <div>
                    <h2>
                      {pass.status === "Active"
                        ? `${pass.remaining} day${pass.remaining === 1 ? "" : "s"} left`
                        : pass.status === "Upcoming"
                          ? "Starts soon"
                          : pass.status === "Expired"
                            ? "Term ended"
                            : "Profile received"}
                    </h2>
                    {pass.term && pass.through ? (
                      <p>
                        {formatDate(pass.term.starts_on)} –{" "}
                        {formatDate(pass.through)}
                      </p>
                    ) : (
                      <p>
                        {durationLabel(profile)} requested. Council will confirm
                        your dates. No payment is taken here.
                      </p>
                    )}
                  </div>
                  <Image
                    src={`/assets/${character}_dude.png`}
                    width={130}
                    height={130}
                    alt=""
                    unoptimized
                  />
                </div>
                {pass.status === "Active" && (
                  <div
                    className="g-progress"
                    role="progressbar"
                    aria-label="Membership days remaining"
                    aria-valuenow={pass.remaining}
                    aria-valuemin={0}
                    aria-valuemax={pass.total}
                  >
                    <span
                      style={{
                        width: (pass.remaining / pass.total) * 100 + "%",
                      }}
                    />
                  </div>
                )}
                <div className="g-row g-passfoot">
                  <strong>
                    {profile.first_name} {profile.last_name}
                  </strong>
                  {pass.status === "Expired" ? (
                    <a
                      className="g-link"
                      href="mailto:council@uoagdg.com?subject=Membership%20renewal"
                    >
                      Ask to renew <ArrowUpRight size={15} />
                    </a>
                  ) : (
                    <span>Registered {formatDate(profile.created_at)}</span>
                  )}
                </div>
              </section>
              <section className="g-panel">
                <div className="g-row">
                  <h2>Membership history</h2>
                  <a
                    className="g-link"
                    href="mailto:council@uoagdg.com?subject=Membership%20help"
                  >
                    Get help <ArrowUpRight size={15} />
                  </a>
                </div>
                {terms.length ? (
                  terms.map((term) => <TermRow key={term.id} term={term} />)
                ) : (
                  <p>
                    No confirmed periods yet. Fees are NZ$5 for one semester or
                    NZ$9 for two. Long-term executives can receive a fee waiver.
                  </p>
                )}
              </section>
              <section className="g-panel" id="executive">
                <div className="g-row">
                  <h2>Executive team</h2>
                  {application && (
                    <span className={"g-tag " + application.status}>
                      {application.status}
                    </span>
                  )}
                </div>
                {application && (
                  <>
                    <p>{application.roles.join(" · ")}</p>
                    {application.review_note && (
                      <p className="g-notice">{application.review_note}</p>
                    )}
                    {application.status !== "declined" && (
                      <p>
                        Message the President (Guildmaster) on Discord and
                        attend the end-of-semester BAGM to formalise your role.
                        Member awards and a crew dinner are part of the
                        celebrations.
                      </p>
                    )}
                  </>
                )}
                {(!application || application.status === "declined") && (
                  <>
                    <p>
                      Help with a single workshop or take on a regular role.
                      There’s room for every level of experience.
                    </p>
                    <Link className="g-link" href="/account/executive">
                      Apply for 2027 <ArrowRight size={16} />
                    </Link>
                  </>
                )}
              </section>
            </div>
            <aside className="g-stack">
              <section className="g-panel">
                <div className="g-row">
                  <h2>My profile</h2>
                  <Link href="/account/profile" className="g-link">
                    <PencilLine size={15} /> Edit
                  </Link>
                </div>
                <p>{user.email}</p>
                {profile.discord && <p>Discord · {profile.discord}</p>}
              </section>
              <section className="g-panel g-event">
                <CalendarDays size={24} className="g-accent" />
                <h2>{next ? "Next event" : "Launch Night"}</h2>
                {next ? (
                  <>
                    <strong>{next.title}</strong>
                    <p>
                      {formatDate(next.startDate)} · {next.location}
                    </p>
                  </>
                ) : (
                  <p>
                    Join us on the second Monday of each semester. We announce
                    game jams at Launch Night and on Discord.
                  </p>
                )}
                <Link href="/events" className="g-link">
                  All events <ArrowRight size={16} />
                </Link>
              </section>
              <section className="g-panel g-shortcuts">
                <h2>Guild links</h2>
                <a href={discord}>
                  <MessagesSquare /> Join Discord <ArrowUpRight />
                </a>
                <a href="https://uoagdg.itch.io/">
                  <Gamepad2 /> Games on itch.io <ArrowUpRight />
                </a>
                <a href="https://linktr.ee/uoagdg">
                  <UsersRound /> All socials <ArrowUpRight />
                </a>
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
