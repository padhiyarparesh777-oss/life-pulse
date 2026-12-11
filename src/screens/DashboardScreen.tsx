import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { BarDatum, MiniBarChart } from '../components/MiniBarChart';
import { ProgressBar } from '../components/ProgressBar';
import { QuickAddMode } from '../components/QuickAddModal';
import { useTracker } from '../store/TrackerContext';
import { colors, radius, spacing } from '../theme/tokens';
import { TabRoute } from '../types/tracker';
import {
  computeHabitStreaks,
  formatReadableDate,
  getDayShortLabel,
  getGreeting,
  getLastNDays,
  isSameMonth,
} from '../utils/date';
import { clampPercent, formatCompactNumber, formatCurrency } from '../utils/format';

interface DashboardScreenProps {
  onNavigate: (tab: TabRoute) => void;
  onOpenQuickAdd: (mode: QuickAddMode) => void;
  onOpenGoals: () => void;
}

type PulseMetric = 'habits' | 'expenses' | 'fitness';

export function DashboardScreen({
  onNavigate,
  onOpenQuickAdd,
  onOpenGoals,
}: DashboardScreenProps) {
  const { state, todayKey, todayFitness, toggleHabitDate } = useTracker();
  const [pulseMetric, setPulseMetric] = useState<PulseMetric>('habits');

  const last7Days = useMemo(() => getLastNDays(7), []);

  const habitsStats = useMemo(() => {
    const total = state.habits.length;
    const completedToday = state.habits.filter((h) => h.completedDates.includes(todayKey)).length;
    const bestStreak = state.habits.reduce(
      (max, h) => Math.max(max, computeHabitStreaks(h.completedDates, todayKey).current),
      0,
    );
    const pct = total > 0 ? Math.round((completedToday / total) * 100) : 0;
    return { total, completedToday, bestStreak, pct };
  }, [state.habits, todayKey]);

  const expenseStats = useMemo(() => {
    const monthSpend = state.expenses
      .filter((e) => isSameMonth(e.date, todayKey))
      .reduce((sum, e) => sum + e.amount, 0);
    const todaySpend = state.expenses
      .filter((e) => e.date === todayKey)
      .reduce((sum, e) => sum + e.amount, 0);
    const budget = state.goals.monthlyBudget;
    const usedPct = budget > 0 ? Math.round((monthSpend / budget) * 100) : 0;
    return { monthSpend, todaySpend, budget, usedPct };
  }, [state.expenses, state.goals.monthlyBudget, todayKey]);

  const fitnessStats = useMemo(() => {
    const weekSet = new Set(last7Days);
    const weeklyMinutes = state.workouts
      .filter((w) => weekSet.has(w.date))
      .reduce((sum, w) => sum + w.durationMinutes, 0);
    const stepsPct = clampPercent((todayFitness.steps / state.goals.dailyStepsGoal) * 100);
    const waterPct = clampPercent((todayFitness.waterMl / state.goals.dailyWaterGoalMl) * 100);
    return { weeklyMinutes, stepsPct, waterPct };
  }, [state.workouts, last7Days, todayFitness, state.goals]);

  const dailyPulseScore = useMemo(() => {
    const habitWeight = habitsStats.total > 0 ? habitsStats.pct : 100;
    const budgetHealth = Math.max(0, 100 - Math.max(0, expenseStats.usedPct - 100));
    const score = Math.round(
      habitWeight * 0.4 +
        fitnessStats.stepsPct * 0.25 +
        fitnessStats.waterPct * 0.25 +
        budgetHealth * 0.1,
    );
    return clampPercent(score);
  }, [habitsStats, expenseStats.usedPct, fitnessStats.stepsPct, fitnessStats.waterPct]);

  const pulseChartData = useMemo<BarDatum[]>(() => {
    return last7Days.map((day) => {
      const label = getDayShortLabel(day);
      const isToday = day === todayKey;

      if (pulseMetric === 'habits') {
        const count = state.habits.filter((h) => h.completedDates.includes(day)).length;
        return {
          label,
          value: count,
          isToday,
          displayValue: count > 0 ? String(count) : undefined,
        };
      }

      if (pulseMetric === 'expenses') {
        const spent = state.expenses
          .filter((e) => e.date === day)
          .reduce((sum, e) => sum + e.amount, 0);
        return {
          label,
          value: spent,
          isToday,
          displayValue:
            spent > 0 ? `${state.goals.currencySymbol}${Math.round(spent)}` : undefined,
        };
      }

      const mins = state.workouts
        .filter((w) => w.date === day)
        .reduce((sum, w) => sum + w.durationMinutes, 0);
      return {
        label,
        value: mins,
        isToday,
        displayValue: mins > 0 ? `${mins}m` : undefined,
      };
    });
  }, [
    last7Days,
    todayKey,
    pulseMetric,
    state.habits,
    state.expenses,
    state.workouts,
    state.goals.currencySymbol,
  ]);

  const recentFeed = useMemo(() => {
    const expenseItems = state.expenses.map((e) => ({
      id: e.id,
      kind: 'expense' as const,
      title: e.title,
      subtitle: `${e.category} · ${formatReadableDate(e.date)}`,
      rightText: `-${formatCurrency(e.amount, state.goals.currencySymbol)}`,
      color: colors.expenses,
      sortKey: e.date + e.createdAt,
    }));

    const workoutItems = state.workouts.map((w) => ({
      id: w.id,
      kind: 'workout' as const,
      title: w.title,
      subtitle: `${w.type} · ${w.durationMinutes} min · ${formatReadableDate(w.date)}`,
      rightText: `${w.calories} kcal`,
      color: colors.fitness,
      sortKey: w.date + w.createdAt,
    }));

    return [...expenseItems, ...workoutItems]
      .sort((a, b) => (a.sortKey < b.sortKey ? 1 : -1))
      .slice(0, 5);
  }, [state.expenses, state.workouts, state.goals.currencySymbol]);

  const todayDisplay = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.dateLabel}>{todayDisplay}</Text>
          <Text style={styles.greeting}>{getGreeting()}</Text>
        </View>
        <Pressable onPress={onOpenGoals} style={styles.iconBtn} accessibilityLabel="Goals settings">
          <Ionicons name="options-outline" size={20} color={colors.textPrimary} />
        </Pressable>
      </View>

      <Card style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroLabel}>Daily LifePulse Score</Text>
            <Text style={styles.heroSub}>Habits, steps, hydration & budget balance</Text>
          </View>
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreValue}>{dailyPulseScore}%</Text>
          </View>
        </View>
        <ProgressBar percent={dailyPulseScore} color={colors.primary} height={10} />
        <View style={styles.quickActionRow}>
          <Pressable onPress={() => onOpenQuickAdd('habit')} style={styles.quickPill}>
            <Ionicons name="add-circle" size={15} color={colors.habits} />
            <Text style={styles.quickPillText}>Habit</Text>
          </Pressable>
          <Pressable onPress={() => onOpenQuickAdd('expense')} style={styles.quickPill}>
            <Ionicons name="add-circle" size={15} color={colors.expenses} />
            <Text style={styles.quickPillText}>Expense</Text>
          </Pressable>
          <Pressable onPress={() => onOpenQuickAdd('workout')} style={styles.quickPill}>
            <Ionicons name="add-circle" size={15} color={colors.fitness} />
            <Text style={styles.quickPillText}>Workout</Text>
          </Pressable>
        </View>
      </Card>

      <View style={styles.bentoGrid}>
        <Pressable onPress={() => onNavigate('habits')} style={styles.bentoHalf}>
          <Card accentColor="rgba(34, 197, 94, 0.35)" style={styles.bentoCard}>
            <View style={styles.pillarHeader}>
              <View style={[styles.pillarIcon, { backgroundColor: colors.habitsSoft }]}>
                <Ionicons name="checkmark-done" size={16} color={colors.habits} />
              </View>
              <Text style={styles.pillarTitle}>Habits</Text>
            </View>
            <Text style={styles.bentoMetric}>
              {habitsStats.completedToday}/{habitsStats.total}
            </Text>
            <Text style={styles.bentoSub}>Done today · {habitsStats.bestStreak}d top streak</Text>
            <View style={styles.bentoProgress}>
              <ProgressBar percent={habitsStats.pct} color={colors.habits} height={6} />
            </View>
          </Card>
        </Pressable>

        <Pressable onPress={() => onNavigate('expenses')} style={styles.bentoHalf}>
          <Card accentColor="rgba(245, 158, 11, 0.35)" style={styles.bentoCard}>
            <View style={styles.pillarHeader}>
              <View style={[styles.pillarIcon, { backgroundColor: colors.expensesSoft }]}>
                <Ionicons name="wallet" size={16} color={colors.expenses} />
              </View>
              <Text style={styles.pillarTitle}>Budget</Text>
            </View>
            <Text style={styles.bentoMetric}>
              {formatCurrency(expenseStats.monthSpend, state.goals.currencySymbol)}
            </Text>
            <Text style={styles.bentoSub}>
              of {formatCurrency(expenseStats.budget, state.goals.currencySymbol)} ({expenseStats.usedPct}%)
            </Text>
            <View style={styles.bentoProgress}>
              <ProgressBar
                percent={expenseStats.usedPct}
                color={expenseStats.usedPct > 90 ? colors.danger : colors.expenses}
                height={6}
              />
            </View>
          </Card>
        </Pressable>
      </View>

      <Pressable onPress={() => onNavigate('fitness')}>
        <Card accentColor="rgba(139, 92, 246, 0.35)" style={styles.fitnessBanner}>
          <View style={styles.fitnessRow}>
            <View style={styles.pillarHeader}>
              <View style={[styles.pillarIcon, { backgroundColor: colors.fitnessSoft }]}>
                <Ionicons name="flame" size={16} color={colors.fitness} />
              </View>
              <Text style={styles.pillarTitle}>Fitness Today</Text>
            </View>
            <Text style={styles.linkText}>Open Tracker →</Text>
          </View>
          <View style={styles.fitnessStatsRow}>
            <View style={styles.fitnessStatItem}>
              <Text style={styles.fitnessStatVal}>{formatCompactNumber(todayFitness.steps)}</Text>
              <Text style={styles.fitnessStatLbl}>
                Steps / {formatCompactNumber(state.goals.dailyStepsGoal)}
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.fitnessStatItem}>
              <Text style={styles.fitnessStatVal}>{(todayFitness.waterMl / 1000).toFixed(2)}L</Text>
              <Text style={styles.fitnessStatLbl}>
                Water / {(state.goals.dailyWaterGoalMl / 1000).toFixed(1)}L
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.fitnessStatItem}>
              <Text style={styles.fitnessStatVal}>{fitnessStats.weeklyMinutes}m</Text>
              <Text style={styles.fitnessStatLbl}>7d Workouts</Text>
            </View>
          </View>
        </Card>
      </Pressable>

      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>7-Day Pulse</Text>
          <View style={styles.segmentWrap}>
            {(['habits', 'expenses', 'fitness'] as PulseMetric[]).map((metric) => {
              const active = pulseMetric === metric;
              return (
                <Pressable
                  key={metric}
                  onPress={() => setPulseMetric(metric)}
                  style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                >
                  <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                    {metric === 'habits' ? 'Habits' : metric === 'expenses' ? 'Spend' : 'Mins'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <MiniBarChart
          data={pulseChartData}
          color={
            pulseMetric === 'habits'
              ? colors.habits
              : pulseMetric === 'expenses'
                ? colors.expenses
                : colors.fitness
          }
        />
      </Card>

      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today&apos;s Habits</Text>
          <Pressable onPress={() => onNavigate('habits')}>
            <Text style={styles.linkText}>Manage</Text>
          </Pressable>
        </View>
        {state.habits.length === 0 ? (
          <Text style={styles.emptyCopy}>No habits yet. Tap + to create your first habit.</Text>
        ) : (
          <View style={styles.habitList}>
            {state.habits.map((habit) => {
              const done = habit.completedDates.includes(todayKey);
              const streak = computeHabitStreaks(habit.completedDates, todayKey).current;
              return (
                <Pressable
                  key={habit.id}
                  onPress={() => toggleHabitDate(habit.id, todayKey)}
                  style={[styles.habitRow, done && styles.habitRowDone]}
                >
                  <View style={styles.habitLeft}>
                    <Text style={styles.habitEmoji}>{habit.emoji}</Text>
                    <View>
                      <Text style={[styles.habitTitle, done && styles.habitTitleDone]}>
                        {habit.title}
                      </Text>
                      <Text style={styles.habitMeta}>
                        {streak > 0 ? `🔥 ${streak} day streak` : 'Tap to complete today'}
                      </Text>
                    </View>
                  </View>
                  <Ionicons
                    name={done ? 'checkmark-circle' : 'ellipse-outline'}
                    size={24}
                    color={done ? colors.habits : colors.textMuted}
                  />
                </Pressable>
              );
            })}
          </View>
        )}
      </Card>

      <Card style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <Text style={styles.recentCount}>{recentFeed.length} items</Text>
        </View>
        {recentFeed.length === 0 ? (
          <Text style={styles.emptyCopy}>Expenses and workouts you log will appear here.</Text>
        ) : (
          <View style={styles.feedList}>
            {recentFeed.map((item) => (
              <View key={item.id} style={styles.feedRow}>
                <View style={[styles.feedDot, { backgroundColor: item.color }]} />
                <View style={styles.feedMid}>
                  <Text style={styles.feedTitle}>{item.title}</Text>
                  <Text style={styles.feedSub}>{item.subtitle}</Text>
                </View>
                <Text style={[styles.feedRight, { color: item.color }]}>{item.rightText}</Text>
              </View>
            ))}
          </View>
        )}
      </Card>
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
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  dateLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  greeting: {
    color: colors.textPrimary,
    fontSize: 25,
    fontWeight: '800',
    marginTop: 2,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    gap: spacing.md,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLabel: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  heroSub: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  scoreBadge: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  scoreValue: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: '800',
  },
  quickActionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  quickPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickPillText: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  bentoGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  bentoHalf: {
    flex: 1,
  },
  bentoCard: {
    gap: 6,
  },
  pillarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pillarIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarTitle: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  bentoMetric: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
  bentoSub: {
    color: colors.textMuted,
    fontSize: 11,
  },
  bentoProgress: {
    marginTop: 4,
  },
  fitnessBanner: {
    gap: spacing.md,
  },
  fitnessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fitnessStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fitnessStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  fitnessStatVal: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  fitnessStatLbl: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  sectionCard: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  linkText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  recentCount: {
    color: colors.textMuted,
    fontSize: 12,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.sm,
  },
  segmentBtnActive: {
    backgroundColor: colors.surfaceElevated,
  },
  segmentText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  segmentTextActive: {
    color: colors.textPrimary,
  },
  habitList: {
    gap: spacing.sm,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
  },
  habitRowDone: {
    borderColor: 'rgba(34, 197, 94, 0.45)',
    backgroundColor: 'rgba(34, 197, 94, 0.08)',
  },
  habitLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  habitEmoji: {
    fontSize: 20,
  },
  habitTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  habitTitleDone: {
    color: colors.textSecondary,
  },
  habitMeta: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  feedList: {
    gap: spacing.sm,
  },
  feedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 6,
  },
  feedDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  feedMid: {
    flex: 1,
  },
  feedTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  feedSub: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 1,
  },
  feedRight: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptyCopy: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
