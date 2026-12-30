import type { ImageSourcePropType } from 'react-native';

export type GuideScreenshotId =
  | 'home'
  | 'reader'
  | 'calendar'
  | 'shas'
  | 'settings'
  | 'share'
  | 'siyum_nusach';

export interface GuideScreenshotMeta {
  id: GuideScreenshotId;
  source: ImageSourcePropType;
  title: string;
  caption: string;
  aspectRatio: number;
}

export const GUIDE_SCREENSHOTS: Record<GuideScreenshotId, GuideScreenshotMeta> = {
  home: {
    id: 'home',
    source: require('../../../assets/guide/home.jpg'),
    title: 'מסך הבית',
    caption: 'כרטיס הדף היומי, קפיצה לדף, כל הדפים וסימון לימוד מהיר',
    aspectRatio: 540 / 1200,
  },
  reader: {
    id: 'reader',
    source: require('../../../assets/guide/reader.jpg'),
    title: 'קורא הטקסט',
    caption: 'טאבים לגמרא, שטיינזלץ וחברותא, סרגל כלים ופירושים מוטמעים',
    aspectRatio: 540 / 1200,
  },
  calendar: {
    id: 'calendar',
    source: require('../../../assets/guide/calendar.jpg'),
    title: 'מסך הלוח העברי',
    caption: 'התקדמות חודשית, מסכתות החודש ומקרא סימונים',
    aspectRatio: 540 / 1200,
  },
  shas: {
    id: 'shas',
    source: require('../../../assets/guide/shas.jpg'),
    title: 'התקדמות בש״ס',
    caption: 'רשת דפי המסכת עם סימון דף מלא, עמוד א׳, עמוד ב׳ ודפים שטרם נלמדו',
    aspectRatio: 540 / 1200,
  },
  settings: {
    id: 'settings',
    source: require('../../../assets/guide/settings.jpg'),
    title: 'מסך ההגדרות ומצב לימוד',
    caption: 'בחירת מצב לימוד, תזכורות, חוויית קריאה, גיבוי ולימוד ללא רשת',
    aspectRatio: 540 / 1200,
  },
  share: {
    id: 'share',
    source: require('../../../assets/guide/share.jpg'),
    title: 'אפשרויות שיתוף תמונה',
    caption: 'בחירת עיצוב, פורמט ריבוע או סטורי ומתגים לצירוף טקסט וקישור לחנות',
    aspectRatio: 540 / 1200,
  },
  siyum_nusach: {
    id: 'siyum_nusach',
    source: require('../../../assets/guide/siyum_nusach.jpg'),
    title: 'נוסח סיום מסכת',
    caption: 'הדרן, תפילות הסיום וקדיש מנוקדים עם בחירת מסכת ונוסח קדיש',
    aspectRatio: 540 / 1200,
  },
};
