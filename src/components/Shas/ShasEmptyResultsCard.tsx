import React, { useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../theme';
import { createShasEmptyResultsCardStyles } from './ShasEmptyResultsCard.styles';

type ShasEmptyResultsCardProps = {
  onReset: () => void;
};

export default function ShasEmptyResultsCard({ onReset }: ShasEmptyResultsCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createShasEmptyResultsCardStyles(theme), [theme]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>לא נמצאו מסכתות</Text>
      <Text style={styles.body}>אפשר לאפס את החיפוש והסינון כדי לראות שוב את כל המסכתות.</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={onReset}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel="איפוס חיפוש וסינון"
      >
        <Text style={styles.buttonText}>איפוס</Text>
      </TouchableOpacity>
    </View>
  );
}
