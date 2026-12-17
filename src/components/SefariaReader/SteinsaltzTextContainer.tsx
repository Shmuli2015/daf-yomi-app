import React, { useCallback, useEffect, useMemo } from 'react';
import {
  Platform,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import Animated, { type SharedValue } from 'react-native-reanimated';
import SteinsaltzBlockItem, { type SteinsaltzBlock } from './SteinsaltzBlockItem';
import ReaderSkeleton from './ReaderSkeleton';
import ReaderLoadState from './ReaderLoadState';
import ScrollToTopFab from './ScrollToTopFab';
import type { SefariaPageData } from '../../services/sefariaTextApi';
import { insertChapterBoundaries } from '../../utils/chapterBoundaries';
import { collectCommentariesWithIndex } from '../../utils/sefariaCommentators';
import { useTheme } from '../../theme';
import { alignedMishnahSpanFlags } from '../../utils/commentaryEmphasis';
import { mishnahJoinRoles } from '../../utils/mishnahJoin';
import { gemaraTextsAroundSegment } from '../../utils/steinsaltzGemaraEmphasis';
import type { ReaderTheme } from './ReaderToolbar';
import { getReaderThemePalette } from '../../utils/readerTheme';
import { useReaderListController } from '../../hooks/useReaderListController';
import type { AutoScrollSpeedLevel } from '../../hooks/useAutoScroll';
import type { ReaderLineHeight } from '../../utils/readerLineHeight';
import type { ReaderSegmentActionTarget } from '../../utils/readerSegmentShare';
import type { SyncTarget } from '../../utils/readerModeSync';
import { createMishnahJoinStyles } from './mishnahJoin.styles';
import {
  createSteinsaltzTextContainerStyles,
  STEINSALTZ_TEXT_SCROLL_GAP,
} from './SteinsaltzTextContainer.styles';

interface SteinsaltzTextContainerProps {
  data: SefariaPageData | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onReportError?: () => void;
  fontSize: number;
  lineHeight?: ReaderLineHeight;
  readerTheme?: ReaderTheme;
  accentColor: string;
  scrollProgress?: SharedValue<number>;
  initialScrollOffset?: number;
  onScrollOffset?: (offset: number, progress?: number) => void;
  onVisibleAnchorChange?: (segmentIndex: number | null, anchorText: string | null) => void;
  syncTarget?: SyncTarget | null;
  positionKey?: string;
  autoScrollActive?: boolean;
  autoScrollLevel?: AutoScrollSpeedLevel;
  autoScrollPaused?: boolean;
  onAutoScrollPause?: () => void;
  searchQuery?: string;
  activeSearchSegmentId?: string | null;
  activeSearchOccurrenceIndex?: number | null;
  active?: boolean;
  onOpenSegmentActions?: (target: ReaderSegmentActionTarget) => void;
  listFooter?: React.ReactElement;
  fabBottomOffset?: number;
}

const EMPTY_GEMARA_TEXTS: ReadonlyArray<string> = [];

function extractSteinsaltzKey(block: SteinsaltzBlock, index: number): string {
  return block.kind === 'paragraph' ? block.item.ref : `${block.kind}-${index}`;
}

const SteinsaltzTextContainer = React.memo(function SteinsaltzTextContainer({
  data,
  loading,
  error,
  onRetry,
  onReportError,
  fontSize,
  lineHeight = 'normal',
  readerTheme,
  accentColor,
  scrollProgress,
  initialScrollOffset = 0,
  onScrollOffset,
  onVisibleAnchorChange,
  syncTarget = null,
  positionKey,
  autoScrollActive,
  autoScrollLevel,
  autoScrollPaused,
  onAutoScrollPause,
  searchQuery = '',
  activeSearchSegmentId = null,
  activeSearchOccurrenceIndex = null,
  active = true,
  onOpenSegmentActions,
  listFooter,
  fabBottomOffset = 24,
}: SteinsaltzTextContainerProps) {
  const theme = useTheme();
  const styles = useMemo(() => createSteinsaltzTextContainerStyles(theme), [theme]);
  const mishnahJoinStyles = useMemo(
    () => createMishnahJoinStyles(theme, STEINSALTZ_TEXT_SCROLL_GAP),
    [theme],
  );

  const palette = useMemo(
    () => getReaderThemePalette(readerTheme ?? 'light', accentColor),
    [readerTheme, accentColor],
  );
  const paragraphs = useMemo(
    () => (data ? collectCommentariesWithIndex(data.commentaries, 'steinsaltz') : []),
    [data],
  );
  const gemaraMatchTexts = useMemo(
    () => (data ? data.segments.map((segment) => segment.he) : []),
    [data],
  );
  const scopedGemaraByRef = useMemo(() => {
    const map = new Map<string, ReadonlyArray<string>>();
    paragraphs.forEach(({ index, item }) => {
      map.set(item.ref, gemaraTextsAroundSegment(gemaraMatchTexts, index));
    });
    return map;
  }, [gemaraMatchTexts, paragraphs]);
  const blocks = useMemo(
    () => insertChapterBoundaries(paragraphs, data?.chapterEvents ?? []),
    [paragraphs, data?.chapterEvents],
  );

  const segmentIndexByRef = useMemo(() => {
    const map = new Map<string, number>();
    paragraphs.forEach(({ index, item }) => {
      map.set(item.ref, index);
    });
    return map;
  }, [paragraphs]);
  const mishnahMarks = useMemo(
    () =>
      alignedMishnahSpanFlags(
        blocks.map((block) =>
          block.kind === 'paragraph'
            ? { text: block.item.he, segmentIndex: segmentIndexByRef.get(block.item.ref) }
            : null,
        ),
        gemaraMatchTexts,
      ),
    [blocks, gemaraMatchTexts, segmentIndexByRef],
  );
  const mishnahJoins = useMemo(() => mishnahJoinRoles(mishnahMarks), [mishnahMarks]);
  const blockIndexBySegmentId = useMemo(() => {
    const map = new Map<string, number>();
    blocks.forEach((block, index) => {
      if (block.kind === 'paragraph') {
        map.set(block.item.ref, index);
      }
    });
    return map;
  }, [blocks]);

  const segmentIndexByBlock = useMemo(
    () =>
      blocks.map((block) =>
        block.kind === 'paragraph' ? (segmentIndexByRef.get(block.item.ref) ?? null) : null,
      ),
    [blocks, segmentIndexByRef],
  );

  const blockTexts = useMemo(
    () =>
      blocks.map((block, idx) => {
        if (block.kind !== 'paragraph') return null;
        const segIdx = segmentIndexByBlock[idx];
        return (segIdx != null ? gemaraMatchTexts[segIdx] : null) ?? block.item.he;
      }),
    [blocks, gemaraMatchTexts, segmentIndexByBlock],
  );

  const {
    scrollViewRef,
    showFab,
    handleScroll,
    handleScrollBeginDrag,
    handleContentSizeChange,
    scrollToIndex,
    handleScrollToTop,
    viewabilityConfig,
    onViewableItemsChanged,
    handleScrollToIndexFailed,
  } = useReaderListController({
    resetKey: data?.tref || '',
    positionKey,
    blockCount: blocks.length,
    segmentIndexByBlock,
    blockTexts,
    initialScrollOffset,
    scrollProgress,
    onScrollOffset,
    onVisibleAnchorChange,
    syncTarget,
    autoScrollActive,
    autoScrollLevel,
    autoScrollPaused,
    onAutoScrollPause,
    active,
  });

  useEffect(() => {
    if (!activeSearchSegmentId) return;
    const index = blockIndexBySegmentId.get(activeSearchSegmentId);
    if (index == null) return;
    scrollToIndex(index);
  }, [activeSearchOccurrenceIndex, activeSearchSegmentId, blockIndexBySegmentId, scrollToIndex]);

  const listHeader = useMemo(
    () => (
      <View style={[styles.headerBox, { borderBottomColor: palette.borderColor }]}>
        <Text style={[styles.titleHe, { color: palette.accentColor }]}>
          {`שטיינזלץ · ${data?.titleHe ?? ''}`}
        </Text>
      </View>
    ),
    [data?.titleHe, palette.accentColor, palette.borderColor, styles.headerBox, styles.titleHe],
  );

  const renderItem = useCallback<ListRenderItem<SteinsaltzBlock>>(
    ({ item: block, index }) => {
      const joinRole = mishnahJoins[index] ?? null;
      const isParagraph = block.kind === 'paragraph';
      const isActiveSearchMatch = isParagraph && activeSearchSegmentId === block.item.ref;
      const scopedGemaraMatchTexts = isParagraph
        ? scopedGemaraByRef.get(block.item.ref) ?? EMPTY_GEMARA_TEXTS
        : EMPTY_GEMARA_TEXTS;

      return (
        <SteinsaltzBlockItem
          block={block}
          fontSize={fontSize}
          lineHeight={lineHeight}
          palette={palette}
          joinRole={joinRole}
          mishnahJoinStyle={joinRole ? mishnahJoinStyles[joinRole] : null}
          paragraphStyle={styles.paragraph}
          paragraphTextStyle={styles.paragraphText}
          isActiveSearchMatch={isActiveSearchMatch}
          searchQuery={searchQuery}
          activeSearchOccurrenceIndex={isActiveSearchMatch ? activeSearchOccurrenceIndex : null}
          gemaraMatchTexts={scopedGemaraMatchTexts}
          onOpenActions={onOpenSegmentActions}
        />
      );
    },
    [
      activeSearchOccurrenceIndex,
      activeSearchSegmentId,
      fontSize,
      lineHeight,
      mishnahJoinStyles,
      mishnahJoins,
      onOpenSegmentActions,
      palette,
      scopedGemaraByRef,
      searchQuery,
      styles.paragraph,
      styles.paragraphText,
    ],
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: palette.backgroundColor }]}>
        <ReaderSkeleton />
      </View>
    );
  }

  const steinsaltzLoadFailed = Boolean(
    data && paragraphs.length === 0 && data.failedCommentators?.includes('steinsaltz'),
  );

  if (error || !data || steinsaltzLoadFailed) {
    return (
      <ReaderLoadState
        iconName="cloud-offline-outline"
        title="לא ניתן לטעון את שטיינזלץ"
        subtitle={error || 'שגיאה בטעינת ביאור שטיינזלץ'}
        palette={palette}
        onRetry={onRetry}
        onReportError={onReportError}
      />
    );
  }

  if (paragraphs.length === 0) {
    return (
      <ReaderLoadState
        iconName="reader-outline"
        title="לא נמצא ביאור שטיינזלץ לדף זה"
        subtitle="ניתן לקרוא את הגמרא בטאב גמרא או בחברותא."
        palette={palette}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: palette.backgroundColor }]}>
      <Animated.FlatList
        key={positionKey ?? data.tref}
        ref={scrollViewRef as never}
        data={blocks}
        keyExtractor={extractSteinsaltzKey}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBeginDrag}
        onContentSizeChange={handleContentSizeChange}
        scrollEventThrottle={16}
        windowSize={5}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        updateCellsBatchingPeriod={40}
        removeClippedSubviews={Platform.OS === 'android'}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged as never}
        onScrollToIndexFailed={handleScrollToIndexFailed}
      />

      <ScrollToTopFab
        visible={showFab}
        onPress={handleScrollToTop}
        accentColor={palette.accentColor}
        bottomOffset={fabBottomOffset}
      />
    </View>
  );
});

export default SteinsaltzTextContainer;
