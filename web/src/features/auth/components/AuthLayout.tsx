import type { ReactNode } from "react";
import { Link } from "react-router";
import { Seo } from "../../../components/Seo";

type Props = {
  seoTitle: string;
  heading: string;
  subheading: string;
  footerPrompt: string;
  footerLinkLabel: string;
  footerLinkTo: string;
  children: ReactNode;
};

export function AuthLayout({
  seoTitle,
  heading,
  subheading,
  footerPrompt,
  footerLinkLabel,
  footerLinkTo,
  children,
}: Props) {
  return (
    <main className="grid min-h-screen bg-stone-50 text-stone-900 lg:grid-cols-2">
      <Seo title={seoTitle} noindex />

      <section className="hidden flex-col justify-between bg-stone-950 p-12 text-stone-100 lg:flex">
        <Link to="/" className="flex items-center gap-2.5 self-start">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-sm font-bold text-stone-950">
            I
          </span>
          <span className="text-lg font-semibold tracking-tight">Indie</span>
        </Link>

        <div className="max-w-md space-y-6">
          <p className="text-xs font-medium tracking-widest text-amber-400 uppercase">
            AI Release Promotion
          </p>
          <h2 className="text-3xl leading-tight font-semibold tracking-tight text-white">
            Get your music in front of the right curators, blogs, and radio.
          </h2>
          <ul className="space-y-3 text-sm text-stone-300">
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
              <span>Researches blogs, playlists, and shows tailored to your sound</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
              <span>Drafts personal pitches you review and approve first</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
              <span>Sends directly from your own email and tracks every reply</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-stone-500">Built for independent artists.</p>
      </section>

      <section className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
          <Link to="/" className="mb-6 inline-flex items-center gap-2 lg:hidden">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-stone-950 text-xs font-bold text-amber-400">
              I
            </span>
            <span className="text-base font-semibold tracking-tight">Indie</span>
          </Link>

          <div className="mb-6 space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-stone-950">{heading}</h1>
            <p className="text-sm text-stone-600">{subheading}</p>
          </div>

          {children}

          <p className="mt-6 text-center text-sm text-stone-600">
            {footerPrompt}{" "}
            <Link
              to={footerLinkTo}
              className="font-medium text-stone-950 underline underline-offset-4 hover:text-stone-700"
            >
              {footerLinkLabel}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
