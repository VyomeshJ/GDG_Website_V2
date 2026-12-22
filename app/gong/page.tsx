import type { Metadata } from "next";
import PublicPage from "@/components/PublicPage";
import GongClient from "./GongClient";

export const metadata: Metadata = {
  title: "Gong | Game Developer Guild",
  description: "Ring the Game Developer Guild gong.",
  alternates: {
    canonical: "/gong",
  },
};

export default function GongPage() {
  return (
    <PublicPage>
      <div className="gong">
        <h1>Ring the gong</h1>
        <GongClient />
      </div>
    </PublicPage>
  );
}
