import { buildCatchUpListRows, defaultCatchUpSelectedDates } from '../catchUpSelection';
import type { CatchUpItem } from '../catchUpTypes';

const items: CatchUpItem[] = [
  {
    dateStr: '2026-12-25',
    masechet: 'ברכות',
    daf: 'דף ב',
    hebDateStr: 'טו כסלו',
    kind: 'unlearned',
    badge: 'לא נלמד',
  },
  {
    dateStr: '2026-12-26',
    masechet: 'ברכות',
    daf: 'דף ג',
    hebDateStr: 'טז כסלו',
    kind: 'partial',
    badge: 'חצי דף',
  },
];

describe('defaultCatchUpSelectedDates', () => {
  it('selects unlearned days and leaves partial days unchecked', () => {
    expect(defaultCatchUpSelectedDates(items)).toEqual(['2026-12-25']);
  });
});

describe('buildCatchUpListRows', () => {
  it('groups unlearned days before partial days', () => {
    const rows = buildCatchUpListRows(items);
    expect(rows.map((row) => row.key)).toEqual([
      'header-unlearned',
      '2026-12-25',
      'header-partial',
      '2026-12-26',
    ]);
  });
});
