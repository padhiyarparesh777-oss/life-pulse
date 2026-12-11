import { TrackerState } from '../types/tracker';
import { offsetDateKey, toDateKey } from '../utils/date';

/**
 * Builds realistic initial demo data anchored to the user's current local date.
 */
export function createDemoTrackerState(now: Date = new Date()): TrackerState {
  const today = toDateKey(now);
  const d1 = offsetDateKey(-1, now);
  const d2 = offsetDateKey(-2, now);
  const d3 = offsetDateKey(-3, now);
  const d4 = offsetDateKey(-4, now);
  const d5 = offsetDateKey(-5, now);
  const d6 = offsetDateKey(-6, now);

  return {
    habits: [
      {
        id: 'hab_hydrate',
        title: 'Morning Hydration',
        emoji: '💧',
        category: 'health',
        targetPerWeek: 7,
        completedDates: [d6, d5, d4, d3, d2, d1, today],
        createdAt: d6,
      },
      {
        id: 'hab_read',
        title: 'Read 20 Minutes',
        emoji: '📚',
        category: 'mind',
        targetPerWeek: 5,
        completedDates: [d5, d4, d2, d1],
        createdAt: d6,
      },
      {
        id: 'hab_deepwork',
        title: '90m Deep Focus',
        emoji: '🎯',
        category: 'work',
        targetPerWeek: 5,
        completedDates: [d6, d4, d3, d1, today],
        createdAt: d6,
      },
      {
        id: 'hab_walk',
        title: 'Evening Walk',
        emoji: '🌙',
        category: 'lifestyle',
        targetPerWeek: 6,
        completedDates: [d6, d5, d3, d2, d1],
        createdAt: d6,
      },
    ],
    expenses: [
      {
        id: 'exp_1',
        title: 'Fresh Groceries',
        amount: 42.5,
        category: 'Food',
        date: today,
        note: 'Produce & snacks',
        createdAt: today,
      },
      {
        id: 'exp_2',
        title: 'Specialty Coffee',
        amount: 4.8,
        category: 'Food',
        date: today,
        createdAt: today,
      },
      {
        id: 'exp_3',
        title: 'Metro Pass Top-Up',
        amount: 20,
        category: 'Transport',
        date: d1,
        createdAt: d1,
      },
      {
        id: 'exp_4',
        title: 'Cloud & Music',
        amount: 14.99,
        category: 'Bills',
        date: d2,
        createdAt: d2,
      },
      {
        id: 'exp_5',
        title: 'Running Socks',
        amount: 18,
        category: 'Shopping',
        date: d3,
        createdAt: d3,
      },
      {
        id: 'exp_6',
        title: 'Dinner Out',
        amount: 34,
        category: 'Fun',
        date: d4,
        createdAt: d4,
      },
      {
        id: 'exp_7',
        title: 'Vitamins',
        amount: 22.5,
        category: 'Health',
        date: d5,
        createdAt: d5,
      },
    ],
    workouts: [
      {
        id: 'wrk_1',
        title: 'Morning 5K Tempo',
        type: 'Running',
        durationMinutes: 28,
        calories: 270,
        intensity: 'High',
        date: today,
        note: 'Felt strong on final km',
        createdAt: today,
      },
      {
        id: 'wrk_2',
        title: 'Upper Body Push/Pull',
        type: 'Strength',
        durationMinutes: 45,
        calories: 270,
        intensity: 'Moderate',
        date: d1,
        createdAt: d1,
      },
      {
        id: 'wrk_3',
        title: 'Mobility & Stretch',
        type: 'Yoga',
        durationMinutes: 25,
        calories: 80,
        intensity: 'Low',
        date: d3,
        createdAt: d3,
      },
      {
        id: 'wrk_4',
        title: 'Zone 2 Spin Ride',
        type: 'Cycling',
        durationMinutes: 40,
        calories: 300,
        intensity: 'Moderate',
        date: d5,
        createdAt: d5,
      },
    ],
    dailyFitness: {
      [today]: {
        date: today,
        steps: 6840,
        waterMl: 1500,
      },
      [d1]: {
        date: d1,
        steps: 9420,
        waterMl: 2250,
      },
      [d2]: {
        date: d2,
        steps: 7310,
        waterMl: 2000,
      },
    },
    goals: {
      monthlyBudget: 1200,
      currencySymbol: '$',
      dailyStepsGoal: 9000,
      dailyWaterGoalMl: 2500,
      weeklyWorkoutMinutesGoal: 180,
    },
  };
}

export function createEmptyTrackerState(): TrackerState {
  return {
    habits: [],
    expenses: [],
    workouts: [],
    dailyFitness: {},
    goals: {
      monthlyBudget: 1200,
      currencySymbol: '$',
      dailyStepsGoal: 9000,
      dailyWaterGoalMl: 2500,
      weeklyWorkoutMinutesGoal: 180,
    },
  };
}
