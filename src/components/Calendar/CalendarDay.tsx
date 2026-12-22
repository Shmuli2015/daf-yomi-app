import React, { useMemo, useCallback } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { HDate } from '@hebcal/core';
import { useTheme } from '../../theme';
import { createCalendarDayStyles } from './CalendarDay.styles';
import type { AmudSide } from '../../utils/dafStatus';

interface CalendarDayProps {
  hdate: HDate;
  isCurrentMonth: boolean;
  learned: boolean;
  partial?: boolean;
  partialAmud?: AmudSide | null;
  isToday: boolean;
  isSelected: boolean;
  dafLabel?: string;
  hasSpecialEvent?: boolean;
  showSecularDate?: boolean;
  gematriya?: string;
  gregDay?: number;
  styles?: ReturnType<typeof createCalendarDayStyles>;
  onPress: (hdate: HDate) => void;
}

const CalendarDay = React.memo(
  function CalendarDay({
    hdate,
    isCurrentMonth,
    learned,
    partial = false,
    partialAmud = null,
    isToday,
    isSelected,
    dafLabel,
    hasSpecialEvent,
    showSecularDate = false,
    gematriya: propGematriya,
    gregDay: propGregDay,
    styles: propStyles,
    onPress,
  }: CalendarDayProps) {
    const theme = useTheme();
    const fallbackStyles = useMemo(
      () => (propStyles ? null : createCalendarDayStyles(theme)),
      [propStyles, theme],
    );
    const styles = propStyles ?? fallbackStyles!;

    const gematriya = propGematriya ?? hdate.renderGematriya().split(' ')[0];
    const gregDay = propGregDay ?? hdate.greg().getDate();

    const handlePress = useCallback(() => {
      onPress(hdate);
    }, [hdate, onPress]);

    const containerOpacity = isCurrentMonth
      ? 1
      : learned || partial
        ? 0.55
        : 0.28;

    const isSpecial = hasSpecialEvent && !learned && isCurrentMonth;

    const bg = learned
      ? theme.colors.accent
      : isToday
        ? theme.colors.accentLight
        : 'transparent';

    const borderColor = !isCurrentMonth
      ? 'transparent'
      : isSelected
        ? theme.colors.primary
        : isToday
          ? theme.colors.accent
          : partial && !learned
            ? theme.colors.accent
            : isSpecial
              ? theme.colors.accentBorder
              : theme.colors.border;

    const borderWidth = !isCurrentMonth ? 0 : isSelected ? 2 : isToday ? 2 : partial ? 1.5 : 1;

    const textColor = learned
      ? theme.colors.onAccent
      : isToday
        ? theme.colors.accentText
        : isCurrentMonth
          ? theme.colors.textPrimary
          : theme.colors.textMuted;

    const gregColor = learned
      ? theme.colors.onAccent
      : isToday
        ? theme.colors.accentText
        : theme.colors.textMuted;

    const dafChipBackground = !isCurrentMonth
      ? 'transparent'
      : learned
        ? 'rgba(24, 24, 27, 0.14)'
        : isToday
          ? theme.colors.surface
          : partial
            ? theme.colors.accentLight
            : theme.colors.background;

    const dafTextColor = !isCurrentMonth
      ? theme.colors.textMuted
      : learned
        ? theme.colors.onAccent
        : isToday || partial
          ? theme.colors.accentText
          : theme.colors.textSecondary;

    const statusText = learned
      ? ', נלמד'
      : partial
        ? ', נלמד חלקית'
        : ', לא נלמד';
    const todayText = isToday ? ', היום' : '';
    const dayAccessibilityLabel = `יום ${gematriya}${dafLabel ? `, דף ${dafLabel}` : ''}${statusText}${todayText}`;

    return (
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.7}
        style={styles.cell}
        accessibilityRole="button"
        accessibilityLabel={dayAccessibilityLabel}
        accessibilityState={{ selected: isSelected }}
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
      >
        <View style={{ opacity: containerOpacity }}>
          <View
            style={[
              styles.dayCard,
              {
                backgroundColor: bg,
                borderColor,
                borderWidth,
              },
            ]}
          >
            {partial && !learned && (
              <View
                style={[
                  styles.partialFill,
                  partialAmud === 'b' ? styles.partialFillLeft : styles.partialFillRight,
                ]}
              />
            )}

            <View style={styles.topRow}>
              {showSecularDate ? (
                <Text style={[styles.gregText, { color: gregColor }]}>
                  {gregDay}
                </Text>
              ) : (
                <View style={styles.topPlaceholder} />
              )}
              {isSpecial ? (
                <View style={styles.specialDot} />
              ) : (
                <View style={styles.topPlaceholder} />
              )}
            </View>

            <Text
              numberOfLines={1}
              style={[styles.dayText, { color: textColor }]}
            >
              {gematriya}
            </Text>

            {dafLabel ? (
              <View style={[styles.dafChip, { backgroundColor: dafChipBackground }]}>
                <Text
                  numberOfLines={1}
                  style={[styles.dafChipText, { color: dafTextColor }]}
                >
                  {dafLabel}
                  {partial && !learned ? (partialAmud === 'b' ? ' ע"ב' : ' ע"א') : ''}
                </Text>
              </View>
            ) : (
              <View style={styles.dafPlaceholder} />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.isCurrentMonth === nextProps.isCurrentMonth &&
      prevProps.learned === nextProps.learned &&
      prevProps.partial === nextProps.partial &&
      prevProps.partialAmud === nextProps.partialAmud &&
      prevProps.isToday === nextProps.isToday &&
      prevProps.isSelected === nextProps.isSelected &&
      prevProps.dafLabel === nextProps.dafLabel &&
      prevProps.hasSpecialEvent === nextProps.hasSpecialEvent &&
      prevProps.showSecularDate === nextProps.showSecularDate &&
      prevProps.gematriya === nextProps.gematriya &&
      prevProps.gregDay === nextProps.gregDay &&
      prevProps.styles === nextProps.styles &&
      prevProps.onPress === nextProps.onPress &&
      prevProps.hdate.getFullYear() === nextProps.hdate.getFullYear() &&
      prevProps.hdate.getMonth() === nextProps.hdate.getMonth() &&
      prevProps.hdate.getDate() === nextProps.hdate.getDate()
    );
  }
);

export default CalendarDay;

