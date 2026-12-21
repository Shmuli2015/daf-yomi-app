import React, { useMemo, useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  useWindowDimensions,
  Pressable,
  Animated,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import ConfettiCannon from 'react-native-confetti-cannon';
import { Ionicons } from '@expo/vector-icons';
import { SHAS_MASECHTOT } from '../../data/shas';
import { stripNiqqud } from '../../utils/shas';
import { useTheme } from '../../theme';
import BulkActionConfirmOverlay from './BulkActionConfirmOverlay';
import FullscreenLoadingOverlay from './FullscreenLoadingOverlay';
import DafCell from './DafCell';
import DafMarkMenuModal from '../DafMarkMenuModal';
import MasechetModalModeToggle from './MasechetModalModeToggle';
import MasechetModalStats from './MasechetModalStats';
import SiyumModal from '../Siyum/SiyumModal';
import ShareIconButton from '../Share/ShareIconButton';
import SharePreviewModal from '../Share/SharePreviewModal';
import type { SiyumShareData } from '../../utils/shareProgressImage';
import SheetDragHandle from '../SheetDragHandle';
import { createMasechetModalStyles } from './MasechetModal.styles';
import { useMasechetModal } from './useMasechetModal';
import { useAllowConfetti } from '../../hooks/useAccessibilityInfo';

interface MasechetModalProps {
  masechet: typeof SHAS_MASECHTOT[0];
  onClose: () => void;
}

export default function MasechetModal({
  masechet,
  onClose,
}: MasechetModalProps) {
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const styles = useMemo(() => createMasechetModalStyles(theme), [theme]);
  const [sharePreviewVisible, setSharePreviewVisible] = useState(false);

  const {
    mode,
    setMode,
    effectiveMode,
    isPersonalEnabled,
    showModeToggle,
    isHomeActive,
    handleToggleHomeActive,
    dafimArray,
    numColumns,
    masechetStats,
    pct,
    pendingAction,
    isLoading,
    handleMarkAllPress,
    handleUnmarkAllPress,
    handleConfirm,
    handleCancel,
    showConfetti,
    setShowConfetti,
    showSiyum,
    closeSiyum,
    selectedDafForMenu,
    handleToggleDafStable,
    handleLongPressDafStable,
    panHandlers,
    dismiss,
    sheetAnimatedStyle,
    overlayAnimatedStyle,
    animationType,
    keyExtractor,
    getItemLayout,
    getCellProps,
    handleMenuSelectFull,
    handleMenuSelectHalfA,
    handleMenuSelectHalfB,
    handleMenuSaveStopPoint,
    handleMenuUnmark,
    handleMenuCancel,
    menuPartialAmud,
    menuStopPoint,
    menuShowUnmark,
  } = useMasechetModal({
    masechet,
    onClose,
    windowWidth,
  });

  const renderItem = useCallback(
    ({ item: dafNum }: { item: number }) => (
      <DafCell
        {...getCellProps(dafNum)}
        accentColor={theme.colors.accent}
        onPress={handleToggleDafStable}
        onLongPress={handleLongPressDafStable}
        styles={styles}
      />
    ),
    [getCellProps, handleToggleDafStable, handleLongPressDafStable, styles, theme.colors.accent],
  );
  const confettiVisible = useAllowConfetti(showConfetti, setShowConfetti);
  const isCompleted = masechetStats.total > 0 && masechetStats.learned >= masechetStats.total;
  const siyumShareData = useMemo<SiyumShareData>(
    () => ({ variant: 'siyum', masechetHe: masechet.he, totalPages: masechet.pages }),
    [masechet.he, masechet.pages],
  );
  const handleOpenSharePreview = useCallback(() => {
    setSharePreviewVisible(true);
  }, []);
  const handleCloseSharePreview = useCallback(() => {
    setSharePreviewVisible(false);
  }, []);

  return (
    <Modal
      visible
      transparent
      animationType={animationType}
      onRequestClose={dismiss}
      statusBarTranslucent={Platform.OS === 'android'}
    >
      <View style={styles.overlayRoot}>
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.overlayDim, overlayAnimatedStyle]}
        />
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} />
        <View style={[styles.sheetLayer, { paddingTop: insets.top + 8 }]} pointerEvents="box-none">
          <Animated.View
            pointerEvents="auto"
            style={[styles.sheetFill, sheetAnimatedStyle]}
          >
            <SafeAreaView style={styles.modalSafe} edges={['bottom']}>
              <View style={styles.handleSpacing}>
                <SheetDragHandle panHandlers={panHandlers} />
              </View>

              <View style={styles.modalHeaderContainer}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{stripNiqqud(masechet.he)}</Text>
                  <View style={styles.headerActions}>
                    {isCompleted && <ShareIconButton onPress={handleOpenSharePreview} />}
                    {isPersonalEnabled && (
                      <TouchableOpacity
                        onPress={handleToggleHomeActive}
                        style={[styles.homeActionBtn, isHomeActive && styles.homeActionBtnActive]}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name={isHomeActive ? 'star' : 'star-outline'}
                          size={14}
                          color={isHomeActive ? theme.colors.white : theme.colors.accent}
                        />
                        <Text style={[styles.homeActionText, isHomeActive && styles.homeActionTextActive]}>
                          {isHomeActive ? 'ראשי' : 'קבע כראשי'}
                        </Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity onPress={dismiss} style={styles.closeBtn} activeOpacity={0.7}>
                      <Text style={styles.closeBtnText}>סגור</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {showModeToggle && (
                  <MasechetModalModeToggle
                    mode={mode}
                    onModeChange={setMode}
                    dafYomiCount={masechetStats.dafYomiLearned}
                    personalCount={masechetStats.personalLearned}
                  />
                )}

                <MasechetModalStats
                  totalLearned={masechetStats.learned}
                  totalPages={masechetStats.total}
                  percentage={pct}
                  showPersonalTrack={isPersonalEnabled}
                />

                <View style={styles.actionButtons}>
                  <TouchableOpacity onPress={handleMarkAllPress} style={styles.markAllBtn} activeOpacity={0.7}>
                    <Text style={styles.markAllBtnText}>
                      {effectiveMode === 'personal' ? 'סמן הכל באישי' : 'סמן הכל'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleUnmarkAllPress} style={styles.unmarkAllBtn} activeOpacity={0.7}>
                    <Text style={styles.unmarkAllBtnText}>
                      {effectiveMode === 'personal' ? 'בטל הכל באישי' : 'בטל הכל'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <FlatList
                data={dafimArray}
                keyExtractor={keyExtractor}
                numColumns={numColumns}
                key={`masechet-grid-${numColumns}`}
                columnWrapperStyle={styles.dafRow}
                contentContainerStyle={styles.modalContent}
                initialNumToRender={36}
                maxToRenderPerBatch={24}
                windowSize={5}
                getItemLayout={getItemLayout}
                removeClippedSubviews={Platform.OS === 'android'}
                showsVerticalScrollIndicator={true}
                renderItem={renderItem}
                ListFooterComponent={<View style={{ height: 24 }} />}
              />

              {confettiVisible && (
                <View style={styles.confettiContainer} pointerEvents="none">
                  <ConfettiCannon
                    count={180}
                    origin={{ x: windowWidth / 2, y: -20 }}
                    fadeOut={true}
                    fallSpeed={3500}
                    onAnimationEnd={() => setShowConfetti(false)}
                  />
                </View>
              )}

              <BulkActionConfirmOverlay
                variant={pendingAction}
                dafCount={dafimArray.length}
                onConfirm={handleConfirm}
                onCancel={handleCancel}
              />

              <FullscreenLoadingOverlay visible={isLoading} />

              {selectedDafForMenu !== null && (
                <DafMarkMenuModal
                  visible={selectedDafForMenu !== null}
                  partialAmud={menuPartialAmud}
                  stopPoint={menuStopPoint}
                  onSaveStopPoint={handleMenuSaveStopPoint}
                  showUnmark={menuShowUnmark}
                  onSelectFull={handleMenuSelectFull}
                  onSelectHalfA={handleMenuSelectHalfA}
                  onSelectHalfB={handleMenuSelectHalfB}
                  onUnmark={handleMenuUnmark}
                  onCancel={handleMenuCancel}
                />
              )}

              <SiyumModal
                visible={showSiyum}
                masechetHe={masechet.he}
                totalPages={masechet.pages}
                onClose={closeSiyum}
              />

              <SharePreviewModal
                visible={sharePreviewVisible}
                onClose={handleCloseSharePreview}
                data={siyumShareData}
              />
            </SafeAreaView>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}
