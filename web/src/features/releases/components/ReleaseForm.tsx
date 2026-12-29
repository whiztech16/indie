import { useAuth } from "@clerk/react";
import { RELEASE_TYPES, UPLOAD_LIMITS, createReleaseSchema } from "@indie/shared";
import { useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Music } from "lucide-react";
import { useId, useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError, useApi, useUpload } from "../../../lib/api";
import { issuesToErrors } from "../../../lib/forms";
import { matchGenres } from "../../../lib/genres";
import { SearchSelect } from "../../onboarding/components/SearchSelect";
import { PlatformIcon } from "../../settings/components/PlatformIcon";
import { TYPE_LABELS, type Release } from "../hooks";
import { Field } from "./Field";
import { useObjectUrl } from "./FilePicker";

const inputClass =
  "w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-body outline-none transition-colors placeholder:text-subtle/70 focus:border-black";

const MUSIC_LINKS = [
  { key: "spotify", label: "Spotify link" },
  { key: "appleMusic", label: "Apple Music link" },
  { key: "youtube", label: "YouTube link" },
  { key: "audiomack", label: "Audiomack link" },
  { key: "soundcloud", label: "SoundCloud link" },
] as const;

function withScheme(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  return /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

async function checkCover(file: File): Promise<string> {
  if (!["image/jpeg", "image/png"].includes(file.type)) return "Please choose a JPG or PNG image.";
  if (file.size > UPLOAD_LIMITS.coverBytes) return "That image is too large. The limit is 5 MB.";
  try {
    const { width, height } = await createImageBitmap(file);
    const min = UPLOAD_LIMITS.coverMinPixels;
    if (width < min || height < min) return `Cover art must be at least ${min} × ${min} pixels.`;
    if (width > 8000 || height > 8000) return "Cover art must be 8000 × 8000 pixels or smaller.";
  } catch {
    return "We could not read that image. Please try another.";
  }
  return "";
}

function checkSnippet(file: File): string {
  const okType =
    ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/mp4", "audio/x-m4a", "audio/aac"].includes(
      file.type,
    ) || /\.(mp3|wav|m4a)$/i.test(file.name);
  if (!okType) return "Please choose an MP3, WAV, or M4A file.";
  if (file.size > UPLOAD_LIMITS.snippetBytes) return "That file is too large. The limit is 10 MB.";
  return "";
}

