"use client";

import Image from "next/image";
import Link from "next/link";
import { useSignedIn } from "@/lib/neon/browser";

export default function Hero({ discord }: { discord: string }) {
  const signedIn = useSignedIn();
  return (
    <section className="intro">
      <div>
        <h1>Game Developer Guild</h1>
        <p>
          We’re the University of Auckland’s game development club. Try coding,
          art or design at a workshop, then make a game in our semester-long
          jam.
        </p>
        <div className="actions">
          <Link href={signedIn ? "/account" : "/join"} className="button">
            {signedIn ? "My account" : "Join the guild"}
          </Link>
          <a href={discord} target="_blank" rel="noopener noreferrer">
            Join our Discord
          </a>
        </div>
      </div>
      <Image
        className="campfire"
        src="/assets/hero-campfire.png"
        width={256}
        height={148}
        unoptimized
        priority
        alt="Guild characters gathered around a campfire in the mountains under a crescent moon"
      />
    </section>
  );
}
