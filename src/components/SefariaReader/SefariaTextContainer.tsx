import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  type ListRenderItem,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { type SharedValue } from 'react-native-reanimated';
import type { SefariaPageData } from '../../services/sefariaTextApi';
import SefariaBlockItem, { type SefariaBlock } from './SefariaBlockItem';
import ReaderSkeleton from './ReaderSkeleton';
import ScrollToTopFab from './ScrollToTopFab';
import CommentaryLoadBanner from './CommentaryLoadBanner';
import type { ReaderTheme } from './ReaderToolbar';
import { getReaderThemePalette } from '../../utils/readerTheme';
import { useTheme } from '../../theme';
import { mishnahSpanFlags } from '../../utils/commentaryEmphasis';
import { mishnahJoinRoles } from '../../utils/mishnahJoin';
import { insertChapterBoundaries } from '../../utils/chapterBoundaries';
import { classicCommentatorKeysForTref, filterCommentaries } from '../../utils/sefariaCommentators';
import { gemaraTextsAroundSegment } from '../../utils/steinsaltzGemaraEmphasis';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import { scrollReaderTo } from '../../utils/readerScroll';
import { useReaderPosition } from '../../hooks/useReaderPosition';
import { useCommentaryCollapseScroll } from '../../hooks/useCommentaryCollapseScroll';
import { useModeSyncScroll } from '../../hooks/useModeSyncScroll';
import type { AutoScrollSpeedLevel } from '../../hooks/useAutoScroll';
import type { ReaderLineHeight } from '../../utils/readerLineHeight';
import type { ReaderSegmentActionTarget } from '../../utils/readerSegmentShare';
import { parseCommentarySearchSegmentId } from '../../utils/readerSearchSegments';
import type { SyncTarget } from '../../utils/readerModeSync';
import { triggerImpact } from '../../utils/haptics';
import {
  createSefariaTextContainerStyles,
  SEFARIA_TEXT_SCROLL_GAP,
} from './SefariaTextContainer.styles';

const EMPTY_COMMENTARIES: never[] = [];
const EMPTY_GEMARA_TEXTS: ReadonlyArray<string> = [];

export function extractBlockKey(block: SefariaBlock, index: number): string {
  return block.kind === 'paragraph' ? `segment-${block.item.index}` : `${block.kind}-${index}`;
}

interface SefariaTextContainerProps {
  data: SefariaPageData | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onReportError?: () => void;
  fontSize: number;
  lineHeight?: ReaderLineHeight;
  readerTheme?: ReaderTheme;
  accentColor: string;
  classicTabLabel?: string;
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
  preferredCommentaryTab?: string | null;
  onSelectPreferredCommentaryTab?: (tabId: string) => void;
  onOpenSegmentActions?: (target: ReaderSegmentActionTarget) => void;
  listFooter?: React.ReactElement;
  fabBottomOffset?: number;
}

