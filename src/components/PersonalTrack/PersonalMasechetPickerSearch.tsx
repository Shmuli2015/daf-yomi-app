import React, { useMemo } from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createPersonalMasechetPickerSearchStyles } from './PersonalMasechetPickerSearch.styles';

type PersonalMasechetPickerSearchProps = {
  query: string;
  onChangeQuery: (value: string) => void;
};

export default function PersonalMasechetPickerSearch({
  query,
  onChangeQuery,
}: PersonalMasechetPickerSearchProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalMasechetPickerSearchStyles(theme), [theme]);

  return (
    <View style={styles.searchWrap}>
      <Ionicons name="search" size={18} color={theme.colors.textMuted} />
      <TextInput
        style={styles.searchInput}
        value={query}
        onChangeText={onChangeQuery}
        placeholder="חיפוש מסכת..."
        placeholderTextColor={theme.colors.textMuted}
        accessibilityLabel="חיפוש מסכת"
        autoCorrect={false}
        autoCapitalize="none"
        textAlign="right"
      />
      {query.length > 0 ? (
        <TouchableOpacity
          onPress={() => onChangeQuery('')}
          accessibilityRole="button"
          accessibilityLabel="נקה חיפוש"
        >
          <Ionicons name="close-circle" size={18} color={theme.colors.textMuted} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
