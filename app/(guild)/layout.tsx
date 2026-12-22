import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { session } from "@/lib/neon/server";
import "./guild.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Membership | Game Developer Guild",
    template: "%s | Game Developer Guild",
  },
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default async function GuildLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await session();
  return (
    <>
      <Navbar signedIn={!!auth} />
      <main id="main" tabIndex={-1} className="wrap page guild">
        {children}
      </main>
      <Footer showAdmin={!auth || auth.admin} />
    </>
  );
}
