import React, { useMemo } from 'react';
import { Text } from 'react-native';
import { useTheme } from '../../theme';
import { createCatchUpModalStyles } from './CatchUpModal.styles';

type CatchUpSectionHeaderProps = {
  title: string;
};

export default function CatchUpSectionHeader({ title }: CatchUpSectionHeaderProps) {
  const theme = useTheme();
  const styles = useMemo(() => createCatchUpModalStyles(theme), [theme]);
  return <Text style={styles.sectionHeader}>{title}</Text>;
}
