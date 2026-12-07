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

function patchSortedHistorySingle(
  history: DailyRecord[],
  dateStr: string,
  record: DailyRecord | null,
): DailyRecord[] {
  const existingIdx = history.findIndex((item) => item.date === dateStr);
  if (!record) {
    if (existingIdx === -1) return history;
    const next = history.slice();
    next.splice(existingIdx, 1);
    return next;
  }
  if (existingIdx !== -1) {
    const next = history.slice();
    next[existingIdx] = record;
    return next;
  }
  let low = 0;
  let high = history.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (history[mid].date > dateStr) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  const next = history.slice();
  next.splice(low, 0, record);
  return next;
}

export function patchHistoryState(
  history: DailyRecord[],
  recordByDate: Map<string, DailyRecord>,
  dates: string[],
) {
  const nextRecordByDate = new Map(recordByDate);
  let hasChanged = false;
  let singleRecord: DailyRecord | null = null;
  for (const dateStr of dates) {
    const record = getDailyRecord(dateStr);
    if (record) {
      nextRecordByDate.set(dateStr, record);
      singleRecord = record;
      hasChanged = true;
    } else if (nextRecordByDate.delete(dateStr)) {
      singleRecord = null;
      hasChanged = true;
    }
  }
  const nextHistory = !hasChanged
    ? history
    : dates.length === 1
      ? patchSortedHistorySingle(history, dates[0], singleRecord)
      : Array.from(nextRecordByDate.values()).sort((a, b) =>
          a.date < b.date ? 1 : a.date > b.date ? -1 : 0,
        );
  return {
    history: nextHistory,
    recentHistoryKey: buildRecentHistoryKey(nextHistory),
    recordByDate: nextRecordByDate,
  };
}
