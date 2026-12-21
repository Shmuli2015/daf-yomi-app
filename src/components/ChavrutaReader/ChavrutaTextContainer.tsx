import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Text,
  TouchableOpacity,
  View,
  type ListRenderItem,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { type SharedValue } from 'react-native-reanimated';
import ReaderSkeleton from '../SefariaReader/ReaderSkeleton';
import ScrollToTopFab from '../SefariaReader/ScrollToTopFab';
import type { ReaderTheme } from '../SefariaReader/ReaderToolbar';
import { getReaderThemePalette } from '../../utils/readerTheme';
import { useTheme } from '../../theme';
import type { ChavrutaBlock, ChavrutaFootnote, ChavrutaPageData } from '../../services/chavrutaApi';
import { mishnahJoinRoles } from '../../utils/mishnahJoin';
import { chavrutaMishnahFlags } from '../../utils/parseChavrutaHtml';
import ChavrutaBlockItem from './ChavrutaBlockItem';
import ChavrutaFootnoteSheet from './ChavrutaFootnoteSheet';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import { scrollReaderTo } from '../../utils/readerScroll';
import { useReaderPosition } from '../../hooks/useReaderPosition';
import type { AutoScrollSpeedLevel } from '../../hooks/useAutoScroll';
import { useModeSyncScroll } from '../../hooks/useModeSyncScroll';
import type { ReaderLineHeight } from '../../utils/readerLineHeight';
import type { ReaderSegmentActionTarget } from '../../utils/readerSegmentShare';
import { extractChavrutaGemaraText, type SyncTarget } from '../../utils/readerModeSync';
import { createMishnahJoinStyles } from '../SefariaReader/mishnahJoin.styles';
import {
  CHAVRUTA_TEXT_SCROLL_GAP,
  createChavrutaTextContainerStyles,
} from './ChavrutaTextContainer.styles';

