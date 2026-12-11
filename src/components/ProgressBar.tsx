import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme/tokens';
import { clampPercent } from '../utils/format';

interface ProgressBarProps {
  percent: number;
  color: string;
  height?: number;
  trackColor?: string;
}

export function ProgressBar({
  percent,
  color,
  height = 8,
  trackColor = colors.surfaceElevated,
}: ProgressBarProps) {
  const safePercent = clampPercent(percent);

  return (
    <View style={[styles.track, { height, backgroundColor: trackColor }]}>
      <View
        style={[
          styles.fill,
          {
            width: `${safePercent}%`,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
