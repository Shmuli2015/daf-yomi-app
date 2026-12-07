import { getDailyRecord, type DailyRecord, type SettingsRecord } from '../db/database';
import { buildRecentHistoryKey } from '../utils/last7Days';
import { parsePinnedPersonalMasechtot } from '../utils/pinnedPersonalMasechtot';
import { rescheduleStudyReminders } from '../utils/rescheduleStudyReminders';
import { isPersonalOnlyMode } from '../utils/studyFocusMode';

export function rescheduleRemindersIfPersonalOnly(
  settings: SettingsRecord | null | undefined,
) {
  if (isPersonalOnlyMode(settings)) {
    void rescheduleStudyReminders();
  }
}

export function derivePinnedState(settings: SettingsRecord | null | undefined) {
  const pinned = parsePinnedPersonalMasechtot(
    settings?.pinned_personal_masechtot,
    settings?.active_personal_masechet,
  );
  return {
    pinnedPersonalMasechtot: pinned,
    activePersonalMasechet: pinned[0] ?? null,
  };
}

export function historySlice(history: DailyRecord[]) {
  const recordByDate = new Map<string, DailyRecord>();
  for (let i = 0; i < history.length; i += 1) {
    recordByDate.set(history[i].date, history[i]);
  }
  return {
    history,
    recentHistoryKey: buildRecentHistoryKey(history),
    recordByDate,
  };
}

export function patchHistoryState(
  history: DailyRecord[],
  recordByDate: Map<string, DailyRecord>,
  dates: string[],
) {
  const nextRecordByDate = new Map(recordByDate);
  let hasChanged = false;
  for (const dateStr of dates) {
    const record = getDailyRecord(dateStr);
    if (record) {
      nextRecordByDate.set(dateStr, record);
      hasChanged = true;
    } else if (nextRecordByDate.delete(dateStr)) {
      hasChanged = true;
    }
  }
  const nextHistory = hasChanged
    ? Array.from(nextRecordByDate.values()).sort((a, b) =>
        a.date < b.date ? 1 : a.date > b.date ? -1 : 0,
      )
    : history;
  return {
    history: nextHistory,
    recentHistoryKey: buildRecentHistoryKey(nextHistory),
    recordByDate: nextRecordByDate,
  };
}
