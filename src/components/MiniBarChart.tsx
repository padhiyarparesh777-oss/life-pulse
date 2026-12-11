import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';

export interface BarDatum {
  label: string;
  value: number;
  isToday?: boolean;
  displayValue?: string;
}

interface MiniBarChartProps {
  data: BarDatum[];
  color: string;
  height?: number;
  emptyLabel?: string;
}

/**
 * Clean 7-day vertical bar chart built with pure React Native views.
 */
export function MiniBarChart({
  data,
  color,
  height = 96,
  emptyLabel = 'No activity logged yet',
}: MiniBarChartProps) {
  const maxVal = Math.max(...data.map((d) => d.value), 0);

  if (maxVal === 0) {
    return (
      <View style={[styles.emptyWrap, { height: height + 26 }]}>
        <Text style={styles.emptyText}>{emptyLabel}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.barsRow, { height }]}>
        {data.map((item, idx) => {
          const ratio = maxVal > 0 ? item.value / maxVal : 0;
          const barHeight = item.value > 0 ? Math.max(8, Math.round(ratio * (height - 20))) : 4;

          return (
            <View key={`${item.label}_${idx}`} style={styles.barCol}>
              {item.displayValue && item.value > 0 ? (
                <Text style={styles.valueLabel} numberOfLines={1}>
                  {item.displayValue}
                </Text>
              ) : (
                <Text style={styles.valuePlaceholder}> </Text>
              )}
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: barHeight,
                      backgroundColor: item.value > 0 ? color : colors.surfaceElevated,
                      opacity: item.value > 0 ? (item.isToday ? 1 : 0.72) : 0.5,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>
      <View style={styles.labelsRow}>
        {data.map((item, idx) => (
          <Text
            key={`lbl_${item.label}_${idx}`}
            style={[styles.dayLabel, item.isToday && { color: colors.textPrimary, fontWeight: '700' }]}
          >
            {item.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  valueLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  valuePlaceholder: {
    fontSize: 10,
    marginBottom: 4,
  },
  barTrack: {
    width: '68%',
    maxWidth: 26,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barFill: {
    width: '100%',
    borderRadius: radius.sm,
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  dayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    color: colors.textMuted,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
