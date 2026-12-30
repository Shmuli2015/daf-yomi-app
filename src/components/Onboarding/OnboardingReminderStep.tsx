import React, { useMemo } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { formatNotificationTime } from '../../utils/settingsScreen';
import { ONBOARDING_REMINDER_COPY } from './onboarding.constants';
import { createOnboardingReminderStepStyles } from './OnboardingReminderStep.styles';

type OnboardingReminderStepProps = {
  enabled: boolean;
  hour: number;
  minute: number;
  onToggle: (enabled: boolean) => void;
  onPressTime: () => void;
};

export default function OnboardingReminderStep({
  enabled,
  hour,
  minute,
  onToggle,
  onPressTime,
}: OnboardingReminderStepProps) {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingReminderStepStyles(theme), [theme]);

  return (
    <View>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>{ONBOARDING_REMINDER_COPY.toggleTitle}</Text>
          <Switch
            value={enabled}
            onValueChange={onToggle}
            trackColor={{ false: theme.colors.textMuted, true: theme.colors.goldDark }}
            thumbColor={enabled ? theme.colors.goldLight : theme.colors.white}
            accessibilityLabel={ONBOARDING_REMINDER_COPY.toggleTitle}
          />
        </View>
        {enabled ? (
          <Pressable
            onPress={onPressTime}
            style={[styles.row, styles.timeRow]}
            accessibilityRole="button"
            accessibilityLabel={ONBOARDING_REMINDER_COPY.timeLabel}
          >
            <Text style={styles.label}>{ONBOARDING_REMINDER_COPY.timeLabel}</Text>
            <Text style={styles.timeValue}>{formatNotificationTime(hour, minute)}</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.note}>
        {enabled ? ONBOARDING_REMINDER_COPY.permissionNote : ONBOARDING_REMINDER_COPY.disabledNote}
      </Text>
      {enabled ? (
        <Text style={styles.note}>{ONBOARDING_REMINDER_COPY.opensDafNote}</Text>
      ) : null}
    </View>
  );
}