export function ReleaseForm() {
  const api = useApi();
  const upload = useUpload();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { userId } = useAuth();
  const coverInputId = useId();
  const snippetInputId = useId();

  const [title, setTitle] = useState("");
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [snippetFile, setSnippetFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const coverPreview = useObjectUrl(coverFile);
  const snippetPreview = useObjectUrl(snippetFile);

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

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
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

    if (snippetFile && !rightsConfirmed) {
      setErrors({ rightsConfirmed: "Please confirm you own the snippet before uploading." });
      return;
    }

    const result = createReleaseSchema.safeParse({
      title,
      type: text("type"),
      ...(text("releaseDate") ? { releaseDate: text("releaseDate") } : {}),
      ...(text("genre") ? { genre: text("genre") } : {}),
      explicit: form.get("explicit") === "on",
      ...(Object.keys(links).length > 0 ? { links } : {}),
      ...(rightsConfirmed ? { rightsConfirmed: true } : {}),
    });

    if (!result.success) {
      setErrors(issuesToErrors(result.error.issues));
      return;
    }

    setErrors({});
    setSaving(true);

    try {
      const created = await api<Release>("/releases", {
        method: "POST",
        body: JSON.stringify(result.data),
      });

      if (coverFile) {
        await upload<Release>(`/releases/${created.id}/cover`, coverFile);
      }
      if (snippetFile) {
        await upload<Release>(`/releases/${created.id}/snippet`, snippetFile);
      }

      await queryClient.invalidateQueries({ queryKey: ["releases", userId] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard", userId] });
      void navigate("/app/releases");
    } catch (caught) {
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
              <select name="type" aria-label="Release type" defaultValue="" className={inputClass}>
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
                className={inputClass}
              />
            </Field>

            <SearchSelect
              name="genre"
              label="Genre"
              search={matchGenres}
              emptyText="No genre found. Try Other."
              error={errors.genre}
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3.5 pt-1">
            <input
              type="checkbox"
              name="explicit"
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
            <p className="mb-2.5 text-sm font-semibold text-body">Cover artwork</p>
            <label
              htmlFor={coverInputId}
              className={`flex min-h-[168px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed bg-white px-6 py-6 text-center transition-colors hover:bg-panel/40 ${
                errors.cover ? "border-danger" : "border-outline/60"
              }`}
            >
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
                <div className="flex flex-col items-center gap-2">
                  <img
                    src={coverPreview}
                    alt="Cover art preview"
                    className="h-24 w-24 rounded-xl object-cover"
                  />
                  <span className="text-xs font-medium text-subtle">Click to replace cover art</span>
                </div>
              ) : (
                <>
                  <ImagePlus size={28} strokeWidth={1.6} aria-hidden="true" className="text-body" />
                  <p className="mt-3 text-sm font-semibold text-body">Upload cover art</p>
                  <p className="mt-1 text-xs text-subtle">JPG or PNG · Max 5 MB</p>
                  <p className="text-xs text-subtle">1000 × 1000 to 8000 × 8000 px</p>
                </>
              )}
            </label>
            {errors.cover && (
              <p role="alert" className="mt-1.5 text-xs text-danger">
                {errors.cover}
              </p>
            )}
          </div>

          <div>
            <p className="mb-2.5 text-sm font-semibold text-body">Audio snippet</p>
            <label
              htmlFor={snippetInputId}
              className={`flex min-h-[144px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed bg-white px-6 py-6 text-center transition-colors hover:bg-panel/40 ${
                errors.snippet ? "border-danger" : "border-outline/60"
              }`}
            >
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
              {snippetFile ? (
                <div className="flex w-full flex-col items-center gap-2">
                  <p className="max-w-full truncate text-sm font-medium text-body">
                    {snippetFile.name}
                  </p>
                  {snippetPreview && (
                    <audio
                      src={snippetPreview}
                      controls
                      onClick={(event) => event.stopPropagation()}
                      className="h-9 w-full max-w-xs"
                    />
                  )}
                  <span className="text-xs text-subtle">Click to replace snippet</span>
                </div>
              ) : (
                <>
                  <Music size={26} strokeWidth={1.6} aria-hidden="true" className="text-body" />
                  <p className="mt-3 text-sm font-semibold text-body">Upload audio snippet</p>
                  <p className="mt-1 text-xs text-subtle">MP3, WAV or M4A · Max 10 MB</p>
                  <p className="text-xs text-subtle">15 – 30 seconds</p>
                </>
              )}
            </label>
            {errors.snippet && (
              <p role="alert" className="mt-1.5 text-xs text-danger">
                {errors.snippet}
              </p>
            )}
          </div>

          <div>
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={rightsConfirmed}
                onChange={(event) => setRightsConfirmed(event.target.checked)}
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
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                  <PlatformIcon platform={key} />
                </span>
                <input
                  id={`release-${key}`}
                  name={key}
                  type="url"
                  placeholder={label}
                  className={`${inputClass} pl-11 ${
                    errors[`links.${key}`] ? "border-danger" : ""
                  }`}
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

      <div className="flex flex-wrap items-center justify-end gap-4 pb-4">
        <Link
          to="/app/releases"
          className="rounded-full border border-hairline px-7 py-2.5 text-sm font-medium text-body transition-colors hover:bg-panel"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-full bg-black px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Adding..." : "Add release"}
        </button>
      </div>
    </form>
  );
}
