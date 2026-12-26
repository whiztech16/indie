import {
  profileUpdateSchema,
  type BudgetBand,
  type MainGoal,
  type ProfileUpdate,
} from "@indie/shared";
import {
  Banknote,
  ChartNoAxesColumnIncreasing,
  CircleDollarSign,
  CircleOff,
  Coins,
  ListMusic,
  Megaphone,
  Radio,
  Target,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useState, type SubmitEvent } from "react";
import { ApiError } from "../../../lib/api";
import { matchCountries } from "../../../lib/countries";
import { issuesToErrors } from "../../../lib/forms";
import { matchGenres } from "../../../lib/genres";
import { matchLanguages } from "../../../lib/languages";
import { SearchSelect } from "../../onboarding/components/SearchSelect";
import { SearchTags } from "../../onboarding/components/SearchTags";
import { useUpdateArtistAccount, type ArtistAccountProfile } from "../hooks";
import { PlatformIcon } from "./PlatformIcon";

type TabKey = "identity" | "music" | "audience" | "goals";

const TABS: { key: TabKey; label: string }[] = [
  { key: "identity", label: "Identity" },
  { key: "music", label: "Music" },
  { key: "audience", label: "Audience" },
  { key: "goals", label: "Goals" },
];

const MUSIC_LINKS = [
  { key: "spotify", label: "Spotify artist link", placeholder: "https://open.spotify.com/..." },
  { key: "youtube", label: "YouTube channel link", placeholder: "https://youtube.com/..." },
  { key: "appleMusic", label: "Apple Music link", placeholder: "https://music.apple.com/..." },
  { key: "soundcloud", label: "SoundCloud link", placeholder: "https://soundcloud.com/..." },
  { key: "audiomack", label: "Audiomack link", placeholder: "https://audiomack.com/..." },
] as const;

const SOCIAL_HANDLES = [
  { key: "instagram", label: "Instagram handle" },
  { key: "tiktok", label: "TikTok handle" },
  { key: "x", label: "X (Twitter) handle" },
  { key: "youtube", label: "YouTube handle" },
] as const;

const GOALS: { value: MainGoal; label: string; icon: LucideIcon }[] = [
  { value: "more_streams", label: "More streams", icon: ChartNoAxesColumnIncreasing },
  { value: "playlist_adds", label: "Playlist adds", icon: ListMusic },
  { value: "radio_play", label: "Radio play", icon: Radio },
  { value: "blog_coverage", label: "Blog coverage", icon: Megaphone },
  { value: "social_growth", label: "Social growth", icon: Users },
];

const BUDGETS: { value: BudgetBand; label: string; icon: LucideIcon }[] = [
  { value: "none", label: "No budget", icon: CircleOff },
  { value: "small", label: "Small budget", icon: CircleDollarSign },
  { value: "medium", label: "Medium budget", icon: Coins },
  { value: "large", label: "Large budget", icon: Banknote },
];

const inputClass =
  "w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-body outline-none transition-colors placeholder:text-subtle/70 focus:border-black";

