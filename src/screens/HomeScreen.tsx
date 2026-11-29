import React from 'react';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useAppStore } from '../store/useAppStore';
import { getStudyFocusMode } from '../utils/studyFocusMode';
import DafYomiHomeScreen from './DafYomiHomeScreen';
import PersonalOnlyHomeScreen from './PersonalOnlyHomeScreen';
import type { MainTabParamList } from '../navigation/types';

type HomeScreenProps = {
  navigation: BottomTabNavigationProp<MainTabParamList, 'Home'>;
};

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const mode = useAppStore((state) => getStudyFocusMode(state.settings));

  if (mode === 'personalOnly') {
    return <PersonalOnlyHomeScreen navigation={navigation} />;
  }
  return <DafYomiHomeScreen navigation={navigation} />;
}
