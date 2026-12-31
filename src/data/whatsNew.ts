export const APP_NOTES_END_MARKER = '<!-- app-notes-end -->';
export const MAX_WHATS_NEW_HIGHLIGHTS = 8;

export type WhatsNewEntry = {
  version: string;
  highlights: string[];
};

export const WHATS_NEW: WhatsNewEntry[] = [
  {
    version: '1.7.0',
    highlights: [
      'הקראה קולית של הגמרא בקול גברי, עם בחירת מהירות, סימון הקטע המוקרא ואפשרות "הקרא מכאן"',
      'מסך פתיחה חדש בהפעלה ראשונה לבחירת מסלול לימוד והגדרת תזכורות',
      'הרחבת השלמת פערים וסנכרון היסטוריית הלימוד האישי',
      'שיפורי חיפוש מסכתות באנגלית, ברירות מחדל ללוח ולהתראות ופרטים טכניים בדיווחי תקלה',
      'תיקוני באגים בלוח השנה, בהשלמת פערים ובמצב לימוד אישי, רענון מדריך השימוש ושיפורי יציבות',
    ],
  },
  {
    version: '1.6.1',
    highlights: [
      'תיקון הדגשת ציטוטי גמרא קצרים בשטיינזלץ אחרי מילות ציטוט (כגון דהכתיב)',
      'דילוג על תזכורות לימוד ונודניק כשהדף כבר סומן כנלמד',
      'עדכון מדריך השימוש באפליקציה, שיפור חיתוך תמונת התצוגה המקדימה וצילומי מסך מעודכנים',
    ],
  },
  {
    version: '1.6.0',
    highlights: [
      'תמיכה במחזורי דף היומי מרובים, ספירת דפים ייחודית בש״ס וחגיגת סיום הש״ס',
      'המשך קריאה אוטומטי מעמוד ב׳ כשיש התקדמות חלקית בדף',
      'שיפורי ביצועים בלוח השנה, בכרטיסי ש״ס ובמטמון ההתקדמות',
      'תיקוני באגים והקשחה בקורא, בגיבויים, בהתראות, באופליין ובטופס התמיכה',
      'שיפורי ניגודיות, נגישות ועדכון מדריך השימוש ומדיניות הפרטיות',
    ],
  },
  {
    version: '1.5.0',
    highlights: [
      'שיתוף תמונה ביחס 9:16 (סטורי) עם כיתוב ברירת מחדל, קישור לחנות ושיתוף תמונה עם טקסט באנדרואיד',
      'סיום מסכת עם ניקוד מאומת, בורר נוסח קדיש וכרטיס שיתוף אחיד',
      'שיתוף התקדמות למסכת במסלול האישי ותיקון בחירת מסלול בעמוד א׳',
      'שיפורי יציבות וביצועים בקורא, בניהול האחסון ובגיבוי',
      'עדכון מדריך השימוש ושיפורי תצוגה במסך הבית',
    ],
  },
  {
    version: '1.4.0',
    highlights: [
      'לחיצה ארוכה על קטע בקורא: העתקה עם מראה מקום, שיתוף ושמירת נקודת עצירה',
      'תפריט הגדרות תצוגה חדש בקורא: ערכת צבע, גודל גופן ומרווח שורות',
      'סנכרון מיקום הקריאה במעבר בין גמרא, שטיינזלץ וחברותא',
      'כפתורי מעבר לעמוד הבא וסימון לימוד בתחתית העמוד בקורא',
      'תיקון הדגשת סוגריים מרובעים בשטיינזלץ, עדכון המדריך ושיפורי יציבות',
    ],
  },
  {
    version: '1.3.6',
    highlights: [
      'תיקון סימון רקע המשנה בביאור שטיינזלץ בהתאמה מלאה לגמרא',
      'תיקון מעבר בין משנה לגמרא בחברותא בגבולות פרקים',
      'עדכון רכיבים פנימיים ושיפורי יציבות',
    ],
  },
  {
    version: '1.3.5',
    highlights: [
      'כרטיס דירוג במסך הבית אחרי רצף או דפים שנלמדו, בלי לבקש שוב אחרי דירוג',
      'תיקון באנר המסלול האישי כשהדף הוא חצי דף',
      'הדגשת גמרא מדויקת יותר בשטיינזלץ, כולל סימון בתוך הדף',
      'טעינת טקסט יציבה יותר כשהמטמון לא מעודכן',
    ],
  },
  {
    version: '1.3.4',
    highlights: [
      'פנינה יומית ותצוגת תאריך אחידה גם במסך הבית של הלימוד האישי',
      'תיקון תוויות ימי חנוכה בלוח השנה העברי',
      'עדכון מדריך השימוש באפליקציה ומקרא הקורא',
      'שיפורי יציבות: הורדה ללימוד ללא רשת, רענון נתוני התקדמות ושמירת נקודת עצירה בגיבוי',
      'חיזוק אבטחה באימות טופס הפנייה, בשחזור גיבוי ובשמירה על פרטיות בדיווחי תקלות',
    ],
  },
  {
    version: '1.3.3',
    highlights: [
      'פנינה יומית יציבה: ציטוט קבוע לכל יום, עם העתקה, שיתוף כתמונה או כטקסט, והחלפה',
      'מאגר ציטוטים מורחב מאבות, חז״ל, תנ״ך, גדולי ישראל, חסידות ודף היומי',
      'תיקון הדגשת הגמרא בשטיינזלץ, בלי סימון של טקסט שאינו גמרא',
      'שיפורי תצוגה ויישור בעברית במסכים ובחלונות',
    ],
  },
  {
    version: '1.3.2',
    highlights: [
      'מדריך שימוש מחודש עם צילומי מסך להגדלה, כרטיס התחלה מהירה ומקרא לקורא',
      'מעבר בין גמרא לשטיינזלץ שומר על מקום הקריאה בדף',
      'טעינה וגלילה מהירות וחלקות יותר בקורא, בלוח ובחלונות הקופצים',
      'שיפורי יציבות, תזכורות וגיבוי במסלול הלימוד האישי',
      'חיזוק אבטחה בעדכון האפליקציה, באימות הגיבוי ובטופס התמיכה',
    ],
  },
  {
    version: '1.3.1',
    highlights: [
      'בהגדרת לימוד אישי אפשר לבחור מאיזה דף להתחיל, והדפים שלפניו יסומנו כנלמדו',
      'חלונות הבחירה בהגדרות נגללים גם במסך קטן',
    ],
  },
  {
    version: '1.3.0',
    highlights: [
      'מצב לימוד אישי בלבד: יעד יומי לפי מסכת וקצב, ימי מנוחה, ולוח הסדר האישי',
      'תיקוני קורא: סימון משנה לפני הדרן, והדגשת גמרא בשטיינזלץ',
      'הקורא יציב ומהיר יותר בגלילה',
    ],
  },
  {
    version: '1.2.12',
    highlights: [
      'סימון לימוד מהיר ויציב יותר',
      'תיקון ספרות עבריות והדגשת גמרא בשטיינזלץ',
    ],
  },
  {
    version: '1.2.11',
    highlights: [
      'נקודת עצירה בלימוד: שמירה, בחירה מהירה, תצוגה בבית ובמסלול האישי, ותזכורת בקורא',
      'כרטיסי שיתוף מחודשים עם תגי אבני דרך',
      'דירוג האפליקציה מההגדרות',
    ],
  },
  {
    version: '1.2.10',
    highlights: [
      'חיפוש בתוך דף הקריאה',
      'הציטוט היומי חזר למסך הבית',
      'שיפורי נגישות לקורא מסך ולאזורי לחיצה',
      'טעינה ודפדוף מהירים יותר בקריאה וברשימות',
      'צבעים אחידים לחלקי הדף בקריאה',
      'חיזוק אבטחה בטופס התמיכה ובגיבוי',
    ],
  },
  {
    version: '1.2.9',
    highlights: [
      'טופס פנייה ותמיכה, עם אפשרות לצרף תמונה',
      'דיווח על תקלה ישירות ממסכי הקריאה',
      'שיפור הצגת הערות השוליים בחברותא',
      'כותרות התראות בלי אימוג׳י',
    ],
  },
  {
    version: '1.2.8',
    highlights: [
      'תוקנה בעיה בלחיצה הראשונה על חצי דף',
      'שיפור החלוקה בין המשנה לגמרא בחברותא',
      'שיפורי יציבות וביצועים',
    ],
  },
  {
    version: '1.2.7',
    highlights: [
      'תזכורת לפי ימים מגיעה ביום שבחרת',
      'רקע המשנה גם כשהדף נפתח באמצע המשנה',
      'חזרה להיום בלוח עם אנימציה בכיוון הנכון',
    ],
  },
  {
    version: '1.2.6',
    highlights: [
      'רש״י ותוספות נטענים לכל העמוד',
      'ניקוי טקסטים שמורים בלי למחוק סימוני לימוד והגדרות',
      'איפוס מלא מחזיר ערכת נושא, שעת תזכורת ויום הדף',
      'תזכורת שנדחתה נשמרת גם כשההתראות מתוזמנות מחדש',
      'התאריך בכרטיס היום לפי שעון המכשיר',
      'גיבוי אוטומטי נשמר בצורה אמינה',
    ],
  },
  {
    version: '1.2.5',
    highlights: [
      'החלקה על הבאנר במסך הבית בכיוון הנכון ובעברית חלקה',
      'טעינה מהירה יותר של דפי החברותא',
      'הורדת עדכון רק מקובץ ממקור מהימן',
      'בדיקת תקינות לקובץ הגיבוי',
    ],
  },
  {
    version: '1.2.4',
    highlights: [
      'שורות שטיינזלץ נשמרות שלמות בלי רווח באמצע השורה',
      'קטעי משנה רצופים מוצגים כבלוק זהב אחד',
      'כותרות שטיינזלץ בלי קידומת האות של ספריא',
    ],
  },
  {
    version: '1.2.3',
    highlights: [
      'ניקוי מיקומי קריאה מההגדרות בלי איפוס מלא',
      'טעינה שקטה ברקע של העמוד הבא והדף הבא בזמן הקריאה',
      'אנימציות חלקות יותר בהחלקת כותרת, בציטוט היומי ובאקורדיון',
      'תיקון כתיב בחברותא ורענון מטמון הטקסט',
    ],
  },
  {
    version: '1.2.2',
    highlights: [
      'אופטימיזציית ביצועים עמוקה והפחתת שימוש בזיכרון',
      'כיווץ משאבים מתקדם להקטנת נפח האפליקציה',
      'האצת טעינת קוד וייעול מנגנוני הריצה',
    ],
  },
  {
    version: '1.2.1',
    highlights: [
      'שיפור אמינות כפתורי הפעולה בהתראות הלימוד',
      'זיהוי מדויק של הדף והתאריך גם בהתראות מימים קודמים',
      'הסרה מיידית של ההתראה ממגש ההתראות בלחיצה',
    ],
  },
  {
    version: '1.2.0',
    highlights: [
      'גלילה אוטומטית במסך הקריאה עם שליטה במהירות',
      'פס התקדמות קריאה בראש המסך',
      'כותרת עליונה משודרגת בצורת הדף עם ניווט מהיר',
      'שיפורי ביצועים, סדר וסינון בתצוגת הש״ס',
      'התראות וניהול תקלות בגיבוי האוטומטי',
      'גלילה ישירה למקטע המתאים במסך ההגדרות',
    ],
  },
  {
    version: '1.1.12',
    highlights: [
      'גיבוי אוטומטי של נתוני הלימוד',
      'התראה פותחת את הדף, עם הארכת תזכורת',
      'נעיצת כמה מסכתות במקביל',
      'מיקום הקריאה נשמר',
      'השלמת לימוד מתחילת החודש וספירה לאחור לסיום מסכת',
      'התקנה מגוגל פליי ושיתוף קישור החנות',
    ],
  },
  {
    version: '1.1.11',
    highlights: [
      'לימוד ללא רשת בהגדרות: הורדת ימים קרובים או מסכת שלמה',
      'בחירת מסכת מהש״ס, מהדף היומי או מהמסלול האישי להורדה למכשיר',
      'הדגשת קטעי משנה ברורה יותר בחברותא ובביאור שטיינזלץ',
      'תיקון סגירת התראת הלימוד אחרי לחיצה על כפתורי הפעולה',
      'הודעה ברורה כששליחת התראת בדיקה נכשלת',
    ],
  },
  {
    version: '1.1.10',
    highlights: [
      'נוסח סיום מסכת בהגדרות: הדרן, תפילות וקדיש',
      'פנינה יומית במסך הבית, עם העתקה שיתוף והחלפה',
      'עיצוב מחודש ללוח השנה ולכרטיס היום',
      'מסך הגדרות נוח יותר עם סיכום מהיר וקטגוריות מתקפלות',
      'מדריך שימוש מחודש עם ניווט וחיפוש נוחים יותר',
      'שיפורי ביצועים בלוח, בקריאה ובבחירת מסכת',
    ],
  },
  {
    version: '1.1.9',
    highlights: [
      'תיקוני התראות: דחייה, סגירה והרשאה',
      'תיקון תצוגת לוח השנה וכרטיס הדף במסך הבית',
    ],
  },
  {
    version: '1.1.8',
    highlights: [
      'תיקון סגירת התראת הלימוד בלחיצה על כפתורי הפעולה',
    ],
  },
  {
    version: '1.1.7',
    highlights: [
      'ערכות צבע לקריאה: בהיר, ספיה (דף ישן) וכהה',
      'כיבוי והדלקת ניקוד בגמרא מהקורא ומההגדרות',
      'כותרות מתני׳ וגמרא במצב חברותא',
      'מתג מסך דלוק בהגדרות בזמן קריאה',
    ],
  },
  {
    version: '1.1.6',
    highlights: [
      'לחיצה ארוכה על מסכת לסימון או ביטול של כל הדפים',
      'סימון מסכת שלמה גם במסלול האישי',
      'גיבוי ושחזור כוללים את המסלול האישי והמסכת הפעילה',
    ],
  },

  {
    version: '1.1.5',
    highlights: [
      'הגדרת מתי מתחיל יום הדף היומי',
      'חיפוש בהגדרות ובמדריך',
      'רמז החלקה מחודש במסך הבית',
      'הדגשה וצבעים ברורים יותר לדף בלוח השנה',
      'פעולות בהתראת לימוד נסגרות בלי לפתוח את האפליקציה',
      'שיפורי ביצועים והקטנת גודל האפליקציה',
    ],
  },
  {
    version: '1.1.4',
    highlights: [
      'המסך לא נכבה בזמן קריאת הגמרא',
      'תיקון כפתורי דחייה וביטול בהתראות',
    ],
  },
  {
    version: '1.1.3',
    highlights: [
      'פירושי רש״י ותוספות נפתחים מתחת לקטע בגמרא',
      'פס התקדמות בקריאה וכפתור חזרה לראש הדף',
      'מסך בית מחודש עם תזכורת להשלים פיגור',
      'מדריך ושאלות נפוצות בהגדרות',
      'חצי דף מסומן בבירור בלוח השנה',
      'השלמת פערים בלוח השנה',
      'העדפות קריאה ותזכורת גיבוי בהגדרות',
    ],
  },
  {
    version: '1.1.2',
    highlights: [
      'רואים מה השתנה לפני הורדת העדכון',
      'חלון מה חדש אחרי ההתקנה',
      'אפשר לפתוח שוב מההגדרות',
      'תיקון יישור בקריאת הגמרא',
    ],
  },
];

