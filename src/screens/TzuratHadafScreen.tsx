import React, { useCallback, useEffect, useMemo } from 'react';
import { View, useWindowDimensions } from 'react-native';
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
import ReaderToolbar from '../components/SefariaReader/ReaderToolbar';
import ReaderModePane from '../components/SefariaReader/ReaderModePane';
import ReaderPersistentPanes from '../components/SefariaReader/ReaderPersistentPanes';
import ReaderSearchBar from '../components/SefariaReader/ReaderSearchBar';
import SefariaTextContainer from '../components/SefariaReader/SefariaTextContainer';
import SteinsaltzTextContainer from '../components/SefariaReader/SteinsaltzTextContainer';
import ChavrutaTextContainer from '../components/ChavrutaReader/ChavrutaTextContainer';
import AutoScrollFloatingBar from '../components/SefariaReader/AutoScrollFloatingBar';
import ChavrutaUnavailableState from '../components/ChavrutaReader/ChavrutaUnavailableState';
import ReadingProgressBar from '../components/SefariaReader/ReadingProgressBar';
import { buildReaderPositionKey } from '../utils/readerPositionAnchors';
import { useDafReader } from '../hooks/useDafReader';
import { useReaderKeepAwake } from '../hooks/useReaderKeepAwake';
import { useReaderTheme } from '../hooks/useReaderTheme';
import { useReaderSearch } from '../hooks/useReaderSearch';
import { useTzuratHadafChrome } from '../hooks/useTzuratHadafChrome';
import { getReaderThemePalette } from '../utils/readerTheme';
import { buildReaderSearchSegments } from '../utils/readerSearchSegments';
import { useTheme } from '../theme';
import type { RootStackParamList } from '../navigation/types';
import { normalizeMasechetEn } from '../utils/dafNavigation';
import { readerDisplayMasechetHe } from '../utils/mishnahOnlySefaria';
import { SHAS_MASECHTOT } from '../data/shas';
import { useDafSwipeGesture } from '../hooks/useDafSwipeGesture';
import { useReaderScrollMemory } from '../hooks/useReaderScrollMemory';
import { useTzuratLearnedMark } from '../hooks/useTzuratLearnedMark';
import { useAllowConfetti } from '../hooks/useAccessibilityInfo';
import { createTzuratHadafScreenStyles } from './TzuratHadafScreen.styles';

type Route = RouteProp<RootStackParamList, 'TzuratHadaf'>;
type Nav = NativeStackNavigationProp<RootStackParamList, 'TzuratHadaf'>;

function getMasechetHe(masechetEn: string, fallback?: string): string | undefined {
  const normalized = normalizeMasechetEn(masechetEn);
  const match = SHAS_MASECHTOT.find((m) => m.en === normalized);
  return match?.he ?? fallback;
}

