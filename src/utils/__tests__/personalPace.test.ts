import type { PersonalDailyGoalRecord, PersonalTrackRecord } from '../../db/types';
import {
  deriveGoalStatus,
  findNextPersonalTarget,
  findNextPersonalTargetAsOf,
  listPersonalUnits,
  planPersonalDay,
} from '../personalPace';
import { daysUntilNextStudyDay, isPersonalStudyDay } from '../personalStudyDays';
import type { PersonalPaceConfig } from '../personalPaceConfig';

const MASECHET = 'Berachot';
const NOW = '2026-11-29T08:00:00.000Z';

const SUNDAY = new Date(2026, 10, 29, 12);
const FRIDAY = new Date(2026, 10, 27, 12);
const SATURDAY = new Date(2026, 10, 28, 12);

const dafConfig: PersonalPaceConfig = { unit: 'daf', studyDays: 'everyDay' };
const amudConfig: PersonalPaceConfig = { unit: 'amud', studyDays: 'everyDay' };

function record(
  dafNum: number,
  status: 'learned' | 'partial',
  amud: 'a' | 'b' | null = null,
  masechet = MASECHET,
  stopPoint: string | null = null,
): PersonalTrackRecord {
  return { masechet, daf_num: dafNum, status, amud, learnedAt: NOW, stop_point: stopPoint };
}

function learnedRange(from: number, to: number): PersonalTrackRecord[] {
  const records: PersonalTrackRecord[] = [];
  for (let daf = from; daf <= to; daf += 1) records.push(record(daf, 'learned'));
  return records;
}

function goal(overrides: Partial<PersonalDailyGoalRecord> = {}): PersonalDailyGoalRecord {
  return {
    date: '2026-11-29',
    masechet: MASECHET,
    unit: 'daf',
    daf_num: 2,
    amud: null,
    status: 'pending',
    completedAt: null,
    ...overrides,
  };
}

function plan(
  overrides: Partial<Parameters<typeof planPersonalDay>[0]> = {},
): ReturnType<typeof planPersonalDay> {
  return planPersonalDay({
    dateStr: '2026-11-29',
    date: SUNDAY,
    config: dafConfig,
    masechet: MASECHET,
    records: [],
    existingGoal: null,
    nowIso: NOW,
    ...overrides,
  });
}

describe('study days', () => {
  it('treats every day as a study day when configured', () => {
    expect(isPersonalStudyDay('everyDay', FRIDAY)).toBe(true);
    expect(isPersonalStudyDay('everyDay', SATURDAY)).toBe(true);
  });

  it('limits sunToThu to Sunday through Thursday', () => {
    const base = new Date(2026, 10, 29, 12);
    const results = Array.from({ length: 7 }, (_, offset) =>
      isPersonalStudyDay('sunToThu', new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset, 12)),
    );
    expect(results).toEqual([true, true, true, true, true, false, false]);
  });

  it('counts days until the next study day', () => {
    expect(daysUntilNextStudyDay('sunToThu', FRIDAY)).toBe(2);
    expect(daysUntilNextStudyDay('sunToThu', SATURDAY)).toBe(1);
    expect(daysUntilNextStudyDay('everyDay', FRIDAY)).toBe(1);
  });
});

describe('listPersonalUnits', () => {
  it('lists one unit per daf', () => {
    const units = listPersonalUnits(MASECHET, 'daf');
    expect(units).toHaveLength(63);
    expect(units[0]).toEqual({ dafNum: 2, amud: null });
  });

  it('lists both amudim and omits the unavailable last amud', () => {
    const units = listPersonalUnits(MASECHET, 'amud');
    expect(units).toHaveLength(125);
    expect(units[0]).toEqual({ dafNum: 2, amud: 'a' });
    expect(units[1]).toEqual({ dafNum: 2, amud: 'b' });
    expect(units[units.length - 1]).toEqual({ dafNum: 64, amud: 'a' });
  });
});

describe('findNextPersonalTargetAsOf', () => {
  it('keeps a daf open on days before it was learned', () => {
    const records = [record(2, 'learned', null, MASECHET)];
    expect(findNextPersonalTargetAsOf(MASECHET, 'daf', records, '2026-11-28')).toEqual({
      dafNum: 2,
      amud: null,
    });
    expect(findNextPersonalTargetAsOf(MASECHET, 'daf', records, '2026-11-29')).toEqual({
      dafNum: 3,
      amud: null,
    });
  });
});

