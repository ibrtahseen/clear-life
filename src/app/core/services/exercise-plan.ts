import { Service, computed, inject, signal } from '@angular/core';
import dayjs from 'dayjs';
import { ExerciseLogRepository } from '../data/repositories/exercise-log-repository';
import {
  PLAN_HABITS,
  PlanBlock,
  PlanExercise,
  PlanHabitTemplate,
  blocksForDay,
  exerciseIdsOf,
} from '../data/exercise-plan.data';
import { CATEGORY_PRESET_META } from '../models/category.model';
import { IsoDate, WeekDay } from '../models/common.model';
import { Habit as HabitModel } from '../models/habit.model';
import { toIsoDate } from '../utils/date.util';
import { Clock } from './clock';
import { Habit } from './habit';
import { I18n } from './i18n';

export interface SessionProgress {
  done: number;
  total: number;
  percent: number;
}

export function sessionProgress(blocks: PlanBlock[], doneIds: ReadonlySet<string>): SessionProgress {
  const ids = [...exerciseIdsOf(blocks)];
  const done = ids.filter((id) => doneIds.has(id)).length;
  return { done, total: ids.length, percent: ids.length === 0 ? 0 : Math.round((done / ids.length) * 100) };
}

/**
 * Today's state of the exercise plan, shared by the plan page and the dashboard card:
 * which exercises are ticked off, ticking them, and keeping the linked plan habits in step.
 */
@Service()
export class ExercisePlan {
  private readonly exerciseLog = inject(ExerciseLogRepository);
  private readonly habitService = inject(Habit);
  private readonly i18n = inject(I18n);
  private readonly clock = inject(Clock);

  readonly todayIso = computed(() => toIsoDate(new Date(this.clock.now())));
  readonly todayBlocks = computed(() => blocksForDay(dayjs(this.todayIso()).day() as WeekDay));
  readonly todayDoneIds = signal<ReadonlySet<string>>(new Set());
  readonly todayProgress = computed(() => sessionProgress(this.todayBlocks(), this.todayDoneIds()));

  /** True once every plan habit exists as an active habit. */
  readonly planHabitsAdded = computed(() => PLAN_HABITS.every((t) => this.linkedHabit(t)));

  async init(): Promise<void> {
    await Promise.all([this.loadToday(), this.habitService.init()]);
  }

  async loadToday(): Promise<void> {
    this.todayDoneIds.set(await this.doneIdsFor(this.todayIso()));
  }

  async doneIdsFor(date: IsoDate): Promise<Set<string>> {
    const entries = await this.exerciseLog.getForDate(date);
    return new Set(entries.map((e) => e.exerciseId));
  }

  async toggleToday(exercise: PlanExercise): Promise<void> {
    await this.toggle(this.todayIso(), exercise, this.todayDoneIds());
  }

  /**
   * Ticks or unticks an exercise on any day, past or future. `before` is that day's current
   * done ids; the updated set is returned (and mirrored into today's state when it's today).
   */
  async toggle(date: IsoDate, exercise: PlanExercise, before: ReadonlySet<string>): Promise<Set<string>> {
    const after = new Set(before);
    const completed = !before.has(exercise.id);
    if (completed) after.add(exercise.id);
    else after.delete(exercise.id);

    if (date === this.todayIso()) this.todayDoneIds.set(after);
    await this.exerciseLog.setCompletion(date, exercise.id, completed);
    await this.syncHabits(date, before, after);
    return after;
  }

  /** Creates the plan habits the user doesn't have yet, titled in the current language. */
  async addPlanHabits(): Promise<void> {
    for (const template of PLAN_HABITS) {
      if (this.linkedHabit(template)) continue;
      await this.habitService.create({
        title: this.i18n.language() === 'ar' ? template.title.ar : template.title.en,
        ...CATEGORY_PRESET_META[template.category],
        category: template.category,
        customCategoryId: null,
        schedule: template.schedule,
        repeatMode: 'weekdays',
        reminderTime: null,
        archived: false,
      });
    }
  }

  /** A plan habit is matched by title in either language, so switching language doesn't duplicate it. */
  private linkedHabit(template: PlanHabitTemplate): HabitModel | undefined {
    return this.habitService
      .activeHabits()
      .find(
        (h) =>
          h.title === template.title.en ||
          h.title === template.title.ar ||
          (template.formerTitles?.includes(h.title) ?? false),
      );
  }

  /**
   * Ticks a plan habit on `date` when the last exercise of its blocks that day is done, and
   * unticks it when that full set is broken again. A habit ticked by hand is left alone otherwise.
   */
  private async syncHabits(date: IsoDate, before: ReadonlySet<string>, after: ReadonlySet<string>): Promise<void> {
    const isToday = date === this.todayIso();
    const dayBlocks = blocksForDay(dayjs(date).day() as WeekDay);
    let history: Map<number, boolean> | null = null;

    for (const template of PLAN_HABITS) {
      const blocks = dayBlocks.filter((b) => template.blocks.includes(b.id));
      if (blocks.length === 0) continue;

      const ids = [...exerciseIdsOf(blocks)];
      const wasComplete = ids.every((id) => before.has(id));
      const isComplete = ids.every((id) => after.has(id));
      if (wasComplete === isComplete) continue;

      const habit = this.linkedHabit(template);
      if (!habit?.id) continue;
      if (isToday) {
        const habitDone = this.habitService.completionMap().get(habit.id) ?? false;
        if (habitDone !== isComplete) await this.habitService.toggleToday(habit.id);
        continue;
      }
      history ??= new Map((await this.habitService.historyForDate(date)).map((e) => [e.habitId, e.completed]));
      const habitDone = history.get(habit.id) ?? false;
      if (habitDone !== isComplete) {
        await this.habitService.toggleForDate(habit.id, date, habitDone);
        history.set(habit.id, isComplete);
      }
    }
  }
}
