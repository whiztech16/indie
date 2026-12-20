export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function matchOptions(
  options: readonly string[],
  query: string,
  aliases: Record<string, string[]> = {},
): string[] {
  const search = normalizeText(query.trim());
  if (!search) return [...options];

  const startsWith: string[] = [];
  const contains: string[] = [];
  for (const option of options) {
    const terms = [option, ...(aliases[option] ?? [])].map(normalizeText);
    if (terms.some((term) => term.startsWith(search))) startsWith.push(option);
    else if (terms.some((term) => term.includes(search))) contains.push(option);
  }
  return [...startsWith, ...contains];
}
