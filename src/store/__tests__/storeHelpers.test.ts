import { patchHistoryState } from '../storeHelpers';
import type { DailyRecord } from '../../db/types';

const mockGetDailyRecord = jest.fn();

jest.mock('../../db/database', () => ({
  getDailyRecord: (...args: unknown[]) => mockGetDailyRecord(...args),
}));

jest.mock('../../utils/rescheduleStudyReminders', () => ({
  rescheduleStudyReminders: jest.fn(),
}));

jest.mock('../../utils/scheduleSnoozeReminder', () => ({
  cancelExistingSnoozeReminders: jest.fn(),
}));

function makeRecord(date: string, status: DailyRecord['status'] = 'learned'): DailyRecord {
  return {
    id: 1,
    date,
    masechet: 'ברכות',
    daf: 'דף ב',
    status,
    percentage: status === 'learned' ? 100 : status === 'partial' ? 50 : 0,
    amud: null,
    stop_point: null,
    learnedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('patchHistoryState', () => {
  beforeEach(() => {
    mockGetDailyRecord.mockReset();
  });

  it('inserts a single new record in descending date order without losing existing items', () => {
    const r1 = makeRecord('2026-01-10');
    const r3 = makeRecord('2026-01-05');
    const history = [r1, r3];
    const recordByDate = new Map(history.map((r) => [r.date, r]));
    const r2 = makeRecord('2026-01-08');
    mockGetDailyRecord.mockReturnValue(r2);

    const patched = patchHistoryState(history, recordByDate, ['2026-01-08']);
    expect(patched.history.map((r) => r.date)).toEqual([
      '2026-01-10',
      '2026-01-08',
      '2026-01-05',
    ]);
    expect(patched.recordByDate.get('2026-01-08')).toBe(r2);
  });

  it('updates an existing single record in place and removes deleted records', () => {
    const r1 = makeRecord('2026-01-10', 'learned');
    const r2 = makeRecord('2026-01-05', 'learned');
    const history = [r1, r2];
    const recordByDate = new Map(history.map((r) => [r.date, r]));

    const updatedR1 = makeRecord('2026-01-10', 'partial');
    mockGetDailyRecord.mockReturnValue(updatedR1);
    const afterUpdate = patchHistoryState(history, recordByDate, ['2026-01-10']);
    expect(afterUpdate.history[0].status).toBe('partial');

    mockGetDailyRecord.mockReturnValue(null);
    const afterDelete = patchHistoryState(
      afterUpdate.history,
      afterUpdate.recordByDate,
      ['2026-01-10'],
    );
    expect(afterDelete.history.map((r) => r.date)).toEqual(['2026-01-05']);
    expect(afterDelete.recordByDate.has('2026-01-10')).toBe(false);
  });
});
