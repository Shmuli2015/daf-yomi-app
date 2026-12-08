import { HDate, getHolidaysOnDate, flags, Sedra, Locale } from '@hebcal/core';

export interface HebrewDayEventInfo {
  isShabbat: boolean;
  isRoshChodesh: boolean;
  isHoliday: boolean;
  eventName?: string;
  badgeLabel?: string;
}

const NIKUD_REGEX = /[\u0591-\u05C7]/g;

const CHANUKAH_DAY_LABELS = [
  'א׳ דחנוכה',
  'ב׳ דחנוכה',
  'ג׳ דחנוכה',
  'ד׳ דחנוכה',
  'ה׳ דחנוכה',
  'ו׳ דחנוכה',
  'ז׳ דחנוכה',
] as const;

function getChanukahEventName(hdate: HDate): string | undefined {
  const month = hdate.getMonth();
  if (month !== 9 && month !== 10) return undefined;
  const chanukahStartAbs = new HDate(25, 9, hdate.getFullYear()).abs();
  const dayOffset = hdate.abs() - chanukahStartAbs;
  if (dayOffset === -1) return 'ערב חנוכה';
  if (dayOffset >= 0 && dayOffset < CHANUKAH_DAY_LABELS.length) {
    return CHANUKAH_DAY_LABELS[dayOffset];
  }
  if (dayOffset === 7) return 'זאת חנוכה';
  return undefined;
}

function formatParshaName(raw: string): string {
  return raw
    .replace(/\u05BE/g, ' ')
    .replace(NIKUD_REGEX, '')
    .replace(/מצרע/g, 'מצורע')
    .replace(/חקת/g, 'חוקת')
    .replace(/נצבים/g, 'ניצבים')
    .replace(/בהעלתך/g, 'בהעלותך')
    .replace(/בחקתי/g, 'בחוקותי')
    .replace(/קדשים/g, 'קדושים')
    .replace(/פינחס/g, 'פנחס')
    .trim();
}

function normalizeEventName(raw: string): string {
  return raw
    .replace(NIKUD_REGEX, '')
    .replace(/\s+\d{4}$/, '')
    .replace(/סכות/g, 'סוכות')
    .replace(/יום כפור/g, 'יום כיפור')
    .replace(/שבת החדש/g, 'שבת החודש')
    .trim();
}

const hebrewDayEventCache = new Map<string, HebrewDayEventInfo>();
const HEBREW_DAY_EVENT_CACHE_MAX = 120;
const sedraCache = new Map<number, Sedra>();

function getSedraForYear(year: number): Sedra {
  let sedra = sedraCache.get(year);
  if (!sedra) {
    sedra = new Sedra(year, true);
    sedraCache.set(year, sedra);
  }
  return sedra;
}

export function getHebrewDayEventInfo(hdate: HDate): HebrewDayEventInfo {
  const cacheKey = `${hdate.getFullYear()}-${hdate.getMonth()}-${hdate.getDate()}`;
  const cached = hebrewDayEventCache.get(cacheKey);
  if (cached) return cached;

  const isShabbat = hdate.getDay() === 6;
  const isRoshChodesh = hdate.getDate() === 1 || hdate.getDate() === 30;

  const rawEvents = getHolidaysOnDate(hdate, true) || [];
  const traditionalEvents = rawEvents.filter(
    (evt) =>
      !(evt.getFlags() & flags.MODERN_HOLIDAY) &&
      !(evt.getFlags() & flags.YOM_KIPPUR_KATAN)
  );

  const uniqueEventNames = Array.from(
    new Set(
      traditionalEvents
        .map((evt) => normalizeEventName(evt.render('he')))
        .filter(Boolean)
    )
  );

  const chanukahEvent = getChanukahEventName(hdate);

  const filteredHolidayEvents = uniqueEventNames.filter(
    (name) =>
      !name.includes('ראש חודש') &&
      !name.includes('הבדלה') &&
      !name.includes('הדלקת נרות') &&
      !name.includes('כיפור קטן') &&
      !name.includes('כפור קטן') &&
      !name.includes('חג הבנות') &&
      !name.includes('סליחות') &&
      !name.includes('מעשר בהמה') &&
      !name.includes('חנוכה')
  );

  const holidayEvents = chanukahEvent
    ? [chanukahEvent, ...filteredHolidayEvents]
    : filteredHolidayEvents;

  const roshChodeshEvent = uniqueEventNames.find((name) => name.includes('ראש חודש'));
  const isHoliday = holidayEvents.length > 0;

  let parshaName: string | undefined;
  if (isShabbat) {
    const sedra = getSedraForYear(hdate.getFullYear());
    const lookup = sedra.lookup(hdate);
    if (lookup?.parsha && !lookup.chag) {
      parshaName = lookup.parsha
        .map((p) => formatParshaName(Locale.gettext(p, 'he')))
        .join(' - ');
    }
  }

  let eventName: string | undefined;
  if (hdate.getMonth() === 7 && hdate.getDate() === 22) {
    eventName = 'שמחת תורה';
  } else if (isHoliday) {
    if (isShabbat && parshaName) {
      eventName = `${holidayEvents[0]} (פרשת ${parshaName})`;
    } else {
      eventName = holidayEvents[0];
    }
  } else if (isShabbat && parshaName) {
    eventName = `שבת פרשת ${parshaName}`;
  } else if (isRoshChodesh) {
    eventName = roshChodeshEvent || 'ראש חודש';
  } else if (isShabbat) {
    eventName = 'שבת קודש';
  }

  let badgeLabel: string | undefined;
  if (isHoliday) {
    badgeLabel = 'מועד';
  } else if (isRoshChodesh) {
    badgeLabel = 'ר״ח';
  } else if (isShabbat) {
    badgeLabel = 'שבת';
  }

  const result: HebrewDayEventInfo = {
    isShabbat,
    isRoshChodesh,
    isHoliday,
    eventName,
    badgeLabel,
  };

  hebrewDayEventCache.set(cacheKey, result);
  if (hebrewDayEventCache.size > HEBREW_DAY_EVENT_CACHE_MAX) {
    const oldest = hebrewDayEventCache.keys().next().value;
    if (oldest !== undefined) hebrewDayEventCache.delete(oldest);
  }

  return result;
}
