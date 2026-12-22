import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import Hero from "@/components/Hero";
import { discord } from "@/components/Footer";
import GameList from "@/components/GameList";
import Trailer from "@/components/Trailer";
import games from "@/data/games.json";

const selections = ["Solace", "Shields Up", "Kitika's Cafe", "Dislodged"];
const featured = selections.flatMap((title) =>
  games.filter((game) => game.title === title),
);

export default function Home() {
  return (
    <PublicPage>
      <Hero discord={discord} />
      <section className="home-section">
        <div className="section-heading">
          <h2>Member games</h2>
          <Link href="/games">All games ({games.length})</Link>
        </div>
        <GameList games={featured} compact />
      </section>
      <section className="home-section club-info">
        <div className="prose">
          <h2>At the guild</h2>
          <p>
            Since 2018, students and hobbyists have been meeting at GDG to work
            on games. We start each semester with Launch Night on the second
            Monday.
          </p>
          <p>
            Bring a sketch, a piece of music or a game idea to the GDG Jam. Work
            solo or find a team, then play each other’s games at Showcase Night.
          </p>
          <div className="actions">
            <Link href="/events">Upcoming events</Link>
            <Trailer />
          </div>
        </div>
        <div className="questions">
          <h2 id="faq-heading">Joining the guild</h2>
          <details>
            <summary>Do I need experience?</summary>
            <p>
              No. Our coding workshops start with the basics. You can also ask
              questions and find tutorials on <a href={discord}>Discord</a>.
            </p>
          </details>
          <details>
            <summary>Can I join from outside the university?</summary>
            <p>
              Yes. Graduates, students from other schools, hobbyists and
              industry professionals are welcome. We ask everyone to follow the
              guild’s code of conduct.
            </p>
          </details>
          <details>
            <summary>How much is membership?</summary>
            <p>
              NZ$5 for one semester or NZ$9 for two. You won’t be charged when
              you create your account.
            </p>
          </details>
        </div>
      </section>
    </PublicPage>
  );
}
