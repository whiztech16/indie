import { useAuth } from "@clerk/react";
import { RELEASE_TYPES, UPLOAD_LIMITS, createReleaseSchema } from "@indie/shared";
import { useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Link2, Music, Upload, Video } from "lucide-react";
import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError, useApi, useUpload } from "../../../lib/api";
import { issuesToErrors, withScheme } from "../../../lib/forms";
import { matchGenres } from "../../../lib/genres";
import { SearchSelect } from "../../onboarding/components/SearchSelect";
import { PlatformIcon } from "../../settings/components/PlatformIcon";
import { TYPE_LABELS, type Release } from "../hooks";
import { saveRelease, type SaveProgress } from "../saveRelease";
import { Field } from "./Field";
import { useObjectUrl } from "./FilePicker";
import { SavedVideo } from "./SavedVideo";

const inputClass =
  "w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-body outline-none transition-colors placeholder:text-subtle/70 focus:border-black";

const MUSIC_LINKS = [
  { key: "spotify", label: "Spotify link" },
  { key: "appleMusic", label: "Apple Music link" },
  { key: "youtube", label: "YouTube link" },
  { key: "audiomack", label: "Audiomack link" },
  { key: "soundcloud", label: "SoundCloud link" },
] as const;

async function checkCover(file: File): Promise<string> {
  if (!["image/jpeg", "image/png"].includes(file.type)) return "Please choose a JPG or PNG image.";
  if (file.size > UPLOAD_LIMITS.coverBytes) return "That image is too large. The limit is 5 MB.";
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    bitmap.close();
    const min = UPLOAD_LIMITS.coverMinPixels;
    if (width < min || height < min) return `Cover art must be at least ${min} × ${min} pixels.`;
    if (width > 8000 || height > 8000) return "Cover art must be 8000 × 8000 pixels or smaller.";
  } catch {
    return "We could not read that image. Please try another.";
  }
  return "";
}

const snippetLimitMB = UPLOAD_LIMITS.snippetBytes / (1024 * 1024);
const videoLimitMB = UPLOAD_LIMITS.videoSnippetBytes / (1024 * 1024);

function checkSnippet(file: File): string {
  const okType =
    ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/mp4", "audio/x-m4a", "audio/aac"].includes(
      file.type,
    ) || /\.(mp3|wav|m4a)$/i.test(file.name);
  if (!okType) return "Please choose an MP3, WAV, or M4A file.";
  if (file.size > UPLOAD_LIMITS.snippetBytes) return `That file is too large. The limit is ${snippetLimitMB} MB.`;
  return "";
}

function checkVideoSnippet(file: File): string {
  const okType =
    ["video/mp4", "video/quicktime", "video/webm"].includes(file.type) ||
    /\.(mp4|mov|webm)$/i.test(file.name);
  if (!okType) return "Please choose an MP4, MOV, or WebM video.";
  if (file.size > UPLOAD_LIMITS.videoSnippetBytes) {
    return `That video is too large. The limit is ${videoLimitMB} MB.`;
  }
  return "";
}

