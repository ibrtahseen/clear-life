import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import dayjs from 'dayjs';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { IsoDate } from '../../../core/models/common.model';
import { I18n } from '../../../core/services/i18n';
import { SettingsStore } from '../../../core/services/settings-store';
import { isoRange, startOfWeek } from '../../../core/utils/date.util';

/**
 * A week of day buttons with previous/next-week arrows and a "Today" shortcut. The week
 * follows the selected date, so any past or future day can be reached.
 */
@Component({
  selector: 'app-day-strip',
  imports: [TranslatePipe, MatButtonModule, MatIconModule],
  templateUrl: './day-strip.html',
  styleUrl: './day-strip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayStrip {
  private readonly settingsStore = inject(SettingsStore);
  private readonly translate = inject(TranslateService);
  private readonly i18n = inject(I18n);

  readonly selected = input.required<IsoDate>();
  readonly today = input.required<IsoDate>();
  readonly selectedChange = output<IsoDate>();

  readonly weekDates = computed<IsoDate[]>(() => {
    const start = startOfWeek(dayjs(this.selected()).toDate(), this.settingsStore.settings().firstDayOfWeek);
    return isoRange(start, start.add(6, 'day'));
  });

  /** e.g. "Dec 5 – 11, 2026" in the current language. */
  readonly rangeLabel = computed(() => {
    const dates = this.weekDates();
    const locale = this.i18n.language() === 'ar' ? 'ar-IQ-u-nu-latn' : 'en';
    const format = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' });
    return format.formatRange(dayjs(dates[0]).toDate(), dayjs(dates[dates.length - 1]).toDate());
  });

  weekdayLabel(date: IsoDate): string {
    return this.translate.instant(`habits.weekdayShort.${dayjs(date).day()}`);
  }

  dayNumber(date: IsoDate): number {
    return dayjs(date).date();
  }

  select(date: IsoDate): void {
    if (date !== this.selected()) this.selectedChange.emit(date);
  }

  /** Same weekday, one week back or forward. */
  shiftWeek(delta: 1 | -1): void {
    this.select(dayjs(this.selected()).add(delta * 7, 'day').format('YYYY-MM-DD'));
  }
}
