import { Service, computed, inject, signal } from '@angular/core';
import { SettingsStore } from './settings-store';
import { Clock } from './clock';
import { PrayerHistoryRepository } from '../data/repositories/prayer-history-repository';
import { Quran } from './quran';
import { DailyPrayerSchedule, PRAYER_NAMES, PrayerHistoryEntry, PrayerName } from '../models/prayer.model';
import { countdownToTime, minutesSinceMidnight, parseHHmmToMinutes, toIsoDate, todayIso } from '../utils/date.util';
import { calculatePrayerTimes } from '../utils/prayer-times.util';

@Service()
export class Prayer {
  private readonly settingsStore = inject(SettingsStore);
  private readonly prayerHistoryRepository = inject(PrayerHistoryRepository);
  private readonly quran = inject(Quran);
  private readonly clock = inject(Clock);

  /**
   * Today's times, calculated locally. Being a computed of the clock and the saved
   * settings, it rolls over at midnight and follows location/method changes on its own.
   */
  readonly schedule = computed<DailyPrayerSchedule | null>(() => {
    const { location, prayerMethod, madhab } = this.settingsStore.settings();
    if (!location) return null;
    const date = toIsoDate(new Date(this.clock.now()));
    return { date, times: calculatePrayerTimes(location, date, { method: prayerMethod, madhab }) };
  });
  readonly todayHistory = signal<PrayerHistoryEntry[]>([]);
  readonly error = computed<'no-location' | null>(() =>
    this.settingsStore.settings().location ? null : 'no-location',
  );

  readonly completionMap = computed(() => {
    const map = new Map<PrayerName, boolean>();
    for (const entry of this.todayHistory()) {
      map.set(entry.prayerName, entry.completed);
    }
    return map;
  });

  readonly nextPrayer = computed<{ name: PrayerName; time: string } | null>(() => {
    const schedule = this.schedule();
    if (!schedule) return null;
    const nowMinutes = minutesSinceMidnight(new Date(this.clock.now()));
    for (const name of PRAYER_NAMES) {
      const time = schedule.times[name];
      if (parseHHmmToMinutes(time) >= nowMinutes) {
        return { name, time };
      }
    }
    return { name: PRAYER_NAMES[0], time: schedule.times[PRAYER_NAMES[0]] };
  });

  /** "Xh Ym" until `nextPrayer`, ticking live off the shared clock. */
  readonly countdownLabel = computed(() => {
    const next = this.nextPrayer();
    return next ? countdownToTime(next.time, this.clock.now()) : '';
  });

  async loadToday(): Promise<void> {
    this.todayHistory.set(await this.prayerHistoryRepository.getForDate(todayIso()));
  }

  async toggleCompletion(prayerName: PrayerName): Promise<void> {
    const date = todayIso();
    const wasCompleted = this.completionMap().get(prayerName) ?? false;
    const scheduledTime = this.schedule()?.times[prayerName] ?? null;
    const entry = await this.prayerHistoryRepository.setCompletion(date, prayerName, !wasCompleted, scheduledTime);

    const updated = this.todayHistory().filter((e) => e.prayerName !== prayerName);
    updated.push(entry);
    this.todayHistory.set(updated);

    if (!wasCompleted) {
      await this.quran.awardPagesForPrayer(date, prayerName);
    } else {
      await this.quran.revokePagesForPrayer(date, prayerName);
    }
  }
}
