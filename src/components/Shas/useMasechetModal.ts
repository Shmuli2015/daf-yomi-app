import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../../store/useAppStore';
import {
  maybeRequestStoreReview,
  maybeRequestStoreReviewForProgress,
} from '../../services/storeReview';
import { SHAS_MASECHTOT, numberToGematria } from '../../data/shas';
import { getDafDateStr, getMasechetDafim } from '../../utils/shas';
import { CYCLE_14_NUMBER } from '../../utils/dafYomiCycle';
import { getStudyStatus, getPartialAmud, getStopPoint, type AmudSide } from '../../utils/dafStatus';
import {
  buildMasechetMarkAllUpdates,
  buildMasechetRecordByDate,
  buildMasechetUnmarkAllUpdates,
} from '../../utils/masechetBulkMark';
import { isPersonalTrackEnabled } from '../../utils/personalTrack';
import { isPersonalOnlyMode } from '../../utils/studyFocusMode';
import { useSheetDismissGesture } from '../../hooks/useSheetDismissGesture';
import { triggerImpact } from '../../utils/haptics';
import type { PersonalTrackRecord } from '../../db/database';
import type { MasechetStudyMode } from './MasechetModalModeToggle';

interface UseMasechetModalProps {
  masechet: typeof SHAS_MASECHTOT[0];
  onClose: () => void;
  windowWidth: number;
}

