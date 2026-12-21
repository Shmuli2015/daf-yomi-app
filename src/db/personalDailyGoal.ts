import { db } from './connection';
import type { PersonalDailyGoalRecord, PersonalDailyGoalStatus } from './types';

const STATUS_RANK: Record<PersonalDailyGoalStatus, number> = {
  pending: 0,
  partial: 1,
  done: 2,
};

function insertGoal(goal: PersonalDailyGoalRecord) {
  db.runSync(
    'INSERT OR REPLACE INTO personal_daily_goal (date, masechet, unit, daf_num, amud, status, completedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [
      goal.date,
      goal.masechet,
      goal.unit,
      goal.daf_num,
      goal.amud ?? null,
      goal.status,
      goal.completedAt ?? null,
    ],
  );
}

export function getPersonalDailyGoals(): PersonalDailyGoalRecord[] {
  return db.getAllSync(
    'SELECT * FROM personal_daily_goal ORDER BY date ASC',
  ) as PersonalDailyGoalRecord[];
}

export function upsertPersonalDailyGoal(goal: PersonalDailyGoalRecord) {
  db.runSync(
    `INSERT INTO personal_daily_goal (date, masechet, unit, daf_num, amud, status, completedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET
       masechet = excluded.masechet,
       unit = excluded.unit,
       daf_num = excluded.daf_num,
       amud = excluded.amud,
       status = excluded.status,
       completedAt = excluded.completedAt`,
    [
      goal.date,
      goal.masechet,
      goal.unit,
      goal.daf_num,
      goal.amud ?? null,
      goal.status,
      goal.completedAt ?? null,
    ],
  );
}

export function applyReplacePersonalDailyGoals(goals: PersonalDailyGoalRecord[]) {
  db.runSync('DELETE FROM personal_daily_goal');
  for (const goal of goals) {
    insertGoal(goal);
  }
}

export function applyMergePersonalDailyGoals(goals: PersonalDailyGoalRecord[]) {
  const existingByDate = new Map(getPersonalDailyGoals().map((goal) => [goal.date, goal]));
  for (const incoming of goals) {
    const existing = existingByDate.get(incoming.date);
    if (!existing) {
      insertGoal(incoming);
      existingByDate.set(incoming.date, incoming);
      continue;
    }
    if (STATUS_RANK[incoming.status] > STATUS_RANK[existing.status]) {
      upsertPersonalDailyGoal(incoming);
      existingByDate.set(incoming.date, incoming);
    }
  }
}

export function replaceAllPersonalDailyGoals(goals: PersonalDailyGoalRecord[]) {
  db.withTransactionSync(() => applyReplacePersonalDailyGoals(goals));
}

export function mergePersonalDailyGoals(goals: PersonalDailyGoalRecord[]) {
  db.withTransactionSync(() => applyMergePersonalDailyGoals(goals));
}

export function resetPersonalDailyGoals() {
  db.execSync('DELETE FROM personal_daily_goal;');
}
