import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { formatCatchUpHomeTitle } from '../../utils/catchUpCopy';
import { createYesterdayNudgeStyles } from './YesterdayNudge.styles';

type HomeCatchUpNudgeProps = {
  count: number;
  noun: string;
  onOpenCatchUp: () => void;
  onDismiss: () => void;
};

export default function HomeCatchUpNudge({
  count,
  noun,
  onOpenCatchUp,
  onDismiss,
}: HomeCatchUpNudgeProps) {
  const theme = useTheme();
  const styles = useMemo(() => createYesterdayNudgeStyles(theme), [theme]);
  const title = formatCatchUpHomeTitle(count, noun);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.body}
        onPress={onOpenCatchUp}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={title}
      >
        <Ionicons name="alert-circle-outline" size={18} color={theme.colors.accent} />
        <Text style={styles.title}>{title}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onDismiss}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel="הסתר תזכורת"
      >
        <Ionicons name="close" size={16} color={theme.colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}
