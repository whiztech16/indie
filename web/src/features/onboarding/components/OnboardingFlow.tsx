import { useAuth } from "@clerk/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  BudgetBand,
  GoalsStep as GoalsValues,
  IdentityStep as IdentityValues,
  MainGoal,
  MusicStep as MusicValues,
  SocialStep as SocialValues,
} from "@indie/shared";
import { useCallback, useEffect, useMemo, useRef, useState, type SubmitEvent } from "react";
import { Navigate, useNavigate } from "react-router";
import { ApiError, useApi } from "../../../lib/api";
import { AFTER_AUTH_PATH } from "../../../lib/site";
import { AuthButton } from "../../auth/components/AuthButton";
import { AuthHeading } from "../../auth/components/AuthHeading";
import { useAuthShellNav } from "../../auth/components/AuthShell";
import { useMe, type Me } from "../../auth/hooks";
import { AUTH_MESSAGES } from "../../auth/utils";
import { GoalsStep } from "./GoalsStep";
import { IdentityStep } from "./IdentityStep";
import { MusicStep } from "./MusicStep";
import { OnboardingProgress } from "./OnboardingProgress";
import { SocialStep } from "./SocialStep";

type StepName = "identity" | "music" | "social" | "goals";

type Draft = {
  identity?: IdentityValues;
  music?: MusicValues;
  social?: SocialValues;
  goals?: GoalsValues;
};

type ArtistRow = {
  stageName: string;
  country: string | null;
  city: string | null;
  bio: string | null;
  mainGenre: string | null;
  subgenres: string[];
  lyricsLanguage: string | null;
  highlights: string | null;
  musicLinks: Record<string, string>;
  socialHandles: Record<string, string>;
  targetCountries: string[];
  mainGoal: MainGoal | null;
  budgetBand: BudgetBand | null;
  biggestChallenge: string | null;
};

const ORDER: StepName[] = ["identity", "music", "social", "goals"];

function toDraft(artist: ArtistRow): Draft {
  return {
    identity: {
      stageName: artist.stageName,
      country: artist.country ?? "",
      city: artist.city ?? "",
      bio: artist.bio ?? "",
    },
    music: {
      mainGenre: artist.mainGenre ?? "",
      subgenres: artist.subgenres,
      lyricsLanguage: artist.lyricsLanguage ?? undefined,
      highlights: artist.highlights ?? undefined,
      musicLinks: artist.musicLinks,
    },
    social: {
      socialHandles: artist.socialHandles,
      targetCountries: artist.targetCountries,
      baseline: {},
    },
    goals:
      artist.mainGoal && artist.budgetBand
        ? {
            mainGoal: artist.mainGoal,
            budgetBand: artist.budgetBand,
            biggestChallenge: artist.biggestChallenge ?? undefined,
          }
        : undefined,
  };
}

