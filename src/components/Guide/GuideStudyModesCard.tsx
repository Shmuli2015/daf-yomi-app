import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createGuideStudyModesCardStyles } from './GuideStudyModesCard.styles';

interface StudyModeOption {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}

const STUDY_MODE_OPTIONS: StudyModeOption[] = [
  {
    id: 'daf-yomi',
    icon: 'calendar-outline',
    title: 'דף יומי',
    description: 'מעקב לפי מחזור הדף היומי העולמי בבית, בלוח ובתזכורות.',
  },
  {
    id: 'parallel-personal',
    icon: 'bookmark-outline',
    title: 'מסלול אישי במקביל',
    description: 'באנר נוסף בבית למסכתות בקצב עצמאי, בלי לשנות את הדף היומי.',
  },
  {
    id: 'personal-only',
    icon: 'school-outline',
    title: 'לימוד אישי בלבד',
    description: 'הבית, הלוח והתזכורות מתמקדים ביעד האישי שלך (מסכת, דף התחלה, קצב וימי מנוחה).',
  },
];

export const GuideStudyModesCard = React.memo(function GuideStudyModesCard() {
  const theme = useTheme();
  const styles = useMemo(() => createGuideStudyModesCardStyles(theme), [theme]);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Ionicons name="git-compare-outline" size={14} color={theme.colors.accent} />
        <Text style={styles.headerTitle}>מה ההבדל בין מצבי הלימוד?</Text>
      </View>

      <View style={styles.rows}>
        {STUDY_MODE_OPTIONS.map((option) => (
          <View key={option.id} style={styles.row}>
            <View style={styles.iconBox}>
              <Ionicons name={option.icon} size={15} color={theme.colors.accent} />
            </View>
            <View style={styles.textWrap}>
              <Text style={styles.rowTitle}>{option.title}</Text>
              <Text style={styles.rowDesc}>{option.description}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
});

export default GuideStudyModesCard;
