import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';
import { isPersonalOnlyMode } from '../utils/studyFocusMode';
import {
  DafYomiQuote,
  getDailyQuote,
  getLocalDayNumber,
  getQuotePool,
  pickAnotherQuote,
} from '../utils/quotes';

export function useDailyQuote() {
  const settings = useAppStore((state) => state.settings);
  const personalOnly = isPersonalOnlyMode(settings);
  const pool = useMemo(() => getQuotePool(personalOnly), [personalOnly]);
  const poolRef = useRef(pool);
  poolRef.current = pool;

  const [quote, setQuote] = useState<DafYomiQuote>(() => getDailyQuote(new Date(), pool));
  const dayNumberRef = useRef(getLocalDayNumber(new Date()));

  useEffect(() => {
    setQuote((current) =>
      pool.some((candidate) => candidate.id === current.id) ? current : getDailyQuote(new Date(), pool),
    );
  }, [pool]);

  const syncWithToday = useCallback(() => {
    const today = getLocalDayNumber(new Date());
    if (today === dayNumberRef.current) return;
    dayNumberRef.current = today;
    setQuote(getDailyQuote(new Date(), poolRef.current));
  }, []);

  useFocusEffect(syncWithToday);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncWithToday();
      }
    });
    return () => subscription.remove();
  }, [syncWithToday]);

  const shuffleQuote = useCallback(() => {
    setQuote((current) => pickAnotherQuote(current.id, poolRef.current));
  }, []);

  return { quote, shuffleQuote };
}
