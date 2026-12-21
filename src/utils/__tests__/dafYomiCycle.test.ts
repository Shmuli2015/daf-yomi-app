import {
  CYCLE_14_NUMBER,
  CYCLE_14_START_DATE,
  getCurrentDafYomiCycleNumber,
  getCycleInfoForDate,
  SHAS_TOTAL_PAGES,
  shiftDateByCycle,
} from '../dafYomiCycle';

describe('dafYomiCycle', () => {
  it('identifies cycle 14 boundaries accurately', () => {
    const start = getCycleInfoForDate(CYCLE_14_START_DATE);
    expect(start.cycleNumber).toBe(14);
    expect(start.startDate).toBe('2020-01-05');
    expect(start.endDate).toBe('2027-06-07');
    expect(start.dayIndex).toBe(0);

    const end = getCycleInfoForDate('2027-06-07');
    expect(end.cycleNumber).toBe(14);
    expect(end.dayIndex).toBe(SHAS_TOTAL_PAGES - 1);
  });

  it('rolls over to cycle 15 on 2027-06-08', () => {
    const c15Start = getCycleInfoForDate('2027-06-08');
    expect(c15Start.cycleNumber).toBe(15);
    expect(c15Start.startDate).toBe('2027-06-08');
    expect(c15Start.endDate).toBe('2034-11-08');
    expect(c15Start.dayIndex).toBe(0);
    expect(getCurrentDafYomiCycleNumber('2027-06-08')).toBe(15);
  });

  it('handles cycle 13 and cycle 16 boundaries', () => {
    expect(getCycleInfoForDate('2012-08-03')).toMatchObject({
      cycleNumber: 13,
      startDate: '2012-08-03',
      endDate: '2020-01-04',
      dayIndex: 0,
    });
    expect(getCycleInfoForDate('2034-11-09')).toMatchObject({
      cycleNumber: 16,
      startDate: '2034-11-09',
      endDate: '2042-04-11',
      dayIndex: 0,
    });
  });

  it('shifts dates across cycles without drift', () => {
    expect(shiftDateByCycle('2020-01-05', CYCLE_14_NUMBER)).toBe('2020-01-05');
    expect(shiftDateByCycle('2020-01-05', 15)).toBe('2027-06-08');
    expect(shiftDateByCycle('2027-06-07', 15)).toBe('2034-11-08');
    expect(shiftDateByCycle('2020-01-05', 13)).toBe('2012-08-03');
  });
});
