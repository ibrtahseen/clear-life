import dayjs, { Dayjs } from 'dayjs';
import { IsoDate, WeekDay } from '../models/common.model';

export function toIsoDate(date: Dayjs | Date = new Date()): IsoDate {
  return dayjs(date).format('YYYY-MM-DD');
}

export function todayIso(): IsoDate {
  return toIsoDate();
}

export function startOfWeek(date: Dayjs | Date, firstDayOfWeek: WeekDay): Dayjs {
  const d = dayjs(date);
  const diff = (d.day() - firstDayOfWeek + 7) % 7;
  return d.subtract(diff, 'day').startOf('day');
}

export function endOfWeek(date: Dayjs | Date, firstDayOfWeek: WeekDay): Dayjs {
  return startOfWeek(date, firstDayOfWeek).add(6, 'day').endOf('day');
}

export function isoRange(start: Dayjs, end: Dayjs): IsoDate[] {
  const days: IsoDate[] = [];
  let cursor = start.startOf('day');
  const last = end.startOf('day');
  while (cursor.isBefore(last) || cursor.isSame(last)) {
    days.push(toIsoDate(cursor));
    cursor = cursor.add(1, 'day');
  }
  return days;
}

export function formatTime(isoTimeOrHHmm: string): string {
  const parsed = isoTimeOrHHmm.includes('T') ? dayjs(isoTimeOrHHmm) : dayjs(`2000-01-01T${isoTimeOrHHmm}`);
  return parsed.format('h:mm A');
}

export function parseHHmmToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function minutesSinceMidnight(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

function formatHoursMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function formatDuration(totalSeconds: number): string {
  return formatHoursMinutes(Math.round(totalSeconds / 60));
}

export function countdownToTime(time: string, now: number): string {
  const [h, m] = time.split(':').map(Number);
  const target = new Date(now);
  target.setHours(h, m, 0, 0);
  if (target.getTime() < now) {
    target.setDate(target.getDate() + 1);
  }
  const diffMs = target.getTime() - now;
  return formatHoursMinutes(Math.max(0, Math.round(diffMs / 60000)));
}
