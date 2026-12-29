import { Music, Plus } from "lucide-react";
import { Link } from "react-router";
import { Seo } from "../../../components/Seo";
import { buttonClass } from "../../../components/ui/buttonClass";
import { TYPE_LABELS, useReleases } from "../hooks";

function ReleasesSkeleton() {
  return (
    <div
      className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      aria-busy="true"
      aria-label="Loading releases"
    >
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="space-y-3">
          <div className="aspect-square w-full animate-pulse rounded-2xl bg-panel motion-reduce:animate-none" />
          <div className="h-5 w-3/4 animate-pulse rounded-md bg-panel motion-reduce:animate-none" />
          <div className="h-4 w-1/2 animate-pulse rounded-md bg-panel motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}

export function ReleasesPage() {
  const { data, error, isPending, refetch } = useReleases();

  return (
    <>
      <Seo title="Releases | Indie" noindex />
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold leading-8 tracking-[-0.5px] text-body md:text-[28px] md:leading-9">
          Releases
        </h1>
        <Link
          to="/app/releases/new"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-black px-5 text-sm font-semibold text-white transition-colors hover:bg-[#262626]"
        >
          <Plus size={18} strokeWidth={2} aria-hidden="true" />
          Add release
        </Link>
      </header>

      {isPending && <ReleasesSkeleton />}

      {!isPending && error && (
        <div role="alert" className="mt-8 py-6">
          <p className="text-sm text-body">Something went wrong. Please try again.</p>
          <button
            type="button"
            onClick={() => {
              void refetch();
            }}
            className={`${buttonClass("outline")} mt-4`}
          >
            Try again
          </button>
        </div>
      )}

      {!isPending && !error && data?.length === 0 && (
        <div className="mt-8 flex min-h-[340px] flex-col items-center justify-center rounded-[20px] border border-hairline bg-white px-6 py-12 text-center">
          <span className="flex h-[72px] w-[72px] items-center justify-center rounded-[18px] bg-panel text-body">
            <Music size={32} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-xl font-semibold leading-7 tracking-[-0.5px] text-body">
            No releases yet
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-subtle">
            Add your song, EP, or album with cover art and a short snippet to get started.
          </p>
          <Link to="/app/releases/new" className={`${buttonClass("outline")} mt-5`}>
            <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
            Add your first release
          </Link>
        </div>
      )}

      {!isPending && !error && data && data.length > 0 && (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {data.map((release) => (
            <li key={release.id} className="group">
              <div className="overflow-hidden rounded-2xl border border-hairline bg-panel">
                {release.coverUrl ? (
                  <img
                    src={release.coverUrl}
                    alt={release.title}
                    className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex aspect-square w-full items-center justify-center text-subtle">
                    <Music size={32} strokeWidth={1.5} aria-hidden="true" />
                  </div>
                )}
              </div>
              <p className="mt-3 truncate text-sm font-semibold text-body">{release.title}</p>
              <p className="mt-0.5 text-sm text-subtle">
                {TYPE_LABELS[release.type]} · {release.releaseDate ?? "No date yet"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
