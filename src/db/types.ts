export interface DailyRecord {
  id: number;
  date: string;
  masechet: string;
  daf: string;
  status: 'learned' | 'partial' | 'missed';
  percentage: number;
  amud: 'a' | 'b' | null;
  learnedAt: string;
  stop_point?: string | null;
}

export interface PersonalTrackRecord {
  id?: number;
  masechet: string;
  daf_num: number;
  status: 'learned' | 'partial';
  amud?: 'a' | 'b' | null;
  learnedAt: string;
  stop_point?: string | null;
}

export type PersonalDailyGoalStatus = 'pending' | 'partial' | 'done';

export interface PersonalDailyGoalRecord {
  date: string;
  masechet: string;
  unit: 'daf' | 'amud';
  daf_num: number;
  amud: 'a' | 'b' | null;
  status: PersonalDailyGoalStatus;
  completedAt: string | null;
}

export interface ReaderPositionRecord {
  position_key: string;
  anchor_index: number;
  updated_at: number;
}

export type CompletedCycleTrack = 'dafYomi' | 'personal';

export interface CompletedCycleRecord {
  id?: number;
  track: CompletedCycleTrack;
  cycle_number: number | null;
  started_at: string | null;
  completed_at: string;
  total_pages: number;
}

export type StoreReviewCardStatus = 'rated' | 'dismissed';

export interface SettingsRecord {
  id: number;
  notification_hour: number;
  notification_minute: number;
  show_secular_date: number;
  show_confetti: number;
  notifications_enabled: number;
  notif_mode: string;
  day_schedules: string | null;
  theme_mode: string;
  last_update_check_at: string | null;
  dismissed_update_version: string | null;
  update_auto_prompt_enabled: number;
  study_link_mode: string;
  show_calendar_daf: number;
  dismissed_half_daf_tip: number;
  active_personal_masechet: string | null;
  pinned_personal_masechtot: string | null;
  show_personal_track_banner: number;
  study_focus_mode: string;
  personal_pace_config: string | null;
  reader_font_size: number;
  seen_app_version: string | null;
  onboarding_completed: number;
  store_migration_snooze_until: string | null;
  reader_view_mode: string;
  show_chavruta_notes: number;
  gemara_nikud: number;
  haptics_enabled: number;
  keep_screen_awake: number;
  last_backup_at: string | null;
  notification_sound_enabled: number;
  notification_opens_daf: number;
  daf_day_start_mode: string;
  daf_day_start_hour: number;
  daf_day_start_minute: number;
  daf_day_start_schedules: string | null;
  last_store_review_prompt_at: string | null;
  store_review_streak7_prompted: number;
  store_review_learned5_prompted: number;
  store_review_card_status: StoreReviewCardStatus | null;
  store_review_card_snoozed_until: string | null;
  reader_theme: string;
  reader_line_height?: string;
  reader_speech_rate?: number;
  reader_speech_voice?: string | null;
  auto_backup_enabled: number;
  auto_backup_interval: string;
  auto_backup_file_uri: string | null;
  auto_backup_previous_file_uri: string | null;
  auto_backup_directory_uri: string | null;
  auto_backup_failed: number;
  auto_backup_issue: string | null;
  share_aspect_ratio?: string;
  share_include_text?: number;
  share_include_store_link?: number;
}

export type DailyRecordInput = Omit<DailyRecord, 'id'>;
export type SettingsInput = Omit<SettingsRecord, 'id'>;

export interface FullBackupInput {
  records: DailyRecordInput[];
  settings: SettingsInput;
  personalTrackRecords?: PersonalTrackRecord[];
  personalDailyGoals?: PersonalDailyGoalRecord[];
  readerPositions?: ReaderPositionRecord[];
  completedCycles?: CompletedCycleRecord[];
}
