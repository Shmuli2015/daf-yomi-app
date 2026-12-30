import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createGuideQuickStartCardStyles } from './GuideQuickStartCard.styles';

interface QuickStartStep {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}

const QUICK_START_STEPS: QuickStartStep[] = [
  {
    id: 'read',
    icon: 'book-outline',
    title: '1. לומדים את הדף',
    description: 'לחצו על "לימוד הדף" בדף היומי, או על "פתח ללימוד" בלימוד אישי, לפתיחת הקורא.',
  },
  {
    id: 'mark',
    icon: 'checkmark-circle-outline',
    title: '2. מסמנים התקדמות',
    description: 'לחיצה קצרה מסמנת דף מלא. לחיצה ארוכה פותחת חצי דף ונקודת עצירה.',
  },
  {
    id: 'customize',
    icon: 'options-outline',
    title: '3. מתאימים לקצב שלכם',
    description: 'בהגדרות קובעים תזכורת יומית, לימוד ללא רשת, או מעבר ללימוד אישי בלבד.',
  },
];

export const GuideQuickStartCard = React.memo(function GuideQuickStartCard() {
  const theme = useTheme();
  const styles = useMemo(() => createGuideQuickStartCardStyles(theme), [theme]);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerIconBox}>
          <Ionicons name="rocket-outline" size={16} color={theme.colors.accent} />
        </View>
        <View style={styles.headerTextWrap}>
          <Text style={styles.title}>התחלה מהירה ב-3 צעדים</Text>
          <Text style={styles.subtitle}>כל מה שצריך כדי להתחיל ללמוד בקלות</Text>
        </View>
      </View>

      <View style={styles.stepsList}>
        {QUICK_START_STEPS.map((step) => (
          <View key={step.id} style={styles.stepRow}>
            <View style={styles.stepBadge}>
              <Ionicons name={step.icon} size={15} color={theme.colors.accent} />
            </View>
            <View style={styles.stepTextWrap}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepDesc}>{step.description}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
});

export default GuideQuickStartCard;
