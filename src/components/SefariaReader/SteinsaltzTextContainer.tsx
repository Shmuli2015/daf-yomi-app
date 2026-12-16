import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Platform,
  Text,
  TouchableOpacity,
  View,
  type ListRenderItem,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { type SharedValue } from 'react-native-reanimated';
import SteinsaltzBlockItem, { type SteinsaltzBlock } from './SteinsaltzBlockItem';
import ReaderSkeleton from './ReaderSkeleton';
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
import { useScrollProgress } from '../../hooks/useScrollProgress';
import { scrollReaderTo } from '../../utils/readerScroll';
import { useReaderPosition } from '../../hooks/useReaderPosition';
import type { AutoScrollSpeedLevel } from '../../hooks/useAutoScroll';
import { useModeSyncScroll } from '../../hooks/useModeSyncScroll';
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

  const { scrollViewRef, scrollYRef, showFab, handleScroll, handleScrollBeginDrag, handleContentSizeChange, scrollToTop, scrollToIndex } =
    useScrollProgress({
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

  useEffect(() => {
    if (!activeSearchSegmentId) return;
    const index = blockIndexBySegmentId.get(activeSearchSegmentId);
    if (index == null) return;
    scrollToIndex(index);
  }, [activeSearchOccurrenceIndex, activeSearchSegmentId, blockIndexBySegmentId, scrollToIndex]);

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
      <View style={[styles.centerContainer, { backgroundColor: palette.backgroundColor }]}>
        <Ionicons name="cloud-offline-outline" size={48} color={palette.subTextColor} />
        <Text style={[styles.errorTitle, { color: palette.textColor }]}>לא ניתן לטעון את שטיינזלץ</Text>
        <Text style={[styles.errorSub, { color: palette.subTextColor }]}>{error || 'שגיאה בטעינת ביאור שטיינזלץ'}</Text>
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

  if (paragraphs.length === 0) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: palette.backgroundColor }]}>
        <Ionicons name="reader-outline" size={48} color={palette.subTextColor} />
        <Text style={[styles.errorTitle, { color: palette.textColor }]}>לא נמצא ביאור שטיינזלץ לדף זה</Text>
        <Text style={[styles.errorSub, { color: palette.subTextColor }]}>ניתן לקרוא את הגמרא בטאב גמרא או בחברותא.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: palette.backgroundColor }]}>
      <Animated.FlatList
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
