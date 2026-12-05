import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import dayjs from 'dayjs';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { I18n } from '../../../core/services/i18n';
import { SettingsStore } from '../../../core/services/settings-store';
import { ExercisePlan, sessionProgress } from '../../../core/services/exercise-plan';
import { IsoDate, WeekDay } from '../../../core/models/common.model';
import { startOfWeek, toIsoDate } from '../../../core/utils/date.util';
import { Confirm } from '../../../shared/services/confirm';
import {
  PLAN_DAYS,
  PLAN_INTRO,
  PLAN_RULES,
  PLAN_WEEKS,
  PlanExercise,
  Text,
  blocksForDay,
  doseForWeek,
  localize,
  phaseForWeek,
  videoSearchUrl,
} from '../../../core/data/exercise-plan.data';
import { NutritionPlan } from '../nutrition-plan/nutrition-plan';
import { EXERCISE_TIPS } from '../../../core/data/exercise-tips.data';
import { DayStrip } from '../../../shared/components/day-strip/day-strip';

const VIEWS = ['session', 'tips', 'nutrition'] as const;
type View = (typeof VIEWS)[number];

@Component({
  selector: 'app-exercise-plan-page',
  imports: [TranslatePipe, MatButtonModule, MatIconModule, NutritionPlan, DayStrip],
  templateUrl: './exercise-plan-page.html',
  styleUrl: './exercise-plan-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExercisePlanPage {
  private readonly i18n = inject(I18n);
  private readonly settingsStore = inject(SettingsStore);
  private readonly plan = inject(ExercisePlan);
  private readonly confirm = inject(Confirm);
  private readonly translate = inject(TranslateService);

  readonly views = VIEWS;
  readonly tips = EXERCISE_TIPS;
  readonly view = signal<View>(this.initialView());

  readonly todayIsoDate = this.plan.todayIso;
  readonly selectedDate = signal<IsoDate>(this.todayIsoDate());
  readonly isSelectedToday = computed(() => this.selectedDate() === this.todayIsoDate());

  readonly blocks = computed(() => blocksForDay(dayjs(this.selectedDate()).day() as WeekDay));
  readonly dayInfo = computed(() => PLAN_DAYS[dayjs(this.selectedDate()).day() as WeekDay]);

  readonly planWeeks = PLAN_WEEKS;
  readonly intro = PLAN_INTRO;
  readonly rules = PLAN_RULES;

  private readonly planStart = computed(
    () =>
      this.settingsStore.settings().planStartDate ??
      toIsoDate(startOfWeek(dayjs(this.todayIsoDate()).toDate(), this.settingsStore.settings().firstDayOfWeek)),
  );

  readonly week = computed(() => Math.max(1, Math.floor(dayjs(this.selectedDate()).diff(this.planStart(), 'day') / 7) + 1));
  readonly phase = computed(() => phaseForWeek(this.week()));

  readonly nextSessionDate = computed<IsoDate | null>(() => {
    const from = dayjs(this.selectedDate());
    for (let i = 1; i <= 7; i++) {
      const day = from.add(i, 'day');
      if (blocksForDay(day.day() as WeekDay).length > 0) return day.format('YYYY-MM-DD');
    }
    return null;
  });

  private readonly otherDayDoneIds = signal<ReadonlySet<string>>(new Set());
  private readonly doneIds = computed(() =>
    this.isSelectedToday() ? this.plan.todayDoneIds() : this.otherDayDoneIds(),
  );
  readonly progress = computed(() => sessionProgress(this.blocks(), this.doneIds()));

  private restTimerId: ReturnType<typeof setInterval> | null = null;
  readonly restRemaining = signal(0);
  readonly restLabel = computed(() => {
    const s = this.restRemaining();
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });

  readonly planHabitsAdded = this.plan.planHabitsAdded;
  readonly addingHabits = signal(false);

  constructor() {
    void this.plan.init();
    effect(() => {
      if (this.settingsStore.ready() && this.settingsStore.settings().planStartDate === null) {
        void this.settingsStore.update({ planStartDate: this.planStart() });
      }
    });
    inject(DestroyRef).onDestroy(() => this.stopRest());
  }

  private initialView(): View {
    const tab = inject(ActivatedRoute).snapshot.queryParamMap.get('tab');
    return VIEWS.find((v) => v === tab) ?? 'session';
  }

  tx(text: Text): string {
    return localize(text, this.i18n.language());
  }

  dose(exercise: PlanExercise): string {
    return this.tx(doseForWeek(exercise, this.week()));
  }

  async shiftWeek(delta: 1 | -1): Promise<void> {
    if (delta === -1 && this.week() <= 1) return;
    const start = dayjs(this.planStart()).subtract(delta * 7, 'day');
    await this.settingsStore.update({ planStartDate: toIsoDate(start) });
  }

  async restartPlan(): Promise<void> {
    const confirmed = await this.confirm.ask({
      header: this.translate.instant('exercisePlan.restartHeader'),
      message: this.translate.instant('exercisePlan.restartMessage'),
    });
    if (!confirmed) return;
    const start = startOfWeek(dayjs(this.todayIsoDate()).toDate(), this.settingsStore.settings().firstDayOfWeek);
    await this.settingsStore.update({ planStartDate: toIsoDate(start) });
  }

  videoUrl(exercise: PlanExercise): string {
    return videoSearchUrl(exercise);
  }

  weekdayLabel(date: IsoDate): string {
    return this.translate.instant(`habits.weekdayShort.${dayjs(date).day()}`);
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

  async toggle(exercise: PlanExercise): Promise<void> {
    const date = this.selectedDate();
    const after = await this.plan.toggle(date, exercise, this.doneIds());
    if (date !== this.todayIsoDate() && date === this.selectedDate()) this.otherDayDoneIds.set(after);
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
