import { useMemo } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { getMasechetHeByEn } from '../../utils/personalLabels';
import { parsePersonalPaceConfig } from '../../utils/personalPaceConfig';
import { isPersonalOnlyMode } from '../../utils/studyFocusMode';

export function useCalendarData() {
  const recordByDate = useAppStore((s) => s.recordByDate);
  const showCalendarDaf = useAppStore((s) => s.settings?.show_calendar_daf === 1);
  const showConfetti = useAppStore((s) => s.settings?.show_confetti === 1);
  const showSecularDate = useAppStore((s) => s.settings?.show_secular_date === 1);
  const studyFocusMode = useAppStore((s) => s.settings?.study_focus_mode);
  const personalPaceConfigRaw = useAppStore((s) => s.settings?.personal_pace_config);
  const personalTrackRecords = useAppStore((s) => s.personalTrackRecords);
  const personalDailyGoals = useAppStore((s) => s.personalDailyGoals);
  const pinnedPersonalMasechtot = useAppStore((s) => s.pinnedPersonalMasechtot);

  const isPersonalOnly = isPersonalOnlyMode({ study_focus_mode: studyFocusMode });
  const personalMasechetEn = pinnedPersonalMasechtot[0] ?? null;
  const personalConfig = useMemo(
    () => parsePersonalPaceConfig(personalPaceConfigRaw),
    [personalPaceConfigRaw],
  );
  const personalMasechetHe = personalMasechetEn ? getMasechetHeByEn(personalMasechetEn) : null;

  return {
    recordByDate,
    showCalendarDaf,
    showConfetti,
    showSecularDate,
    isPersonalOnly,
    personalMasechetEn,
    personalMasechetHe,
    personalConfig,
    personalTrackRecords,
    personalDailyGoals,
  };
}
