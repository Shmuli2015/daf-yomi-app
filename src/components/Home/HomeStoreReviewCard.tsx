import React, { useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHomeStoreReviewCard } from '../../hooks/useHomeStoreReviewCard';
import { useTheme } from '../../theme';
import SupportFormModal from '../SupportForm/SupportFormModal';
import { createHomeStoreReviewCardStyles } from './HomeStoreReviewCard.styles';

type HomeStoreReviewCardProps = {
  streakOverride?: number;
};

const CLOSE_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

const HomeStoreReviewCard = React.memo(function HomeStoreReviewCard({
  streakOverride,
}: HomeStoreReviewCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createHomeStoreReviewCardStyles(theme), [theme]);
  const {
    visible,
    supportFormVisible,
    handleRatePress,
    handleSnoozePress,
    handleDismissPress,
    openSupportForm,
    closeSupportForm,
    handleMailOpenFailed,
  } = useHomeStoreReviewCard(streakOverride);

  if (!visible && !supportFormVisible) {
    return null;
  }

  return (
    <>
      {visible ? (
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.titleGroup}>
              <View style={styles.iconBox}>
                <Ionicons name="star" size={18} color={theme.colors.accent} />
              </View>
              <Text style={styles.title}>נהנים ממסע דף?</Text>
            </View>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleDismissPress}
              activeOpacity={0.7}
              hitSlop={CLOSE_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel="סגור בקשת דירוג"
            >
              <Ionicons name="close" size={18} color={theme.colors.textMuted} />
            </TouchableOpacity>
          </View>

          <Text style={styles.body}>
            האפליקציה חינמית וללא פרסומות. דירוג קצר בגוגל פליי עוזר מאוד לעוד לומדים למצוא אותה.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleRatePress}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="דרגו את מסע דף בגוגל פליי"
          >
            <Ionicons name="star-outline" size={18} color={theme.colors.white} />
            <Text style={styles.primaryButtonText}>דרגו בחנות</Text>
          </TouchableOpacity>

          <View style={styles.secondaryRow}>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleSnoozePress}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="אולי אחר כך"
            >
              <Text style={styles.secondaryButtonText}>אולי אחר כך</Text>
            </TouchableOpacity>

            <Text style={styles.dividerDot}>•</Text>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleDismissPress}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="לא להציג בקשת דירוג שוב"
            >
              <Text style={styles.secondaryButtonText}>לא להציג שוב</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.supportLinkButton}
            onPress={openSupportForm}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="יש הצעה או בעיה? כתבו לנו"
          >
            <Text style={styles.supportLinkText}>יש הצעה או בעיה? כתבו לנו</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <SupportFormModal
        visible={supportFormVisible}
        onClose={closeSupportForm}
        onMailOpenFailed={handleMailOpenFailed}
        initialCategory="suggestion"
      />
    </>
  );
});

export default HomeStoreReviewCard;
