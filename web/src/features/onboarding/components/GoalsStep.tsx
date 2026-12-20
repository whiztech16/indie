import {
  goalsStepSchema,
  type BudgetBand,
  type GoalsStep as GoalsValues,
  type MainGoal,
} from "@indie/shared";
import { useState, type SubmitEvent } from "react";
import { AuthButton } from "../../auth/components/AuthButton";
import { AuthHeading } from "../../auth/components/AuthHeading";
import { AuthTextarea } from "../../auth/components/AuthTextarea";
import { ChoiceGroup } from "./ChoiceGroup";

const GOALS: { value: MainGoal; label: string }[] = [
  { value: "playlist_adds", label: "Playlist adds" },
  { value: "blog_coverage", label: "Blog coverage" },
  { value: "radio_play", label: "Radio play" },
  { value: "social_growth", label: "Social growth" },
  { value: "more_streams", label: "More streams" },
];

const BUDGETS: { value: BudgetBand; label: string }[] = [
  { value: "none", label: "No budget" },
  { value: "small", label: "Small budget" },
  { value: "medium", label: "Medium budget" },
  { value: "large", label: "Large budget" },
];

type Props = {
  defaults?: Partial<GoalsValues>;
  saving: boolean;
  onNext: (values: GoalsValues) => void;
};

export function GoalsStep({ defaults, saving, onNext }: Props) {
  const [mainGoal, setMainGoal] = useState<string>(defaults?.mainGoal ?? "");
  const [budgetBand, setBudgetBand] = useState<string>(defaults?.budgetBand ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const challenge = String(new FormData(event.currentTarget).get("biggestChallenge") ?? "").trim();

    const result = goalsStepSchema.safeParse({
      mainGoal,
      budgetBand,
      ...(challenge ? { biggestChallenge: challenge } : {}),
    });

    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        next[key] = key === "biggestChallenge" ? issue.message : "Choose one";
      }
      setErrors(next);
      return;
    }
    setErrors({});
    onNext(result.data);
  }

  return (
    <div>
      <AuthHeading
        eyebrow="Step 4 of 4"
        title="Your goals"
        subtitle="So Indie knows who to look for and how big to aim."
      />
      <form onSubmit={onSubmit} className="mt-8 space-y-6" noValidate>
        <ChoiceGroup
          legend="What is your main goal?"
          name="mainGoal"
          options={GOALS}
          value={mainGoal}
          onChange={setMainGoal}
          error={errors.mainGoal}
        />
        <ChoiceGroup
          legend="What is your promotion budget?"
          name="budgetBand"
          options={BUDGETS}
          value={budgetBand}
          onChange={setBudgetBand}
          error={errors.budgetBand}
        />
        <AuthTextarea
          name="biggestChallenge"
          label="Your biggest challenge right now (optional)"
          defaultValue={defaults?.biggestChallenge}
          error={errors.biggestChallenge}
        />
        <AuthButton type="submit" disabled={saving}>
          {saving ? "Finishing..." : "Finish"}
        </AuthButton>
      </form>
    </div>
  );
}