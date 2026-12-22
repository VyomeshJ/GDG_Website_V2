"use client";

import Image from "next/image";
import { useRef } from "react";

export default function GongClient() {
  const audioRef = useRef<HTMLAudioElement>(null);
  function play() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    void audio.play().catch(() => {});
  }

  return (
    <>
      <button id="gongBtn" type="button" aria-label="Play gong" onClick={play}>
        <Image
          src="/gong-assets/gong.svg"
          alt=""
          width={320}
          height={290}
          loading="eager"
          unoptimized
        />
      </button>
      <audio
        ref={audioRef}
        src="/gong-assets/Gong Sound Effect.mp3"
        preload="metadata"
      />
    </>
  );
}
