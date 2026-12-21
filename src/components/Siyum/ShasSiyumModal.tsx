import React, { useMemo, useEffect, useState, useRef, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ConfettiCannon from 'react-native-confetti-cannon';
import { useTheme } from '../../theme';
import { createSiyumModalStyles } from './siyumModalStyles';
import { triggerSuccess } from '../../utils/haptics';
import { useAllowConfetti } from '../../hooks/useAccessibilityInfo';
import SharePreviewModal from '../Share/SharePreviewModal';
import type { ShasShareData } from '../../utils/shareProgressImage';
import { SHAS_TOTAL_PAGES } from '../../utils/dafYomiCycle';
import { SHAS_MASECHTOT } from '../../data/shas';

interface ShasSiyumModalProps {
  visible: boolean;
  completedCount?: number;
  onClose: () => void;
}

export default function ShasSiyumModal({
  visible,
  completedCount = 1,
  onClose,
}: ShasSiyumModalProps) {
  const theme = useTheme();
  const styles = useMemo(() => createSiyumModalStyles(theme), [theme]);
  const { width } = useWindowDimensions();
  const [showConfetti, setShowConfetti] = useState(false);
  const [showSharePreview, setShowSharePreview] = useState(false);
  const hasCelebratedRef = useRef(false);

  const shareData = useMemo<ShasShareData>(
    () => ({
      variant: 'shas',
      progress: 1,
      percentage: '100.0',
      learnedDafim: SHAS_TOTAL_PAGES,
      completedMasechtot: SHAS_MASECHTOT.length,
    }),
    [],
  );

  useEffect(() => {
    if (visible) {
      if (!hasCelebratedRef.current) {
        hasCelebratedRef.current = true;
        setShowConfetti(true);
        void triggerSuccess();
      }
    } else {
      hasCelebratedRef.current = false;
      setShowConfetti(false);
      setShowSharePreview(false);
    }
  }, [visible]);

  const confettiVisible = useAllowConfetti(showConfetti, setShowConfetti);

  const handleOpenSharePreview = useCallback(() => {
    setShowConfetti(false);
    setShowSharePreview(true);
  }, []);

  const handleCloseSharePreview = useCallback(() => {
    setShowSharePreview(false);
  }, []);

  if (!visible) return null;

  const summaryText =
    completedCount > 1
      ? `זכית לסיים את כל ${SHAS_TOTAL_PAGES} דפי הש״ס (סיום מספר ${completedCount})`
      : `זכית לסיים את כל ${SHAS_TOTAL_PAGES} דפי הש״ס`;

  return (
    <>
      <Modal
        visible={visible && !showSharePreview}
        transparent
        animationType="fade"
        onRequestClose={onClose}
      >
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
          <View style={styles.modalContainer}>
            <View style={styles.headerGradient}>
              <View style={styles.crownIconContainer}>
                <Ionicons name="trophy-outline" size={36} color={theme.colors.accent} />
              </View>
              <Text style={styles.title}>מַזָּל טוֹב!</Text>
              <Text style={styles.subtitle}>הדרן עלך כל הש״ס</Text>
            </View>

            <View style={styles.body}>
              <View style={styles.verseCard}>
                <Text style={styles.completionText}>{summaryText}</Text>
              </View>
            </View>

            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={styles.shareButton}
                onPress={handleOpenSharePreview}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="שתף כרטיס סיום הש״ס"
              >
                <Ionicons name="image-outline" size={20} color={theme.colors.surface} />
                <Text style={styles.shareButtonText}>שתף תמונת סיום הש״ס</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={onClose}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="סגור"
              >
                <Text style={styles.closeButtonText}>סגור</Text>
              </TouchableOpacity>
            </View>
          </View>

          {confettiVisible && (
            <View style={styles.confettiContainer} pointerEvents="none">
              <ConfettiCannon
                count={260}
                origin={{ x: width / 2, y: -50 }}
                fadeOut
                fallSpeed={3200}
                explosionSpeed={350}
                colors={[theme.colors.accent, theme.colors.surface, theme.colors.success]}
                onAnimationEnd={() => setShowConfetti(false)}
              />
            </View>
          )}
        </View>
      </Modal>

      <SharePreviewModal
        visible={visible && showSharePreview}
        onClose={handleCloseSharePreview}
        data={shareData}
      />
    </>
  );
}
