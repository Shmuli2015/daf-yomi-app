import { useCallback, useMemo, useState } from 'react';
import Constants from 'expo-constants';
import { useAppStore } from '../store/useAppStore';
import { useOnboardingReminder } from './useOnboardingReminder';
import { useStudyModeSettings } from './useStudyModeSettings';
import type { PersonalSetupResult } from './useStudyModeSettings';
import {
  ONBOARDING_NEXT_LABEL,
  ONBOARDING_START_LABEL,
} from '../components/Onboarding/onboarding.constants';
import { PERSONAL_ONLY_MODE_ENABLED } from '../constants/featureFlags';
import {
  buildOnboardingSummary,
  getOnboardingSkipAction,
  getPreviousOnboardingStep,
  type OnboardingStep,
} from '../utils/onboardingFlow';
import { getMasechetHeByEn } from '../utils/personalLabels';
import { formatNotificationTime } from '../utils/settingsScreen';

export function useOnboarding() {
  const completeOnboarding = useAppStore(state => state.completeOnboarding);
  const setStudyFocusMode = useAppStore(state => state.setStudyFocusMode);
  const study = useStudyModeSettings();
  const reminder = useOnboardingReminder();
  const installedVersion = Constants.expoConfig?.version ?? '0.0.0';

  const [step, setStep] = useState<OnboardingStep>('studyMode');
  const [setupVisible, setSetupVisible] = useState(false);

  const personalSummary = useMemo(() => {
    if (study.mode !== 'personalOnly' || !study.primaryMasechetEn) {
      return null;
    }
    return `${getMasechetHeByEn(study.primaryMasechetEn)} · ${study.unitLabel} · ${study.daysLabel}`;
  }, [study.daysLabel, study.mode, study.primaryMasechetEn, study.unitLabel]);

  const canContinueStudyMode =
    study.mode !== 'personalOnly' || Boolean(study.primaryMasechetEn);

  const handleSelectDafYomi = useCallback(() => {
    setStudyFocusMode('dafYomi');
  }, [setStudyFocusMode]);

  const handleSelectPersonal = useCallback(() => {
    if (!PERSONAL_ONLY_MODE_ENABLED) {
      return;
    }
    setSetupVisible(true);
  }, []);

  const handleConfirmSetup = useCallback(
    (result: PersonalSetupResult) => {
      study.handleConfirmSetup(result);
      setSetupVisible(false);
    },
    [study],
  );

  const handleCancelSetup = useCallback(() => {
    setSetupVisible(false);
  }, []);

  const finishReminderStep = useCallback(
    async (wanted: boolean) => {
      await reminder.apply(wanted);
      setStep('summary');
    },
    [reminder],
  );

  const handleSkip = useCallback(() => {
    const action = getOnboardingSkipAction(step);
    if (reminder.busy || !action) {
      return;
    }
    if (action === 'useDefaults') {
      setStudyFocusMode('dafYomi');
      reminder.restoreDefaults();
      setStep('reminder');
      return;
    }
    void finishReminderStep(false);
  }, [finishReminderStep, reminder, setStudyFocusMode, step]);

  const handleBack = useCallback(() => {
    const previous = getPreviousOnboardingStep(step);
    if (previous && !reminder.busy) {
      setStep(previous);
    }
  }, [reminder.busy, step]);

  const handlePrimary = useCallback(() => {
    if (reminder.busy) {
      return;
    }
    if (step === 'studyMode') {
      if (!canContinueStudyMode) {
        setSetupVisible(true);
        return;
      }
      setStep('reminder');
      return;
    }
    if (step === 'reminder') {
      void finishReminderStep(reminder.enabled);
      return;
    }
    completeOnboarding(installedVersion);
  }, [
    canContinueStudyMode,
    completeOnboarding,
    finishReminderStep,
    installedVersion,
    reminder.busy,
    reminder.enabled,
    step,
  ]);

  return {
    step,
    reminder,
    personalSummary,
    summary: buildOnboardingSummary({
      personalSummary,
      reminderEnabled: reminder.enabled,
      reminderIssue: reminder.issue,
      timeLabel: formatNotificationTime(reminder.hour, reminder.minute),
    }),
    studyMode: study.mode,
    setupVisible,
    setupInitialMasechetEn: study.primaryMasechetEn,
    setupInitialConfig: study.config,
    setupRecords: study.records,
    primaryLabel: step === 'summary' ? ONBOARDING_START_LABEL : ONBOARDING_NEXT_LABEL,
    primaryDisabled: reminder.busy || (step === 'studyMode' && !canContinueStudyMode),
    showSkip: getOnboardingSkipAction(step) !== null,
    showBack: getPreviousOnboardingStep(step) !== null,
    handleSelectDafYomi,
    handleSelectPersonal,
    handleConfirmSetup,
    handleCancelSetup,
    handleSkip,
    handleBack,
    handlePrimary,
  };
}
