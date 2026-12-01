import React from 'react';
import { usePersonalTrackStats } from '../usePersonalTrackStats';
import type { PersonalTrackRecord } from '../../db/database';

jest.mock('react-native-reanimated', () => ({
  useSharedValue: (init: unknown) => ({ value: init }),
  useAnimatedStyle: (fn: () => unknown) => fn(),
  withTiming: (toValue: unknown) => toValue,
}));

jest.mock('react', () => {
  const actual = jest.requireActual('react');
  return {
    ...actual,
    useMemo: (fn: () => unknown) => fn(),
    useEffect: jest.fn(),
  };
});

describe('usePersonalTrackStats', () => {
  it('returns default empty stats when masechet is null', () => {
    const stats = usePersonalTrackStats(null, []);
    expect(stats.masechet).toBeNull();
    expect(stats.learnedCount).toBe(0);
    expect(stats.totalPages).toBe(0);
    expect(stats.percentage).toBe(0);
    expect(stats.nextDafNum).toBeNull();
    expect(stats.isNextDafPartial).toBe(false);
  });

  it('determines next daf correctly for tractates starting at daf 26 in dafDates like Tamid', () => {
    const records: PersonalTrackRecord[] = [
      {
        id: '1',
        masechet: 'Tamid',
        daf_num: 26,
        status: 'learned',
        learned_at: '2026-01-01',
      },
    ];

    const stats = usePersonalTrackStats('Tamid', records);
    expect(stats.masechet?.en).toBe('Tamid');
    expect(stats.learnedCount).toBe(1);
    expect(stats.nextDafNum).toBe(27);
    expect(stats.isNextDafPartial).toBe(false);
  });

  it('detects partial status and stop point on the next daf', () => {
    const records: PersonalTrackRecord[] = [
      {
        id: '1',
        masechet: 'Tamid',
        daf_num: 26,
        status: 'learned',
        learned_at: '2026-01-01',
      },
      {
        id: '2',
        masechet: 'Tamid',
        daf_num: 27,
        status: 'partial',
        amud: 'a',
        stop_point: 'במשנה',
        learned_at: '2026-01-02',
      },
    ];

    const stats = usePersonalTrackStats('Tamid', records);
    expect(stats.learnedCount).toBe(1.5);
    expect(stats.nextDafNum).toBe(27);
    expect(stats.isNextDafPartial).toBe(true);
    expect(stats.nextDafAmud).toBe('a');
    expect(stats.nextDafStopPoint).toBe('במשנה');
  });
});
