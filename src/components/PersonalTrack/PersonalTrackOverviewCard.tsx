import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';
import { createPersonalTrackOverviewCardStyles } from './PersonalTrackOverviewCard.styles';

interface PersonalTrackOverviewCardProps {
  totalLearned: number;
  onOpenPicker: () => void;
  onOpenGuide?: () => void;
}

export default function PersonalTrackOverviewCard({
  totalLearned,
  onOpenPicker,
  onOpenGuide,
}: PersonalTrackOverviewCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalTrackOverviewCardStyles(theme), [theme]);

  if (totalLearned === 0) {
    return (
      <View style={styles.outerContainer}>
        <TouchableOpacity
          style={styles.emptyContainer}
          activeOpacity={0.85}
          onPress={onOpenPicker}
        >
          <LinearGradient
            colors={[theme.colors.accent + '0C', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.emptyHeaderRow}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="bookmark-outline" size={22} color={theme.colors.accent} />
            </View>
            <View style={styles.emptyTitleSection}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.emptyTitle}>המסלול האישי שלי</Text>
                {onOpenGuide && (
                  <TouchableOpacity
                    onPress={onOpenGuide}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    accessibilityRole="button"
                    accessibilityLabel="הסבר על המסלול האישי"
                  >
                    <Ionicons
                      name="help-circle-outline"
                      size={18}
                      color={theme.colors.accent}
                    />
                  </TouchableOpacity>
                )}
              </View>
              <Text style={styles.emptySubtitle}>מעקב עצמאי אחר מסכת לבחירתך בקצב שלך</Text>
            </View>
          </View>

          <View style={styles.addBtn}>
            <Ionicons name="add-circle" size={18} color={theme.colors.onAccent} />
            <Text style={styles.addBtnText}>בחר מסכת ללימוד</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.outerContainer}>
      <View style={styles.container}>
        <LinearGradient
          colors={[theme.colors.accent + '10', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="bookmark" size={18} color={theme.colors.accent} />
            </View>
            <View>
              <Text style={styles.bannerTag}>לימוד אישי</Text>
              <Text style={styles.masechetTitle}>מעקב ש״ס אישי</Text>
            </View>
          </View>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>{totalLearned} דפים נלמדו</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryActionBtn}
          onPress={onOpenPicker}
          activeOpacity={0.8}
        >
          <Ionicons name="apps-outline" size={16} color={theme.colors.onAccent} />
          <Text style={styles.primaryActionText}>לכל מסכתות הש״ס</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
