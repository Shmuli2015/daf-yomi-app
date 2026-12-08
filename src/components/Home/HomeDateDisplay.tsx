import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../theme';
import { createHomeDateDisplayStyles } from './HomeDateDisplay.styles';

interface HomeDateDisplayProps {
  hebrewDateStr: string;
  gregorianDateStr: string;
  eventName?: string;
  showSecularDate?: boolean;
}

const HomeDateDisplay = React.memo(function HomeDateDisplay({
  hebrewDateStr,
  gregorianDateStr,
  eventName,
  showSecularDate = true,
}: HomeDateDisplayProps) {
  const theme = useTheme();
  const styles = useMemo(() => createHomeDateDisplayStyles(theme), [theme]);
  const cleanHebrewDate = hebrewDateStr.replace(/[\u0591-\u05C7]/g, '');

  return (
    <View style={styles.container}>
      <Text style={styles.hebrewDate}>{cleanHebrewDate}</Text>
      {showSecularDate && <Text style={styles.gregorianDate}>{gregorianDateStr}</Text>}
      {eventName ? <Text style={styles.eventName}>{eventName}</Text> : null}
    </View>
  );
});

export default HomeDateDisplay;
