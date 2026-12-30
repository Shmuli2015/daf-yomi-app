import React, { useMemo } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import OnboardingFooter from '../components/Onboarding/OnboardingFooter';
import OnboardingHero from '../components/Onboarding/OnboardingHero';
import OnboardingHeroArt from '../components/Onboarding/OnboardingHeroArt';
import OnboardingReminderStep from '../components/Onboarding/OnboardingReminderStep';
import OnboardingSheet from '../components/Onboarding/OnboardingSheet';
import OnboardingStudyModeStep from '../components/Onboarding/OnboardingStudyModeStep';
import OnboardingSummaryStep from '../components/Onboarding/OnboardingSummaryStep';
import {
  ONBOARDING_STEP_SUBTITLES,
  ONBOARDING_STEP_TITLES,
} from '../components/Onboarding/onboarding.constants';
import PersonalStudySetupModal from '../components/Settings/StudyMode/PersonalStudySetupModal';
import { TimePickerModal } from '../components/Settings/Schedule/TimePickerModal';
import { useOnboarding } from '../hooks/useOnboarding';
import { useTheme } from '../theme';
import { createOnboardingScreenStyles } from './OnboardingScreen.styles';

export default function OnboardingScreen() {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingScreenStyles(theme), [theme]);
  const onboarding = useOnboarding();
  const { reminder } = onboarding;

  return (
    <View
      style={styles.overlay}
      collapsable={false}
      accessibilityViewIsModal
      importantForAccessibility="yes"
    >
      <StatusBar style="light" />
      <OnboardingHero
        step={onboarding.step}
        showSkip={onboarding.showSkip}
        onSkip={onboarding.handleSkip}
      >
        <OnboardingHeroArt
          step={onboarding.step}
          preview={reminder.preview}
          hour={reminder.hour}
          minute={reminder.minute}
          reminderEnabled={reminder.enabled}
        />
      </OnboardingHero>
      <OnboardingSheet
        title={ONBOARDING_STEP_TITLES[onboarding.step]}
        subtitle={ONBOARDING_STEP_SUBTITLES[onboarding.step]}
        footer={
          <OnboardingFooter
            primaryLabel={onboarding.primaryLabel}
            primaryDisabled={onboarding.primaryDisabled}
            showBack={onboarding.showBack}
            onPrimary={onboarding.handlePrimary}
            onBack={onboarding.handleBack}
          />
        }
      >
        {onboarding.step === 'studyMode' ? (
          <OnboardingStudyModeStep
            mode={onboarding.studyMode}
            personalSummary={onboarding.personalSummary}
            onSelectDafYomi={onboarding.handleSelectDafYomi}
            onSelectPersonal={onboarding.handleSelectPersonal}
          />
        ) : null}
        {onboarding.step === 'reminder' ? (
          <OnboardingReminderStep
            enabled={reminder.enabled}
            hour={reminder.hour}
            minute={reminder.minute}
            onToggle={reminder.toggle}
            onPressTime={reminder.openTimePicker}
          />
        ) : null}
        {onboarding.step === 'summary' ? (
          <OnboardingSummaryStep summary={onboarding.summary} />
        ) : null}
      </OnboardingSheet>
      <PersonalStudySetupModal
        visible={onboarding.setupVisible}
        initialMasechetEn={onboarding.setupInitialMasechetEn}
        initialConfig={onboarding.setupInitialConfig}
        records={onboarding.setupRecords}
        onConfirm={onboarding.handleConfirmSetup}
        onCancel={onboarding.handleCancelSetup}
      />
      <TimePickerModal
        visible={reminder.timePickerVisible}
        onClose={reminder.closeTimePicker}
        hour={reminder.hour}
        minute={reminder.minute}
        onSave={reminder.saveTime}
      />
    </View>
  );
}
