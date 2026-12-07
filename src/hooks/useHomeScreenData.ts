import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { HDate } from '@hebcal/core';
import { format } from 'date-fns';
import { he } from 'date-fns/locale/he';
import { useAppStore } from '../store/useAppStore';
import { getDafDayDate } from '../utils/dafDayBoundary';
import { buildLast7Days } from '../utils/last7Days';
import { dafYomiDisplayMasechetHe, kinnimTamidCalendarDisplay } from '../utils/mishnahOnlySefaria';
import { getMasechetDafim } from '../utils/shas';
import { formatMasechetEndCountdown, getDaysUntilMasechetEnd } from '../utils/masechetEndCountdown';
import { getStudyStatus, getPartialAmud, getStopPoint } from '../utils/dafStatus';
import { isPersonalTrackEnabled } from '../utils/personalTrack';
import { shouldShowYesterdayNudge } from '../utils/yesterdayNudge';
import { getHebrewDayEventInfo } from '../utils/hebrewCalendarEvents';
import { useHomeDateNav } from './useHomeDateNav';
import { HALF_DAF_TIP_VERSION } from '../constants/halfDafTip';

export function useHomeScreenData(nudgeDismissedFor: string | null) {
  const {
    todayRecord,
    todayMasechet,
    todayDafNum,
    todayMasechetEn,
    todayDafNumValue,
    todayAmud,
    streak,
    recentHistoryKey,
    showSecularDate,
    dismissedHalfDafTip,
    personalTrackEnabled,
    isAppReady,
    dismissHalfDafTip,
    activePersonalMasechet,
    pinnedPersonalMasechtot,
    personalTrackRecords,
    setActivePersonalMasechet,
    clearActivePersonalMasechet,
    pinPersonalMasechet,
    unpinPersonalMasechet,
    togglePersonalDafLearned,
  } = useAppStore(
    useShallow((s) => ({
      todayRecord: s.todayRecord,
      todayMasechet: s.todayMasechet,
      todayDafNum: s.todayDafNum,
      todayMasechetEn: s.todayMasechetEn,
      todayDafNumValue: s.todayDafNumValue,
      todayAmud: s.todayAmud,
      streak: s.streak,
      recentHistoryKey: s.recentHistoryKey,
      showSecularDate: s.settings?.show_secular_date === 1,
      dismissedHalfDafTip: s.settings?.dismissed_half_daf_tip,
      personalTrackEnabled: isPersonalTrackEnabled(s.settings),
      isAppReady: s.isAppReady,
      dismissHalfDafTip: s.dismissHalfDafTip,
      activePersonalMasechet: s.activePersonalMasechet,
      pinnedPersonalMasechtot: s.pinnedPersonalMasechtot,
      personalTrackRecords: s.personalTrackRecords,
      setActivePersonalMasechet: s.setActivePersonalMasechet,
      clearActivePersonalMasechet: s.clearActivePersonalMasechet,
      pinPersonalMasechet: s.pinPersonalMasechet,
      unpinPersonalMasechet: s.unpinPersonalMasechet,
      togglePersonalDafLearned: s.togglePersonalDafLearned,
    })),
  );

  const masechetLearned = useAppStore(
    (s) => s.progressCache?.masechetProgress.get(s.todayMasechet)?.learned ?? 0,
  );
  const shasLearnedCount = useAppStore(
    (s) => s.progressCache?.totalShasProgress.learnedCount ?? 0,
  );
  const shasTotalPages = useAppStore(
    (s) => s.progressCache?.totalShasProgress.totalPages ?? 2711,
  );
  const shasPercentage = useAppStore(
    (s) => s.progressCache?.totalShasProgress.percentage ?? 0,
  );

  const {
    currentDate,
    currentDateStr,
    todayStr,
    isToday,
    isFuture,
    handlePrevDay,
    handleNextDay,
    handleTodayPress,
  } = useHomeDateNav();

  const studyStatus = getStudyStatus(todayRecord);
  const showHalfDafTip =
    dismissedHalfDafTip !== HALF_DAF_TIP_VERSION && studyStatus === 'none' && !isFuture;

  const masechetStats = useMemo(() => {
    const total = getMasechetDafim(todayMasechet).length;
    const pct = total > 0 ? Math.round((masechetLearned / total) * 100) : 0;
    return { pct, learned: masechetLearned, total };
  }, [todayMasechet, masechetLearned]);

  const masechetEndLabel = useMemo(() => {
    const daysLeft = getDaysUntilMasechetEnd(todayMasechet, todayDafNumValue);
    return daysLeft === null ? undefined : formatMasechetEndCountdown(todayMasechet, daysLeft);
  }, [todayMasechet, todayDafNumValue]);

  const displayMasechetHe = useMemo(
    () => dafYomiDisplayMasechetHe(todayMasechet, todayDafNumValue),
    [todayMasechet, todayDafNumValue],
  );

  const sharedSubtitle = useMemo(
    () => kinnimTamidCalendarDisplay(todayMasechet, todayDafNumValue)?.subtitleHe,
    [todayMasechet, todayDafNumValue],
  );

  const partialAmud = getPartialAmud(todayRecord);
  const stopPoint = getStopPoint(todayRecord);
  const hDate = useMemo(() => new HDate(currentDate), [currentDate]);
  const hebrewDateStr = useMemo(() => hDate.renderGematriya(), [hDate]);
  const gregorianDateStr = useMemo(
    () => `${format(currentDate, 'EEEE', { locale: he })} · ${format(currentDate, 'dd/MM/yyyy')}`,
    [currentDate],
  );
  const eventName = useMemo(() => getHebrewDayEventInfo(hDate).eventName, [hDate]);

  const shasProgress = useMemo(
    () => ({
      learnedCount: shasLearnedCount,
      totalPages: shasTotalPages,
      percentage: shasPercentage,
    }),
    [shasLearnedCount, shasTotalPages, shasPercentage],
  );

  const last7Days = useMemo(() => {
    void recentHistoryKey;
    void todayStr;
    const settings = useAppStore.getState().settings ?? {};
    return buildLast7Days(useAppStore.getState().history, getDafDayDate(new Date(), settings));
  }, [recentHistoryKey, todayStr]);

  const showYesterdayNudge = useMemo(() => {
    void recentHistoryKey;
    if (!isToday || nudgeDismissedFor === todayStr) return false;
    return shouldShowYesterdayNudge(
      useAppStore.getState().recordByDate,
      getDafDayDate(new Date(), useAppStore.getState().settings ?? {}),
    );
  }, [isToday, nudgeDismissedFor, recentHistoryKey, todayStr]);

  return {
    todayRecord,
    todayMasechet,
    todayDafNum,
    todayMasechetEn,
    todayDafNumValue,
    todayAmud,
    streak,
    showSecularDate,
    personalTrackEnabled,
    isAppReady,
    dismissHalfDafTip,
    activePersonalMasechet,
    pinnedPersonalMasechtot,
    personalTrackRecords,
    setActivePersonalMasechet,
    clearActivePersonalMasechet,
    pinPersonalMasechet,
    unpinPersonalMasechet,
    togglePersonalDafLearned,
    currentDate,
    currentDateStr,
    todayStr,
    isToday,
    isFuture,
    handlePrevDay,
    handleNextDay,
    handleTodayPress,
    studyStatus,
    showHalfDafTip,
    masechetStats,
    masechetEndLabel,
    displayMasechetHe,
    sharedSubtitle,
    partialAmud,
    stopPoint,
    hebrewDateStr,
    gregorianDateStr,
    eventName,
    shasProgress,
    last7Days,
    showYesterdayNudge,
  };
}
