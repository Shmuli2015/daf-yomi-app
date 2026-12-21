import React from 'react';
import { Alert } from 'react-native';
import { SHAS_MASECHTOT } from '../../data/shas';
import { formatDafLabel } from '../../utils/dafNavigation';
import type { AmudSide } from '../../utils/dafStatus';
import { isTamidStartDaf } from '../../utils/mishnahOnlySefaria';
import ConfirmModal from '../ConfirmModal';
import DafMarkMenuModal from '../DafMarkMenuModal';
import GuideModal from '../Guide/GuideModalGate';
import QuickJumpModal from '../QuickJump/QuickJumpModal';
import SiyumModal from '../Siyum/SiyumModal';
import SupportFormModal from '../SupportForm/SupportFormModal';
import TzuratMarkTrackModal from './TzuratMarkTrackModal';
import TzuratStopPointModal from './TzuratStopPointModal';
import type { TrackPickerMode } from '../../hooks/useTzuratLearnedMark';

type TrackStudyStatus = 'learned' | 'partial' | 'none';

export interface TzuratHadafModalsProps {
  masechetEn: string;
  masechetHe?: string;
  dafNum: number;
  amud: 'a' | 'b';
  showTrackPicker: boolean;
  trackPickerMode: TrackPickerMode;
  dafYomiStatus: TrackStudyStatus;
  personalStatus: TrackStudyStatus;
  dafYomiPartialAmud: AmudSide | null;
  personalPartialAmud: AmudSide | null;
  canMarkDafYomi: boolean;
  showHalfMenuInPicker: boolean;
  menuPartialAmud: AmudSide | null;
  menuStudyStatus: TrackStudyStatus;
  currentStopPoint: string | null;
  masechetTotalPages: number;
  showMarkMenu: boolean;
  showStopPointModal: boolean;
  showConfirm: boolean;
  showSiyumModal: boolean;
  showQuickJumpModal: boolean;
  showGuideModal: boolean;
  showSupportForm: boolean;
  supportInitialMessage: string;
  onSelectTrack: (track: 'dafYomi' | 'personal') => void;
  onOpenHalfMenuForTrack: (track: 'dafYomi' | 'personal') => void;
  onCloseTrackPicker: () => void;
  onSelectFull: () => void;
  onSelectHalfA: () => void;
  onSelectHalfB: () => void;
  onSaveStopPoint: (note: string | null) => void;
  onRequestUnmarkPending: () => void;
  onCloseMarkMenu: () => void;
  onCloseStopPointModal: () => void;
  onConfirmUnmark: () => void;
  onCloseConfirm: () => void;
  onCloseSiyum: () => void;
  onQuickJumpNavigate: (params: {
    masechetEn: string;
    dafNum: number;
    amud: 'a' | 'b';
  }) => void;
  onCloseQuickJump: () => void;
  onCloseGuide: () => void;
  onCloseSupportForm: () => void;
}