export function normalizeWhatsNewVersion(raw: string): string {
  return raw.trim().replace(/^v/i, '');
}

export function getHighlightsFromEntries(entries: WhatsNewEntry[], version: string): string[] {
  const normalized = normalizeWhatsNewVersion(version);
  const entry = entries.find(item => item.version === normalized);
  if (!entry) return [];
  return entry.highlights.map(item => item.trim()).filter(Boolean).slice(0, MAX_WHATS_NEW_HIGHLIGHTS);
}

function compareWhatsNewVersions(a: string, b: string): number {
  const parse = (raw: string): [number, number, number] => {
    const core = normalizeWhatsNewVersion(raw).split('-')[0] ?? '';
    const parts = core.split('.').map(part => parseInt(part, 10));
    return [
      Number.isFinite(parts[0]) ? parts[0] : 0,
      Number.isFinite(parts[1]) ? parts[1] : 0,
      Number.isFinite(parts[2]) ? parts[2] : 0,
    ];
  };
  const [a1, a2, a3] = parse(a);
  const [b1, b2, b3] = parse(b);
  if (a1 !== b1) return a1 - b1;
  if (a2 !== b2) return a2 - b2;
  return a3 - b3;
}

function collectUniqueHighlights(entries: WhatsNewEntry[]): string[] {
  const sorted = [...entries].sort((left, right) =>
    compareWhatsNewVersions(right.version, left.version),
  );
  const items: string[] = [];
  const seen = new Set<string>();
  for (const entry of sorted) {
    for (const highlight of entry.highlights.map(item => item.trim()).filter(Boolean)) {
      if (seen.has(highlight)) continue;
      seen.add(highlight);
      items.push(highlight);
      if (items.length >= MAX_WHATS_NEW_HIGHLIGHTS) return items;
    }
  }
  return items;
}

