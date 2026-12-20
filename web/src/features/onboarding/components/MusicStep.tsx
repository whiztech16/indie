import { musicStepSchema, type MusicStep as MusicValues } from "@indie/shared";
import { useRef, useState, type SubmitEvent } from "react";
import { matchGenres } from "../../../lib/genres";
import { matchLanguages } from "../../../lib/languages";
import { issuesToErrors } from "../../../lib/forms";
import { AuthButton } from "../../auth/components/AuthButton";
import { AuthField } from "../../auth/components/AuthFields";
import { AuthHeading } from "../../auth/components/AuthHeading";
import { AuthTextarea } from "../../auth/components/AuthTextarea";
import { SearchSelect } from "./SearchSelect";
import { SearchTags } from "./SearchTags";

const LINKS = [
  { key: "spotify", label: "Spotify artist link" },
  { key: "appleMusic", label: "Apple Music link" },
  { key: "youtube", label: "YouTube channel link" },
  { key: "audiomack", label: "Audiomack link" },
  { key: "soundcloud", label: "SoundCloud link" },
] as const;

function withScheme(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  return /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

type Props = { defaults?: Partial<MusicValues>; onNext: (values: MusicValues) => void };

export function MusicStep({ defaults, onNext }: Readonly<Props>) {
  const [subgenres, setSubgenres] = useState<string[]>(defaults?.subgenres ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const intent = useRef(false);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!intent.current) return;
    intent.current = false;
    const form = new FormData(event.currentTarget);
    const text = (key: string) => {
      const value = form.get(key);
      return typeof value === "string" ? value.trim() : "";
    };

    const musicLinks: Record<string, string> = {};
    for (const { key } of LINKS) {
      const url = withScheme(text(key));
      if (url) musicLinks[key] = url;
    }

    const result = musicStepSchema.safeParse({
      mainGenre: text("mainGenre"),
      subgenres,
      ...(text("lyricsLanguage") ? { lyricsLanguage: text("lyricsLanguage") } : {}),
      ...(text("highlights") ? { highlights: text("highlights") } : {}),
      musicLinks,
    });

    if (!result.success) {
      setErrors(issuesToErrors(result.error.issues));
      return;
    }
    setErrors({});
    onNext(result.data);
  }

  return (
    <div>
      <AuthHeading
        eyebrow="Step 2 of 4"
        title="Your music"
        subtitle="Tell us what you make and where people can hear it."
      />
      <form
        onSubmit={onSubmit}
        onClickCapture={(event) => {
          // Only the Continue button may submit this step
          intent.current =
            event.target instanceof Element && event.target.closest('button[type="submit"]') !== null;
        }}
        onKeyDown={(event) => {
          // Enter in a text box should not submit the whole step
          if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
            event.preventDefault();
          }
        }}
        className="mt-8 space-y-4"
        noValidate
      >
        <SearchSelect
          name="mainGenre"
          label="Type of music"
          search={matchGenres}
          defaultValue={defaults?.mainGenre}
          emptyText="No genre found. Try Other."
          error={errors.mainGenre}
        />
        <SearchTags
          label="Subgenres (optional)"
          value={subgenres}
          onChange={setSubgenres}
          max={5}
          search={matchGenres}
          hint="Search and pick up to 5."
          emptyText="No genre found"
          error={errors.subgenres}
        />

        <SearchSelect
          name="lyricsLanguage"
          label="Language you sing in (optional)"
          search={matchLanguages}
          defaultValue={defaults?.lyricsLanguage}
          emptyText="No language found. Try Other."
          error={errors.lyricsLanguage}
        />

        <AuthTextarea
          name="highlights"
          label="Highlights, such as shows played, press or milestones (optional)"
          defaultValue={defaults?.highlights}
          error={errors.highlights}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          {LINKS.map(({ key, label }) => (
            <AuthField
              key={key}
              name={key}
              label={`${label} (optional)`}
              autoComplete="off"
              defaultValue={defaults?.musicLinks?.[key]}
              error={errors[`musicLinks.${key}`]}
            />
          ))}
        </div>

        <AuthButton type="submit">Continue</AuthButton>
      </form>
    </div>
  );
}
