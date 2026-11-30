import React, { useCallback, useMemo, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../theme';
import BottomSheetModal from '../../BottomSheetModal';
import { numberToGematria } from '../../../data/shas';
import { createPersonalStartDafPickerStyles } from './PersonalStartDafPickerModal.styles';

interface PersonalStartDafPickerModalProps {
  visible: boolean;
  masechetHe: string;
  dafList: number[];
  selectedDaf: number;
  onSelectDaf: (daf: number) => void;
  onClose: () => void;
}

const CELL_ROW_HEIGHT = 56;

export default function PersonalStartDafPickerModal({
  visible,
  masechetHe,
  dafList,
  selectedDaf,
  onSelectDaf,
  onClose,
}: PersonalStartDafPickerModalProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalStartDafPickerStyles(theme), [theme]);
  const listRef = useRef<FlatList<number>>(null);

  const selectedIndex = dafList.indexOf(selectedDaf);
  const initialRowIndex = selectedIndex >= 0 ? Math.floor(selectedIndex / 4) : 0;
  const initialOffset = initialRowIndex * CELL_ROW_HEIGHT;

  const scrollToSelected = useCallback(() => {
    if (initialRowIndex <= 0) return;
    listRef.current?.scrollToOffset({
      offset: initialOffset,
      animated: false,
    });
  }, [initialRowIndex, initialOffset]);

  const renderDafCell = useCallback(
    ({ item: daf }: { item: number }) => {
      const isSelected = daf === selectedDaf;
      return (
        <TouchableOpacity
          style={[styles.cell, isSelected && styles.cellSelected]}
          onPress={() => {
            onSelectDaf(daf);
            onClose();
          }}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityState={{ selected: isSelected }}
          accessibilityLabel={`דף ${numberToGematria(daf)}`}
        >
          <Text style={[styles.cellText, isSelected && styles.cellTextSelected]} numberOfLines={1}>
            דף {numberToGematria(daf)}
          </Text>
          <Text style={[styles.cellSub, isSelected && styles.cellSubSelected]} numberOfLines={1}>
            ({daf})
          </Text>
        </TouchableOpacity>
      );
    },
    [selectedDaf, onSelectDaf, onClose, styles],
  );

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTitleGroup}>
            <View style={styles.headerIconCircle}>
              <Ionicons name="bookmark-outline" size={20} color={theme.colors.accent} />
            </View>
            <Text style={styles.title}>בחירת דף התחלה</Text>
          </View>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="סגור"
          >
            <Ionicons name="close" size={18} color={theme.colors.textMuted} />
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitle}>
          מסכת {masechetHe}: בחר מאיזה דף ברצונך להתחיל את המסלול האישי
        </Text>

        <FlatList
          ref={listRef}
          data={dafList}
          keyExtractor={(item) => String(item)}
          renderItem={renderDafCell}
          numColumns={4}
          columnWrapperStyle={styles.grid}
          contentContainerStyle={styles.gridContent}
          getItemLayout={(_, index) => ({
            length: CELL_ROW_HEIGHT,
            offset: CELL_ROW_HEIGHT * Math.floor(index / 4),
            index,
          })}
          contentOffset={{ x: 0, y: initialOffset }}
          onLayout={scrollToSelected}
          showsVerticalScrollIndicator
          keyboardShouldPersistTaps="handled"
        />
      </View>
    </BottomSheetModal>
  );
}
