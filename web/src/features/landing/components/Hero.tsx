import { Link } from "react-router";

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-10 pb-10 sm:px-6 sm:pt-20 sm:pb-16 lg:pt-24">
      <div className="mx-auto max-w-4xl text-center">
        <h1 className="font-serif text-[2.25rem] leading-[1.12] tracking-tight text-ink sm:text-5xl sm:leading-[1.08] md:text-6xl lg:text-7xl">
          AI Marketing Agent{" "}
          <br className="hidden sm:block" />
          for Independent Artists.
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-ink/80 sm:mt-6 sm:text-lg">
          Find the right blogs, get real coverage, and grow your audience — automatically.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-4 sm:mt-10 sm:gap-8">
          <Link
            to="/signup"
            className="bg-ink px-7 py-3 text-sm font-medium text-cream transition-opacity hover:opacity-85 sm:px-8"
          >
            Get Started
          </Link>
          <Link
            to="/login"
            className="border-b border-ink pb-0.5 text-sm font-medium text-ink transition-opacity hover:opacity-70"
          >
            Login
          </Link>
        </div>
      </div>

      <div className="mt-9 overflow-hidden rounded-t-xl sm:mt-14 sm:rounded-t-2xl">
        <img
          src="/assets/images/hero%20bg%201.png"
          alt="Independent artist recording vocals in a studio"
          fetchPriority="high"
          decoding="async"
          className="aspect-[4/3] max-h-[560px] w-full object-cover object-center sm:aspect-[16/9]"
        />
      </div>
    </section>
  );
}