export default function TzuratHadafScreen() {
  useReaderKeepAwake();
  const theme = useTheme();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { width, height } = useWindowDimensions();
  const styles = useMemo(() => createTzuratHadafScreenStyles(theme), [theme]);
  const isLandscape = width > height;
  const scrollProgress = useSharedValue(0);
  const { readerTheme, setReaderTheme } = useReaderTheme(theme.isDark);
  const readerPalette = useMemo(
    () => getReaderThemePalette(readerTheme, theme.colors.accent),
    [readerTheme, theme.colors.accent],
  );

  const reader = useDafReader({
    masechetEn: route.params.masechetEn,
    dafNum: route.params.dafNum,
    amud: route.params.amud,
  });
  const { getOffset, setOffset } = useReaderScrollMemory(reader.pageKey);

  useEffect(() => {
    scrollProgress.value = 0;
  }, [reader.pageKey, scrollProgress]);

  const masechetHe = useMemo(
    () => getMasechetHe(reader.location.masechetEn, route.params.masechetHe),
    [reader.location.masechetEn, route.params.masechetHe],
  );

  const headerMasechetHe = useMemo(
    () =>
      readerDisplayMasechetHe(
        reader.location.masechetEn,
        reader.location.dafNum,
        reader.location.amud,
        masechetHe,
      ),
    [reader.location.masechetEn, reader.location.dafNum, reader.location.amud, masechetHe],
  );

  const chrome = useTzuratHadafChrome({
    pageKey: reader.pageKey,
    headerMasechetHe,
    dafNum: reader.location.dafNum,
    amud: reader.location.amud,
  });

  const searchSegments = useMemo(
    () =>
      buildReaderSearchSegments(
        reader.viewMode,
        reader.sefariaData,
        reader.chavruta.data,
      ),
    [reader.viewMode, reader.sefariaData, reader.chavruta.data],
  );
  const search = useReaderSearch({
    segments: searchSegments,
    resetKey: `${reader.pageKey}:${reader.viewMode}`,
  });

  const learnedMark = useTzuratLearnedMark({
    masechetEn: reader.location.masechetEn,
    masechetHe,
    dafNum: reader.location.dafNum,
  });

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
    (offset: number) => setOffset('classic', offset),
    [setOffset],
  );
  const rememberSteinsaltzOffset = useCallback(
    (offset: number) => setOffset('steinsaltz', offset),
    [setOffset],
  );
  const rememberChavrutaOffset = useCallback(
    (offset: number) => setOffset('chavruta', offset),
    [setOffset],
  );
  const readerSearchQuery = search.isSearchActive ? search.highlightQuery : '';
  const activeMode = reader.viewMode;
  const confettiVisible = useAllowConfetti(
    learnedMark.showConfetti,
    learnedMark.setShowConfetti,
  );

  const handleReportClassicError = useCallback(
    () => openReaderErrorSupport('הטקסט', sefariaError),
    [openReaderErrorSupport, sefariaError],
  );
  const handleReportSteinsaltzError = useCallback(
    () => openReaderErrorSupport('ביאור שטיינזלץ', sefariaError),
    [openReaderErrorSupport, sefariaError],
  );
  const handleReportChavrutaError = useCallback(
    () => openReaderErrorSupport('ביאור חברותא', readerChavruta.error),
    [openReaderErrorSupport, readerChavruta.error],
  );

  const swipeHandlers = useDafSwipeGesture({
    canSwipeNext: reader.canNextAmud || reader.canNextDaf,
    canSwipePrev: reader.canPrevAmud || reader.canPrevDaf,
    onSwipeNext: handleNavigateNext,
    onSwipePrev: handleNavigatePrev,
    enabled: true,
  });

  return (
    <View style={styles.container}>
      <StatusBar hidden={chrome.isFullscreen} />

      {chrome.isFullscreen ? (
        <FullscreenExitButton onPress={chrome.exitFullscreen} />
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
                learnedMark.setShowTrackPicker(true);
              } else {
                chrome.setShowMarkMenu(true);
              }
            }}
          />

          {learnedMark.currentStopPoint && !chrome.stopPointToastDismissed && (
            <TzuratStopPointToast
              stopPoint={learnedMark.currentStopPoint}
              onPress={() => learnedMark.setShowStopPointModal(true)}
              onDismiss={() => chrome.setStopPointToastDismissed(true)}
            />
          )}

          <ReaderToolbar
            viewMode={reader.viewMode}
            onToggleViewMode={reader.handleToggleViewMode}
            fontSize={reader.fontSize}
            onIncreaseFontSize={reader.handleIncreaseFontSize}
            onDecreaseFontSize={reader.handleDecreaseFontSize}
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
            />
          ) : null}

          <ReadingProgressBar progress={scrollProgress} accentColor={theme.colors.accent} />
        </>
      )}

      <View
        style={[styles.viewerContainer, { backgroundColor: readerPalette.backgroundColor }]}
        {...swipeHandlers}
      >
        <ReaderModePane
          viewMode={activeMode}
          pageKey={reader.pageKey}
          navDirection={reader.navDirection}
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
                readerTheme={readerTheme}
                accentColor={theme.colors.accent}
                classicTabLabel={reader.classicTabLabel}
                scrollProgress={scrollProgress}
                initialScrollOffset={getOffset('classic')}
                onScrollOffset={rememberClassicOffset}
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
                readerTheme={readerTheme}
                accentColor={theme.colors.accent}
                scrollProgress={scrollProgress}
                initialScrollOffset={getOffset('steinsaltz')}
                onScrollOffset={rememberSteinsaltzOffset}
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
                  showNotes={reader.showChavrutaNotes}
                  readerTheme={readerTheme}
                  accentColor={theme.colors.accent}
                  scrollProgress={scrollProgress}
                  initialScrollOffset={getOffset('chavruta')}
                  onScrollOffset={rememberChavrutaOffset}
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

      {chrome.autoScrollActive && (
        <AutoScrollFloatingBar
          isPaused={chrome.autoScrollPaused}
          level={chrome.autoScrollLevel}
          bottomOffset={chrome.isFullscreen ? 20 : 64}
          onTogglePlayPause={chrome.toggleAutoScrollPause}
          onChangeLevel={chrome.setAutoScrollLevel}
          onClose={chrome.closeAutoScroll}
        />
      )}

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
