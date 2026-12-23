import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useAppStore } from '../store/useAppStore';
import { getDafDayYesterday } from '../utils/dafDayBoundary';
import { SHAS_MASECHTOT } from '../data/shas';
import {
  getPersonalPartialAmud,
  resolveContinueAmud,
} from '../utils/personalAmudProgress';
import { triggerSelection } from '../utils/haptics';
import type { RootStackParamList, MainTabParamList } from '../navigation/types';

type UseHomeScreenActionsParams = {
  navigation: BottomTabNavigationProp<MainTabParamList, 'Home'>;
  todayMasechetEn: string;
  todayMasechet: string;
  todayDafNumValue: number;
  todayAmud: 'a' | 'b';
  partialAmud: 'a' | 'b' | null;
  activePersonalMasechet: string | null;
  pinnedPersonalMasechtot: string[];
  detailMasechetEn: string | null;
  todayStr: string;
  setActivePersonalMasechet: (mEn: string | null) => void;
  pinPersonalMasechet: (mEn: string) => void;
  unpinPersonalMasechet: (mEn: string) => void;
  setDetailMasechetEn: (mEn: string | null) => void;
  openPersonalDetail: (mEn: string | null) => void;
  dismissNudgeForDay: (dayStr: string) => void;
  setShowConfetti: (show: boolean) => void;
};

export function useHomeScreenActions({
  navigation,
  todayMasechetEn,
  todayMasechet,
  todayDafNumValue,
  todayAmud,
  partialAmud,
  activePersonalMasechet,
  pinnedPersonalMasechtot,
  detailMasechetEn,
  todayStr,
  setActivePersonalMasechet,
  pinPersonalMasechet,
  unpinPersonalMasechet,
  setDetailMasechetEn,
  openPersonalDetail,
  dismissNudgeForDay,
  setShowConfetti,
}: UseHomeScreenActionsParams) {
  const rootNavigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handleOpenTzuratHadaf = useCallback(() => {
    const amud = resolveContinueAmud(
      todayMasechetEn,
      todayDafNumValue,
      partialAmud,
      todayAmud,
    );
    rootNavigation.navigate('TzuratHadaf', {
      masechetEn: todayMasechetEn,
      masechetHe: todayMasechet,
      dafNum: todayDafNumValue,
      amud,
    });
  }, [rootNavigation, todayMasechetEn, todayMasechet, todayDafNumValue, todayAmud, partialAmud]);

  const handleOpenPersonalTzuratHadaf = useCallback(
    (masechetEn: string, dafNum: number) => {
      const match = SHAS_MASECHTOT.find((m) => m.en === masechetEn);
      const personalPartialAmud = getPersonalPartialAmud(
        useAppStore.getState().personalTrackRecords,
        masechetEn,
        dafNum,
      );
      rootNavigation.navigate('TzuratHadaf', {
        masechetEn,
        masechetHe: match ? match.he : masechetEn,
        dafNum,
        amud: resolveContinueAmud(masechetEn, dafNum, personalPartialAmud, 'a'),
      });
    },
    [rootNavigation],
  );

  const handleOpenMasechet = useCallback(() => {
    navigation.navigate('History', {
      openMasechetEn: todayMasechetEn,
      returnToHomeOnClose: true,
    });
  }, [navigation, todayMasechetEn]);

  const handleOpenYesterday = useCallback(() => {
    const settings = useAppStore.getState().settings ?? {};
    useAppStore.getState().setCurrentDate(getDafDayYesterday(new Date(), settings));
  }, []);

  const handlePressShas = useCallback(() => {
    navigation.navigate('History');
  }, [navigation]);

  const handleSelectDay = useCallback((date: Date) => {
    void triggerSelection();
    useAppStore.getState().setCurrentDate(date);
  }, []);

  const handleDismissNudge = useCallback(() => {
    dismissNudgeForDay(todayStr);
  }, [dismissNudgeForDay, todayStr]);

  const handleSelectPersonalMasechet = useCallback(
    (mEn: string | null) => {
      setActivePersonalMasechet(mEn);
      setDetailMasechetEn(mEn);
    },
    [setActivePersonalMasechet, setDetailMasechetEn],
  );

  const handleOpenPersonalMasechetDetail = useCallback(
    (mEn: string) => {
      openPersonalDetail(mEn);
    },
    [openPersonalDetail],
  );

  const handleToggleHomeActive = useCallback(() => {
    const current = detailMasechetEn || activePersonalMasechet;
    if (!current) return;
    if (pinnedPersonalMasechtot.includes(current)) {
      unpinPersonalMasechet(current);
    } else {
      pinPersonalMasechet(current);
    }
  }, [
    activePersonalMasechet,
    detailMasechetEn,
    pinPersonalMasechet,
    pinnedPersonalMasechtot,
    unpinPersonalMasechet,
  ]);

  const handleQuickJumpNavigate = useCallback(
    (params: {
      masechetEn: string;
      masechetHe: string;
      dafNum: number;
      amud: 'a' | 'b';
    }) => {
      rootNavigation.navigate('TzuratHadaf', {
        masechetEn: params.masechetEn,
        masechetHe: params.masechetHe,
        dafNum: params.dafNum,
        amud: params.amud,
      });
    },
    [rootNavigation],
  );

  const handleConfettiEnd = useCallback(() => {
    setShowConfetti(false);
  }, [setShowConfetti]);

  return {
    handleOpenTzuratHadaf,
    handleOpenPersonalTzuratHadaf,
    handleOpenMasechet,
    handleOpenYesterday,
    handlePressShas,
    handleSelectDay,
    handleDismissNudge,
    handleSelectPersonalMasechet,
    handleOpenPersonalMasechetDetail,
    handleToggleHomeActive,
    handleQuickJumpNavigate,
    handleConfettiEnd,
  };
}
