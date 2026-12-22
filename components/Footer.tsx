import Link from "next/link";

export const discord = "https://discord.com/invite/cnmjh8NQDT";
export const instagram = "https://www.instagram.com/uoagdg/";

const socials = [
  ["Discord", discord],
  ["Instagram", instagram],
  ["YouTube", "https://www.youtube.com/channel/UCiwPc3JSk--DZmBnUDP4eeg"],
  ["Facebook", "https://www.facebook.com/UoAGDG/"],
  ["X", "https://x.com/UoAGDG"],
  [
    "Google Drive",
    "https://drive.google.com/drive/folders/1kHfv8UXbKuWpPqWyolEuCuUhauK3m11E",
  ],
];

export default function Footer({ showAdmin = false }: { showAdmin?: boolean }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-content">
        <div>
          <p>© {new Date().getFullYear()} UoA Game Developer Guild</p>
          <address>
            <a href="mailto:council@uoagdg.com">council@uoagdg.com</a>
            <a href="tel:+642041129013">020 4112 9013</a>
          </address>
        </div>
        <nav aria-label="Club links">
          {socials.map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {label}
            </a>
          ))}
          {showAdmin && <Link href="/admin">Admin</Link>}
        </nav>
      </div>
    </footer>
  );
}