interface ChavrutaTextContainerProps {
  data: ChavrutaPageData | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onReportError?: () => void;
  fontSize: number;
  lineHeight?: ReaderLineHeight;
  showNotes: boolean;
  readerTheme?: ReaderTheme;
  accentColor?: string;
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

function extractChavrutaKey(block: ChavrutaBlock, index: number): string {
  return block.kind === 'paragraph' ? `p-${index}` : `${block.kind}-${index}`;
}

const ChavrutaTextContainer = React.memo(function ChavrutaTextContainer({
  data,
  loading,
  error,
  onRetry,
  onReportError,
  fontSize,
  lineHeight = 'normal',
  showNotes,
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
}: ChavrutaTextContainerProps) {
  const theme = useTheme();
  const palette = useMemo(
    () => getReaderThemePalette(readerTheme ?? 'light', accentColor),
    [readerTheme, accentColor],
  );
  const styles = useMemo(
    () => createChavrutaTextContainerStyles(theme, palette),
    [theme, palette],
  );
  const mishnahJoinStyles = useMemo(
    () => createMishnahJoinStyles(theme, CHAVRUTA_TEXT_SCROLL_GAP),
    [theme],
  );
  const [activeFootnoteIndex, setActiveFootnoteIndex] = useState<number | null>(null);

  const resetKey = `${data?.masechetEn || ''}-${data?.dafNum || ''}-${data?.amud || ''}`;
  const { scrollViewRef, scrollYRef, showFab, handleScroll, handleScrollBeginDrag, handleContentSizeChange, scrollToTop, scrollToIndex } =
    useScrollProgress({
      progressShared: scrollProgress,
      resetKey,
      initialOffset: initialScrollOffset,
      onOffsetChange: onScrollOffset,
      autoScrollActive,
      autoScrollLevel,
      autoScrollPaused,
      onAutoScrollPause,
      isActive: active,
    });

  const footnotesById = useMemo(
    () => new Map((data?.footnotes ?? []).map((footnote) => [footnote.id, footnote])),
    [data?.footnotes],
  );

  const renderBlocks = useMemo<ChavrutaBlock[]>(() => {
    if (data?.blocks && data.blocks.length > 0) return data.blocks;
    return (data?.paragraphs ?? []).map((paragraph) => ({ kind: 'paragraph' as const, ...paragraph }));
  }, [data?.blocks, data?.paragraphs]);

  const { clearSavedPosition, reportVisibleIndex } = useReaderPosition({
    positionKey,
    scrollViewRef,
    scrollYRef,
    skipRestore: initialScrollOffset > 1 || Boolean(syncTarget),
    scrollToIndex,
    itemCount: renderBlocks.length,
  });

  const handleScrollToTop = useCallback(() => {
    clearSavedPosition();
    scrollToTop();
  }, [clearSavedPosition, scrollToTop]);

  const mishnahFlags = useMemo(() => chavrutaMishnahFlags(renderBlocks), [renderBlocks]);
  const mishnahJoins = useMemo(() => mishnahJoinRoles(mishnahFlags), [mishnahFlags]);

  const openFootnote = useCallback((footnote: ChavrutaFootnote) => {
    const footnotes = data?.footnotes ?? [];
    const index = footnotes.findIndex((item) => item.id === footnote.id);
    setActiveFootnoteIndex(index >= 0 ? index : null);
  }, [data?.footnotes]);

  useEffect(() => {
    setActiveFootnoteIndex(null);
  }, [data?.masechetEn, data?.dafNum, data?.amud, showNotes]);

  useEffect(() => {
    if (!activeSearchSegmentId?.startsWith('p-')) return;
    const index = Number(activeSearchSegmentId.slice(2));
    if (Number.isNaN(index)) return;
    scrollToIndex(index);
  }, [activeSearchOccurrenceIndex, activeSearchSegmentId, scrollToIndex]);

  const blockTexts = useMemo(
    () =>
      renderBlocks.map((block) =>
        block.kind === 'paragraph' ? extractChavrutaGemaraText(block.text) : null,
      ),
    [renderBlocks],
  );

  useModeSyncScroll({
    active,
    syncTarget,
    blockCount: renderBlocks.length,
    blockTexts,
    scrollToIndex,
  });

  const reportVisibleIndexRef = useRef(reportVisibleIndex);
  reportVisibleIndexRef.current = reportVisibleIndex;
  const onVisibleAnchorChangeRef = useRef(onVisibleAnchorChange);
  onVisibleAnchorChangeRef.current = onVisibleAnchorChange;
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
          const anchorText = blockTextsRef.current[top.index] ?? null;
          if (anchorText) {
            onVisibleAnchorChangeRef.current?.(null, anchorText);
          }
        }
      }
    },
  ).current;

  const scrollRetryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (scrollRetryTimerRef.current) {
        clearTimeout(scrollRetryTimerRef.current);
        scrollRetryTimerRef.current = null;
      }
    };
  }, []);

  const handleScrollToIndexFailed = useCallback(
    (info: { index: number; averageItemLength: number }) => {
      scrollReaderTo(scrollViewRef.current, info.averageItemLength * info.index, false);
      if (scrollRetryTimerRef.current) {
        clearTimeout(scrollRetryTimerRef.current);
      }
      scrollRetryTimerRef.current = setTimeout(() => {
        scrollRetryTimerRef.current = null;
        scrollToIndex(info.index, 24, false);
      }, 60);
    },
    [scrollToIndex, scrollViewRef],
  );

  const listHeader = useMemo(
    () => (
      <View style={styles.headerBox}>
        <Text style={styles.titleHe}>{`חברותא · ${data?.titleHe ?? ''}`}</Text>
      </View>
    ),
    [data?.titleHe, styles.headerBox, styles.titleHe],
  );

  const renderItem = useCallback<ListRenderItem<ChavrutaBlock>>(
    ({ item: block, index }) => {
      const joinRole = mishnahJoins[index] ?? null;
      const segmentId = `p-${index}`;
      const isActiveSearchMatch = block.kind === 'paragraph' && activeSearchSegmentId === segmentId;

      return (
        <ChavrutaBlockItem
          block={block}
          fontSize={fontSize}
          lineHeight={lineHeight}
          palette={palette}
          joinRole={joinRole}
          mishnahJoinStyle={joinRole ? mishnahJoinStyles[joinRole] : null}
          paragraphStyle={styles.paragraph}
          paragraphTextStyle={styles.paragraphText}
          showNotes={showNotes}
          footnotesById={footnotesById}
          onPressFootnote={openFootnote}
          isActiveSearchMatch={isActiveSearchMatch}
          searchQuery={searchQuery}
          activeSearchOccurrenceIndex={isActiveSearchMatch ? activeSearchOccurrenceIndex : null}
          onOpenActions={onOpenSegmentActions}
        />
      );
    },
    [
      activeSearchOccurrenceIndex,
      activeSearchSegmentId,
      fontSize,
      footnotesById,
      lineHeight,
      mishnahJoinStyles,
      mishnahJoins,
      onOpenSegmentActions,
      openFootnote,
      palette,
      searchQuery,
      showNotes,
      styles.paragraph,
      styles.paragraphText,
    ],
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ReaderSkeleton />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="people-outline" size={48} color={theme.colors.textMuted} />
        <Text style={styles.errorTitle}>לא ניתן לטעון את חברותא</Text>
        <Text style={styles.errorSub}>{error || 'שגיאה בטעינת ביאור חברותא'}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={onRetry} activeOpacity={0.8}>
          <Text style={styles.retryBtnText}>נסה שוב</Text>
        </TouchableOpacity>
        {onReportError ? (
          <TouchableOpacity
            style={styles.reportBtn}
            onPress={onReportError}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="דיווח על התקלה"
          >
            <Text style={styles.reportBtnText}>דיווח על התקלה</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }

  if (renderBlocks.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="people-outline" size={48} color={theme.colors.textMuted} />
        <Text style={styles.errorTitle}>לא נמצא ביאור חברותא לדף זה</Text>
        <Text style={styles.errorSub}>ניתן לקרוא את הגמרא בטאב גמרא או בשטיינזלץ.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.FlatList
        key={positionKey ?? data?.titleHe ?? 'chavruta'}
        ref={scrollViewRef as never}
        data={renderBlocks}
        keyExtractor={extractChavrutaKey}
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

      <ChavrutaFootnoteSheet
        footnote={
          activeFootnoteIndex == null ? null : data.footnotes?.[activeFootnoteIndex] ?? null
        }
        onClose={() => setActiveFootnoteIndex(null)}
      />
    </View>
  );
});

export default ChavrutaTextContainer;
