import React, { useMemo } from 'react';
import { View, type TextStyle, type ViewStyle } from 'react-native';
import type { ChavrutaBlock, ChavrutaFootnote } from '../../services/chavrutaApi';
import type { ReaderThemePalette } from '../../utils/readerTheme';
import type { MishnahJoinRole } from '../../utils/mishnahJoin';
import ChapterBoundaryMarker from '../ChapterBoundaryMarker';
import ChavrutaBodyText from './ChavrutaBodyText';
import ChavrutaSectionHeader from './ChavrutaSectionHeader';

interface ChavrutaBlockItemProps {
  block: ChavrutaBlock;
  fontSize: number;
  palette: ReaderThemePalette;
  joinRole: MishnahJoinRole | null;
  mishnahJoinStyle: ViewStyle | null;
  paragraphStyle: ViewStyle;
  paragraphTextStyle: TextStyle;
  showNotes: boolean;
  footnotesById: Map<number, ChavrutaFootnote>;
  onPressFootnote: (footnote: ChavrutaFootnote) => void;
  isActiveSearchMatch: boolean;
  searchQuery: string;
  activeSearchOccurrenceIndex: number | null;
}

const ChavrutaBlockItem = React.memo(function ChavrutaBlockItem({
  block,
  fontSize,
  palette,
  joinRole,
  mishnahJoinStyle,
  paragraphStyle,
  paragraphTextStyle,
  showNotes,
  footnotesById,
  onPressFootnote,
  isActiveSearchMatch,
  searchQuery,
  activeSearchOccurrenceIndex,
}: ChavrutaBlockItemProps) {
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

  if (block.kind === 'sectionHeader') {
    return <ChavrutaSectionHeader titleHe={block.titleHe} palette={palette} />;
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
      <ChavrutaBodyText
        text={block.text}
        baseStyle={textStyle}
        fontSize={fontSize}
        accentColor={palette.accentColor}
        showNotes={showNotes}
        footnotesById={footnotesById}
        onPressFootnote={onPressFootnote}
        searchQuery={searchQuery}
        activeOccurrenceIndex={isActiveSearchMatch ? activeSearchOccurrenceIndex : null}
      />
    </View>
  );
});

export default ChavrutaBlockItem;
