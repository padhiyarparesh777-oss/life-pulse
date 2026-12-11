export type TabRoute = 'dashboard' | 'habits' | 'expenses' | 'fitness';

export type HabitCategory = 'health' | 'mind' | 'work' | 'lifestyle';

export interface Habit {
  id: string;
  title: string;
  emoji: string;
  category: HabitCategory;
  targetPerWeek: number;
  /** Local ISO date strings in YYYY-MM-DD format. */
  completedDates: string[];
  createdAt: string;
}

export type ExpenseCategory =
  | 'Food'
  | 'Transport'
  | 'Bills'
  | 'Shopping'
  | 'Health'
  | 'Fun';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  /** Local ISO date string in YYYY-MM-DD format. */
  date: string;
  note?: string;
  createdAt: string;
}

export type WorkoutType =
  | 'Running'
  | 'Strength'
  | 'Cycling'
  | 'Yoga'
  | 'HIIT'
  | 'Walking';

export type WorkoutIntensity = 'Low' | 'Moderate' | 'High';

export interface Workout {
  id: string;
  title: string;
  type: WorkoutType;
  durationMinutes: number;
  calories: number;
  intensity: WorkoutIntensity;
  /** Local ISO date string in YYYY-MM-DD format. */
  date: string;
  note?: string;
  createdAt: string;
}

export interface DailyFitnessLog {
  /** Local ISO date string in YYYY-MM-DD format. */
  date: string;
  steps: number;
  waterMl: number;
}

export interface TrackerGoals {
  monthlyBudget: number;
  currencySymbol: string;
  dailyStepsGoal: number;
  dailyWaterGoalMl: number;
  weeklyWorkoutMinutesGoal: number;
}

export interface TrackerState {
  habits: Habit[];
  expenses: Expense[];
  workouts: Workout[];
  dailyFitness: Record<string, DailyFitnessLog>;
  goals: TrackerGoals;
}
