import { create } from 'zustand';
import { createBackupResetSlice } from './slices/backupResetSlice';
import { createDafYomiSlice } from './slices/dafYomiSlice';
import { createPersonalTrackSlice } from './slices/personalTrackSlice';
import { createSettingsSlice } from './slices/settingsSlice';
import type { AppState } from './types';

export type { AppState } from './types';

export const useAppStore = create<AppState>((...args) => ({
  ...createDafYomiSlice(...args),
  ...createPersonalTrackSlice(...args),
  ...createSettingsSlice(...args),
  ...createBackupResetSlice(...args),
}));
