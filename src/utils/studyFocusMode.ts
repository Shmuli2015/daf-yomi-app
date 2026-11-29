import { PERSONAL_ONLY_MODE_ENABLED } from '../constants/featureFlags';

export type StudyFocusMode = 'dafYomi' | 'personalOnly';

export const DEFAULT_STUDY_FOCUS_MODE: StudyFocusMode = 'dafYomi';

type StudyFocusSettings = { study_focus_mode?: string | null } | null | undefined;

export function normalizeStudyFocusMode(value: unknown): StudyFocusMode {
  return value === 'personalOnly' ? 'personalOnly' : DEFAULT_STUDY_FOCUS_MODE;
}

export function resolveStudyFocusMode(
  value: unknown,
  personalOnlyEnabled: boolean,
): StudyFocusMode {
  const normalized = normalizeStudyFocusMode(value);
  return normalized === 'personalOnly' && personalOnlyEnabled ? 'personalOnly' : DEFAULT_STUDY_FOCUS_MODE;
}

export function getStudyFocusMode(settings: StudyFocusSettings): StudyFocusMode {
  return resolveStudyFocusMode(settings?.study_focus_mode, PERSONAL_ONLY_MODE_ENABLED);
}

export function isPersonalOnlyMode(settings: StudyFocusSettings): boolean {
  return getStudyFocusMode(settings) === 'personalOnly';
}
