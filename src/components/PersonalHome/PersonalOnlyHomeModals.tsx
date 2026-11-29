import React from 'react';
import ConfirmModal from '../ConfirmModal';
import PersonalMasechetPickerModal from '../PersonalMasechetPickerModal';
import PersonalMasechetDetailModal from '../PersonalMasechetDetailModal';
import GuideModal from '../Guide/GuideModalGate';
import type { GuideCategoryId } from '../Guide/guideCategories';
import type { GuideTabType } from '../Guide/GuideTabToggle';
import type { PersonalPickerIntent } from '../../hooks/useHomeScreenModals';
import type { PersonalTrackRecord } from '../../db/database';

interface PersonalOnlyHomeModalsProps {
  showPickerModal: boolean;
  showDetailModal: boolean;
  guideVisible: boolean;
  guideInitialTab?: GuideTabType;
  guideInitialCategory?: GuideCategoryId;
  detailMasechetEn: string | null;
  activeMasechetEn: string | null;
  queuedNextMasechetEn?: string | null;
  pickerIntent?: PersonalPickerIntent;
  pinnedMasechtot: string[];
  records: PersonalTrackRecord[];
  onSelectMasechet: (masechetEn: string | null) => void;
  onOpenMasechetDetail: (masechetEn: string) => void;
  onClosePicker: () => void;
  onToggleHomeActive: () => void;
  onToggleDafLearned: (masechetEn: string, dafNum: number) => void;
  onOpenReader: (masechetEn: string, dafNum: number) => void;
  onOpenPicker: () => void;
  onCloseDetail: () => void;
  onCloseGuide: () => void;
  showUnmarkConfirm: boolean;
  onConfirmUnmark: () => void;
  onCancelUnmark: () => void;
}

export default function PersonalOnlyHomeModals({
  showPickerModal,
  showDetailModal,
  guideVisible,
  guideInitialTab,
  guideInitialCategory,
  detailMasechetEn,
  activeMasechetEn,
  queuedNextMasechetEn,
  pickerIntent = 'promote',
  pinnedMasechtot,
  records,
  onSelectMasechet,
  onOpenMasechetDetail,
  onClosePicker,
  onToggleHomeActive,
  onToggleDafLearned,
  onOpenReader,
  onOpenPicker,
  onCloseDetail,
  onCloseGuide,
  showUnmarkConfirm,
  onConfirmUnmark,
  onCancelUnmark,
}: PersonalOnlyHomeModalsProps) {
  const detailMasechet = detailMasechetEn || activeMasechetEn;
  const pickerSelectedMasechet =
    (pickerIntent === 'queueNext' ? queuedNextMasechetEn : activeMasechetEn) ?? null;

  return (
    <>
      <PersonalMasechetPickerModal
        visible={showPickerModal}
        selectedMasechetEn={pickerSelectedMasechet}
        personalTrackRecords={records}
        onSelectMasechet={onSelectMasechet}
        onOpenMasechetDetail={onOpenMasechetDetail}
        onClose={onClosePicker}
      />

      <PersonalMasechetDetailModal
        visible={showDetailModal}
        masechetEn={detailMasechet}
        personalTrackRecords={records}
        isHomeActive={detailMasechet != null && pinnedMasechtot.includes(detailMasechet)}
        onToggleHomeActive={onToggleHomeActive}
        onToggleDafLearned={onToggleDafLearned}
        onOpenTzuratHadaf={onOpenReader}
        onOpenPicker={onOpenPicker}
        onClose={onCloseDetail}
      />

      <GuideModal
        visible={guideVisible}
        onClose={onCloseGuide}
        initialTab={guideInitialTab}
        initialCategory={guideInitialCategory}
      />

      <ConfirmModal
        visible={showUnmarkConfirm}
        title="ביטול סימון"
        message="לבטל את הסימון של היעד להיום?"
        onConfirm={onConfirmUnmark}
        onCancel={onCancelUnmark}
      />
    </>
  );
}
