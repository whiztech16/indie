import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { Seo } from "../../../components/Seo";
import { ReleaseForm } from "../components/ReleaseForm";

export function NewReleasePage() {
  return (
    <>
      <Seo title="Add release | Indie" noindex />
      <div className="max-w-6xl">
        <header className="flex items-start gap-4 border-b border-hairline pb-6 sm:gap-5">
          <Link
            to="/app/releases"
            aria-label="Back to releases"
            className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-body transition-colors hover:bg-panel"
          >
            <ArrowLeft size={22} strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold leading-8 tracking-[-0.5px] text-body sm:text-3xl sm:leading-9">
              Add release
            </h1>
            <p className="mt-1 text-sm text-subtle sm:text-base">
              Provide the details, artwork, and a short audio snippet for your release.
            </p>
          </div>
        </header>
        <ReleaseForm />
      </div>
    </>
  );
}
