import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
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

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2 border-b border-line py-4 sm:py-6">
        <nav className="hidden gap-8 lg:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className={linkStyle}>
              {link.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className="cursor-pointer justify-self-start p-1 lg:hidden"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen(true)}
        >
          <Menu size={24} strokeWidth={1.75} aria-hidden="true" />
        </button>

        <Link to="/" aria-label="Indie home" className="justify-self-center">
          <img src={LOGO_SRC} alt="Indie" className="h-8 w-auto sm:h-10" />
        </Link>

        <Link to="/signup" className={`${linkStyle} justify-self-end text-xs sm:text-sm`}>
          Get started
        </Link>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <nav
            id="mobile-nav"
            aria-label="Main"
            className="animate-slide-in-left absolute inset-y-0 left-0 flex w-72 max-w-[80vw] flex-col bg-cream px-6 py-5 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-line pb-4">
              <Link to="/" aria-label="Indie home" onClick={() => setOpen(false)}>
                <img src={LOGO_SRC} alt="Indie" className="h-8 w-auto" />
              </Link>
              <button
                type="button"
                aria-label="Close menu"
                className="cursor-pointer p-1 text-ink transition-opacity hover:opacity-60"
                onClick={() => setOpen(false)}
              >
                <X size={22} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-5">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={linkStyle}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
