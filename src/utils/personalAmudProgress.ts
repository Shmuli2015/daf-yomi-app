import type { PersonalTrackRecord } from '../db/types';
import { isAmudAvailable } from './shas';

type AmudSide = 'a' | 'b';

type ExistingRecord = Pick<PersonalTrackRecord, 'status' | 'amud'> | null | undefined;

export type PersonalAmudProgress = {
  status: 'learned' | 'partial';
  amud: AmudSide | null;
};

function otherAmud(amud: AmudSide): AmudSide {
  return amud === 'a' ? 'b' : 'a';
}

export type PersonalAmudUnmark = {
  status: 'learned' | 'partial' | 'none';
  amud: AmudSide | null;
};

export function resolvePersonalAmudUnmark(params: {
  masechet?: string;
  dafNum?: number;
  existing: ExistingRecord;
  amud: AmudSide;
}): PersonalAmudUnmark {
  const { masechet, dafNum, existing, amud } = params;

  if (existing?.status === 'learned') {
    const other = otherAmud(amud);
    if (masechet !== undefined && dafNum !== undefined && !isAmudAvailable(masechet, dafNum, other)) {
      return { status: 'none', amud: null };
    }
    return { status: 'partial', amud: other };
  }
  if (existing?.status === 'partial' && existing.amud === amud) {
    return { status: 'none', amud: null };
  }
  return { status: existing ? existing.status : 'none', amud: existing?.amud ?? null };
}

export function resolvePersonalAmudProgress(params: {
  masechet: string;
  dafNum: number;
  existing: ExistingRecord;
  amud: AmudSide;
}): PersonalAmudProgress {
  const { masechet, dafNum, existing, amud } = params;

  if (existing?.status === 'learned') {
    return { status: 'learned', amud: null };
  }

  const other = otherAmud(amud);
  if (existing?.status === 'partial' && existing.amud === other) {
    return { status: 'learned', amud: null };
  }

  if (!isAmudAvailable(masechet, dafNum, other)) {
    return { status: 'learned', amud: null };
  }

  return { status: 'partial', amud };
}
