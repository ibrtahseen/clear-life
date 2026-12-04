import { IsoDate } from './common.model';

export type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export const PRAYER_NAMES: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

/** Calculation methods offered in Settings — `adhan` presets plus Jafari (custom parameters). */
export const PRAYER_METHODS = [
  'MuslimWorldLeague',
  'UmmAlQura',
  'Egyptian',
  'Karachi',
  'Jafari',
  'Tehran',
  'Dubai',
  'Kuwait',
  'Qatar',
  'Turkey',
  'Singapore',
  'NorthAmerica',
  'MoonsightingCommittee',
] as const;
export type PrayerMethod = (typeof PRAYER_METHODS)[number];

/** Affects Asr only: Hanafi starts it when shadows reach twice an object's length. */
export const MADHABS = ['shafi', 'hanafi'] as const;
export type Madhab = (typeof MADHABS)[number];

export interface DailyPrayerSchedule {
  date: IsoDate;
  times: Record<PrayerName, string>;
}

export interface PrayerHistoryEntry {
  id?: number;
  date: IsoDate;
  prayerName: PrayerName;
  completed: boolean;
  scheduledTime: string | null;
  completedAt: string | null;
}
