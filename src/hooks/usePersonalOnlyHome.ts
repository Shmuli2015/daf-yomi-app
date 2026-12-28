import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../store/useAppStore';
import {
  maybeRequestStoreReview,
  maybeRequestStoreReviewForProgress,
} from '../services/storeReview';
import { triggerSelection } from '../utils/haptics';
import { getHomeDateInfo } from '../utils/homeDateInfo';
import { countRemainingPersonalUnits } from '../utils/personalPace';
import {
  getPersonalPartialAmud,
  resolveContinueAmud,
} from '../utils/personalAmudProgress';
import {
  formatPersonalPaceLabel,
  formatRemainingStudyDaysLabel,
  getMasechetHeByEn,
} from '../utils/personalLabels';
import { PERSONAL_NEAR_SIYUM_THRESHOLDS } from '../constants/personalHome';
import { usePersonalPlan } from './usePersonalPlan';
import { usePersonalTrackStats } from './usePersonalTrackStats';
import { useHomeScreenModals } from './useHomeScreenModals';
import type { RootStackParamList, MainTabParamList } from '../navigation/types';

type ReaderTarget = { masechetEn: string; dafNum: number; amud: 'a' | 'b' };

export function usePersonalOnlyHome(
  navigation: BottomTabNavigationProp<MainTabParamList, 'Home'>,
) {
  const rootNavigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const modals = useHomeScreenModals();
  const [showConfetti, setShowConfetti] = useState(false);
  const [showUnmarkConfirm, setShowUnmarkConfirm] = useState(false);
  const handleConfettiEnd = useCallback(() => setShowConfetti(false), []);
  const { plan, config, masechet, studyDate, dateStr, records, streak, last7Days } = usePersonalPlan();
  const stats = usePersonalTrackStats(masechet, records);

  const {
    isAppReady,
    pinnedMasechtot,
    activeMasechetEn,
    personalDailyGoals,
    showSecularDate,
    shasLearnedCount,
    shasTotalPages,
    shasPercentage,
  } = useAppStore(
    useShallow((state) => ({
      isAppReady: state.isAppReady,
      pinnedMasechtot: state.pinnedPersonalMasechtot,
      activeMasechetEn: state.activePersonalMasechet,
      personalDailyGoals: state.personalDailyGoals,
      showSecularDate: state.settings?.show_secular_date === 1,
      shasLearnedCount: state.progressCache?.totalShasProgress.learnedCount ?? 0,
      shasTotalPages: state.progressCache?.totalShasProgress.totalPages ?? 2711,
      shasPercentage: state.progressCache?.totalShasProgress.percentage ?? 0,
    })),
  );

  const { hebrewDateStr, gregorianDateStr, eventName } = useMemo(
    () => getHomeDateInfo(studyDate),
    [studyDate],
  );
  const paceLabel = useMemo(() => formatPersonalPaceLabel(config), [config]);

  const remainingUnits = useMemo(
    () => (masechet ? countRemainingPersonalUnits(masechet, config.unit, records) : null),
    [masechet, config.unit, records],
  );
  const nearSiyumThreshold = PERSONAL_NEAR_SIYUM_THRESHOLDS[config.unit];
  const showNextMasechetBanner =
    plan?.kind === 'learn' && remainingUnits !== null && remainingUnits <= nearSiyumThreshold;
  const bannerMasechetHe = masechet ? getMasechetHeByEn(masechet) : '';
  const bannerRemainingLabel = formatRemainingStudyDaysLabel(remainingUnits ?? 0);
  const queuedNextMasechetEn = config.queuedNextMasechet;
  const queuedNextMasechetHe = queuedNextMasechetEn
    ? getMasechetHeByEn(queuedNextMasechetEn)
    : null;
  const goalStopPoint = useMemo(() => {
    if (plan?.kind !== 'learn') return null;
    const record = records.find(
      (item) => item.masechet === plan.goal.masechet && item.daf_num === plan.goal.daf_num,
    );
    return record?.stop_point?.trim() || null;
  }, [plan, records]);

  useEffect(() => {
    if (!queuedNextMasechetEn) return;
    const currentFinished =
      plan?.kind === 'siyum' ||
      (masechet != null && remainingUnits === 0);
    if (!currentFinished) return;
    const completedToday = personalDailyGoals.some(
      (goal) => goal.date === dateStr && goal.status === 'done',
    );
    if (completedToday) return;
    useAppStore.getState().activateQueuedNextPersonalMasechet();
  }, [plan?.kind, queuedNextMasechetEn, masechet, remainingUnits, personalDailyGoals, dateStr]);

  const openReader = useCallback(
    (target: ReaderTarget) => {
      rootNavigation.navigate('TzuratHadaf', {
        masechetEn: target.masechetEn,
        masechetHe: getMasechetHeByEn(target.masechetEn),
        dafNum: target.dafNum,
        amud: target.amud,
      });
    },
    [rootNavigation],
  );

  const handleOpenGoalReader = useCallback(() => {
    if (plan?.kind !== 'learn') return;
    const goalAmud =
      plan.goal.amud ??
      resolveContinueAmud(
        plan.goal.masechet,
        plan.goal.daf_num,
        getPersonalPartialAmud(
          useAppStore.getState().personalTrackRecords,
          plan.goal.masechet,
          plan.goal.daf_num,
        ),
        'a',
      );
    openReader({
      masechetEn: plan.goal.masechet,
      dafNum: plan.goal.daf_num,
      amud: goalAmud,
    });
  }, [plan, openReader]);

  const handleOpenOffDayReader = useCallback(() => {
    if (plan?.kind !== 'offDay' || !plan.nextTarget) return;
    const nextAmud =
      plan.nextTarget.amud ??
      resolveContinueAmud(
        plan.masechet,
        plan.nextTarget.dafNum,
        getPersonalPartialAmud(
          useAppStore.getState().personalTrackRecords,
          plan.masechet,
          plan.nextTarget.dafNum,
        ),
        'a',
      );
    openReader({
      masechetEn: plan.masechet,
      dafNum: plan.nextTarget.dafNum,
      amud: nextAmud,
    });
  }, [plan, openReader]);

  const handleOpenPersonalReader = useCallback(
    (masechetEn: string, dafNum: number) => {
      const partialAmud = getPersonalPartialAmud(
        useAppStore.getState().personalTrackRecords,
        masechetEn,
        dafNum,
      );
      openReader({
        masechetEn,
        dafNum,
        amud: resolveContinueAmud(masechetEn, dafNum, partialAmud, 'a'),
      });
    },
    [openReader],
  );

  const applyGoalMark = useCallback(() => {
    if (plan?.kind !== 'learn') return;
    const { goal } = plan;
    const state = useAppStore.getState();
    if (goal.amud) {
      state.markPersonalAmudLearned(goal.masechet, goal.daf_num, goal.amud);
      return;
    }
    state.setPersonalDafStudyStatus(goal.masechet, goal.daf_num, 'learned');
  }, [plan]);

  const applyGoalUnmark = useCallback(() => {
    if (plan?.kind !== 'learn') return;
    const { goal } = plan;
    const state = useAppStore.getState();
    if (goal.amud) {
      state.unmarkPersonalAmud(goal.masechet, goal.daf_num, goal.amud);
      return;
    }
    state.setPersonalDafStudyStatus(goal.masechet, goal.daf_num, 'none');
  }, [plan]);

  const handleToggleGoal = useCallback(() => {
    if (plan?.kind !== 'learn') return;
    void triggerSelection();
    if (plan.goal.status !== 'done') {
      const isCompletingMasechet = remainingUnits === 1;
      if (useAppStore.getState().settings?.show_confetti === 1) {
        setShowConfetti(true);
      }
      applyGoalMark();
      if (isCompletingMasechet) {
        void maybeRequestStoreReview('siyum');
      } else {
        const state = useAppStore.getState();
        maybeRequestStoreReviewForProgress(
          streak + 1,
          state.progressCache?.totalShasProgress.learnedCount ?? 0,
        );
      }
      return;
    }
    setShowUnmarkConfirm(true);
  }, [plan, remainingUnits, streak, applyGoalMark]);

  const handleConfirmUnmark = useCallback(() => {
    applyGoalUnmark();
    setShowUnmarkConfirm(false);
  }, [applyGoalUnmark]);

  const handleCancelUnmark = useCallback(() => {
    setShowUnmarkConfirm(false);
  }, []);

  const {
    personalPickerIntent,
    setDetailMasechetEn,
    detailMasechetEn,
    openPersonalDetail,
  } = modals;

  const handleSelectMasechet = useCallback(
    (masechetEn: string | null) => {
      const state = useAppStore.getState();
      if (!masechetEn) {
        state.clearActivePersonalMasechet();
        return;
      }
      if (
        personalPickerIntent === 'queueNext' &&
        (plan?.kind === 'learn' || plan?.kind === 'siyum')
      ) {
        state.setQueuedNextPersonalMasechet(masechetEn);
        return;
      }
      state.setQueuedNextPersonalMasechet(null);
      state.promotePersonalMasechet(masechetEn);
      setDetailMasechetEn(masechetEn);
    },
    [personalPickerIntent, setDetailMasechetEn, plan?.kind],
  );

  const handleToggleHomeActive = useCallback(() => {
    const current = detailMasechetEn || activeMasechetEn;
    if (!current) return;
    const state = useAppStore.getState();
    if (pinnedMasechtot.includes(current)) {
      state.unpinPersonalMasechet(current);
    } else {
      state.pinPersonalMasechet(current);
    }
  }, [detailMasechetEn, activeMasechetEn, pinnedMasechtot]);

  const handleOpenMasechetDetail = useCallback(
    (masechetEn: string) => {
      openPersonalDetail(masechetEn);
    },
    [openPersonalDetail],
  );

  const handleOpenActiveMasechet = useCallback(() => {
    if (masechet) openPersonalDetail(masechet);
  }, [masechet, openPersonalDetail]);

  const handlePressPace = useCallback(() => {
    navigation.navigate('Settings');
  }, [navigation]);

  const handlePressShas = useCallback(() => {
    navigation.navigate('History');
  }, [navigation]);

  const handleSelectDay = useCallback(() => {
    void triggerSelection();
    navigation.navigate('Calendar');
  }, [navigation]);

  const otherPinnedMasechtot = useMemo(
    () => pinnedMasechtot.slice(1),
    [pinnedMasechtot],
  );

  const shasProgress = useMemo(
    () => ({
      learnedCount: shasLearnedCount,
      totalPages: shasTotalPages,
      percentage: shasPercentage,
    }),
    [shasLearnedCount, shasTotalPages, shasPercentage],
  );

  return {
    modals,
    isAppReady,
    plan,
    studyDate,
    dateStr,
    stats,
    streak,
    last7Days,
    hebrewDateStr,
    gregorianDateStr,
    eventName,
    showSecularDate,
    paceLabel,
    pinnedMasechtot,
    otherPinnedMasechtot,
    activeMasechetEn,
    records,
    shasProgress,
    showNextMasechetBanner,
    bannerMasechetHe,
    bannerRemainingLabel,
    queuedNextMasechetEn,
    queuedNextMasechetHe,
    goalStopPoint,
    isBannerMasechetFinished: remainingUnits === 0,
    handleOpenGoalReader,
    handleOpenOffDayReader,
    handleOpenPersonalReader,
    handleToggleGoal,
    showUnmarkConfirm,
    handleConfirmUnmark,
    handleCancelUnmark,
    handleSelectMasechet,
    handleToggleHomeActive,
    handleOpenMasechetDetail,
    handleOpenActiveMasechet,
    handlePressPace,
    handlePressShas,
    handleSelectDay,
    showConfetti,
    setShowConfetti,
    handleConfettiEnd,
  };
}
