import { HDate } from '@hebcal/core';
import { format } from 'date-fns';
import { he } from 'date-fns/locale/he';
import { getHebrewDayEventInfo } from './hebrewCalendarEvents';

export interface HomeDateInfo {
  hebrewDateStr: string;
  gregorianDateStr: string;
  eventName?: string;
}

export function getHomeDateInfo(date: Date): HomeDateInfo {
  const hDate = new HDate(date);
  return {
    hebrewDateStr: hDate.renderGematriya(),
    gregorianDateStr: `${format(date, 'EEEE', { locale: he })} · ${format(date, 'dd/MM/yyyy')}`,
    eventName: getHebrewDayEventInfo(hDate).eventName,
  };
}
