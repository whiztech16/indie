import { socialStepSchema, type SocialStep as SocialValues } from "@indie/shared";
import { useRef, useState, type SubmitEvent } from "react";
import { matchCountries } from "../../../lib/countries";
import { issuesToErrors } from "../../../lib/forms";
import { AuthButton } from "../../auth/components/AuthButton";
import { AuthField } from "../../auth/components/AuthFields";
import { AuthHeading } from "../../auth/components/AuthHeading";
import { SearchTags } from "./SearchTags";

const HANDLES = [
  { key: "instagram", label: "Instagram handle" },
  { key: "tiktok", label: "TikTok handle" },
  { key: "x", label: "X (Twitter) handle" },
  { key: "youtube", label: "YouTube handle" },
] as const;

const NUMBERS = [
  { key: "spotifyMonthlyListeners", label: "Spotify monthly listeners" },
  { key: "youtubeSubscribers", label: "YouTube subscribers" },
  { key: "instagramFollowers", label: "Instagram followers" },
  { key: "tiktokFollowers", label: "TikTok followers" },
] as const;

type Props = { defaults?: Partial<SocialValues>; onNext: (values: SocialValues) => void };

export function SocialStep({ defaults, onNext }: Readonly<Props>) {
  const [countries, setCountries] = useState<string[]>(defaults?.targetCountries ?? []);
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

    const socialHandles: Record<string, string> = {};
    for (const { key } of HANDLES) {
      if (text(key)) socialHandles[key] = text(key);
    }

    const baseline: Record<string, number> = {};
    const numberErrors: Record<string, string> = {};
    for (const { key } of NUMBERS) {
      const raw = text(key).replace(/[,\s]/g, "");
      if (!raw) continue;
      if (/^\d+$/.test(raw)) baseline[key] = Number(raw);
      else numberErrors[`baseline.${key}`] = "Enter a whole number";
    }

    const result = socialStepSchema.safeParse({
      socialHandles,
      targetCountries: countries,
      baseline,
    });

    if (!result.success || Object.keys(numberErrors).length > 0) {
      setErrors({
        ...(result.success ? {} : issuesToErrors(result.error.issues)),
        ...numberErrors,
      });
      return;
    }
    setErrors({});
    onNext(result.data);
  }

  return (
    <div>
      <AuthHeading
        eyebrow="Step 3 of 4"
        title="Your audience"
        subtitle="Where people can find you, and the countries you want to reach."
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
        <SearchTags
          label="Countries you want to reach"
          value={countries}
          onChange={setCountries}
          max={10}
          search={matchCountries}
          hint="Search and pick up to 10."
          emptyText="No country found"
          error={errors.targetCountries}
        />

        <p className="pt-2 text-sm text-gray-600">Everything below is optional.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {HANDLES.map(({ key, label }) => (
            <AuthField
              key={key}
              name={key}
              label={label}
              autoComplete="off"
              defaultValue={defaults?.socialHandles?.[key]}
              error={errors[`socialHandles.${key}`]}
            />
          ))}
        </div>

        <p className="pt-2 text-sm text-gray-600">
          Your numbers today. These are your starting point, so Indie can show how far you have
          come.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {NUMBERS.map(({ key, label }) => (
            <AuthField
              key={key}
              name={key}
              label={label}
              inputMode="numeric"
              autoComplete="off"
              defaultValue={defaults?.baseline?.[key]?.toString()}
              error={errors[`baseline.${key}`]}
            />
          ))}
        </div>

        <AuthButton type="submit">Continue</AuthButton>
      </form>
    </div>
  );
}
