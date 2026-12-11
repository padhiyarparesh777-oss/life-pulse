/**
 * Local date helpers using YYYY-MM-DD keys to avoid UTC timezone drift.
 */

export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function offsetDateKey(daysOffset: number, base: Date = new Date()): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + daysOffset);
  return toDateKey(d);
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function getLastNDays(count: number, base: Date = new Date()): string[] {
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    result.push(offsetDateKey(-i, base));
  }
  return result;
}

export function getDayShortLabel(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);
}

export function formatReadableDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function getGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function isSameMonth(dateKey: string, referenceKey: string): boolean {
  return dateKey.slice(0, 7) === referenceKey.slice(0, 7);
}

/**
 * Computes current streak (counting from today, or from yesterday if today isn't checked yet)
 * and all-time best streak from a list of YYYY-MM-DD keys.
 */
export function computeHabitStreaks(
  completedDates: string[],
  todayKey: string = toDateKey(),
): { current: number; best: number } {
  if (completedDates.length === 0) {
    return { current: 0, best: 0 };
  }

  const completedSet = new Set(completedDates);
  const yesterdayKey = offsetDateKey(-1, parseDateKey(todayKey));

  let current = 0;
  if (completedSet.has(todayKey) || completedSet.has(yesterdayKey)) {
    let cursor = completedSet.has(todayKey) ? todayKey : yesterdayKey;
    while (completedSet.has(cursor)) {
      current += 1;
      cursor = offsetDateKey(-1, parseDateKey(cursor));
    }
  }

  const sortedUnique = Array.from(completedSet).sort();
  let best = 0;
  let run = 0;
  let prevKey: string | null = null;

  for (const key of sortedUnique) {
    if (prevKey && offsetDateKey(1, parseDateKey(prevKey)) === key) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prevKey = key;
  }

  return { current, best };
}
