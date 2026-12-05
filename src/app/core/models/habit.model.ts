import dayjs from 'dayjs';
import { HabitCategory, IsoDate, WeekDay } from './common.model';

export type HabitRepeatMode = 'weekdays' | 'interval';

export interface Habit {
  id?: number;
  title: string;
  icon: string;
  color: string;
  category: HabitCategory;
  customCategoryId?: number | null;
  schedule: WeekDay[];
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

export function everyNDaysKey(days: number): string {
  if (days === 2) return 'habits.everyTwoDays';
  return days >= 11 ? 'habits.everyNDaysMany' : 'habits.everyNDays';
}

export function isHabitDueOn(habit: Habit, date: IsoDate): boolean {
  if (habit.repeatMode === 'interval' && habit.intervalDays && habit.intervalDays > 1) {
    const start = habit.intervalStart ?? habit.createdAt.slice(0, 10);
    const diff = dayjs(date).diff(dayjs(start), 'day');
    return diff >= 0 && diff % habit.intervalDays === 0;
  }
  return habit.schedule.includes(dayjs(date).day() as WeekDay);
}
