import { normalizeLockName } from "./lockNameMatching";

export function getSearchableTokens(value: string, stopWords: ReadonlySet<string>): string[] {
  return normalizeLockName(value)
    .split(" ")
    .filter((token) => token.length >= 2 && !stopWords.has(token));
}

function tokenMatches(queryToken: string, candidateToken: string): boolean {
  if (queryToken.length < 2) {
    return queryToken === candidateToken;
  }

  if (candidateToken.startsWith(queryToken) || queryToken.startsWith(candidateToken)) {
    return true;
  }

  return candidateToken.includes(queryToken) || queryToken.includes(candidateToken);
}

export type SearchEntry = {
  normalizedName: string;
  normalizedHaystack: string;
  tokens: string[];
};

export function scoreSearchEntry(
  entry: SearchEntry,
  normalizedQuery: string,
  queryTokens: string[],
): number {
  if (entry.normalizedName === normalizedQuery) {
    return 100;
  }

  if (entry.normalizedName.startsWith(normalizedQuery)) {
    return 98;
  }

  if (entry.normalizedHaystack.includes(normalizedQuery)) {
    return 92;
  }

  if (queryTokens.length === 0) {
    return 0;
  }

  let matchedTokens = 0;

  for (const queryToken of queryTokens) {
    if (entry.tokens.some((candidate) => tokenMatches(queryToken, candidate))) {
      matchedTokens += 1;
    }
  }

  if (matchedTokens === 0) {
    return 0;
  }

  const coverage = matchedTokens / queryTokens.length;

  if (coverage < 0.5) {
    return 0;
  }

  return Math.min(Math.round(coverage * 80 + (matchedTokens / Math.max(entry.tokens.length, 1)) * 20), 89);
}

export function compareSearchResults<T extends { score: number; name: string }>(
  left: T,
  right: T,
  locale: string,
): number {
  if (right.score !== left.score) {
    return right.score - left.score;
  }

  return left.name.localeCompare(right.name, locale);
}
