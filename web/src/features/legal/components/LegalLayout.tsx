import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { Seo } from "../../../components/Seo";
import { CONTACT_EMAIL, GET_STARTED_HREF, LOGIN_HREF, LOGO_SRC } from "../../../lib/site";

const LAST_UPDATED = "December 20, 2026";

const navLinkStyle =
  "whitespace-nowrap text-sm uppercase tracking-wide transition-opacity hover:opacity-60";

const backButtonStyle =
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink hover:bg-ink/5";

export const legalLinkStyle =
  "text-ink underline decoration-ink/40 underline-offset-4 transition-colors hover:decoration-ink";

type Props = {
  title: string;
  seoTitle: string;
  description: string;
  subtitle: string;
  active: "privacy" | "terms";
  children: ReactNode;
};

export function LegalLayout({
  title,
  seoTitle,
  description,
  subtitle,
  active,
  children,
}: Readonly<Props>) {
  const navigate = useNavigate();

  function handleBack() {
    if (window.history.length > 1) {
      void navigate(-1);
      return;
    }
    void navigate("/");
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <Seo title={seoTitle} description={description} />

      <header className="mx-auto w-full max-w-6xl px-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2 border-b border-line py-6">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className={`${backButtonStyle} justify-self-start`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          </button>

          <Link to="/" aria-label="Indie home" className="justify-self-center">
            <img src={LOGO_SRC} alt="Indie" className="h-8 w-auto sm:h-10" />
          </Link>

          <Link to={GET_STARTED_HREF} className={`${navLinkStyle} justify-self-end text-xs sm:text-sm`}>
            Get started
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:py-20">
        <div className="border-b border-line pb-8">
          <p className="text-xs uppercase tracking-wide text-ink/60">
            Last updated {LAST_UPDATED}
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/75">{subtitle}</p>
        </div>

        <article className="mt-10 space-y-10 text-base leading-7 text-ink/85">{children}</article>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-6">
        <div className="flex flex-col items-center justify-between gap-4 border-t border-line py-8 text-sm text-ink/70 sm:flex-row">
          <p>© {new Date().getFullYear()} Indie. All rights reserved.</p>
          <nav className="flex flex-wrap items-center justify-center gap-6" aria-label="Footer">
            <Link to={LOGIN_HREF} className="underline-offset-4 hover:text-ink hover:underline">
              Log in
            </Link>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="underline-offset-4 hover:text-ink hover:underline"
            >
              Contact
            </a>
            <Link
              to="/privacy"
              aria-current={active === "privacy" ? "page" : undefined}
              className={`underline-offset-4 hover:text-ink hover:underline ${
                active === "privacy" ? "font-medium text-ink underline" : ""
              }`}
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              aria-current={active === "terms" ? "page" : undefined}
              className={`underline-offset-4 hover:text-ink hover:underline ${
                active === "terms" ? "font-medium text-ink underline" : ""
              }`}
            >
              Terms
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

type SectionProps = {
  heading: string;
  children: ReactNode;
};

export function LegalSection({ heading, children }: Readonly<SectionProps>) {
  return (
    <section className="space-y-3">
      <h2 className="font-serif text-2xl leading-snug tracking-tight text-ink">{heading}</h2>
      {children}
    </section>
  );
}
