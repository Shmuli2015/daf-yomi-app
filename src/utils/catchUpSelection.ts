import type { CatchUpItem, CatchUpListRow } from './catchUpTypes';

export function defaultCatchUpSelectedDates(items: CatchUpItem[]): string[] {
  return items.filter((item) => item.kind === 'unlearned').map((item) => item.dateStr);
}

export function buildCatchUpListRows(items: CatchUpItem[]): CatchUpListRow[] {
  const unlearned = items.filter((item) => item.kind === 'unlearned');
  const partial = items.filter((item) => item.kind === 'partial');
  const rows: CatchUpListRow[] = [];

  if (unlearned.length > 0) {
    rows.push({ type: 'header', key: 'header-unlearned', title: 'לא נלמד' });
    for (const item of unlearned) {
      rows.push({ type: 'item', key: item.dateStr, item });
    }
  }

  if (partial.length > 0) {
    rows.push({ type: 'header', key: 'header-partial', title: 'נלמד חלקית' });
    for (const item of partial) {
      rows.push({ type: 'item', key: item.dateStr, item });
    }
  }

  return rows;
}
