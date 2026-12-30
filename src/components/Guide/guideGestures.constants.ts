import type { Ionicons } from '@expo/vector-icons';

export interface GuideGesture {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  badge: string;
  description: string;
}

export const GUIDE_GESTURES: GuideGesture[] = [
  {
    id: 'half-daf-press',
    icon: 'hand-left-outline',
    title: 'לחיצה ארוכה על סימון',
    badge: 'חצי דף ועצירה',
    description:
      'פותחת תפריט לבחירת עמוד א׳, עמוד ב׳ או נקודת עצירה (בבית, בקורא, בלוח השנה וברשת הדפים).',
  },
  {
    id: 'reader-commentary-tap',
    icon: 'book-outline',
    title: 'הקשה על קטע גמרא',
    badge: 'רש״י ותוספות',
    description: 'פותחת או סוגרת הרחבה מוטמעת של פירושי רש״י ותוספות ישירות תחת הקטע הנבחר.',
  },
  {
    id: 'reader-segment-long-press',
    icon: 'share-social-outline',
    title: 'לחיצה ארוכה על קטע בקורא',
    badge: 'פעולות על קטע',
    description:
      'פותחת תפריט להעתקת הקטע עם מראה מקום, שיתוף הקטע או שמירתו כנקודת עצירה ("עצרתי כאן").',
  },
  {
    id: 'horizontal-swipe',
    icon: 'swap-horizontal-outline',
    title: 'החלקה ימינה או שמאלה',
    badge: 'דפדוף מהיר',
    description:
      'מעבר מהיר בין ימי הלימוד בכרטיס הבית, ובין עמודים ודפים רציפים בקורא הטקסט ובלוח השנה. בתחתית הקורא מופיעים גם עמוד קודם ועמוד הבא, ואייקוני דילוג לדף.',
  },
  {
    id: 'masechet-tap',
    icon: 'grid-outline',
    title: 'הקשה על כרטיס מסכת',
    badge: 'רשת הדפים',
    description: 'פותחת את רשת כל דפי המסכת לצפייה בהתקדמות, סימון מהיר ומעבר לכל דף.',
  },
  {
    id: 'reader-title-tap',
    icon: 'bookmarks-outline',
    title: 'הקשה על כותרת הדף בקורא',
    badge: 'קפיצה מהירה',
    description: 'פותחת חלונית קפיצה מהירה למעבר ישיר לכל מסכת ודף בש״ס בלי לצאת מהקורא.',
  },
  {
    id: 'masechet-long-press',
    icon: 'checkmark-done-outline',
    title: 'לחיצה ארוכה על מסכת',
    badge: 'סמן הכל',
    description:
      'פותחת תפריט לסימון או ביטול של כל דפי המסכת בבת אחת, בדף יומי או במסלול אישי.',
  },
];
