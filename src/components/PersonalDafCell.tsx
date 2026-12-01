import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { numberToGematria } from '../data/shas';
import type { createPersonalMasechetDetailModalStyles } from './PersonalMasechetDetailModal.styles';

interface PersonalDafCellProps {
  masechetEnKey: string;
  dafNum: number;
  cellSize: number;
  isLearned: boolean;
  isPartial: boolean;
  amudText: string;
  styles: ReturnType<typeof createPersonalMasechetDetailModalStyles>;
  onToggleDafLearned: (masechetEn: string, dafNum: number) => void;
  onLongPressDaf: (dafNum: number) => void;
}

const PersonalDafCell = React.memo(function PersonalDafCell({
  masechetEnKey,
  dafNum,
  cellSize,
  isLearned,
  isPartial,
  amudText,
  styles,
  onToggleDafLearned,
  onLongPressDaf,
}: PersonalDafCellProps) {
  const cellStyle = isLearned
    ? styles.dafCellLearned
    : isPartial
      ? styles.dafCellPartial
      : styles.dafCellDefault;

  const textStyle = isLearned
    ? styles.dafTextLearned
    : isPartial
      ? styles.dafTextPartial
      : styles.dafTextDefault;

  return (
    <TouchableOpacity
      style={[
        styles.dafCell,
        { width: cellSize, height: cellSize },
        cellStyle,
      ]}
      onPress={() => onToggleDafLearned(masechetEnKey, dafNum)}
      onLongPress={() => onLongPressDaf(dafNum)}
      activeOpacity={0.7}
    >
      {isPartial && amudText ? (
        <View style={styles.dafCornerBadge}>
          <Text style={styles.dafCornerBadgeText}>{amudText}</Text>
        </View>
      ) : null}
      <Text style={[styles.dafText, textStyle]}>
        {numberToGematria(dafNum)}
      </Text>
    </TouchableOpacity>
  );
});

export default PersonalDafCell;
