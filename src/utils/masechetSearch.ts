import { getEnglishAliasesForMasechet } from './dafNavigation';

export function masechetMatchesSearch(
  masechet: { he: string; en: string },
  query: string,
): boolean {
  const trimmed = query.trim();
  if (!trimmed) return true;
  if (masechet.he.includes(trimmed)) return true;

  const lowered = trimmed.toLowerCase();
  if (masechet.en.toLowerCase().includes(lowered)) return true;

  return getEnglishAliasesForMasechet(masechet.en).some((alias) =>
    alias.toLowerCase().includes(lowered),
  );
}
