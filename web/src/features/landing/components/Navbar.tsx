import { useState } from "react";
import { Link } from "react-router";
import { LOGO_SRC } from "../../../lib/site";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
];

const linkStyle =
  "whitespace-nowrap text-sm uppercase tracking-wide transition-opacity hover:opacity-60";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="mx-auto max-w-6xl px-6">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-line py-6">
        <nav className="hidden gap-8 lg:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className={linkStyle}>
              {link.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className="justify-self-start lg:hidden"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>

        <Link to="/" aria-label="Indie home" className="justify-self-center">
          <img src={LOGO_SRC} alt="Indie" className="h-10 w-auto" />
        </Link>

        <Link to="/signup" className={`${linkStyle} justify-self-end`}>
          Get started
        </Link>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          className="flex flex-col gap-4 border-b border-line py-6 lg:hidden"
          aria-label="Main"
        >
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className={linkStyle} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}