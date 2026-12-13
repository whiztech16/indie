import { welcomeEmail } from "./templates/welcome";

export type BrevoConfig = {
  apiKey: string;
  senderEmail: string;
  senderName: string;
  appUrl: string;
};

export async function sendWelcomeEmail(config: BrevoConfig, to: string): Promise<void> {
  const { subject, html, text } = welcomeEmail(config.appUrl);

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": config.apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: config.senderName, email: config.senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) throw new Error(`Brevo responded with status ${response.status}`);
}