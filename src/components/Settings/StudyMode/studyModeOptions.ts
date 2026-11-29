import type { Ionicons } from '@expo/vector-icons';
import type { StudyFocusMode } from '../../../utils/studyFocusMode';
import type { PersonalPaceUnit, PersonalStudyDays } from '../../../utils/personalPaceConfig';
import {
  PERSONAL_PACE_UNIT_LABELS_HE,
  PERSONAL_STUDY_DAYS_LABELS_HE,
} from '../../../utils/personalLabels';

type IconName = keyof typeof Ionicons.glyphMap;

export const STUDY_MODE_OPTIONS: Array<{ value: StudyFocusMode; label: string; icon: IconName }> = [
  { value: 'dafYomi', label: 'דף יומי', icon: 'today-outline' },
  { value: 'personalOnly', label: 'לימוד אישי בלבד', icon: 'person-outline' },
];

export const PACE_UNIT_OPTIONS: Array<{ value: PersonalPaceUnit; label: string; icon: IconName }> = [
  { value: 'daf', label: PERSONAL_PACE_UNIT_LABELS_HE.daf, icon: 'document-text-outline' },
  { value: 'amud', label: PERSONAL_PACE_UNIT_LABELS_HE.amud, icon: 'reader-outline' },
];

export const STUDY_DAYS_OPTIONS: Array<{ value: PersonalStudyDays; label: string; icon: IconName }> = [
  { value: 'everyDay', label: PERSONAL_STUDY_DAYS_LABELS_HE.everyDay, icon: 'calendar-outline' },
  { value: 'sunToThu', label: PERSONAL_STUDY_DAYS_LABELS_HE.sunToThu, icon: 'calendar-number-outline' },
];
