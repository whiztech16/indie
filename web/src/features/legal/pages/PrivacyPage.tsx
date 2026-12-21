import { Link } from "react-router";
import { CONTACT_EMAIL } from "../../../lib/site";
import { LegalLayout, LegalSection, legalLinkStyle } from "../components/LegalLayout";

export function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      seoTitle="Privacy Policy — Indie"
      description="How Indie collects, uses, stores, and protects your artist profile and release data."
      subtitle="Your music, profile, and campaign data belong to you. This policy explains what we collect, why we use it, and how you can remove it."
      active="privacy"
    >
      <LegalSection heading="1. Who we are">
        <p>
          Indie is an AI music promotion tool for independent artists. It helps you research blogs,
          playlist curators, radio shows, and demo-accepting record labels, draft personalized
          pitches, generate short promotional clips from your snippets, and track your outreach
          progress.
        </p>
        <p>
          If you have any questions about this policy or your data, contact us at{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className={legalLinkStyle}
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection heading="2. Information we collect">
        <p>We only collect the information needed to run your account and campaigns:</p>
        <ul className="list-disc space-y-2 pl-5 marker:text-ink/40">
          <li>
            <strong className="font-medium text-ink">Account details:</strong> Your email address,
            authentication identifiers, and sign-in provider details (email and password or Google
            sign-in), managed by Clerk.
          </li>
          <li>
            <strong className="font-medium text-ink">Artist profile:</strong> Stage name, country,
            city, short bio, optional profile photo, main genre, subgenres, lyrics language,
            highlights, music links, social handles, target countries, main goal, budget band, and
            biggest challenge.
          </li>
          <li>
            <strong className="font-medium text-ink">Baseline &amp; progress numbers:</strong> Any
            audience counts you choose to enter (such as Spotify monthly listeners, YouTube
            subscribers, Instagram followers, or TikTok followers) so Indie can compare your
            progress over time.
          </li>
          <li>
            <strong className="font-medium text-ink">Releases &amp; media:</strong> Song details,
            release dates, cover art, audio snippets, and generated promotional clips.
          </li>
          <li>
            <strong className="font-medium text-ink">Campaign &amp; outreach data:</strong>{" "}
            Researched targets, drafted and approved pitches, follow-up schedules, replies or wins
            you log, suppression/opt-out entries, and logs of automated agent runs.
          </li>
          <li>
            <strong className="font-medium text-ink">Connected email (optional):</strong> If you
            connect your Gmail account to send approved pitches directly, we store your email
            address, provider metadata, and an encrypted refresh token.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. How we use your information">
        <ul className="list-disc space-y-2 pl-5 marker:text-ink/40">
          <li>Create, authenticate, and secure your artist account.</li>
          <li>Research relevant blogs, curators, radio shows, communities, and record labels.</li>
          <li>Draft personalized pitch emails and social/playlist copy based only on the facts you provide.</li>
          <li>Generate vertical promo clips from your uploaded snippet and cover art.</li>
          <li>Send system emails (such as welcome, verification, and password reset messages) and outreach emails you have approved.</li>
          <li>Track follow-ups, opt-outs, and outreach progress inside your dashboard.</li>
          <li>Operate, debug, and protect the service against abuse, spam, and unauthorized access.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="4. Third-party services &amp; AI processing">
        <p>
          To provide Indie, we rely on trusted service providers to handle specific parts of the
          platform:
        </p>
        <ul className="list-disc space-y-2 pl-5 marker:text-ink/40">
          <li>
            <strong className="font-medium text-ink">Authentication:</strong> Clerk handles sign-up,
            sign-in, password management, and sessions.
          </li>
          <li>
            <strong className="font-medium text-ink">Database &amp; file storage:</strong> Managed
            PostgreSQL (Neon) stores account and campaign data. Uploaded snippets, cover art, and
            generated clips are stored in private object storage accessed through short-lived links.
          </li>
          <li>
            <strong className="font-medium text-ink">Email delivery:</strong> Brevo sends system
            emails. Approved outreach emails are sent either through our configured sending provider
            or your connected Gmail account.
          </li>
          <li>
            <strong className="font-medium text-ink">AI models &amp; web search:</strong> Artist and
            release facts are sent to configured AI model and web search providers solely to find
            relevant targets and draft pitches. During the demo period, some free-tier AI providers
            may use prompts to improve their products under their own terms, so we recommend using
            test data while evaluating the demo.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="5. Email outreach &amp; opt-outs">
        <p>
          Outreach emails sent through Indie carry honest sender details and an opt-out mechanism.
          When a recipient opts out or bounces, their email address is added to our suppression list
          and Indie will not send them further pitches or follow-ups.
        </p>
      </LegalSection>

      <LegalSection heading="6. Data privacy &amp; retention">
        <p>
          Indie has a single user role: the artist. Your data is isolated to your account and is
          never visible to other artists on the platform.
        </p>
        <p>
          We keep your data for as long as your account is active. You may update your artist
          profile at any time from your settings, or request deletion of your account. Deleting
          your account removes your user profile, artist details, and associated campaign records.
        </p>
      </LegalSection>

      <LegalSection heading="7. Security">
        <p>
          We use industry-standard safeguards including authenticated API access, per-account
          ownership checks on every request, rate limiting, strict input validation, encrypted
          connections in transit, and server-side storage for API keys and credentials.
        </p>
      </LegalSection>

      <LegalSection heading="8. Changes to this policy">
        <p>
          We may update this Privacy Policy as Indie evolves—for example, when we add new features
          such as social integrations, billing, or paid plans. When we make meaningful changes, we
          will update the date at the top of this page.
        </p>
      </LegalSection>

      <LegalSection heading="9. Contact &amp; related terms">
        <p>
          For privacy questions, data access, or deletion requests, email{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className={legalLinkStyle}
          >
            {CONTACT_EMAIL}
          </a>
          . Please also read our{" "}
          <Link to="/terms" className={legalLinkStyle}>
            Terms of Service
          </Link>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