export function getHighlightsSinceFromEntries(
  entries: WhatsNewEntry[],
  seenVersion: string | null | undefined,
  installedVersion: string,
): string[] {
  if (
    seenVersion &&
    normalizeWhatsNewVersion(seenVersion) === normalizeWhatsNewVersion(installedVersion)
  ) {
    return [];
  }
  if (!seenVersion) {
    return getHighlightsFromEntries(entries, installedVersion);
  }
  const inRange = entries.filter(entry => {
    const afterSeen = compareWhatsNewVersions(entry.version, seenVersion) > 0;
    const upToInstalled = compareWhatsNewVersions(entry.version, installedVersion) <= 0;
    return afterSeen && upToInstalled;
  });
  return collectUniqueHighlights(inRange);
}

export function getHighlightsSince(
  seenVersion: string | null | undefined,
  installedVersion: string,
): string[] {
  return getHighlightsSinceFromEntries(WHATS_NEW, seenVersion, installedVersion);
}

export function getAllReleaseHighlightsFromEntries(entries: WhatsNewEntry[]): string[] {
  return collectUniqueHighlights(entries);
}

export function getKnownHighlightsUpToVersionFromEntries(
  entries: WhatsNewEntry[],
  installedVersion: string,
): string[] {
  const upToInstalled = entries.filter(
    entry => compareWhatsNewVersions(entry.version, installedVersion) <= 0,
  );
  return collectUniqueHighlights(upToInstalled);
}

