import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { ONBOARDING_BRAND_COPY, ONBOARDING_PREVIEW_COPY } from './onboarding.constants';
import OnboardingAppIcon from './OnboardingAppIcon';
import { createOnboardingNotificationPreviewStyles } from './OnboardingNotificationPreview.styles';

type OnboardingNotificationPreviewProps = {
  title: string;
  body: string;
  time: string;
  enabled: boolean;
};

export default function OnboardingNotificationPreview({
  title,
  body,
  time,
  enabled,
}: OnboardingNotificationPreviewProps) {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingNotificationPreviewStyles(theme), [theme]);
  const disabledText = enabled ? null : styles.textDisabled;

  return (
    <View style={styles.wrap}>
      <Text style={styles.clock}>{time}</Text>
      <View style={[styles.card, enabled ? null : styles.cardDisabled]}>
        <View style={styles.appRow}>
          <OnboardingAppIcon size={22} />
          <Text style={[styles.appName, disabledText]}>{ONBOARDING_BRAND_COPY.name}</Text>
        </View>
        <Text style={[styles.title, disabledText]}>{title}</Text>
        <Text style={[styles.body, disabledText]}>{body}</Text>
        <View style={styles.actionsRow}>
          {ONBOARDING_PREVIEW_COPY.actions.map(action => (
            <Text key={action} style={[styles.action, disabledText]}>
              {action}
            </Text>
          ))}
        </View>
      </View>
      {enabled ? null : (
        <Text style={styles.caption}>{ONBOARDING_PREVIEW_COPY.disabledCaption}</Text>
      )}
    </View>
  );
}
