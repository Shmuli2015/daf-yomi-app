export function getReaderSearchEmptyMessage(options: {
  query: string;
  matchCount: number;
  isContentReady: boolean;
  includeCommentaries: boolean;
}): string | null {
  if (!options.isContentReady) return null;
  if (!options.query.trim()) return null;
  if (options.matchCount > 0) return null;
  if (options.includeCommentaries) {
    return 'אין תוצאות בעמוד זה, כולל מפרשים';
  }
  return 'אין תוצאות בעמוד זה';
}

export function getReaderSearchCounterLabel(
  matchCount: number,
  activeMatchIndex: number,
  query: string,
): string {
  if (!query.trim()) return '';
  if (matchCount === 0) return '0/0';
  return `${activeMatchIndex + 1}/${matchCount}`;
}
