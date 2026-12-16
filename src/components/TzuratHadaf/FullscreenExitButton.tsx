import React, { useMemo } from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createFullscreenExitButtonStyles } from './fullscreenExitButtonStyles';

interface FullscreenExitButtonProps {
  onPress: () => void;
  locationLabel?: string;
  extraBottomOffset?: number;
}

export default function FullscreenExitButton({
  onPress,
  locationLabel,
  extraBottomOffset = 0,
}: FullscreenExitButtonProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createFullscreenExitButtonStyles(theme), [theme]);

  const safeBottom = Math.max(insets.bottom, 20) + 14 + extraBottomOffset;

  return (
    <TouchableOpacity
      style={[styles.container, { bottom: safeBottom }]}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={locationLabel ? `צא ממסך מלא, ${locationLabel}` : 'צא ממסך מלא'}
    >
      {locationLabel ? (
        <>
          <Text style={styles.locationLabel} numberOfLines={1}>
            {locationLabel}
          </Text>
          <View style={styles.divider} />
        </>
      ) : null}
      <Ionicons name="contract-outline" size={15} color={theme.colors.accent} />
      <Text style={styles.text}>יציאה</Text>
    </TouchableOpacity>
  );
}
