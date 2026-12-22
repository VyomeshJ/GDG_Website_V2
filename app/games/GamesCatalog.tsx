"use client";

import { useMemo, useState } from "react";
import gamesData from "@/data/games.json";
import GameList, { type Game } from "@/components/GameList";

const games: Game[] = gamesData;
const jams = [
  "2026 Jam 2",
  "2026 Jam 1",
  "2025 Jam 2",
  "2025 Jam 1",
  "2024 Jam 2",
  "2024 Jam 1",
  "2023 Jam 2",
  "2023 Jam 1",
  "2022 Jam 3",
];

export default function GamesCatalog() {
  const [jam, setJam] = useState("");
  const [sort, setSort] = useState("default");
  const filteredGames = useMemo(() => {
    const matches = jam
      ? games.filter((game) => game.tags.includes(jam))
      : games;
    if (sort === "default") return matches;
    return [...matches].sort((a, b) => {
      if (!a.publishedAt && !b.publishedAt) return 0;
      if (!a.publishedAt) return 1;
      if (!b.publishedAt) return -1;
      const difference = Date.parse(a.publishedAt) - Date.parse(b.publishedAt);
      return sort === "newest" ? -difference : difference;
    });
  }, [jam, sort]);

  return (
    <>
      <div className="catalog-heading">
        <div className="prose">
          <h1>Games</h1>
          <p>
            Games and prototypes made by guild members. Pick a game to open it
            on itch.io.
          </p>
        </div>
        <div className="catalog-controls">
          <label>
            Game jam
            <select
              value={jam}
              onChange={(event) => setJam(event.target.value)}
            >
              <option value="">All jams</option>
              {jams.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            Sort by
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="default">Featured</option>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
          </label>
        </div>
      </div>
      <div className="result-count">
        <span role="status">
          {filteredGames.length === 0
            ? "No games for this jam yet."
            : jam
              ? filteredGames.length + " of " + games.length + " games"
              : games.length + " games"}
        </span>
        {(jam || sort !== "default") && (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setJam("");
              setSort("default");
            }}
          >
            Reset filters
          </button>
        )}
      </div>
      <GameList games={filteredGames} />
    </>
  );
}
