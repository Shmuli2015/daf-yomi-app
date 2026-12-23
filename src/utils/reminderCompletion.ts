import type { DailyRecord, PersonalDailyGoalRecord } from '../db/types';
import type { PersonalScheduleEntry } from './personalSchedule';

export const REMINDER_WINDOW_DAYS = 30;

export function getCompletedDafYomiDates(records: DailyRecord[]): Set<string> {
  const completed = new Set<string>();
  for (let i = 0; i < records.length; i += 1) {
    const record = records[i];
    if (record.status === 'learned') {
      completed.add(record.date);
    }
  }
  return completed;
}

export function getCompletedPersonalGoalDates(
  goals: PersonalDailyGoalRecord[],
): Set<string> {
  const completed = new Set<string>();
  for (let i = 0; i < goals.length; i += 1) {
    const goal = goals[i];
    if (goal.status === 'done') {
      completed.add(goal.date);
    }
  }
  return completed;
}

export type ReminderCompletionContext =
  | { kind: 'dafYomi'; completedDates: Set<string> }
  | {
      kind: 'personal';
      completedGoalDates: Set<string>;
      precomputedSchedule?: Map<string, PersonalScheduleEntry>;
    };

export function isReminderDateCompleted(
  dateStr: string,
  context: ReminderCompletionContext,
): boolean {
  if (context.kind === 'dafYomi') {
    return context.completedDates.has(dateStr);
  }
  const entry = context.precomputedSchedule?.get(dateStr);
  if (entry?.kind === 'done') return true;
  if (entry?.kind === 'learn' && entry.goalStatus === 'done') return true;
  return context.completedGoalDates.has(dateStr);
}

export function isDateInReminderWindow(
  dateStr: string,
  todayDateStr: string,
  windowDays: number,
): boolean {
  if (dateStr < todayDateStr) return false;
  const [todayYear, todayMonth, todayDay] = todayDateStr.split('-').map(Number);
  const [targetYear, targetMonth, targetDay] = dateStr.split('-').map(Number);
  const todayMs = Date.UTC(todayYear, todayMonth - 1, todayDay);
  const targetMs = Date.UTC(targetYear, targetMonth - 1, targetDay);
  const diffDays = Math.floor((targetMs - todayMs) / (24 * 60 * 60 * 1000));
  return diffDays >= 0 && diffDays <= windowDays;
}