export function getKnownHighlightsUpToVersion(installedVersion: string): string[] {
  return getKnownHighlightsUpToVersionFromEntries(WHATS_NEW, installedVersion);
}

export function filterReleaseHighlightsForUpdateFromEntries(
  remoteHighlights: string[],
  entries: WhatsNewEntry[],
  installedVersion: string,
): string[] {
  const known = new Set(getKnownHighlightsUpToVersionFromEntries(entries, installedVersion));
  const filtered: string[] = [];
  for (const item of remoteHighlights.map(text => text.trim()).filter(Boolean)) {
    if (known.has(item)) continue;
    filtered.push(item);
    if (filtered.length >= MAX_WHATS_NEW_HIGHLIGHTS) break;
  }
  return filtered;
}

export function filterReleaseHighlightsForUpdate(
  remoteHighlights: string[],
  installedVersion: string,
): string[] {
  return filterReleaseHighlightsForUpdateFromEntries(remoteHighlights, WHATS_NEW, installedVersion);
}

export function getHighlightsForVersion(version: string): string[] {
  return getHighlightsFromEntries(WHATS_NEW, version);
}

export function hasWhatsNewForVersion(version: string): boolean {
  return getHighlightsForVersion(version).length > 0;
}

export function shouldShowWhatsNewOnLaunch(
  seenVersion: string | null | undefined,
  installedVersion: string,
  entries: WhatsNewEntry[] = WHATS_NEW,
): boolean {
  if (
    seenVersion &&
    normalizeWhatsNewVersion(seenVersion) === normalizeWhatsNewVersion(installedVersion)
  ) {
    return false;
  }
  return getHighlightsSinceFromEntries(entries, seenVersion, installedVersion).length > 0;
}

