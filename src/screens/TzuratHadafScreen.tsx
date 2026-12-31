import React, { useCallback, useEffect, useMemo } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import ConfettiCannon from 'react-native-confetti-cannon';
import { useSharedValue } from 'react-native-reanimated';
import TzuratHeader from '../components/TzuratHadaf/TzuratHeader';
import TzuratNavigationBar from '../components/TzuratHadaf/TzuratNavigationBar';
import FullscreenExitButton from '../components/TzuratHadaf/FullscreenExitButton';
import TzuratStopPointToast from '../components/TzuratHadaf/TzuratStopPointToast';
import TzuratHadafModals from '../components/TzuratHadaf/TzuratHadafModals';
import Toast from '../components/Toast';
import ReaderToolbar from '../components/SefariaReader/ReaderToolbar';
import ReaderModePane from '../components/SefariaReader/ReaderModePane';
import ReaderPersistentPanes from '../components/SefariaReader/ReaderPersistentPanes';
import ReaderSearchBar from '../components/SefariaReader/ReaderSearchBar';
import ReaderPageFooter from '../components/SefariaReader/ReaderPageFooter';
import SegmentActionsSheet from '../components/SefariaReader/SegmentActionsSheet';
import SefariaTextContainer from '../components/SefariaReader/SefariaTextContainer';
import SteinsaltzTextContainer from '../components/SefariaReader/SteinsaltzTextContainer';
import ChavrutaTextContainer from '../components/ChavrutaReader/ChavrutaTextContainer';
import AutoScrollFloatingBar from '../components/SefariaReader/AutoScrollFloatingBar';
import ReaderSpeechOverlay from '../components/ReaderSpeech/ReaderSpeechOverlay';
import ReaderSpeechHelpSheet from '../components/ReaderSpeech/ReaderSpeechHelpSheet';
import ChavrutaUnavailableState from '../components/ChavrutaReader/ChavrutaUnavailableState';
import ReadingProgressBar from '../components/SefariaReader/ReadingProgressBar';
import { buildReaderPositionKey } from '../utils/readerPositionAnchors';
import { useDafReader } from '../hooks/useDafReader';
import { useReaderKeepAwake } from '../hooks/useReaderKeepAwake';
import { useReaderTheme } from '../hooks/useReaderTheme';
import { useReaderLineHeight } from '../hooks/useReaderLineHeight';
import { useReaderSearch } from '../hooks/useReaderSearch';
import { useReaderSpeech } from '../hooks/useReaderSpeech';
import { useTzuratHadafChrome } from '../hooks/useTzuratHadafChrome';
import { useTzuratReaderDerivations } from '../hooks/useTzuratReaderDerivations';
import { getReaderThemePalette } from '../utils/readerTheme';
import { getFullscreenReaderBottomPadding } from '../utils/fullscreenReaderPadding';
import { buildReaderSearchSegments } from '../utils/readerSearchSegments';
import { isAmudAvailable } from '../utils/shas';
import { useTheme } from '../theme';
import type { RootStackParamList } from '../navigation/types';
import { useDafSwipeGesture } from '../hooks/useDafSwipeGesture';
import { useReaderScrollMemory } from '../hooks/useReaderScrollMemory';
import { useTzuratLearnedMark } from '../hooks/useTzuratLearnedMark';
import { useAllowConfetti } from '../hooks/useAccessibilityInfo';
import { resolveSteinsaltzSupportFailure } from '../utils/readerErrorSupportMessage';
import { createTzuratHadafScreenStyles } from './TzuratHadafScreen.styles';

type Route = RouteProp<RootStackParamList, 'TzuratHadaf'>;
type Nav = NativeStackNavigationProp<RootStackParamList, 'TzuratHadaf'>;

