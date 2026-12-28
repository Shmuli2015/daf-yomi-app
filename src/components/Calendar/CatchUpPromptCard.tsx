import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { formatCatchUpPromptTitle } from '../../utils/catchUpCopy';
import { createSelectedDafCardStyles } from './SelectedDafCard.styles';

type CatchUpPromptCardProps = {
  missedCount: number;
  noun: string;
  onCatchUp: () => void;
};

export default function CatchUpPromptCard({ missedCount, noun, onCatchUp }: CatchUpPromptCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createSelectedDafCardStyles(theme), [theme]);
  const title = formatCatchUpPromptTitle(missedCount, noun);

  return (
    <TouchableOpacity
      onPress={onCatchUp}
      activeOpacity={0.85}
      style={styles.catchUpCard}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View style={styles.catchUpRight}>
        <View style={styles.catchUpIconWrapper}>
          <Ionicons name="flash" size={16} color={theme.colors.accent} />
        </View>
        <View style={styles.catchUpTextCol}>
          <Text style={styles.catchUpTitle}>
            {title}
          </Text>
          <Text style={styles.catchUpSubtitle}>ימים קודמים שעדיין פתוחים</Text>
        </View>
      </View>

      <View style={styles.catchUpActionBadge}>
        <Text style={styles.catchUpActionText}>השלם כעת</Text>
        <Ionicons name="chevron-back" size={14} color={theme.colors.accent} />
      </View>
    </TouchableOpacity>
  );
}
