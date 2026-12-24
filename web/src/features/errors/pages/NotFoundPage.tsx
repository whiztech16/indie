import { Link } from "react-router";
import { Seo } from "../../../components/Seo";

const VINYL_SRC = "/assets/images/404img.png";

export function NotFoundPage() {
  return (
    <main className="font-display relative flex min-h-screen items-center justify-center overflow-hidden bg-cream px-6 py-12 text-ink">
      <Seo title="Page not found — Indie" noindex />

      <svg
        aria-hidden="true"
        viewBox="0 0 320 320"
        fill="none"
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 text-line/45 sm:h-80 sm:w-80"
      >
        <circle cx="240" cy="80" r="170" stroke="currentColor" strokeWidth="1" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 320 320"
        fill="none"
        className="pointer-events-none absolute -bottom-28 -left-28 h-64 w-64 text-line/45 sm:h-80 sm:w-80"
      >
        <circle cx="80" cy="240" r="170" stroke="currentColor" strokeWidth="1" />
      </svg>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 pt-10 lg:grid-cols-[1.2fr_0.85fr] lg:gap-8 lg:pt-0">
        <div className="relative mx-auto flex w-full max-w-md items-center justify-center pt-12 sm:max-w-lg sm:pt-16 lg:max-w-none lg:pt-20">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 z-0 -translate-x-1/2 -translate-y-[12%] select-none text-[8.5rem] font-medium leading-none tracking-[-0.04em] text-[#d9d6ce] sm:text-[12rem] sm:-translate-y-[15%] md:text-[14rem] lg:text-[17rem] lg:-translate-y-[14%] xl:text-[19rem]"
          >
            404
          </span>
          <img
            src={VINYL_SRC}
            alt="Broken vinyl record next to its sleeve"
            className="relative z-10 w-[92%] select-none object-contain"
          />
        </div>

        <div className="relative z-20 mx-auto max-w-md text-center lg:mx-0 lg:text-left">
          <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            404 — Lost in the noise.
          </h1>
          <p className="mt-4 text-base font-light leading-relaxed text-ink/70 sm:text-lg">
            Looks like this page missed its spotlight. The link may be broken, or the page may have
            moved.
          </p>
          <div className="mt-8 flex justify-center lg:justify-start">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-cream transition-opacity hover:opacity-85"
            >
              Back to your workspace
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
