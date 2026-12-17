import React, { useMemo, useRef } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { useScrollToTop } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HebrewCalendar from '../components/HebrewCalendar';
import CalendarHeader from '../components/Calendar/CalendarHeader';
import ScreenTopGradient from '../components/ScreenTopGradient';
import { useTheme } from '../theme';
import { createCalendarScreenStyles } from './CalendarScreen.styles';

export default function CalendarScreen() {
  const scrollRef = useRef<ScrollViewInstance>(null);
  useScrollToTop(scrollRef as never);
  const theme = useTheme();
  const styles = useMemo(() => createCalendarScreenStyles(theme), [theme]);

  return (
    <View style={styles.outer}>
      <ScreenTopGradient />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <CalendarHeader />
          <HebrewCalendar />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