function formText(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function withScheme(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  return /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function AccountForm({ profile }: { profile: ArtistAccountProfile }) {
  const update = useUpdateArtistAccount();
  const [tab, setTab] = useState<TabKey>("identity");
  const [resetKey, setResetKey] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedMessage, setSavedMessage] = useState("");

  // Controlled fields that need live counters or multi-select state
  const [bio, setBio] = useState(profile.bio ?? "");
  const [highlights, setHighlights] = useState(profile.highlights ?? "");
  const [biggestChallenge, setBiggestChallenge] = useState(profile.biggestChallenge ?? "");
  const [subgenres, setSubgenres] = useState<string[]>(profile.subgenres);
  const [targetCountries, setTargetCountries] = useState<string[]>(profile.targetCountries);
  const [mainGoal, setMainGoal] = useState<string>(profile.mainGoal ?? "");
  const [budgetBand, setBudgetBand] = useState<string>(profile.budgetBand ?? "");

  function resetToProfile(next: ArtistAccountProfile) {
    setBio(next.bio ?? "");
    setHighlights(next.highlights ?? "");
    setBiggestChallenge(next.biggestChallenge ?? "");
    setSubgenres(next.subgenres);
    setTargetCountries(next.targetCountries);
    setMainGoal(next.mainGoal ?? "");
    setBudgetBand(next.budgetBand ?? "");
    setErrors({});
    setSavedMessage("");
    setResetKey((current) => current + 1);
  }

  function buildPayload(form: FormData): ProfileUpdate {
    if (tab === "identity") {
      return {
        stageName: formText(form, "stageName"),
        country: formText(form, "country"),
        city: formText(form, "city"),
        bio: bio.trim(),
      };
    }

    if (tab === "music") {
      const musicLinks: Record<string, string> = {};
      for (const { key } of MUSIC_LINKS) {
        const url = withScheme(formText(form, key));
        if (url) musicLinks[key] = url;
      }
      return {
        mainGenre: formText(form, "mainGenre"),
        subgenres,
        lyricsLanguage: formText(form, "lyricsLanguage"),
        highlights: highlights.trim(),
        musicLinks,
      };
    }

    if (tab === "audience") {
      const socialHandles: Record<string, string> = {};
      for (const { key } of SOCIAL_HANDLES) {
        const value = formText(form, key);
        if (value) socialHandles[key] = value;
      }
      return {
        targetCountries,
        socialHandles,
      };
    }

    return {
      mainGoal: mainGoal as MainGoal,
      budgetBand: budgetBand as BudgetBand,
      biggestChallenge: biggestChallenge.trim(),
    };
  }

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedMessage("");
    const payload = buildPayload(new FormData(event.currentTarget));
    const result = profileUpdateSchema.safeParse(payload);
    if (!result.success) {
      setErrors(issuesToErrors(result.error.issues));
      return;
    }

    setErrors({});
    update.mutate(result.data, {
      onSuccess: (updated) => {
        setBio(updated.bio ?? "");
        setHighlights(updated.highlights ?? "");
        setBiggestChallenge(updated.biggestChallenge ?? "");
        setSubgenres(updated.subgenres);
        setTargetCountries(updated.targetCountries);
        setMainGoal(updated.mainGoal ?? "");
        setBudgetBand(updated.budgetBand ?? "");
        setSavedMessage("Changes saved.");
      },
    });
  }

  return (
    <div className="max-w-4xl">
      <div className="border-b border-hairline">
        <h1 className="text-2xl font-bold leading-8 tracking-[-0.5px] text-body md:text-[28px] md:leading-9">
          Account
        </h1>
        <p className="mt-1 text-sm text-subtle md:text-base">
          Manage your artist profile and public details.
        </p>

        <div className="mt-6 flex gap-6 overflow-x-auto md:gap-8" role="tablist" aria-label="Account sections">
          {TABS.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(item.key);
                  setErrors({});
                  setSavedMessage("");
                }}
                className={`relative shrink-0 cursor-pointer pb-3 text-sm font-semibold transition-colors md:text-[15px] ${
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
      </div>

      <form key={`${tab}-${resetKey}`} onSubmit={onSubmit} className="mt-7 space-y-6" noValidate>
        {tab === "identity" && (
          <>
            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label htmlFor="stageName" className="mb-1.5 block text-sm font-medium text-body">
                  Stage name
                </label>
                <input
                  id="stageName"
                  name="stageName"
                  defaultValue={profile.stageName}
                  className={`${inputClass} ${errors.stageName ? "border-danger" : ""}`}
                />
                {errors.stageName && (
                  <p className="mt-1 text-xs text-danger">{errors.stageName}</p>
                )}
              </div>

              <SearchSelect
                name="country"
                label="Country"
                search={matchCountries}
                defaultValue={profile.country ?? ""}
                emptyText="No country found"
                error={errors.country}
              />

              <div>
                <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-body">
                  City
                </label>
                <input
                  id="city"
                  name="city"
                  defaultValue={profile.city ?? ""}
                  className={`${inputClass} ${errors.city ? "border-danger" : ""}`}
                />
                {errors.city && <p className="mt-1 text-xs text-danger">{errors.city}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="bio" className="mb-1.5 block text-sm font-medium text-body">
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                maxLength={500}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                className={`${inputClass} resize-y ${errors.bio ? "border-danger" : ""}`}
              />
              <div className="mt-1 flex items-center justify-between gap-4">
                {errors.bio ? <p className="text-xs text-danger">{errors.bio}</p> : <span />}
                <span className="text-xs text-subtle">{bio.length} / 500</span>
              </div>
            </div>
          </>
        )}

        {tab === "music" && (
          <>
            <div className="grid gap-5 md:grid-cols-2">
              <SearchSelect
                name="mainGenre"
                label="Main genre"
                search={matchGenres}
                defaultValue={profile.mainGenre ?? ""}
                emptyText="No genre found. Try Other."
                error={errors.mainGenre}
              />

              <SearchSelect
                name="lyricsLanguage"
                label="Lyrics language (optional)"
                search={matchLanguages}
                defaultValue={profile.lyricsLanguage ?? ""}
                emptyText="No language found"
                error={errors.lyricsLanguage}
              />
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium text-body">
                Subgenres (optional)
              </span>
              <SearchTags
                label="Search subgenres"
                value={subgenres}
                onChange={setSubgenres}
                max={10}
                search={matchGenres}
                hint="Pick up to 10."
                emptyText="No genre found"
                error={errors.subgenres}
              />
            </div>

            <div>
              <label htmlFor="highlights" className="mb-1.5 block text-sm font-medium text-body">
                Highlights (optional)
              </label>
              <textarea
                id="highlights"
                name="highlights"
                rows={3}
                maxLength={1000}
                value={highlights}
                onChange={(event) => setHighlights(event.target.value)}
                placeholder="Press, playlist features, notable plays"
                className={`${inputClass} resize-y ${errors.highlights ? "border-danger" : ""}`}
              />
              <div className="mt-1 flex items-center justify-between gap-4">
                {errors.highlights ? (
                  <p className="text-xs text-danger">{errors.highlights}</p>
                ) : (
                  <span />
                )}
                <span className="text-xs text-subtle">{highlights.length} / 1000</span>
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-body">Music links</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {MUSIC_LINKS.map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label htmlFor={key} className="sr-only">
                      {label}
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                        <PlatformIcon platform={key} />
                      </span>
                      <input
                        id={key}
                        name={key}
                        type="url"
                        defaultValue={profile.musicLinks[key] ?? ""}
                        placeholder={placeholder}
                        className={`${inputClass} pl-11 ${
                          errors[`musicLinks.${key}`] ? "border-danger" : ""
                        }`}
                      />
                    </div>
                    {errors[`musicLinks.${key}`] && (
                      <p className="mt-1 text-xs text-danger">{errors[`musicLinks.${key}`]}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === "audience" && (
          <>
            <div>
              <span className="mb-1.5 block text-sm font-medium text-body">
                Countries you want to reach
              </span>
              <SearchTags
                label="Search countries"
                value={targetCountries}
                onChange={setTargetCountries}
                max={10}
                search={matchCountries}
                hint="Pick up to 10."
                emptyText="No country found"
                error={errors.targetCountries}
              />
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-body">Social handles (optional)</p>
              <div className="grid gap-4 md:grid-cols-2">
                {SOCIAL_HANDLES.map(({ key, label }) => (
                  <div key={key}>
                    <label htmlFor={key} className="mb-1 block text-xs text-subtle">
                      {label}
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                        <PlatformIcon platform={key} />
                      </span>
                      <input
                        id={key}
                        name={key}
                        defaultValue={profile.socialHandles[key] ?? ""}
                        placeholder="@yourhandle"
                        className={`${inputClass} pl-11 ${
                          errors[`socialHandles.${key}`] ? "border-danger" : ""
                        }`}
                      />
                    </div>
                    {errors[`socialHandles.${key}`] && (
                      <p className="mt-1 text-xs text-danger">{errors[`socialHandles.${key}`]}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === "goals" && (
          <div className="space-y-8">
            <fieldset className="flex items-start gap-4">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lemon-soft text-lemon-dark">
                <Target size={18} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <legend className="text-sm font-semibold text-body md:text-[15px]">
                  Main goal
                </legend>
                <p className="mt-0.5 text-xs text-subtle md:text-sm">
                  What do you want to achieve with your next campaign?
                </p>
                <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {GOALS.map(({ value, label, icon: Icon }) => {
                    const selected = mainGoal === value;
                    return (
                      <label
                        key={value}
                        className={`relative flex cursor-pointer flex-col gap-2 rounded-xl border p-3.5 transition-colors ${
                          selected
                            ? "border-[#cfe89a] bg-lemon-soft"
                            : "border-hairline bg-white hover:bg-panel/40"
                        }`}
                      >
                        <input
                          type="radio"
                          name="mainGoal"
                          value={value}
                          checked={selected}
                          onChange={() => setMainGoal(value)}
                          className="sr-only"
                        />
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              selected ? "border-black" : "border-outline"
                            }`}
                          >
                            {selected && <span className="h-2 w-2 rounded-full bg-black" />}
                          </span>
                          <Icon
                            size={18}
                            strokeWidth={1.75}
                            aria-hidden="true"
                            className="shrink-0 text-body"
                          />
                        </div>
                        <span className="pl-6 text-xs font-medium text-body sm:text-[13px]">
                          {label}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {errors.mainGoal && <p className="mt-1.5 text-xs text-danger">{errors.mainGoal}</p>}
              </div>
            </fieldset>

            <fieldset className="flex items-start gap-4">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lemon-soft text-lemon-dark">
                <Coins size={18} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <legend className="text-sm font-semibold text-body md:text-[15px]">
                  Promotion budget
                </legend>
                <p className="mt-0.5 text-xs text-subtle md:text-sm">
                  How much do you plan to spend on promotion?
                </p>
                <div className="mt-3.5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {BUDGETS.map(({ value, label, icon: Icon }) => {
                    const selected = budgetBand === value;
                    return (
                      <label
                        key={value}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 transition-colors ${
                          selected
                            ? "border-[#cfe89a] bg-lemon-soft font-semibold"
                            : "border-hairline bg-white hover:bg-panel/40"
                        }`}
                      >
                        <input
                          type="radio"
                          name="budgetBand"
                          value={value}
                          checked={selected}
                          onChange={() => setBudgetBand(value)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            selected ? "border-black" : "border-outline"
                          }`}
                        >
                          {selected && <span className="h-2 w-2 rounded-full bg-black" />}
                        </span>
                        <Icon
                          size={18}
                          strokeWidth={1.75}
                          aria-hidden="true"
                          className="shrink-0 text-body"
                        />
                        <span className="truncate text-xs text-body sm:text-[13px]">{label}</span>
                      </label>
                    );
                  })}
                </div>
                {errors.budgetBand && (
                  <p className="mt-1.5 text-xs text-danger">{errors.budgetBand}</p>
                )}
              </div>
            </fieldset>

            <div className="flex items-start gap-4">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lemon-soft text-lemon-dark">
                <Zap size={18} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="biggestChallenge"
                  className="block text-sm font-semibold text-body md:text-[15px]"
                >
                  Biggest challenge <span className="font-normal text-subtle">(optional)</span>
                </label>
                <p className="mt-0.5 text-xs text-subtle md:text-sm">
                  What&apos;s the main thing holding you back right now?
                </p>
                <textarea
                  id="biggestChallenge"
                  name="biggestChallenge"
                  rows={3}
                  maxLength={1000}
                  value={biggestChallenge}
                  onChange={(event) => setBiggestChallenge(event.target.value)}
                  className={`${inputClass} mt-3 resize-y ${
                    errors.biggestChallenge ? "border-danger" : ""
                  }`}
                />
                <div className="mt-1 flex items-center justify-between gap-4">
                  {errors.biggestChallenge ? (
                    <p className="text-xs text-danger">{errors.biggestChallenge}</p>
                  ) : (
                    <span />
                  )}
                  <span className="text-xs text-subtle">{biggestChallenge.length} / 1,000</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {update.error && (
          <p role="alert" className="text-sm text-danger">
            {update.error instanceof ApiError
              ? update.error.message
              : "Could not save changes. Please try again."}
          </p>
        )}

        {savedMessage && (
          <p role="status" className="text-sm font-medium text-lemon-dark">
            {savedMessage}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-4 pt-2">
          <button
            type="button"
            disabled={update.isPending}
            onClick={() => resetToProfile(profile)}
            className="cursor-pointer rounded-full border border-hairline px-6 py-2.5 text-sm font-medium text-body transition-colors hover:bg-panel disabled:opacity-50"
          >
            Discard changes
          </button>
          <button
            type="submit"
            disabled={update.isPending}
            className="cursor-pointer rounded-full bg-black px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {update.isPending ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
