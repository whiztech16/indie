import { Seo } from "../../../components/Seo";
import { AFTER_AUTH_PATH } from "../../../lib/site";
import { ForgotPasswordForm } from "../components/ForgotPasswordForm";
import { RedirectIfSignedIn } from "../components/RedirectIfSignedIn";

export function ForgotPasswordPage() {
  return (
    <>
      <Seo title="Reset password | Indie" noindex />
      <RedirectIfSignedIn to={AFTER_AUTH_PATH} />
      <ForgotPasswordForm />
    </>
  );
}