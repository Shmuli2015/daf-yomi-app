import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity, FlatList, Pressable, useWindowDimensions, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { SHAS_MASECHTOT, numberToGematria } from '../data/shas';
import { getMasechetDafim } from '../utils/shas';
import { formatProgressCount } from '../utils/dafStatus';
import { useAppStore } from '../store/useAppStore';
import DafMarkMenuModal from './DafMarkMenuModal';
import { PersonalTrackRecord } from '../db/database';
import { createPersonalMasechetDetailModalStyles } from './PersonalMasechetDetailModal.styles';

interface PersonalMasechetDetailModalProps {
  visible: boolean;
  masechetEn: string | null;
  personalTrackRecords: PersonalTrackRecord[];
  isHomeActive?: boolean;
  onToggleHomeActive?: () => void;
  onToggleDafLearned: (masechetEn: string, dafNum: number) => void;
  onOpenTzuratHadaf?: (masechetEn: string, dafNum: number) => void;
  onOpenPicker?: () => void;
  onClose: () => void;
}

export default function PersonalMasechetDetailModal({
  visible,
  masechetEn,
  personalTrackRecords,
  isHomeActive = false,
  onToggleHomeActive,
  onToggleDafLearned,
  onOpenTzuratHadaf,
  onOpenPicker,
  onClose,
}: PersonalMasechetDetailModalProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalMasechetDetailModalStyles(theme), [theme]);
  const { width: windowWidth } = useWindowDimensions();
  const markPersonalDafLearned = useAppStore((s) => s.markPersonalDafLearned);
  const markPersonalPartialAmud = useAppStore((s) => s.markPersonalPartialAmud);
  const setPersonalDafStudyStatus = useAppStore((s) => s.setPersonalDafStudyStatus);
  const setPersonalDafStopPoint = useAppStore((s) => s.setPersonalDafStopPoint);
  const [selectedDafForMenu, setSelectedDafForMenu] = useState<number | null>(null);

  const masechet = useMemo(() => {
    if (!masechetEn) return null;
    return SHAS_MASECHTOT.find((m) => m.en === masechetEn) || null;
  }, [masechetEn]);

  const dafimArray = useMemo(() => {
    if (!masechet) return [];
    return getMasechetDafim(masechet.he);
  }, [masechet]);

  const masechetRecords = useMemo(() => {
    if (!masechet) return [];
    return personalTrackRecords.filter((r) => r.masechet === masechet.en);
  }, [masechet, personalTrackRecords]);

  const learnedSet = useMemo(() => {
    return new Set(
      masechetRecords.filter((r) => r.status === 'learned').map((r) => r.daf_num)
    );
  }, [masechetRecords]);

  const partialMap = useMemo(() => {
    const map = new Map<number, PersonalTrackRecord>();
    for (const r of masechetRecords) {
      if (r.status === 'partial') {
        map.set(r.daf_num, r);
      }
    }
    return map;
  }, [masechetRecords]);

  const learnedCount = useMemo(() => {
    return masechetRecords.reduce(
      (sum, r) => sum + (r.status === 'learned' ? 1 : r.status === 'partial' ? 0.5 : 0),
      0
    );
  }, [masechetRecords]);

  const numColumns = 6;
  const cellSize = Math.floor((windowWidth - 40 - 5 * 8) / 6);
  const rowHeight = cellSize + 8;
  const masechetEnKey = masechet?.en ?? '';

  const renderDafItem = useCallback(
    ({ item: dafNum }: { item: number }) => {
      if (!masechetEnKey) return null;
      const isLearned = learnedSet.has(dafNum);
      const partialRec = partialMap.get(dafNum);
      const isPartial = partialRec != null;
      const dafHe = numberToGematria(dafNum);
      const amudText = partialRec?.amud === 'a' ? 'א׳' : partialRec?.amud === 'b' ? 'ב׳' : '';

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
          onLongPress={() => setSelectedDafForMenu(dafNum)}
          activeOpacity={0.7}
        >
          {isPartial && amudText ? (
            <View style={styles.dafCornerBadge}>
              <Text style={styles.dafCornerBadgeText}>{amudText}</Text>
            </View>
          ) : null}
          <Text style={[styles.dafText, textStyle]}>
            {dafHe}
          </Text>
        </TouchableOpacity>
      );
    },
    [cellSize, learnedSet, masechetEnKey, onToggleDafLearned, partialMap, styles],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<number> | null | undefined, index: number) => ({
      length: rowHeight,
      offset: rowHeight * Math.floor(index / numColumns),
      index,
    }),
    [rowHeight],
  );

  if (!masechet) return null;

  const totalCount = masechet.pages;
  const pct = totalCount > 0 ? Math.round((learnedCount / totalCount) * 100) : 0;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <SafeAreaView style={styles.container}>
          <View style={styles.header}>
            <View>
              <Text style={styles.tagText}>לימוד אישי</Text>
              <Text style={styles.title}>מסכת {masechet.he}</Text>
            </View>

            <View style={styles.headerRightActions}>
              {onOpenPicker && (
                <TouchableOpacity
                  onPress={() => {
                    onClose();
                    onOpenPicker();
                  }}
                  style={styles.switchMasechetBtn}
                  activeOpacity={0.7}
                >
                  <Ionicons name="swap-horizontal" size={16} color={theme.colors.accent} />
                  <Text style={styles.switchMasechetText}>החלף</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={theme.colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.statsCard}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>
                {`\u2066${formatProgressCount(learnedCount)} / ${totalCount}\u2069`}
              </Text>
              <Text style={styles.statLabel}>דפים שנלמדו</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{pct}%</Text>
              <Text style={styles.statLabel}>התקדמות במסכת</Text>
            </View>
            {onToggleHomeActive && (
              <>
                <View style={styles.statDivider} />
                <TouchableOpacity
                  style={[styles.homeToggleBtn, isHomeActive && styles.homeToggleBtnActive]}
                  onPress={onToggleHomeActive}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name={isHomeActive ? 'bookmark' : 'bookmark-outline'}
                    size={16}
                    color={isHomeActive ? '#FFF' : theme.colors.accent}
                  />
                  <Text style={[styles.homeToggleText, isHomeActive && styles.homeToggleTextActive]}>
                    {isHomeActive ? 'הסר ממסך הבית' : 'הצג במסך הבית'}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <Text style={styles.hintText}>
            לחץ על דף כדי לסמן כנלמד. לחיצה ארוכה תפתח אפשרויות לסימון חצי דף או פתיחה בקורא.
          </Text>

          <FlatList
            data={dafimArray}
            keyExtractor={(dafNum) => String(dafNum)}
            numColumns={numColumns}
            key={`personal-daf-grid-${numColumns}`}
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            columnWrapperStyle={styles.dafRow}
            initialNumToRender={36}
            maxToRenderPerBatch={24}
            windowSize={5}
            getItemLayout={getItemLayout}
            removeClippedSubviews={Platform.OS === 'android'}
            showsVerticalScrollIndicator
            renderItem={renderDafItem}
            ListFooterComponent={<View style={styles.listFooter} />}
          />
        </SafeAreaView>
      </View>

      {selectedDafForMenu !== null && (
        <DafMarkMenuModal
          visible={selectedDafForMenu !== null}
          partialAmud={selectedDafForMenu ? partialMap.get(selectedDafForMenu)?.amud || null : null}
          stopPoint={selectedDafForMenu ? partialMap.get(selectedDafForMenu)?.stop_point || null : null}
          onSaveStopPoint={(note) => {
            setPersonalDafStopPoint(masechet.en, selectedDafForMenu, note);
            setSelectedDafForMenu(null);
          }}
          showUnmark={
            selectedDafForMenu
              ? learnedSet.has(selectedDafForMenu) || partialMap.has(selectedDafForMenu)
              : false
          }
          onSelectFull={() => {
            markPersonalDafLearned(masechet.en, selectedDafForMenu);
            setSelectedDafForMenu(null);
          }}
          onSelectHalfA={() => {
            markPersonalPartialAmud(masechet.en, selectedDafForMenu, 'a');
            setSelectedDafForMenu(null);
          }}
          onSelectHalfB={() => {
            markPersonalPartialAmud(masechet.en, selectedDafForMenu, 'b');
            setSelectedDafForMenu(null);
          }}
          onUnmark={() => {
            setPersonalDafStudyStatus(masechet.en, selectedDafForMenu, 'none');
            setSelectedDafForMenu(null);
          }}
          onOpenTzuratHadaf={
            onOpenTzuratHadaf
              ? () => {
                  const d = selectedDafForMenu;
                  setSelectedDafForMenu(null);
                  onOpenTzuratHadaf(masechet.en, d);
                }
              : undefined
          }
          onCancel={() => setSelectedDafForMenu(null)}
        />
      )}
    </Modal>
  );
}
