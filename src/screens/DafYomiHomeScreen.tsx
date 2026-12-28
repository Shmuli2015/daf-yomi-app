import React, { useMemo, useRef } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { useScrollToTop } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import HomeHeader from '../components/HomeHeader';
import HomeContent from '../components/HomeContent';
import PersonalTrackSection from '../components/PersonalTrack/PersonalTrackSection';
import ScreenTopGradient from '../components/ScreenTopGradient';
import YesterdayNudge from '../components/Home/YesterdayNudge';
import HomeCatchUpNudge from '../components/Home/HomeCatchUpNudge';
import CatchUpModal from '../components/Calendar/CatchUpModal';
import HomeModals from '../components/Home/HomeModals';
import HomeConfettiOverlay from '../components/Home/HomeConfettiOverlay';
import HomeDailyQuoteCard from '../components/Home/HomeDailyQuoteCard';
import HomeStoreReviewCard from '../components/Home/HomeStoreReviewCard';
import HomeUpcomingMasechetBanner from '../components/Home/HomeUpcomingMasechetBanner';
import { createHomeScreenStyles } from '../components/Home/homeScreen.styles';
import { formatProgressCount } from '../utils/dafStatus';
import { isAmudAvailable } from '../utils/shas';
import { getUpcomingMasechetInfo } from '../utils/upcomingMasechet';
import { useHomeMarking } from '../hooks/useHomeMarking';
import { useHomeScreenModals } from '../hooks/useHomeScreenModals';
import { useHomeScreenData } from '../hooks/useHomeScreenData';
import { useHomeScreenActions } from '../hooks/useHomeScreenActions';
import { useHomeCatchUp } from '../hooks/useHomeCatchUp';
import { useTheme } from '../theme';
import type { MainTabParamList } from '../navigation/types';

type DafYomiHomeScreenProps = {
  navigation: BottomTabNavigationProp<MainTabParamList, 'Home'>;
};

