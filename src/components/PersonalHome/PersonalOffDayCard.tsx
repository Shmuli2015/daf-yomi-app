import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createPersonalHomeStyles } from './PersonalHome.styles';

interface PersonalOffDayCardProps {
  masechetHe: string;
  nextTargetLabel: string | null;
  nextStudyDayLabel: string;
  onOpenReader: () => void;
}

const PersonalOffDayCard = React.memo(function PersonalOffDayCard({
  masechetHe,
  nextTargetLabel,
  nextStudyDayLabel,
  onOpenReader,
}: PersonalOffDayCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalHomeStyles(theme), [theme]);
  const subtitle = nextTargetLabel
    ? `הלימוד הבא: מסכת ${masechetHe} ${nextTargetLabel}, ${nextStudyDayLabel}`
    : `מסכת ${masechetHe} הושלמה. אפשר לבחור מסכת חדשה.`;

  return (
    <View style={styles.messageCard}>
      <Text style={styles.messageTitle}>היום אין לימוד בסדר שלך</Text>
      <Text style={styles.messageSubtitle}>{subtitle}</Text>
      {nextTargetLabel ? (
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={onOpenReader}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="ללמוד בכל זאת"
        >
          <Ionicons name="reader-outline" size={18} color={theme.colors.accent} />
          <Text style={styles.secondaryButtonText}>ללמוד בכל זאת</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
});

export default PersonalOffDayCard;