describe('findNextPersonalTarget', () => {
  it('starts at the first daf when nothing is learned', () => {
    expect(findNextPersonalTarget(MASECHET, 'daf', [])).toEqual({ dafNum: 2, amud: null });
  });

  it('skips learned dafim and keeps a partial daf as the target', () => {
    const records = [...learnedRange(2, 4), record(5, 'partial', 'a')];
    expect(findNextPersonalTarget(MASECHET, 'daf', records)).toEqual({ dafNum: 5, amud: null });
  });

  it('ignores records of other masechtot', () => {
    const records = [record(2, 'learned', null, 'Shabbat')];
    expect(findNextPersonalTarget(MASECHET, 'daf', records)).toEqual({ dafNum: 2, amud: null });
  });

  it('moves from amud a to amud b of the same daf', () => {
    expect(findNextPersonalTarget(MASECHET, 'amud', [record(2, 'partial', 'a')])).toEqual({
      dafNum: 2,
      amud: 'b',
    });
  });

  it('targets amud a when only amud b was learned', () => {
    expect(findNextPersonalTarget(MASECHET, 'amud', [record(2, 'partial', 'b')])).toEqual({
      dafNum: 2,
      amud: 'a',
    });
  });

  it('moves to amud a of the next daf after a full daf', () => {
    expect(findNextPersonalTarget(MASECHET, 'amud', [record(2, 'learned')])).toEqual({
      dafNum: 3,
      amud: 'a',
    });
  });

  it('returns null when the masechet is complete', () => {
    const records = [...learnedRange(2, 63), record(64, 'partial', 'a')];
    expect(findNextPersonalTarget(MASECHET, 'amud', records)).toBeNull();
    expect(findNextPersonalTarget(MASECHET, 'daf', learnedRange(2, 64))).toBeNull();
  });
});

describe('deriveGoalStatus', () => {
  it('is done when the target is learned', () => {
    expect(deriveGoalStatus(goal({ daf_num: 2 }), [record(2, 'learned')])).toBe('done');
  });

  it('is partial for a half learned daf target', () => {
    expect(deriveGoalStatus(goal({ daf_num: 2 }), [record(2, 'partial', 'a')])).toBe('partial');
  });

  it('is done for an amud target matching the partial amud', () => {
    const amudGoal = goal({ unit: 'amud', amud: 'a' });
    expect(deriveGoalStatus(amudGoal, [record(2, 'partial', 'a')])).toBe('done');
  });

  it('stays pending for an amud target when the other amud was learned', () => {
    const amudGoal = goal({ unit: 'amud', amud: 'a' });
    expect(deriveGoalStatus(amudGoal, [record(2, 'partial', 'b')])).toBe('pending');
  });

  it('is partial for an amud target when the daf has a stop point', () => {
    const amudGoal = goal({ unit: 'amud', amud: 'a' });
    expect(
      deriveGoalStatus(amudGoal, [record(2, 'partial', null, MASECHET, 'מאימתי קורין את שמע בערבין...')]),
    ).toBe('partial');
  });

  it('is partial for the remaining amud when a later stop point was saved', () => {
    const amudGoal = goal({ unit: 'amud', amud: 'b' });
    expect(
      deriveGoalStatus(amudGoal, [record(2, 'partial', 'a', MASECHET, 'מאימתי קורין את שמע בערבין...')]),
    ).toBe('partial');
  });

  it('is pending when there is no record', () => {
    expect(deriveGoalStatus(goal(), [])).toBe('pending');
  });
});

