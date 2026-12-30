const HEBREW_PATTERN = /[\u0590-\u05FF]/;
const HTTP_STATUS_PATTERN = /\bHTTP\s+(\d{3})\b/i;
const TECHNICAL_URL_QUERY_PATTERN = /(https?:\/\/[^\s?]+)\?[^:\s]*/gi;

interface SefariaLoadErrorContext {
  gemaraNikud: boolean;
  nikudAvailable: boolean;
}

function readErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return '';
}

function isAbortError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const name = 'name' in error ? String(error.name) : '';
  const message = readErrorMessage(error);
  return name === 'AbortError' || /^(aborted|timeout|timed out)$/i.test(message.trim());
}

function readHttpStatus(error: unknown): number | null {
  const match = HTTP_STATUS_PATTERN.exec(readErrorMessage(error));
  if (!match) {
    return null;
  }
  return Number(match[1]);
}

function sanitizeTechnicalErrorText(value: string): string {
  return value.replace(TECHNICAL_URL_QUERY_PATTERN, '$1').trim();
}

export function describeSefariaLoadErrorDetail(error: unknown): string {
  if (error instanceof Error) {
    const message = sanitizeTechnicalErrorText(error.message);
    if (error.name && error.name !== 'Error') {
      return message ? `${error.name}: ${message}` : error.name;
    }
    return message || 'unknown error';
  }
  if (typeof error === 'string' && error.trim()) {
    return sanitizeTechnicalErrorText(error);
  }
  return 'unknown error';
}

export function describeSefariaLoadError(error: unknown, context: SefariaLoadErrorContext): string {
  const raw = readErrorMessage(error);
  if (HEBREW_PATTERN.test(raw)) return raw;
  if (isAbortError(error)) {
    return 'הטעינה נתקעה. נסו שוב.';
  }
  const httpStatus = readHttpStatus(error);
  if (httpStatus === 404) {
    return 'הדף לא נמצא בספריא';
  }
  if (httpStatus !== null) {
    return 'ספריא החזירה שגיאה. נסו שוב.';
  }
  if (raw === 'Sefaria returned empty text') {
    return 'ספריא לא החזירה טקסט לדף זה';
  }
  if (error instanceof TypeError) {
    if (context.nikudAvailable) {
      const versionLabel = context.gemaraNikud ? 'עם ניקוד' : 'בלי ניקוד';
      return `אין חיבור לרשת והגרסה ${versionLabel} של הדף לא שמורה במכשיר`;
    }
    return 'אין חיבור לרשת והדף לא שמור במכשיר';
  }
  return 'שגיאה בטעינת הטקסט';
}
