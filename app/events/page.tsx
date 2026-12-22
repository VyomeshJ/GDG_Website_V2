import type { Metadata } from "next";
import PublicPage from "@/components/PublicPage";
import { discord, instagram } from "@/components/Footer";
import { getUpcomingEvents, type GuildEvent } from "@/data/events";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Events | Game Developer Guild",
  description:
    "Find upcoming events from the University of Auckland Game Developer Guild.",
  alternates: {
    canonical: "/events",
  },
  openGraph: {
    title: "GDG Events",
    description: "Upcoming events from the Game Developer Guild.",
    url: "/events",
    images: [
      {
        url: "/assets/hero-bg.png",
        width: 3508,
        height: 2000,
        alt: "University of Auckland Game Developer Guild",
      },
    ],
  },
};

const timeZone = "Pacific/Auckland";
const calendar = new Intl.DateTimeFormat("en-NZ", {
  timeZone,
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const clock = new Intl.DateTimeFormat("en-NZ", {
  timeZone,
  hour: "numeric",
  minute: "2-digit",
});
const clock24 = new Intl.DateTimeFormat("en-NZ", {
  timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function EventRow({ event }: { event: GuildEvent }) {
  const start = new Date(event.startDate);
  const end = new Date(event.endDate);
  const first = calendar.format(start);
  const last = calendar.format(end);
  const dateOnly =
    clock24.format(start) === "00:00" && clock24.format(end) === "00:00";
  const content = (
    <>
      <div className="event-when">
        <time dateTime={event.startDate}>
          {first}
          {!dateOnly && first !== last && ", " + clock.format(start)}
        </time>
        {first !== last ? (
          <time dateTime={event.endDate}>
            to {last}
            {!dateOnly && ", " + clock.format(end)}
          </time>
        ) : (
          !dateOnly && (
            <span>
              {clock.format(start)} – {clock.format(end)}
            </span>
          )
        )}
      </div>
      <div>
        <h2>{event.title}</h2>
        <p>{event.location}</p>
      </div>
    </>
  );
  return (
    <li>
      {event.href ? (
        <a
          className="event-row"
          href={event.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {content}
        </a>
      ) : (
        <article className="event-row">{content}</article>
      )}
    </li>
  );
}

export default async function EventsPage() {
  const upcomingEvents = await getUpcomingEvents();
  const eventSchema = {
    "@context": "https://schema.org",
    "@graph": upcomingEvents.map((event) => ({
      "@type": "Event",
      name: event.title,
      startDate: event.startDate,
      endDate: event.endDate,
      eventStatus: "https://schema.org/EventScheduled",
      location: {
        "@type": "Place",
        name: event.location,
      },
      organizer: {
        "@type": "Organization",
        name: "University of Auckland Game Developer Guild",
        url: "https://www.uoagdg.com",
      },
      ...(event.href ? { url: event.href } : {}),
    })),
  };

  return (
    <PublicPage>
      {upcomingEvents.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(eventSchema).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <h1>Events</h1>
      <div className="event-layout">
        <div>
          {upcomingEvents.length ? (
            <>
              <p className="muted">All times are local to Auckland.</p>
              <ul className="event-list">
                {upcomingEvents.map((event) => (
                  <EventRow key={event.id} event={event} />
                ))}
              </ul>
            </>
          ) : (
            <div className="prose">
              <h2>No upcoming events</h2>
              <p>
                We kick off each semester with Launch Night on the second
                Monday. Come along to hear the GDG Jam announcement and meet
                potential teammates.
              </p>
            </div>
          )}
        </div>
        <aside className="prose">
          <h2>Club announcements</h2>
          <p>
            We post workshop dates, room changes and jam updates on{" "}
            <a href={discord}>Discord</a> and <a href={instagram}>Instagram</a>.
          </p>
        </aside>
      </div>
    </PublicPage>
  );
}
