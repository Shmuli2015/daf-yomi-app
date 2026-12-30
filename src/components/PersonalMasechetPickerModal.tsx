import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { SHAS_MASECHTOT, SEDARIM, Seder } from '../data/shas';
import { PersonalTrackRecord } from '../db/database';
import PersonalSederDropdown from './PersonalTrack/PersonalSederDropdown';
import PersonalMasechetPickerSearch from './PersonalTrack/PersonalMasechetPickerSearch';
import PersonalMasechetPickerEmpty from './PersonalTrack/PersonalMasechetPickerEmpty';
import { filterMasechtotBySearch } from '../utils/masechetSearch';
import { createPersonalMasechetPickerModalStyles } from './PersonalMasechetPickerModal.styles';

interface PersonalMasechetPickerModalProps {
  visible: boolean;
  selectedMasechetEn: string | null;
  personalTrackRecords: PersonalTrackRecord[];
  onSelectMasechet: (masechetEn: string | null) => void;
  onOpenMasechetDetail?: (masechetEn: string) => void;
  onClose: () => void;
}

export default function PersonalMasechetPickerModal({
  visible,
  selectedMasechetEn,
  personalTrackRecords,
  onSelectMasechet,
  onOpenMasechetDetail,
  onClose,
}: PersonalMasechetPickerModalProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalMasechetPickerModalStyles(theme), [theme]);
  const [expandedSedarim, setExpandedSedarim] = useState<Set<Seder>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const isSearching = searchQuery.trim().length > 0;

  useEffect(() => {
    if (!visible) return;
    setSearchQuery('');
    const selected = SHAS_MASECHTOT.find((m) => m.en === selectedMasechetEn);
    setExpandedSedarim(selected ? new Set([selected.seder]) : new Set());
  }, [visible, selectedMasechetEn]);

  const toggleSeder = useCallback((seder: Seder) => {
    setExpandedSedarim((prev) => {
      const next = new Set(prev);
      if (next.has(seder)) {
        next.delete(seder);
      } else {
        next.add(seder);
      }
      return next;
    });
  }, []);

  const progressMap = useMemo(() => {
    const map = new Map<string, { learned: number; total: number; pct: number }>();
    if (!visible) return map;
    const progressByMasechet = new Map<string, number>();
    for (let i = 0; i < personalTrackRecords.length; i += 1) {
      const record = personalTrackRecords[i];
      const weight = record.status === 'learned' ? 1 : record.status === 'partial' ? 0.5 : 0;
      if (weight > 0) {
        const current = progressByMasechet.get(record.masechet) ?? 0;
        progressByMasechet.set(record.masechet, current + weight);
      }
    }
    for (const masechet of SHAS_MASECHTOT) {
      const learned = progressByMasechet.get(masechet.en) ?? 0;
      const total = masechet.pages;
      const pct = total > 0 ? Math.round((learned / total) * 100) : 0;
      map.set(masechet.en, { learned, total, pct });
    }
    return map;
  }, [personalTrackRecords, visible]);

  const activeProgressMasechtot = useMemo(() => {
    if (!visible) return [];
    return filterMasechtotBySearch(
      SHAS_MASECHTOT.filter((m) => {
        const info = progressMap.get(m.en);
        return Boolean(info && info.learned > 0);
      }),
      searchQuery,
    );
  }, [progressMap, searchQuery, visible]);

  const matchingMasechtot = useMemo(
    () => filterMasechtotBySearch(SHAS_MASECHTOT, searchQuery),
    [searchQuery],
  );

  if (!visible) return null;

  const handleSelect = (masechetEn: string | null) => {
    onSelectMasechet(masechetEn);
    onClose();
  };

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
            <Text style={styles.title}>בחירת מסכת ללימוד אישי</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            כל דף שתסמן מצטרף להספק הש״ס הכללי. בחר מסכת להצגה במסך הבית, או היכנס לכל מסכת כדי לסמן דפים.
          </Text>

          <PersonalMasechetPickerSearch query={searchQuery} onChangeQuery={setSearchQuery} />

          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
            {selectedMasechetEn !== null && (
              <TouchableOpacity
                style={styles.cancelBannerCard}
                onPress={() => handleSelect(null)}
                activeOpacity={0.7}
              >
                <View style={styles.cancelIconCircle}>
                  <Ionicons name="close" size={20} color={theme.colors.danger} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cancelTitle}>הסר מסכת ממסך הבית</Text>
                  <Text style={styles.cancelSubtitle}>מעבר לסקירה כללית במסך הבית (כל הדפים שסומנו נשמרים תמיד)</Text>
                </View>
              </TouchableOpacity>
            )}

            {activeProgressMasechtot.length > 0 && (
              <View style={styles.activeSection}>
                <View style={styles.sectionHeaderRow}>
                  <Ionicons name="time-outline" size={18} color={theme.colors.accent} />
                  <Text style={styles.sectionTitle}>מסכתות שלמדת במסלול אישי</Text>
                </View>
                {activeProgressMasechtot.map((m) => {
                  const info = progressMap.get(m.en)!;
                  const isSelected = selectedMasechetEn === m.en;
                  return (
                    <TouchableOpacity
                      key={`active_${m.en}`}
                      style={[
                        styles.activeMasechetCard,
                        isSelected && styles.activeMasechetCardSelected,
                      ]}
                      onPress={() => handleSelect(m.en)}
                      activeOpacity={0.75}
                    >
                      <View style={styles.activeCardLeft}>
                        <Text style={styles.activeMasechetName}>מסכת {m.he}</Text>
                        <Text style={styles.activeProgressText}>
                          נלמדו {info.learned} מתוך {info.total} דפים ({info.pct}%)
                        </Text>
                      </View>

                      <View style={styles.activeCardRight}>
                        {info.pct === 100 ? (
                          <View style={styles.completedBadge}>
                            <Text style={styles.completedBadgeText}>הושלמה 🎉</Text>
                          </View>
                        ) : isSelected ? (
                          <View style={styles.selectedBadge}>
                            <Text style={styles.selectedBadgeText}>מוצגת כעת</Text>
                          </View>
                        ) : (
                          <View style={styles.selectBtn}>
                            <Text style={styles.selectBtnText}>הצג בבית</Text>
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {matchingMasechtot.length === 0 ? <PersonalMasechetPickerEmpty /> : null}

            {SEDARIM.map((seder) => {
              const sederMasechtot = matchingMasechtot.filter((m) => m.seder === seder.id);
              if (sederMasechtot.length === 0) return null;
              return (
                <PersonalSederDropdown
                  key={seder.id}
                  sederName={seder.he}
                  isExpanded={isSearching || expandedSedarim.has(seder.id)}
                  onToggle={() => toggleSeder(seder.id)}
                >
                  <View style={styles.grid}>
                    {sederMasechtot.map((m) => {
                      const isSelected = selectedMasechetEn === m.en;
                      const info = progressMap.get(m.en);
                      const hasProgress = info && info.learned > 0;
                      const isSingle = sederMasechtot.length === 1;

                      return (
                        <TouchableOpacity
                          key={m.en}
                          style={[
                            styles.masechetCard,
                            isSingle && styles.masechetCardFull,
                            isSelected && styles.masechetCardSelected,
                            hasProgress && !isSelected && styles.masechetCardHasProgress,
                          ]}
                          onPress={() => handleSelect(m.en)}
                          activeOpacity={0.7}
                        >
                          <View style={styles.masechetCardTop}>
                            <Text
                              style={[
                                styles.masechetName,
                                isSelected && styles.masechetNameSelected,
                              ]}
                              numberOfLines={1}
                            >
                              {m.he}
                            </Text>
                            {isSelected && (
                              <Ionicons name="checkmark-circle" size={18} color={theme.colors.accent} />
                            )}
                          </View>

                          {hasProgress ? (
                            <Text style={styles.hasProgressText}>
                              {`\u2066${info.learned} / ${info.total}\u2069`} דפים ({info.pct}%)
                            </Text>
                          ) : (
                            <Text style={styles.pageCount}>{m.pages} דפים</Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </PersonalSederDropdown>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
