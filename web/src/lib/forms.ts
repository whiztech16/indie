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