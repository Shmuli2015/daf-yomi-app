export function formatShasPercent(learnedCount: number, totalPages: number): string {
  if (totalPages <= 0 || learnedCount <= 0) return '0';
  const pct = (learnedCount / totalPages) * 100;
  if (pct < 1) {
    const oneDecimal = pct.toFixed(1);
    return oneDecimal === '0.0' ? pct.toFixed(2) : oneDecimal;
  }
  return String(Math.round(pct));
}
