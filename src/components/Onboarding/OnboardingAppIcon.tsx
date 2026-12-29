import React, { useMemo } from 'react';
import { Image, View } from 'react-native';
import { createOnboardingAppIconStyles } from './OnboardingAppIcon.styles';

type OnboardingAppIconProps = {
  size: number;
};

export default function OnboardingAppIcon({ size }: OnboardingAppIconProps) {
  const styles = useMemo(() => createOnboardingAppIconStyles(size), [size]);

  return (
    <View style={styles.frame}>
      <Image source={require('../../../assets/icon.png')} style={styles.image} />
    </View>
  );
}
