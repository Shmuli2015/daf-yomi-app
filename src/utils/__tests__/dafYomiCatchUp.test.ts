import { listDafYomiCatchUpItems } from '../dafYomiCatchUp';
import { getDateStr } from '../dafYomi';

describe('listDafYomiCatchUpItems', () => {
  const today = new Date(2026, 11, 28, 12);

  it('includes days from the previous Hebrew month when history exists', () => {
    const recordByDate = new Map([
      ['2026-11-20', { status: 'learned' }],
      ['2026-12-27', { status: 'learned' }],
    ]);
    const items = listDafYomiCatchUpItems({
      recordByDate,
      endDate: today,
      today,
      fallbackToHebrewMonth: true,
    });
    const dates = items.map((item) => item.dateStr);
    expect(dates).toContain('2026-12-26');
    expect(dates).not.toContain('2026-11-20');
    expect(dates).not.toContain('2026-12-27');
    expect(items.every((item) => item.dateStr >= '2026-11-20')).toBe(true);
  });

  it('keeps the Hebrew month window when there is no history', () => {
    const items = listDafYomiCatchUpItems({
      recordByDate: new Map(),
      endDate: today,
      today,
      fallbackToHebrewMonth: true,
    });
    expect(items.length).toBeGreaterThan(0);
    expect(items[0].dateStr >= '2026-12-01').toBe(true);
    expect(items.every((item) => item.kind === 'unlearned')).toBe(true);
  });

  it('separates partial days from unlearned days', () => {
    const recordByDate = new Map<string, { status: string; amud?: 'a' | 'b' | null; stop_point?: string | null }>([
      ['2026-12-20', { status: 'learned' }],
      ['2026-12-26', { status: 'partial', amud: 'a' }],
      ['2026-12-27', { status: 'partial', stop_point: 'שורה 3' }],
    ]);
    const items = listDafYomiCatchUpItems({
      recordByDate,
      endDate: today,
      today,
      fallbackToHebrewMonth: true,
    });
    const half = items.find((item) => item.dateStr === '2026-12-26');
    const stop = items.find((item) => item.dateStr === '2026-12-27');
    const missing = items.find((item) => item.dateStr === '2026-12-25');
    expect(half).toMatchObject({ kind: 'partial', badge: 'חצי דף' });
    expect(stop).toMatchObject({ kind: 'partial', badge: 'נקודת עצירה' });
    expect(missing).toMatchObject({ kind: 'unlearned', badge: 'לא נלמד' });
  });

  it('does not include days before the first study date', () => {
    const recordByDate = new Map([['2026-12-25', { status: 'learned' }]]);
    const items = listDafYomiCatchUpItems({
      recordByDate,
      endDate: today,
      today,
      fallbackToHebrewMonth: true,
    });
    expect(items.every((item) => item.dateStr >= '2026-12-25')).toBe(true);
    expect(items.some((item) => item.dateStr === getDateStr(today))).toBe(true);
  });
});
