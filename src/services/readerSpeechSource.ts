import type { DafLocation } from '../utils/dafNavigation';
import type { SpeechSourceSegment } from '../utils/readerSpeechQueue';
import {
  fetchSefariaPageText,
  getCachedSefariaPageText,
  type SefariaPageData,
} from './sefariaTextApi';

export interface ReaderSpeechSource {
  segments: ReadonlyArray<SpeechSourceSegment>;
  missingNikud: boolean;
}

interface LoadReaderSpeechSourceParams {
  displayed: SefariaPageData;
  location: DafLocation;
  gemaraNikud: boolean;
  nikudAvailable: boolean;
}

export async function loadReaderSpeechSource({
  displayed,
  location,
  gemaraNikud,
  nikudAvailable,
}: LoadReaderSpeechSourceParams): Promise<ReaderSpeechSource> {
  if (gemaraNikud || !nikudAvailable) {
    return { segments: displayed.segments, missingNikud: false };
  }
  const { masechetEn, dafNum, amud } = location;
  try {
    const vocalized =
      getCachedSefariaPageText(masechetEn, dafNum, amud, true) ??
      (await fetchSefariaPageText(masechetEn, dafNum, amud, true));
    if (vocalized.segments.length === displayed.segments.length) {
      return { segments: vocalized.segments, missingNikud: false };
    }
  } catch {
    return { segments: displayed.segments, missingNikud: true };
  }
  return { segments: displayed.segments, missingNikud: true };
}
