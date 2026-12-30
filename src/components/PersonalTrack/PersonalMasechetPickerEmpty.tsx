import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { createPersonalMasechetPickerEmptyStyles } from './PersonalMasechetPickerEmpty.styles';

export default function PersonalMasechetPickerEmpty() {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalMasechetPickerEmptyStyles(theme), [theme]);

  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateText}>לא נמצאה מסכת</Text>
    </View>
  );
}
