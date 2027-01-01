import { Seo } from "../../../components/Seo";
import { GmailConnectionEmptyState } from "../components/GmailConnectionEmptyState";

export function OutreachPage() {
  return (
    <>
      <Seo title="Outreach | Indie" noindex />
      <GmailConnectionEmptyState />
    </>
  );
}
