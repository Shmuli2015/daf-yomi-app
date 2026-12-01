import { useCallback, useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { PERSONAL_ONLY_MODE_ENABLED } from '../constants/featureFlags';
import { getStudyFocusMode, type StudyFocusMode } from '../utils/studyFocusMode';
import {
  parsePersonalPaceConfig,
  type PersonalPaceConfig,
  type PersonalPaceUnit,
  type PersonalStudyDays,
} from '../utils/personalPaceConfig';
import {
  PERSONAL_PACE_UNIT_LABELS_HE,
  PERSONAL_STUDY_DAYS_LABELS_HE,
  getMasechetHeByEn,
} from '../utils/personalLabels';
import { getMasechetDafim } from '../utils/shas';

export type StudyModeModal = 'mode' | 'unit' | 'days' | 'picker' | 'setup' | null;

export type PersonalSetupResult = {
  masechetEn: string;
  config: PersonalPaceConfig;
  startDaf?: number;
};

export function useStudyModeSettings() {
  const settings = useAppStore((state) => state.settings);
  const pinned = useAppStore((state) => state.pinnedPersonalMasechtot);
  const records = useAppStore((state) => state.personalTrackRecords);
  const setStudyFocusMode = useAppStore((state) => state.setStudyFocusMode);
  const setPersonalPaceConfig = useAppStore((state) => state.setPersonalPaceConfig);
  const promotePersonalMasechet = useAppStore((state) => state.promotePersonalMasechet);
  const batchMarkPersonalDafim = useAppStore((state) => state.batchMarkPersonalDafim);
  const [activeModal, setActiveModal] = useState<StudyModeModal>(null);

  const mode = getStudyFocusMode(settings);
  const config = useMemo(
    () => parsePersonalPaceConfig(settings?.personal_pace_config),
    [settings?.personal_pace_config],
  );
  const primaryMasechetEn = pinned[0] ?? null;

  const closeModal = useCallback(() => setActiveModal(null), []);
  const closeModeModal = useCallback(() => {
    setActiveModal((current) => (current === 'mode' ? null : current));
  }, []);
  const openModal = useCallback((modal: StudyModeModal) => setActiveModal(modal), []);

  const handleSelectMode = useCallback(
    (next: StudyFocusMode) => {
      if (next === mode) {
        setActiveModal(null);
        return;
      }
      if (next === 'personalOnly') {
        if (primaryMasechetEn) {
          setStudyFocusMode('personalOnly');
          setActiveModal(null);
        } else {
          setActiveModal('setup');
        }
        return;
      }
      setStudyFocusMode('dafYomi');
      setActiveModal(null);
    },
    [mode, primaryMasechetEn, setStudyFocusMode],
  );

  const handleSelectUnit = useCallback(
    (unit: PersonalPaceUnit) => setPersonalPaceConfig({ ...config, unit }),
    [config, setPersonalPaceConfig],
  );

  const handleSelectDays = useCallback(
    (studyDays: PersonalStudyDays) => setPersonalPaceConfig({ ...config, studyDays }),
    [config, setPersonalPaceConfig],
  );

  const handleSelectMasechet = useCallback(
    (masechetEn: string | null) => {
      if (masechetEn) promotePersonalMasechet(masechetEn);
    },
    [promotePersonalMasechet],
  );

  const handleConfirmSetup = useCallback(
    ({ masechetEn, config: nextConfig, startDaf }: PersonalSetupResult) => {
      if (startDaf) {
        const masechetDafim = getMasechetDafim(masechetEn);
        const dafim = masechetDafim.filter((d) => d < startDaf);
        if (dafim.length > 0) {
          batchMarkPersonalDafim(masechetEn, dafim);
        }
      }
      setPersonalPaceConfig(nextConfig);
      promotePersonalMasechet(masechetEn);
      setStudyFocusMode('personalOnly');
      setActiveModal(null);
    },
    [batchMarkPersonalDafim, setPersonalPaceConfig, promotePersonalMasechet, setStudyFocusMode],
  );

  return {
    isAvailable: PERSONAL_ONLY_MODE_ENABLED,
    mode,
    config,
    records,
    primaryMasechetEn,
    modeLabel: mode === 'personalOnly' ? 'לימוד אישי בלבד' : 'דף יומי',
    unitLabel: PERSONAL_PACE_UNIT_LABELS_HE[config.unit],
    daysLabel: PERSONAL_STUDY_DAYS_LABELS_HE[config.studyDays],
    masechetLabel: primaryMasechetEn ? getMasechetHeByEn(primaryMasechetEn) : 'לא נבחרה',
    activeModal,
    openModal,
    closeModal,
    closeModeModal,
    handleSelectMode,
    handleSelectUnit,
    handleSelectDays,
    handleSelectMasechet,
    handleConfirmSetup,
  };
}
