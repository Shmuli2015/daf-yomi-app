import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import BottomSheetModal from '../BottomSheetModal';
import { useTheme } from '../../theme';
import { triggerImpact } from '../../utils/haptics';
import {
  buildStopPointFromSegment,
  cleanSegmentPlainText,
  formatSegmentForShare,
  type ReaderSegmentActionTarget,
} from '../../utils/readerSegmentShare';
import { createSegmentActionsSheetStyles } from './SegmentActionsSheet.styles';

interface SegmentActionsSheetProps {
  target: ReaderSegmentActionTarget | null;
  locationLabel: string;
  canSaveStopPoint: boolean;
  onSaveStopPoint: (stopPoint: string) => void;
  onCopied?: () => void;
  onReadFrom?: (segmentIndex: number) => void;
  onClose: () => void;
}

export default function SegmentActionsSheet({
  target,
  locationLabel,
  canSaveStopPoint,
  onSaveStopPoint,
  onCopied,
  onReadFrom,
  onClose,
}: SegmentActionsSheetProps) {
  const theme = useTheme();
  const styles = useMemo(() => createSegmentActionsSheetStyles(theme), [theme]);

  const previewText = useMemo(
    () => (target ? cleanSegmentPlainText(target.text) : ''),
    [target],
  );

  const handleCopy = async () => {
    if (!target) return;
    triggerImpact('light');
    try {
      await Clipboard.setStringAsync(formatSegmentForShare(locationLabel, target));
      onCopied?.();
    } catch {
    }
    onClose();
  };

  const handleShare = async () => {
    if (!target) return;
    triggerImpact('light');
    const message = formatSegmentForShare(locationLabel, target);
    onClose();
    try {
      await Share.share({ message });
    } catch {
    }
  };

  const handleMarkStopPoint = () => {
    if (!target) return;
    triggerImpact('light');
    const snippet = buildStopPointFromSegment(target.text);
    if (snippet) {
      onSaveStopPoint(snippet);
    }
    onClose();
  };

  const handleReadFrom = () => {
    if (target?.segmentIndex === undefined) return;
    const { segmentIndex } = target;
    triggerImpact('light');
    onClose();
    onReadFrom?.(segmentIndex);
  };

  const fullLocationLabel = target?.sourceLabel
    ? `${locationLabel} · ${target.sourceLabel}`
    : locationLabel;

  return (
    <BottomSheetModal visible={target !== null} onClose={onClose}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>פעולות על הקטע</Text>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="סגור"
          >
            <Ionicons name="close" size={18} color={theme.colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={styles.previewBox}>
          <Text style={styles.locationText}>{fullLocationLabel}</Text>
          <Text style={styles.previewText} numberOfLines={2}>
            {previewText}
          </Text>
        </View>

        <View style={styles.actionsList}>
          {onReadFrom && target?.segmentIndex !== undefined ? (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={handleReadFrom}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="הקרא מכאן"
            >
              <View style={styles.actionIconWrap}>
                <Ionicons name="volume-high-outline" size={18} color={theme.colors.accent} />
              </View>
              <View style={styles.actionTextWrap}>
                <Text style={styles.actionTitle}>הקרא מכאן</Text>
                <Text style={styles.actionSubtitle}>הקראה קולית מהקטע הזה והלאה</Text>
              </View>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => void handleCopy()}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="העתק קטע עם מראה מקום"
          >
            <View style={styles.actionIconWrap}>
              <Ionicons name="copy-outline" size={18} color={theme.colors.accent} />
            </View>
            <View style={styles.actionTextWrap}>
              <Text style={styles.actionTitle}>העתק עם מראה מקום</Text>
              <Text style={styles.actionSubtitle}>מעתיק את הקטע הנקי יחד עם שם הדף</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => void handleShare()}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="שתף קטע"
          >
            <View style={styles.actionIconWrap}>
              <Ionicons name="share-social-outline" size={18} color={theme.colors.accent} />
            </View>
            <View style={styles.actionTextWrap}>
              <Text style={styles.actionTitle}>שתף קטע</Text>
              <Text style={styles.actionSubtitle}>שליחה לחברותא או לכל אפליקציה</Text>
            </View>
          </TouchableOpacity>

          {canSaveStopPoint ? (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={handleMarkStopPoint}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="סמן כנקודת עצירה"
            >
              <View style={styles.actionIconWrap}>
                <Ionicons name="bookmark-outline" size={18} color={theme.colors.accent} />
              </View>
              <View style={styles.actionTextWrap}>
                <Text style={styles.actionTitle}>עצרתי כאן</Text>
                <Text style={styles.actionSubtitle}>שומר את תחילת הקטע כנקודת עצירה לדף</Text>
              </View>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </BottomSheetModal>
  );
}
