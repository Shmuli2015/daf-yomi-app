import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';
import { getDafDayDate, getNextDafDayBoundaryAt } from '../utils/dafDayBoundary';
import { getDateStr } from '../utils/dafYomi';

function resolveDafToday(now = new Date()) {
  const settings = useAppStore.getState().settings;
  return getDafDayDate(now, settings ?? {});
}

export function useDafToday(): Date {
  const dafDayStartMode = useAppStore((s) => s.settings?.daf_day_start_mode);
  const dafDayStartHour = useAppStore((s) => s.settings?.daf_day_start_hour);
  const dafDayStartMinute = useAppStore((s) => s.settings?.daf_day_start_minute);
  const dafDayStartSchedules = useAppStore((s) => s.settings?.daf_day_start_schedules);
  const [today, setToday] = useState(() => resolveDafToday());
  const rolloverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncToday = useCallback(() => {
    const next = resolveDafToday();
    setToday((current) => (getDateStr(current) === getDateStr(next) ? current : next));
  }, []);

  useFocusEffect(
    useCallback(() => {
      syncToday();
    }, [syncToday]),
  );

  useEffect(() => {
    const onChange = (state: AppStateStatus) => {
      if (state === 'active') syncToday();
    };
    const sub = AppState.addEventListener('change', onChange);
    return () => sub.remove();
  }, [syncToday]);

  useEffect(() => {
    const clearTimer = () => {
      if (rolloverTimerRef.current !== null) {
        clearTimeout(rolloverTimerRef.current);
        rolloverTimerRef.current = null;
      }
    };

    const scheduleNext = () => {
      clearTimer();
      const settings = useAppStore.getState().settings ?? {};
      const now = new Date();
      const nextAt = getNextDafDayBoundaryAt(now, settings);
      const delayMs = Math.max(nextAt.getTime() - now.getTime(), 0) + 50;
      const cappedDelay = Math.min(delayMs, 2147483647);

      rolloverTimerRef.current = setTimeout(() => {
        syncToday();
        scheduleNext();
      }, cappedDelay);
    };

    syncToday();
    scheduleNext();
    return clearTimer;
  }, [dafDayStartMode, dafDayStartHour, dafDayStartMinute, dafDayStartSchedules, syncToday]);

  return today;
}
