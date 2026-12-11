import {
  getSettings,
  updatePersonalTrackRecord,
  upsertPersonalDailyGoal,
  getPersonalTrackRecords,
  getPersonalDailyGoals,
} from '../../db/database';
import { planPersonalDay } from '../personalPace';
import { resolvePersonalAmudProgress } from '../personalAmudProgress';
import { isPersonalOnlyMode } from '../studyFocusMode';
import {
  finishPersonalGoalFromReminder,
  getPersonalReminderReaderTarget,
} from '../personalReminderActions';

jest.mock('../../db/database', () => ({
  getSettings: jest.fn(),
  getPersonalTrackRecords: jest.fn(),
  getPersonalDailyGoals: jest.fn(),
  updatePersonalTrackRecord: jest.fn(),
  upsertPersonalDailyGoal: jest.fn(),
}));

jest.mock('../personalPace', () => ({ planPersonalDay: jest.fn() }));
jest.mock('../personalAmudProgress', () => ({ resolvePersonalAmudProgress: jest.fn() }));
jest.mock('../studyFocusMode', () => ({ isPersonalOnlyMode: jest.fn() }));

const baseGoal = {
  date: '2026-12-10',
  masechet: 'Berakhot',
  daf_num: 5,
  amud: null as 'a' | 'b' | null,
  status: 'pending',
};

function planLearn(goal: Partial<typeof baseGoal> = {}) {
  (planPersonalDay as jest.Mock).mockReturnValue({ kind: 'learn', goal: { ...baseGoal, ...goal } });
}

describe('personalReminderActions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getSettings as jest.Mock).mockReturnValue({
      study_focus_mode: 'personalOnly',
      pinned_personal_masechtot: JSON.stringify(['Berakhot']),
    });
    (isPersonalOnlyMode as jest.Mock).mockReturnValue(true);
    (getPersonalTrackRecords as jest.Mock).mockReturnValue([]);
    (getPersonalDailyGoals as jest.Mock).mockReturnValue([]);
  });

  describe('getPersonalReminderReaderTarget', () => {
    it('returns null outside personal only mode', () => {
      (isPersonalOnlyMode as jest.Mock).mockReturnValue(false);
      expect(getPersonalReminderReaderTarget()).toBeNull();
      expect(planPersonalDay).not.toHaveBeenCalled();
    });

    it('returns null when the day is not a learning day', () => {
      (planPersonalDay as jest.Mock).mockReturnValue({ kind: 'rest' });
      expect(getPersonalReminderReaderTarget()).toBeNull();
    });

    it('builds the reader target from the goal and defaults the amud to a', () => {
      planLearn();
      expect(getPersonalReminderReaderTarget()).toMatchObject({
        masechetEn: 'Berakhot',
        dafNum: 5,
        amud: 'a',
        dateStr: '2026-12-10',
      });
    });

    it('keeps the amud of the goal', () => {
      planLearn({ amud: 'b' });
      expect(getPersonalReminderReaderTarget()?.amud).toBe('b');
    });
  });

  describe('finishPersonalGoalFromReminder', () => {
    it('does nothing when there is no learning goal', () => {
      (planPersonalDay as jest.Mock).mockReturnValue({ kind: 'rest' });
      expect(finishPersonalGoalFromReminder()).toBe(false);
      expect(upsertPersonalDailyGoal).not.toHaveBeenCalled();
    });

    it('does nothing when the goal is already done', () => {
      planLearn({ status: 'done' });
      expect(finishPersonalGoalFromReminder()).toBe(false);
      expect(updatePersonalTrackRecord).not.toHaveBeenCalled();
      expect(upsertPersonalDailyGoal).not.toHaveBeenCalled();
    });

    it('marks a whole daf as learned', () => {
      planLearn();
      expect(finishPersonalGoalFromReminder()).toBe(true);
      expect(updatePersonalTrackRecord).toHaveBeenCalledWith('Berakhot', 5, 'learned', null);
      expect(upsertPersonalDailyGoal).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'done', completedAt: expect.any(String) }),
      );
    });

    it('stores the resolved amud progress for an amud goal', () => {
      planLearn({ amud: 'a' });
      (resolvePersonalAmudProgress as jest.Mock).mockReturnValue({ status: 'partial', amud: 'a' });
      expect(finishPersonalGoalFromReminder()).toBe(true);
      expect(resolvePersonalAmudProgress).toHaveBeenCalledWith(
        expect.objectContaining({ masechet: 'Berakhot', dafNum: 5, amud: 'a' }),
      );
      expect(updatePersonalTrackRecord).toHaveBeenCalledWith('Berakhot', 5, 'partial', 'a');
    });
  });
});
