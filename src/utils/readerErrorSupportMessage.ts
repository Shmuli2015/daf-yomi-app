import { formatDafLabel, type Amud } from './dafNavigation';
import {
  COMMENTATOR_TITLE_HE,
  type SefariaCommentatorKey,
} from './sefariaCommentators';

export type ReaderErrorSupportSource = 'classic' | 'steinsaltz' | 'chavruta';
export type ReaderErrorSupportFailureKind = 'page' | 'commentator' | 'chavruta';

export interface ReaderErrorSupportMessageInput {
  source: ReaderErrorSupportSource;
  classicTabLabel?: string;
  masechetHe?: string;
  dafNum: number;
  amud: Amud;
  tref?: string | null;
  gemaraNikud?: boolean;
  nikudAvailable?: boolean;
  failureKind: ReaderErrorSupportFailureKind;
  userMessage?: string | null;
  technicalDetail?: string | null;
  failedCommentators?: readonly SefariaCommentatorKey[];
}

const SOURCE_LABELS: Record<ReaderErrorSupportSource, string> = {
  classic: 'גמרא',
  steinsaltz: 'ביאור שטיינזלץ',
  chavruta: 'ביאור חברותא',
};

const FAILURE_KIND_LABELS: Record<ReaderErrorSupportFailureKind, string> = {
  page: 'טעינת הדף',
  commentator: 'טעינת מפרש',
  chavruta: 'טעינת ביאור חברותא',
};

function sourceLabel(input: ReaderErrorSupportMessageInput): string {
  if (input.source === 'classic' && input.classicTabLabel?.trim()) {
    return input.classicTabLabel.trim();
  }
  return SOURCE_LABELS[input.source];
}

function formatFailedCommentators(
  failedCommentators: readonly SefariaCommentatorKey[] | undefined,
): string | null {
  if (!failedCommentators || failedCommentators.length === 0) {
    return null;
  }
  return failedCommentators
    .map((key) => COMMENTATOR_TITLE_HE[key] ?? key)
    .join(', ');
}

export function resolveSteinsaltzSupportFailure(params: {
  pageError: string | null;
  pageErrorDetail: string | null;
  failedCommentators?: readonly SefariaCommentatorKey[];
}): {
  failureKind: ReaderErrorSupportFailureKind;
  userMessage: string | null;
  technicalDetail: string | null;
  failedCommentators?: readonly SefariaCommentatorKey[];
} {
  if (params.pageError) {
    return {
      failureKind: 'page',
      userMessage: params.pageError,
      technicalDetail: params.pageErrorDetail,
    };
  }

  const failedCommentators = params.failedCommentators?.includes('steinsaltz')
    ? params.failedCommentators
    : (['steinsaltz'] as const);

  return {
    failureKind: 'commentator',
    userMessage: 'שגיאה בטעינת ביאור שטיינזלץ',
    technicalDetail: `failedCommentators: ${failedCommentators.join(', ')}`,
    failedCommentators,
  };
}

export function buildReaderErrorSupportMessage(
  input: ReaderErrorSupportMessageInput,
): string {
  const source = sourceLabel(input);
  const location = `${input.masechetHe ?? ''} ${formatDafLabel(input.dafNum, input.amud)}`.trim();
  const lines = [
    `נתקלתי בבעיה בטעינת ${source}.`,
    `מקור: ${source}`,
    `מיקום: ${location}`,
  ];

  if (input.tref?.trim()) {
    lines.push(`מזהה ספריא: ${input.tref.trim()}`);
  }

  if (input.nikudAvailable) {
    lines.push(`ניקוד: ${input.gemaraNikud ? 'עם ניקוד' : 'בלי ניקוד'}`);
  }

  lines.push(`סוג כשל: ${FAILURE_KIND_LABELS[input.failureKind]}`);

  const userMessage = input.userMessage?.trim();
  if (userMessage) {
    lines.push(`הודעה למשתמש: ${userMessage}`);
  }

  const failedCommentators = formatFailedCommentators(input.failedCommentators);
  if (failedCommentators) {
    lines.push(`מפרשים שנכשלו: ${failedCommentators}`);
  }

  const technicalDetail = input.technicalDetail?.trim();
  if (technicalDetail) {
    lines.push(`פרט טכני: ${technicalDetail}`);
  }

  return lines.join('\n');
}
