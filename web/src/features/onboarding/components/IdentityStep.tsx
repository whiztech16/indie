import { identityStepSchema, type IdentityStep as IdentityValues } from "@indie/shared";
import { useState, type SubmitEvent } from "react";
import { matchCountries } from "../../../lib/countries";
import { issuesToErrors } from "../../../lib/forms";
import { AuthButton } from "../../auth/components/AuthButton";
import { AuthField } from "../../auth/components/AuthFields";
import { AuthHeading } from "../../auth/components/AuthHeading";
import { AuthTextarea } from "../../auth/components/AuthTextarea";
import { SearchSelect } from "./SearchSelect";

type Props = {
  defaults?: Partial<IdentityValues>;
  onNext: (values: IdentityValues) => void;
};

export function IdentityStep({ defaults, onNext }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = identityStepSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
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
        eyebrow="Step 1 of 4"
        title="Tell us about you"
        subtitle="This is how Indie introduces you to blogs, curators and radio shows."
      />
      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        <AuthField
          name="stageName"
          label="Stage name"
          placeholder="Your artist or band name"
          defaultValue={defaults?.stageName ?? ""}
          error={errors.stageName}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SearchSelect
            name="country"
            label="Country"
            search={matchCountries}
            defaultValue={defaults?.country}
            emptyText="No country found"
            error={errors.country}
          />
          <AuthField
            name="city"
            label="City"
            placeholder="Your city"
            defaultValue={defaults?.city ?? ""}
            error={errors.city}
          />
        </div>
        <AuthTextarea
          name="bio"
          label="Short bio"
          placeholder="Tell curators about your sound and story"
          defaultValue={defaults?.bio ?? ""}
          error={errors.bio}
        />
        <div className="pt-2">
          <AuthButton type="submit">Continue</AuthButton>
        </div>
      </form>
    </div>
  );
}
