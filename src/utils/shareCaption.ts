import { PLAY_STORE_APP_URL } from './shareDownloadLink';
import { getUpcomingMasechetCopy } from './shareMilestones';
import type { ShareProgressData } from './shareProgressImage';

export interface ShareCaptionOptions {
  includeDefaultText: boolean;
  includeStoreLink: boolean;
}

export const SHARE_STORE_LINK_LABEL = 'להורדת אפליקציית מסע דף:';

export function getDefaultShareText(data: ShareProgressData): string {
  switch (data.variant) {
    case 'streak':
      return `הגעתי לרצף של ${data.streak} ימים ברצף בלימוד הדף היומי! (${data.hebrewDate})`;
    case 'shas':
      return `התקדמתי ל-${data.percentage}% מהש״ס: ${data.learnedDafim} דפים שנלמדו ו-${data.completedMasechtot} מסכתות שהושלמו!`;
    case 'upcoming_masechet': {
      const copy = getUpcomingMasechetCopy(data.masechetHe, data.daysLeft, data.status);
      return `${copy.headline} ${copy.callToAction}.`;
    }
    case 'quote': {
      const quoted = `"${data.text}"`;
      return data.sourceLabel ? `${quoted}\n(${data.sourceLabel})` : quoted;
    }
    case 'personal_masechet':
      return `ההתקדמות שלי במסכת ${data.masechetHe}: ${data.learnedCount} מתוך ${data.totalPages} דפים (${data.percentage}%).`;
    case 'siyum':
      return `מזל טוב! זכיתי לסיים מסכת ${data.masechetHe} (${data.totalPages} דפי גמרא). הדרן עלך!`;
  }
}

export function buildShareCaption(
  data: ShareProgressData,
  options: ShareCaptionOptions,
): string | undefined {
  const parts: string[] = [];

  if (options.includeDefaultText) {
    const defaultText = getDefaultShareText(data).trim();
    if (defaultText) {
      parts.push(defaultText);
    }
  }

  if (options.includeStoreLink) {
    parts.push(`${SHARE_STORE_LINK_LABEL}\n${PLAY_STORE_APP_URL}`);
  }

  if (parts.length === 0) {
    return undefined;
  }

  return parts.join('\n\n');
}
