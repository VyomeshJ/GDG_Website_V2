import Link from "next/link";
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

  if (!profile) {
    return (
      <>
        <Topbar />
        <Notice code={notice} />
        <div className="prose">
          <h1>{admin ? "Council account" : "Member registration"}</h1>
          <p>
            Signed in as <strong>{user.email}</strong>
          </p>
          <p>
            {admin
              ? "Manage member records and review executive applications."
              : "Finish your profile to register with the guild. It takes about 3–5 minutes."}
          </p>
          <div className="actions">
            {admin && (
              <Link href="/admin" className="g-btn">
                Manage members
              </Link>
            )}
            <Link
              href="/account/profile"
              className={admin ? "g-link" : "g-btn"}
            >
              Complete my profile
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Topbar admin={admin} />
      <Notice code={notice} />
      <h1>My membership</h1>
      <div className="g-dashboard-grid">
        <div>
          <section className="g-panel g-pass">
            <h2>
              {pass.status === "Active"
                ? "Active · " +
                  pass.remaining +
                  (pass.remaining === 1 ? " day left" : " days left")
                : pass.status === "Expired"
                  ? "Membership expired"
                  : pass.status === "Upcoming"
                    ? "Upcoming membership"
                    : "Awaiting confirmation"}
            </h2>
            {pass.term && pass.through ? (
              <p>
                {formatDate(pass.term.starts_on)} – {formatDate(pass.through)}
              </p>
            ) : (
              <p>
                {durationLabel(profile)} requested. Council will confirm your
                dates. No payment has been taken here.
              </p>
            )}
            {pass.status === "Expired" && (
              <a href="mailto:council@uoagdg.com?subject=Membership%20renewal">
                Ask to renew
              </a>
            )}
          </section>
          <section className="g-panel">
            <div className="g-row">
              <h2>Membership history</h2>
              <a href="mailto:council@uoagdg.com?subject=Membership%20help">
                Get help
              </a>
            </div>
            {terms.length ? (
              terms.map((term) => <TermRow key={term.id} term={term} />)
            ) : (
              <p>
                No dates confirmed yet. Fees are NZ$5 for one semester or NZ$9
                for two. Long-term executives may qualify for a fee waiver.
              </p>
            )}
          </section>
          <section className="g-panel" id="executive">
            <div className="g-row">
              <h2>Executive team</h2>
              {application && (
                <span className="g-status">{application.status}</span>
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
                    Message the President (Guildmaster) on Discord and attend
                    the end-of-semester BAGM to formalise your role. The
                    celebrations include member awards and a crew dinner.
                  </p>
                )}
              </>
            )}
            {(!application || application.status === "declined") && (
              <>
                <p>
                  Help run a workshop or take on a regular role. You can apply
                  at any experience level.
                </p>
                <Link href="/account/executive">Apply for 2027</Link>
              </>
            )}
          </section>
        </div>
        <aside>
          <section className="g-panel">
            <div className="g-row">
              <h2>My profile</h2>
              <Link href="/account/profile">Edit profile</Link>
            </div>
            <strong>
              {profile.first_name} {profile.last_name}
            </strong>
            <p>{user.email}</p>
            {profile.discord && <p>Discord · {profile.discord}</p>}
            <small>Registered {formatDate(profile.created_at)}</small>
          </section>
          <section className="g-panel">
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
                Join us on the second Monday of each semester for the game jam
                announcement.
              </p>
            )}
            <Link href="/events">All events</Link>
          </section>
          <nav className="actions g-panel" aria-label="Member links">
            <a href={discord}>Join Discord</a>
            <a href="https://uoagdg.itch.io/">Games on itch.io</a>
            <a href="https://linktr.ee/uoagdg">All socials</a>
          </nav>
        </aside>
      </div>
    </>
  );
}
