import { useState, useMemo, useCallback } from 'react';
import { HDate } from '@hebcal/core';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { getStudyStatus, getPartialAmud, getStopPoint } from '../../utils/dafStatus';
import { getDafByDate, getDateStr } from '../../utils/dafYomi';
import { resolveCalendarCatchUpEndDate } from '../../utils/calendarCatchUp';
import { useDafToday } from '../../hooks/useDafToday';
import { getMasechetHeByEn, formatPersonalTargetLabel } from '../../utils/personalLabels';
import { deriveGoalStatus } from '../../utils/personalPace';
import { listDafYomiCatchUpItems } from '../../utils/dafYomiCatchUp';
import { listPersonalCatchUpItems } from '../../utils/personalCatchUp';
import {
  resolvePersonalCalendarDayState,
  type PersonalScheduleEntry,
} from '../../utils/personalSchedule';
import type { PersonalPaceConfig } from '../../utils/personalPaceConfig';
import type { RootStackParamList } from '../../navigation/types';
import type { CatchUpItem } from '../../utils/catchUpTypes';
import type { PersonalDailyGoalRecord, PersonalTrackRecord } from '../../db/types';

interface UseCalendarActionsProps {
  currentHDate: HDate;
  setCurrentHDate: (hd: HDate) => void;
  animateGridChange: (direction: 'next' | 'prev', changeFn: () => void) => void;
  recordByDate: Map<string, any>;
  showConfettiSetting: boolean;
  isPersonalOnly?: boolean;
  personalConfig?: PersonalPaceConfig;
  personalSchedule?: Map<string, PersonalScheduleEntry>;
  personalMasechetEn?: string | null;
  personalTrackRecords?: PersonalTrackRecord[];
  personalDailyGoals?: PersonalDailyGoalRecord[];
}