describe('planPersonalDay', () => {
  it('reports no masechet', () => {
    expect(plan({ masechet: null })).toEqual({ kind: 'noMasechet' });
  });

  it('creates a pending goal for the next daf', () => {
    const result = plan({ records: learnedRange(2, 3) });
    expect(result).toEqual({
      kind: 'learn',
      shouldPersist: true,
      goal: goal({ daf_num: 4 }),
    });
  });

  it('creates an amud goal', () => {
    const result = plan({ config: amudConfig, records: [record(2, 'partial', 'a')] });
    expect(result).toMatchObject({
      kind: 'learn',
      goal: { unit: 'amud', daf_num: 2, amud: 'b', status: 'pending' },
    });
  });

  it('marks an amud goal partial when a stop point is saved', () => {
    const result = plan({
      config: amudConfig,
      records: [record(2, 'partial', null, MASECHET, 'מאימתי קורין את שמע בערבין...')],
    });
    expect(result).toMatchObject({
      kind: 'learn',
      goal: { unit: 'amud', daf_num: 2, amud: 'a', status: 'partial' },
    });
  });

  it('reports an off day on Friday for sunToThu with the next target', () => {
    const result = plan({
      date: FRIDAY,
      dateStr: '2026-11-27',
      config: { unit: 'daf', studyDays: 'sunToThu' },
      records: learnedRange(2, 5),
    });
    expect(result).toEqual({
      kind: 'offDay',
      masechet: MASECHET,
      nextTarget: { dafNum: 6, amud: null },
      daysUntilNextStudyDay: 2,
    });
  });

  it('keeps Friday a study day for everyDay', () => {
    const result = plan({ date: FRIDAY, dateStr: '2026-11-27' });
    expect(result.kind).toBe('learn');
  });

  it('reuses an unchanged pending goal without persisting', () => {
    const existing = goal({ daf_num: 4 });
    const result = plan({ records: learnedRange(2, 3), existingGoal: existing });
    expect(result).toEqual({ kind: 'learn', shouldPersist: false, goal: existing });
  });

  it('marks the goal done and persists when the target was learned', () => {
    const existing = goal({ daf_num: 4 });
    const result = plan({ records: learnedRange(2, 4), existingGoal: existing });
    expect(result).toEqual({
      kind: 'learn',
      shouldPersist: true,
      goal: goal({ daf_num: 4, status: 'done', completedAt: NOW }),
    });
  });

  it('keeps today target after it is done instead of moving to the next daf', () => {
    const existing = goal({ daf_num: 4, status: 'done', completedAt: '2026-11-29T06:00:00.000Z' });
    const result = plan({ records: learnedRange(2, 4), existingGoal: existing });
    expect(result).toEqual({ kind: 'learn', shouldPersist: false, goal: existing });
  });

  it('recomputes a pending goal when the unit changed', () => {
    const existing = goal({ daf_num: 2, unit: 'daf' });
    const result = plan({ config: amudConfig, existingGoal: existing });
    expect(result).toMatchObject({
      kind: 'learn',
      shouldPersist: true,
      goal: { unit: 'amud', daf_num: 2, amud: 'a' },
    });
  });

  it('recomputes a pending goal when the masechet changed', () => {
    const existing = goal({ masechet: 'Shabbat', daf_num: 2 });
    const result = plan({ existingGoal: existing });
    expect(result).toMatchObject({
      kind: 'learn',
      shouldPersist: true,
      goal: { masechet: MASECHET, daf_num: 2 },
    });
  });

  it('keeps a goal with progress even when the settings changed', () => {
    const existing = goal({ masechet: 'Shabbat', daf_num: 2, status: 'done', completedAt: NOW });
    const result = plan({
      existingGoal: existing,
      records: [record(2, 'learned', null, 'Shabbat')],
    });
    expect(result).toEqual({ kind: 'learn', shouldPersist: false, goal: existing });
  });

  it('ignores a goal that belongs to another date', () => {
    const existing = goal({ date: '2026-11-28', daf_num: 2, status: 'done', completedAt: NOW });
    const result = plan({ existingGoal: existing, records: learnedRange(2, 2) });
    expect(result).toMatchObject({ kind: 'learn', goal: { date: '2026-11-29', daf_num: 3 } });
  });

  it('reports siyum when nothing is left', () => {
    const result = plan({ records: learnedRange(2, 64) });
    expect(result).toEqual({ kind: 'siyum', masechet: MASECHET });
  });

  it('reports siyum when today goal is done and the masechet is finished', () => {
    const existing = goal({ daf_num: 64, status: 'done', completedAt: NOW });
    const result = plan({ records: learnedRange(2, 64), existingGoal: existing });
    expect(result).toEqual({ kind: 'siyum', masechet: MASECHET });
  });

  it('starts the next masechet after a finished masechet goal for today', () => {
    const existing = goal({ daf_num: 64, status: 'done', completedAt: NOW });
    const result = plan({
      masechet: 'Shabbat',
      records: learnedRange(2, 64),
      existingGoal: existing,
    });
    expect(result).toMatchObject({
      kind: 'learn',
      shouldPersist: true,
      goal: { masechet: 'Shabbat', daf_num: 2 },
    });
  });

  it('creates a goal that already reflects partial progress on the daf', () => {
    const result = plan({ records: [record(2, 'partial', 'a')] });
    expect(result).toMatchObject({ kind: 'learn', goal: { daf_num: 2, status: 'partial' } });
  });
});
