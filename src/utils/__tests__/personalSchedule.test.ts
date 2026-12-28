import {
  buildPersonalTrackRecordMap,
  getPersonalScheduleDafLabel,
  projectPersonalSchedule,
  resolvePersonalCalendarDayState,
} from '../personalSchedule';

const sunday = new Date(2026, 10, 29, 12);

describe('projectPersonalSchedule', () => {
  it('projects one daf per study day from the next unlearned unit', () => {
    const map = projectPersonalSchedule({
      masechet: 'Berachot',
      config: { unit: 'daf', studyDays: 'everyDay' },
      records: [],
      fromDate: sunday,
      dayCount: 3,
      todayStr: '2026-11-29',
    });
    expect(map.get('2026-11-29')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 2, amud: null },
    });
    expect(map.get('2026-11-30')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 3, amud: null },
    });
    expect(map.get('2026-12-01')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 4, amud: null },
    });
  });

  it('skips off days for sunToThu', () => {
    const friday = new Date(2026, 10, 27, 12);
    const map = projectPersonalSchedule({
      masechet: 'Berachot',
      config: { unit: 'daf', studyDays: 'sunToThu' },
      records: [],
      fromDate: friday,
      dayCount: 4,
      todayStr: '2026-11-27',
    });
    expect(map.get('2026-11-27')).toEqual({ kind: 'off' });
    expect(map.get('2026-11-28')).toEqual({ kind: 'off' });
    expect(map.get('2026-11-29')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 2, amud: null },
    });
  });

  it('uses a frozen goal for today and continues after it', () => {
    const map = projectPersonalSchedule({
      masechet: 'Berachot',
      config: { unit: 'daf', studyDays: 'everyDay' },
      records: [],
      goals: [
        {
          date: '2026-11-29',
          masechet: 'Berachot',
          unit: 'daf',
          daf_num: 5,
          amud: null,
          status: 'pending',
          completedAt: null,
        },
      ],
      fromDate: sunday,
      dayCount: 2,
      todayStr: '2026-11-29',
    });
    expect(map.get('2026-11-29')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 5, amud: null },
      goalStatus: 'pending',
    });
    expect(map.get('2026-11-30')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 6, amud: null },
    });
  });

  it('starts after already learned dapim', () => {
    const map = projectPersonalSchedule({
      masechet: 'Berachot',
      config: { unit: 'daf', studyDays: 'everyDay' },
      records: [
        {
          masechet: 'Berachot',
          daf_num: 2,
          status: 'learned',
          amud: null,
          stop_point: null,
          learnedAt: '2026-11-01T00:00:00.000Z',
        },
      ],
      fromDate: sunday,
      dayCount: 1,
      todayStr: '2026-11-29',
    });
    expect(map.get('2026-11-29')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 3, amud: null },
    });
  });

  it('projects amud units', () => {
    const map = projectPersonalSchedule({
      masechet: 'Berachot',
      config: { unit: 'amud', studyDays: 'everyDay' },
      records: [],
      fromDate: sunday,
      dayCount: 2,
      todayStr: '2026-11-29',
    });
    expect(map.get('2026-11-29')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 2, amud: 'a' },
    });
    expect(map.get('2026-11-30')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 2, amud: 'b' },
    });
    expect(getPersonalScheduleDafLabel(map.get('2026-11-30'))).toContain('ב');
  });

  it('resolves calendar day state from a prebuilt personal record map', () => {
    const records = [
      {
        masechet: 'Berachot',
        daf_num: 2,
        status: 'learned' as const,
        amud: null,
        stop_point: null,
        learnedAt: '2026-11-01T00:00:00.000Z',
      },
      {
        masechet: 'Berachot',
        daf_num: 3,
        status: 'partial' as const,
        amud: 'a' as const,
        stop_point: null,
        learnedAt: '2026-11-02T00:00:00.000Z',
      },
    ];
    const recordMap = buildPersonalTrackRecordMap(records);
    expect(recordMap.size).toBe(2);

    const learnedState = resolvePersonalCalendarDayState(
      {
        kind: 'learn',
        masechet: 'Berachot',
        target: { dafNum: 2, amud: null },
        goalStatus: null,
      },
      recordMap,
    );
    expect(learnedState.learned).toBe(true);
    expect(learnedState.partial).toBe(false);

    const partialState = resolvePersonalCalendarDayState(
      {
        kind: 'learn',
        masechet: 'Berachot',
        target: { dafNum: 3, amud: null },
        goalStatus: null,
      },
      recordMap,
    );
    expect(partialState.learned).toBe(false);
    expect(partialState.partial).toBe(true);
    expect(partialState.partialAmud).toBe('a');
  });

  it('reconstructs missing past study days after the first frozen goal', () => {
    const map = projectPersonalSchedule({
      masechet: 'Berachot',
      config: { unit: 'daf', studyDays: 'everyDay' },
      records: [],
      goals: [
        {
          date: '2026-11-27',
          masechet: 'Berachot',
          unit: 'daf',
          daf_num: 2,
          amud: null,
          status: 'pending',
          completedAt: null,
        },
      ],
      fromDate: new Date(2026, 10, 27, 12),
      dayCount: 4,
      todayStr: '2026-11-30',
    });
    expect(map.get('2026-11-27')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 2, amud: null },
    });
    expect(map.get('2026-11-28')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 2, amud: null },
      goalStatus: 'pending',
    });
    expect(map.get('2026-11-29')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 2, amud: null },
    });
  });

  it('treats a frozen partial goal as learned after the daf is completed', () => {
    const records = [
      {
        masechet: 'Berachot',
        daf_num: 2,
        status: 'learned' as const,
        amud: null,
        stop_point: null,
        learnedAt: '2026-11-30T00:00:00.000Z',
      },
    ];
    const map = projectPersonalSchedule({
      masechet: 'Berachot',
      config: { unit: 'daf', studyDays: 'everyDay' },
      records,
      goals: [
        {
          date: '2026-11-27',
          masechet: 'Berachot',
          unit: 'daf',
          daf_num: 2,
          amud: null,
          status: 'partial',
          completedAt: null,
        },
      ],
      fromDate: new Date(2026, 10, 27, 12),
      dayCount: 1,
      todayStr: '2026-11-30',
    });
    expect(map.get('2026-11-27')).toMatchObject({
      kind: 'learn',
      target: { dafNum: 2, amud: null },
      goalStatus: 'done',
    });
    expect(
      resolvePersonalCalendarDayState(map.get('2026-11-27'), records),
    ).toMatchObject({ learned: true, partial: false });
  });
});
