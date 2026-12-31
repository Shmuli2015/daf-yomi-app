import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createGuideReaderLegendCardStyles } from './GuideReaderLegendCard.styles';

interface ReaderIconItem {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  hint: string;
}

const READER_LEGEND_ITEMS: ReaderIconItem[] = [
  {
    id: 'mark',
    icon: 'checkmark-circle-outline',
    label: 'סימון דף',
    hint: 'ארוכה לחצי דף ועצירה',
  },
  {
    id: 'fullscreen',
    icon: 'expand-outline',
    label: 'מסך מלא',
    hint: 'קריאה ללא סרגלים',
  },
  {
    id: 'display',
    icon: 'options-outline',
    label: 'הגדרות תצוגה',
    hint: 'צבע, גופן וריווח שורות',
  },
  {
    id: 'autoscroll',
    icon: 'swap-vertical-outline',
    label: 'גלילה אוטומטית',
    hint: '5 מהירויות קריאה',
  },
  {
    id: 'speech',
    icon: 'volume-high-outline',
    label: 'הקראה קולית',
    hint: 'גמרא בקול, באנדרואיד',
  },
  {
    id: 'search',
    icon: 'search-outline',
    label: 'חיפוש בעמוד',
    hint: 'טקסט וגם מפרשים',
  },
  {
    id: 'nikud',
    icon: 'eye-outline',
    label: 'ניקוד בגמרא',
    hint: 'הדלקה וכיבוי ניקוד',
  },
  {
    id: 'notes',
    icon: 'document-text-outline',
    label: 'הערות בחברותא',
    hint: 'הצגת הערות שוליים',
  },
  {
    id: 'help',
    icon: 'help-circle-outline',
    label: 'עזרה לקורא',
    hint: 'שאלות נפוצות לקורא',
  },
];

export const GuideReaderLegendCard = React.memo(function GuideReaderLegendCard() {
  const theme = useTheme();
  const styles = useMemo(() => createGuideReaderLegendCardStyles(theme), [theme]);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Ionicons name="apps-outline" size={14} color={theme.colors.accent} />
        <Text style={styles.headerTitle}>מקרא כפתורי הקורא</Text>
      </View>

      <View style={styles.grid}>
        {READER_LEGEND_ITEMS.map((item) => (
          <View key={item.id} style={styles.item}>
            <View style={styles.iconBox}>
              <Ionicons name={item.icon} size={15} color={theme.colors.accent} />
            </View>
            <View style={styles.textWrap}>
              <Text style={styles.itemLabel} numberOfLines={1}>
                {item.label}
              </Text>
              <Text style={styles.itemHint} numberOfLines={1}>
                {item.hint}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
});

export default GuideReaderLegendCard;
