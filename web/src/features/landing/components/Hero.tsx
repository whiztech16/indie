import { Link } from "react-router";

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-16 pb-12 sm:pt-24 sm:pb-16">
      <div className="mx-auto max-w-4xl text-center">
        <h1 className="font-serif text-5xl leading-[1.08] tracking-tight text-ink sm:text-6xl md:text-7xl">
          AI Marketing Agent
          <br />
          for Independent Artists.
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base text-ink/80 sm:text-lg">
          Find the right blogs, get real coverage, and grow your audience — automatically.
        </p>

        <div className="mt-10 flex items-center justify-center gap-8">
          <Link
            to="/login"
            className="bg-ink px-8 py-3 text-sm font-medium text-cream transition-opacity hover:opacity-85"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="border-b border-ink pb-0.5 text-sm font-medium text-ink transition-opacity hover:opacity-70"
          >
            Get Started
          </Link>
        </div>
      </div>

      <div className="mt-14 overflow-hidden rounded-t-2xl">
        <img
          src="/assets/images/hero%20bg%201.png"
          alt="Independent artist recording vocals in a studio"
          fetchPriority="high"
          decoding="async"
          className="aspect-[16/9] max-h-[560px] w-full object-cover object-center"
        />
      </div>
    </section>
  );
}
