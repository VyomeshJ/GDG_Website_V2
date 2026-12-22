"use client";

import Image from "next/image";
import { useState } from "react";

export type Game = {
  title: string;
  href: string;
  image?: string;
  description?: string;
  author: string;
  genre?: string;
  playable?: boolean;
  publishedAt?: string;
  tags: string[];
};

function gameDescription({ title, description }: Game) {
  if (!description) return null;
  const normalise = (text: string) =>
    text.toLowerCase().replace(/[^a-z0-9]/g, "");
  // Some itch.io descriptions repeat the title or the jam already shown below.
  if (
    normalise(description) === normalise(title) ||
    /^UoA GDG Jam \d \d{4}$/i.test(description)
  )
    return null;
  return <p>{description}</p>;
}

function Cover({ game, eager }: { game: Game; eager: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="game-cover" aria-hidden="true">
      {game.image && !failed ? (
        <>
          {game.image.endsWith(".gif") && (
            <span className="still-cover">{game.title}</span>
          )}
          <Image
            src={game.image}
            alt=""
            width={315}
            height={250}
            loading={eager ? "eager" : "lazy"}
            unoptimized
            onError={() => setFailed(true)}
          />
        </>
      ) : (
        <span>{game.title}</span>
      )}
    </div>
  );
}

export default function GameList({
  games,
  compact = false,
}: {
  games: Game[];
  compact?: boolean;
}) {
  return (
    <ul className="game-list">
      {games.map((game, index) => (
        <li key={game.href}>
          <a
            href={game.href}
            target="_blank"
            rel="noopener noreferrer"
            className="game-link"
          >
            <Cover game={game} eager={index < 4} />
            {compact ? <h3>{game.title}</h3> : <h2>{game.title}</h2>}
            <span className="byline">{game.author}</span>
            {!compact && (
              <>
                {gameDescription(game)}
                <span className="game-meta">
                  {[
                    game.genre,
                    ...game.tags.slice(0, 3),
                    game.playable && "Play in browser",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
