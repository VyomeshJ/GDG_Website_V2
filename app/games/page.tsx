import type { Metadata } from "next";
import PublicPage from "@/components/PublicPage";
import GamesCatalog from "./GamesCatalog";

export const metadata: Metadata = {
  title: "Games | Game Developer Guild",
  description:
    "Browse games, prototypes, and jam entries created by University of Auckland Game Developer Guild members.",
  alternates: {
    canonical: "/games",
  },
  openGraph: {
    title: "GDG Game Library",
    description:
      "Games, prototypes, and jam entries made by the Game Developer Guild community.",
    url: "/games",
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

export default function GamesPage() {
  return (
    <PublicPage>
      <GamesCatalog />
    </PublicPage>
  );
}
