import { resolveHomeCatchUpNudge } from '../homeCatchUpNudge';
import type { CatchUpItem } from '../catchUpTypes';

const today = new Date(2026, 11, 28, 12);

function item(dateStr: string, kind: CatchUpItem['kind'] = 'unlearned'): CatchUpItem {
  return {
    dateStr,
    masechet: 'ברכות',
    daf: 'דף ב',
    hebDateStr: 'טו כסלו',
    kind,
    badge: kind === 'partial' ? 'חצי דף' : 'לא נלמד',
  };
}

describe('resolveHomeCatchUpNudge', () => {
  it('keeps the yesterday nudge when only yesterday is open and the day before was learned', () => {
    expect(
      resolveHomeCatchUpNudge({
        isToday: true,
        dismissed: false,
        openItems: [item('2026-12-27')],
        previousStudyDateStr: '2026-12-27',
        history: [{ date: '2026-12-26', status: 'learned' }],
        today,
        useDafYomiYesterdayRule: true,
      }),
    ).toEqual({ kind: 'yesterday', dateStr: '2026-12-27' });
  });

  it('shows a catch-up banner when several days are open', () => {
    expect(
      resolveHomeCatchUpNudge({
        isToday: true,
        dismissed: false,
        openItems: [item('2026-12-25'), item('2026-12-26'), item('2026-12-27')],
        previousStudyDateStr: '2026-12-27',
        history: [{ date: '2026-12-20', status: 'learned' }],
        today,
        useDafYomiYesterdayRule: true,
      }),
    ).toEqual({ kind: 'catchUp', count: 3 });
  });

  it('shows a catch-up banner for a single open day that is not the yesterday streak case', () => {
    expect(
      resolveHomeCatchUpNudge({
        isToday: true,
        dismissed: false,
        openItems: [item('2026-12-27')],
        previousStudyDateStr: '2026-12-27',
        history: [],
        today,
        useDafYomiYesterdayRule: true,
      }),
    ).toEqual({ kind: 'catchUp', count: 1 });
  });

  it('hides the banner when dismissed or not viewing today', () => {
    expect(
      resolveHomeCatchUpNudge({
        isToday: false,
        dismissed: false,
        openItems: [item('2026-12-27')],
        previousStudyDateStr: '2026-12-27',
        history: [{ date: '2026-12-26', status: 'learned' }],
        today,
        useDafYomiYesterdayRule: true,
      }),
    ).toEqual({ kind: 'none' });
  });
});
