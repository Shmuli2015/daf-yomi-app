import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  type ViewInstance,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { useModeSwitcherIndicator } from '../../hooks/useModeSwitcherIndicator';
import {
  getSharePreviewMetrics,
  type ShareAspectRatio,
} from '../../utils/shareAspectRatio';
import {
  captureAndShare,
  waitForShareCaptureReady,
  type ShareProgressData,
} from '../../utils/shareProgressImage';
import BottomSheetModal from '../BottomSheetModal';
import ShareProgressCard from './ShareProgressCard';
import type { ShareCardThemeMode } from './ShareFrame';
import ShareOptionToggleRow from './ShareOptionToggleRow';
import { useSharePreviewOptions } from './useSharePreviewOptions';
import {
  createSharePreviewModalStyles,
  SHARE_PREVIEW_MAX_HEIGHT,
  SHARE_PREVIEW_MAX_WIDTH,
} from './SharePreviewModal.styles';

interface SharePreviewModalProps {
  visible: boolean;
  onClose: () => void;
  data: ShareProgressData | null;
  secondaryAction?: { label: string; onPress: () => void };
}

const SHARE_THEME_TABS: Array<{
  id: ShareCardThemeMode;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { id: 'dark', label: 'כהה מלכותי', icon: 'moon' },
  { id: 'light', label: 'בהיר יוקרתי', icon: 'sunny' },
];

const SHARE_FORMAT_TABS: Array<{
  id: ShareAspectRatio;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { id: '1:1', label: 'ריבוע (1:1)', icon: 'square-outline' },
  { id: '9:16', label: 'סטורי (9:16)', icon: 'phone-portrait-outline' },
];

const SHARE_THEME_IDS = SHARE_THEME_TABS.map((tab) => tab.id);
const SHARE_FORMAT_IDS = SHARE_FORMAT_TABS.map((tab) => tab.id);

export default function SharePreviewModal({
  visible,
  onClose,
  data,
  secondaryAction,
}: SharePreviewModalProps) {
  const theme = useTheme();
  const styles = useMemo(() => createSharePreviewModalStyles(theme), [theme]);
  const captureRef = useRef<ViewInstance>(null);
  const [sharing, setSharing] = useState(false);
  const [captureLaidOut, setCaptureLaidOut] = useState(false);

  const {
    cardTheme,
    setCardTheme,
    aspectRatio,
    setAspectRatio,
    includeDefaultText,
    setIncludeDefaultText,
    includeStoreLink,
    setIncludeStoreLink,
    caption,
  } = useSharePreviewOptions(visible, data);

  const themeSwitcher = useModeSwitcherIndicator(cardTheme, SHARE_THEME_IDS);
  const formatSwitcher = useModeSwitcherIndicator(aspectRatio, SHARE_FORMAT_IDS);

  const previewMetrics = useMemo(
    () =>
      getSharePreviewMetrics(
        aspectRatio,
        SHARE_PREVIEW_MAX_WIDTH,
        SHARE_PREVIEW_MAX_HEIGHT,
      ),
    [aspectRatio],
  );

  useEffect(() => {
    if (visible) {
      setCaptureLaidOut(false);
    } else {
      setSharing(false);
      setCaptureLaidOut(false);
    }
  }, [visible, data, cardTheme, aspectRatio]);

  const handleShare = async () => {
    if (!data || sharing) return;
    setSharing(true);
    try {
      await waitForShareCaptureReady(captureLaidOut);
      await captureAndShare(captureRef, { aspectRatio, message: caption });
    } finally {
      setSharing(false);
    }
  };

  if (!data) return null;

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scrollContent}
      >
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={onClose}
          activeOpacity={0.7}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="סגור"
        >
          <Ionicons name="close" size={22} color={theme.colors.textMuted} />
        </TouchableOpacity>

        <Text style={styles.title}>כך ייראה השיתוף שלך</Text>

        <View style={styles.segmentedControl} onLayout={themeSwitcher.onSwitcherLayout}>
          <Animated.View
            pointerEvents="none"
            style={[styles.indicator, themeSwitcher.indicatorStyle]}
          />
          {SHARE_THEME_TABS.map((tab) => {
            const isActive = cardTheme === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[
                  styles.segmentBtn,
                  isActive && !themeSwitcher.isReady && styles.segmentBtnActiveFallback,
                ]}
                onPress={() => setCardTheme(tab.id)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: isActive }}
              >
                <Ionicons
                  name={tab.icon}
                  size={15}
                  color={isActive ? theme.colors.accent : theme.colors.textMuted}
                />
                <Text
                  style={[styles.segmentText, isActive && styles.segmentTextActive]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.segmentedControl} onLayout={formatSwitcher.onSwitcherLayout}>
          <Animated.View
            pointerEvents="none"
            style={[styles.indicator, formatSwitcher.indicatorStyle]}
          />
          {SHARE_FORMAT_TABS.map((tab) => {
            const isActive = aspectRatio === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[
                  styles.segmentBtn,
                  isActive && !formatSwitcher.isReady && styles.segmentBtnActiveFallback,
                ]}
                onPress={() => setAspectRatio(tab.id)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: isActive }}
              >
                <Ionicons
                  name={tab.icon}
                  size={15}
                  color={isActive ? theme.colors.accent : theme.colors.textMuted}
                />
                <Text
                  style={[styles.segmentText, isActive && styles.segmentTextActive]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.previewContainer}>
          <View
            style={[
              styles.previewWrapper,
              {
                width: previewMetrics.previewWidth,
                height: previewMetrics.previewHeight,
              },
            ]}
          >
            <Animated.View
              key={`${cardTheme}-${aspectRatio}`}
              entering={FadeIn.duration(240)}
              style={{
                width: previewMetrics.cardWidth,
                height: previewMetrics.cardHeight,
                transform: [{ scale: previewMetrics.scale }],
              }}
            >
              <ShareProgressCard
                data={data}
                cardTheme={cardTheme}
                aspectRatio={aspectRatio}
              />
            </Animated.View>
          </View>
        </View>

        <View style={styles.togglesGroup}>
          <ShareOptionToggleRow
            label="צרף טקסט"
            icon="chatbubble-outline"
            value={includeDefaultText}
            onValueChange={setIncludeDefaultText}
          />
          <ShareOptionToggleRow
            label="צרף קישור לחנות"
            icon="link-outline"
            value={includeStoreLink}
            onValueChange={setIncludeStoreLink}
          />
        </View>

        <TouchableOpacity
          style={[styles.shareButton, sharing && styles.shareButtonDisabled]}
          onPress={handleShare}
          activeOpacity={0.8}
          disabled={sharing}
        >
          {sharing ? (
            <ActivityIndicator color={theme.colors.white} />
          ) : (
            <Text style={styles.shareText}>שתף תמונה</Text>
          )}
        </TouchableOpacity>

        {secondaryAction ? (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={secondaryAction.onPress}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={secondaryAction.label}
          >
            <Text style={styles.secondaryText}>{secondaryAction.label}</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.captureHost,
          {
            width: previewMetrics.cardWidth,
            height: previewMetrics.cardHeight,
          },
        ]}
        pointerEvents="none"
        collapsable={false}
      >
        <ShareProgressCard
          ref={captureRef}
          data={data}
          cardTheme={cardTheme}
          aspectRatio={aspectRatio}
          onLayout={() => setCaptureLaidOut(true)}
        />
      </View>
    </BottomSheetModal>
  );
}
