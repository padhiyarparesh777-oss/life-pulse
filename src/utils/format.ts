import { WorkoutIntensity, WorkoutType } from '../types/tracker';

export function formatCurrency(amount: number, symbol = '$'): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString(undefined, {
    minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export function formatCompactNumber(value: number): string {
  return value.toLocaleString();
}

export function clampPercent(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

const MET_BY_TYPE: Record<WorkoutType, number> = {
  Running: 9.5,
  Strength: 6.0,
  Cycling: 7.5,
  Yoga: 3.2,
  HIIT: 10.5,
  Walking: 4.0,
};

const INTENSITY_MULTIPLIER: Record<WorkoutIntensity, number> = {
  Low: 0.8,
  Moderate: 1.0,
  High: 1.25,
};

export function estimateCalories(
  type: WorkoutType,
  durationMinutes: number,
  intensity: WorkoutIntensity,
): number {
  const met = MET_BY_TYPE[type] ?? 5;
  const mult = INTENSITY_MULTIPLIER[intensity] ?? 1;
  return Math.max(10, Math.round(met * mult * durationMinutes));
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
