import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../theme';
import BottomSheetModal from '../../BottomSheetModal';
import PersonalMasechetPickerModal from '../../PersonalMasechetPickerModal';
import PersonalStartDafPickerModal from './PersonalStartDafPickerModal';
import PersonalChoiceChips from './PersonalChoiceChips';
import { createPersonalStudySetupStyles } from './PersonalStudySetupModal.styles';
import { PACE_UNIT_OPTIONS, STUDY_DAYS_OPTIONS } from './studyModeOptions';
import { getMasechetHeByEn } from '../../../utils/personalLabels';
import { getMasechetDafim } from '../../../utils/shas';
import { numberToGematria } from '../../../data/shas';
import type { PersonalPaceConfig } from '../../../utils/personalPaceConfig';
import type { PersonalTrackRecord } from '../../../db/database';
import type { PersonalSetupResult } from '../../../hooks/useStudyModeSettings';

interface PersonalStudySetupModalProps {
  visible: boolean;
  initialMasechetEn: string | null;
  initialConfig: PersonalPaceConfig;
  records: PersonalTrackRecord[];
  onConfirm: (result: PersonalSetupResult) => void;
  onCancel: () => void;
}

export default function PersonalStudySetupModal({
  visible,
  initialMasechetEn,
  initialConfig,
  records,
  onConfirm,
  onCancel,
}: PersonalStudySetupModalProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalStudySetupStyles(theme), [theme]);
  const [masechetEn, setMasechetEn] = useState<string | null>(initialMasechetEn ?? 'Berachot');
  const [config, setConfig] = useState<PersonalPaceConfig>(initialConfig);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [dafPickerVisible, setDafPickerVisible] = useState(false);
  const [startDaf, setStartDaf] = useState(2);

  const dafim = useMemo(() => getMasechetDafim(masechetEn ?? 'Berachot'), [masechetEn]);
  const minDaf = dafim[0] ?? 2;
  const maxDaf = dafim[dafim.length - 1] ?? 2;
  const masechetHe = masechetEn ? getMasechetHeByEn(masechetEn) : 'בחר מסכת';

  useEffect(() => {
    if (!visible) return;
    setMasechetEn(initialMasechetEn ?? 'Berachot');
    setConfig(initialConfig);
    setPickerVisible(false);
    setDafPickerVisible(false);
    setStartDaf(2);
  }, [visible, initialMasechetEn, initialConfig]);

  useEffect(() => {
    if (startDaf > maxDaf || startDaf < minDaf) {
      setStartDaf(minDaf);
    }
  }, [maxDaf, minDaf, startDaf]);

  const canConfirm = Boolean(masechetEn);

  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      <View style={styles.container}>
        <Text style={styles.title}>הגדרת לימוד אישי</Text>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <Text style={styles.subtitle}>
            בחר מסכת וקצב לקביעת יעד יומי אישי. ניתן לחזור לדף היומי בכל עת ללא אובדן נתונים.
          </Text>

          <View style={styles.section}>
            <Text style={styles.fieldLabel}>מסכת</Text>
            <TouchableOpacity
              style={styles.masechetButton}
              onPress={() => setPickerVisible(true)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="בחירת מסכת"
            >
              <Text style={styles.masechetButtonText}>{masechetHe}</Text>
              <Ionicons name="chevron-back" size={18} color={theme.colors.textMuted} />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.fieldLabel}>התחל מדף</Text>
            <TouchableOpacity
              style={styles.masechetButton}
              onPress={() => setDafPickerVisible(true)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`התחל מדף ${numberToGematria(startDaf)}`}
            >
              <Text style={styles.masechetButtonText}>
                {startDaf === minDaf
                  ? `דף ${numberToGematria(startDaf)} (תחילת המסכת)`
                  : `דף ${numberToGematria(startDaf)} (${startDaf})`}
              </Text>
              <Ionicons name="chevron-back" size={18} color={theme.colors.textMuted} />
            </TouchableOpacity>

            {startDaf > minDaf ? (
              <Text style={styles.startDafHint}>
                דפים {numberToGematria(minDaf)} עד {numberToGematria(startDaf - 1)} יסומנו כנלמדו
              </Text>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.fieldLabel}>קצב</Text>
            <PersonalChoiceChips
              value={config.unit}
              options={PACE_UNIT_OPTIONS}
              styles={styles}
              onSelect={(unit) => setConfig((prev) => ({ ...prev, unit }))}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.fieldLabel}>ימי לימוד</Text>
            <PersonalChoiceChips
              value={config.studyDays}
              options={STUDY_DAYS_OPTIONS}
              styles={styles}
              onSelect={(studyDays) => setConfig((prev) => ({ ...prev, studyDays }))}
            />
          </View>
        </ScrollView>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.confirmButton, !canConfirm && styles.confirmButtonDisabled]}
            disabled={!canConfirm}
            onPress={() => masechetEn && onConfirm({ masechetEn, config, startDaf })}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="התחל ללמוד"
          >
            <Text style={styles.confirmButtonText}>התחל ללמוד</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onCancel}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="ביטול"
          >
            <Text style={styles.cancelButtonText}>ביטול</Text>
          </TouchableOpacity>
        </View>
      </View>

      <PersonalMasechetPickerModal
        visible={pickerVisible}
        selectedMasechetEn={masechetEn}
        personalTrackRecords={records}
        onSelectMasechet={(selected) => {
          setMasechetEn(selected);
          setStartDaf(2);
        }}
        onClose={() => setPickerVisible(false)}
      />

      <PersonalStartDafPickerModal
        visible={dafPickerVisible}
        masechetHe={masechetHe}
        dafList={dafim}
        selectedDaf={startDaf}
        onSelectDaf={setStartDaf}
        onClose={() => setDafPickerVisible(false)}
      />
    </BottomSheetModal>
  );
}
