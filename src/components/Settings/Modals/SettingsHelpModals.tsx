import React from 'react';
import { SUPPORT_EMAIL } from '../../../supportContact';
import InfoModal from '../../InfoModal';
import SupportFormModal from '../../SupportForm/SupportFormModal';
import ContentLicensesModal from './ContentLicensesModal';
import SiyumNusachModal from './SiyumNusachModal';

export interface SettingsHelpModalsProps {
  supportFormVisible: boolean;
  onCloseSupportForm: () => void;
  onOpenMailHint: () => void;
  mailHintVisible: boolean;
  onCloseMailHint: () => void;
  onCopySupportEmail: () => void | Promise<void>;
  licensesVisible: boolean;
  onCloseLicenses: () => void;
  siyumNusachVisible: boolean;
  onCloseSiyumNusach: () => void;
  todayMasechetEn: string;
  todayMasechet: string;
}

export default function SettingsHelpModals({
  supportFormVisible,
  onCloseSupportForm,
  onOpenMailHint,
  mailHintVisible,
  onCloseMailHint,
  onCopySupportEmail,
  licensesVisible,
  onCloseLicenses,
  siyumNusachVisible,
  onCloseSiyumNusach,
  todayMasechetEn,
  todayMasechet,
}: SettingsHelpModalsProps) {
  return (
    <>
      <SupportFormModal
        visible={supportFormVisible}
        onClose={onCloseSupportForm}
        onMailOpenFailed={onOpenMailHint}
      />

      <InfoModal
        visible={mailHintVisible}
        onClose={onCloseMailHint}
        title="לא נפתחה אפליקציית המייל"
        message="לפעמים המכשיר לא מפנה לאפליקציית דוא״ל. ניתן להעתיק את הכתובת ולכתוב אלינו מכל אפליקציה."
        emphasis={SUPPORT_EMAIL}
        secondaryLabel="העתק כתובת"
        onSecondary={() => {
          void onCopySupportEmail();
          onCloseMailHint();
        }}
      />

      <ContentLicensesModal
        visible={licensesVisible}
        onClose={onCloseLicenses}
      />

      <SiyumNusachModal
        visible={siyumNusachVisible}
        onClose={onCloseSiyumNusach}
        initialMasechetEn={todayMasechetEn}
        initialMasechetHe={todayMasechet}
      />
    </>
  );
}
