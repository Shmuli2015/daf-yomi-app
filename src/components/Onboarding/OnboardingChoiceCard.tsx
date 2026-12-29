import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createOnboardingChoiceCardStyles } from './OnboardingChoiceCard.styles';

type OnboardingChoiceCardProps = {
  title: string;
  body: string;
  icon: keyof typeof Ionicons.glyphMap;
  selected: boolean;
  onPress: () => void;
};

export default function OnboardingChoiceCard({
  title,
  body,
  icon,
  selected,
  onPress,
}: OnboardingChoiceCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingChoiceCardStyles(theme), [theme]);

  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, selected ? styles.cardSelected : null]}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ selected }}
    >
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={22} color={theme.colors.accent} />
      </View>
      <View style={styles.textWrap}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
      </View>
      <Ionicons
        name="checkmark-circle"
        size={24}
        color={theme.colors.accent}
        style={selected ? null : styles.checkHidden}
      />
    </Pressable>
  );
}