const SefariaTextContainer = React.memo(function SefariaTextContainer({
  data,
  loading,
  error,
  onRetry,
  onReportError,
  fontSize,
  lineHeight = 'normal',
  readerTheme,
  accentColor,
  classicTabLabel = 'גמרא',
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
  preferredCommentaryTab = null,
  onSelectPreferredCommentaryTab,
  onOpenSegmentActions,
  listFooter,
  fabBottomOffset = 24,
}: SefariaTextContainerProps) {
  const theme = useTheme();
  const styles = useMemo(() => createSefariaTextContainerStyles(theme), [theme]);
  const [expandedIndices, setExpandedIndices] = useState<Set<number>>(new Set());
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const expandedIndicesRef = useRef(expandedIndices);
  expandedIndicesRef.current = expandedIndices;
  const headerHeightRef = useRef(0);
  const itemHeightsRef = useRef(new Map<number, number>());

  const {
    scrollViewRef,
    scrollYRef,
    showFab,
    handleScroll,
    handleScrollBeginDrag,
    handleContentSizeChange,
    scrollToTop,
    scrollToIndex,
  } = useScrollProgress({
    progressShared: scrollProgress,
    resetKey: data?.tref || '',
    initialOffset: initialScrollOffset,
    onOffsetChange: onScrollOffset,
    autoScrollActive,
    autoScrollLevel,
    autoScrollPaused,
    onAutoScrollPause,
    isActive: active,
  });

  useEffect(() => {
    setBannerDismissed(false);
    setExpandedIndices(new Set());
    itemHeightsRef.current.clear();
  }, [data?.tref]);

  const { registerCardLayout, registerCommentaryHeight, beginCollapse, collapseScroll, closingIndex } =
    useCommentaryCollapseScroll({
      scrollViewRef,
      scrollYRef,
      resetKey: data?.tref || '',
    });

  const classicCommentaries = useMemo(
    () =>
      data
        ? filterCommentaries(data.commentaries, classicCommentatorKeysForTref(data.tref))
        : {},
    [data],
  );

  const scopedGemaraByIndex = useMemo(() => {
    const map = new Map<number, ReadonlyArray<string>>();
    if (!data?.segments?.length) return map;
    const allGemara = data.segments.map((segment) => segment.he);
    data.segments.forEach((segment, arrayIndex) => {
      map.set(segment.index, gemaraTextsAroundSegment(allGemara, arrayIndex));
    });
    return map;
  }, [data?.segments]);

  const blocks = useMemo(
    () =>
      insertChapterBoundaries(
        (data?.segments ?? []).map((segment) => ({ index: segment.index, item: segment })),
        data?.chapterEvents ?? [],
      ),
    [data?.segments, data?.chapterEvents],
  );

  const { clearSavedPosition, reportVisibleIndex } = useReaderPosition({
    positionKey,
    scrollViewRef,
    scrollYRef,
    skipRestore: initialScrollOffset > 1 || Boolean(syncTarget),
    scrollToIndex,
    itemCount: blocks.length,
  });

  const handleScrollToTop = useCallback(() => {
    clearSavedPosition();
    scrollToTop();
  }, [clearSavedPosition, scrollToTop]);

  const mishnahMarks = useMemo(
    () => mishnahSpanFlags(blocks.map((block) => (block.kind === 'paragraph' ? block.item.he : null))),
    [blocks],
  );
  const mishnahJoins = useMemo(() => mishnahJoinRoles(mishnahMarks), [mishnahMarks]);

  const nextSegmentIndexByIndex = useMemo(() => {
    const map = new Map<number, number>();
    const segmentIndices: number[] = [];
    for (const block of blocks) {
      if (block.kind === 'paragraph') {
        segmentIndices.push(block.item.index);
      }
    }
    for (let i = 0; i < segmentIndices.length - 1; i += 1) {
      map.set(segmentIndices[i], segmentIndices[i + 1]);
    }
    return map;
  }, [blocks]);

  const nextSegmentIndexByIndexRef = useRef(nextSegmentIndexByIndex);
  nextSegmentIndexByIndexRef.current = nextSegmentIndexByIndex;

  const blockIndexBySegmentIndex = useMemo(() => {
    const map = new Map<number, number>();
    blocks.forEach((block, index) => {
      if (block.kind === 'paragraph') {
        map.set(block.item.index, index);
      }
    });
    return map;
  }, [blocks]);

  const calculateCardY = useCallback(
    (targetSegmentIndex: number) => {
      const targetBlockIndex = blockIndexBySegmentIndex.get(targetSegmentIndex);
      if (targetBlockIndex == null) return null;
      let y = headerHeightRef.current;
      for (let i = 0; i < targetBlockIndex; i += 1) {
        const block = blocks[i];
        const blockHeight =
          block.kind === 'paragraph'
            ? itemHeightsRef.current.get(block.item.index) ?? 60
            : 48;
        y += blockHeight + SEFARIA_TEXT_SCROLL_GAP;
      }
      return y;
    },
    [blockIndexBySegmentIndex, blocks],
  );

  const handleToggleExpand = useCallback(
    (index: number) => {
      if (expandedIndicesRef.current.has(index)) {
        const y = calculateCardY(index);
        const height = itemHeightsRef.current.get(index) ?? 60;
        if (y != null) {
          registerCardLayout(index, y, height);
        }
        beginCollapse(index, nextSegmentIndexByIndexRef.current.get(index) ?? null);
      }
      setExpandedIndices((prev) => {
        const next = new Set(prev);
        if (next.has(index)) {
          next.delete(index);
        } else {
          next.add(index);
        }
        return next;
      });
    },
    [beginCollapse, calculateCardY, registerCardLayout],
  );

  const handleCardHeight = useCallback((index: number, height: number) => {
    itemHeightsRef.current.set(index, height);
  }, []);

  const classicFailedCommentators = useMemo(() => {
    if (!data?.failedCommentators?.length) return [];
    const classicKeys = new Set(classicCommentatorKeysForTref(data.tref));
    return data.failedCommentators.filter((key) => classicKeys.has(key));
  }, [data]);

  const showCommentaryBanner = classicFailedCommentators.length > 0 && !bannerDismissed;

  const handleCommentaryLayout = useCallback(
    (index: number, height: number) => {
      registerCommentaryHeight(index, height);
    },
    [registerCommentaryHeight],
  );

  const palette = useMemo(
    () => getReaderThemePalette(readerTheme ?? 'light', accentColor),
    [readerTheme, accentColor],
  );

  const blockIndexBySegmentId = useMemo(() => {
    const map = new Map<string, number>();
    blocks.forEach((block, index) => {
      if (block.kind === 'paragraph') {
        map.set(String(block.item.index), index);
      }
    });
    return map;
  }, [blocks]);

  const segmentIndexByBlock = useMemo(
    () => blocks.map((block) => (block.kind === 'paragraph' ? block.item.index : null)),
    [blocks],
  );

  const blockTexts = useMemo(
    () => blocks.map((block) => (block.kind === 'paragraph' ? block.item.he : null)),
    [blocks],
  );

  const commentableSegmentIndices = useMemo(() => {
    const indices: number[] = [];
    for (const block of blocks) {
      if (block.kind === 'paragraph' && (classicCommentaries[block.item.index]?.length ?? 0) > 0) {
        indices.push(block.item.index);
      }
    }
    return indices;
  }, [blocks, classicCommentaries]);

  const allCommentariesExpanded =
    commentableSegmentIndices.length > 0 &&
    commentableSegmentIndices.every((segIdx) => expandedIndices.has(segIdx));

  const handleToggleExpandAll = useCallback(() => {
    triggerImpact('light');
    if (allCommentariesExpanded) {
      setExpandedIndices(new Set());
      return;
    }
    setExpandedIndices(new Set(commentableSegmentIndices));
  }, [allCommentariesExpanded, commentableSegmentIndices]);

  const parsedCommentarySearch = useMemo(
    () => parseCommentarySearchSegmentId(activeSearchSegmentId),
    [activeSearchSegmentId],
  );

  useEffect(() => {
    if (!activeSearchSegmentId) return;
    if (parsedCommentarySearch) {
      setExpandedIndices((prev) => {
        if (prev.has(parsedCommentarySearch.segmentIndex)) return prev;
        const next = new Set(prev);
        next.add(parsedCommentarySearch.segmentIndex);
        return next;
      });
      const index = blockIndexBySegmentId.get(String(parsedCommentarySearch.segmentIndex));
      if (index != null) {
        scrollToIndex(index);
      }
      return;
    }
    const index = blockIndexBySegmentId.get(activeSearchSegmentId);
    if (index == null) return;
    scrollToIndex(index);
  }, [
    activeSearchOccurrenceIndex,
    activeSearchSegmentId,
    blockIndexBySegmentId,
    parsedCommentarySearch,
    scrollToIndex,
  ]);

  useModeSyncScroll({
    active,
    syncTarget,
    blockCount: blocks.length,
    segmentIndexByBlock,
    blockTexts,
    scrollToIndex,
  });

  const reportVisibleIndexRef = useRef(reportVisibleIndex);
  reportVisibleIndexRef.current = reportVisibleIndex;
  const onVisibleAnchorChangeRef = useRef(onVisibleAnchorChange);
  onVisibleAnchorChangeRef.current = onVisibleAnchorChange;
  const segmentIndexByBlockRef = useRef(segmentIndexByBlock);
  segmentIndexByBlockRef.current = segmentIndexByBlock;
  const blockTextsRef = useRef(blockTexts);
  blockTextsRef.current = blockTexts;
  const activeRef = useRef(active);
  activeRef.current = active;
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 35 }).current;
  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ index?: number | null; isViewable: boolean }> }) => {
      const top = viewableItems.find((item) => item.isViewable && typeof item.index === 'number');
      if (top && typeof top.index === 'number') {
        reportVisibleIndexRef.current(top.index);
        if (activeRef.current) {
          const segIdx = segmentIndexByBlockRef.current[top.index] ?? null;
          const anchorText = blockTextsRef.current[top.index] ?? null;
          if (segIdx != null || anchorText) {
            onVisibleAnchorChangeRef.current?.(segIdx, anchorText);
          }
        }
      }
    },
  ).current;

  const handleScrollToIndexFailed = useCallback(
    (info: { index: number; averageItemLength: number }) => {
      scrollReaderTo(scrollViewRef.current, info.averageItemLength * info.index, false);
      setTimeout(() => scrollToIndex(info.index, 24, false), 60);
    },
    [scrollToIndex, scrollViewRef],
  );

  const listHeader = useMemo(
    () => (
      <View
        onLayout={(event) => {
          headerHeightRef.current = event.nativeEvent.layout.height;
        }}
      >
        <View style={[styles.headerBox, { borderBottomColor: palette.borderColor }]}>
          <Text style={[styles.titleHe, { color: palette.accentColor }]}>{data?.titleHe ?? ''}</Text>
          {commentableSegmentIndices.length > 0 ? (
            <TouchableOpacity
              style={[styles.expandAllBtn, { backgroundColor: palette.accentLight }]}
              onPress={handleToggleExpandAll}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={
                allCommentariesExpanded ? 'סגור את כל המפרשים' : 'פתח את כל המפרשים'
              }
            >
              <Ionicons
                name={allCommentariesExpanded ? 'chevron-up-outline' : 'chatbubbles-outline'}
                size={13}
                color={palette.accentColor}
              />
              <Text style={[styles.expandAllText, { color: palette.accentColor }]}>
                {allCommentariesExpanded ? 'סגור מפרשים' : 'פתח את כל המפרשים'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
        {showCommentaryBanner ? (
          <CommentaryLoadBanner
            onRetry={onRetry}
            onDismiss={() => setBannerDismissed(true)}
          />
        ) : null}
      </View>
    ),
    [
      allCommentariesExpanded,
      commentableSegmentIndices.length,
      data?.titleHe,
      handleToggleExpandAll,
      onRetry,
      palette.accentColor,
      palette.accentLight,
      palette.borderColor,
      showCommentaryBanner,
      styles.expandAllBtn,
      styles.expandAllText,
      styles.headerBox,
      styles.titleHe,
    ],
  );

  const renderStateRef = useRef({
    expandedIndices,
    closingIndex,
    activeSearchSegmentId,
    activeSearchOccurrenceIndex,
    searchQuery,
  });
  renderStateRef.current = {
    expandedIndices,
    closingIndex,
    activeSearchSegmentId,
    activeSearchOccurrenceIndex,
    searchQuery,
  };

  const renderExtraData = useMemo(
    () => [
      expandedIndices,
      closingIndex,
      activeSearchSegmentId,
      activeSearchOccurrenceIndex,
      searchQuery,
    ],
    [
      expandedIndices,
      closingIndex,
      activeSearchSegmentId,
      activeSearchOccurrenceIndex,
      searchQuery,
    ],
  );

  const renderItem = useCallback<ListRenderItem<SefariaBlock>>(
    ({ item: block, index }) => {
      const state = renderStateRef.current;
      const isParagraph = block.kind === 'paragraph';
      const segmentIndex = isParagraph ? block.item.index : -1;
      const commList = isParagraph
        ? classicCommentaries[segmentIndex] ?? EMPTY_COMMENTARIES
        : EMPTY_COMMENTARIES;
      const scopedGemara = isParagraph
        ? scopedGemaraByIndex.get(segmentIndex) ?? EMPTY_GEMARA_TEXTS
        : EMPTY_GEMARA_TEXTS;
      const isExpanded = isParagraph && state.expandedIndices.has(segmentIndex);
      const isClosing = isParagraph && state.closingIndex === segmentIndex;
      const isActiveSearchMatch =
        isParagraph && state.activeSearchSegmentId === String(segmentIndex);
      const activeSearchCommentator =
        isParagraph &&
        parsedCommentarySearch &&
        parsedCommentarySearch.segmentIndex === segmentIndex
          ? parsedCommentarySearch.commentator
          : null;

      return (
        <SefariaBlockItem
          block={block}
          commentaries={commList}
          fontSize={fontSize}
          lineHeight={lineHeight}
          palette={palette}
          isExpanded={isExpanded}
          isClosing={isClosing}
          onToggleExpand={handleToggleExpand}
          onCardHeight={handleCardHeight}
          onCommentaryLayout={handleCommentaryLayout}
          collapseScroll={collapseScroll}
          markAsMishnah={mishnahMarks[index]}
          mishnahJoinRole={mishnahJoins[index]}
          searchQuery={state.searchQuery}
          isActiveSearchMatch={isActiveSearchMatch}
          activeSearchCommentator={activeSearchCommentator}
          activeSearchOccurrenceIndex={
            isActiveSearchMatch || activeSearchCommentator
              ? state.activeSearchOccurrenceIndex
              : null
          }
          gemaraMatchTexts={scopedGemara}
          preferredCommentaryTab={preferredCommentaryTab}
          onSelectPreferredCommentaryTab={onSelectPreferredCommentaryTab}
          onOpenActions={onOpenSegmentActions}
        />
      );
    },
    [
      classicCommentaries,
      collapseScroll,
      fontSize,
      handleCardHeight,
      handleCommentaryLayout,
      handleToggleExpand,
      lineHeight,
      mishnahJoins,
      mishnahMarks,
      onOpenSegmentActions,
      onSelectPreferredCommentaryTab,
      palette,
      parsedCommentarySearch,
      preferredCommentaryTab,
      scopedGemaraByIndex,
    ],
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: palette.backgroundColor }]}>
        <ReaderSkeleton showCommentaryBadges />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: palette.backgroundColor }]}>
        <Ionicons name="cloud-offline-outline" size={48} color={palette.subTextColor} />
        <Text style={[styles.errorTitle, { color: palette.textColor }]}>לא ניתן לטעון את הטקסט</Text>
        <Text style={[styles.errorSub, { color: palette.subTextColor }]}>
          {error || 'שגיאה בטעינת הטקסט'}
        </Text>
        <TouchableOpacity
          style={[styles.retryBtn, { backgroundColor: palette.accentColor }]}
          onPress={onRetry}
          activeOpacity={0.8}
        >
          <Text style={styles.retryBtnText}>נסה שוב</Text>
        </TouchableOpacity>
        {onReportError ? (
          <TouchableOpacity
            style={[styles.reportBtn, { borderColor: palette.accentColor }]}
            onPress={onReportError}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="דיווח על התקלה"
          >
            <Text style={[styles.reportBtnText, { color: palette.accentColor }]}>
              דיווח על התקלה
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }

  if (data.segments.length === 0) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: palette.backgroundColor }]}>
        <Ionicons name="book-outline" size={48} color={palette.subTextColor} />
        <Text style={[styles.errorTitle, { color: palette.textColor }]}>לא נמצא טקסט גמרא לדף זה</Text>
        <Text style={[styles.errorSub, { color: palette.subTextColor }]}>
          ניתן לנסות טאב אחר, או דף אחר במסכת.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: palette.backgroundColor }]}>
      <Animated.FlatList
        ref={scrollViewRef as never}
        data={blocks}
        extraData={renderExtraData}
        keyExtractor={extractBlockKey}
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

export default SefariaTextContainer;
