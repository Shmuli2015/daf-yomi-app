import { SHAS_TOTAL_PAGES } from './dafYomiCycle';

export function isCompletingFullShas(previousLearnedCount: number, delta = 1): boolean {
  if (delta <= 0) return false;
  return (
    previousLearnedCount < SHAS_TOTAL_PAGES &&
    previousLearnedCount + delta >= SHAS_TOTAL_PAGES
  );
}