export function useMasechetModal({
  masechet,
  onClose,
  windowWidth,
}: UseMasechetModalProps) {
  const [mode, setMode] = useState<MasechetStudyMode>('dafYomi');
  const [selectedDafForMenu, setSelectedDafForMenu] = useState<number | null>(null);
  const [showSiyum, setShowSiyum] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [pendingAction, setPendingAction] = useState<'markAll' | 'unmarkAll' | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const toggleAnyDafLearned = useAppStore((s) => s.toggleAnyDafLearned);
  const setDafStudyStatus = useAppStore((s) => s.setDafStudyStatus);
  const setDafStopPoint = useAppStore((s) => s.setDafStopPoint);
  const markPartialAmud = useAppStore((s) => s.markPartialAmud);
  const batchMarkDafim = useAppStore((s) => s.batchMarkDafim);
  const batchUnmarkDafim = useAppStore((s) => s.batchUnmarkDafim);
  const batchMarkPersonalDafim = useAppStore((s) => s.batchMarkPersonalDafim);
  const batchUnmarkPersonalDafim = useAppStore((s) => s.batchUnmarkPersonalDafim);
  const togglePersonalDafLearned = useAppStore((s) => s.togglePersonalDafLearned);
  const markPersonalDafLearned = useAppStore((s) => s.markPersonalDafLearned);
  const markPersonalPartialAmud = useAppStore((s) => s.markPersonalPartialAmud);
  const setPersonalDafStudyStatus = useAppStore((s) => s.setPersonalDafStudyStatus);
  const setPersonalDafStopPoint = useAppStore((s) => s.setPersonalDafStopPoint);
  const pinPersonalMasechet = useAppStore((s) => s.pinPersonalMasechet);
  const unpinPersonalMasechet = useAppStore((s) => s.unpinPersonalMasechet);
  const promotePersonalMasechet = useAppStore((s) => s.promotePersonalMasechet);

  const {
    storeRecordByDate,
    personalTrackRecords,
    pinnedPersonalMasechtot,
    settings,
  } = useAppStore(
    useShallow((s) => ({
      storeRecordByDate: s.recordByDate,
      personalTrackRecords: s.personalTrackRecords,
      pinnedPersonalMasechtot: s.pinnedPersonalMasechtot,
      settings: s.settings,
    })),
  );
  const masechetProgress = useAppStore(
    (s) => s.progressCache?.masechetProgress.get(masechet.he) ?? null,
  );
  const activeCycleNumber = useAppStore(
    (s) => s.progressCache?.cycleNumber ?? CYCLE_14_NUMBER,
  );

  const dafimArray = useMemo(() => getMasechetDafim(masechet.he), [masechet.he]);

  const numColumns = useMemo(() => {
    const availableWidth = windowWidth - 40;
    return Math.max(4, Math.floor((availableWidth + 8) / (48 + 8)));
  }, [windowWidth]);

  const recordByDate = useMemo(
    () => buildMasechetRecordByDate(storeRecordByDate, masechet.he, dafimArray, activeCycleNumber),
    [storeRecordByDate, masechet.he, dafimArray, activeCycleNumber],
  );

  const masechetPersonalRecords = useMemo(() => {
    return personalTrackRecords.filter((r) => r.masechet === masechet.en);
  }, [masechet.en, personalTrackRecords]);

  const personalLearnedSet = useMemo(() => {
    return new Set(
      masechetPersonalRecords.filter((r) => r.status === 'learned').map((r) => r.daf_num)
    );
  }, [masechetPersonalRecords]);

  const personalActiveSet = useMemo(() => {
    return new Set(
      masechetPersonalRecords
        .filter((r) => r.status === 'learned' || r.status === 'partial')
        .map((r) => r.daf_num)
    );
  }, [masechetPersonalRecords]);

  const personalPartialMap = useMemo(() => {
    const map = new Map<number, PersonalTrackRecord>();
    for (const r of masechetPersonalRecords) {
      if (r.status === 'partial') {
        map.set(r.daf_num, r);
      }
    }
    return map;
  }, [masechetPersonalRecords]);

  const masechetStats = useMemo(() => {
    if (!masechetProgress) {
      return { learned: 0, total: masechet.pages, dafYomiLearned: 0, personalLearned: 0 };
    }
    return masechetProgress;
  }, [masechetProgress, masechet.pages]);

  const pct = masechetStats.total > 0
    ? Math.round((masechetStats.learned / masechetStats.total) * 100)
    : 0;

  const isPersonalOnly = isPersonalOnlyMode(settings);
  const isHomeActive = isPersonalOnly
    ? pinnedPersonalMasechtot[0] === masechet.en
    : pinnedPersonalMasechtot.includes(masechet.en);
  const handleToggleHomeActive = useCallback(() => {
    if (isHomeActive) {
      unpinPersonalMasechet(masechet.en);
    } else if (isPersonalOnly) {
      promotePersonalMasechet(masechet.en);
    } else {
      pinPersonalMasechet(masechet.en);
    }
  }, [
    isHomeActive,
    isPersonalOnly,
    masechet.en,
    unpinPersonalMasechet,
    promotePersonalMasechet,
    pinPersonalMasechet,
  ]);

  const handleRequestClose = useCallback(() => {
    if (pendingAction !== null) {
      setPendingAction(null);
      return;
    }
    onClose();
  }, [pendingAction, onClose]);

  const { panHandlers, sheetAnimatedStyle, overlayAnimatedStyle, animationType, dismiss } =
    useSheetDismissGesture({
      visible: true,
      onClose: handleRequestClose,
    });

  const isPersonalEnabled = isPersonalTrackEnabled(settings);
  const effectiveMode = isPersonalOnly ? 'personal' : isPersonalEnabled ? mode : 'dafYomi';
  const showModeToggle = isPersonalEnabled && !isPersonalOnly;

  const confettiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bulkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (confettiTimerRef.current) {
        clearTimeout(confettiTimerRef.current);
        confettiTimerRef.current = null;
      }
      if (bulkTimerRef.current) {
        clearTimeout(bulkTimerRef.current);
        bulkTimerRef.current = null;
      }
    };
  }, []);

  const scheduleConfetti = useCallback(() => {
    if (confettiTimerRef.current) {
      clearTimeout(confettiTimerRef.current);
    }
    confettiTimerRef.current = setTimeout(() => {
      confettiTimerRef.current = null;
      setShowConfetti(true);
    }, 200);
  }, []);

  const handleToggleDaf = useCallback((dafNum: number) => {
    if (effectiveMode === 'personal') {
      void triggerImpact('light');
      const isAlreadyLearned = personalLearnedSet.has(dafNum);
      const isCompleting = !isAlreadyLearned && personalLearnedSet.size + 1 === dafimArray.length;
      if (isCompleting) {
        setShowSiyum(true);
      }
      togglePersonalDafLearned(masechet.en, dafNum);
      if (!isAlreadyLearned && !isCompleting) {
        const state = useAppStore.getState();
        maybeRequestStoreReviewForProgress(
          state.streak,
          state.progressCache?.totalShasProgress.learnedCount ?? 0,
        );
      }
      return;
    }

    const dateStr = getDafDateStr(masechet.he, dafNum, activeCycleNumber);
    if (!dateStr) return;

    void triggerImpact('light');
    const currentStatus = getStudyStatus(recordByDate.get(dateStr));
    let learnedBefore = 0;
    for (const num of dafimArray) {
      const numDateStr = getDafDateStr(masechet.he, num, activeCycleNumber);
      if (numDateStr && getStudyStatus(recordByDate.get(numDateStr)) === 'learned') {
        learnedBefore += 1;
      }
    }
    const dafHeStr = `דף ${numberToGematria(dafNum)}`;

    if (currentStatus === 'partial') {
      setDafStudyStatus(dateStr, masechet.he, dafHeStr, 'learned');
    } else {
      toggleAnyDafLearned(dateStr, masechet.he, dafHeStr);
    }

    if (currentStatus !== 'learned') {
      if (learnedBefore + 1 === dafimArray.length) {
        setShowSiyum(true);
      } else {
        const state = useAppStore.getState();
        maybeRequestStoreReviewForProgress(
          state.streak,
          state.progressCache?.totalShasProgress.learnedCount ?? 0,
        );
        if (settings?.show_confetti) {
          scheduleConfetti();
        }
      }
    }
  }, [effectiveMode, masechet.en, masechet.he, activeCycleNumber, togglePersonalDafLearned, personalLearnedSet, recordByDate, dafimArray, toggleAnyDafLearned, setDafStudyStatus, settings, scheduleConfetti]);

  const handleToggleDafRef = useRef(handleToggleDaf);
  handleToggleDafRef.current = handleToggleDaf;

  const closeSiyum = useCallback(() => {
    setShowSiyum(false);
    void maybeRequestStoreReview('siyum');
  }, []);

  const handleToggleDafStable = useCallback((dafNum: number) => {
    handleToggleDafRef.current(dafNum);
  }, []);

  const handleLongPressDaf = useCallback((dafNum: number) => {
    setSelectedDafForMenu(dafNum);
  }, []);

  const handleLongPressDafRef = useRef(handleLongPressDaf);
  handleLongPressDafRef.current = handleLongPressDaf;

  const handleLongPressDafStable = useCallback((dafNum: number) => {
    handleLongPressDafRef.current(dafNum);
  }, []);

  const handleMarkAll = useCallback(() => {
    if (effectiveMode === 'personal') {
      const toMark = dafimArray.filter((dafNum) => !personalLearnedSet.has(dafNum));
      if (toMark.length > 0) {
        batchMarkPersonalDafim(masechet.en, toMark);
        if (settings?.show_confetti) scheduleConfetti();
      }
      return;
    }

    const updates = buildMasechetMarkAllUpdates(masechet.he, dafimArray, recordByDate, activeCycleNumber);

    if (updates.length > 0) {
      batchMarkDafim(updates);
      if (settings?.show_confetti) scheduleConfetti();
    }
  }, [effectiveMode, masechet.en, masechet.he, activeCycleNumber, dafimArray, personalLearnedSet, batchMarkPersonalDafim, recordByDate, batchMarkDafim, settings, scheduleConfetti]);

  const handleUnmarkAll = useCallback(() => {
    if (effectiveMode === 'personal') {
      const toUnmark = dafimArray.filter((dafNum) => personalActiveSet.has(dafNum));
      if (toUnmark.length > 0) {
        batchUnmarkPersonalDafim(masechet.en, toUnmark);
      }
      return;
    }

    const updates = buildMasechetUnmarkAllUpdates(masechet.he, dafimArray, recordByDate, activeCycleNumber);

    if (updates.length > 0) {
      batchUnmarkDafim(updates);
    }
  }, [effectiveMode, masechet.en, masechet.he, activeCycleNumber, dafimArray, personalActiveSet, batchUnmarkPersonalDafim, recordByDate, batchUnmarkDafim]);

  const handleMarkAllPress = useCallback(() => setPendingAction('markAll'), []);
  const handleUnmarkAllPress = useCallback(() => setPendingAction('unmarkAll'), []);

  const handleConfirm = useCallback(() => {
    const action = pendingAction;
    setIsLoading(true);
    setPendingAction(null);

    if (bulkTimerRef.current) {
      clearTimeout(bulkTimerRef.current);
    }
    bulkTimerRef.current = setTimeout(() => {
      bulkTimerRef.current = null;
      try {
        if (action === 'markAll') {
          handleMarkAll();
        } else if (action === 'unmarkAll') {
          handleUnmarkAll();
        }
      } finally {
        setIsLoading(false);
      }
    }, 0);
  }, [pendingAction, handleMarkAll, handleUnmarkAll]);

  const handleCancel = useCallback(() => setPendingAction(null), []);

  const keyExtractor = useCallback((item: number) => String(item), []);

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: 56,
      offset: 56 * Math.floor(index / numColumns),
      index,
    }),
    [numColumns],
  );

  const getCellProps = useCallback(
    (dafNum: number) => {
      const dateStr = getDafDateStr(masechet.he, dafNum, activeCycleNumber);
      const rec = dateStr ? recordByDate.get(dateStr) : undefined;
      const studyStatus = rec ? getStudyStatus(rec) : 'none';
      const partialAmud = rec ? getPartialAmud(rec) : null;
      const isPersonal = isPersonalEnabled && personalLearnedSet.has(dafNum);
      const personalRec = isPersonalEnabled ? personalPartialMap.get(dafNum) : undefined;
      const isPersonalPartial = personalRec != null;
      const personalPartialAmud = personalRec?.amud || null;
      return {
        dafNum,
        isLearned: studyStatus === 'learned',
        isPartial: studyStatus === 'partial',
        partialAmud,
        isPersonalLearned: isPersonal,
        isPersonalPartial,
        personalPartialAmud,
        mode: effectiveMode,
      };
    },
    [
      masechet.he,
      activeCycleNumber,
      recordByDate,
      isPersonalEnabled,
      personalLearnedSet,
      personalPartialMap,
      effectiveMode,
    ],
  );

  const handleMenuSelectFull = useCallback(() => {
    if (selectedDafForMenu === null) return;
    const dafNum = selectedDafForMenu;
    setSelectedDafForMenu(null);
    if (effectiveMode === 'personal') {
      markPersonalDafLearned(masechet.en, dafNum);
    } else {
      const dateStr = getDafDateStr(masechet.he, dafNum, activeCycleNumber);
      if (dateStr) {
        const dafHeStr = `דף ${numberToGematria(dafNum)}`;
        setDafStudyStatus(dateStr, masechet.he, dafHeStr, 'learned');
      }
    }
  }, [selectedDafForMenu, effectiveMode, markPersonalDafLearned, masechet.en, masechet.he, activeCycleNumber, setDafStudyStatus]);

  const handleMenuSelectHalfA = useCallback(() => {
    if (selectedDafForMenu === null) return;
    const dafNum = selectedDafForMenu;
    setSelectedDafForMenu(null);
    if (effectiveMode === 'personal') {
      markPersonalPartialAmud(masechet.en, dafNum, 'a');
    } else {
      const dateStr = getDafDateStr(masechet.he, dafNum, activeCycleNumber);
      if (dateStr) {
        const dafHeStr = `דף ${numberToGematria(dafNum)}`;
        markPartialAmud(dateStr, masechet.he, dafHeStr, 'a');
      }
    }
  }, [selectedDafForMenu, effectiveMode, markPersonalPartialAmud, masechet.en, masechet.he, activeCycleNumber, markPartialAmud]);

  const handleMenuSelectHalfB = useCallback(() => {
    if (selectedDafForMenu === null) return;
    const dafNum = selectedDafForMenu;
    setSelectedDafForMenu(null);
    if (effectiveMode === 'personal') {
      markPersonalPartialAmud(masechet.en, dafNum, 'b');
    } else {
      const dateStr = getDafDateStr(masechet.he, dafNum, activeCycleNumber);
      if (dateStr) {
        const dafHeStr = `דף ${numberToGematria(dafNum)}`;
        markPartialAmud(dateStr, masechet.he, dafHeStr, 'b');
      }
    }
  }, [selectedDafForMenu, effectiveMode, markPersonalPartialAmud, masechet.en, masechet.he, activeCycleNumber, markPartialAmud]);

  const handleMenuUnmark = useCallback(() => {
    if (selectedDafForMenu === null) return;
    const dafNum = selectedDafForMenu;
    setSelectedDafForMenu(null);
    if (effectiveMode === 'personal') {
      setPersonalDafStudyStatus(masechet.en, dafNum, 'none');
    } else {
      const dateStr = getDafDateStr(masechet.he, dafNum, activeCycleNumber);
      if (dateStr) {
        const dafHeStr = `דף ${numberToGematria(dafNum)}`;
        setDafStudyStatus(dateStr, masechet.he, dafHeStr, 'missed');
      }
    }
  }, [selectedDafForMenu, effectiveMode, setPersonalDafStudyStatus, masechet.en, masechet.he, activeCycleNumber, setDafStudyStatus]);

  const handleMenuCancel = useCallback(() => {
    setSelectedDafForMenu(null);
  }, []);

  const handleMenuSaveStopPoint = useCallback((note: string | null) => {
    if (selectedDafForMenu === null) return;
    if (effectiveMode === 'personal') {
      setPersonalDafStopPoint(masechet.en, selectedDafForMenu, note);
    } else {
      const dStr = getDafDateStr(masechet.he, selectedDafForMenu, activeCycleNumber);
      if (dStr) {
        setDafStopPoint(dStr, masechet.he, `דף ${numberToGematria(selectedDafForMenu)}`, note);
      }
    }
    setSelectedDafForMenu(null);
  }, [selectedDafForMenu, effectiveMode, setPersonalDafStopPoint, setDafStopPoint, masechet.en, masechet.he, activeCycleNumber]);

  const menuPartialAmud: AmudSide | null = useMemo(() => {
    if (selectedDafForMenu === null) return null;
    if (effectiveMode === 'personal') {
      return personalPartialMap.get(selectedDafForMenu)?.amud || null;
    }
    const dStr = getDafDateStr(masechet.he, selectedDafForMenu, activeCycleNumber);
    return dStr ? getPartialAmud(recordByDate.get(dStr)) : null;
  }, [selectedDafForMenu, effectiveMode, personalPartialMap, masechet.he, activeCycleNumber, recordByDate]);

  const menuStopPoint: string | null = useMemo(() => {
    if (selectedDafForMenu === null) return null;
    if (effectiveMode === 'personal') {
      return personalPartialMap.get(selectedDafForMenu)?.stop_point || null;
    }
    const dStr = getDafDateStr(masechet.he, selectedDafForMenu, activeCycleNumber);
    return dStr ? getStopPoint(recordByDate.get(dStr)) : null;
  }, [selectedDafForMenu, effectiveMode, personalPartialMap, masechet.he, activeCycleNumber, recordByDate]);

  const menuShowUnmark: boolean = useMemo(() => {
    if (selectedDafForMenu === null) return false;
    if (effectiveMode === 'personal') {
      return personalLearnedSet.has(selectedDafForMenu) || personalPartialMap.has(selectedDafForMenu);
    }
    const dStr = getDafDateStr(masechet.he, selectedDafForMenu, activeCycleNumber);
    const st = dStr ? getStudyStatus(recordByDate.get(dStr)) : 'none';
    return st === 'learned' || st === 'partial';
  }, [selectedDafForMenu, effectiveMode, personalLearnedSet, personalPartialMap, masechet.he, activeCycleNumber, recordByDate]);

  return {
    mode,
    setMode,
    effectiveMode,
    isPersonalEnabled,
    showModeToggle,
    isHomeActive,
    handleToggleHomeActive,
    handleRequestClose,
    dafimArray,
    numColumns,
    masechetStats,
    pct,
    pendingAction,
    isLoading,
    handleMarkAllPress,
    handleUnmarkAllPress,
    handleConfirm,
    handleCancel,
    showConfetti,
    setShowConfetti,
    showSiyum,
    closeSiyum,
    selectedDafForMenu,
    handleToggleDafStable,
    handleLongPressDafStable,
    panHandlers,
    dismiss,
    sheetAnimatedStyle,
    overlayAnimatedStyle,
    animationType,
    keyExtractor,
    getItemLayout,
    getCellProps,
    handleMenuSelectFull,
    handleMenuSelectHalfA,
    handleMenuSelectHalfB,
    handleMenuSaveStopPoint,
    handleMenuUnmark,
    handleMenuCancel,
    menuPartialAmud,
    menuStopPoint,
    menuShowUnmark,
  };
}
