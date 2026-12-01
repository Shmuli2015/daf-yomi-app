import type { ImageSourcePropType } from 'react-native';

export type GuideScreenshotId = 'home' | 'reader' | 'calendar' | 'shas' | 'settings';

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
    aspectRatio: 540 / 1080,
  },
  reader: {
    id: 'reader',
    source: require('../../../assets/guide/reader.jpg'),
    title: 'קורא הטקסט',
    caption: 'טאבים לגמרא, שטיינזלץ וחברותא, סרגל כלים ופירושים מוטמעים',
    aspectRatio: 540 / 1080,
  },
  calendar: {
    id: 'calendar',
    source: require('../../../assets/guide/calendar.jpg'),
    title: 'מסך הלוח העברי',
    caption: 'התקדמות חודשית, מסכתות החודש ומקרא סימונים',
    aspectRatio: 540 / 1080,
  },
  shas: {
    id: 'shas',
    source: require('../../../assets/guide/shas.jpg'),
    title: 'התקדמות בש״ס',
    caption: 'טבעת התקדמות כללית, סינון לפי סטטוס ורשימת סדרי הש״ס',
    aspectRatio: 540 / 1080,
  },
  settings: {
    id: 'settings',
    source: require('../../../assets/guide/settings.jpg'),
    title: 'מסך ההגדרות ומצב לימוד',
    caption: 'בחירת מצב לימוד, תזכורות, חוויית קריאה, גיבוי ולימוד ללא רשת',
    aspectRatio: 540 / 1200,
  },
};