export function formatWhatsNewReleaseBodyFrom(highlights: string[]): string {
  const items = highlights.map(item => item.trim()).filter(Boolean).slice(0, MAX_WHATS_NEW_HIGHLIGHTS);
  if (!items.length) {
    return `${APP_NOTES_END_MARKER}\n`;
  }
  const bullets = items.map(item => `- ${item}`).join('\n');
  return `## מה חדש\n${bullets}\n\n${APP_NOTES_END_MARKER}\n`;
}

export function formatWhatsNewReleaseBody(_version?: string): string {
  return formatWhatsNewReleaseBodyFrom(getAllReleaseHighlightsFromEntries(WHATS_NEW));
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
}

export function parseReleaseNotesBody(body: string | null | undefined): string[] {
  if (!body) return [];
  const endIndex = body.indexOf(APP_NOTES_END_MARKER);
  const hasMarker = endIndex >= 0;
  const hasHebrewHeading = /##\s*מה חדש/.test(body);
  if (!hasMarker && !hasHebrewHeading) return [];
  const section = hasMarker ? body.slice(0, endIndex) : body;
  const items: string[] = [];
  for (const rawLine of section.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (/^#{1,6}\s/.test(trimmed)) continue;
    if (/^full changelog/i.test(trimmed)) break;
    const bullet = trimmed.match(/^[-*•]\s+(.+)$/);
    if (!bullet) continue;
    const text = stripInlineMarkdown(bullet[1] ?? '');
    if (text) items.push(text);
    if (items.length >= MAX_WHATS_NEW_HIGHLIGHTS) break;
  }
  return items;
}
