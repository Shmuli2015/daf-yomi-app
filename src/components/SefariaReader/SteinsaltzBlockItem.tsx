import React, { useMemo } from 'react';
import {
  Pressable,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import type { SefariaCommentaryItem } from '../../services/sefariaTextApi';
import type { ContentBlock } from '../../utils/chapterBoundaries';
import type { ReaderThemePalette } from '../../utils/readerTheme';
import type { MishnahJoinRole } from '../../utils/mishnahJoin';
import {
  getReaderLineHeightPx,
  type ReaderLineHeight,
} from '../../utils/readerLineHeight';
import type { ReaderSegmentActionTarget } from '../../utils/readerSegmentShare';
import { triggerImpact } from '../../utils/haptics';
import ChapterBoundaryMarker from '../ChapterBoundaryMarker';
import CommentaryBodyText from './CommentaryBodyText';

export type SteinsaltzBlock = ContentBlock<SefariaCommentaryItem>;

interface SteinsaltzBlockItemProps {
  block: SteinsaltzBlock;
  fontSize: number;
  lineHeight?: ReaderLineHeight;
  palette: ReaderThemePalette;
  joinRole: MishnahJoinRole | null;
  mishnahJoinStyle: ViewStyle | null;
  paragraphStyle: ViewStyle;
  paragraphTextStyle: TextStyle;
  isActiveSearchMatch: boolean;
  searchQuery: string;
  activeSearchOccurrenceIndex: number | null;
  gemaraMatchTexts: ReadonlyArray<string>;
  onOpenActions?: (target: ReaderSegmentActionTarget) => void;
}

const SteinsaltzBlockItem = React.memo(function SteinsaltzBlockItem({
  block,
  fontSize,
  lineHeight = 'normal',
  palette,
  joinRole,
  mishnahJoinStyle,
  paragraphStyle,
  paragraphTextStyle,
  isActiveSearchMatch,
  searchQuery,
  activeSearchOccurrenceIndex,
  gemaraMatchTexts,
  onOpenActions,
}: SteinsaltzBlockItemProps) {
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

  const handleLongPress = () => {
    if (!onOpenActions) return;
    triggerImpact('medium');
    onOpenActions({ text: block.item.he, sourceLabel: 'שטיינזלץ' });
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
      <CommentaryBodyText
        text={block.item.he}
        commentator="steinsaltz"
        baseStyle={textStyle}
        accentColor={palette.accentColor}
        searchQuery={searchQuery}
        activeOccurrenceIndex={isActiveSearchMatch ? activeSearchOccurrenceIndex : null}
        gemaraMatchTexts={gemaraMatchTexts}
        selectable={!onOpenActions}
      />
    </Pressable>
  );
});

export default SteinsaltzBlockItem;
