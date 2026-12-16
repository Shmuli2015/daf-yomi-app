import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import type { SefariaCommentaryItem } from '../../services/sefariaTextApi';
import { useTheme } from '../../theme';
import CommentaryBodyText from './CommentaryBodyText';
import { getReaderThemePalette } from '../../utils/readerTheme';
import {
  getReaderLineHeightPx,
  type ReaderLineHeight,
} from '../../utils/readerLineHeight';
import { createInlineCommentaryCardStyles } from './InlineCommentaryCard.styles';

interface InlineCommentaryCardProps {
  item: SefariaCommentaryItem;
  accentColor: string;
  fontSize: number;
  lineHeight?: ReaderLineHeight;
  isSepia?: boolean;
  isDark?: boolean;
  gemaraMatchTexts?: ReadonlyArray<string>;
  searchQuery?: string;
  activeSearchOccurrenceIndex?: number | null;
}

function InlineCommentaryCard({
  item,
  accentColor,
  fontSize,
  lineHeight = 'normal',
  isSepia,
  isDark,
  gemaraMatchTexts,
  searchQuery = '',
  activeSearchOccurrenceIndex = null,
}: InlineCommentaryCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createInlineCommentaryCardStyles(theme), [theme]);

  const { textColor } = getReaderThemePalette(
    isSepia ? 'sepia' : isDark ? 'dark' : 'light',
  );
  const commentaryFontSize = Math.max(13, fontSize - 2);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.commentatorTitle, { color: accentColor }]}>
          {`\u200F${item.titleHe}`}
        </Text>
      </View>
      <CommentaryBodyText
        text={item.he}
        commentator={item.commentator}
        baseStyle={[
          styles.text,
          {
            color: textColor,
            fontSize: commentaryFontSize,
            lineHeight: getReaderLineHeightPx(commentaryFontSize, lineHeight, -0.05),
          },
        ]}
        accentColor={accentColor}
        searchQuery={searchQuery}
        activeOccurrenceIndex={activeSearchOccurrenceIndex}
        gemaraMatchTexts={item.commentator === 'steinsaltz' ? gemaraMatchTexts : undefined}
      />
    </View>
  );
}

export default React.memo(InlineCommentaryCard);
