import {
  ArrowLeft,
  CheckCircle2,
  Link2,
  Megaphone,
  MoreVertical,
  Music,
  Pencil,
  Send,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { Seo } from "../../../components/Seo";
import { safeHref } from "../../../lib/forms";
import { ApiError } from "../../../lib/api";
import { PlatformIcon } from "../../settings/components/PlatformIcon";
import { ReleaseForm } from "../components/ReleaseForm";
import { SavedVideo } from "../components/SavedVideo";
import { TYPE_LABELS, useDeleteRelease, useRelease } from "../hooks";

type TabKey = "overview" | "campaigns" | "outreach";

const TABS: { key: TabKey; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "campaigns", label: "Campaigns" },
  { key: "outreach", label: "Outreach" },
];

const STREAMING_LINKS = [
  { key: "spotify", label: "Spotify link" },
  { key: "appleMusic", label: "Apple Music link" },
  { key: "audiomack", label: "Audiomack link" },
  { key: "soundcloud", label: "SoundCloud link" },
  { key: "youtube", label: "YouTube link" },
] as const;

function formatDate(date: string | null): string | null {
  if (!date) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function EditReleasePage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const remove = useDeleteRelease();
  // Keep the observer from fetching the deleted record while navigating back.
  const deleting = remove.variables === id && (remove.isPending || remove.isSuccess);
  const { data, error, isPending, refetch } = useRelease(id, deleting);
  const menuRef = useRef<HTMLDivElement>(null);

  const [tab, setTab] = useState<TabKey>("overview");
  const [editing, setEditing] = useState(searchParams.get("edit") === "1");
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  function closeEditing() {
    setEditing(false);
    if (searchParams.get("edit")) {
      const next = new URLSearchParams(searchParams);
      next.delete("edit");
      setSearchParams(next, { replace: true });
    }
  }

  useEffect(() => {
    if (!menuOpen) return;
    function onClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  function handleDelete() {
    if (!id) return;
    setDeleteError("");
    remove.mutate(id, {
      onSuccess: () => {
        void navigate("/app/releases", { replace: true });
      },
      onError: (caught) => {
        setDeleteError(
          caught instanceof ApiError ? caught.message : "Could not delete this release.",
        );
      },
    });
  }

  if (isPending) {
    return (
      <div className="max-w-6xl space-y-6" aria-busy="true" aria-label="Loading release">
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 animate-pulse rounded-2xl bg-panel motion-reduce:animate-none" />
          <div className="space-y-2.5">
            <div className="h-7 w-48 animate-pulse rounded-lg bg-panel motion-reduce:animate-none" />
            <div className="h-4 w-64 animate-pulse rounded-md bg-panel motion-reduce:animate-none" />
          </div>
        </div>
        <div className="h-80 animate-pulse rounded-2xl bg-panel motion-reduce:animate-none" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div role="alert" className="max-w-6xl py-8">
        <p className="text-sm text-body">
          {error instanceof ApiError && error.status === 404
            ? "Release not found."
            : "Could not load this release."}
        </p>
        <div className="mt-4 flex items-center gap-4">
          <Link to="/app/releases" className="text-sm font-semibold underline underline-offset-4">
            Back to releases
          </Link>
          {!(error instanceof ApiError && error.status === 404) && (
            <button
              type="button"
              onClick={() => {
                void refetch();
              }}
              className="cursor-pointer text-sm font-semibold underline underline-offset-4"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  const formattedDate = formatDate(data.releaseDate);
  const ready = Boolean(data.coverUrl && data.snippetUrl);
  const metaParts = [
    TYPE_LABELS[data.type],
    data.genre,
    formattedDate ? `Released ${formattedDate}` : null,
  ].filter(Boolean);

  if (editing) {
    return (
      <>
        <Seo title={`Edit ${data.title} | Releases | Indie`} noindex />
        <div className="max-w-6xl">
          <header className="flex items-start gap-4 border-b border-hairline pb-6 sm:gap-5">
            <button
              type="button"
              onClick={closeEditing}
              aria-label="Back to release overview"
              className="mt-1 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-body transition-colors hover:bg-panel"
            >
              <ArrowLeft size={22} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <div>
              <h1 className="text-2xl font-bold leading-8 tracking-[-0.5px] text-body sm:text-3xl sm:leading-9">
                Edit release
              </h1>
              <p className="mt-1 text-sm text-subtle sm:text-base">
                Update the details, artwork, snippets, or streaming links for {data.title}.
              </p>
            </div>
          </header>
          <ReleaseForm
            key={data.id}
            release={data}
            onCancel={closeEditing}
            onSaved={closeEditing}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <Seo title={`${data.title} | Releases | Indie`} noindex />
      <div className="max-w-6xl">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3 sm:gap-4">
            <Link
              to="/app/releases"
              aria-label="Back to releases"
              className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-body transition-colors hover:bg-panel"
            >
              <ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" />
            </Link>

            {data.coverUrl ? (
              <img
                src={data.coverUrl}
                alt={data.title}
                className="h-16 w-16 shrink-0 rounded-2xl border border-hairline object-cover sm:h-24 sm:w-24"
              />
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-hairline bg-panel text-subtle sm:h-24 sm:w-24">
                <Music size={26} strokeWidth={1.5} aria-hidden="true" />
              </span>
            )}

            <div className="min-w-0 flex-1 pt-0.5">
              <h1 className="truncate text-xl font-bold leading-7 tracking-[-0.5px] text-body sm:text-3xl sm:leading-9">
                {data.title}
              </h1>
              <p className="mt-1 break-words text-xs text-subtle sm:text-sm">
                {metaParts.join(" · ")}
              </p>
              <span
                className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium sm:mt-2.5 ${
                  ready ? "bg-lemon-soft text-lemon-dark" : "bg-panel text-subtle"
                }`}
              >
                {ready && <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />}
                {ready ? "Ready" : "Draft"}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 sm:shrink-0 sm:pt-1">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-hairline bg-white px-5 text-sm font-semibold text-body transition-colors hover:bg-panel sm:flex-none"
            >
              <Pencil size={15} strokeWidth={1.75} aria-hidden="true" />
              Edit release
            </button>

            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                aria-label="More options"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-hairline bg-white text-body transition-colors hover:bg-panel"
              >
                <MoreVertical size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 z-40 mt-2 w-48 overflow-hidden rounded-xl border border-hairline bg-white py-1 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmingDelete(true);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-danger transition-colors hover:bg-danger-soft"
                  >
                    <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                    Delete release
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {confirmingDelete && (
          <div
            role="alert"
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/25 bg-danger-soft px-4 py-3"
          >
            <p className="text-sm text-body">
              Delete <strong>{data.title}</strong>? This cannot be undone.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={remove.isPending}
                onClick={() => setConfirmingDelete(false)}
                className="cursor-pointer rounded-full bg-white px-4 py-1.5 text-xs font-medium text-body hover:bg-panel disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={remove.isPending}
                onClick={handleDelete}
                className="cursor-pointer rounded-full bg-danger px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {remove.isPending ? "Deleting..." : "Confirm delete"}
              </button>
            </div>
          </div>
        )}

        {deleteError && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {deleteError}
          </p>
        )}

        <div
          className="mt-6 flex gap-6 overflow-x-auto border-b border-hairline sm:mt-7 sm:gap-7"
          role="tablist"
          aria-label="Release sections"
        >
          {TABS.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.key)}
                className={`relative cursor-pointer pb-3 text-sm font-semibold transition-colors ${
                  active ? "text-body" : "text-subtle hover:text-body"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-lemon"
                  />
                )}
              </button>
            );
          })}
        </div>

        {tab === "overview" && (
          <div className="grid gap-10 py-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <section className="lg:border-r lg:border-hairline lg:pr-10">
              <h2 className="text-base font-bold text-body">Release details</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="grid grid-cols-[100px_1fr] gap-3 sm:grid-cols-[120px_1fr] sm:gap-4">
                  <dt className="text-subtle">Title</dt>
                  <dd className="break-words font-semibold text-body">{data.title}</dd>
                </div>
                <div className="grid grid-cols-[100px_1fr] gap-3 sm:grid-cols-[120px_1fr] sm:gap-4">
                  <dt className="text-subtle">Type</dt>
                  <dd className="font-semibold text-body">{TYPE_LABELS[data.type]}</dd>
                </div>
                <div className="grid grid-cols-[100px_1fr] gap-3 sm:grid-cols-[120px_1fr] sm:gap-4">
                  <dt className="text-subtle">Genre</dt>
                  <dd className="break-words font-semibold text-body">{data.genre || "Not set"}</dd>
                </div>
                <div className="grid grid-cols-[100px_1fr] gap-3 sm:grid-cols-[120px_1fr] sm:gap-4">
                  <dt className="text-subtle">Release date</dt>
                  <dd className="font-semibold text-body">{formattedDate || "Not set"}</dd>
                </div>
                <div className="grid grid-cols-[100px_1fr] gap-3 sm:grid-cols-[120px_1fr] sm:gap-4">
                  <dt className="text-subtle">Explicit content</dt>
                  <dd className="font-semibold text-body">{data.explicit ? "Yes" : "No"}</dd>
                </div>
              </dl>
            </section>

            <section className="space-y-7">
              <div>
                <h2 className="text-base font-bold text-body">Audio</h2>
                {data.snippetUrl ? (
                  <div className="mt-3 rounded-2xl bg-panel px-4 py-3">
                    <audio src={data.snippetUrl} controls className="h-9 w-full" />
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-subtle">No audio snippet uploaded yet.</p>
                )}
              </div>

              <div>
                <h2 className="text-base font-bold text-body">Video</h2>
                {data.videoSnippetUrl ? (
                  <SavedVideo
                    key={data.videoSnippetUrl}
                    src={data.videoSnippetUrl}
                    className="mt-3 max-h-56 w-full max-w-sm rounded-2xl bg-black"
                  />
                ) : (
                  <p className="mt-2 text-sm text-subtle">No video snippet uploaded yet.</p>
                )}
              </div>

              <div>
                <h2 className="text-base font-bold text-body">Streaming links</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {STREAMING_LINKS.map(({ key, label }) => {
                    const href = safeHref(data.links[key]);
                    const inner = (
                      <>
                        <PlatformIcon platform={key} />
                        <span className={`truncate text-sm ${href ? "text-body" : "text-subtle"}`}>
                          {label}
                        </span>
                        <Link2
                          size={15}
                          strokeWidth={1.75}
                          aria-hidden="true"
                          className={`ml-auto shrink-0 ${href ? "text-body/75" : "text-subtle/50"}`}
                        />
                      </>
                    );

                    if (href) {
                      return (
                        <a
                          key={key}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 rounded-full border border-hairline bg-white px-4 py-2.5 transition-colors hover:bg-panel"
                        >
                          {inner}
                        </a>
                      );
                    }

                    return (
                      <div
                        key={key}
                        className="flex items-center gap-3 rounded-full border border-hairline bg-white px-4 py-2.5 opacity-60"
                      >
                        {inner}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === "campaigns" && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-panel text-body">
              <Megaphone size={28} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-body">No campaigns for this release</h2>
            <p className="mt-1 max-w-sm text-sm text-subtle">
              Campaigns linked to {data.title} will appear here once campaigns are available.
            </p>
          </div>
        )}

        {tab === "outreach" && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-panel text-body">
              <Send size={28} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-body">No outreach yet</h2>
            <p className="mt-1 max-w-sm text-sm text-subtle">
              Pitches and follow-ups sent for {data.title} will appear here.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
