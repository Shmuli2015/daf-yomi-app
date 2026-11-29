import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createPersonalHomeStyles } from './PersonalHome.styles';

interface PersonalPickMasechetCardProps {
  title: string;
  subtitle: string;
  buttonLabel: string;
  onPressButton: () => void;
}

const PersonalPickMasechetCard = React.memo(function PersonalPickMasechetCard({
  title,
  subtitle,
  buttonLabel,
  onPressButton,
}: PersonalPickMasechetCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalHomeStyles(theme), [theme]);

  return (
    <View style={styles.messageCard}>
      <Text style={styles.messageTitle}>{title}</Text>
      <Text style={styles.messageSubtitle}>{subtitle}</Text>
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={onPressButton}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={buttonLabel}
      >
        <Ionicons name="library-outline" size={20} color={theme.colors.white} />
        <Text style={styles.primaryButtonText}>{buttonLabel}</Text>
      </TouchableOpacity>
    </View>
  );
});

export default PersonalPickMasechetCard;
