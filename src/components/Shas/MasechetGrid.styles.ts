import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export function createMasechetGridStyles(_theme: Theme) {
  return StyleSheet.create({
    container: { paddingHorizontal: 20 },
    gridRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-start',
      gap: 12,
      marginTop: 12,
    },
    bulkOverlayRoot: {
      flex: 1,
      direction: 'rtl',
    },
  });
}
