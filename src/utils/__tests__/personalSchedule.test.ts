import { projectPersonalSchedule, getPersonalScheduleDafLabel } from '../personalSchedule';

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
});
