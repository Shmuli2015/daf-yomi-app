import { isCompletingFullShas } from '../shasCompletion';
import { SHAS_TOTAL_PAGES } from '../dafYomiCycle';

describe('isCompletingFullShas', () => {
  it('returns true only when crossing the total Shas page threshold', () => {
    expect(isCompletingFullShas(SHAS_TOTAL_PAGES - 1, 1)).toBe(true);
    expect(isCompletingFullShas(SHAS_TOTAL_PAGES - 0.5, 0.5)).toBe(true);
  });

  it('returns false when already complete or not yet complete', () => {
    expect(isCompletingFullShas(SHAS_TOTAL_PAGES, 1)).toBe(false);
    expect(isCompletingFullShas(SHAS_TOTAL_PAGES - 2, 1)).toBe(false);
    expect(isCompletingFullShas(SHAS_TOTAL_PAGES - 1.5, 0.5)).toBe(false);
    expect(isCompletingFullShas(SHAS_TOTAL_PAGES - 1, 0)).toBe(false);
  });
});
