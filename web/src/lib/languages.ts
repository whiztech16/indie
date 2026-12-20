export const LANGUAGES = [
  "English",
  "Yoruba",
  "Igbo",
  "Hausa",
  "Nigerian Pidgin",
  "Edo",
  "Efik",
  "Ibibio",
  "Urhobo",
  "Igala",
  "Tiv",
  "Fulfulde",
  "Kanuri",
  "Twi",
  "Ga",
  "Ewe",
  "Swahili",
  "Zulu",
  "Xhosa",
  "Amharic",
  "Lingala",
  "Wolof",
  "French",
  "Portuguese",
  "Spanish",
  "Arabic",
  "German",
  "Italian",
  "Hindi",
  "Korean",
  "Japanese",
  "Mandarin",
  "Other",
];

/** Prefix matches first, then partial matches; an empty query lists everything. */
export function matchLanguages(query: string): string[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return LANGUAGES;
  const starts = LANGUAGES.filter((name) => name.toLowerCase().startsWith(needle));
  const contains = LANGUAGES.filter(
    (name) => !name.toLowerCase().startsWith(needle) && name.toLowerCase().includes(needle),
  );
  return [...starts, ...contains];
}