export function ReleaseForm({
  release,
  onCancel,
  onSaved,
}: {
  release?: Release;
  onCancel?: () => void;
  onSaved?: () => void;
}) {
  const api = useApi();
  const upload = useUpload();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { userId } = useAuth();
  const coverInputId = useId();
  const snippetInputId = useId();
  const videoInputId = useId();
  const isEditing = Boolean(release);
  // Resume after a partial upload without creating a second release.
  const progress = useRef<SaveProgress>({ uploaded: new Map() });

  const [title, setTitle] = useState(release?.title ?? "");
  const [rightsConfirmed, setRightsConfirmed] = useState(
    release?.snippetRightsConfirmed ?? false,
  );
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [snippetFile, setSnippetFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [removeVideo, setRemoveVideo] = useState(false);
  const [checkingVideo, setCheckingVideo] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const coverPreview = useObjectUrl(coverFile) ?? release?.coverUrl ?? null;
  const snippetPreview = useObjectUrl(snippetFile) ?? release?.snippetUrl ?? null;
  const localVideo = useObjectUrl(videoFile);
  const videoPreview = removeVideo ? null : localVideo ?? release?.videoSnippetUrl;

  useEffect(() => {
    if (!checkingVideo || !videoFile) return;
    const timer = window.setTimeout(() => {
      setCheckingVideo(false);
      setVideoFile(null);
      setErrors(current => ({ ...current, video: "Video preview timed out. Try an H.264 MP4." }));
    }, 15000);
    return () => window.clearTimeout(timer);
  }, [checkingVideo, videoFile]);

  async function onCoverChange(file: File | null) {
    if (!file) {
      setCoverFile(null);
      return;
    }
    const problem = await checkCover(file);
    setErrors((current) => ({ ...current, cover: problem }));
    if (!problem) setCoverFile(file);
  }

  function onSnippetChange(file: File | null) {
    if (!file) {
      setSnippetFile(null);
      return;
    }
    const problem = checkSnippet(file);
    setErrors((current) => ({ ...current, snippet: problem }));
    if (!problem) setSnippetFile(file);
  }

  function onVideoChange(file: File | null) {
    if (!file) {
      setVideoFile(null);
      return;
    }
    const problem = checkVideoSnippet(file);
    setErrors((current) => ({ ...current, video: problem }));
    if (!problem) {
      setRemoveVideo(false);
      setCheckingVideo(true);
      setVideoFile(file);
    }
  }

  function refreshRelease(saved?: Release) {
    if (saved) queryClient.setQueryData(["release", userId, saved.id], saved);
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: ["releases", userId] }),
      !saved && queryClient.invalidateQueries({ queryKey: ["release", userId, progress.current.id] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard", userId] }),
    ]);
  }

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || checkingVideo) return;
    setFormError("");
    const form = new FormData(event.currentTarget);
    const text = (key: string) => {
      const value = form.get(key);
      return typeof value === "string" ? value.trim() : "";
    };

    const links: Record<string, string> = {};
    for (const { key } of MUSIC_LINKS) {
      const url = withScheme(text(key));
      if (url) links[key] = url;
    }

    const id = release?.id ?? progress.current.id;
    const result = createReleaseSchema.safeParse({
      title,
      type: text("type"),
      ...(id || text("releaseDate") ? { releaseDate: text("releaseDate") } : {}),
      ...(id || text("genre") ? { genre: text("genre") } : {}),
      explicit: form.get("explicit") === "on",
      ...(id || Object.keys(links).length > 0 ? { links } : {}),
      ...(rightsConfirmed ? { rightsConfirmed: true } : {}),
    });

    const nextErrors: Record<string, string> = result.success
      ? {}
      : issuesToErrors(result.error.issues);

    if (!coverFile && !release?.coverUrl) nextErrors.cover = "Please upload cover artwork.";
    if (!snippetFile && !release?.snippetUrl) nextErrors.snippet = "Please upload an audio snippet.";
    if (!rightsConfirmed) {
      nextErrors.rightsConfirmed = "Please confirm you own the snippet and any samples in it.";
    }

    if (!result.success || Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);

    try {
      const saved = await saveRelease(api, upload, progress.current, id, result.data, {
        cover: coverFile,
        snippet: snippetFile,
        video: videoFile,
      }, removeVideo);
      await refreshRelease(saved);
      if (onSaved) onSaved();
      else void navigate("/app/releases");
    } catch (caught) {
      if (progress.current.id) void refreshRelease();
      setFormError(
        caught instanceof ApiError ? caught.message : "Something went wrong. Please try again.",
      );
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        void onSubmit(event);
      }}
      noValidate
    >
      <div className="grid gap-10 border-b border-hairline py-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="space-y-6 lg:border-r lg:border-hairline lg:pr-10">
          <h2 className="text-xl font-bold tracking-[-0.3px] text-body">Release details</h2>

          <Field label="Release title" required error={errors.title}>
            <div className="relative">
              <input
                aria-label="Release title"
                placeholder="Enter release title"
                maxLength={120}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className={`${inputClass} pr-16`}
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-subtle">
                {title.length}/120
              </span>
            </div>
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Release type" required error={errors.type}>
              <select
                name="type"
                aria-label="Release type"
                defaultValue={release?.type ?? ""}
                className={inputClass}
              >
                <option value="" disabled>
                  Select release type
                </option>
                {RELEASE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Release date" error={errors.releaseDate}>
              <input
                type="date"
                name="releaseDate"
                aria-label="Release date"
                defaultValue={release?.releaseDate ?? ""}
                className={inputClass}
              />
            </Field>

            <SearchSelect
              name="genre"
              label="Genre"
              search={matchGenres}
              defaultValue={release?.genre ?? ""}
              emptyText="No genre found. Try Other."
              error={errors.genre}
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3.5 pt-1">
            <input
              type="checkbox"
              name="explicit"
              defaultChecked={release?.explicit ?? false}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-black"
            />
            <span>
              <span className="block text-sm font-semibold text-body">Explicit content</span>
              <span className="text-sm text-subtle">This release contains explicit content.</span>
            </span>
          </label>
        </section>

        <section className="space-y-6">
          <div>
            <p className="mb-2.5 text-sm font-semibold text-body">
              Cover artwork <span className="text-danger">*</span>
            </p>
            <input
              id={coverInputId}
              type="file"
              accept="image/jpeg,image/png"
              className="sr-only"
              onChange={(event) => {
                void onCoverChange(event.target.files?.[0] ?? null);
                event.target.value = "";
              }}
            />
            {coverPreview ? (
              <div className="flex flex-wrap items-center gap-4">
                <img
                  src={coverPreview}
                  alt="Cover art preview"
                  className="h-28 w-28 shrink-0 rounded-2xl border border-hairline object-cover sm:h-32 sm:w-32"
                />
                <label
                  htmlFor={coverInputId}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-hairline bg-white px-5 text-sm font-medium text-body transition-colors hover:bg-panel"
                >
                  <Upload size={15} strokeWidth={1.75} aria-hidden="true" />
                  Replace artwork
                </label>
              </div>
            ) : (
              <label
                htmlFor={coverInputId}
                className={`flex min-h-[168px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed bg-white px-6 py-6 text-center transition-colors hover:bg-panel/40 ${
                  errors.cover ? "border-danger" : "border-outline/60"
                }`}
              >
                <ImagePlus size={28} strokeWidth={1.6} aria-hidden="true" className="text-body" />
                <p className="mt-3 text-sm font-semibold text-body">Upload cover art</p>
                <p className="mt-1 text-xs text-subtle">JPG or PNG · Max 5 MB</p>
                <p className="text-xs text-subtle">1000 × 1000 to 8000 × 8000 px</p>
              </label>
            )}
            {errors.cover && (
              <p role="alert" className="mt-1.5 text-xs text-danger">
                {errors.cover}
              </p>
            )}
          </div>

          <div>
            <p className="mb-2.5 text-sm font-semibold text-body">
              Audio snippet <span className="text-danger">*</span>
            </p>
            <input
              id={snippetInputId}
              type="file"
              accept="audio/mpeg,audio/wav,audio/mp4,.mp3,.wav,.m4a"
              className="sr-only"
              onChange={(event) => {
                onSnippetChange(event.target.files?.[0] ?? null);
                event.target.value = "";
              }}
            />
            {snippetPreview ? (
              <div className="space-y-3 rounded-2xl bg-panel p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate text-sm font-medium text-body">
                    {snippetFile ? snippetFile.name : "Current audio snippet"}
                  </p>
                  <label
                    htmlFor={snippetInputId}
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-white px-3.5 text-xs font-medium text-body transition-colors hover:bg-white/80"
                  >
                    <Upload size={13} strokeWidth={1.75} aria-hidden="true" />
                    Replace
                  </label>
                </div>
                <audio src={snippetPreview} controls className="h-9 w-full" />
              </div>
            ) : (
              <label
                htmlFor={snippetInputId}
                className={`flex min-h-[144px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed bg-white px-6 py-6 text-center transition-colors hover:bg-panel/40 ${
                  errors.snippet ? "border-danger" : "border-outline/60"
                }`}
              >
                <Music size={26} strokeWidth={1.6} aria-hidden="true" className="text-body" />
                <p className="mt-3 text-sm font-semibold text-body">Upload audio snippet</p>
                <p className="mt-1 text-xs text-subtle">MP3, WAV or M4A · Max {snippetLimitMB} MB</p>
                <p className="text-xs text-subtle">
                  {UPLOAD_LIMITS.snippetMinSeconds} – {UPLOAD_LIMITS.snippetMaxSeconds} seconds
                </p>
              </label>
            )}
            {errors.snippet && (
              <p role="alert" className="mt-1.5 text-xs text-danger">
                {errors.snippet}
              </p>
            )}
          </div>

          <div>
            <p className="mb-2.5 text-sm font-semibold text-body">
              Video snippet <span className="font-normal text-subtle">(optional)</span>
            </p>
            <input
              id={videoInputId}
              disabled={saving}
              type="file"
              accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
              className="sr-only"
              onChange={(event) => {
                onVideoChange(event.target.files?.[0] ?? null);
                event.target.value = "";
              }}
            />
            {videoPreview ? (
              <div className="flex flex-wrap items-center gap-4">
                {!localVideo ? (
                  <SavedVideo key={videoPreview} src={videoPreview}
                    className="max-h-36 w-full max-w-[220px] rounded-2xl bg-black" />
                ) : (
                <video
                  key={videoPreview}
                  src={videoPreview}
                  preload="auto"
                  onLoadedData={({ currentTarget }) => {
                    if (!localVideo || localVideo !== videoPreview) return;
                    const { duration, videoWidth } = currentTarget;
                    const { snippetMinSeconds: min, snippetMaxSeconds: max } = UPLOAD_LIMITS;
                    if (!videoWidth || !Number.isFinite(duration) || duration < min - 0.5 || duration > max + 0.5) {
                      setVideoFile(null);
                      setErrors(current => ({
                        ...current, video: `Choose a playable video between ${min} and ${max} seconds.`,
                      }));
                    }
                    setCheckingVideo(false);
                  }}
                  onError={() => {
                    if (localVideo !== videoPreview) return;
                    setCheckingVideo(false);
                    setVideoFile(null);
                    setErrors(current => ({
                      ...current,
                      video: "This browser cannot play this video. Try an H.264 MP4.",
                    }));
                  }}
                  controls
                  className="max-h-36 w-full max-w-[220px] rounded-2xl bg-black"
                />
                )}
                <label
                  htmlFor={videoInputId}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-hairline bg-white px-5 text-sm font-medium text-body transition-colors hover:bg-panel"
                >
                  <Upload size={15} strokeWidth={1.75} aria-hidden="true" />
                  Replace video
                </label>
                <button
                  type="button"
                  disabled={saving}
                  className="cursor-pointer text-sm font-medium text-danger"
                  onClick={() => {
                    setCheckingVideo(false);
                    setRemoveVideo(!videoFile && Boolean(release?.videoSnippetUrl));
                    setVideoFile(null);
                    setErrors(current => ({ ...current, video: "" }));
                  }}
                >
                  {videoFile && release?.videoSnippetUrl ? "Cancel replacement" : "Remove video"}
                </button>
              </div>
            ) : (
              <label
                htmlFor={videoInputId}
                className={`flex min-h-[144px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed bg-white px-6 py-6 text-center transition-colors hover:bg-panel/40 ${
                  errors.video ? "border-danger" : "border-outline/60"
                }`}
              >
                <Video size={26} strokeWidth={1.6} aria-hidden="true" className="text-body" />
                <p className="mt-3 text-sm font-semibold text-body">Upload video snippet</p>
                <p className="mt-1 text-xs text-subtle">MP4, MOV or WebM · Max {videoLimitMB} MB</p>
                <p className="text-xs text-subtle">
                  {UPLOAD_LIMITS.snippetMinSeconds} – {UPLOAD_LIMITS.snippetMaxSeconds} seconds
                </p>
              </label>
            )}
            {checkingVideo && <p role="status" className="text-sm text-subtle">Checking video…</p>}
            {removeVideo && (
              <p role="status" className="mt-2 text-sm text-subtle">
                Saving will remove the video.{" "}
                <button type="button" disabled={saving} onClick={() => setRemoveVideo(false)}
                  className="cursor-pointer font-semibold underline">Undo</button>
              </p>
            )}
            {errors.video && (
              <p role="alert" className="mt-1.5 text-xs text-danger">
                {errors.video}
              </p>
            )}
          </div>

          <div>
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={rightsConfirmed}
                onChange={(event) => {
                    setRightsConfirmed(event.target.checked);
                    if (event.target.checked) setErrors(current => ({ ...current, rightsConfirmed: "" }));
                  }}
                className="h-4 w-4 shrink-0 cursor-pointer accent-black"
              />
              <span className="text-sm text-body">
                I confirm I own this snippet and any samples in it.{" "}
                <span className="text-danger">*</span>
              </span>
            </label>
            {errors.rightsConfirmed && (
              <p role="alert" className="mt-1 text-xs text-danger">
                {errors.rightsConfirmed}
              </p>
            )}
          </div>
        </section>
      </div>

      <section className="py-8">
        <h2 className="text-lg font-bold text-body">
          Music links <span className="font-normal text-subtle">(optional)</span>
        </h2>
        <p className="mt-1 text-sm text-subtle">Add links to where your release is already available.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MUSIC_LINKS.map(({ key, label }) => (
            <div key={key}>
              <label htmlFor={`release-${key}`} className="sr-only">
                {label}
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
                  <PlatformIcon platform={key} />
                </span>
                <input
                  id={`release-${key}`}
                  name={key}
                  type="url"
                  defaultValue={release?.links[key] ?? ""}
                  placeholder={label}
                  className={`w-full rounded-full border bg-white py-3 pl-12 pr-11 text-sm text-body outline-none transition-colors placeholder:text-body/80 focus:border-black ${
                    errors[`links.${key}`] ? "border-danger" : "border-hairline"
                  }`}
                />
                <Link2
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-body/75"
                />
              </div>
              {errors[`links.${key}`] && (
                <p className="mt-1 text-xs text-danger">{errors[`links.${key}`]}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {formError && (
        <p role="alert" className="mb-4 text-sm text-danger">
          {formError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 pb-4 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="w-full cursor-pointer rounded-full border border-hairline px-7 py-2.5 text-center text-sm font-medium text-body transition-colors hover:bg-panel sm:w-auto"
          >
            Cancel
          </button>
        ) : (
          <Link
            to="/app/releases"
            className="w-full rounded-full border border-hairline px-7 py-2.5 text-center text-sm font-medium text-body transition-colors hover:bg-panel sm:w-auto"
          >
            Cancel
          </Link>
        )}
        <button
          type="submit"
          disabled={saving || checkingVideo}
          className="w-full cursor-pointer rounded-full bg-black px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {saving
            ? isEditing
              ? "Saving..."
              : "Adding..."
            : isEditing
              ? "Save changes"
              : "Add release"}
        </button>
      </div>
    </form>
  );
}
