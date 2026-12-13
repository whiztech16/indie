function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function welcomeEmail(appUrl: string): { subject: string; html: string; text: string } {
  const origin = new URL(appUrl).origin;
  const safeUrl = escapeHtml(origin);

  const html = [
    '<!doctype html><html lang="en"><body style="margin:0;padding:24px;background:#f6f6f7;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;color:#111827;">',
    '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;border:1px solid #e5e7eb;">',
    '<p style="margin:0 0 8px;font-size:13px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#6b7280;">Indie</p>',
    '<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#111827;">Welcome to Indie</h1>',
    '<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#374151;">Your account is ready. Finish setting up your artist profile so you can plan your next release, discover the right playlists, blogs, radio, and creators, and run your outreach in one place.</p>',
    `<p style="margin:24px 0;"><a href="${safeUrl}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 20px;border-radius:8px;">Complete your profile</a></p>`,
    `<p style="margin:0;font-size:13px;line-height:1.5;color:#6b7280;">If the button doesn't work, open <a href="${safeUrl}" style="color:#111827;">${safeUrl}</a>.</p>`,
    "</div></body></html>",
  ].join("");

  return {
    subject: "Welcome to Indie — let's set up your artist profile",
    text: [
      "Welcome to Indie.",
      "",
      "Your account is ready. Complete your artist profile so we can help you plan your next release, find the right playlists, blogs, radio, and creators, and manage your outreach.",
      "",
      `Get started: ${origin}`,
      "",
      "— The Indie team",
    ].join("\n"),
    html,
  };
}
