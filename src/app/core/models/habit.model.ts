import dayjs from 'dayjs';
import { HabitCategory, IsoDate, WeekDay } from './common.model';

/**
 * How a habit repeats:
 * - `weekdays`: on the weekdays listed in `schedule` (the original behaviour).
 * - `interval`: once every `intervalDays` days, counted from `intervalStart`
 *   (e.g. every 2 days = every other day, every 3 days = once in three days).
 */
export type HabitRepeatMode = 'weekdays' | 'interval';

export interface Habit {
  id?: number;
  title: string;
  icon: string;
  color: string;
  category: HabitCategory;
  customCategoryId?: number | null;
  schedule: WeekDay[];
  /** Missing on habits created before interval support — treated as `weekdays`. */
  repeatMode?: HabitRepeatMode;
  intervalDays?: number | null;
  intervalStart?: IsoDate | null;
  reminderTime: string | null;
  archived: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface HabitHistoryEntry {
  id?: number;
  habitId: number;
  date: IsoDate;
  completed: boolean;
  completedAt: string | null;
}

/**
 * Translation key for "every N days". Arabic needs a dual (كل يومين) and a different
 * counted noun from 11 up (كل 11 يومًا), which a single {{count}} string can't express.
 */
export function everyNDaysKey(days: number): string {
  if (days === 2) return 'habits.everyTwoDays';
  return days >= 11 ? 'habits.everyNDaysMany' : 'habits.everyNDays';
}

/** True when the habit's repeat rule puts it on `date` (ignores creation/archive state). */
export function isHabitDueOn(habit: Habit, date: IsoDate): boolean {
  if (habit.repeatMode === 'interval' && habit.intervalDays && habit.intervalDays > 1) {
    const start = habit.intervalStart ?? habit.createdAt.slice(0, 10);
    const diff = dayjs(date).diff(dayjs(start), 'day');
    return diff >= 0 && diff % habit.intervalDays === 0;
  }
  return habit.schedule.includes(dayjs(date).day() as WeekDay);
}
