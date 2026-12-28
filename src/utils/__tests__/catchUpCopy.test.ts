import {
  formatCatchUpConfirmLabel,
  formatCatchUpHomeTitle,
  formatCatchUpPromptTitle,
} from '../catchUpCopy';

describe('catchUpCopy', () => {
  it('uses singular Hebrew for a single daf or goal', () => {
    expect(formatCatchUpHomeTitle(1, 'דפים')).toBe('יש לך דף אחד להשלמה');
    expect(formatCatchUpHomeTitle(1, 'יעדים')).toBe('יש לך יעד אחד להשלמה');
    expect(formatCatchUpPromptTitle(1, 'דפים')).toBe('יש דף אחד להשלמה');
    expect(formatCatchUpPromptTitle(1, 'יעדים')).toBe('יש יעד אחד להשלמה');
    expect(formatCatchUpConfirmLabel(1, 'דפים')).toBe('סמן דף אחד כנלמד');
    expect(formatCatchUpConfirmLabel(1, 'יעדים')).toBe('סמן יעד אחד כנלמד');
  });

  it('keeps plural Hebrew for several items', () => {
    expect(formatCatchUpHomeTitle(3, 'יעדים')).toBe('יש לך 3 יעדים להשלמה');
    expect(formatCatchUpPromptTitle(3, 'דפים')).toBe('ישנם 3 דפים להשלמה');
    expect(formatCatchUpConfirmLabel(3, 'יעדים')).toBe('סמן 3 יעדים כנלמדים');
  });
});
