import React, { useMemo } from 'react';
import { View, type TextStyle, type ViewStyle } from 'react-native';
import type { SefariaCommentaryItem } from '../../services/sefariaTextApi';
import type { ContentBlock } from '../../utils/chapterBoundaries';
import type { ReaderThemePalette } from '../../utils/readerTheme';
import type { MishnahJoinRole } from '../../utils/mishnahJoin';
import ChapterBoundaryMarker from '../ChapterBoundaryMarker';
import CommentaryBodyText from './CommentaryBodyText';

export type SteinsaltzBlock = ContentBlock<SefariaCommentaryItem>;

interface SteinsaltzBlockItemProps {
  block: SteinsaltzBlock;
  fontSize: number;
  palette: ReaderThemePalette;
  joinRole: MishnahJoinRole | null;
  mishnahJoinStyle: ViewStyle | null;
  paragraphStyle: ViewStyle;
  paragraphTextStyle: TextStyle;
  isActiveSearchMatch: boolean;
  searchQuery: string;
  activeSearchOccurrenceIndex: number | null;
  gemaraMatchTexts: ReadonlyArray<string>;
}

const SteinsaltzBlockItem = React.memo(function SteinsaltzBlockItem({
  block,
  fontSize,
  palette,
  joinRole,
  mishnahJoinStyle,
  paragraphStyle,
  paragraphTextStyle,
  isActiveSearchMatch,
  searchQuery,
  activeSearchOccurrenceIndex,
  gemaraMatchTexts,
}: SteinsaltzBlockItemProps) {
  const textStyle = useMemo(
    () => [
      paragraphTextStyle,
      {
        color: palette.textColor,
        fontSize,
        lineHeight: Math.round(fontSize * 1.7),
      },
    ],
    [fontSize, palette.textColor, paragraphTextStyle],
  );

  if (block.kind === 'chapterStart') {
    return (
      <ChapterBoundaryMarker
        kind="start"
        titleHe={block.titleHe}
        chapterNumber={block.chapterNumber}
        palette={palette}
      />
    );
  }

  if (block.kind === 'chapterEnd') {
    return (
      <ChapterBoundaryMarker
        kind="end"
        titleHe={block.titleHe}
        isMasechetEnd={block.isMasechetEnd}
        masechetHe={block.masechetHe}
        palette={palette}
      />
    );
  }

  return (
    <View
      style={[
        paragraphStyle,
        joinRole && mishnahJoinStyle
          ? [mishnahJoinStyle, { backgroundColor: palette.mishnahSurfaceColor }]
          : null,
        isActiveSearchMatch ? { backgroundColor: palette.accentLight } : null,
      ]}
    >
      <CommentaryBodyText
        text={block.item.he}
        commentator="steinsaltz"
        baseStyle={textStyle}
        accentColor={palette.accentColor}
        searchQuery={searchQuery}
        activeOccurrenceIndex={isActiveSearchMatch ? activeSearchOccurrenceIndex : null}
        gemaraMatchTexts={gemaraMatchTexts}
      />
    </View>
  );
});

export default SteinsaltzBlockItem;
