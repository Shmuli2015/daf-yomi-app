import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SHAS_MASECHTOT } from '../../data/shas';
import { stripNiqqud } from '../../utils/shas';
import { formatProgressCount } from '../../utils/dafStatus';
import { useTheme } from '../../theme';
import { createMasechetCardStyles } from './MasechetCard.styles';

export interface MasechetData {
  m: typeof SHAS_MASECHTOT[0];
  total: number;
  learned: number;
  percent: number;
  isCompleted: boolean;
}

interface MasechetCardProps {
  data: MasechetData;
  index: number;
  onPress: (masechetEn: string) => void;
  onLongPress: (masechetEn: string) => void;
}

const MasechetCard = React.memo(function MasechetCard({
  data,
  onPress,
  onLongPress,
}: MasechetCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createMasechetCardStyles(theme), [theme]);

  const clampedPercent = Math.min(100, Math.max(0, data.percent));
  const masechetName = stripNiqqud(data.m.he);
  const cardLabel = `${masechetName}, ${
    data.isCompleted
      ? 'הושלמה במלואה'
      : `${data.learned} מתוך ${data.m.pages} דפים נלמדו, ${clampedPercent} אחוזים`
  }`;

  return (
    <View style={styles.cardWrapper}>
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={() => onPress(data.m.en)}
        onLongPress={() => onLongPress(data.m.en)}
        delayLongPress={400}
        accessibilityRole="button"
        accessibilityLabel={cardLabel}
        accessibilityHint="לחיצה קצרה פותחת את רשת הדפים. לחיצה ארוכה מסמנת או מבטלת את כל המסכת"
        style={[styles.card, data.isCompleted ? styles.cardCompleted : styles.cardDefault]}
      >
        <View style={styles.cardHeader}>
          <Text
            style={[styles.masechetName, data.isCompleted && styles.masechetNameCompleted]}
            numberOfLines={2}
          >
            {masechetName}
          </Text>
          {data.isCompleted && (
            <View style={styles.completedBadgeHeader}>
              <Text style={styles.completedCheckHeader}>✓</Text>
            </View>
          )}
        </View>

        <View style={styles.cardBody}>
          <View style={styles.statsRow}>
            <Text style={styles.progressText}>
              {`\u200E${formatProgressCount(data.learned)} / ${data.total}\u200E`} דפים
            </Text>
            {data.isCompleted ? (
              <View style={styles.percentPillCompleted}>
                <Text style={styles.percentPillCompletedText}>100%</Text>
              </View>
            ) : (
              <View style={styles.percentPill}>
                <Text style={styles.percentPillText}>{data.percent}%</Text>
              </View>
            )}
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                data.isCompleted ? styles.progressFillCompleted : styles.progressFillDefault,
                { width: `${clampedPercent}%` },
              ]}
            />
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}, (prev, next) => (
  prev.data === next.data &&
  prev.onPress === next.onPress &&
  prev.onLongPress === next.onLongPress
));

export default MasechetCard;


