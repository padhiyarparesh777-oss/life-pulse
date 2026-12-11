import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import {
  DailyFitnessLog,
  Expense,
  ExpenseCategory,
  Habit,
  HabitCategory,
  TrackerGoals,
  TrackerState,
  Workout,
  WorkoutIntensity,
  WorkoutType,
} from '../types/tracker';
import { toDateKey } from '../utils/date';
import { createId } from '../utils/format';
import { createDemoTrackerState, createEmptyTrackerState } from './seedData';

const STORAGE_KEY = '@lifepulse/tracker_v1';

interface NewHabitInput {
  title: string;
  emoji: string;
  category: HabitCategory;
  targetPerWeek: number;
}

interface NewExpenseInput {
  title: string;
  amount: number;
  category: ExpenseCategory;
  date?: string;
  note?: string;
}

interface NewWorkoutInput {
  title: string;
  type: WorkoutType;
  durationMinutes: number;
  calories: number;
  intensity: WorkoutIntensity;
  date?: string;
  note?: string;
}

interface TrackerContextValue {
  state: TrackerState;
  isHydrated: boolean;
  todayKey: string;
  todayFitness: DailyFitnessLog;
  toggleHabitDate: (habitId: string, dateKey?: string) => void;
  addHabit: (input: NewHabitInput) => void;
  deleteHabit: (habitId: string) => void;
  addExpense: (input: NewExpenseInput) => void;
  deleteExpense: (expenseId: string) => void;
  addWorkout: (input: NewWorkoutInput) => void;
  deleteWorkout: (workoutId: string) => void;
  adjustWater: (deltaMl: number) => void;
  adjustSteps: (deltaSteps: number) => void;
  setSteps: (steps: number) => void;
  updateGoals: (partial: Partial<TrackerGoals>) => void;
  resetDemoData: () => void;
  clearAllData: () => void;
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

function triggerLightHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TrackerState>(() => createDemoTrackerState());
  const [isHydrated, setIsHydrated] = useState(false);

  const todayKey = toDateKey();

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          const parsed = JSON.parse(raw) as TrackerState;
          if (parsed && Array.isArray(parsed.habits) && parsed.goals) {
            setState(parsed);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, isHydrated]);

  const toggleHabitDate = useCallback(
    (habitId: string, dateKey: string = toDateKey()) => {
      triggerLightHaptic();
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((habit) => {
          if (habit.id !== habitId) return habit;
          const exists = habit.completedDates.includes(dateKey);
          const completedDates = exists
            ? habit.completedDates.filter((d) => d !== dateKey)
            : [...habit.completedDates, dateKey];
          return { ...habit, completedDates };
        }),
      }));
    },
    [],
  );

  const addHabit = useCallback((input: NewHabitInput) => {
    triggerLightHaptic();
    const dateNow = toDateKey();
    const habit: Habit = {
      id: createId('hab'),
      title: input.title.trim(),
      emoji: input.emoji || '✨',
      category: input.category,
      targetPerWeek: Math.max(1, Math.min(7, input.targetPerWeek || 7)),
      completedDates: [],
      createdAt: dateNow,
    };
    setState((prev) => ({
      ...prev,
      habits: [habit, ...prev.habits],
    }));
  }, []);

  const deleteHabit = useCallback((habitId: string) => {
    triggerLightHaptic();
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
  }, []);

  const addExpense = useCallback((input: NewExpenseInput) => {
    triggerLightHaptic();
    const dateKey = input.date || toDateKey();
    const expense: Expense = {
      id: createId('exp'),
      title: input.title.trim(),
      amount: Math.max(0, Number(input.amount) || 0),
      category: input.category,
      date: dateKey,
      note: input.note?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      expenses: [expense, ...prev.expenses],
    }));
  }, []);

  const deleteExpense = useCallback((expenseId: string) => {
    triggerLightHaptic();
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== expenseId),
    }));
  }, []);

  const addWorkout = useCallback((input: NewWorkoutInput) => {
    triggerLightHaptic();
    const dateKey = input.date || toDateKey();
    const workout: Workout = {
      id: createId('wrk'),
      title: input.title.trim(),
      type: input.type,
      durationMinutes: Math.max(1, Math.round(input.durationMinutes)),
      calories: Math.max(0, Math.round(input.calories)),
      intensity: input.intensity,
      date: dateKey,
      note: input.note?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      workouts: [workout, ...prev.workouts],
    }));
  }, []);

  const deleteWorkout = useCallback((workoutId: string) => {
    triggerLightHaptic();
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== workoutId),
    }));
  }, []);

  const adjustWater = useCallback((deltaMl: number) => {
    triggerLightHaptic();
    const key = toDateKey();
    setState((prev) => {
      const current = prev.dailyFitness[key] ?? { date: key, steps: 0, waterMl: 0 };
      const nextWater = Math.max(0, current.waterMl + deltaMl);
      return {
        ...prev,
        dailyFitness: {
          ...prev.dailyFitness,
          [key]: { ...current, waterMl: nextWater },
        },
      };
    });
  }, []);

  const adjustSteps = useCallback((deltaSteps: number) => {
    triggerLightHaptic();
    const key = toDateKey();
    setState((prev) => {
      const current = prev.dailyFitness[key] ?? { date: key, steps: 0, waterMl: 0 };
      const nextSteps = Math.max(0, current.steps + deltaSteps);
      return {
        ...prev,
        dailyFitness: {
          ...prev.dailyFitness,
          [key]: { ...current, steps: nextSteps },
        },
      };
    });
  }, []);

  const setSteps = useCallback((steps: number) => {
    triggerLightHaptic();
    const key = toDateKey();
    setState((prev) => {
      const current = prev.dailyFitness[key] ?? { date: key, steps: 0, waterMl: 0 };
      return {
        ...prev,
        dailyFitness: {
          ...prev.dailyFitness,
          [key]: { ...current, steps: Math.max(0, Math.round(steps)) },
        },
      };
    });
  }, []);

  const updateGoals = useCallback((partial: Partial<TrackerGoals>) => {
    triggerLightHaptic();
    setState((prev) => ({
      ...prev,
      goals: {
        ...prev.goals,
        ...partial,
      },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    triggerLightHaptic();
    setState(createDemoTrackerState());
  }, []);

  const clearAllData = useCallback(() => {
    triggerLightHaptic();
    setState(createEmptyTrackerState());
  }, []);

  const todayFitness = useMemo<DailyFitnessLog>(
    () => state.dailyFitness[todayKey] ?? { date: todayKey, steps: 0, waterMl: 0 },
    [state.dailyFitness, todayKey],
  );

  const value = useMemo<TrackerContextValue>(
    () => ({
      state,
      isHydrated,
      todayKey,
      todayFitness,
      toggleHabitDate,
      addHabit,
      deleteHabit,
      addExpense,
      deleteExpense,
      addWorkout,
      deleteWorkout,
      adjustWater,
      adjustSteps,
      setSteps,
      updateGoals,
      resetDemoData,
      clearAllData,
    }),
    [
      state,
      isHydrated,
      todayKey,
      todayFitness,
      toggleHabitDate,
      addHabit,
      deleteHabit,
      addExpense,
      deleteExpense,
      addWorkout,
      deleteWorkout,
      adjustWater,
      adjustSteps,
      setSteps,
      updateGoals,
      resetDemoData,
      clearAllData,
    ],
  );

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker(): TrackerContextValue {
  const ctx = useContext(TrackerContext);
  if (!ctx) {
    throw new Error('useTracker must be used inside TrackerProvider');
  }
  return ctx;
}
