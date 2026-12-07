import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ViewMode } from './ReaderToolbar';

interface ReaderPersistentPanesProps {
  viewMode: ViewMode;
  classic: React.ReactNode;
  steinsaltz: React.ReactNode;
  chavruta: React.ReactNode;
}

const PANE_ORDER: ViewMode[] = ['classic', 'steinsaltz', 'chavruta'];

const MAX_MOUNTED_PANES = 2;

export default function ReaderPersistentPanes({
  viewMode,
  classic,
  steinsaltz,
  chavruta,
}: ReaderPersistentPanesProps) {
  const panes: Record<ViewMode, React.ReactNode> = {
    classic,
    steinsaltz,
    chavruta,
  };
  const [mounted, setMounted] = useState<ViewMode[]>([viewMode]);

  useEffect(() => {
    setMounted((current) => {
      if (current[current.length - 1] === viewMode) return current;
      const next = current.filter((mode) => mode !== viewMode);
      next.push(viewMode);
      if (next.length > MAX_MOUNTED_PANES) {
        return next.slice(next.length - MAX_MOUNTED_PANES);
      }
      return next;
    });
  }, [viewMode]);

  const modes = PANE_ORDER.filter((mode) => mode === viewMode || mounted.includes(mode));

  return (
    <View style={styles.host}>
      {modes.map((mode) => {
        const active = mode === viewMode;
        return (
          <View
            key={mode}
            collapsable={false}
            style={[StyleSheet.absoluteFill, active ? styles.activePane : styles.inactivePane]}
            pointerEvents={active ? 'auto' : 'none'}
            accessibilityElementsHidden={!active}
            importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
          >
            {panes[mode]}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
  activePane: {
    opacity: 1,
    zIndex: 1,
  },
  inactivePane: {
    opacity: 0,
    zIndex: 0,
  },
});
