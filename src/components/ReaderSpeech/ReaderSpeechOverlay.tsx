import React, { useEffect, useMemo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { ReaderSpeech } from '../../hooks/useReaderSpeech';
import ReaderSpeechControls from './ReaderSpeechControls';
import ReaderSpeechFinishedBar from './ReaderSpeechFinishedBar';
import ReaderSpeechOptionsPanel from './ReaderSpeechOptionsPanel';
import { createReaderSpeechStyles } from './ReaderSpeech.styles';

interface ReaderSpeechOverlayProps {
  speech: ReaderSpeech;
  bottomOffset: number;
}

export default function ReaderSpeechOverlay({ speech, bottomOffset }: ReaderSpeechOverlayProps) {
  const theme = useTheme();
  const styles = useMemo(() => createReaderSpeechStyles(theme), [theme]);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const finished = speech.status === 'finished';
  const showReturn = !finished && !speech.isFollowing && speech.segmentIndex != null;

  useEffect(() => {
    if (!speech.isFollowing || finished) {
      setOptionsOpen(false);
    }
  }, [speech.isFollowing, finished]);

  const handlePrevious = () => {
    setOptionsOpen(false);
    speech.previous();
  };

  const handleNext = () => {
    setOptionsOpen(false);
    speech.next();
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(200)}
      exiting={FadeOutDown.duration(180)}
      pointerEvents="box-none"
      style={[styles.overlay, { bottom: bottomOffset }]}
    >
      {showReturn ? (
        <TouchableOpacity
          style={styles.pill}
          onPress={speech.returnToSpoken}
          accessibilityRole="button"
          accessibilityLabel="חזרה לקטע המוקרא"
        >
          <Text style={styles.noticeText}>חזרה לקטע המוקרא</Text>
        </TouchableOpacity>
      ) : null}

      {speech.missingNikud && !finished ? (
        <View style={styles.pill}>
          <Text style={styles.noticeText}>מקריא ללא ניקוד, ההגייה פחות מדויקת</Text>
        </View>
      ) : null}

      {optionsOpen && !finished ? (
        <ReaderSpeechOptionsPanel
          styles={styles}
          rate={speech.rate}
          voices={speech.voices}
          voice={speech.voice}
          onChangeRate={speech.changeRate}
          onChangeVoice={speech.changeVoice}
        />
      ) : null}

      {finished ? (
        <ReaderSpeechFinishedBar
          styles={styles}
          canContinue={speech.canContinue}
          onContinue={speech.continueToNextPage}
          onClose={speech.stop}
        />
      ) : (
        <ReaderSpeechControls
          styles={styles}
          preparing={speech.preparing}
          paused={speech.status === 'paused'}
          rate={speech.rate}
          optionsOpen={optionsOpen}
          onPrevious={handlePrevious}
          onPause={speech.pause}
          onResume={speech.resume}
          onNext={handleNext}
          onToggleOptions={() => setOptionsOpen((open) => !open)}
          onClose={speech.stop}
        />
      )}
    </Animated.View>
  );
}