export default function TzuratHadafModals({
  masechetEn,
  masechetHe,
  dafNum,
  amud,
  showTrackPicker,
  trackPickerMode,
  dafYomiStatus,
  personalStatus,
  dafYomiPartialAmud,
  personalPartialAmud,
  canMarkDafYomi,
  showHalfMenuInPicker,
  menuPartialAmud,
  menuStudyStatus,
  currentStopPoint,
  masechetTotalPages,
  showMarkMenu,
  showStopPointModal,
  showConfirm,
  showSiyumModal,
  showQuickJumpModal,
  showGuideModal,
  showSupportForm,
  supportInitialMessage,
  onSelectTrack,
  onOpenHalfMenuForTrack,
  onCloseTrackPicker,
  onSelectFull,
  onSelectHalfA,
  onSelectHalfB,
  onSaveStopPoint,
  onRequestUnmarkPending,
  onCloseMarkMenu,
  onCloseStopPointModal,
  onConfirmUnmark,
  onCloseConfirm,
  onCloseSiyum,
  onQuickJumpNavigate,
  onCloseQuickJump,
  onCloseGuide,
  onCloseSupportForm,
}: TzuratHadafModalsProps) {
  const tamidStart = isTamidStartDaf(masechetEn, dafNum);

  return (
    <>
      <TzuratMarkTrackModal
        visible={showTrackPicker}
        mode={trackPickerMode}
        dafYomiStatus={dafYomiStatus}
        personalStatus={personalStatus}
        dafYomiPartialAmud={dafYomiPartialAmud}
        personalPartialAmud={personalPartialAmud}
        canMarkDafYomi={canMarkDafYomi}
        onSelectDafYomi={() => onSelectTrack('dafYomi')}
        onSelectPersonal={() => onSelectTrack('personal')}
        onLongPressDafYomi={() => onOpenHalfMenuForTrack('dafYomi')}
        onLongPressPersonal={() => onOpenHalfMenuForTrack('personal')}
        onCancel={onCloseTrackPicker}
        halfMenu={
          showHalfMenuInPicker
            ? {
                onSelectFull: () => {
                  onSelectFull();
                  onCloseTrackPicker();
                },
                onSelectHalfA: () => {
                  onSelectHalfA();
                  onCloseTrackPicker();
                },
                onSelectHalfB: () => {
                  onSelectHalfB();
                  onCloseTrackPicker();
                },
                partialAmud: menuPartialAmud,
                stopPoint: currentStopPoint,
                onSaveStopPoint: (note) => {
                  onSaveStopPoint(note);
                  onCloseTrackPicker();
                },
                showUnmark: menuStudyStatus === 'partial',
                onUnmark: () => {
                  onCloseTrackPicker();
                  onRequestUnmarkPending();
                },
                onCancel: onCloseTrackPicker,
              }
            : null
        }
      />

      <DafMarkMenuModal
        visible={showMarkMenu}
        onSelectFull={() => {
          onSelectFull();
          onCloseMarkMenu();
        }}
        onSelectHalfA={() => {
          onSelectHalfA();
          onCloseMarkMenu();
        }}
        onSelectHalfB={() => {
          onSelectHalfB();
          onCloseMarkMenu();
        }}
        partialAmud={menuPartialAmud}
        stopPoint={currentStopPoint}
        onSaveStopPoint={(note) => {
          onSaveStopPoint(note);
          onCloseMarkMenu();
        }}
        showUnmark={menuStudyStatus === 'partial'}
        onUnmark={() => {
          onCloseMarkMenu();
          onRequestUnmarkPending();
        }}
        onCancel={onCloseMarkMenu}
      />

      <TzuratStopPointModal
        visible={showStopPointModal}
        onClose={onCloseStopPointModal}
        masechetName={masechetHe || masechetEn}
        dafLabel={formatDafLabel(dafNum, amud)}
        currentStopPoint={currentStopPoint}
        onSave={onSaveStopPoint}
      />

      <ConfirmModal
        visible={showConfirm}
        title="ביטול לימוד"
        message="האם אתה בטוח שברצונך לבטל את סימון הדף?"
        onConfirm={onConfirmUnmark}
        onCancel={onCloseConfirm}
      />

      <SiyumModal
        visible={showSiyumModal}
        masechetHe={tamidStart ? 'קינים' : masechetHe || ''}
        totalPages={
          tamidStart
            ? SHAS_MASECHTOT.find((masechet) => masechet.en === 'Kinnim')?.pages ?? 3
            : masechetTotalPages
        }
        onClose={onCloseSiyum}
      />

      <QuickJumpModal
        visible={showQuickJumpModal}
        initialMasechetEn={masechetEn}
        initialDafNum={dafNum}
        initialAmud={amud}
        onNavigate={(params) => {
          onQuickJumpNavigate(params);
          onCloseQuickJump();
        }}
        onClose={onCloseQuickJump}
      />

      <GuideModal
        visible={showGuideModal}
        onClose={onCloseGuide}
        initialTab="faq"
        initialCategory="reader"
      />

      <SupportFormModal
        visible={showSupportForm}
        onClose={onCloseSupportForm}
        onMailOpenFailed={() =>
          Alert.alert(
            'אפליקציית הדוא״ל לא נפתחה',
            'אפשר לשלוח את הפנייה ישירות מהטופס.',
          )
        }
        initialCategory="bug"
        initialMessage={supportInitialMessage}
      />
    </>
  );
}
