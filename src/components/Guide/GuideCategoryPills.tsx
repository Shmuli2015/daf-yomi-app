import React, { useMemo, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  type LayoutChangeEvent,
  type ScrollViewInstance,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import {
  GUIDE_CATEGORIES,
  type GuideCategoryId,
} from './guideCategories';
import type { GuideCategoryCounts } from './guideFilters';
import { triggerImpact } from '../../utils/haptics';
import { createGuideCategoryPillsStyles } from './GuideCategoryPills.styles';

interface GuideCategoryPillsProps {
  activeCategoryId: GuideCategoryId | null;
  onSelectCategory: (categoryId: GuideCategoryId | null) => void;
  categoryCounts: GuideCategoryCounts;
  totalCount: number;
}

export function GuideCategoryPills({
  activeCategoryId,
  onSelectCategory,
  categoryCounts,
  totalCount,
}: GuideCategoryPillsProps) {
  const theme = useTheme();
  const styles = useMemo(() => createGuideCategoryPillsStyles(theme), [theme]);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const pillLayoutsRef = useRef<Record<string, { x: number; width: number }>>({});
  const scrollWidthRef = useRef(0);
  const contentWidthRef = useRef(0);

  const scrollToActivePill = useCallback((categoryId: GuideCategoryId | null) => {
    if (!scrollRef.current) return;
    if (categoryId === null) {
      return;
    }
    const layout = pillLayoutsRef.current[categoryId];
    const viewportWidth = scrollWidthRef.current;
    const contentWidth = contentWidthRef.current;
    if (!layout || viewportWidth <= 0 || contentWidth <= viewportWidth) return;
    const maxOffset = Math.max(0, contentWidth - viewportWidth);
    const centeredOffset = layout.x - (viewportWidth - layout.width) / 2;
    const clampedOffset = Math.max(0, Math.min(centeredOffset, maxOffset));
    scrollRef.current.scrollTo({ x: clampedOffset, animated: true });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToActivePill(activeCategoryId);
    }, 60);
    return () => clearTimeout(timer);
  }, [activeCategoryId, scrollToActivePill]);

  const handlePillLayout = useCallback(
    (categoryId: GuideCategoryId) => (event: LayoutChangeEvent) => {
      const { x, width } = event.nativeEvent.layout;
      pillLayoutsRef.current[categoryId] = { x, width };
      if (activeCategoryId === categoryId) {
        scrollToActivePill(categoryId);
      }
    },
    [activeCategoryId, scrollToActivePill],
  );

  const handleSelect = useCallback(
    (categoryId: GuideCategoryId | null) => {
      triggerImpact('light');
      onSelectCategory(activeCategoryId === categoryId ? null : categoryId);
    },
    [activeCategoryId, onSelectCategory],
  );

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onLayout={(event) => {
          scrollWidthRef.current = event.nativeEvent.layout.width;
          if (activeCategoryId) {
            scrollToActivePill(activeCategoryId);
          }
        }}
        onContentSizeChange={(width) => {
          contentWidthRef.current = width;
          if (activeCategoryId) {
            scrollToActivePill(activeCategoryId);
          }
        }}
      >
        <TouchableOpacity
          style={[styles.pill, activeCategoryId === null && styles.pillActive]}
          onPress={() => handleSelect(null)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityState={{ selected: activeCategoryId === null }}
          accessibilityLabel={`הכל, ${totalCount} שאלות`}
        >
          <Ionicons
            name="apps-outline"
            size={14}
            color={activeCategoryId === null ? theme.colors.accent : theme.colors.textSecondary}
          />
          <Text style={[styles.label, activeCategoryId === null && styles.labelActive]}>
            הכל
          </Text>
          <View style={[styles.badge, activeCategoryId === null && styles.badgeActive]}>
            <Text
              style={[
                styles.badgeText,
                activeCategoryId === null && styles.badgeTextActive,
              ]}
            >
              {totalCount}
            </Text>
          </View>
        </TouchableOpacity>

        {GUIDE_CATEGORIES.map((category) => {
          const isSelected = activeCategoryId === category.id;
          const count = categoryCounts[category.id] ?? 0;
          return (
            <TouchableOpacity
              key={category.id}
              style={[styles.pill, isSelected && styles.pillActive]}
              onPress={() => handleSelect(category.id)}
              onLayout={handlePillLayout(category.id)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${category.label}, ${count} שאלות`}
            >
              <Ionicons
                name={category.icon}
                size={14}
                color={isSelected ? theme.colors.accent : theme.colors.textSecondary}
              />
              <Text style={[styles.label, isSelected && styles.labelActive]}>
                {category.label}
              </Text>
              <View style={[styles.badge, isSelected && styles.badgeActive]}>
                <Text style={[styles.badgeText, isSelected && styles.badgeTextActive]}>
                  {count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default GuideCategoryPills;
