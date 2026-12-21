import { useCallback, useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../store/useAppStore';
import {
  maybeRequestStoreReview,
  maybeRequestStoreReviewForProgress,
} from '../services/storeReview';
import { getPartialAmud, getStopPoint, getStudyStatus } from '../utils/dafStatus';
import { getDafDateStr } from '../utils/shas';
import { CYCLE_14_NUMBER } from '../utils/dafYomiCycle';
import { isTamidStartDaf } from '../utils/mishnahOnlySefaria';
import { getMasechetProgressFromCache } from '../utils/progressCache';
import { isPersonalTrackEnabled, type StudyTrackMode } from '../utils/personalTrack';
import { isPersonalOnlyMode } from '../utils/studyFocusMode';
import { SHAS_MASECHTOT, numberToGematria } from '../data/shas';
import { triggerImpact } from '../utils/haptics';

export type TrackPickerMode = 'full' | 'halfA';

interface UseTzuratLearnedMarkParams {
  masechetEn: string;
  masechetHe?: string;
  dafNum: number;
}

export function useTzuratLearnedMark({
  masechetEn,
  masechetHe,
  dafNum,
}: UseTzuratLearnedMarkParams) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSiyumModal, setShowSiyumModal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showTrackPicker, setShowTrackPicker] = useState(false);
  const [trackPickerMode, setTrackPickerMode] = useState<TrackPickerMode>('full');
  const [showHalfMenuInPicker, setShowHalfMenuInPicker] = useState(false);
  const [showStopPointModal, setShowStopPointModal] = useState(false);
  const [storedPendingTrack, setPendingTrack] = useState<StudyTrackMode>('dafYomi');

  useEffect(() => {
    setShowConfirm(false);
    setShowSiyumModal(false);
    setShowConfetti(false);
    setShowTrackPicker(false);
    setTrackPickerMode('full');
    setShowHalfMenuInPicker(false);
    setShowStopPointModal(false);
    setPendingTrack('dafYomi');
  }, [masechetEn, dafNum]);

  const {
    settings,
    progressCache,
    toggleAnyDafLearned,
    setDafStudyStatus,
    setDafStopPoint,
    markPartialAmud,
    markPersonalDafLearned,
    markPersonalPartialAmud,
    setPersonalDafStudyStatus,
    setPersonalDafStopPoint,
  } = useAppStore(
    useShallow((s) => ({
      settings: s.settings,
      progressCache: s.progressCache,
      toggleAnyDafLearned: s.toggleAnyDafLearned,
      setDafStudyStatus: s.setDafStudyStatus,
      setDafStopPoint: s.setDafStopPoint,
      markPartialAmud: s.markPartialAmud,
      markPersonalDafLearned: s.markPersonalDafLearned,
      markPersonalPartialAmud: s.markPersonalPartialAmud,
      setPersonalDafStudyStatus: s.setPersonalDafStudyStatus,
      setPersonalDafStopPoint: s.setPersonalDafStopPoint,
    })),
  );

  const personalEnabled = isPersonalTrackEnabled(settings);
  const personalOnly = isPersonalOnlyMode(settings);
  const usesTrackPicker = personalEnabled && !personalOnly;
  const pendingTrack: StudyTrackMode = personalOnly ? 'personal' : storedPendingTrack;

  const masechetTotalPages = useMemo(
    () => SHAS_MASECHTOT.find((m) => m.he === masechetHe)?.pages ?? 0,
    [masechetHe],
  );

  const dafYomiMasechetHe = isTamidStartDaf(masechetEn, dafNum) ? 'קינים' : masechetHe;

  const activeCycleNumber = progressCache?.cycleNumber ?? CYCLE_14_NUMBER;

  const dateStr = useMemo(
    () => (dafYomiMasechetHe ? getDafDateStr(dafYomiMasechetHe, dafNum, activeCycleNumber) : null),
    [dafYomiMasechetHe, dafNum, activeCycleNumber],
  );

  const dafHeStr = useMemo(
    () => `דף ${numberToGematria(dafNum)}`,
    [dafNum],
  );

  const personalLearnedCount = useAppStore((s) => {
    let count = 0;
    for (let i = 0; i < s.personalTrackRecords.length; i += 1) {
      const record = s.personalTrackRecords[i];
      if (record.masechet === masechetEn && record.status === 'learned') {
        count += 1;
      }
    }
    return count;
  });

  const personalRecord = useAppStore((s) => {
    for (let i = 0; i < s.personalTrackRecords.length; i += 1) {
      const record = s.personalTrackRecords[i];
      if (record.masechet === masechetEn && record.daf_num === dafNum) {
        return record;
      }
    }
    return undefined;
  });

  const dailyRecord = useAppStore((s) => (dateStr ? s.recordByDate.get(dateStr) : undefined));

  const dafYomiStatus = useMemo(
    () => (dateStr ? getStudyStatus(dailyRecord) : 'none' as const),
    [dateStr, dailyRecord],
  );

  const personalStatus = useMemo(
    () => getStudyStatus(personalRecord),
    [personalRecord],
  );

  const dafYomiPartialAmud = useMemo(
    () => (dateStr ? getPartialAmud(dailyRecord) : null),
    [dateStr, dailyRecord],
  );

  const personalPartialAmud = useMemo(
    () => getPartialAmud(personalRecord),
    [personalRecord],
  );

  const dafYomiStopPoint = useMemo(
    () => (dateStr ? getStopPoint(dailyRecord) : null),
    [dateStr, dailyRecord],
  );

  const personalStopPoint = useMemo(
    () => getStopPoint(personalRecord),
    [personalRecord],
  );

  const currentStopPoint = useMemo(() => {
    if (pendingTrack === 'personal') return personalStopPoint;
    return dafYomiStopPoint ?? personalStopPoint;
  }, [pendingTrack, dafYomiStopPoint, personalStopPoint]);

  const canMarkDafYomi = !personalOnly && dateStr != null && dafYomiMasechetHe != null;
  const canMarkPersonal = personalEnabled && Boolean(masechetEn);
  const canMarkLearned = canMarkDafYomi || canMarkPersonal;

  const studyStatus = useMemo(() => {
    if (personalOnly) return personalStatus;
    if (!personalEnabled) return dafYomiStatus;
    if (dafYomiStatus === 'learned' && personalStatus === 'learned') return 'learned' as const;
    return 'none' as const;
  }, [personalOnly, personalEnabled, dafYomiStatus, personalStatus]);

  const menuPartialAmud =
    pendingTrack === 'personal' ? personalPartialAmud : dafYomiPartialAmud;
  const menuStudyStatus = pendingTrack === 'personal' ? personalStatus : dafYomiStatus;

  const celebrateIfNeeded = useCallback(
    (isCompleting: boolean) => {
      if (isCompleting) {
        setShowSiyumModal(true);
      } else if (settings?.show_confetti === 1) {
        setShowConfetti(true);
      }
    },
    [settings],
  );

  const isCompletingMasechet = useCallback(
    (mode: StudyTrackMode) => {
      if (masechetTotalPages <= 0) return false;
      if (mode === 'personal') {
        return personalLearnedCount + 1 === masechetTotalPages;
      }
      if (isTamidStartDaf(masechetEn, dafNum)) {
        const kinnimPages = SHAS_MASECHTOT.find((m) => m.en === 'Kinnim')?.pages ?? 0;
        if (kinnimPages <= 0) return false;
        const learnedBefore = progressCache
          ? getMasechetProgressFromCache(progressCache, 'קינים').learned
          : 0;
        return learnedBefore + 1 === kinnimPages;
      }
      if (!masechetHe) return false;
      const learnedBefore = progressCache
        ? getMasechetProgressFromCache(progressCache, masechetHe).learned
        : 0;
      return learnedBefore + 1 === masechetTotalPages;
    },
    [masechetTotalPages, personalLearnedCount, masechetEn, masechetHe, progressCache, dafNum],
  );

  const markFullOnTrack = useCallback(
    (mode: StudyTrackMode) => {
      void triggerImpact('medium');
      const isCompleting = isCompletingMasechet(mode);

      if (mode === 'personal') {
        celebrateIfNeeded(isCompleting);
        markPersonalDafLearned(masechetEn, dafNum);
        if (!isCompleting) {
          const state = useAppStore.getState();
          maybeRequestStoreReviewForProgress(
            state.streak,
            state.progressCache?.totalShasProgress.learnedCount ?? 0,
          );
        }
        return;
      }

      if (!dateStr || !dafYomiMasechetHe) return;
      celebrateIfNeeded(isCompleting);
      setDafStudyStatus(dateStr, dafYomiMasechetHe, dafHeStr, 'learned');
      if (!isCompleting) {
        const state = useAppStore.getState();
        maybeRequestStoreReviewForProgress(
          state.streak,
          state.progressCache?.totalShasProgress.learnedCount ?? 0,
        );
      }
    },
    [
      isCompletingMasechet,
      celebrateIfNeeded,
      masechetEn,
      dafNum,
      dateStr,
      dafYomiMasechetHe,
      dafHeStr,
      markPersonalDafLearned,
      setDafStudyStatus,
    ],
  );

  const markHalfOnTrack = useCallback(
    (mode: StudyTrackMode, amud: 'a' | 'b') => {
      void triggerImpact('light');
      if (mode === 'personal') {
        markPersonalPartialAmud(masechetEn, dafNum, amud);
        return;
      }
      if (dateStr && dafYomiMasechetHe) {
        markPartialAmud(dateStr, dafYomiMasechetHe, dafHeStr, amud);
      }
    },
    [
      masechetEn,
      dafNum,
      dateStr,
      dafYomiMasechetHe,
      dafHeStr,
      markPersonalPartialAmud,
      markPartialAmud,
    ],
  );

  const openTrackPicker = useCallback((mode: TrackPickerMode = 'full') => {
    setTrackPickerMode(mode);
    setShowHalfMenuInPicker(false);
    setShowTrackPicker(true);
  }, []);

  const handleToggleLearned = useCallback(() => {
    if (!canMarkLearned) return;

    if (personalOnly) {
      if (personalStatus === 'learned') {
        setShowConfirm(true);
        return;
      }
      markFullOnTrack('personal');
      return;
    }

    if (personalEnabled) {
      openTrackPicker('full');
      return;
    }

    if (dafYomiStatus === 'learned') {
      setPendingTrack('dafYomi');
      setShowConfirm(true);
      return;
    }

    if (dafYomiStatus === 'partial') {
      markFullOnTrack('dafYomi');
      return;
    }

    void triggerImpact('medium');
    const isCompleting = isCompletingMasechet('dafYomi');
    celebrateIfNeeded(isCompleting);
    if (dateStr && dafYomiMasechetHe) {
      toggleAnyDafLearned(dateStr, dafYomiMasechetHe, dafHeStr);
      if (!isCompleting) {
        const state = useAppStore.getState();
        maybeRequestStoreReviewForProgress(
          state.streak,
          state.progressCache?.totalShasProgress.learnedCount ?? 0,
        );
      }
    }
  }, [
    canMarkLearned,
    personalOnly,
    personalStatus,
    personalEnabled,
    openTrackPicker,
    dafYomiStatus,
    markFullOnTrack,
    isCompletingMasechet,
    celebrateIfNeeded,
    dateStr,
    dafYomiMasechetHe,
    dafHeStr,
    toggleAnyDafLearned,
  ]);

  const handleSelectTrack = useCallback(
    (mode: StudyTrackMode) => {
      const pickerMode = trackPickerMode;
      setShowTrackPicker(false);
      setTrackPickerMode('full');
      const status = mode === 'personal' ? personalStatus : dafYomiStatus;
      if (status === 'learned') {
        setPendingTrack(mode);
        setShowConfirm(true);
        return;
      }
      if (pickerMode === 'halfA') {
        markHalfOnTrack(mode, 'a');
        return;
      }
      markFullOnTrack(mode);
    },
    [trackPickerMode, personalStatus, dafYomiStatus, markHalfOnTrack, markFullOnTrack],
  );

  const handleOpenHalfMenuForTrack = useCallback((mode: StudyTrackMode) => {
    setPendingTrack(mode);
    setShowHalfMenuInPicker(true);
  }, []);

  const closeTrackPicker = useCallback(() => {
    setShowTrackPicker(false);
    setTrackPickerMode('full');
    setShowHalfMenuInPicker(false);
  }, []);

  const handleSelectFull = useCallback(() => {
    markFullOnTrack(pendingTrack);
  }, [markFullOnTrack, pendingTrack]);

  const handleSelectHalfA = useCallback(() => {
    markHalfOnTrack(pendingTrack, 'a');
  }, [markHalfOnTrack, pendingTrack]);

  const handleSelectHalfB = useCallback(() => {
    markHalfOnTrack(pendingTrack, 'b');
  }, [markHalfOnTrack, pendingTrack]);

  const handleSaveStopPoint = useCallback((note: string | null) => {
    void triggerImpact('light');
    if (pendingTrack === 'personal' || (!dateStr && personalEnabled)) {
      setPersonalDafStopPoint(masechetEn, dafNum, note);
      return;
    }
    if (dateStr && dafYomiMasechetHe) {
      setDafStopPoint(dateStr, dafYomiMasechetHe, dafHeStr, note);
      return;
    }
    if (personalEnabled) {
      setPersonalDafStopPoint(masechetEn, dafNum, note);
    }
  }, [
    pendingTrack,
    dateStr,
    personalEnabled,
    masechetEn,
    dafNum,
    dafYomiMasechetHe,
    dafHeStr,
    setPersonalDafStopPoint,
    setDafStopPoint,
  ]);

  const handleConfirmUnmark = useCallback(() => {
    setShowConfirm(false);
    void triggerImpact('light');
    if (pendingTrack === 'personal') {
      setPersonalDafStudyStatus(masechetEn, dafNum, 'none');
      return;
    }
    if (dateStr && dafYomiMasechetHe) {
      toggleAnyDafLearned(dateStr, dafYomiMasechetHe, dafHeStr);
    }
  }, [
    pendingTrack,
    masechetEn,
    dafNum,
    dateStr,
    dafYomiMasechetHe,
    dafHeStr,
    setPersonalDafStudyStatus,
    toggleAnyDafLearned,
  ]);

  const requestUnmarkPending = useCallback(() => {
    setShowConfirm(true);
  }, []);

  const closeSiyum = useCallback(() => {
    setShowSiyumModal(false);
    void maybeRequestStoreReview('siyum');
  }, []);

  return {
    personalEnabled,
    usesTrackPicker,
    studyStatus,
    dafYomiStatus,
    personalStatus,
    dafYomiPartialAmud,
    personalPartialAmud,
    currentStopPoint,
    dafYomiStopPoint,
    personalStopPoint,
    menuPartialAmud,
    menuStudyStatus,
    canMarkLearned,
    canMarkDafYomi,
    masechetTotalPages,
    handleToggleLearned,
    handleSelectTrack,
    handleOpenHalfMenuForTrack,
    closeTrackPicker,
    showHalfMenuInPicker,
    handleSelectFull,
    handleSelectHalfA,
    handleSelectHalfB,
    handleSaveStopPoint,
    handleConfirmUnmark,
    requestUnmarkPending,
    showTrackPicker,
    trackPickerMode,
    openTrackPicker,
    setShowTrackPicker,
    showStopPointModal,
    setShowStopPointModal,
    showConfirm,
    setShowConfirm,
    showSiyumModal,
    closeSiyum,
    showConfetti,
    setShowConfetti,
  };
}
