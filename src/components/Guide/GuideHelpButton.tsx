import React, { useMemo } from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createGuideHelpButtonStyles } from './GuideHelpButton.styles';

interface GuideHelpButtonProps {
  onPress: () => void;
  accessibilityLabel?: string;
}

export function GuideHelpButton({
  onPress,
  accessibilityLabel = 'מדריך שימוש',
}: GuideHelpButtonProps) {
  const theme = useTheme();
  const styles = useMemo(() => createGuideHelpButtonStyles(theme), [theme]);

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
      activeOpacity={0.7}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name="help-circle-outline" size={19} color={theme.colors.accent} />
    </TouchableOpacity>
  );
}

export default GuideHelpButton;
