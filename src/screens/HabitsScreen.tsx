import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { useTracker } from '../store/TrackerContext';
import { colors, radius, spacing } from '../theme/tokens';
import {
  computeHabitStreaks,
  getDayShortLabel,
  getLastNDays,
} from '../utils/date';

interface HabitsScreenProps {
  onAddHabit: () => void;
}

export function HabitsScreen({ onAddHabit }: HabitsScreenProps) {
  const { state, todayKey, toggleHabitDate, deleteHabit } = useTracker();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const last7Days = useMemo(() => getLastNDays(7), []);

  const summary = useMemo(() => {
    const total = state.habits.length;
    const completedToday = state.habits.filter((h) => h.completedDates.includes(todayKey)).length;
    const pct = total > 0 ? Math.round((completedToday / total) * 100) : 0;
    const bestEver = state.habits.reduce(
      (max, h) => Math.max(max, computeHabitStreaks(h.completedDates, todayKey).best),
      0,
    );
    return { total, completedToday, pct, bestEver };
  }, [state.habits, todayKey]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Habits & Streaks</Text>
          <Text style={styles.subtitle}>Tap any day pill to log or adjust</Text>
        </View>
        <Pressable onPress={onAddHabit} style={styles.addBtn}>
          <Ionicons name="add" size={18} color={colors.bg} />
          <Text style={styles.addBtnText}>New</Text>
        </Pressable>
      </View>

      <Card accentColor="rgba(34, 197, 94, 0.35)" style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View>
            <Text style={styles.summaryBig}>
              {summary.completedToday} / {summary.total}
            </Text>
            <Text style={styles.summaryLabel}>Completed today ({summary.pct}%)</Text>
          </View>
          <View style={styles.streakPill}>
            <Text style={styles.streakPillText}>🏆 Best: {summary.bestEver}d</Text>
          </View>
        </View>
        <ProgressBar percent={summary.pct} color={colors.habits} height={9} />
      </Card>

      {state.habits.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Build your daily routine</Text>
          <Text style={styles.emptyText}>
            Add habits like hydration, reading, stretching, or deep work to start tracking streaks.
          </Text>
          <Pressable onPress={onAddHabit} style={styles.emptyBtn}>
            <Text style={styles.emptyBtnText}>Create First Habit</Text>
          </Pressable>
        </Card>
      ) : (
        state.habits.map((habit) => {
          const { current, best } = computeHabitStreaks(habit.completedDates, todayKey);
          const doneToday = habit.completedDates.includes(todayKey);
          const weekHits = last7Days.filter((d) => habit.completedDates.includes(d)).length;
          const isConfirming = confirmDeleteId === habit.id;

          return (
            <Card key={habit.id} style={styles.habitCard}>
              <View style={styles.habitTop}>
                <View style={styles.habitTitleRow}>
                  <Text style={styles.emoji}>{habit.emoji}</Text>
                  <View style={styles.habitTitleWrap}>
                    <Text style={styles.habitName}>{habit.title}</Text>
                    <Text style={styles.habitMeta}>
                      {habit.category} · {weekHits}/{habit.targetPerWeek} this week
                    </Text>
                  </View>
                </View>

                <Pressable
                  onPress={() => toggleHabitDate(habit.id, todayKey)}
                  style={[styles.todayBtn, doneToday && styles.todayBtnActive]}
                >
                  <Ionicons
                    name={doneToday ? 'checkmark' : 'add'}
                    size={16}
                    color={doneToday ? colors.bg : colors.textPrimary}
                  />
                  <Text style={[styles.todayBtnText, doneToday && styles.todayBtnTextActive]}>
                    {doneToday ? 'Done' : 'Check'}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.daysGrid}>
                {last7Days.map((day) => {
                  const checked = habit.completedDates.includes(day);
                  const isToday = day === todayKey;
                  return (
                    <Pressable
                      key={day}
                      onPress={() => toggleHabitDate(habit.id, day)}
                      style={[
                        styles.dayCell,
                        checked && styles.dayCellChecked,
                        isToday && !checked && styles.dayCellToday,
                      ]}
                    >
                      <Text style={[styles.dayCellLabel, checked && styles.dayCellLabelChecked]}>
                        {getDayShortLabel(day)}
                      </Text>
                      <Ionicons
                        name={checked ? 'checkmark' : 'remove'}
                        size={14}
                        color={checked ? colors.bg : colors.textMuted}
                      />
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.habitFooter}>
                <Text style={styles.footerStat}>
                  🔥 {current}d streak · Best {best}d
                </Text>
                {!isConfirming ? (
                  <Pressable onPress={() => setConfirmDeleteId(habit.id)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={17} color={colors.textMuted} />
                  </Pressable>
                ) : (
                  <View style={styles.confirmRow}>
                    <Pressable onPress={() => setConfirmDeleteId(null)}>
                      <Text style={styles.cancelText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        deleteHabit(habit.id);
                        setConfirmDeleteId(null);
                      }}
                    >
                      <Text style={styles.deleteText}>Delete</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </Card>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.habits,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  addBtnText: {
    color: colors.bg,
    fontSize: 13,
    fontWeight: '800',
  },
  summaryCard: {
    gap: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryBig: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  streakPill: {
    backgroundColor: colors.habitsSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  streakPillText: {
    color: colors.habits,
    fontSize: 12,
    fontWeight: '700',
  },
  habitCard: {
    gap: spacing.md,
  },
  habitTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  habitTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  emoji: {
    fontSize: 24,
  },
  habitTitleWrap: {
    flex: 1,
  },
  habitName: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  habitMeta: {
    color: colors.textMuted,
    fontSize: 12,
    textTransform: 'capitalize',
    marginTop: 2,
  },
  todayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.surfaceElevated,
  },
  todayBtnActive: {
    backgroundColor: colors.habits,
    borderColor: colors.habits,
  },
  todayBtnText: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  todayBtnTextActive: {
    color: colors.bg,
  },
  daysGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 3,
  },
  dayCellChecked: {
    backgroundColor: colors.habits,
    borderColor: colors.habits,
  },
  dayCellToday: {
    borderColor: colors.primary,
  },
  dayCellLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  dayCellLabelChecked: {
    color: colors.bg,
  },
  habitFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerStat: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  confirmRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cancelText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  deleteText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
  emptyBtn: {
    marginTop: spacing.sm,
    backgroundColor: colors.habits,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  emptyBtnText: {
    color: colors.bg,
    fontWeight: '800',
    fontSize: 13,
  },
});
