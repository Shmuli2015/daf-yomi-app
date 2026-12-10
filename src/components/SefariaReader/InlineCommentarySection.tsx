import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { SefariaCommentaryItem } from '../../services/sefariaTextApi';
import { useTheme } from '../../theme';
import CommentaryFilterChips from './CommentaryFilterChips';
import InlineCommentaryCard from './InlineCommentaryCard';
import {
  buildCommentaryFilterTabs,
  defaultCommentaryFilterTab,
  filterInlineCommentaries,
  shouldShowCommentaryFilterChips,
} from '../../utils/commentaryFilters';
import { getReaderThemePalette } from '../../utils/readerTheme';
import { createInlineCommentarySectionStyles } from './InlineCommentarySection.styles';

interface InlineCommentarySectionProps {
  commentaries: SefariaCommentaryItem[];
  fontSize: number;
  accentColor: string;
  commentarySurfaceColor: string;
  commentaryBorderColor: string;
  isSepia?: boolean;
  isDark?: boolean;
  gemaraMatchTexts?: ReadonlyArray<string>;
}

export default function InlineCommentarySection({
  commentaries,
  fontSize,
  accentColor,
  commentarySurfaceColor,
  commentaryBorderColor,
  isSepia,
  isDark,
  gemaraMatchTexts,
}: InlineCommentarySectionProps) {
  const theme = useTheme();
  const styles = useMemo(() => createInlineCommentarySectionStyles(theme), [theme]);
  const [selectedTab, setSelectedTab] = useState<string | null>(null);

  const filterTabs = useMemo(() => buildCommentaryFilterTabs(commentaries), [commentaries]);
  const defaultTab = useMemo(() => defaultCommentaryFilterTab(commentaries), [commentaries]);
  const activeTab = useMemo(() => {
    if (selectedTab && filterTabs.some((tab) => tab.id === selectedTab)) {
      return selectedTab;
    }
    return defaultTab;
  }, [defaultTab, filterTabs, selectedTab]);

  const filteredCommentaries = useMemo(
    () => filterInlineCommentaries(commentaries, activeTab),
    [commentaries, activeTab],
  );
  const showFilterChips = shouldShowCommentaryFilterChips(filterTabs);

  const { subTextColor } = getReaderThemePalette(
    isSepia ? 'sepia' : isDark ? 'dark' : 'light',
  );

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: commentarySurfaceColor,
          borderColor: commentaryBorderColor,
        },
      ]}
    >
      {showFilterChips && (
        <CommentaryFilterChips
          tabs={filterTabs}
          activeTab={activeTab}
          onSelectTab={setSelectedTab}
          accentColor={accentColor}
        />
      )}

      {filteredCommentaries.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="information-circle-outline" size={24} color={subTextColor} />
          <Text style={[styles.emptyText, { color: subTextColor }]}>
            לא נמצאו פירושים עבור מסנן זה
          </Text>
        </View>
      ) : (
        <View style={styles.commentaryList}>
          {filteredCommentaries.map((item, idx) => (
            <InlineCommentaryCard
              key={`${item.commentator}-${idx}`}
              item={item}
              accentColor={accentColor}
              fontSize={fontSize}
              isSepia={isSepia}
              isDark={isDark}
              gemaraMatchTexts={gemaraMatchTexts}
            />
          ))}
        </View>
      )}
    </View>
  );
}
