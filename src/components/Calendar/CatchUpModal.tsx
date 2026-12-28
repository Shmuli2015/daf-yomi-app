import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BottomSheetModal from '../BottomSheetModal';
import { useTheme } from '../../theme';
import { formatCatchUpConfirmLabel } from '../../utils/catchUpCopy';
import { buildCatchUpListRows, defaultCatchUpSelectedDates } from '../../utils/catchUpSelection';
import type { CatchUpItem, CatchUpListRow } from '../../utils/catchUpTypes';
import CatchUpListItem from './CatchUpListItem';
import CatchUpSectionHeader from './CatchUpSectionHeader';
import { createCatchUpModalStyles } from './CatchUpModal.styles';

export type { CatchUpItem };

interface CatchUpModalProps {
  visible: boolean;
  onClose: () => void;
  items: CatchUpItem[];
  onConfirm: (selectedItems: CatchUpItem[]) => void;
  confirmNoun?: string;
}

export default function CatchUpModal({
  visible,
  onClose,
  items,
  onConfirm,
  confirmNoun = 'דפים',
}: CatchUpModalProps) {
  const theme = useTheme();
  const styles = useMemo(() => createCatchUpModalStyles(theme), [theme]);
  const rows = useMemo(() => buildCatchUpListRows(items), [items]);

  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (visible) {
      setSelectedDates(new Set(defaultCatchUpSelectedDates(items)));
    }
  }, [visible, items]);

  const toggleItem = useCallback((dateStr: string) => {
    setSelectedDates((prev) => {
      const next = new Set(prev);
      if (next.has(dateStr)) {
        next.delete(dateStr);
      } else {
        next.add(dateStr);
      }
      return next;
    });
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: CatchUpListRow }) => {
      if (item.type === 'header') {
        return <CatchUpSectionHeader title={item.title} />;
      }
      return (
        <CatchUpListItem
          item={item.item}
          isChecked={selectedDates.has(item.item.dateStr)}
          onToggle={toggleItem}
        />
      );
    },
    [selectedDates, toggleItem],
  );

  const selectAll = () => {
    setSelectedDates(new Set(items.map((i) => i.dateStr)));
  };

  const deselectAll = () => {
    setSelectedDates(new Set());
  };

  const selectedCount = selectedDates.size;
  const allSelected = selectedCount === items.length && items.length > 0;

  const handleConfirm = () => {
    const selectedList = items.filter((i) => selectedDates.has(i.dateStr));
    if (selectedList.length > 0) {
      onConfirm(selectedList);
    }
    onClose();
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerInfo}>
            <View style={styles.headerIconCircle}>
              <Ionicons name="flash" size={18} color={theme.colors.accent} />
            </View>
            <View>
              <Text style={styles.title}>השלמת פערים</Text>
              <Text style={styles.subtitle}>ימים חלקיים נשארים חלקיים אלא אם תבחר אותם</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={onClose}
            style={styles.closeBtn}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="סגור"
          >
            <Ionicons name="close" size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.actionBar}>
          <Text style={styles.countSummary}>
            נבחרו {selectedCount} מתוך {items.length}
          </Text>
          <TouchableOpacity
            onPress={allSelected ? deselectAll : selectAll}
            activeOpacity={0.7}
            style={styles.toggleAllBtn}
          >
            <Text style={styles.toggleAllText}>
              {allSelected ? 'בטל בחירה' : 'בחר הכל'}
            </Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={rows}
          keyExtractor={(item) => item.key}
          renderItem={renderItem}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          extraData={selectedDates}
        />

        <View style={styles.footer}>
          <TouchableOpacity
            onPress={handleConfirm}
            disabled={selectedCount === 0}
            style={[
              styles.confirmBtn,
              selectedCount === 0 && styles.confirmBtnDisabled,
            ]}
            activeOpacity={0.85}
          >
            <Ionicons name="checkmark-circle" size={20} color={theme.colors.white} />
            <Text style={styles.confirmBtnText}>
              {formatCatchUpConfirmLabel(selectedCount, confirmNoun)}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </BottomSheetModal>
  );
}
