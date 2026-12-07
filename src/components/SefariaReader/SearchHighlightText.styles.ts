import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

const highlightStylesByTheme = new WeakMap<
  Theme,
  ReturnType<typeof createSearchHighlightTextStyles>
>();

export function createSearchHighlightTextStyles(theme: Theme) {
  return StyleSheet.create({
    match: {
      backgroundColor: theme.colors.accentLight,
      color: theme.colors.accent,
      fontWeight: '800',
    },
    activeMatch: {
      backgroundColor: theme.colors.accentBorder,
      color: theme.colors.accent,
      fontWeight: '900',
    },
  });
}

export function getSearchHighlightTextStyles(theme: Theme) {
  let cached = highlightStylesByTheme.get(theme);
  if (!cached) {
    cached = createSearchHighlightTextStyles(theme);
    highlightStylesByTheme.set(theme, cached);
  }
  return cached;
}
