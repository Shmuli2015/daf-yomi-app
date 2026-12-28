import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import type { CatchUpItem } from '../../utils/catchUpTypes';
import { createCatchUpModalStyles } from './CatchUpModal.styles';

type CatchUpListItemProps = {
  item: CatchUpItem;
  isChecked: boolean;
  onToggle: (dateStr: string) => void;
};

export default function CatchUpListItem({ item, isChecked, onToggle }: CatchUpListItemProps) {
  const theme = useTheme();
  const styles = useMemo(() => createCatchUpModalStyles(theme), [theme]);

  return (
    <TouchableOpacity
      onPress={() => onToggle(item.dateStr)}
      style={[styles.itemRow, isChecked && styles.itemRowSelected]}
      activeOpacity={0.75}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChecked }}
      accessibilityLabel={`${item.masechet} ${item.daf}, ${item.badge}`}
    >
      <View style={styles.itemRight}>
        <Ionicons
          name={isChecked ? 'checkbox' : 'square-outline'}
          size={22}
          color={isChecked ? theme.colors.accent : theme.colors.textMuted}
        />
        <View style={styles.itemTextContainer}>
          <Text style={[styles.itemTitle, isChecked && styles.itemTitleSelected]}>
            {item.masechet} {item.daf}
          </Text>
          <Text style={styles.itemHebDate}>{item.hebDateStr}</Text>
        </View>
      </View>
      <View style={styles.itemLeftBadge}>
        <Text style={styles.itemBadgeText}>{item.badge}</Text>
      </View>
    </TouchableOpacity>
  );
}
