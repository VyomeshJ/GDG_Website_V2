import type { Metadata } from "next";
import Link from "next/link";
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
    <div className="guild">
      <Navbar flat signedIn={!!auth} />
      <main className="guild-main">{children}</main>
      <footer className="guild-footer">
        <span>University of Auckland Game Developer Guild</span>
        <div>
          <a href="mailto:council@uoagdg.com">Contact council</a>
          {(!auth || auth.admin) && <Link href="/admin">Admin</Link>}
        </div>
      </footer>
    </div>
  );
}
