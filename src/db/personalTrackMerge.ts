import { db } from './connection';
import type { PersonalTrackRecord } from './types';

export function applyMergePersonalTrackRecords(
  records: PersonalTrackRecord[],
  existingRecords: PersonalTrackRecord[],
) {
  const now = new Date().toISOString();
  const existingPersonal = new Map(
    existingRecords.map((record) => [`${record.masechet}_${record.daf_num}`, record]),
  );
  for (const r of records) {
    const key = `${r.masechet}_${r.daf_num}`;
    const existing = existingPersonal.get(key);
    if (!existing) {
      db.runSync(
        'INSERT INTO personal_track_daf (masechet, daf_num, status, amud, learnedAt, stop_point) VALUES (?, ?, ?, ?, ?, ?)',
        [r.masechet, r.daf_num, r.status, r.amud ?? null, r.learnedAt || now, r.stop_point ?? null],
      );
      existingPersonal.set(key, {
        id: -1,
        masechet: r.masechet,
        daf_num: r.daf_num,
        status: r.status,
        amud: r.amud ?? null,
        learnedAt: r.learnedAt || now,
        stop_point: r.stop_point ?? null,
      });
    } else {
      const existingTime = Date.parse(existing.learnedAt);
      const incomingTime = Date.parse(r.learnedAt);
      const incomingWins =
        Number.isFinite(incomingTime) &&
        (!Number.isFinite(existingTime) || incomingTime >= existingTime);
      if (incomingWins) {
        const mergedStopPoint =
          r.status === 'learned' ? null : (r.stop_point ?? existing.stop_point ?? null);
        db.runSync(
          'UPDATE personal_track_daf SET status = ?, amud = ?, learnedAt = ?, stop_point = ? WHERE masechet = ? AND daf_num = ?',
          [r.status, r.amud ?? null, r.learnedAt || now, mergedStopPoint, r.masechet, r.daf_num],
        );
        existingPersonal.set(key, {
          ...existing,
          status: r.status,
          amud: r.amud ?? null,
          learnedAt: r.learnedAt || now,
          stop_point: mergedStopPoint,
        });
      }
    }
  }
}
