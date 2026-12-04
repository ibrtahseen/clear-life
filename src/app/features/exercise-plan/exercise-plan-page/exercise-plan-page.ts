import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import dayjs from 'dayjs';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { I18n } from '../../../core/services/i18n';
import { Theme } from '../../../core/services/theme';
import { SettingsStore } from '../../../core/services/settings-store';
import { ExercisePlan, sessionProgress } from '../../../core/services/exercise-plan';
import { IsoDate, WeekDay } from '../../../core/models/common.model';
import { isoRange, startOfWeek } from '../../../core/utils/date.util';
import { Confirm } from '../../../shared/services/confirm';
import { PlanExercise, Text, blocksForDay, localize, videoSearchUrl } from '../../../core/data/exercise-plan.data';
import { NutritionPlan } from '../nutrition-plan/nutrition-plan';

const VIEWS = ['session', 'nutrition', 'guide'] as const;
type View = (typeof VIEWS)[number];

/**
 * The neck & lower-back plan as a daily session: the plan's weekly schedule picks the
 * blocks for the selected day, exercises are ticked off (today only, via the shared
 * ExercisePlan service) and gym lifts get a rest timer. The original illustrated document is
 * still available under the "Full guide" tab.
 */
@Component({
  selector: 'app-exercise-plan-page',
  imports: [TranslatePipe, MatButtonModule, MatIconModule, NutritionPlan],
  templateUrl: './exercise-plan-page.html',
  styleUrl: './exercise-plan-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExercisePlanPage {
  private readonly i18n = inject(I18n);
  private readonly theme = inject(Theme);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly settingsStore = inject(SettingsStore);
  private readonly plan = inject(ExercisePlan);
  private readonly confirm = inject(Confirm);
  private readonly translate = inject(TranslateService);

  readonly views = VIEWS;
  readonly view = signal<View>(this.initialView());

  // ------------------------------------------------------------ day selection

  readonly todayIsoDate = this.plan.todayIso;
  readonly selectedDate = signal<IsoDate>(this.todayIsoDate());
  readonly isSelectedToday = computed(() => this.selectedDate() === this.todayIsoDate());

  readonly weekDates = computed<IsoDate[]>(() => {
    // Follows the selected day, so jumping to next week's session moves the strip with it.
    const start = startOfWeek(dayjs(this.selectedDate()).toDate(), this.settingsStore.settings().firstDayOfWeek);
    return isoRange(start, start.add(6, 'day'));
  });

  readonly blocks = computed(() => blocksForDay(dayjs(this.selectedDate()).day() as WeekDay));

  /** On a rest day, the next date (within a week) that has a session. */
  readonly nextSessionDate = computed<IsoDate | null>(() => {
    const from = dayjs(this.selectedDate());
    for (let i = 1; i <= 7; i++) {
      const day = from.add(i, 'day');
      if (blocksForDay(day.day() as WeekDay).length > 0) return day.format('YYYY-MM-DD');
    }
    return null;
  });

  // ------------------------------------------------------------ completion

  /** Done ids of a past/future day; today's come live from the service. */
  private readonly otherDayDoneIds = signal<ReadonlySet<string>>(new Set());
  private readonly doneIds = computed(() =>
    this.isSelectedToday() ? this.plan.todayDoneIds() : this.otherDayDoneIds(),
  );
  readonly progress = computed(() => sessionProgress(this.blocks(), this.doneIds()));

  // ------------------------------------------------------------ rest timer

  private restTimerId: ReturnType<typeof setInterval> | null = null;
  readonly restRemaining = signal(0);
  readonly restLabel = computed(() => {
    const s = this.restRemaining();
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });

  // ------------------------------------------------------------ plan habits

  readonly planHabitsAdded = this.plan.planHabitsAdded;
  readonly addingHabits = signal(false);

  // ------------------------------------------------------------ full guide

  readonly guideUrl = computed(() => {
    const lang = this.i18n.language() === 'ar' ? 'ar' : 'en';
    const theme = this.theme.isDark() ? 'dark' : 'light';
    return this.sanitizer.bypassSecurityTrustResourceUrl(`assets/plans/neck-back-${lang}.html?theme=${theme}`);
  });

  constructor() {
    void this.plan.init();
    inject(DestroyRef).onDestroy(() => this.stopRest());
  }

  /** `?tab=nutrition` (used by the Settings link) opens straight onto that tab. */
  private initialView(): View {
    const tab = inject(ActivatedRoute).snapshot.queryParamMap.get('tab');
    return VIEWS.find((v) => v === tab) ?? 'session';
  }

  /** Picks the current-language string of a bilingual plan text. */
  tx(text: Text): string {
    return localize(text, this.i18n.language());
  }

  videoUrl(exercise: PlanExercise): string {
    return videoSearchUrl(exercise);
  }

  weekdayLabel(date: IsoDate): string {
    return this.translate.instant(`habits.weekdayShort.${dayjs(date).day()}`);
  }

  dayNumber(date: IsoDate): number {
    return dayjs(date).date();
  }

  selectDay(date: IsoDate): void {
    this.selectedDate.set(date);
    if (!this.isSelectedToday()) void this.loadOtherDay(date);
  }

  private async loadOtherDay(date: IsoDate): Promise<void> {
    const ids = await this.plan.doneIdsFor(date);
    if (date === this.selectedDate()) this.otherDayDoneIds.set(ids);
  }

  isDone(exercise: PlanExercise): boolean {
    return this.doneIds().has(exercise.id);
  }

  /** Like habits, only today's session can be ticked off — other days are view-only. */
  async toggle(exercise: PlanExercise): Promise<void> {
    if (this.isSelectedToday()) await this.plan.toggleToday(exercise);
  }

  startRest(seconds: number): void {
    this.stopRest();
    this.restRemaining.set(seconds);
    this.restTimerId = setInterval(() => {
      const left = this.restRemaining() - 1;
      this.restRemaining.set(Math.max(0, left));
      if (left <= 0) {
        this.stopRest();
        navigator.vibrate?.(300);
      }
    }, 1000);
  }

  stopRest(): void {
    if (this.restTimerId !== null) clearInterval(this.restTimerId);
    this.restTimerId = null;
    this.restRemaining.set(0);
  }

  async addPlanHabits(): Promise<void> {
    const confirmed = await this.confirm.ask({
      header: this.translate.instant('exercisePlan.addHabitsHeader'),
      message: this.translate.instant('exercisePlan.addHabitsMessage'),
    });
    if (!confirmed) return;

    this.addingHabits.set(true);
    try {
      await this.plan.addPlanHabits();
    } finally {
      this.addingHabits.set(false);
    }
  }
}