export default function DafYomiHomeScreen({ navigation }: DafYomiHomeScreenProps) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  useScrollToTop(scrollRef as never);
  const theme = useTheme();
  const styles = useMemo(() => createHomeScreenStyles(theme), [theme]);

  const {
    showPersonalPickerModal,
    showPersonalDetailModal,
    showQuickJumpModal,
    detailMasechetEn,
    nudgeDismissedFor,
    guideModalConfig,
    setDetailMasechetEn,
    openPersonalPicker,
    closePersonalPicker,
    openPersonalDetail,
    closePersonalDetail,
    openQuickJump,
    closeQuickJump,
    dismissNudgeForDay,
    openHeroGuide,
    openPersonalGuide,
    closeGuide,
  } = useHomeScreenModals();

  const {
    todayMasechet,
    todayDafNum,
    todayMasechetEn,
    todayDafNumValue,
    todayAmud,
    streak,
    showSecularDate,
    personalTrackEnabled,
    isAppReady,
    dismissHalfDafTip,
    activePersonalMasechet,
    pinnedPersonalMasechtot,
    personalTrackRecords,
    setActivePersonalMasechet,
    pinPersonalMasechet,
    unpinPersonalMasechet,
    togglePersonalDafLearned,
    currentDate,
    currentDateStr,
    todayStr,
    isToday,
    isFuture,
    handlePrevDay,
    handleNextDay,
    handleTodayPress,
    studyStatus,
    showHalfDafTip,
    masechetStats,
    masechetEndLabel,
    displayMasechetHe,
    sharedSubtitle,
    partialAmud,
    stopPoint,
    hebrewDateStr,
    gregorianDateStr,
    eventName,
    shasProgress,
    last7Days,
  } = useHomeScreenData();

  const {
    handleToggle,
    handleMarkFull,
    handleMarkPartialA,
    handleMarkPartialB,
    handleSaveStopPoint,
    handleMarkYesterday,
    showConfetti,
    setShowConfetti,
    showSiyumModal,
    showShasSiyumModal,
    shasCompletedCount,
    siyumMasechet,
    closeSiyum,
    closeShasSiyum,
  } = useHomeMarking({
    currentDate,
    isFuture,
    studyStatus,
    todayMasechet,
    todayDafNum,
    masechetLearned: masechetStats.learned,
    masechetTotal: masechetStats.total,
  });

  const {
    handleOpenTzuratHadaf,
    handleOpenPersonalTzuratHadaf,
    handleOpenMasechet,
    handleOpenYesterday,
    handlePressShas,
    handleSelectDay,
    handleDismissNudge,
    handleSelectPersonalMasechet,
    handleOpenPersonalMasechetDetail,
    handleToggleHomeActive,
    handleQuickJumpNavigate,
    handleConfettiEnd,
  } = useHomeScreenActions({
    navigation,
    todayMasechetEn,
    todayMasechet,
    todayDafNumValue,
    todayAmud,
    partialAmud,
    activePersonalMasechet,
    pinnedPersonalMasechtot,
    detailMasechetEn,
    todayStr,
    setActivePersonalMasechet,
    pinPersonalMasechet,
    unpinPersonalMasechet,
    setDetailMasechetEn,
    openPersonalDetail,
    dismissNudgeForDay,
    setShowConfetti,
  });

  const {
    catchUpItems,
    catchUpNoun,
    showYesterdayNudge,
    showCatchUpBanner,
    catchUpBannerCount,
    showCatchUpModal,
    setShowCatchUpModal,
    handleCatchUpConfirm,
  } = useHomeCatchUp({
    mode: 'dafYomi',
    isToday,
    todayStr,
    nudgeDismissedFor,
    setShowConfetti,
  });

  const upcomingMasechet = useMemo(() => {
    void todayStr;
    return getUpcomingMasechetInfo(new Date(), 6);
  }, [todayStr]);

  if (!isAppReady) {
    return <View style={styles.loading} />;
  }

  return (
    <View style={styles.screenOuter}>
      <ScreenTopGradient />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {showYesterdayNudge && (
            <YesterdayNudge
              onMarkYesterday={handleMarkYesterday}
              onOpenYesterday={handleOpenYesterday}
              onDismiss={handleDismissNudge}
            />
          )}

          {showCatchUpBanner && (
            <HomeCatchUpNudge
              count={catchUpBannerCount}
              noun={catchUpNoun}
              onOpenCatchUp={() => setShowCatchUpModal(true)}
              onDismiss={handleDismissNudge}
            />
          )}

          <HomeHeader
            gregorianDateStr={gregorianDateStr}
            hebrewDateStr={hebrewDateStr}
            eventName={eventName}
            sharedSubtitle={sharedSubtitle}
            todayMasechet={displayMasechetHe}
            todayDafNum={todayDafNum}
            onOpenTzuratHadaf={handleOpenTzuratHadaf}
            onPressMasechet={handleOpenMasechet}
            onOpenQuickJump={openQuickJump}
            studyStatus={studyStatus}
            handleToggle={handleToggle}
            onMarkFull={handleMarkFull}
            onMarkPartialA={handleMarkPartialA}
            onMarkPartialB={handleMarkPartialB}
            partialAmud={partialAmud}
            hasAmudB={isAmudAvailable(todayMasechetEn, todayDafNumValue, 'b')}
            stopPoint={stopPoint}
            onSaveStopPoint={handleSaveStopPoint}
            showHalfDafTip={showHalfDafTip}
            onDismissHalfDafTip={dismissHalfDafTip}
            masechetProgressPct={masechetStats.pct}
            masechetLearnedCountLabel={formatProgressCount(masechetStats.learned)}
            masechetTotalCount={masechetStats.total}
            masechetEndLabel={masechetEndLabel}
            showSecularDate={showSecularDate}
            onPrevDay={handlePrevDay}
            onNextDay={handleNextDay}
            onTodayPress={handleTodayPress}
            isToday={isToday}
            isFuture={isFuture}
            currentDate={currentDate}
            onOpenGuide={openHeroGuide}
          />

          {upcomingMasechet && (
            <HomeUpcomingMasechetBanner info={upcomingMasechet} />
          )}

          <HomeDailyQuoteCard />

          {personalTrackEnabled && (
            <PersonalTrackSection
              pinnedMasechtot={pinnedPersonalMasechtot}
              personalTrackRecords={personalTrackRecords}
              todayMasechetEn={todayMasechetEn}
              onSelectMasechetPress={openPersonalPicker}
              onOpenMasechetDetailPress={handleOpenPersonalMasechetDetail}
              onToggleDafLearned={togglePersonalDafLearned}
              onOpenTzuratHadaf={handleOpenPersonalTzuratHadaf}
              onOpenGuide={openPersonalGuide}
            />
          )}

          <View style={{ height: 16 }} />

          <HomeContent
            streak={streak}
            last7Days={last7Days}
            hebrewDateStr={hebrewDateStr}
            viewedDateStr={currentDateStr}
            shasLearnedCount={shasProgress.learnedCount}
            shasTotalPages={shasProgress.totalPages}
            shasPercentage={shasProgress.percentage}
            onPressShas={handlePressShas}
            onSelectDay={handleSelectDay}
          />

          <HomeStoreReviewCard />
        </ScrollView>
      </SafeAreaView>

      <HomeModals
        showPersonalPickerModal={showPersonalPickerModal}
        showPersonalDetailModal={showPersonalDetailModal}
        showQuickJumpModal={showQuickJumpModal}
        showSiyumModal={showSiyumModal}
        showShasSiyumModal={showShasSiyumModal}
        shasCompletedCount={shasCompletedCount}
        guideVisible={guideModalConfig.visible}
        guideInitialTab={guideModalConfig.initialTab}
        guideInitialCategory={guideModalConfig.initialCategory}
        detailMasechetEn={detailMasechetEn}
        activePersonalMasechet={activePersonalMasechet}
        pinnedPersonalMasechtot={pinnedPersonalMasechtot}
        personalTrackRecords={personalTrackRecords}
        todayMasechetEn={todayMasechetEn}
        todayDafNumValue={todayDafNumValue}
        todayAmud={todayAmud}
        siyumMasechet={siyumMasechet}
        onSelectPersonalMasechet={handleSelectPersonalMasechet}
        onOpenPersonalMasechetDetail={handleOpenPersonalMasechetDetail}
        onClosePersonalPicker={closePersonalPicker}
        onToggleHomeActive={handleToggleHomeActive}
        onToggleDafLearned={togglePersonalDafLearned}
        onOpenPersonalTzuratHadaf={handleOpenPersonalTzuratHadaf}
        onOpenPicker={openPersonalPicker}
        onClosePersonalDetail={closePersonalDetail}
        onQuickJumpNavigate={handleQuickJumpNavigate}
        onCloseQuickJump={closeQuickJump}
        onCloseGuide={closeGuide}
        onCloseSiyum={closeSiyum}
        onCloseShasSiyum={closeShasSiyum}
      />

      <CatchUpModal
        visible={showCatchUpModal}
        items={catchUpItems}
        onConfirm={handleCatchUpConfirm}
        onClose={() => setShowCatchUpModal(false)}
        confirmNoun={catchUpNoun}
      />

      <HomeConfettiOverlay visible={showConfetti} onAnimationEnd={handleConfettiEnd} />
    </View>
  );
}
