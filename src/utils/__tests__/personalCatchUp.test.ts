import { listPersonalCatchUpItems, previousPersonalStudyDate } from '../personalCatchUp';
import type { PersonalDailyGoalRecord, PersonalTrackRecord } from '../../db/types';

const today = new Date(2026, 11, 28, 12);

function goal(
  date: string,
  dafNum: number,
  status: PersonalDailyGoalRecord['status'],
  extras: Partial<PersonalDailyGoalRecord> = {},
): PersonalDailyGoalRecord {
  return {
    date,
    masechet: 'Berachot',
    unit: 'daf',
    daf_num: dafNum,
    amud: null,
    status,
    completedAt: status === 'done' ? '2026-12-01T00:00:00.000Z' : null,
    ...extras,
  };
}

describe('listPersonalCatchUpItems', () => {
  it('returns an empty list without a masechet or goals', () => {
    expect(
      listPersonalCatchUpItems({
        masechet: null,
        config: { unit: 'daf', studyDays: 'everyDay' },
        records: [],
        goals: [],
        endDate: today,
        today,
      }),
    ).toEqual([]);
  });

  it('skips rest days and includes pending study days', () => {
    const items = listPersonalCatchUpItems({
      masechet: 'Berachot',
      config: { unit: 'daf', studyDays: 'sunToThu' },
      records: [{ masechet: 'Berachot', daf_num: 2, status: 'learned', learnedAt: '2026-12-24' }],
      goals: [
        goal('2026-12-24', 2, 'done'),
        goal('2026-12-27', 3, 'pending'),
      ],
      endDate: new Date(2026, 11, 27, 12),
      today,
    });
    expect(items.map((item) => item.dateStr)).toEqual(['2026-12-27']);
    expect(items[0].kind).toBe('unlearned');
  });

  it('keeps missing past days on the daf that was still unfinished', () => {
    const items = listPersonalCatchUpItems({
      masechet: 'Berachot',
      config: { unit: 'daf', studyDays: 'everyDay' },
      records: [{ masechet: 'Berachot', daf_num: 2, status: 'learned', learnedAt: '2026-12-24' }],
      goals: [goal('2026-12-24', 2, 'done')],
      endDate: new Date(2026, 11, 26, 12),
      today,
    });
    expect(items.map((item) => item.dateStr)).toEqual(['2026-12-25', '2026-12-26']);
    expect(items[0].dafNum).toBe(3);
    expect(items[1].dafNum).toBe(3);
  });

  it('does not keep a reconstructed day open after that daf is learned later', () => {
    const items = listPersonalCatchUpItems({
      masechet: 'Berachot',
      config: { unit: 'daf', studyDays: 'everyDay' },
      records: [{ masechet: 'Berachot', daf_num: 2, status: 'learned', learnedAt: '2026-12-28' }],
      goals: [goal('2026-12-24', 2, 'partial')],
      endDate: new Date(2026, 11, 26, 12),
      today,
    });
    expect(items).toEqual([]);
  });

  it('does not treat a reconstructed day as a gap when the unit is already learned', () => {
    const records: PersonalTrackRecord[] = [
      { masechet: 'Berachot', daf_num: 2, status: 'learned', learnedAt: '2026-12-24' },
      { masechet: 'Berachot', daf_num: 3, status: 'learned', learnedAt: '2026-12-26' },
    ];
    const items = listPersonalCatchUpItems({
      masechet: 'Berachot',
      config: { unit: 'daf', studyDays: 'everyDay' },
      records,
      goals: [goal('2026-12-24', 2, 'done')],
      endDate: new Date(2026, 11, 26, 12),
      today,
    });
    expect(items.map((item) => item.dateStr)).toEqual(['2026-12-26']);
    expect(items[0].dafNum).toBe(4);
  });

  it('marks a partial frozen goal as partial', () => {
    const items = listPersonalCatchUpItems({
      masechet: 'Berachot',
      config: { unit: 'daf', studyDays: 'everyDay' },
      records: [{ masechet: 'Berachot', daf_num: 2, status: 'partial', amud: 'a', learnedAt: '2026-12-27' }],
      goals: [goal('2026-12-27', 2, 'partial')],
      endDate: new Date(2026, 11, 27, 12),
      today,
    });
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ kind: 'partial', badge: 'חצי דף', dafNum: 2 });
  });
});

describe('previousPersonalStudyDate', () => {
  it('skips Friday and Saturday for sunToThu', () => {
    const sunday = new Date(2026, 11, 27, 12);
    expect(previousPersonalStudyDate(sunday, 'sunToThu').getDay()).toBe(4);
  });
});
