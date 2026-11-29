import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../theme';
import BottomSheetModal from '../../BottomSheetModal';
import PersonalMasechetPickerModal from '../../PersonalMasechetPickerModal';
import PersonalChoiceChips from './PersonalChoiceChips';
import { createPersonalStudySetupStyles } from './PersonalStudySetupModal.styles';
import { PACE_UNIT_OPTIONS, STUDY_DAYS_OPTIONS } from './studyModeOptions';
import { getMasechetHeByEn } from '../../../utils/personalLabels';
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
  const [masechetEn, setMasechetEn] = useState<string | null>(initialMasechetEn);
  const [config, setConfig] = useState<PersonalPaceConfig>(initialConfig);
  const [pickerVisible, setPickerVisible] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setMasechetEn(initialMasechetEn);
    setConfig(initialConfig);
    setPickerVisible(false);
  }, [visible, initialMasechetEn, initialConfig]);

  const canConfirm = masechetEn !== null;

  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      <View style={styles.content}>
        <Text style={styles.title}>הגדרת לימוד אישי</Text>
        <Text style={styles.subtitle}>
          בחר מסכת וקצב, והאפליקציה תקבע לך יעד לכל יום. מסך הבית ולוח השנה יתמקדו בסדר הלימוד
          האישי שלך, ואפשר לחזור לדף היומי בכל רגע בלי לאבד נתונים. התזכורות יישלחו לפי השעה שהגדרת
          בהתראות.
        </Text>

        <View>
          <Text style={styles.fieldLabel}>מסכת</Text>
          <TouchableOpacity
            style={styles.masechetButton}
            onPress={() => setPickerVisible(true)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="בחירת מסכת"
          >
            <Text style={styles.masechetButtonText}>
              {masechetEn ? getMasechetHeByEn(masechetEn) : 'בחר מסכת'}
            </Text>
            <Ionicons name="chevron-back" size={18} color={theme.colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View>
          <Text style={styles.fieldLabel}>קצב</Text>
          <PersonalChoiceChips
            value={config.unit}
            options={PACE_UNIT_OPTIONS}
            styles={styles}
            onSelect={(unit) => setConfig((prev) => ({ ...prev, unit }))}
          />
        </View>

        <View>
          <Text style={styles.fieldLabel}>ימי לימוד</Text>
          <PersonalChoiceChips
            value={config.studyDays}
            options={STUDY_DAYS_OPTIONS}
            styles={styles}
            onSelect={(studyDays) => setConfig((prev) => ({ ...prev, studyDays }))}
          />
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.confirmButton, !canConfirm && styles.confirmButtonDisabled]}
            disabled={!canConfirm}
            onPress={() => masechetEn && onConfirm({ masechetEn, config })}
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
        onSelectMasechet={setMasechetEn}
        onClose={() => setPickerVisible(false)}
      />
    </BottomSheetModal>
  );
}
