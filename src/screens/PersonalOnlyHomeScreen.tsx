import React, { useMemo, useRef } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { useScrollToTop } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import HomeContent from '../components/HomeContent';
import ScreenTopGradient from '../components/ScreenTopGradient';
import HomeConfettiOverlay from '../components/Home/HomeConfettiOverlay';
import HomeDailyQuoteCard from '../components/Home/HomeDailyQuoteCard';
import HomeStoreReviewCard from '../components/Home/HomeStoreReviewCard';
import PersonalTrackSection from '../components/PersonalTrack/PersonalTrackSection';
import PersonalHomeHeader from '../components/PersonalHome/PersonalHomeHeader';
import PersonalDayCard from '../components/PersonalHome/PersonalDayCard';
import PersonalNextMasechetBanner from '../components/PersonalHome/PersonalNextMasechetBanner';
import PersonalOnlyHomeModals from '../components/PersonalHome/PersonalOnlyHomeModals';
import PersonalHomeUnavailableView from '../components/PersonalHome/PersonalHomeUnavailableView';
import YesterdayNudge from '../components/Home/YesterdayNudge';
import HomeCatchUpNudge from '../components/Home/HomeCatchUpNudge';
import CatchUpModal from '../components/Calendar/CatchUpModal';
import { createHomeScreenStyles } from '../components/Home/homeScreen.styles';
import { usePersonalOnlyHome } from '../hooks/usePersonalOnlyHome';
import { useHomeCatchUp } from '../hooks/useHomeCatchUp';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme';
import type { MainTabParamList } from '../navigation/types';

type PersonalOnlyHomeScreenProps = {
  navigation: BottomTabNavigationProp<MainTabParamList, 'Home'>;
};

export default function PersonalOnlyHomeScreen({ navigation }: PersonalOnlyHomeScreenProps) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  useScrollToTop(scrollRef as never);
  const theme = useTheme();
  const styles = useMemo(() => createHomeScreenStyles(theme), [theme]);
  const togglePersonalDafLearned = useAppStore((state) => state.togglePersonalDafLearned);
  const home = usePersonalOnlyHome(navigation);
  const { modals } = home;
  const catchUp = useHomeCatchUp({
    mode: 'personal',
    isToday: true,
    todayStr: home.dateStr,
    nudgeDismissedFor: modals.nudgeDismissedFor,
    setShowConfetti: home.setShowConfetti,
  });

  if (!home.isAppReady) {
    return <View style={styles.loading} />;
  }

  if (!home.plan) {
    return <PersonalHomeUnavailableView />;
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
          {catchUp.showYesterdayNudge && (
            <YesterdayNudge
              title={catchUp.yesterdayNudgeTitle}
              onMarkYesterday={catchUp.handleMarkPreviousStudyDay}
              onOpenYesterday={() => navigation.navigate('Calendar')}
              onDismiss={() => modals.dismissNudgeForDay(home.dateStr)}
            />
          )}

          {catchUp.showCatchUpBanner && (
            <HomeCatchUpNudge
              count={catchUp.catchUpBannerCount}
              noun={catchUp.catchUpNoun}
              onOpenCatchUp={() => catchUp.setShowCatchUpModal(true)}
              onDismiss={() => modals.dismissNudgeForDay(home.dateStr)}
            />
          )}

          <PersonalHomeHeader
            hebrewDateStr={home.hebrewDateStr}
            gregorianDateStr={home.gregorianDateStr}
            eventName={home.eventName}
            showSecularDate={home.showSecularDate}
            paceLabel={home.paceLabel}
            onPressPace={home.handlePressPace}
          />

          <PersonalDayCard
            plan={home.plan}
            studyDate={home.studyDate}
            stats={home.stats}
            stopPoint={home.goalStopPoint}
            queuedNextMasechetHe={home.queuedNextMasechetHe}
            onOpenReader={home.handleOpenGoalReader}
            onOpenOffDayReader={home.handleOpenOffDayReader}
            onToggleDone={home.handleToggleGoal}
            onOpenMasechet={home.handleOpenActiveMasechet}
            onOpenPicker={modals.openPersonalPicker}
          />

          {home.showNextMasechetBanner && (
            <PersonalNextMasechetBanner
              masechetHe={home.bannerMasechetHe}
              isFinished={home.isBannerMasechetFinished}
              remainingLabel={home.bannerRemainingLabel}
              queuedNextMasechetHe={home.queuedNextMasechetHe}
              onPressChoose={() => modals.openPersonalPicker('queueNext')}
            />
          )}

          <HomeDailyQuoteCard />

          {home.otherPinnedMasechtot.length > 0 && (
            <PersonalTrackSection
              pinnedMasechtot={home.otherPinnedMasechtot}
              personalTrackRecords={home.records}
              todayMasechetEn=""
              onSelectMasechetPress={modals.openPersonalPicker}
              onOpenMasechetDetailPress={home.handleOpenMasechetDetail}
              onToggleDafLearned={togglePersonalDafLearned}
              onOpenTzuratHadaf={home.handleOpenPersonalReader}
              onOpenGuide={modals.openPersonalGuide}
            />
          )}

          <View style={{ height: 16 }} />

          <HomeContent
            streak={home.streak}
            last7Days={home.last7Days}
            hebrewDateStr={home.hebrewDateStr}
            viewedDateStr={home.last7Days[home.last7Days.length - 1]?.dateStr ?? ''}
            shasLearnedCount={home.shasProgress.learnedCount}
            shasTotalPages={home.shasProgress.totalPages}
            shasPercentage={home.shasProgress.percentage}
            onPressShas={home.handlePressShas}
            onSelectDay={home.handleSelectDay}
          />

          <HomeStoreReviewCard streakOverride={home.streak} />
        </ScrollView>
      </SafeAreaView>

      <PersonalOnlyHomeModals
        showPickerModal={modals.showPersonalPickerModal}
        showDetailModal={modals.showPersonalDetailModal}
        guideVisible={modals.guideModalConfig.visible}
        guideInitialTab={modals.guideModalConfig.initialTab}
        guideInitialCategory={modals.guideModalConfig.initialCategory}
        detailMasechetEn={modals.detailMasechetEn}
        activeMasechetEn={home.activeMasechetEn}
        queuedNextMasechetEn={home.queuedNextMasechetEn}
        pickerIntent={modals.personalPickerIntent}
        pinnedMasechtot={home.pinnedMasechtot}
        records={home.records}
        onSelectMasechet={home.handleSelectMasechet}
        onOpenMasechetDetail={home.handleOpenMasechetDetail}
        onClosePicker={modals.closePersonalPicker}
        onToggleHomeActive={home.handleToggleHomeActive}
        onToggleDafLearned={togglePersonalDafLearned}
        onOpenReader={home.handleOpenPersonalReader}
        onOpenPicker={modals.openPersonalPicker}
        onCloseDetail={modals.closePersonalDetail}
        onCloseGuide={modals.closeGuide}
        showUnmarkConfirm={home.showUnmarkConfirm}
        onConfirmUnmark={home.handleConfirmUnmark}
        onCancelUnmark={home.handleCancelUnmark}
      />

      <CatchUpModal
        visible={catchUp.showCatchUpModal}
        items={catchUp.catchUpItems}
        onConfirm={catchUp.handleCatchUpConfirm}
        onClose={() => catchUp.setShowCatchUpModal(false)}
        confirmNoun={catchUp.catchUpNoun}
      />

      <HomeConfettiOverlay visible={home.showConfetti} onAnimationEnd={home.handleConfettiEnd} />
    </View>
  );
}
