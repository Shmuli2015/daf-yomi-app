import { isPersonalOnlyMode } from './studyFocusMode';

export type StudyTrackMode = 'dafYomi' | 'personal';

export function isPersonalTrackEnabled(
  settings?: {
    show_personal_track_banner?: number | null;
    study_focus_mode?: string | null;
  } | null,
): boolean {
  if (isPersonalOnlyMode(settings)) return true;
  return (settings?.show_personal_track_banner ?? 1) !== 0;
}
