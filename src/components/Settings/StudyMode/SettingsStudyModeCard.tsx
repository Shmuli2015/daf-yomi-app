import React from 'react';
import { View } from 'react-native';
import { SettingItem } from '../SettingItem';
import { SectionHeader } from '../SectionHeader';
import SettingsChoiceModal from '../Modals/SettingsChoiceModal';
import PersonalMasechetPickerModal from '../../PersonalMasechetPickerModal';
import PersonalStudySetupModal from './PersonalStudySetupModal';
import { PACE_UNIT_OPTIONS, STUDY_DAYS_OPTIONS, STUDY_MODE_OPTIONS } from './studyModeOptions';
import { useStudyModeSettings } from '../../../hooks/useStudyModeSettings';
import type { SettingsScreenStyles } from '../settingsScreenStyles';

interface SettingsStudyModeCardProps {
  styles: SettingsScreenStyles;
}

export default function SettingsStudyModeCard({ styles }: SettingsStudyModeCardProps) {
  const study = useStudyModeSettings();

  if (!study.isAvailable) return null;

  const isPersonalOnly = study.mode === 'personalOnly';

  return (
    <>
      <View style={{ marginBottom: 12 }}>
        <SectionHeader title="מצב לימוד" icon="school-outline" isFirst />
        <View style={styles.card}>
          <SettingItem
            icon="school-outline"
            title="מה אני לומד"
            description="דף יומי, או לימוד אישי בלבד לפי מסכת וקצב שבחרת"
            value={study.modeLabel}
            onPress={() => study.openModal('mode')}
            isLast={!isPersonalOnly}
          />
          {isPersonalOnly ? (
            <>
              <SettingItem
                icon="library-outline"
                title="המסכת שלי"
                description="המסכת שממנה נקבע היעד היומי"
                value={study.masechetLabel}
                onPress={() => study.openModal('picker')}
              />
              <SettingItem
                icon="speedometer-outline"
                title="קצב לימוד"
                description="כמה ללמוד בכל יום"
                value={study.unitLabel}
                onPress={() => study.openModal('unit')}
              />
              <SettingItem
                icon="calendar-outline"
                title="ימי לימוד"
                description="בימים אחרים אין יעד ואין תזכורת, והרצף לא נפגע"
                value={study.daysLabel}
                onPress={() => study.openModal('days')}
                isLast
              />
            </>
          ) : null}
        </View>
      </View>

      <SettingsChoiceModal
        visible={study.activeModal === 'mode'}
        title="מה אני לומד"
        headerIcon="school-outline"
        value={study.mode}
        options={STUDY_MODE_OPTIONS}
        onClose={study.closeModeModal}
        onSelect={study.handleSelectMode}
      />
      <SettingsChoiceModal
        visible={study.activeModal === 'unit'}
        title="קצב לימוד"
        headerIcon="speedometer-outline"
        value={study.config.unit}
        options={PACE_UNIT_OPTIONS}
        onClose={study.closeModal}
        onSelect={study.handleSelectUnit}
      />
      <SettingsChoiceModal
        visible={study.activeModal === 'days'}
        title="ימי לימוד"
        headerIcon="calendar-outline"
        value={study.config.studyDays}
        options={STUDY_DAYS_OPTIONS}
        onClose={study.closeModal}
        onSelect={study.handleSelectDays}
      />
      <PersonalMasechetPickerModal
        visible={study.activeModal === 'picker'}
        selectedMasechetEn={study.primaryMasechetEn}
        personalTrackRecords={study.records}
        onSelectMasechet={study.handleSelectMasechet}
        onClose={study.closeModal}
      />
      <PersonalStudySetupModal
        visible={study.activeModal === 'setup'}
        initialMasechetEn={study.primaryMasechetEn}
        initialConfig={study.config}
        records={study.records}
        onConfirm={study.handleConfirmSetup}
        onCancel={study.closeModal}
      />
    </>
  );
}