export function OnboardingFlow() {
  const api = useApi();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { userId } = useAuth();
  const me = useMe();
  const setNav = useAuthShellNav();

  const [stepOverride, setStepOverride] = useState<number | null>(null);
  const [localCompleted, setLocalCompleted] = useState(0);
  const [localDraft, setLocalDraft] = useState<Draft>({});
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [error, setError] = useState("");
  const [finishing, setFinishing] = useState(false);
  const [done, setDone] = useState(false);
  const [ready, setReady] = useState(false);

  const failed = useRef(false);
  const queue = useRef<Promise<void>>(Promise.resolve());

  // The database (via /me and /artists/me) decides where onboarding resumes
  const savedStep = me.data?.onboardingStep ?? 0;
  const artist = useQuery({
    queryKey: ["artist", userId],
    queryFn: () => api<ArtistRow | null>("/artists/me"),
    enabled: savedStep > 0,
  });

  const loaded = Boolean(me.data) && (savedStep === 0 || !artist.isPending);
  const isReady = ready || loaded;
  useEffect(() => {
    if (loaded) setReady(true);
  }, [loaded]);

  const serverDraft = useMemo<Draft>(() => (artist.data ? toDraft(artist.data) : {}), [artist.data]);
  const draft: Draft = { ...serverDraft, ...localDraft };

  const step = stepOverride ?? Math.min(savedStep + 1, ORDER.length);
  const completed = Math.max(savedStep, localCompleted);
  const canGoForward = step <= completed && step < ORDER.length;

  const goBack = useCallback(() => {
    setError("");
    setDirection("back");
    setStepOverride(Math.max(1, step - 1));
  }, [step]);

  const goForward = useCallback(() => {
    setError("");
    setDirection("forward");
    setStepOverride(Math.min(ORDER.length, step + 1));
  }, [step]);

  // Arrows live in the auth layout: back is hidden on step 1, forward stays paused until allowed
  useEffect(() => {
    if (!setNav) return;
    if (!isReady || done) {
      setNav({ hideBack: true });
    } else {
      setNav({
        back: goBack,
        hideBack: step === 1,
        showForward: true,
        forward: canGoForward ? goForward : undefined,
      });
    }
    return () => setNav(undefined);
  }, [setNav, isReady, done, step, canGoForward, goBack, goForward]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  function persist(name: StepName, stepNumber: number, values: unknown): Promise<boolean> {
    const run = queue.current.then(async () => {
      if (failed.current) return false;
      try {
        await api(`/onboarding/${name}`, { method: "PUT", body: JSON.stringify(values) });
        queryClient.setQueryData<Me>(["me", userId], (current) =>
          current
            ? { ...current, onboardingStep: Math.max(current.onboardingStep, stepNumber) }
            : current,
        );
        return true;
      } catch (error_) {
        failed.current = true;
        setDirection("back");
        setStepOverride(stepNumber);
        setLocalCompleted((current) => Math.min(current, stepNumber - 1));
        setFinishing(false);
        setError(error_ instanceof ApiError ? error_.message : AUTH_MESSAGES.generic);
        return false;
      }
    });
    queue.current = run.then(() => undefined);
    return run;
  }

  function finish() {
    queryClient.setQueryData<Me>(["me", userId], (current) =>
      current ? { ...current, onboardingStep: ORDER.length, onboardingComplete: true } : current,
    );
    // Re-read from the database so the cache never disagrees with it
    void queryClient.invalidateQueries({ queryKey: ["me", userId] });
    setFinishing(false);
    setDone(true);
  }

  function onNext<K extends StepName>(name: K, values: NonNullable<Draft[K]>) {
    failed.current = false;
    setError("");
    setLocalDraft((current) => ({ ...current, [name]: values }));

    const stepNumber = ORDER.indexOf(name) + 1;
    setLocalCompleted((current) => Math.max(current, stepNumber));
    const saving = persist(name, stepNumber, values);

    if (stepNumber < ORDER.length) {
      setDirection("forward");
      setStepOverride(stepNumber + 1);
      return;
    }
    setFinishing(true);
    void saving.then((ok) => {
      if (ok) finish();
    });
  }

  function onContinue(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void navigate(AFTER_AUTH_PATH, { replace: true });
  }

  if (!isReady) {
    if (me.isError || artist.isError) {
      return (
        <div>
          <p role="alert" className="text-sm text-red-600">
            {AUTH_MESSAGES.generic}
          </p>
          <button
            type="button"
            onClick={() => {
              if (me.isError) void me.refetch();
              if (artist.isError) void artist.refetch();
            }}
            className="mt-3 text-sm font-medium underline"
          >
            Try again
          </button>
        </div>
      );
    }
    return null;
  }

  if (done) {
    return (
      <div className="animate-slide-in motion-reduce:animate-none">
        <AuthHeading
          eyebrow="All done"
          title="You're all set"
          subtitle="Your profile has been saved."
        />
        <form onSubmit={onContinue} className="mt-8">
          <AuthButton type="submit">Continue</AuthButton>
        </form>
      </div>
    );
  }

  // Finished users never see onboarding again
  if (me.data?.onboardingComplete) return <Navigate to={AFTER_AUTH_PATH} replace />;

  return (
    <>
      <OnboardingProgress step={step} />
      {error && (
        <p role="alert" className="mb-4 mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <div
        key={step}
        className={
          direction === "back"
            ? "animate-slide-in-left motion-reduce:animate-none"
            : "animate-slide-in motion-reduce:animate-none"
        }
      >
        {step === 1 && (
          <IdentityStep defaults={draft.identity} onNext={(values) => onNext("identity", values)} />
        )}
        {step === 2 && (
          <MusicStep defaults={draft.music} onNext={(values) => onNext("music", values)} />
        )}
        {step === 3 && (
          <SocialStep defaults={draft.social} onNext={(values) => onNext("social", values)} />
        )}
        {step === 4 && (
          <GoalsStep
            defaults={draft.goals}
            saving={finishing}
            onNext={(values) => onNext("goals", values)}
          />
        )}
      </div>
    </>
  );
}