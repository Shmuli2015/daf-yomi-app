import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { PERSONAL_ONLY_MODE_ENABLED } from '../../constants/featureFlags';
import type { StudyFocusMode } from '../../utils/studyFocusMode';
import OnboardingChoiceCard from './OnboardingChoiceCard';
import { ONBOARDING_STUDY_MODE_COPY } from './onboarding.constants';
import { createOnboardingStudyModeStepStyles } from './OnboardingStudyModeStep.styles';

type OnboardingStudyModeStepProps = {
  mode: StudyFocusMode;
  personalSummary: string | null;
  onSelectDafYomi: () => void;
  onSelectPersonal: () => void;
};

export default function OnboardingStudyModeStep({
  mode,
  personalSummary,
  onSelectDafYomi,
  onSelectPersonal,
}: OnboardingStudyModeStepProps) {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingStudyModeStepStyles(theme), [theme]);

  return (
    <View>
      <OnboardingChoiceCard
        title={ONBOARDING_STUDY_MODE_COPY.dafYomiTitle}
        body={ONBOARDING_STUDY_MODE_COPY.dafYomiBody}
        icon="today-outline"
        selected={mode === 'dafYomi'}
        onPress={onSelectDafYomi}
      />
      {PERSONAL_ONLY_MODE_ENABLED ? (
        <OnboardingChoiceCard
          title={ONBOARDING_STUDY_MODE_COPY.personalTitle}
          body={ONBOARDING_STUDY_MODE_COPY.personalBody}
          icon="person-outline"
          selected={mode === 'personalOnly'}
          onPress={onSelectPersonal}
        />
      ) : null}
      {mode === 'personalOnly' && personalSummary ? (
        <Text style={styles.summary}>{personalSummary}</Text>
      ) : null}
    </View>
  );
}
