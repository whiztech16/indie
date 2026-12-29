const TECHNICAL = /^(too small|too big|invalid input|invalid option|invalid type|required$)/i;

export function issuesToErrors(
  issues: { path: PropertyKey[]; message: string }[],
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.join(".");
    if (!(key in errors)) {
      errors[key] = TECHNICAL.test(issue.message) ? "Please complete this field." : issue.message;
    }
  }
  return errors;
}
export function withScheme(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  return /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function safeHref(value?: string): string | null {
  if (!value || !/^https?:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
}