export default function TzuratHadafScreen() {
  useReaderKeepAwake();
  const theme = useTheme();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createTzuratHadafScreenStyles(theme), [theme]);
  const isLandscape = width > height;
  const scrollProgress = useSharedValue(0);
  const { readerTheme, setReaderTheme } = useReaderTheme(theme.isDark);
  const { lineHeight, setLineHeight } = useReaderLineHeight();
  const readerPalette = useMemo(
    () => getReaderThemePalette(readerTheme, theme.colors.accent),
    [readerTheme, theme.colors.accent],
  );

  const reader = useDafReader({
    masechetEn: route.params.masechetEn,
    dafNum: route.params.dafNum,
    amud: route.params.amud,
  });
  const { getOffset, setOffset, setVisibleAnchor, getSyncTarget } =
    useReaderScrollMemory(reader.pageKey);

  useEffect(() => {
    scrollProgress.value = 0;
  }, [reader.pageKey, scrollProgress]);

  const { masechetHe, headerMasechetHe, locationLabel } = useTzuratReaderDerivations({
    masechetEn: reader.location.masechetEn,
    dafNum: reader.location.dafNum,
    amud: reader.location.amud,
    fallbackMasechetHe: route.params.masechetHe,
  });

  const chrome = useTzuratHadafChrome({
    pageKey: reader.pageKey,
    headerMasechetHe,
    dafNum: reader.location.dafNum,
    amud: reader.location.amud,
    tref: reader.sefariaTref,
    gemaraNikud: reader.gemaraNikud,
    nikudAvailable: reader.nikudAvailable,
    classicTabLabel: reader.classicTabLabel,
  });

  const searchSegments = useMemo(
    () =>
      buildReaderSearchSegments(
        reader.viewMode,
        reader.sefariaLoading ? null : reader.sefariaData,
        reader.chavruta.loading ? null : reader.chavruta.data,
        { includeCommentaries: chrome.searchIncludeCommentaries },
      ),
    [
      chrome.searchIncludeCommentaries,
      reader.viewMode,
      reader.sefariaLoading,
      reader.sefariaData,
      reader.chavruta.loading,
      reader.chavruta.data,
    ],
  );
  const search = useReaderSearch({
    segments: searchSegments,
    resetKey: `${reader.pageKey}:${reader.viewMode}`,
  });
  const searchContentReady =
    reader.viewMode === 'chavruta'
      ? !reader.chavruta.loading && Boolean(reader.chavruta.data)
      : !reader.sefariaLoading && Boolean(reader.sefariaData);

  const learnedMark = useTzuratLearnedMark({
    masechetEn: reader.location.masechetEn,
    masechetHe,
    dafNum: reader.location.dafNum,
  });

  const speech = useReaderSpeech({
    pageKey: reader.pageKey,
    location: reader.location,
    data: reader.sefariaData,
    loading: reader.sefariaLoading,
    gemaraNikud: reader.gemaraNikud,
    nikudAvailable: reader.nikudAvailable,
    enabled: reader.viewMode === 'classic',
    interrupted:
      chrome.showGuideModal ||
      chrome.showQuickJumpModal ||
      chrome.showSupportForm ||
      chrome.showMarkMenu ||
      chrome.activeSegmentAction !== null ||
      learnedMark.showTrackPicker ||
      learnedMark.showStopPointModal ||
      learnedMark.showConfirm ||
      learnedMark.showSiyumModal,
    searchActive: search.isSearchActive,
    autoScrollActive: chrome.autoScrollActive,
    canContinue: reader.canNextAmud || reader.canNextDaf,
    onContinue: () => {
      if (reader.canNextAmud) reader.handleNextAmud();
      else reader.handleNextDaf();
    },
    onStart: chrome.closeAutoScroll,
  });
  const { reportVisibleSegment } = speech;
  const floatingBarActive = chrome.autoScrollActive || speech.active;

  const {
    canNextAmud,
    canNextDaf,
    canPrevAmud,
    canPrevDaf,
    handleNextAmud,
    handleNextDaf,
    handlePrevAmud,
    handlePrevDaf,
    loadSefariaText,
    location: readerLocation,
    sefariaError,
    sefariaErrorDetail,
    sefariaData,
    chavruta: readerChavruta,
  } = reader;
  const { openReaderErrorSupport } = chrome;

  const handleNavigateNext = useCallback(() => {
    if (canNextAmud) handleNextAmud();
    else if (canNextDaf) handleNextDaf();
  }, [canNextAmud, canNextDaf, handleNextAmud, handleNextDaf]);

  const handleNavigatePrev = useCallback(() => {
    if (canPrevAmud) handlePrevAmud();
    else if (canPrevDaf) handlePrevDaf();
  }, [canPrevAmud, canPrevDaf, handlePrevAmud, handlePrevDaf]);

  const retrySefaria = useCallback(() => {
    loadSefariaText(readerLocation);
  }, [loadSefariaText, readerLocation]);

  const rememberClassicOffset = useCallback(
    (offset: number, progress?: number) => setOffset('classic', offset, progress),
    [setOffset],
  );
  const rememberSteinsaltzOffset = useCallback(
    (offset: number, progress?: number) => setOffset('steinsaltz', offset, progress),
    [setOffset],
  );
  const rememberChavrutaOffset = useCallback(
    (offset: number, progress?: number) => setOffset('chavruta', offset, progress),
    [setOffset],
  );
  const rememberClassicAnchor = useCallback(
    (segmentIndex: number | null, anchorText: string | null) => {
      setVisibleAnchor('classic', segmentIndex, anchorText);
      reportVisibleSegment(segmentIndex);
    },
    [reportVisibleSegment, setVisibleAnchor],
  );
  const rememberSteinsaltzAnchor = useCallback(
    (segmentIndex: number | null, anchorText: string | null) =>
      setVisibleAnchor('steinsaltz', segmentIndex, anchorText),
    [setVisibleAnchor],
  );
  const rememberChavrutaAnchor = useCallback(
    (segmentIndex: number | null, anchorText: string | null) =>
      setVisibleAnchor('chavruta', segmentIndex, anchorText),
    [setVisibleAnchor],
  );
  const readerSearchQuery = search.isSearchActive ? search.highlightQuery : '';
  const activeMode = reader.viewMode;
  const confettiVisible = useAllowConfetti(
    learnedMark.showConfetti,
    learnedMark.setShowConfetti,
  );

  const handleReportClassicError = useCallback(
    () =>
      openReaderErrorSupport({
        source: 'classic',
        failureKind: 'page',
        userMessage: sefariaError,
        technicalDetail: sefariaErrorDetail,
      }),
    [openReaderErrorSupport, sefariaError, sefariaErrorDetail],
  );
  const handleReportSteinsaltzError = useCallback(() => {
    const failure = resolveSteinsaltzSupportFailure({
      pageError: sefariaError,
      pageErrorDetail: sefariaErrorDetail,
      failedCommentators: sefariaData?.failedCommentators,
    });
    openReaderErrorSupport({
      source: 'steinsaltz',
      ...failure,
    });
  }, [openReaderErrorSupport, sefariaData?.failedCommentators, sefariaError, sefariaErrorDetail]);
  const handleReportChavrutaError = useCallback(
    () =>
      openReaderErrorSupport({
        source: 'chavruta',
        failureKind: 'chavruta',
        userMessage: readerChavruta.error,
        technicalDetail: readerChavruta.errorDetail,
      }),
    [openReaderErrorSupport, readerChavruta.error, readerChavruta.errorDetail],
  );

  const swipe = useDafSwipeGesture({
    canSwipeNext: reader.canNextAmud || reader.canNextDaf,
    canSwipePrev: reader.canPrevAmud || reader.canPrevDaf,
    onSwipeNext: handleNavigateNext,
    onSwipePrev: handleNavigatePrev,
    enabled: !search.isSearchActive && !chrome.autoScrollActive,
  });

  const navBarHeight = isLandscape ? 58 + insets.bottom : 74 + insets.bottom;
  const autoScrollBottomOffset = chrome.isFullscreen
    ? Math.max(insets.bottom, 12) + 12
    : navBarHeight + 12;
  const fabBottomOffset = floatingBarActive
    ? autoScrollBottomOffset + 60
    : chrome.isFullscreen
      ? Math.max(insets.bottom, 12) + 64
      : 24;

  const hasAmudB = useMemo(
    () => isAmudAvailable(reader.location.masechetEn, reader.location.dafNum, 'b'),
    [reader.location.masechetEn, reader.location.dafNum],
  );

  const {
    canMarkLearned,
    studyStatus,
    handleToggleLearned,
    usesTrackPicker,
    openTrackPicker,
    handleSelectHalfA,
  } = learnedMark;

  const pageFooter = useMemo(
    () => (
      <ReaderPageFooter
        amud={reader.location.amud}
        hasAmudB={hasAmudB}
        canNextAmud={canNextAmud}
        canNextDaf={canNextDaf}
        canMarkLearned={canMarkLearned}
        studyStatus={studyStatus}
        palette={readerPalette}
        onNextAmud={handleNextAmud}
        onNextDaf={handleNextDaf}
        onMarkLearned={handleToggleLearned}
        onMarkHalfAmudA={
          usesTrackPicker
            ? () => openTrackPicker('halfA')
            : handleSelectHalfA
        }
      />
    ),
    [
      canMarkLearned,
      canNextAmud,
      canNextDaf,
      handleNextAmud,
      handleNextDaf,
      handleSelectHalfA,
      handleToggleLearned,
      hasAmudB,
      openTrackPicker,
      reader.location.amud,
      readerPalette,
      studyStatus,
      usesTrackPicker,
    ],
  );

  return (
    <View style={styles.container}>
      <StatusBar hidden={chrome.isFullscreen} />

      {chrome.isFullscreen ? (
        <FullscreenExitButton
          onPress={chrome.exitFullscreen}
          locationLabel={locationLabel}
          extraBottomOffset={floatingBarActive ? 68 : 0}
        />
      ) : (
        <>
          <TzuratHeader
            masechetHe={headerMasechetHe}
            masechetEn={reader.location.masechetEn}
            dafNum={reader.location.dafNum}
            amud={reader.location.amud}
            isLandscape={isLandscape}
            studyStatus={learnedMark.studyStatus}
            canMarkLearned={learnedMark.canMarkLearned}
            isFullscreen={chrome.isFullscreen}
            onToggleFullscreen={chrome.toggleFullscreen}
            onClose={() => navigation.goBack()}
            onToggleLearned={learnedMark.handleToggleLearned}
            onPressTitle={() => chrome.setShowQuickJumpModal(true)}
            onLongPressLearned={() => {
              if (learnedMark.usesTrackPicker) {
                learnedMark.openTrackPicker('full');
              } else {
                chrome.setShowMarkMenu(true);
              }
            }}
          />

          <ReaderToolbar
            viewMode={reader.viewMode}
            onToggleViewMode={reader.handleToggleViewMode}
            fontSize={reader.fontSize}
            onIncreaseFontSize={reader.handleIncreaseFontSize}
            onDecreaseFontSize={reader.handleDecreaseFontSize}
            onResetFontSize={reader.handleResetFontSize}
            lineHeight={lineHeight}
            onChangeLineHeight={setLineHeight}
            accentColor={theme.colors.accent}
            readerTheme={readerTheme}
            onChangeReaderTheme={setReaderTheme}
            showNotes={reader.showChavrutaNotes}
            onToggleNotes={reader.handleToggleNotes}
            gemaraNikud={reader.gemaraNikud}
            onToggleGemaraNikud={reader.handleToggleGemaraNikud}
            nikudAvailable={reader.nikudAvailable}
            chavrutaAvailable={reader.chavrutaAvailable}
            steinsaltzAvailable={reader.steinsaltzAvailable}
            classicTabLabel={reader.classicTabLabel}
            onOpenGuide={() => chrome.setShowGuideModal(true)}
            autoScrollActive={chrome.autoScrollActive}
            onToggleAutoScroll={chrome.toggleAutoScroll}
            searchActive={search.isSearchActive}
            speechActive={speech.active}
            speechDisabled={reader.sefariaLoading || !reader.sefariaData}
            onToggleSpeech={speech.supported ? speech.toggle : undefined}
            onOpenDisplaySheet={speech.pause}
            onToggleSearch={() => {
              if (search.isSearchActive) {
                search.closeSearch();
              } else {
                search.openSearch();
              }
            }}
          />

          {search.isSearchActive ? (
            <ReaderSearchBar
              query={search.searchQuery}
              onChangeQuery={search.setSearchQuery}
              matchCount={search.matches.length}
              activeMatchIndex={search.activeMatchIndex}
              onNext={search.goToNextMatch}
              onPrev={search.goToPrevMatch}
              onClose={search.closeSearch}
              showCommentariesToggle={activeMode === 'classic'}
              includeCommentaries={chrome.searchIncludeCommentaries}
              onToggleIncludeCommentaries={chrome.toggleSearchIncludeCommentaries}
              isContentReady={searchContentReady}
            />
          ) : null}

          <ReadingProgressBar progress={scrollProgress} accentColor={theme.colors.accent} />
        </>
      )}

      <View
        style={[
          styles.viewerContainer,
          { backgroundColor: readerPalette.backgroundColor },
          chrome.isFullscreen
            ? {
                paddingBottom: getFullscreenReaderBottomPadding({
                  insetBottom: insets.bottom,
                  autoScrollActive: floatingBarActive,
                }),
              }
            : null,
        ]}
        {...swipe.panHandlers}
      >
        {!chrome.isFullscreen && learnedMark.currentStopPoint && !chrome.stopPointToastDismissed && (
          <TzuratStopPointToast
            stopPoint={learnedMark.currentStopPoint}
            onPress={() => learnedMark.setShowStopPointModal(true)}
            onDismiss={() => chrome.setStopPointToastDismissed(true)}
          />
        )}
        <ReaderModePane
          viewMode={activeMode}
          pageKey={reader.pageKey}
          navDirection={reader.navDirection}
          dragTranslateX={swipe.dragTranslateX}
        >
          <ReaderPersistentPanes
            viewMode={activeMode}
            classic={
              <SefariaTextContainer
                data={reader.sefariaData}
                loading={reader.sefariaLoading}
                error={reader.sefariaError}
                onRetry={retrySefaria}
                onReportError={handleReportClassicError}
                fontSize={reader.fontSize}
                lineHeight={lineHeight}
                readerTheme={readerTheme}
                accentColor={theme.colors.accent}
                classicTabLabel={reader.classicTabLabel}
                scrollProgress={scrollProgress}
                initialScrollOffset={getOffset('classic')}
                onScrollOffset={rememberClassicOffset}
                onVisibleAnchorChange={rememberClassicAnchor}
                syncTarget={activeMode === 'classic' ? getSyncTarget('classic') : null}
                positionKey={buildReaderPositionKey(reader.pageKey, 'classic')}
                active={activeMode === 'classic'}
                autoScrollActive={activeMode === 'classic' && chrome.autoScrollActive}
                autoScrollLevel={chrome.autoScrollLevel}
                autoScrollPaused={chrome.autoScrollPaused}
                onAutoScrollPause={chrome.pauseAutoScroll}
                searchQuery={activeMode === 'classic' ? readerSearchQuery : ''}
                activeSearchSegmentId={
                  activeMode === 'classic' ? (search.activeMatch?.segmentId ?? null) : null
                }
                activeSearchOccurrenceIndex={
                  activeMode === 'classic' ? (search.activeMatch?.occurrenceIndex ?? null) : null
                }
                preferredCommentaryTab={chrome.preferredCommentaryTab}
                onSelectPreferredCommentaryTab={chrome.setPreferredCommentaryTab}
                onOpenSegmentActions={chrome.openSegmentActions}
                listFooter={pageFooter}
                fabBottomOffset={fabBottomOffset}
                speechSegmentIndex={speech.segmentIndex}
                speechFollow={speech.isFollowing}
                onSpeechFollowBreak={speech.breakFollow}
              />
            }
            steinsaltz={
              <SteinsaltzTextContainer
                data={reader.sefariaData}
                loading={reader.sefariaLoading}
                error={reader.sefariaError}
                onRetry={retrySefaria}
                onReportError={handleReportSteinsaltzError}
                fontSize={reader.fontSize}
                lineHeight={lineHeight}
                readerTheme={readerTheme}
                accentColor={theme.colors.accent}
                scrollProgress={scrollProgress}
                initialScrollOffset={getOffset('steinsaltz')}
                onScrollOffset={rememberSteinsaltzOffset}
                onVisibleAnchorChange={rememberSteinsaltzAnchor}
                syncTarget={activeMode === 'steinsaltz' ? getSyncTarget('steinsaltz') : null}
                positionKey={buildReaderPositionKey(reader.pageKey, 'steinsaltz')}
                active={activeMode === 'steinsaltz'}
                autoScrollActive={activeMode === 'steinsaltz' && chrome.autoScrollActive}
                autoScrollLevel={chrome.autoScrollLevel}
                autoScrollPaused={chrome.autoScrollPaused}
                onAutoScrollPause={chrome.pauseAutoScroll}
                searchQuery={activeMode === 'steinsaltz' ? readerSearchQuery : ''}
                activeSearchSegmentId={
                  activeMode === 'steinsaltz' ? (search.activeMatch?.segmentId ?? null) : null
                }
                activeSearchOccurrenceIndex={
                  activeMode === 'steinsaltz' ? (search.activeMatch?.occurrenceIndex ?? null) : null
                }
                onOpenSegmentActions={chrome.openSegmentActions}
                listFooter={pageFooter}
                fabBottomOffset={fabBottomOffset}
              />
            }
            chavruta={
              !reader.chavrutaAvailable ? (
                <ChavrutaUnavailableState
                  readerTheme={readerTheme}
                  accentColor={theme.colors.accent}
                />
              ) : (
                <ChavrutaTextContainer
                  data={reader.chavruta.data}
                  loading={reader.chavruta.loading}
                  error={reader.chavruta.error}
                  onRetry={reader.chavruta.reload}
                  onReportError={handleReportChavrutaError}
                  fontSize={reader.fontSize}
                  lineHeight={lineHeight}
                  showNotes={reader.showChavrutaNotes}
                  readerTheme={readerTheme}
                  accentColor={theme.colors.accent}
                  scrollProgress={scrollProgress}
                  initialScrollOffset={getOffset('chavruta')}
                  onScrollOffset={rememberChavrutaOffset}
                  onVisibleAnchorChange={rememberChavrutaAnchor}
                  syncTarget={activeMode === 'chavruta' ? getSyncTarget('chavruta') : null}
                  positionKey={buildReaderPositionKey(reader.pageKey, 'chavruta')}
                  active={activeMode === 'chavruta'}
                  autoScrollActive={activeMode === 'chavruta' && chrome.autoScrollActive}
                  autoScrollLevel={chrome.autoScrollLevel}
                  autoScrollPaused={chrome.autoScrollPaused}
                  onAutoScrollPause={chrome.pauseAutoScroll}
                  searchQuery={activeMode === 'chavruta' ? readerSearchQuery : ''}
                  activeSearchSegmentId={
                    activeMode === 'chavruta' ? (search.activeMatch?.segmentId ?? null) : null
                  }
                  activeSearchOccurrenceIndex={
                    activeMode === 'chavruta' ? (search.activeMatch?.occurrenceIndex ?? null) : null
                  }
                  onOpenSegmentActions={chrome.openSegmentActions}
                  listFooter={pageFooter}
                  fabBottomOffset={fabBottomOffset}
                />
              )
            }
          />
        </ReaderModePane>
      </View>

      {!chrome.isFullscreen && (
        <TzuratNavigationBar
          isLandscape={isLandscape}
          canPrevAmud={reader.canPrevAmud}
          canNextAmud={reader.canNextAmud}
          canPrevDaf={reader.canPrevDaf}
          canNextDaf={reader.canNextDaf}
          onPrevAmud={reader.handlePrevAmud}
          onNextAmud={reader.handleNextAmud}
          onPrevDaf={reader.handlePrevDaf}
          onNextDaf={reader.handleNextDaf}
        />
      )}

      <TzuratHadafModals
        masechetEn={reader.location.masechetEn}
        masechetHe={masechetHe}
        dafNum={reader.location.dafNum}
        amud={reader.location.amud}
        showTrackPicker={learnedMark.showTrackPicker}
        trackPickerMode={learnedMark.trackPickerMode}
        dafYomiStatus={learnedMark.dafYomiStatus}
        personalStatus={learnedMark.personalStatus}
        dafYomiPartialAmud={learnedMark.dafYomiPartialAmud}
        personalPartialAmud={learnedMark.personalPartialAmud}
        canMarkDafYomi={learnedMark.canMarkDafYomi}
        showHalfMenuInPicker={learnedMark.showHalfMenuInPicker}
        menuPartialAmud={learnedMark.menuPartialAmud}
        menuStudyStatus={learnedMark.menuStudyStatus}
        currentStopPoint={learnedMark.currentStopPoint}
        masechetTotalPages={learnedMark.masechetTotalPages}
        showMarkMenu={chrome.showMarkMenu}
        showStopPointModal={learnedMark.showStopPointModal}
        showConfirm={learnedMark.showConfirm}
        showSiyumModal={learnedMark.showSiyumModal}
        showQuickJumpModal={chrome.showQuickJumpModal}
        showGuideModal={chrome.showGuideModal}
        showSupportForm={chrome.showSupportForm}
        supportInitialMessage={chrome.supportInitialMessage}
        onSelectTrack={learnedMark.handleSelectTrack}
        onOpenHalfMenuForTrack={learnedMark.handleOpenHalfMenuForTrack}
        onCloseTrackPicker={learnedMark.closeTrackPicker}
        onSelectFull={learnedMark.handleSelectFull}
        onSelectHalfA={learnedMark.handleSelectHalfA}
        onSelectHalfB={learnedMark.handleSelectHalfB}
        onSaveStopPoint={learnedMark.handleSaveStopPoint}
        onRequestUnmarkPending={learnedMark.requestUnmarkPending}
        onCloseMarkMenu={() => chrome.setShowMarkMenu(false)}
        onCloseStopPointModal={() => learnedMark.setShowStopPointModal(false)}
        onConfirmUnmark={learnedMark.handleConfirmUnmark}
        onCloseConfirm={() => learnedMark.setShowConfirm(false)}
        onCloseSiyum={learnedMark.closeSiyum}
        onQuickJumpNavigate={reader.handleNavigateTo}
        onCloseQuickJump={() => chrome.setShowQuickJumpModal(false)}
        onCloseGuide={() => chrome.setShowGuideModal(false)}
        onCloseSupportForm={() => chrome.setShowSupportForm(false)}
      />

      <SegmentActionsSheet
        target={chrome.activeSegmentAction}
        locationLabel={locationLabel}
        canSaveStopPoint={learnedMark.canMarkLearned}
        onSaveStopPoint={learnedMark.handleSaveStopPoint}
        onCopied={chrome.showCopiedToast}
        onReadFrom={speech.supported ? speech.startFrom : undefined}
        onClose={chrome.closeSegmentActions}
      />

      <Toast
        visible={chrome.copiedToastVisible}
        onClose={chrome.hideCopiedToast}
        title="הועתק ללוח"
        message={locationLabel}
        iconName="checkmark-circle"
        extraBottom={chrome.isFullscreen ? 12 : isLandscape ? 66 : 82}
      />

      {chrome.autoScrollActive && (
        <AutoScrollFloatingBar
          isPaused={chrome.autoScrollPaused}
          level={chrome.autoScrollLevel}
          bottomOffset={autoScrollBottomOffset}
          onTogglePlayPause={chrome.toggleAutoScrollPause}
          onChangeLevel={chrome.setAutoScrollLevel}
          onClose={chrome.closeAutoScroll}
        />
      )}

      {speech.active && (
        <ReaderSpeechOverlay speech={speech} bottomOffset={autoScrollBottomOffset} />
      )}

      <ReaderSpeechHelpSheet visible={speech.helpVisible} onClose={speech.closeHelp} />

      {confettiVisible && (
        <View style={styles.confettiContainer} pointerEvents="none">
          <ConfettiCannon
            count={200}
            origin={{ x: width / 2, y: -50 }}
            fadeOut
            fallSpeed={3500}
            explosionSpeed={350}
            colors={[
              theme.colors.accent,
              theme.colors.surface,
              theme.colors.accent,
              theme.colors.success,
            ]}
            onAnimationEnd={() => learnedMark.setShowConfetti(false)}
          />
        </View>
      )}
    </View>
  );
}
