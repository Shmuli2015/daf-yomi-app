import { useCallback, useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { getDafDayYesterday } from '../utils/dafDayBoundary';
import { getDateStr } from '../utils/dafYomi';
import { parseDateStr } from '../utils/catchUpWindow';
import { listDafYomiCatchUpItems } from '../utils/dafYomiCatchUp';
import { listPersonalCatchUpItems, previousPersonalStudyDate } from '../utils/personalCatchUp';
import { previousCivilDateStr, resolveHomeCatchUpNudge } from '../utils/homeCatchUpNudge';
import { parsePersonalPaceConfig } from '../utils/personalPaceConfig';
import type { CatchUpItem } from '../utils/catchUpTypes';

type UseHomeCatchUpParams = {
  mode: 'dafYomi' | 'personal';
  isToday: boolean;
  todayStr: string;
  nudgeDismissedFor: string | null;
  setShowConfetti?: (show: boolean) => void;
};

export function useHomeCatchUp({
  mode,
  isToday,
  todayStr,
  nudgeDismissedFor,
  setShowConfetti,
}: UseHomeCatchUpParams) {
  const recordByDate = useAppStore((state) => state.recordByDate);
  const recentHistoryKey = useAppStore((state) => state.recentHistoryKey);
  const settings = useAppStore((state) => state.settings);
  const personalTrackRecords = useAppStore((state) => state.personalTrackRecords);
  const personalDailyGoals = useAppStore((state) => state.personalDailyGoals);
  const pinnedPersonalMasechtot = useAppStore((state) => state.pinnedPersonalMasechtot);
  const batchMarkDafim = useAppStore((state) => state.batchMarkDafim);
  const batchCompletePersonalCatchUp = useAppStore((state) => state.batchCompletePersonalCatchUp);
  const showConfettiSetting = settings?.show_confetti === 1;
  const personalConfig = useMemo(
    () => parsePersonalPaceConfig(settings?.personal_pace_config),
    [settings?.personal_pace_config],
  );
  const personalMasechet = pinnedPersonalMasechtot[0] ?? null;
  const [showCatchUpModal, setShowCatchUpModal] = useState(false);

  const today = useMemo(() => parseDateStr(todayStr), [todayStr]);

  const previousStudyDate = useMemo(() => {
    if (mode === 'personal') {
      return previousPersonalStudyDate(today, personalConfig.studyDays);
    }
    return getDafDayYesterday(new Date(), settings ?? {});
  }, [mode, personalConfig.studyDays, settings, today]);

  const catchUpItems = useMemo(() => {
    void recentHistoryKey;
    if (mode === 'personal') {
      return listPersonalCatchUpItems({
        masechet: personalMasechet,
        config: personalConfig,
        records: personalTrackRecords,
        goals: personalDailyGoals,
        endDate: previousStudyDate,
        today,
      });
    }
    return listDafYomiCatchUpItems({
      recordByDate,
      endDate: previousStudyDate,
      today,
      fallbackToHebrewMonth: false,
    });
  }, [
    mode,
    recentHistoryKey,
    personalConfig,
    personalMasechet,
    personalTrackRecords,
    personalDailyGoals,
    previousStudyDate,
    today,
    recordByDate,
  ]);

  const nudge = useMemo(
    () =>
      resolveHomeCatchUpNudge({
        isToday,
        dismissed: nudgeDismissedFor === todayStr,
        openItems: catchUpItems,
        previousStudyDateStr: getDateStr(previousStudyDate),
        history: recordByDate,
        today,
        useDafYomiYesterdayRule: mode === 'dafYomi',
      }),
    [
      isToday,
      nudgeDismissedFor,
      todayStr,
      catchUpItems,
      previousStudyDate,
      recordByDate,
      today,
      mode,
    ],
  );

  const yesterdayNudgeTitle =
    mode === 'personal' && getDateStr(previousStudyDate) !== previousCivilDateStr(today)
      ? 'שכחת לסמן את יום הלימוד הקודם?'
      : 'שכחת לסמן אתמול?';

  const handleCatchUpConfirm = useCallback(
    (selectedItems: CatchUpItem[]) => {
      if (selectedItems.length === 0) return;
      if (showConfettiSetting) setShowConfetti?.(true);
      if (mode === 'personal') {
        batchCompletePersonalCatchUp(
          selectedItems.flatMap((item) =>
            item.masechetEn && item.dafNum
              ? [{
                  dateStr: item.dateStr,
                  masechetEn: item.masechetEn,
                  dafNum: item.dafNum,
                  amud: item.amud ?? null,
                  unit: item.unit ?? 'daf',
                }]
              : [],
          ),
        );
        return;
      }
      batchMarkDafim(
        selectedItems.map((item) => ({
          dateStr: item.dateStr,
          masechet: item.masechet,
          daf: item.daf,
        })),
      );
    },
    [
      batchCompletePersonalCatchUp,
      batchMarkDafim,
      mode,
      setShowConfetti,
      showConfettiSetting,
    ],
  );

  const handleMarkPreviousStudyDay = useCallback(() => {
    const previousItem = catchUpItems.find(
      (item) => item.dateStr === getDateStr(previousStudyDate),
    );
    if (!previousItem) return;
    handleCatchUpConfirm([previousItem]);
  }, [catchUpItems, handleCatchUpConfirm, previousStudyDate]);

  return {
    catchUpItems,
    catchUpNoun: mode === 'personal' ? 'יעדים' : 'דפים',
    showYesterdayNudge: nudge.kind === 'yesterday',
    showCatchUpBanner: nudge.kind === 'catchUp',
    catchUpBannerCount: nudge.kind === 'catchUp' ? nudge.count : 0,
    yesterdayNudgeTitle,
    previousStudyDate,
    showCatchUpModal,
    setShowCatchUpModal,
    handleCatchUpConfirm,
    handleMarkPreviousStudyDay,
  };
}
