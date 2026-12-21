import { db } from './connection';
import type { CompletedCycleRecord, CompletedCycleTrack } from './types';

function buildCycleKey(record: Pick<CompletedCycleRecord, 'track' | 'cycle_number' | 'completed_at'>): string {
  return `${record.track}|${record.cycle_number ?? ''}|${record.completed_at}`;
}

export function getCompletedCycles(track?: CompletedCycleTrack): CompletedCycleRecord[] {
  if (track) {
    return db.getAllSync(
      'SELECT * FROM completed_cycles WHERE track = ? ORDER BY completed_at DESC',
      [track],
    ) as CompletedCycleRecord[];
  }
  return db.getAllSync(
    'SELECT * FROM completed_cycles ORDER BY completed_at DESC',
  ) as CompletedCycleRecord[];
}

export function recordCompletedCycle(record: Omit<CompletedCycleRecord, 'id'>): void {
  db.runSync(
    `INSERT INTO completed_cycles (track, cycle_number, started_at, completed_at, total_pages)
     VALUES (?, ?, ?, ?, ?)`,
    [
      record.track,
      record.cycle_number ?? null,
      record.started_at ?? null,
      record.completed_at,
      record.total_pages,
    ],
  );
}

export function hasCompletedCycle(
  track: CompletedCycleTrack,
  cycleNumber: number | null,
): boolean {
  if (cycleNumber === null) {
    const row = db.getFirstSync(
      'SELECT id FROM completed_cycles WHERE track = ? LIMIT 1',
      [track],
    ) as { id: number } | null;
    return row !== null;
  }
  const row = db.getFirstSync(
    'SELECT id FROM completed_cycles WHERE track = ? AND cycle_number = ? LIMIT 1',
    [track, cycleNumber],
  ) as { id: number } | null;
  return row !== null;
}

export function applyReplaceCompletedCycles(records: CompletedCycleRecord[]): void {
  db.runSync('DELETE FROM completed_cycles');
  for (const r of records) {
    db.runSync(
      `INSERT INTO completed_cycles (track, cycle_number, started_at, completed_at, total_pages)
       VALUES (?, ?, ?, ?, ?)`,
      [r.track, r.cycle_number ?? null, r.started_at ?? null, r.completed_at, r.total_pages],
    );
  }
}

export function applyMergeCompletedCycles(records: CompletedCycleRecord[]): void {
  const existing = getCompletedCycles();
  const existingKeys = new Set(existing.map(buildCycleKey));
  for (const r of records) {
    const key = buildCycleKey(r);
    if (existingKeys.has(key)) continue;
    existingKeys.add(key);
    db.runSync(
      `INSERT INTO completed_cycles (track, cycle_number, started_at, completed_at, total_pages)
       VALUES (?, ?, ?, ?, ?)`,
      [r.track, r.cycle_number ?? null, r.started_at ?? null, r.completed_at, r.total_pages],
    );
  }
}

export function replaceCompletedCycles(records: CompletedCycleRecord[]): void {
  db.withTransactionSync(() => {
    applyReplaceCompletedCycles(records);
  });
}

export function mergeCompletedCycles(records: CompletedCycleRecord[]): void {
  db.withTransactionSync(() => {
    applyMergeCompletedCycles(records);
  });
}
