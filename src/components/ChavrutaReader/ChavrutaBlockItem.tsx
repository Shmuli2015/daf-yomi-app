import React, { useMemo } from 'react';
import {
  Pressable,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import type { ChavrutaBlock, ChavrutaFootnote } from '../../services/chavrutaApi';
import type { ReaderThemePalette } from '../../utils/readerTheme';
import type { MishnahJoinRole } from '../../utils/mishnahJoin';
import {
  getReaderLineHeightPx,
  type ReaderLineHeight,
} from '../../utils/readerLineHeight';
import type { ReaderSegmentActionTarget } from '../../utils/readerSegmentShare';
import { triggerImpact } from '../../utils/haptics';
import ChapterBoundaryMarker from '../ChapterBoundaryMarker';
import ChavrutaBodyText from './ChavrutaBodyText';
import ChavrutaSectionHeader from './ChavrutaSectionHeader';

interface ChavrutaBlockItemProps {
  block: ChavrutaBlock;
  fontSize: number;
  lineHeight?: ReaderLineHeight;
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
  onOpenActions?: (target: ReaderSegmentActionTarget) => void;
}

const ChavrutaBlockItem = React.memo(function ChavrutaBlockItem({
  block,
  fontSize,
  lineHeight = 'normal',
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
  onOpenActions,
}: ChavrutaBlockItemProps) {
  const textStyle = useMemo(
    () => [
      paragraphTextStyle,
      {
        color: palette.textColor,
        fontSize,
        lineHeight: getReaderLineHeightPx(fontSize, lineHeight, 0.05),
      },
    ],
    [fontSize, lineHeight, palette.textColor, paragraphTextStyle],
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

  const handleLongPress = () => {
    if (!onOpenActions) return;
    triggerImpact('medium');
    onOpenActions({ text: block.text, sourceLabel: 'חברותא' });
  };

  return (
    <Pressable
      onLongPress={onOpenActions ? handleLongPress : undefined}
      delayLongPress={400}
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
        selectable={!onOpenActions}
      />
    </Pressable>
  );
});

export default ChavrutaBlockItem;
