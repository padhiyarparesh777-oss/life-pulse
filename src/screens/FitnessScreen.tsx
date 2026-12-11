import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { BarDatum, MiniBarChart } from '../components/MiniBarChart';
import { ProgressBar } from '../components/ProgressBar';
import { useTracker } from '../store/TrackerContext';
import { colors, radius, spacing } from '../theme/tokens';
import { WorkoutType } from '../types/tracker';
import {
  formatReadableDate,
  getDayShortLabel,
  getLastNDays,
} from '../utils/date';
import { clampPercent, formatCompactNumber } from '../utils/format';

interface FitnessScreenProps {
  onAddWorkout: () => void;
}

const WORKOUT_ICON: Record<WorkoutType, keyof typeof Ionicons.glyphMap> = {
  Running: 'walk',
  Strength: 'barbell',
  Cycling: 'bicycle',
  Yoga: 'body',
  HIIT: 'flash',
  Walking: 'footsteps',
};

export function FitnessScreen({ onAddWorkout }: FitnessScreenProps) {
  const {
    state,
    todayKey,
    todayFitness,
    adjustWater,
    adjustSteps,
    setSteps,
    deleteWorkout,
  } = useTracker();

  const [editingSteps, setEditingSteps] = useState(false);
  const [stepsInput, setStepsInput] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const last7Days = useMemo(() => getLastNDays(7), []);

  const waterPct = clampPercent((todayFitness.waterMl / state.goals.dailyWaterGoalMl) * 100);
  const stepsPct = clampPercent((todayFitness.steps / state.goals.dailyStepsGoal) * 100);

  const weeklyStats = useMemo(() => {
    const weekSet = new Set(last7Days);
    const weekWorkouts = state.workouts.filter((w) => weekSet.has(w.date));
    const minutes = weekWorkouts.reduce((sum, w) => sum + w.durationMinutes, 0);
    const calories = weekWorkouts.reduce((sum, w) => sum + w.calories, 0);
    const pct = clampPercent((minutes / state.goals.weeklyWorkoutMinutesGoal) * 100);
    return { count: weekWorkouts.length, minutes, calories, pct };
  }, [state.workouts, last7Days, state.goals.weeklyWorkoutMinutesGoal]);

  const weeklyChartData = useMemo<BarDatum[]>(() => {
    return last7Days.map((day) => {
      const mins = state.workouts
        .filter((w) => w.date === day)
        .reduce((sum, w) => sum + w.durationMinutes, 0);
      return {
        label: getDayShortLabel(day),
        value: mins,
        isToday: day === todayKey,
        displayValue: mins > 0 ? `${mins}m` : undefined,
      };
    });
  }, [last7Days, state.workouts, todayKey]);

  const sortedWorkouts = useMemo(
    () => [...state.workouts].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [state.workouts],
  );

  const handleCommitSteps = () => {
    const parsed = parseInt(stepsInput, 10);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      setSteps(parsed);
    }
    setEditingSteps(false);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Fitness & Activity</Text>
          <Text style={styles.subtitle}>
            {weeklyStats.minutes}m active · {formatCompactNumber(weeklyStats.calories)} kcal this week
          </Text>
        </View>
        <Pressable onPress={onAddWorkout} style={styles.addBtn}>
          <Ionicons name="add" size={18} color={colors.bg} />
          <Text style={styles.addBtnText}>Workout</Text>
        </Pressable>
      </View>

      <Card accentColor="rgba(6, 182, 212, 0.35)" style={styles.trackerCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="water" size={18} color={colors.hydration} />
            <Text style={styles.cardTitle}>Hydration</Text>
          </View>
          <Text style={[styles.cardPct, { color: colors.hydration }]}>{waterPct}%</Text>
        </View>

        <Text style={styles.metricLine}>
          <Text style={styles.metricStrong}>{todayFitness.waterMl} ml</Text>
          <Text style={styles.metricTarget}> / {state.goals.dailyWaterGoalMl} ml</Text>
        </Text>

        <ProgressBar percent={waterPct} color={colors.hydration} height={9} />

        <View style={styles.quickBtnRow}>
          <Pressable onPress={() => adjustWater(-250)} style={styles.adjustBtn}>
            <Text style={styles.adjustBtnText}>-250 ml</Text>
          </Pressable>
          <Pressable
            onPress={() => adjustWater(250)}
            style={[styles.adjustBtn, styles.waterPrimaryBtn]}
          >
            <Text style={[styles.adjustBtnText, { color: colors.hydration }]}>+250 ml</Text>
          </Pressable>
          <Pressable
            onPress={() => adjustWater(500)}
            style={[styles.adjustBtn, styles.waterPrimaryBtn]}
          >
            <Text style={[styles.adjustBtnText, { color: colors.hydration }]}>+500 ml</Text>
          </Pressable>
        </View>
      </Card>

      <Card accentColor="rgba(56, 189, 248, 0.35)" style={styles.trackerCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="footsteps" size={18} color={colors.primary} />
            <Text style={styles.cardTitle}>Daily Steps</Text>
          </View>
          <Pressable
            onPress={() => {
              setStepsInput(String(todayFitness.steps));
              setEditingSteps((v) => !v);
            }}
          >
            <Text style={styles.editLink}>{editingSteps ? 'Cancel' : 'Edit'}</Text>
          </Pressable>
        </View>

        {editingSteps ? (
          <View style={styles.stepEditRow}>
            <TextInput
              value={stepsInput}
              onChangeText={setStepsInput}
              keyboardType="number-pad"
              placeholder="Enter today's steps"
              placeholderTextColor={colors.textMuted}
              style={styles.stepInput}
            />
            <Pressable onPress={handleCommitSteps} style={styles.stepSaveBtn}>
              <Text style={styles.stepSaveText}>Save</Text>
            </Pressable>
          </View>
        ) : (
          <Text style={styles.metricLine}>
            <Text style={styles.metricStrong}>{formatCompactNumber(todayFitness.steps)}</Text>
            <Text style={styles.metricTarget}>
              {' '}
              / {formatCompactNumber(state.goals.dailyStepsGoal)} steps ({stepsPct}%)
            </Text>
          </Text>
        )}

        <ProgressBar percent={stepsPct} color={colors.primary} height={9} />

        <View style={styles.quickBtnRow}>
          <Pressable onPress={() => adjustSteps(-500)} style={styles.adjustBtn}>
            <Text style={styles.adjustBtnText}>-500</Text>
          </Pressable>
          <Pressable
            onPress={() => adjustSteps(1000)}
            style={[styles.adjustBtn, styles.stepsPrimaryBtn]}
          >
            <Text style={[styles.adjustBtnText, { color: colors.primary }]}>+1,000</Text>
          </Pressable>
          <Pressable
            onPress={() => adjustSteps(2500)}
            style={[styles.adjustBtn, styles.stepsPrimaryBtn]}
          >
            <Text style={[styles.adjustBtnText, { color: colors.primary }]}>+2,500</Text>
          </Pressable>
        </View>
      </Card>

      <Card style={styles.trackerCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.sectionTitle}>Weekly Active Minutes</Text>
          <Text style={styles.goalTag}>
            {weeklyStats.minutes} / {state.goals.weeklyWorkoutMinutesGoal}m ({weeklyStats.pct}%)
          </Text>
        </View>
        <ProgressBar percent={weeklyStats.pct} color={colors.fitness} height={7} />
        <View style={{ marginTop: spacing.xs }}>
          <MiniBarChart
            data={weeklyChartData}
            color={colors.fitness}
            emptyLabel="Log a workout to see your 7-day chart"
          />
        </View>
      </Card>

      <Card style={styles.trackerCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.sectionTitle}>Workout History</Text>
          <Text style={styles.countText}>{sortedWorkouts.length} sessions</Text>
        </View>

        {sortedWorkouts.length === 0 ? (
          <Text style={styles.emptyText}>No workouts logged yet. Tap + Workout to add one.</Text>
        ) : (
          <View style={styles.workoutList}>
            {sortedWorkouts.map((w) => {
              const isConfirming = confirmDeleteId === w.id;
              return (
                <View key={w.id} style={styles.workoutRow}>
                  <View style={styles.workoutIcon}>
                    <Ionicons
                      name={WORKOUT_ICON[w.type] ?? 'fitness'}
                      size={18}
                      color={colors.fitness}
                    />
                  </View>
                  <View style={styles.workoutMid}>
                    <Text style={styles.workoutTitle}>{w.title}</Text>
                    <Text style={styles.workoutSub}>
                      {w.type} · {w.intensity} · {formatReadableDate(w.date)}
                    </Text>
                  </View>
                  <View style={styles.workoutRight}>
                    <Text style={styles.workoutMins}>{w.durationMinutes} min</Text>
                    <Text style={styles.workoutCals}>{w.calories} kcal</Text>
                    {!isConfirming ? (
                      <Pressable onPress={() => setConfirmDeleteId(w.id)} hitSlop={8}>
                        <Ionicons name="trash-outline" size={15} color={colors.textMuted} />
                      </Pressable>
                    ) : (
                      <View style={styles.confirmRow}>
                        <Pressable onPress={() => setConfirmDeleteId(null)}>
                          <Text style={styles.cancelText}>No</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            deleteWorkout(w.id);
                            setConfirmDeleteId(null);
                          }}
                        >
                          <Text style={styles.deleteText}>Del</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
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
    backgroundColor: colors.fitness,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  addBtnText: {
    color: colors.bg,
    fontSize: 13,
    fontWeight: '800',
  },
  trackerCard: {
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  cardPct: {
    fontSize: 14,
    fontWeight: '800',
  },
  editLink: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  metricLine: {
    marginTop: -4,
  },
  metricStrong: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  metricTarget: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  quickBtnRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  adjustBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
  },
  waterPrimaryBtn: {
    borderColor: 'rgba(6, 182, 212, 0.45)',
    backgroundColor: colors.hydrationSoft,
  },
  stepsPrimaryBtn: {
    borderColor: 'rgba(56, 189, 248, 0.45)',
    backgroundColor: colors.primarySoft,
  },
  adjustBtnText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  stepEditRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  stepInput: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    color: colors.textPrimary,
    fontSize: 15,
  },
  stepSaveBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
  },
  stepSaveText: {
    color: colors.bg,
    fontWeight: '800',
    fontSize: 13,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  goalTag: {
    color: colors.fitness,
    fontSize: 12,
    fontWeight: '700',
  },
  countText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  workoutList: {
    gap: spacing.md,
  },
  workoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  workoutIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.fitnessSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workoutMid: {
    flex: 1,
  },
  workoutTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  workoutSub: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  workoutRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  workoutMins: {
    color: colors.fitness,
    fontSize: 14,
    fontWeight: '800',
  },
  workoutCals: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 2,
  },
  cancelText: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 11,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
