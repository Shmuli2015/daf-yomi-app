import React, { useMemo as useReactMemo, useState, useCallback, useRef } from "react";
import { ScrollView, View, Text, type ScrollViewInstance } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, useScrollToTop, type RouteProp } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import MasechetGrid from "../components/Shas/MasechetGrid";
import ShasProgressHero from "../components/Shas/ShasProgressHero";
import ScreenTopGradient from "../components/ScreenTopGradient";
import ShareIconButton from "../components/Share/ShareIconButton";
import SharePreviewModal from "../components/Share/SharePreviewModal";
import QuickJumpModal from "../components/QuickJump/QuickJumpModal";
import GuideHelpButton from "../components/Guide/GuideHelpButton";
import GuideModal from "../components/Guide/GuideModalGate";
import { useAppStore } from "../store/useAppStore";
import { SHAS_MASECHTOT } from "../data/shas";
import { useTheme } from "../theme";
import type { MainTabParamList, RootStackParamList } from "../navigation/types";
import type { ShasShareData } from "../utils/shareProgressImage";
import { formatShasPercent } from "../utils/shasPercent";
import { createHistoryScreenStyles } from "./HistoryScreen.styles";

export default function HistoryScreen() {
  const scrollRef = useRef<ScrollViewInstance>(null);
  useScrollToTop(scrollRef as never);
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList, "History">>();
  const rootNavigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<MainTabParamList, "History">>();
  const openMasechetEn = route.params?.openMasechetEn;
  const returnToHomeOnClose = route.params?.returnToHomeOnClose;
  const theme = useTheme();
  const styles = useReactMemo(() => createHistoryScreenStyles(theme), [theme]);
  const progressCache = useAppStore(state => state.progressCache);
  const completedCyclesCount = useAppStore(state => state.completedCyclesCount);

  const totalDafim = useReactMemo(
    () => SHAS_MASECHTOT.reduce((acc, m) => acc + m.pages, 0),
    [],
  );
  
  const learnedDafim = useReactMemo(
    () => progressCache?.totalShasProgress.learnedCount || 0,
    [progressCache],
  );
  
  const completedMasechtot = useReactMemo(
    () => {
      if (!progressCache) return 0;
      let total = 0;
      for (const seder of progressCache.sederProgress.values()) {
        total += seder.completedMasechtot;
      }
      return total;
    },
    [progressCache],
  );

  const progress = totalDafim > 0 ? learnedDafim / totalDafim : 0;
  const percentage = formatShasPercent(learnedDafim, totalDafim);

  const [shareVisible, setShareVisible] = useState(false);
  const [shareData, setShareData] = useState<ShasShareData | null>(null);
  const [showQuickJump, setShowQuickJump] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const handleSharePress = useCallback(() => {
    setShareData({
      variant: 'shas',
      progress,
      percentage,
      learnedDafim,
      completedMasechtot,
    });
    setShareVisible(true);
  }, [progress, percentage, learnedDafim, completedMasechtot]);

  const handleShareClose = useCallback(() => {
    setShareVisible(false);
  }, []);

  const handleOpenMasechetConsumed = useCallback(() => {
    if (route.params?.openMasechetEn || route.params?.returnToHomeOnClose) {
      navigation.setParams({ openMasechetEn: undefined, returnToHomeOnClose: undefined });
    }
  }, [navigation, route.params?.openMasechetEn, route.params?.returnToHomeOnClose]);

  const handleReturnToHome = useCallback(() => {
    navigation.navigate("Home");
  }, [navigation]);

  return (
    <View style={styles.outer}>
      <ScreenTopGradient />
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <Animated.View entering={FadeIn.duration(450)}>
          <View style={styles.pageHeader}>
            <View style={styles.headerLine}>
              <View style={styles.headerTextGroup}>
                <View style={styles.headerRow}>
                  <View style={styles.accentBar} />
                  <Text style={styles.pageTitle}>התקדמות בש״ס</Text>
                </View>
                <Text style={styles.pageSubtitle}>מעקב לימוד של כל מסכתות הש״ס</Text>
              </View>
              <GuideHelpButton
                onPress={() => setShowGuide(true)}
                accessibilityLabel="מדריך למסך הש״ס"
              />
            </View>
          </View>
          </Animated.View>

          <View style={styles.heroWrapper}>
            <View style={styles.shareButtonRow} pointerEvents="box-none">
              <ShareIconButton onPress={handleSharePress} />
            </View>
            <ShasProgressHero
              progress={progress}
              percentage={percentage}
              learnedDafim={learnedDafim}
              completedMasechtot={completedMasechtot}
              totalDafim={totalDafim}
              completedCyclesCount={completedCyclesCount}
            />
          </View>

          <MasechetGrid
            openMasechetEn={openMasechetEn}
            returnToHomeOnClose={returnToHomeOnClose}
            onOpenMasechetConsumed={handleOpenMasechetConsumed}
            onReturnToHome={handleReturnToHome}
            onOpenQuickJump={() => setShowQuickJump(true)}
          />
        </ScrollView>
      </SafeAreaView>

      <SharePreviewModal visible={shareVisible} onClose={handleShareClose} data={shareData} />

      <QuickJumpModal
        visible={showQuickJump}
        onNavigate={(params) => {
          rootNavigation.navigate("TzuratHadaf", {
            masechetEn: params.masechetEn,
            masechetHe: params.masechetHe,
            dafNum: params.dafNum,
            amud: params.amud,
          });
        }}
        onClose={() => setShowQuickJump(false)}
      />

      <GuideModal
        visible={showGuide}
        onClose={() => setShowGuide(false)}
        initialTab="faq"
        initialCategory="progress"
      />
    </View>
  );
}
