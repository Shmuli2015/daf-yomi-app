import { db } from './connection';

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
