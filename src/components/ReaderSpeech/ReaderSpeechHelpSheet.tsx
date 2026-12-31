import React, { useEffect, useMemo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import BottomSheetModal from '../BottomSheetModal';
import { openSpeechSettings } from '../../services/speechEngine';
import { useTheme } from '../../theme';
import { createReaderSpeechHelpSheetStyles } from './ReaderSpeechHelpSheet.styles';

interface ReaderSpeechHelpSheetProps {
  visible: boolean;
  onClose: () => void;
}

export default function ReaderSpeechHelpSheet({ visible, onClose }: ReaderSpeechHelpSheetProps) {
  const theme = useTheme();
  const styles = useMemo(() => createReaderSpeechHelpSheetStyles(theme), [theme]);
  const [settingsFailed, setSettingsFailed] = useState(false);

  useEffect(() => {
    if (!visible) setSettingsFailed(false);
  }, [visible]);

  const handleOpenSettings = async () => {
    const opened = await openSpeechSettings();
    setSettingsFailed(!opened);
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.container}>
        <Text style={styles.title}>לא ניתן להקריא כרגע</Text>
        <Text style={styles.body}>
          ההקראה משתמשת בקול גברי בעברית של מנוע הדיבור במכשיר. המנוע של Samsung לא תומך בעברית.
        </Text>
        <Text style={styles.body}>
          1. בהגדרות ההקראה בחרו את המנוע של Google.{'\n'}
          2. בהגדרות המנוע הורידו את נתוני הקול בעברית.{'\n'}
          3. סגרו את האפליקציה ופתחו אותה מחדש.
        </Text>
        {settingsFailed ? (
          <Text style={styles.body}>
            לא הצלחנו לפתוח את ההגדרות. פתחו את הגדרות המכשיר וחפשו "המרת טקסט לדיבור".
          </Text>
        ) : null}
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => void handleOpenSettings()}
          accessibilityRole="button"
          accessibilityLabel="פתח הגדרות הקראה"
        >
          <Text style={styles.primaryBtnText}>פתח הגדרות הקראה</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="סגור"
        >
          <Text style={styles.secondaryBtnText}>סגור</Text>
        </TouchableOpacity>
      </View>
    </BottomSheetModal>
  );
}
