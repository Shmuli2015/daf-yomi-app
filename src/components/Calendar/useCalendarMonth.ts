import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { PanResponder } from 'react-native';
import { scheduleOnRN } from 'react-native-worklets';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { HDate, Locale } from '@hebcal/core';
import { useAppStore } from '../../store/useAppStore';
import { useDafToday } from '../../hooks/useDafToday';
import { getPartialAmud, getStudyStatus, type AmudSide } from '../../utils/dafStatus';
import { getDafByDate, getDateStr } from '../../utils/dafYomi';
import { getHebrewDayEventInfo } from '../../utils/hebrewCalendarEvents';
import { getMonthTractates, formatMonthTractatesSummary, formatMonthTractatesShort } from '../../utils/monthTractates';
import type { PersonalDailyGoalRecord, PersonalTrackRecord } from '../../db/types';
import type { PersonalPaceConfig } from '../../utils/personalPaceConfig';
import {
  buildPersonalTrackRecordMap,
  projectPersonalSchedule,
  resolvePersonalCalendarDayState,
  type PersonalScheduleEntry,
} from '../../utils/personalSchedule';
import { differenceInCalendarDays } from 'date-fns';

export interface DayData {
  hdate: HDate;
  isCurrentMonth: boolean;
  learned: boolean;
  partial: boolean;
  partialAmud: AmudSide | null;
  isToday: boolean;
  dateKey: string;
  dafLabel?: string;
  hasSpecialEvent?: boolean;
  gematriya: string;
  gregDay: number;
}

export function isSameDay(d1: HDate, d2: HDate | null): boolean {
  if (!d2) return false;
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
}

interface UseCalendarMonthProps {
  recordByDate: Map<string, any>;
  showCalendarDaf: boolean;
  isPersonalOnly?: boolean;
  personalMasechetEn?: string | null;
  personalMasechetHe?: string | null;
  personalConfig?: PersonalPaceConfig;
  personalTrackRecords?: PersonalTrackRecord[];
  personalDailyGoals?: PersonalDailyGoalRecord[];
}

const SLIDE_PX = 36;

