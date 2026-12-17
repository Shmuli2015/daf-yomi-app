import { useMemo } from 'react';
import { SHAS_MASECHTOT } from '../data/shas';
import { formatDafLabel, normalizeMasechetEn, type Amud } from '../utils/dafNavigation';
import { readerDisplayMasechetHe } from '../utils/mishnahOnlySefaria';

export function resolveMasechetHe(masechetEn: string, fallback?: string): string | undefined {
  const normalized = normalizeMasechetEn(masechetEn);
  const match = SHAS_MASECHTOT.find((m) => m.en === normalized);
  return match?.he ?? fallback;
}

export function useTzuratReaderDerivations(params: {
  masechetEn: string;
  dafNum: number;
  amud: Amud;
  fallbackMasechetHe?: string;
}) {
  const { masechetEn, dafNum, amud, fallbackMasechetHe } = params;

  const masechetHe = useMemo(
    () => resolveMasechetHe(masechetEn, fallbackMasechetHe),
    [masechetEn, fallbackMasechetHe],
  );

  const headerMasechetHe = useMemo(
    () => readerDisplayMasechetHe(masechetEn, dafNum, amud, masechetHe),
    [masechetEn, dafNum, amud, masechetHe],
  );

  const locationLabel = useMemo(
    () => `${headerMasechetHe ?? masechetEn} ${formatDafLabel(dafNum, amud)}`,
    [headerMasechetHe, amud, dafNum, masechetEn],
  );

  return {
    masechetHe,
    headerMasechetHe,
    locationLabel,
  };
}
