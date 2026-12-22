"use client";

import { useState } from "react";

export default function Trailer() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="text-button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "Close trailer" : "Watch our trailer"}
      </button>
      {open && (
        <div className="trailer">
          <iframe
            title="Game Developer Guild trailer"
            src="https://www.youtube-nocookie.com/embed/j2jVBNEXx0Y?autoplay=1"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
          <a href="https://www.youtube.com/watch?v=j2jVBNEXx0Y">
            Watch on YouTube
          </a>
        </div>
      )}
    </>
  );
}
