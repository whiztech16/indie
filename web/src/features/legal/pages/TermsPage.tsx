import { Link } from "react-router";
import { CONTACT_EMAIL } from "../../../lib/site";
import { LegalLayout, LegalSection, legalLinkStyle } from "../components/LegalLayout";

export function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Service"
      seoTitle="Terms of Service — Indie"
      description="The terms governing your use of Indie, including music ownership, outreach approvals, and service limits."
      subtitle="Plain-language rules for using Indie to promote your music, approve outreach, and protect your rights and recipients."
      active="terms"
    >
      <LegalSection heading="1. Using Indie">
        <p>
          By creating an account or using Indie, you agree to these Terms of Service and our{" "}
          <Link to="/privacy" className={legalLinkStyle}>
            Privacy Policy
          </Link>
          . Indie is designed for independent artists to organize and run music promotion campaigns
          for their own releases.
        </p>
        <p>
          You must provide accurate account information and keep your sign-in credentials secure.
          Each account is for a single artist; accounts may not be shared between multiple artists.
        </p>
      </LegalSection>

      <LegalSection heading="2. Your music &amp; content ownership">
        <p>
          You retain full ownership of your music, audio snippets, cover art, lyrics, bio, and any
          promotional clips generated from your materials.
        </p>
        <p>
          By uploading a release snippet or cover art, you confirm that you own the rights to the
          recording, artwork, and any samples contained in it, or that you have permission to use
          them for promotion. You grant Indie a limited license to store, process, and transform
          your uploaded materials solely to deliver the features you request (such as generating
          promo clips and drafting pitches).
        </p>
      </LegalSection>

      <LegalSection heading="3. AI-generated drafts &amp; outreach approvals">
        <p>
          Indie drafts pitches, follow-ups, captions, and research summaries using AI models and
          publicly available web pages. Because AI output and web content can occasionally contain
          errors, you are responsible for reviewing your artist details and approving outreach
          before it is sent.
        </p>
        <ul className="list-disc space-y-2 pl-5 marker:text-ink/40">
          <li>
            <strong className="font-medium text-ink">Review mode (default):</strong> No pitch or
            follow-up is sent until you explicitly approve it.
          </li>
          <li>
            <strong className="font-medium text-ink">Autopilot mode:</strong> If you enable
            Autopilot, you approve the campaign plan and the first three pitches, authorizing Indie
            to send the remaining non-flagged pitches and scheduled follow-ups within daily caps.
            You may pause or stop a campaign at any time.
          </li>
          <li>
            <strong className="font-medium text-ink">Record labels:</strong> Label pitches always
            require individual approval in Review mode and are never sent automatically on
            Autopilot.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="4. No guarantees of coverage or streams">
        <p>
          Indie helps you discover relevant opportunities and send thoughtful pitches, but we make
          no promises or guarantees of streams, playlist placements, blog features, radio play,
          record label interest, or follower growth. Curators, editors, and stations make their own
          independent decisions.
        </p>
      </LegalSection>

      <LegalSection heading="5. Acceptable use &amp; email compliance">
        <p>When using Indie, you agree not to:</p>
        <ul className="list-disc space-y-2 pl-5 marker:text-ink/40">
          <li>Upload music, samples, or artwork you do not have the right to promote.</li>
          <li>Use Indie to send spam, misleading claims, or abusive outreach.</li>
          <li>Attempt to bypass daily send caps, opt-out links, suppression lists, or platform rules.</li>
          <li>Impersonate another artist, label, curator, or representative.</li>
          <li>Interfere with, probe, or attempt to access other users&apos; accounts or data.</li>
        </ul>
        <p>
          Drafts prepared for third-party platforms such as Spotify for Artists, Reddit, TikTok,
          Instagram, or YouTube are reviewed and submitted by you under each platform&apos;s own
          terms and community rules.
        </p>
      </LegalSection>

      <LegalSection heading="6. Service limits &amp; beta status">
        <p>
          Indie is currently offered as a demo / lean MVP. Features, daily limits (such as targets
          per campaign, active campaigns, and pitches per day), and supported integrations may change
          as we improve the product. Billing is not active during the demo; if paid plans are
          introduced later, updated pricing and subscription terms will be shared before any charge
          applies.
        </p>
      </LegalSection>

      <LegalSection heading="7. Account suspension &amp; termination">
        <p>
          You may stop using Indie and request deletion of your account at any time. We may suspend
          or terminate accounts that violate these Terms, infringe others&apos; rights, or put email
          deliverability or service stability at risk.
        </p>
      </LegalSection>

      <LegalSection heading="8. Disclaimers &amp; limitation of liability">
        <p>
          Indie is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of
          any kind, express or implied. To the fullest extent permitted by law, Indie and its
          creators are not liable for any indirect, incidental, or consequential damages arising
          from your use of the service or from third-party responses to your outreach.
        </p>
      </LegalSection>

      <LegalSection heading="9. Changes &amp; contact">
        <p>
          We may update these Terms as the product grows. Continued use of Indie after updates are
          posted means you accept the revised Terms.
        </p>
        <p>
          Questions? Reach us at{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className={legalLinkStyle}
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
