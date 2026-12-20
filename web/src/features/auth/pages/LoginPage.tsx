import { Seo } from "../../../components/Seo";
import { AFTER_AUTH_PATH } from "../../../lib/site";
import { RedirectIfSignedIn } from "../../auth/components/RedirectIfSignedIn";
import { SignInForm } from "../components/SignInForm";

export function LoginPage() {
  return (
    <>
      <Seo title="Sign in | Indie" noindex />
      <RedirectIfSignedIn to={AFTER_AUTH_PATH} />
      <SignInForm />
    </>
  );
}