import { db } from './connection';
import type { ReaderPositionRecord } from './types';

const MAX_STORED_POSITIONS = 300;
const PRUNE_EVERY_N_SAVES = 25;
let savesSincePrune = 0;

export function getReaderPosition(positionKey: string): number | null {
  const row = db.getFirstSync(
    'SELECT anchor_index FROM reader_position WHERE position_key = ?',
    [positionKey],
  ) as { anchor_index: number } | null;
  return row ? row.anchor_index : null;
}

export function saveReaderPosition(positionKey: string, anchorIndex: number) {
  db.runSync(
    'INSERT OR REPLACE INTO reader_position (position_key, anchor_index, updated_at) VALUES (?, ?, ?)',
    [positionKey, anchorIndex, Date.now()],
  );
  savesSincePrune += 1;
  if (savesSincePrune < PRUNE_EVERY_N_SAVES) return;
  savesSincePrune = 0;
  db.runSync(
    `DELETE FROM reader_position WHERE position_key NOT IN (
      SELECT position_key FROM reader_position ORDER BY updated_at DESC LIMIT ?
    )`,
    [MAX_STORED_POSITIONS],
  );
}

export function clearReaderPosition(positionKey: string) {
  db.runSync('DELETE FROM reader_position WHERE position_key = ?', [positionKey]);
}

export function clearAllReaderPositions() {
  savesSincePrune = 0;
  db.runSync('DELETE FROM reader_position');
}

export function getAllReaderPositions(): ReaderPositionRecord[] {
  return db.getAllSync(
    'SELECT position_key, anchor_index, updated_at FROM reader_position ORDER BY updated_at DESC LIMIT ?',
    [MAX_STORED_POSITIONS],
  ) as ReaderPositionRecord[];
}

export function replaceReaderPositions(positions: ReaderPositionRecord[]) {
  savesSincePrune = 0;
  db.runSync('DELETE FROM reader_position');
  const capped = [...positions]
    .sort((a, b) => b.updated_at - a.updated_at)
    .slice(0, MAX_STORED_POSITIONS);
  for (const pos of capped) {
    db.runSync(
      'INSERT OR REPLACE INTO reader_position (position_key, anchor_index, updated_at) VALUES (?, ?, ?)',
      [pos.position_key, pos.anchor_index, pos.updated_at],
    );
  }
}

export function mergeReaderPositions(positions: ReaderPositionRecord[]) {
  if (positions.length === 0) return;
  const existingRows = getAllReaderPositions();
  const byKey = new Map<string, ReaderPositionRecord>(
    existingRows.map((row) => [row.position_key, row]),
  );
  for (const incoming of positions) {
    const existing = byKey.get(incoming.position_key);
    if (!existing || incoming.updated_at >= existing.updated_at) {
      byKey.set(incoming.position_key, incoming);
    }
  }
  replaceReaderPositions(Array.from(byKey.values()));
}
