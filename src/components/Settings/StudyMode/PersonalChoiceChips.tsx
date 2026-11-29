import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import type { PersonalStudySetupStyles } from './PersonalStudySetupModal.styles';

export type PersonalChoiceChipOption<T extends string> = {
  value: T;
  label: string;
};

interface PersonalChoiceChipsProps<T extends string> {
  value: T;
  options: Array<PersonalChoiceChipOption<T>>;
  styles: PersonalStudySetupStyles;
  onSelect: (value: T) => void;
}

export default function PersonalChoiceChips<T extends string>({
  value,
  options,
  styles,
  onSelect,
}: PersonalChoiceChipsProps<T>) {
  return (
    <View style={styles.chipsRow}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <TouchableOpacity
            key={option.value}
            style={[styles.chip, selected && styles.chipSelected]}
            onPress={() => onSelect(option.value)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
          >
            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