export function useCalendarActions({
  currentHDate,
  setCurrentHDate,
  animateGridChange,
  recordByDate,
  showConfettiSetting,
  isPersonalOnly = false,
  personalConfig,
  personalSchedule = new Map(),
  personalMasechetEn = null,
  personalTrackRecords = [],
  personalDailyGoals = [],
}: UseCalendarActionsProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dafToday = useDafToday();

  const toggleAnyDafLearned = useAppStore((s) => s.toggleAnyDafLearned);
  const setDafStudyStatus = useAppStore((s) => s.setDafStudyStatus);
  const setDafStopPoint = useAppStore((s) => s.setDafStopPoint);
  const markPartialAmud = useAppStore((s) => s.markPartialAmud);
  const batchMarkDafim = useAppStore((s) => s.batchMarkDafim);
  const batchCompletePersonalCatchUp = useAppStore((s) => s.batchCompletePersonalCatchUp);
  const markPersonalDafLearned = useAppStore((s) => s.markPersonalDafLearned);
  const markPersonalAmudLearned = useAppStore((s) => s.markPersonalAmudLearned);
  const markPersonalPartialAmud = useAppStore((s) => s.markPersonalPartialAmud);
  const setPersonalDafStudyStatus = useAppStore((s) => s.setPersonalDafStudyStatus);
  const unmarkPersonalAmud = useAppStore((s) => s.unmarkPersonalAmud);
  const setPersonalDafStopPoint = useAppStore((s) => s.setPersonalDafStopPoint);
  const savePersonalDailyGoal = useAppStore((s) => s.savePersonalDailyGoal);

  const [selectedDate, setSelectedDate] = useState<HDate | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showCatchUpModal, setShowCatchUpModal] = useState(false);
  const [showMarkMenu, setShowMarkMenu] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);

  useFocusEffect(
    useCallback(() => {
      return () => {
        setModalVisible(false);
        setShowConfirm(false);
        setShowCatchUpModal(false);
        setShowMarkMenu(false);
        setShowMonthPicker(false);
      };
    }, []),
  );

  const handleDayPress = useCallback((hd: HDate) => {
    setSelectedDate(hd);
    setModalVisible(true);

    const hdMonth = hd.getMonth();
    const hdYear = hd.getFullYear();
    const currentMonth = currentHDate.getMonth();
    const currentYear = currentHDate.getFullYear();

    if (hdMonth !== currentMonth || hdYear !== currentYear) {
      const direction = (hdYear > currentYear || (hdYear === currentYear && hdMonth > currentMonth))
        ? 'next'
        : 'prev';

      animateGridChange(direction, () => {
        setCurrentHDate(new HDate(1, hdMonth, hdYear));
      });
    }
  }, [currentHDate, animateGridChange, setCurrentHDate]);

  const selectedEntry = useMemo(() => {
    if (!selectedDate || !isPersonalOnly) return null;
    return personalSchedule.get(getDateStr(selectedDate.greg())) ?? null;
  }, [selectedDate, isPersonalOnly, personalSchedule]);

  const selectedDafInfo = useMemo(() => {
    if (!selectedDate) return null;
    if (isPersonalOnly) {
      if (selectedEntry?.kind !== 'learn') return null;
      const masechetHe = getMasechetHeByEn(selectedEntry.masechet);
      return {
        masechet: masechetHe,
        daf: formatPersonalTargetLabel(selectedEntry.target),
        dateString: getDateStr(selectedDate.greg()),
        masechetEn: selectedEntry.masechet,
        dafNum: selectedEntry.target.dafNum,
        amud: (selectedEntry.target.amud ?? 'a') as 'a' | 'b',
      };
    }
    return getDafByDate(selectedDate.greg());
  }, [selectedDate, isPersonalOnly, selectedEntry]);

  const persistPersonalGoal = useCallback(
    (dateStr: string, masechet: string, dafNum: number, amud: 'a' | 'b' | null) => {
      if (!personalConfig) return;
      const records = useAppStore.getState().personalTrackRecords;
      const goal = {
        date: dateStr,
        masechet,
        unit: personalConfig.unit,
        daf_num: dafNum,
        amud,
        status: 'pending' as const,
        completedAt: null,
      };
      const status = deriveGoalStatus(goal, records);
      savePersonalDailyGoal({
        ...goal,
        status,
        completedAt: status === 'done' ? new Date().toISOString() : null,
      });
    },
    [personalConfig, savePersonalDailyGoal],
  );

  const handleOpenTzuratHadaf = useCallback(() => {
    if (!selectedDafInfo) return;
    setModalVisible(false);
    navigation.navigate('TzuratHadaf', {
      masechetEn: selectedDafInfo.masechetEn,
      masechetHe: selectedDafInfo.masechet,
      dafNum: selectedDafInfo.dafNum,
      amud: selectedDafInfo.amud,
    });
  }, [navigation, selectedDafInfo]);

  const handlePrevDay = useCallback(() => {
    if (!selectedDate) return;
    const prev = selectedDate.prev();
    setSelectedDate(prev);
    if (
      prev.getMonth() !== currentHDate.getMonth() ||
      prev.getFullYear() !== currentHDate.getFullYear()
    ) {
      setCurrentHDate(new HDate(1, prev.getMonth(), prev.getFullYear()));
    }
  }, [selectedDate, currentHDate, setCurrentHDate]);

  const handleNextDay = useCallback(() => {
    if (!selectedDate) return;
    const next = selectedDate.next();
    setSelectedDate(next);
    if (
      next.getMonth() !== currentHDate.getMonth() ||
      next.getFullYear() !== currentHDate.getFullYear()
    ) {
      setCurrentHDate(new HDate(1, next.getMonth(), next.getFullYear()));
    }
  }, [selectedDate, currentHDate, setCurrentHDate]);

  const missedDaysUpToSelected = useMemo(() => {
    if (!selectedDate) return [];
    const today = dafToday;
    const endDate = resolveCalendarCatchUpEndDate({
      selectedDate: selectedDate.greg(),
      today,
      isPersonalOnly,
      personalStudyDays: personalConfig?.studyDays,
    });
    if (isPersonalOnly) {
      if (!personalConfig) return [];
      return listPersonalCatchUpItems({
        masechet: personalMasechetEn,
        config: personalConfig,
        records: personalTrackRecords,
        goals: personalDailyGoals,
        endDate,
        today,
      });
    }
    return listDafYomiCatchUpItems({
      recordByDate,
      endDate,
      today,
      fallbackToHebrewMonth: true,
    });
  }, [
    dafToday,
    isPersonalOnly,
    selectedDate,
    recordByDate,
    personalConfig,
    personalMasechetEn,
    personalTrackRecords,
    personalDailyGoals,
  ]);

  const handleCatchUpConfirm = useCallback((selectedItems: CatchUpItem[]) => {
    if (selectedItems.length > 0) {
      if (showConfettiSetting) setShowConfetti(true);
      if (isPersonalOnly) {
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
      } else {
        batchMarkDafim(
          selectedItems.map((item) => ({
            dateStr: item.dateStr,
            masechet: item.masechet,
            daf: item.daf,
          }))
        );
      }
    }
    setShowCatchUpModal(false);
    setModalVisible(false);
  }, [showConfettiSetting, batchMarkDafim, batchCompletePersonalCatchUp, isPersonalOnly]);

  const personalRecordForSelected = useMemo(() => {
    if (!selectedDafInfo || !isPersonalOnly) return undefined;
    return personalTrackRecords.find(
      (record) =>
        record.masechet === selectedDafInfo.masechetEn &&
        record.daf_num === selectedDafInfo.dafNum,
    );
  }, [selectedDafInfo, isPersonalOnly, personalTrackRecords]);

  const currentStudyStatus = useMemo(() => {
    if (!selectedDate) return 'none';
    if (isPersonalOnly) {
      const dayState = resolvePersonalCalendarDayState(selectedEntry ?? undefined, personalTrackRecords);
      if (dayState.learned) return 'learned';
      if (dayState.partial) return 'partial';
      return 'none';
    }
    return getStudyStatus(recordByDate.get(getDateStr(selectedDate.greg())));
  }, [selectedDate, isPersonalOnly, selectedEntry, personalTrackRecords, recordByDate]);

  const currentPartialAmud = useMemo(() => {
    if (!selectedDate) return null;
    if (isPersonalOnly) {
      return resolvePersonalCalendarDayState(selectedEntry ?? undefined, personalTrackRecords).partialAmud;
    }
    return getPartialAmud(recordByDate.get(getDateStr(selectedDate.greg())));
  }, [selectedDate, isPersonalOnly, selectedEntry, personalTrackRecords, recordByDate]);

  const currentStopPoint = useMemo(() => {
    if (!selectedDate) return null;
    if (isPersonalOnly) {
      return personalRecordForSelected?.stop_point ?? null;
    }
    return getStopPoint(recordByDate.get(getDateStr(selectedDate.greg())));
  }, [selectedDate, isPersonalOnly, personalRecordForSelected, recordByDate]);

  const handleToggleStudy = useCallback(() => {
    if (!selectedDate || !selectedDafInfo) return;
    const dateKey = getDateStr(selectedDate.greg());

    if (isPersonalOnly) {
      if (selectedEntry?.kind !== 'learn') return;
      if (currentStudyStatus === 'learned') {
        setShowConfirm(true);
        return;
      }
      if (showConfettiSetting) setShowConfetti(true);
      if (selectedEntry.target.amud) {
        markPersonalAmudLearned(
          selectedEntry.masechet,
          selectedEntry.target.dafNum,
          selectedEntry.target.amud,
        );
      } else {
        markPersonalDafLearned(selectedEntry.masechet, selectedEntry.target.dafNum);
      }
      persistPersonalGoal(
        dateKey,
        selectedEntry.masechet,
        selectedEntry.target.dafNum,
        selectedEntry.target.amud,
      );
      setModalVisible(false);
      return;
    }

    const currentStatus = getStudyStatus(recordByDate.get(dateKey));
    if (currentStatus === 'learned') {
      setShowConfirm(true);
    } else if (currentStatus === 'partial') {
      if (showConfettiSetting) setShowConfetti(true);
      setDafStudyStatus(dateKey, selectedDafInfo.masechet, selectedDafInfo.daf, 'learned');
      setModalVisible(false);
    } else {
      if (showConfettiSetting) setShowConfetti(true);
      toggleAnyDafLearned(dateKey, selectedDafInfo.masechet, selectedDafInfo.daf);
      setModalVisible(false);
    }
  }, [
    selectedDate,
    selectedDafInfo,
    isPersonalOnly,
    selectedEntry,
    currentStudyStatus,
    recordByDate,
    showConfettiSetting,
    markPersonalAmudLearned,
    markPersonalDafLearned,
    persistPersonalGoal,
    setDafStudyStatus,
    toggleAnyDafLearned,
  ]);

  const handleConfirmUnmark = useCallback(() => {
    if (selectedDate && selectedDafInfo) {
      const dateKey = getDateStr(selectedDate.greg());
      if (isPersonalOnly) {
        if (selectedEntry?.kind === 'learn') {
          if (selectedEntry.target.amud) {
            unmarkPersonalAmud(
              selectedEntry.masechet,
              selectedEntry.target.dafNum,
              selectedEntry.target.amud,
            );
          } else {
            setPersonalDafStudyStatus(selectedEntry.masechet, selectedEntry.target.dafNum, 'none');
          }
          persistPersonalGoal(
            dateKey,
            selectedEntry.masechet,
            selectedEntry.target.dafNum,
            selectedEntry.target.amud,
          );
        }
      } else {
        toggleAnyDafLearned(dateKey, selectedDafInfo.masechet, selectedDafInfo.daf);
      }
    }
    setShowConfirm(false);
    setModalVisible(false);
  }, [
    selectedDate,
    selectedDafInfo,
    isPersonalOnly,
    selectedEntry,
    unmarkPersonalAmud,
    setPersonalDafStudyStatus,
    persistPersonalGoal,
    toggleAnyDafLearned,
  ]);

  const handleMarkMenuSelectFull = useCallback(() => {
    if (selectedDate && selectedDafInfo) {
      if (showConfettiSetting) setShowConfetti(true);
      const dateKey = getDateStr(selectedDate.greg());
      if (isPersonalOnly) {
        if (selectedEntry?.kind === 'learn') {
          markPersonalDafLearned(selectedEntry.masechet, selectedEntry.target.dafNum);
          persistPersonalGoal(
            dateKey,
            selectedEntry.masechet,
            selectedEntry.target.dafNum,
            selectedEntry.target.amud,
          );
        }
      } else {
        setDafStudyStatus(
          dateKey,
          selectedDafInfo.masechet,
          selectedDafInfo.daf,
          'learned',
        );
      }
    }
    setShowMarkMenu(false);
    setModalVisible(false);
  }, [
    selectedDate,
    selectedDafInfo,
    showConfettiSetting,
    isPersonalOnly,
    selectedEntry,
    markPersonalDafLearned,
    persistPersonalGoal,
    setDafStudyStatus,
  ]);

  const handleMarkMenuSelectHalf = useCallback((amud: 'a' | 'b') => {
    if (selectedDate && selectedDafInfo) {
      const dateKey = getDateStr(selectedDate.greg());
      if (isPersonalOnly) {
        markPersonalPartialAmud(selectedDafInfo.masechetEn, selectedDafInfo.dafNum, amud);
        persistPersonalGoal(dateKey, selectedDafInfo.masechetEn, selectedDafInfo.dafNum, amud);
      } else {
        markPartialAmud(
          dateKey,
          selectedDafInfo.masechet,
          selectedDafInfo.daf,
          amud,
        );
      }
    }
    setShowMarkMenu(false);
    setModalVisible(false);
  }, [
    selectedDate,
    selectedDafInfo,
    isPersonalOnly,
    markPersonalPartialAmud,
    persistPersonalGoal,
    markPartialAmud,
  ]);

  const handleMarkMenuUnmark = useCallback(() => {
    setShowMarkMenu(false);
    setShowConfirm(true);
  }, []);

  const handleSaveStopPoint = useCallback((note: string | null) => {
    if (selectedDate && selectedDafInfo) {
      if (isPersonalOnly) {
        setPersonalDafStopPoint(selectedDafInfo.masechetEn, selectedDafInfo.dafNum, note);
      } else {
        setDafStopPoint(
          getDateStr(selectedDate.greg()),
          selectedDafInfo.masechet,
          selectedDafInfo.daf,
          note,
        );
      }
    }
    setShowMarkMenu(false);
  }, [selectedDate, selectedDafInfo, isPersonalOnly, setPersonalDafStopPoint, setDafStopPoint]);

  return {
    selectedDate,
    selectedDafInfo,
    modalVisible,
    setModalVisible,
    showConfirm,
    setShowConfirm,
    showCatchUpModal,
    setShowCatchUpModal,
    showMarkMenu,
    setShowMarkMenu,
    showConfetti,
    setShowConfetti,
    showMonthPicker,
    setShowMonthPicker,
    missedDaysUpToSelected,
    currentStudyStatus,
    currentPartialAmud,
    currentStopPoint,
    handleDayPress,
    handleOpenTzuratHadaf,
    handlePrevDay,
    handleNextDay,
    handleCatchUpConfirm,
    handleToggleStudy,
    handleConfirmUnmark,
    handleMarkMenuSelectFull,
    handleMarkMenuSelectHalf,
    handleSaveStopPoint,
    handleMarkMenuUnmark,
  };
}
