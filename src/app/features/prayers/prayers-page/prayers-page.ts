import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { InlineMessage } from '../../../shared/components/inline-message/inline-message';

import { Prayer as PrayerService } from '../../../core/services/prayer';
import { Quran as QuranService, PrayerPageRange } from '../../../core/services/quran';
import { PRAYER_NAMES, PrayerHistoryEntry, PrayerName } from '../../../core/models/prayer.model';
import { IsoDate } from '../../../core/models/common.model';
import { Clock } from '../../../core/services/clock';
import { formatTime, toIsoDate } from '../../../core/utils/date.util';
import { DayStrip } from '../../../shared/components/day-strip/day-strip';
import { QuranReaderDialog, QuranReaderDialogData } from '../quran-reader-dialog/quran-reader-dialog';

@Component({
  selector: 'app-prayers-page',
  imports: [RouterLink, TranslatePipe, MatButtonModule, MatIconModule, InlineMessage, DayStrip],
  templateUrl: './prayers-page.html',
  styleUrl: './prayers-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrayersPage {
  private readonly prayerService = inject(PrayerService);
  private readonly quranService = inject(QuranService);
  private readonly dialog = inject(MatDialog);
  private readonly clock = inject(Clock);

  readonly prayerNames = PRAYER_NAMES;
  readonly error = this.prayerService.error;

  // ------------------------------------------------------------ day selection

  readonly todayIsoDate = computed(() => toIsoDate(new Date(this.clock.now())));
  readonly selectedDate = signal<IsoDate>(this.todayIsoDate());
  readonly isSelectedToday = computed(() => this.selectedDate() === this.todayIsoDate());

  /** Times of the selected day; today's come live from the service. */
  readonly schedule = computed(() =>
    this.isSelectedToday() ? this.prayerService.schedule() : this.prayerService.scheduleFor(this.selectedDate()),
  );

  /** History of a past/future day; today's comes live from the service (shared with the dashboard). */
  private readonly otherDayHistory = signal<PrayerHistoryEntry[]>([]);
  readonly completionMap = computed(() => {
    if (this.isSelectedToday()) return this.prayerService.completionMap();
    return new Map(this.otherDayHistory().map((e) => [e.prayerName, e.completed]));
  });
  readonly nextPrayer = this.prayerService.nextPrayer;
  readonly countdownLabel = this.prayerService.countdownLabel;
  readonly quranProgress = this.quranService.progress;
  readonly pageRanges = signal<Partial<Record<PrayerName, PrayerPageRange>>>({});

  constructor() {
    void this.init();
  }

  private async init(): Promise<void> {
    await Promise.all([this.prayerService.loadToday(), this.quranService.init()]);
    await this.refreshPageRanges();
  }

  selectDay(date: IsoDate): void {
    this.selectedDate.set(date);
    this.pageRanges.set({});
    void this.reloadSelectedDay();
  }

  private async reloadSelectedDay(): Promise<void> {
    const date = this.selectedDate();
    if (date !== this.todayIsoDate()) {
      const history = await this.prayerService.historyForDate(date);
      if (date !== this.selectedDate()) return;
      this.otherDayHistory.set(history);
    }
    await this.refreshPageRanges();
  }

  private async refreshPageRanges(): Promise<void> {
    const date = this.selectedDate();
    const completed = new Set(this.prayerNames.filter((name) => this.isCompleted(name)));
    const ranges = await this.quranService.pageRangesForDate(date, completed);
    if (date === this.selectedDate()) this.pageRanges.set(ranges);
  }

  formattedTime(time: string): string {
    return formatTime(time);
  }

  isCompleted(name: PrayerName): boolean {
    return this.completionMap().get(name) ?? false;
  }

  pageRangeLabel(name: PrayerName): string | null {
    const range = this.pageRanges()[name];
    return range ? `${range.start}-${range.end}` : null;
  }

  /**
   * Tapping an incomplete prayer opens the Quran reader first — completion
   * (and the page award) happens when the user finishes reading and taps
   * "Mark as Read & Prayed" inside the dialog. Tapping an already-completed
   * prayer just un-marks it directly; there's nothing to read when undoing.
   */
  async toggle(name: PrayerName): Promise<void> {
    if (this.isCompleted(name)) {
      await this.prayerService.toggleCompletionForDate(this.selectedDate(), name, true);
      await this.reloadSelectedDay();
    } else {
      this.openReader(name);
    }
  }

  openReader(name: PrayerName): void {
    const range = this.pageRanges()[name];
    if (!range) return;

    const data: QuranReaderDialogData = {
      pages: this.quranService.expandRange(range),
      prayerName: name,
      alreadyCompleted: this.isCompleted(name),
      date: this.selectedDate(),
    };
    const ref = this.dialog.open(QuranReaderDialog, { data, maxWidth: '95vw' });
    ref.afterClosed().subscribe((markedAsPrayed) => {
      if (markedAsPrayed) {
        void this.reloadSelectedDay();
      }
    });
  }

  quranRangeLabel(): string {
    return this.quranService.currentRangeLabel();
  }
}
