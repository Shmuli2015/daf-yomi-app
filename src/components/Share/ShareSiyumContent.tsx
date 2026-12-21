import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import type { ShareCardThemeMode } from './ShareFrame';
import { createShareSiyumContentStyles } from './ShareSiyumContent.styles';

interface ShareSiyumContentProps {
  masechetHe: string;
  totalPages: number;
  cardTheme?: ShareCardThemeMode;
}

export default function ShareSiyumContent({
  masechetHe,
  totalPages,
  cardTheme = 'dark',
}: ShareSiyumContentProps) {
  const theme = useTheme();
  const isDark = cardTheme === 'dark';
  const styles = useMemo(() => createShareSiyumContentStyles(theme, isDark), [theme, isDark]);

  return (
    <View style={styles.root}>
      <View style={styles.crownOuterRing}>
        <View style={styles.crownInnerRing}>
          <Ionicons name="ribbon" size={88} color={theme.colors.accent} />
        </View>
      </View>

      <Text style={styles.congratsTitle}>מזל טוב!</Text>
      <Text style={styles.completionSubtitle}>לרגל סיום והשלמת</Text>

      <View style={styles.masechetRow}>
        <View style={styles.flourishLine} />
        <Text style={styles.masechetName}>מסכת {masechetHe}</Text>
        <View style={styles.flourishLine} />
      </View>

      <View style={styles.pagesPill}>
        <Text style={styles.pagesText}>זכית לסיים {totalPages} דפי גמרא</Text>
      </View>

      <View style={styles.hadranCard}>
        <Text style={styles.hadranLine1}>
          הדרן עלך מסכת {masechetHe} והדרך עלן
        </Text>
        <Text style={styles.hadranLine2}>
          דעתן עלך ודעתך עלן • תורה צוה לנו משה
        </Text>
      </View>
    </View>
  );
}
