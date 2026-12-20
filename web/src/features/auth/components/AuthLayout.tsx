import type { ReactNode } from "react";
import { Link } from "react-router";
import { AUTH_BG_SRC, LOGO_SRC } from "../../../lib/site";

type Props = {
  action?: ReactNode;
  onBack: () => void;
  hideBack?: boolean;
  showForward?: boolean;
  onForward?: () => void;
  children: ReactNode;
};

const ARROW_BUTTON =
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 hover:text-black disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-transparent disabled:hover:text-stone-700";

export function AuthLayout({
  action,
  onBack,
  hideBack,
  showForward,
  onForward,
  children,
}: Readonly<Props>) {
  return (
    <main className="font-auth grid min-h-screen bg-white md:grid-cols-2">
      <section
        className="relative hidden bg-[#1c1410] bg-cover bg-center md:sticky md:top-0 md:block md:h-screen"
        style={{ backgroundImage: `url('${AUTH_BG_SRC}')` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white antialiased lg:p-16">
          <img src={LOGO_SRC} alt="Indie" className="h-10 w-auto self-start brightness-0 invert" />
          <div>
            <h2 className="max-w-sm font-serif text-3xl font-normal leading-snug tracking-tight text-white/95 lg:text-4xl">
              Your music deserves to be heard.
            </h2>
            <p className="mt-3 max-w-sm text-sm font-light leading-relaxed text-white/75">
              Reach more listeners, grow your audience and build your presence.
            </p>
          </div>
        </div>
      </section>

      <section className="flex min-h-screen flex-col overflow-x-hidden px-6 py-8 md:px-12 lg:px-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {!hideBack && (
              <button type="button" onClick={onBack} aria-label="Go back" className={ARROW_BUTTON}>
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
            )}
            <Link to="/" aria-label="Indie home" className="md:hidden">
              <img src={LOGO_SRC} alt="Indie" className="h-9 w-auto" />
            </Link>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {showForward && (
              <button
                type="button"
                onClick={onForward}
                disabled={!onForward}
                aria-label="Go forward"
                className={ARROW_BUTTON}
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
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </button>
            )}
            {action}
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {children}
        </div>
      </section>
    </main>
  );
}