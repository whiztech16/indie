import { matchOptions } from "./search-options";



export const GENRES = [
  "Afro-fusion", "Afro-house", "Afro-soul", "Afrobeats", "Afropop", "Alternative", "Alté",
  "Amapiano", "Apala", "Blues", "Bongo Flava", "Classical", "Country", "Coupé-Décalé",
  "Dancehall", "Drill", "Electronic", "Folk", "Fuji", "Funk", "Gospel", "Gqom", "Highlife",
  "Hip-hop", "House", "Indie", "Indie Pop", "Jazz", "Juju", "Kizomba", "Kuduro", "Latin",
  "Lo-fi", "Metal", "Pop", "Punk", "R&B", "Rap", "Reggae", "Reggaeton", "Rock", "Singeli",
  "Soca", "Soul", "Techno", "Trap", "Worship", "Other",
];

const ALIASES: Record<string, string[]> = {
  "Hip-hop": ["hip hop", "hiphop"],
  "R&B": ["rnb", "r and b", "rhythm and blues"],
  Afrobeats: ["afrobeat", "afro beats"],
  Afropop: ["afro pop"],
  "Afro-fusion": ["afro fusion"],
  "Afro-house": ["afro house"],
  "Afro-soul": ["afro soul"],
  Amapiano: ["piano", "log drum"],
  "Bongo Flava": ["bongo"],
  Gospel: ["christian", "praise"],
  Worship: ["praise", "christian"],
  "Indie Pop": ["indiepop"],
  "Lo-fi": ["lofi", "lo fi"],
  "Coupé-Décalé": ["coupe decale"],
};

export function matchGenres(query: string): string[] {
  return matchOptions(GENRES, query, ALIASES);
}