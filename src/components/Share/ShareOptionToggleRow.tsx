import React, { useMemo } from 'react';
import { Switch, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createShareOptionToggleRowStyles } from './ShareOptionToggleRow.styles';

interface ShareOptionToggleRowProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  value: boolean;
  onValueChange: (nextValue: boolean) => void;
}

export default function ShareOptionToggleRow({
  label,
  icon,
  value,
  onValueChange,
}: ShareOptionToggleRowProps) {
  const theme = useTheme();
  const styles = useMemo(() => createShareOptionToggleRowStyles(theme), [theme]);

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => onValueChange(!value)}
      activeOpacity={0.8}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
    >
      <View style={styles.labelGroup}>
        <Ionicons
          name={icon}
          size={18}
          color={value ? theme.colors.accent : theme.colors.textMuted}
        />
        <Text style={styles.label}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{
          false: theme.colors.border,
          true: theme.colors.accent,
        }}
        thumbColor={theme.colors.white}
        accessibilityLabel={label}
      />
    </TouchableOpacity>
  );
}
