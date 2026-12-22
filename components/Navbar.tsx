"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSignedIn } from "@/lib/neon/browser";

export default function Navbar({ signedIn = false }: { signedIn?: boolean }) {
  const loggedIn = useSignedIn(signedIn);
  const pathname = usePathname();
  const links = [
    ["Home", "/"],
    ["Games", "/games"],
    ["Events", "/events"],
    loggedIn ? ["Account", "/account"] : ["Join us", "/join"],
  ];

  return (
    <header className="site-header">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <nav className="wrap site-nav" aria-label="Main">
        <Link href="/" className="brand" aria-label="Game Developer Guild home">
          <Image
            src="/assets/pixelated-gdg-logo.png"
            width={48}
            height={33}
            alt=""
            unoptimized
          />
          <span>GDG</span>
        </Link>
        <ul>
          {links.map(([label, href]) => {
            const current =
              pathname === href || (pathname === "/home" && href === "/");
            const inAccount =
              href === "/account" &&
              (pathname.startsWith("/account/") ||
                pathname.startsWith("/admin"));
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={
                    current ? "page" : inAccount ? "location" : undefined
                  }
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
