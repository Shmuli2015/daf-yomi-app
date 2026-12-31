import React from 'react';
import type { SefariaCommentaryItem, SefariaSegment } from '../../services/sefariaTextApi';
import type { SefariaCommentatorKey } from '../../utils/sefariaCommentators';
import type { ReaderLineHeight } from '../../utils/readerLineHeight';
import type { ReaderSegmentActionTarget } from '../../utils/readerSegmentShare';
import type { ContentBlock } from '../../utils/chapterBoundaries';
import ChapterBoundaryMarker from '../ChapterBoundaryMarker';
import SegmentCard from './SegmentCard';
import type { ReaderThemePalette } from '../../utils/readerTheme';
import type { MishnahJoinRole } from '../../utils/mishnahJoin';
import type { AccordionCollapseScroll } from '../../hooks/useAccordionSlide';

export type SefariaBlock = ContentBlock<SefariaSegment>;

interface SefariaBlockItemProps {
  block: SefariaBlock;
  commentaries: SefariaCommentaryItem[];
  fontSize: number;
  lineHeight?: ReaderLineHeight;
  palette: ReaderThemePalette;
  isExpanded: boolean;
  isClosing: boolean;
  onToggleExpand: (index: number) => void;
  onCardHeight?: (index: number, height: number) => void;
  onCommentaryLayout?: (index: number, height: number) => void;
  collapseScroll?: AccordionCollapseScroll;
  markAsMishnah?: boolean;
  mishnahJoinRole?: MishnahJoinRole | null;
  searchQuery?: string;
  isActiveSearchMatch?: boolean;
  isSpeaking?: boolean;
  activeSearchCommentator?: SefariaCommentatorKey | null;
  activeSearchOccurrenceIndex?: number | null;
  gemaraMatchTexts?: ReadonlyArray<string>;
  preferredCommentaryTab?: string | null;
  onSelectPreferredCommentaryTab?: (tabId: string) => void;
  onOpenActions?: (target: ReaderSegmentActionTarget) => void;
}

function areBlockItemPropsEqual(
  prev: SefariaBlockItemProps,
  next: SefariaBlockItemProps,
): boolean {
  if (prev.block !== next.block) return false;
  if (prev.isExpanded !== next.isExpanded) return false;
  if (prev.isClosing !== next.isClosing) return false;
  if (prev.fontSize !== next.fontSize) return false;
  if (prev.lineHeight !== next.lineHeight) return false;
  if (prev.palette !== next.palette) return false;
  if (prev.searchQuery !== next.searchQuery) return false;
  if (prev.isActiveSearchMatch !== next.isActiveSearchMatch) return false;
  if (prev.isSpeaking !== next.isSpeaking) return false;
  if (prev.activeSearchCommentator !== next.activeSearchCommentator) return false;
  if (prev.activeSearchOccurrenceIndex !== next.activeSearchOccurrenceIndex) return false;
  if (prev.markAsMishnah !== next.markAsMishnah) return false;
  if (prev.mishnahJoinRole !== next.mishnahJoinRole) return false;
  if (prev.commentaries !== next.commentaries) return false;
  if (prev.preferredCommentaryTab !== next.preferredCommentaryTab) return false;
  if (prev.onSelectPreferredCommentaryTab !== next.onSelectPreferredCommentaryTab) return false;
  if (prev.onOpenActions !== next.onOpenActions) return false;
  if (prev.onToggleExpand !== next.onToggleExpand) return false;
  if (prev.onCardHeight !== next.onCardHeight) return false;
  if (prev.onCommentaryLayout !== next.onCommentaryLayout) return false;
  if (prev.collapseScroll !== next.collapseScroll) return false;
  if (prev.gemaraMatchTexts !== next.gemaraMatchTexts) return false;
  return true;
}

const SefariaBlockItem = React.memo(function SefariaBlockItem({
  block,
  commentaries,
  fontSize,
  lineHeight,
  palette,
  isExpanded,
  isClosing,
  onToggleExpand,
  onCardHeight,
  onCommentaryLayout,
  collapseScroll,
  markAsMishnah,
  mishnahJoinRole,
  searchQuery,
  isActiveSearchMatch,
  isSpeaking,
  activeSearchCommentator,
  activeSearchOccurrenceIndex,
  gemaraMatchTexts,
  preferredCommentaryTab,
  onSelectPreferredCommentaryTab,
  onOpenActions,
}: SefariaBlockItemProps) {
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
    <SegmentCard
      segment={block.item}
      commentaries={commentaries}
      fontSize={fontSize}
      lineHeight={lineHeight}
      accentColor={palette.accentColor}
      accentLight={palette.accentLight}
      accentBorder={palette.accentBorder}
      commentarySurfaceColor={palette.commentarySurfaceColor}
      isExpanded={isExpanded}
      isClosing={isClosing}
      onToggleExpand={onToggleExpand}
      onCardHeight={onCardHeight}
      onCommentaryLayout={onCommentaryLayout}
      collapseScroll={collapseScroll}
      isSepia={palette.isSepia}
      isDark={palette.isDark}
      markAsMishnah={markAsMishnah}
      mishnahJoinRole={mishnahJoinRole}
      mishnahSurfaceColor={palette.mishnahSurfaceColor}
      searchQuery={searchQuery}
      isActiveSearchMatch={isActiveSearchMatch}
      isSpeaking={isSpeaking}
      activeSearchCommentator={activeSearchCommentator}
      activeSearchOccurrenceIndex={activeSearchOccurrenceIndex}
      gemaraMatchTexts={gemaraMatchTexts}
      preferredCommentaryTab={preferredCommentaryTab}
      onSelectPreferredCommentaryTab={onSelectPreferredCommentaryTab}
      onOpenActions={onOpenActions}
    />
  );
}, areBlockItemPropsEqual);

export default SefariaBlockItem;
