import { RELEASE_TYPES } from "@indie/shared";
import { ChevronDown, MoreHorizontal, Music, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { Seo } from "../../../components/Seo";
import { buttonClass } from "../../../components/ui/buttonClass";
import { ApiError } from "../../../lib/api";
import {
  TYPE_LABELS,
  useDeleteRelease,
  useReleases,
  type Release,
  type ReleaseType,
} from "../hooks";

const MAX_RELEASES = 10;
const EMPTY_IMG = "/assets/images/indie%20card%20release.png";

type StatusKey = "Ready" | "Incomplete" | "Draft";

const STATUS_STYLE: Record<StatusKey, { pill: string; dot: string }> = {
  Ready: { pill: "bg-lemon-soft text-lemon-dark", dot: "bg-lemon-dark" },
  Incomplete: { pill: "bg-panel text-body", dot: "bg-subtle" },
  Draft: { pill: "bg-panel text-body", dot: "border border-subtle" },
};

function getStatus(r: Release): StatusKey {
  if (r.coverUrl && r.snippetUrl) return "Ready";
  if (r.coverUrl || r.snippetUrl) return "Incomplete";
  return "Draft";
}

function formatDate(date: string | null) {
  if (!date) return "—";
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function CoverThumb({ release, size }: Readonly<{ release: Release; size: "sm" | "md" }>) {
  const cls = size === "sm" ? "h-10 w-10" : "h-11 w-11";
  if (release.coverUrl) {
    return (
      <img
        src={release.coverUrl}
        alt={release.title}
        className={`${cls} shrink-0 rounded-lg border border-hairline object-cover`}
      />
    );
  }
  return (
    <span
      className={`${cls} flex shrink-0 items-center justify-center rounded-lg border border-hairline bg-panel text-subtle`}
    >
      <Music size={18} strokeWidth={1.6} aria-hidden="true" />
    </span>
  );
}

function StatusBadge({ release, compact }: Readonly<{ release: Release; compact?: boolean }>) {
  const status = getStatus(release);
  const style = STATUS_STYLE[status];
  const padding = compact ? "px-2.5 text-[11px]" : "px-3 text-xs";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full py-1 font-medium ${padding} ${style.pill}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

function RowMenu({
  id,
  title,
  onDelete,
}: Readonly<{ id: string; title: string; onDelete: () => void }>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Actions for ${title}`}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-body hover:bg-panel"
      >
        <MoreHorizontal size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-1 w-44 rounded-xl border border-hairline bg-white py-1 shadow-lg"
        >
          <Link
            to={`/app/releases/${id}?edit=1`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-body hover:bg-panel"
          >
            <Pencil size={15} strokeWidth={1.75} aria-hidden="true" />
            Edit release
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2 text-left text-sm font-medium text-danger hover:bg-danger-soft"
          >
            <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
            Delete release
          </button>
        </div>
      )}
    </div>
  );
}

function DeleteBanner({
  release,
  pending,
  onCancel,
  onConfirm,
}: Readonly<{
  release: Release;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}>) {
  return (
    <div
      role="alert"
      className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/25 bg-danger-soft px-4 py-3"
    >
      <p className="text-sm text-body">
        Delete <strong>{release.title}</strong>? This cannot be undone.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={onCancel}
          className="cursor-pointer rounded-full bg-white px-4 py-1.5 text-xs font-medium text-body hover:bg-panel disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onConfirm}
          className="cursor-pointer rounded-full bg-danger px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          {pending ? "Deleting..." : "Confirm delete"}
        </button>
      </div>
    </div>
  );
}

function ReleasesList({
  items,
  onDelete,
}: Readonly<{ items: Release[]; onDelete: (release: Release) => void }>) {
  if (items.length === 0) {
    return (
      <p className="mt-6 border-t border-hairline py-10 text-center text-sm text-subtle">
        No releases match your search or filter.
      </p>
    );
  }

  return (
    <>
      <table className="mt-5 hidden w-full border-collapse text-left md:table">
        <thead>
          <tr className="border-b border-hairline text-xs font-semibold text-subtle">
            <th scope="col" className="py-3 pr-4">
              Release
            </th>
            <th scope="col" className="px-4 py-3">
              Type
            </th>
            <th scope="col" className="px-4 py-3">
              Release date
            </th>
            <th scope="col" className="px-4 py-3">
              Status
            </th>
            <th scope="col" className="py-3 pl-4 text-right">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {items.map((r) => (
            <tr key={r.id} className="transition-colors hover:bg-panel/50">
              <td className="py-3.5 pr-4">
                <Link to={`/app/releases/${r.id}`} className="flex items-center gap-3.5">
                  <CoverThumb release={r} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-body">{r.title}</p>
                    <p className="truncate text-xs text-subtle">{r.genre || "No genre"}</p>
                  </div>
                </Link>
              </td>
              <td className="px-4 py-3.5">
                <span className="rounded-full bg-panel px-3 py-1 text-xs font-medium text-body">
                  {TYPE_LABELS[r.type]}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-sm text-body">
                {formatDate(r.releaseDate)}
              </td>
              <td className="px-4 py-3.5">
                <StatusBadge release={r} />
              </td>
              <td className="py-3.5 pl-4 text-right">
                <RowMenu id={r.id} title={r.title} onDelete={() => onDelete(r)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="mt-4 divide-y divide-hairline border-t border-hairline md:hidden">
        {items.map((r) => (
          <li key={r.id} className="flex items-center gap-3 py-3.5">
            <Link to={`/app/releases/${r.id}`} className="flex min-w-0 flex-1 items-center gap-3">
              <CoverThumb release={r} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-body">{r.title}</p>
                <p className="mt-0.5 truncate text-xs text-subtle">
                  {TYPE_LABELS[r.type]} · {formatDate(r.releaseDate)}
                </p>
              </div>
            </Link>
            <StatusBadge release={r} compact />
            <RowMenu id={r.id} title={r.title} onDelete={() => onDelete(r)} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function ReleasesPage() {
  const { data, error, isPending, refetch } = useReleases();
  const remove = useDeleteRelease();

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | ReleaseType>("all");
  const [deleting, setDeleting] = useState<Release | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter(
      (r) =>
        (typeFilter === "all" || r.type === typeFilter) &&
        (!q || r.title.toLowerCase().includes(q)),
    );
  }, [data, query, typeFilter]);

  function confirmDelete() {
    if (!deleting) return;
    setDeleteError("");
    remove.mutate(deleting.id, {
      onSuccess: () => setDeleting(null),
      onError: (err) =>
        setDeleteError(err instanceof ApiError ? err.message : "Could not delete release."),
    });
  }

  return (
    <>
      <Seo title="Releases | Indie" noindex />
      <div className="max-w-6xl">
        <h1 className="sr-only">Releases</h1>

        {isPending && (
          <div className="mt-6 space-y-3" aria-busy="true" aria-label="Loading releases">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl bg-panel motion-reduce:animate-none"
              />
            ))}
          </div>
        )}

        {!isPending && error && (
          <div role="alert" className="mt-8">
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
          <div className="flex min-h-[calc(100vh-12rem)] flex-col items-center justify-center py-12 text-center">
            <div className="mb-3 flex h-44 w-64 items-center justify-center overflow-hidden sm:h-52 sm:w-72">
              <img
                src={EMPTY_IMG}
                alt=""
                className="h-full w-full scale-[1.65] select-none object-contain"
              />
            </div>
            <h2 className="text-3xl font-bold tracking-[-0.5px] text-body sm:text-4xl">
              No releases yet.
            </h2>
            <p className="mt-3 max-w-md text-base leading-6 text-subtle">
              Add a release to start running campaigns, get media coverage, and grow your audience
              with Indie.
            </p>
            <Link
              to="/app/releases/new"
              className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-black px-8 text-sm font-semibold text-white hover:bg-[#262626]"
            >
              <Plus size={18} strokeWidth={2.25} aria-hidden="true" />
              Add release
            </Link>
          </div>
        )}

        {!isPending && !error && data && data.length > 0 && (
          <>
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
              <p className="text-sm text-subtle">
                Your music releases for campaigns, outreach, and promotion.
              </p>
              <Link
                to="/app/releases/new"
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-black px-5 text-sm font-semibold text-white hover:bg-[#262626]"
              >
                <Plus size={17} strokeWidth={2} aria-hidden="true" />
                Add release
              </Link>
            </header>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium text-subtle">
                {data.length} of {MAX_RELEASES} releases
              </p>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative w-full sm:w-64">
                  <Search
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search releases..."
                    aria-label="Search releases"
                    className="h-10 w-full rounded-xl border border-hairline bg-white pl-10 pr-3 text-sm text-body outline-none placeholder:text-subtle focus:border-black"
                  />
                </div>

                <div className="relative w-full sm:w-auto">
                  <select
                    aria-label="Filter by type"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as "all" | ReleaseType)}
                    className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-hairline bg-white pl-3.5 pr-9 text-sm font-medium text-body outline-none focus:border-black"
                  >
                    <option value="all">All types</option>
                    {RELEASE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={15}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-subtle"
                  />
                </div>
              </div>
            </div>

            {deleting && (
              <DeleteBanner
                release={deleting}
                pending={remove.isPending}
                onCancel={() => {
                  setDeleting(null);
                  setDeleteError("");
                }}
                onConfirm={confirmDelete}
              />
            )}

            {deleteError && (
              <p role="alert" className="mt-3 text-sm text-danger">
                {deleteError}
              </p>
            )}

            <ReleasesList
              items={filtered}
              onDelete={(release) => {
                setDeleteError("");
                setDeleting(release);
              }}
            />
          </>
        )}
      </div>
    </>
  );
}
