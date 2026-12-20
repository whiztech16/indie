import { Seo } from "../../../components/Seo";
import { AFTER_SIGNUP_PATH } from "../../../lib/site";
import { RedirectIfSignedIn } from "../components/RedirectIfSignedIn";
import { SignUpForm } from "../components/SignUpForm";

export function SignUpPage() {
  return (
    <>
      <Seo title="Sign up | Indie" noindex />
      <RedirectIfSignedIn to={AFTER_SIGNUP_PATH} />
      <SignUpForm />
    </>
  );
}