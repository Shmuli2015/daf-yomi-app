import { useEffect, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { getDateStr } from '../utils/dafYomi';
import { parsePersonalPaceConfig } from '../utils/personalPaceConfig';
import { planPersonalDay } from '../utils/personalPace';
import { calculatePersonalStreak } from '../utils/personalStreak';
import { buildPersonalLast7Days } from '../utils/personalLast7Days';
import { usePersonalStudyDate } from './usePersonalStudyDate';

export function usePersonalPlan() {
  const settings = useAppStore((state) => state.settings);
  const records = useAppStore((state) => state.personalTrackRecords);
  const goals = useAppStore((state) => state.personalDailyGoals);
  const pinned = useAppStore((state) => state.pinnedPersonalMasechtot);
  const isDataLoaded = useAppStore((state) => state.progressCache != null);
  const savePersonalDailyGoal = useAppStore((state) => state.savePersonalDailyGoal);
  const studyDate = usePersonalStudyDate();

  const config = useMemo(
    () => parsePersonalPaceConfig(settings?.personal_pace_config),
    [settings?.personal_pace_config],
  );
  const dateStr = getDateStr(studyDate);
  const masechet = pinned[0] ?? null;

  const plan = useMemo(() => {
    if (!isDataLoaded) return null;
    return planPersonalDay({
      dateStr,
      date: studyDate,
      config,
      masechet,
      records,
      existingGoal: goals.find((goal) => goal.date === dateStr) ?? null,
      nowIso: new Date().toISOString(),
    });
  }, [isDataLoaded, dateStr, studyDate, config, masechet, records, goals]);

  useEffect(() => {
    if (plan?.kind === 'learn' && plan.shouldPersist) {
      savePersonalDailyGoal(plan.goal);
    }
  }, [plan, savePersonalDailyGoal]);

  const streak = useMemo(
    () => calculatePersonalStreak(goals, dateStr, config, records, masechet),
    [goals, dateStr, config, records, masechet],
  );
  const last7Days = useMemo(
    () => buildPersonalLast7Days(goals, studyDate, config, records, masechet),
    [goals, studyDate, config, records, masechet],
  );

  return { plan, config, masechet, studyDate, dateStr, records, streak, last7Days };
}
