import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { SefariaCommentaryItem } from '../../services/sefariaTextApi';
import type { SefariaCommentatorKey } from '../../utils/sefariaCommentators';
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
import type { ReaderLineHeight } from '../../utils/readerLineHeight';
import { createInlineCommentarySectionStyles } from './InlineCommentarySection.styles';

interface InlineCommentarySectionProps {
  commentaries: SefariaCommentaryItem[];
  fontSize: number;
  lineHeight?: ReaderLineHeight;
  accentColor: string;
  commentarySurfaceColor: string;
  commentaryBorderColor: string;
  isSepia?: boolean;
  isDark?: boolean;
  gemaraMatchTexts?: ReadonlyArray<string>;
  preferredTab?: string | null;
  onSelectPreferredTab?: (tabId: string) => void;
  searchQuery?: string;
  activeSearchCommentator?: SefariaCommentatorKey | null;
  activeSearchOccurrenceIndex?: number | null;
}

export default function InlineCommentarySection({
  commentaries,
  fontSize,
  lineHeight = 'normal',
  accentColor,
  commentarySurfaceColor,
  commentaryBorderColor,
  isSepia,
  isDark,
  gemaraMatchTexts,
  preferredTab = null,
  onSelectPreferredTab,
  searchQuery = '',
  activeSearchCommentator = null,
  activeSearchOccurrenceIndex = null,
}: InlineCommentarySectionProps) {
  const theme = useTheme();
  const styles = useMemo(() => createInlineCommentarySectionStyles(theme), [theme]);
  const [localSelectedTab, setLocalSelectedTab] = useState<string | null>(null);

  const filterTabs = useMemo(() => buildCommentaryFilterTabs(commentaries), [commentaries]);
  const defaultTab = useMemo(() => defaultCommentaryFilterTab(commentaries), [commentaries]);
  const activeTab = useMemo(() => {
    if (
      activeSearchCommentator &&
      filterTabs.some((tab) => tab.id === activeSearchCommentator)
    ) {
      return activeSearchCommentator;
    }
    const chosen = localSelectedTab ?? preferredTab;
    if (chosen && filterTabs.some((tab) => tab.id === chosen)) {
      return chosen;
    }
    return defaultTab;
  }, [activeSearchCommentator, defaultTab, filterTabs, localSelectedTab, preferredTab]);

  const handleSelectTab = (tabId: string) => {
    setLocalSelectedTab(tabId);
    onSelectPreferredTab?.(tabId);
  };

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
          onSelectTab={handleSelectTab}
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
          {filteredCommentaries.map((item, idx) => {
            const isActiveSearchItem = activeSearchCommentator === item.commentator;
            return (
              <InlineCommentaryCard
                key={`${item.commentator}-${idx}`}
                item={item}
                accentColor={accentColor}
                fontSize={fontSize}
                lineHeight={lineHeight}
                isSepia={isSepia}
                isDark={isDark}
                gemaraMatchTexts={gemaraMatchTexts}
                searchQuery={searchQuery}
                activeSearchOccurrenceIndex={
                  isActiveSearchItem ? activeSearchOccurrenceIndex : null
                }
              />
            );
          })}
        </View>
      )}
    </View>
  );
}
