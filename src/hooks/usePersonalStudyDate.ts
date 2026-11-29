import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { getDafDayDate } from '../utils/dafDayBoundary';
import { getDateStr } from '../utils/dafYomi';

const DATE_CHECK_INTERVAL_MS = 30000;

export function usePersonalStudyDate(): Date {
  const settings = useAppStore((state) => state.settings);
  const [studyDate, setStudyDate] = useState(() => getDafDayDate(new Date(), settings ?? {}));

  useEffect(() => {
    const syncDate = () => {
      const next = getDafDayDate(new Date(), settings ?? {});
      setStudyDate((current) => (getDateStr(current) === getDateStr(next) ? current : next));
    };

    syncDate();
    const interval = setInterval(syncDate, DATE_CHECK_INTERVAL_MS);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncDate();
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [settings]);

  return studyDate;
}
