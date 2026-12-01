import React from 'react';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import StandardTabBar from './StandardTabBar';
import { useOpenDafFromNotification } from '../hooks/useOpenDafFromNotification';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function renderTabBar(props: BottomTabBarProps) {
  return <StandardTabBar {...props} />;
}

export default function AppNavigator() {
  useOpenDafFromNotification();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={renderTabBar}
      screenOptions={{ headerShown: false, freezeOnBlur: true }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen
        name="Calendar"
        getComponent={() => require('../screens/CalendarScreen').default}
      />
      <Tab.Screen
        name="History"
        getComponent={() => require('../screens/HistoryScreen').default}
      />
      <Tab.Screen
        name="Settings"
        getComponent={() => require('../screens/SettingsScreen').default}
      />
    </Tab.Navigator>
  );
}
