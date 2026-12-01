import React, { useMemo as useReactMemo, useState, useCallback, useRef } from "react";
import { ScrollView, View, Text, StyleSheet, type ScrollViewInstance } from "react-native";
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
import { useAppStore } from "../store/useAppStore";
import { SHAS_MASECHTOT } from "../data/shas";
import { useTheme } from "../theme";
import type { MainTabParamList, RootStackParamList } from "../navigation/types";
import type { ShasShareData } from "../utils/shareProgressImage";

export default function HistoryScreen() {
  const scrollRef = useRef<ScrollViewInstance>(null);
  useScrollToTop(scrollRef as never);
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList, "History">>();
  const rootNavigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<MainTabParamList, "History">>();
  const openMasechetEn = route.params?.openMasechetEn;
  const returnToHomeOnClose = route.params?.returnToHomeOnClose;
  const theme = useTheme();
  const styles = useReactMemo(() => createStyles(theme), [theme]);
  const progressCache = useAppStore(state => state.progressCache);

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
      return SHAS_MASECHTOT.filter((m) => {
        const progress = progressCache.masechetProgress.get(m.he);
        return progress && progress.total > 0 && progress.learned >= progress.total;
      }).length;
    },
    [progressCache],
  );

  const progress = totalDafim > 0 ? learnedDafim / totalDafim : 0;
  const percentage = (progress * 100).toFixed(1);

  const [shareVisible, setShareVisible] = useState(false);
  const [shareData, setShareData] = useState<ShasShareData | null>(null);
  const [showQuickJump, setShowQuickJump] = useState(false);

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
            <View style={styles.headerRow}>
              <View style={styles.accentBar} />
              <Text style={styles.pageTitle}>התקדמות בש״ס</Text>
            </View>
            <Text style={styles.pageSubtitle}>מעקב לימוד של כל מסכתות הש״ס</Text>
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
    </View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    outer: {
      flex: 1,
      position: "relative",
      backgroundColor: theme.colors.background,
    },
    safeArea: { flex: 1, backgroundColor: "transparent" },
    scroll: { flex: 1, backgroundColor: "transparent" },
    content: { paddingTop: 24, paddingBottom: 12 },
    pageHeader: {
      paddingHorizontal: 20,
      marginBottom: 20,
      alignItems: "flex-start",
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginBottom: 4,
    },
    accentBar: {
      width: 4,
      height: 32,
      backgroundColor: theme.colors.accent,
      borderRadius: 2,
    },
    pageTitle: {
      fontSize: 30,
      fontWeight: "900",
      color: theme.colors.primary,
      letterSpacing: -0.5,
    },
    pageSubtitle: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      fontWeight: "600",
    },
    heroWrapper: {
      position: "relative",
    },
    shareButtonRow: {
      position: "absolute",
      top: 24,
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "flex-end",
      paddingEnd: 52,
      zIndex: 1,
    },
  });
