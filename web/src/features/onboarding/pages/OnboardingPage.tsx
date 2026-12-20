import { Seo } from "../../../components/Seo";
import { OnboardingFlow } from "../components/OnboardingFlow";

export function OnboardingPage() {
  return (
    <>
      <Seo title="Set up your profile | Indie" noindex />
      <OnboardingFlow />
    </>
  );
}