export function useCalendarMonth({
  recordByDate,
  showCalendarDaf,
  isPersonalOnly = false,
  personalMasechetEn = null,
  personalMasechetHe = null,
  personalConfig,
  personalTrackRecords = [],
  personalDailyGoals = [],
}: UseCalendarMonthProps) {
  const dafToday = useDafToday();
  const todayHd = useMemo(() => new HDate(dafToday), [dafToday]);
  const [currentHDate, setCurrentHDate] = useState(() => todayHd);
  const previousTodayRef = useRef(todayHd);
  const dafDayStartMode = useAppStore((s) => s.settings?.daf_day_start_mode);
  const dafDayStartHour = useAppStore((s) => s.settings?.daf_day_start_hour);
  const dafDayStartMinute = useAppStore((s) => s.settings?.daf_day_start_minute);
  const dafDayStartSchedules = useAppStore((s) => s.settings?.daf_day_start_schedules);

  useEffect(() => {
    const previousToday = previousTodayRef.current;
    previousTodayRef.current = todayHd;
    if (
      previousToday.getMonth() === todayHd.getMonth() &&
      previousToday.getFullYear() === todayHd.getFullYear()
    ) {
      return;
    }
    if (
      currentHDate.getMonth() === previousToday.getMonth() &&
      currentHDate.getFullYear() === previousToday.getFullYear()
    ) {
      setCurrentHDate(new HDate(1, todayHd.getMonth(), todayHd.getFullYear()));
    }
  }, [currentHDate, todayHd]);

  const gridTranslateX = useSharedValue(0);
  const gridOpacity = useSharedValue(1);

  const gridAnimatedStyle = useAnimatedStyle(() => ({
    flex: 1,
    justifyContent: 'space-between',
    opacity: gridOpacity.value,
    transform: [{ translateX: gridTranslateX.value }],
  }));

  const animateGridChange = useCallback(
    (direction: 'next' | 'prev', changeFn: () => void) => {
      const outDir = direction === 'next' ? SLIDE_PX : -SLIDE_PX;
      const enterFrom = direction === 'next' ? -SLIDE_PX : SLIDE_PX;

      const applyAndEnter = () => {
        changeFn();
        gridTranslateX.value = enterFrom * 0.3;
        gridOpacity.value = withTiming(1, { duration: 120 });
        gridTranslateX.value = withTiming(0, {
          duration: 120,
          easing: Easing.out(Easing.ease),
        });
      };

      gridOpacity.value = 1;
      gridTranslateX.value = 0;

      gridOpacity.value = withTiming(0.4, { duration: 85 });
      gridTranslateX.value = withTiming(
        outDir * 0.3,
        { duration: 85, easing: Easing.out(Easing.ease) },
        (finished) => {
          if (finished) {
            scheduleOnRN(applyAndEnter);
          }
        },
      );
    },
    [gridOpacity, gridTranslateX],
  );

  const goNextMonth = useCallback(() => {
    animateGridChange('next', () => {
      const daysInMonth = HDate.daysInMonth(currentHDate.getMonth(), currentHDate.getFullYear());
      const next = new HDate(daysInMonth, currentHDate.getMonth(), currentHDate.getFullYear()).next();
      setCurrentHDate(new HDate(1, next.getMonth(), next.getFullYear()));
    });
  }, [animateGridChange, currentHDate]);

  const goPrevMonth = useCallback(() => {
    animateGridChange('prev', () => {
      const prev = new HDate(1, currentHDate.getMonth(), currentHDate.getFullYear()).prev();
      setCurrentHDate(new HDate(1, prev.getMonth(), prev.getFullYear()));
    });
  }, [animateGridChange, currentHDate]);

  const goToToday = useCallback(() => {
    if (currentHDate.getMonth() === todayHd.getMonth() && currentHDate.getFullYear() === todayHd.getFullYear()) {
      return;
    }

    const direction = todayHd.greg().getTime() > currentHDate.greg().getTime() ? 'next' : 'prev';

    animateGridChange(direction, () => {
      setCurrentHDate(todayHd);
    });
  }, [animateGridChange, currentHDate, todayHd]);

  const swipeHandlers = useRef({ goNextMonth, goPrevMonth });
  swipeHandlers.current = { goNextMonth, goPrevMonth };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 20 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 50) {
          swipeHandlers.current.goNextMonth();
        } else if (gestureState.dx < -50) {
          swipeHandlers.current.goPrevMonth();
        }
      },
    })
  ).current;

  const monthScaffold = useMemo(() => {
    void dafDayStartMode;
    void dafDayStartHour;
    void dafDayStartMinute;
    void dafDayStartSchedules;
    const year = currentHDate.getFullYear();
    const month = currentHDate.getMonth();
    const firstDayOfMonth = new HDate(1, month, year);
    const dayOfWeek = firstDayOfMonth.getDay();
    const days: Omit<DayData, 'learned' | 'partial' | 'partialAmud' | 'dafLabel'>[] = [];

    const prevMonth = firstDayOfMonth.prev();
    for (let i = dayOfWeek - 1; i >= 0; i--) {
      const d = new HDate(prevMonth.getDate() - i, prevMonth.getMonth(), prevMonth.getFullYear());
      const greg = d.greg();
      const evt = getHebrewDayEventInfo(d);
      days.push({
        hdate: d,
        isCurrentMonth: false,
        isToday: isSameDay(d, todayHd),
        dateKey: getDateStr(greg),
        hasSpecialEvent: evt.isShabbat || evt.isRoshChodesh || evt.isHoliday,
        gematriya: d.renderGematriya().split(' ')[0],
        gregDay: greg.getDate(),
      });
    }

    let d = firstDayOfMonth;
    while (d.getMonth() === month) {
      const greg = d.greg();
      const evt = getHebrewDayEventInfo(d);
      days.push({
        hdate: d,
        isCurrentMonth: true,
        isToday: isSameDay(d, todayHd),
        dateKey: getDateStr(greg),
        hasSpecialEvent: evt.isShabbat || evt.isRoshChodesh || evt.isHoliday,
        gematriya: d.renderGematriya().split(' ')[0],
        gregDay: greg.getDate(),
      });
      d = d.next();
    }

    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const greg = d.greg();
      const evt = getHebrewDayEventInfo(d);
      days.push({
        hdate: d,
        isCurrentMonth: false,
        isToday: isSameDay(d, todayHd),
        dateKey: getDateStr(greg),
        hasSpecialEvent: evt.isShabbat || evt.isRoshChodesh || evt.isHoliday,
        gematriya: d.renderGematriya().split(' ')[0],
        gregDay: greg.getDate(),
      });
      d = d.next();
    }
    return days;
  }, [currentHDate, todayHd, dafDayStartMode, dafDayStartHour, dafDayStartMinute, dafDayStartSchedules]);

  const personalSchedule = useMemo(() => {
    void dafDayStartMode;
    void dafDayStartHour;
    void dafDayStartMinute;
    void dafDayStartSchedules;
    if (!isPersonalOnly || !personalMasechetEn || !personalConfig || monthScaffold.length === 0) {
      return new Map<string, PersonalScheduleEntry>();
    }
    const today = todayHd.greg();
    const todayStr = getDateStr(today);
    const firstGreg = monthScaffold[0].hdate.greg();
    const lastGreg = monthScaffold[monthScaffold.length - 1].hdate.greg();
    const fromDate = firstGreg < today ? firstGreg : today;
    const endDate = lastGreg > today ? lastGreg : today;
    const dayCount = Math.max(1, differenceInCalendarDays(endDate, fromDate) + 1);
    return projectPersonalSchedule({
      masechet: personalMasechetEn,
      config: personalConfig,
      records: personalTrackRecords,
      goals: personalDailyGoals,
      fromDate,
      dayCount,
      todayStr,
    });
  }, [
    isPersonalOnly,
    personalMasechetEn,
    personalConfig,
    personalTrackRecords,
    personalDailyGoals,
    monthScaffold,
    todayHd,
    dafDayStartMode,
    dafDayStartHour,
    dafDayStartMinute,
    dafDayStartSchedules,
  ]);

  const personalRecordMap = useMemo(
    () => (isPersonalOnly ? buildPersonalTrackRecordMap(personalTrackRecords) : new Map()),
    [isPersonalOnly, personalTrackRecords],
  );

  const previousCalendarDataRef = useRef<DayData[]>([]);

  const calendarData = useMemo(() => {
    const previous = previousCalendarDataRef.current;
    const next = monthScaffold.map((day, index) => {
      let learned = false;
      let partial = false;
      let partialAmud: AmudSide | null = null;
      let dafLabel: string | undefined;

      if (isPersonalOnly) {
        const state = resolvePersonalCalendarDayState(
          personalSchedule.get(day.dateKey),
          personalRecordMap,
        );
        learned = state.learned;
        partial = state.partial;
        partialAmud = state.partialAmud;
        dafLabel = showCalendarDaf ? state.dafLabel : undefined;
      } else {
        const record = recordByDate.get(day.dateKey);
        const studyStatus = getStudyStatus(record);
        learned = studyStatus === 'learned';
        partial = studyStatus === 'partial';
        partialAmud = getPartialAmud(record);
        dafLabel = showCalendarDaf
          ? getDafByDate(day.hdate.greg()).dafNumOnly || undefined
          : undefined;
      }

      const prevDay = previous[index];
      if (
        prevDay &&
        prevDay.dateKey === day.dateKey &&
        prevDay.hdate === day.hdate &&
        prevDay.isCurrentMonth === day.isCurrentMonth &&
        prevDay.isToday === day.isToday &&
        prevDay.dafLabel === dafLabel &&
        prevDay.hasSpecialEvent === day.hasSpecialEvent &&
        prevDay.gematriya === day.gematriya &&
        prevDay.gregDay === day.gregDay &&
        prevDay.learned === learned &&
        prevDay.partial === partial &&
        prevDay.partialAmud === partialAmud
      ) {
        return prevDay;
      }
      return {
        ...day,
        learned,
        partial,
        partialAmud,
        dafLabel,
      };
    });
    previousCalendarDataRef.current = next;
    return next;
  }, [
    monthScaffold,
    recordByDate,
    isPersonalOnly,
    personalSchedule,
    personalRecordMap,
    showCalendarDaf,
  ]);

  const monthName = useMemo(() => {
    return Locale.gettext(HDate.getMonthName(currentHDate.getMonth(), currentHDate.getFullYear()), 'he').replace(/[\u0591-\u05C7]/g, '');
  }, [currentHDate]);

  const yearName = useMemo(() => {
    return currentHDate.renderGematriya().split(' ').pop();
  }, [currentHDate]);

  const isViewingTodayMonth = useMemo(() => {
    void dafDayStartMode;
    void dafDayStartHour;
    void dafDayStartMinute;
    void dafDayStartSchedules;
    return (
      currentHDate.getMonth() === todayHd.getMonth() && currentHDate.getFullYear() === todayHd.getFullYear()
    );
  }, [currentHDate, todayHd, dafDayStartMode, dafDayStartHour, dafDayStartMinute, dafDayStartSchedules]);

  const monthlyStats = useMemo(() => {
    const currentMonthDays = calendarData.filter((d) => d.isCurrentMonth);
    if (isPersonalOnly) {
      const studyDays = currentMonthDays.filter((d) => {
        const entry = personalSchedule.get(d.dateKey);
        return entry?.kind === 'learn' || entry?.kind === 'done';
      });
      return {
        totalCount: studyDays.length,
        learnedCount: studyDays.filter((d) => d.learned).length,
      };
    }
    const totalCount = currentMonthDays.length;
    const learnedCount = currentMonthDays.filter((d) => d.learned).length;
    return { totalCount, learnedCount };
  }, [calendarData, isPersonalOnly, personalSchedule]);

  const monthTractateSpans = useMemo(() => {
    return getMonthTractates(currentHDate.getMonth(), currentHDate.getFullYear());
  }, [currentHDate]);

  const monthTractateSummary = useMemo(() => {
    if (isPersonalOnly) {
      return personalMasechetHe ? `מסכת ${personalMasechetHe}` : 'לא נבחרה מסכת';
    }
    return formatMonthTractatesSummary(monthTractateSpans);
  }, [isPersonalOnly, personalMasechetHe, monthTractateSpans]);

  const monthTractateShort = useMemo(() => {
    if (isPersonalOnly) {
      return personalMasechetHe ?? 'לימוד אישי';
    }
    return formatMonthTractatesShort(monthTractateSpans);
  }, [isPersonalOnly, personalMasechetHe, monthTractateSpans]);

  return {
    currentHDate,
    setCurrentHDate,
    calendarData,
    personalSchedule,
    monthlyStats,
    monthName,
    yearName,
    isViewingTodayMonth,
    monthTractateSummary,
    monthTractateShort,
    gridAnimatedStyle,
    panResponder,
    goNextMonth,
    goPrevMonth,
    goToToday,
    animateGridChange,
  };
}
