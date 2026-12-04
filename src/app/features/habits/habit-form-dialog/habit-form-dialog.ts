import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

import { Habit as HabitService } from '../../../core/services/habit';
import { Category as CategoryService } from '../../../core/services/category';
import { I18n } from '../../../core/services/i18n';
import { Habit as HabitModel, HabitRepeatMode, everyNDaysKey } from '../../../core/models/habit.model';
import { todayIso } from '../../../core/utils/date.util';
import { WeekDay, HABIT_CATEGORIES } from '../../../core/models/common.model';
import { CATEGORY_PRESET_META, PresetCategory } from '../../../core/models/category.model';
import { TimePicker } from '../../../shared/components/time-picker/time-picker';

export interface HabitFormDialogData {
  habit: HabitModel | null;
}

interface HabitFormValue {
  title: string;
}

type CategoryChoice =
  | { kind: 'preset'; key: PresetCategory; icon: string; color: string; label: string }
  | { kind: 'custom'; id: number; icon: string; color: string; label: string };

/** Icon/color swatches offered only when creating a new custom category. */
const ICON_PRESETS = [
  'menu_book',
  'mosque',
  'favorite',
  'bolt',
  'star',
  'work',
  'edit',
  'nights_stay',
  'light_mode',
  'school',
  'attach_money',
  'savings',
  'home',
  'smartphone',
  'fitness_center',
  'directions_run',
  'self_improvement',
  'spa',
  'psychology',
  'restaurant',
  'local_drink',
  'bedtime',
  'family_restroom',
  'groups',
  'palette',
  'music_note',
  'eco',
  'checklist',
];

const MIN_INTERVAL_DAYS = 2;
const MAX_INTERVAL_DAYS = 30;

const COLOR_PRESETS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#a855f7', '#ec4899', '#84cc16'];

@Component({
  selector: 'app-habit-form-dialog',
  imports: [
    FormsModule,
    FormField,
    TranslatePipe,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    TimePicker,
  ],
  templateUrl: './habit-form-dialog.html',
  styleUrl: './habit-form-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HabitFormDialog {
  private readonly habitService = inject(HabitService);
  private readonly categoryService = inject(CategoryService);
  private readonly dialogRef = inject(MatDialogRef<HabitFormDialog, boolean>);
  private readonly data = inject<HabitFormDialogData>(MAT_DIALOG_DATA);
  private readonly translate = inject(TranslateService);
  private readonly i18n = inject(I18n);

  readonly habitToEdit = this.data.habit;

  readonly icons = ICON_PRESETS;
  readonly colors = COLOR_PRESETS;

  /** Recomputes on language change so labels don't go stale if the dialog stays open across a live switch. */
  readonly weekDays = computed<{ value: WeekDay; label: string }[]>(() => {
    this.i18n.language();
    return ([0, 1, 2, 3, 4, 5, 6] as WeekDay[]).map((value) => ({
      value,
      label: this.translate.instant(`habits.weekdayLetters.${value}`),
    }));
  });

  readonly presetChoices = computed<CategoryChoice[]>(() => {
    this.i18n.language();
    return HABIT_CATEGORIES.filter((key): key is PresetCategory => key !== 'custom').map((key) => ({
      kind: 'preset' as const,
      key,
      icon: CATEGORY_PRESET_META[key].icon,
      color: CATEGORY_PRESET_META[key].color,
      label: this.translate.instant(`habitCategories.${key}`),
    }));
  });

  readonly categoryChoices = computed<CategoryChoice[]>(() => [
    ...this.presetChoices(),
    ...this.categoryService.categories().map((c) => ({
      kind: 'custom' as const,
      id: c.id!,
      icon: c.icon,
      color: c.color,
      label: c.name,
    })),
  ]);

  readonly selectedChoice = signal<CategoryChoice>(this.presetChoices()[5]); // 'personal' fallback
  readonly selectedSchedule = signal<WeekDay[]>(this.habitToEdit?.schedule ?? [0, 1, 2, 3, 4, 5, 6]);
  readonly repeatMode = signal<HabitRepeatMode>(this.habitToEdit?.repeatMode ?? 'weekdays');
  readonly intervalDays = signal<number>(this.habitToEdit?.intervalDays ?? MIN_INTERVAL_DAYS);
  readonly intervalLabelKey = computed(() => everyNDaysKey(this.intervalDays()));
  readonly minIntervalDays = MIN_INTERVAL_DAYS;
  readonly maxIntervalDays = MAX_INTERVAL_DAYS;
  readonly scheduleValid = computed(() =>
    this.repeatMode() === 'interval' ? this.intervalDays() >= MIN_INTERVAL_DAYS : this.selectedSchedule().length > 0,
  );
  readonly saving = signal(false);

  readonly creatingCategory = signal(false);
  readonly newCategoryName = signal('');
  readonly newCategoryIcon = signal(ICON_PRESETS[0]);
  readonly newCategoryColor = signal(COLOR_PRESETS[0]);

  readonly reminderTime = signal<string | null>(this.habitToEdit?.reminderTime ?? null);

  private readonly model_ = signal<HabitFormValue>({
    title: this.habitToEdit?.title ?? '',
  });
  readonly habitForm = form(this.model_, (path) => {
    required(path.title, { message: 'habits.titleRequired' });
  });

  constructor() {
    this.selectedChoice.set(this.resolveInitialChoice());
  }

  private resolveInitialChoice(): CategoryChoice {
    const habit = this.habitToEdit;
    const presetChoices = this.presetChoices();
    if (!habit) return presetChoices.find((c) => c.kind === 'preset' && c.key === 'personal')!;
    if (habit.category !== 'custom') {
      return presetChoices.find((c) => c.kind === 'preset' && c.key === habit.category) ?? presetChoices[0];
    }
    const custom = this.categoryService.categories().find((c) => c.id === habit.customCategoryId);
    if (custom) {
      return { kind: 'custom', id: custom.id!, icon: custom.icon, color: custom.color, label: custom.name };
    }
    return presetChoices[0];
  }

  selectChoice(choice: CategoryChoice): void {
    this.selectedChoice.set(choice);
  }

  isChoiceSelected(choice: CategoryChoice): boolean {
    const current = this.selectedChoice();
    if (current.kind === 'preset' && choice.kind === 'preset') return current.key === choice.key;
    if (current.kind === 'custom' && choice.kind === 'custom') return current.id === choice.id;
    return false;
  }

  startNewCategory(): void {
    this.creatingCategory.set(true);
    this.newCategoryName.set('');
    this.newCategoryIcon.set(ICON_PRESETS[0]);
    this.newCategoryColor.set(COLOR_PRESETS[0]);
  }

  cancelNewCategory(): void {
    this.creatingCategory.set(false);
  }

  async saveNewCategory(): Promise<void> {
    const name = this.newCategoryName().trim();
    if (!name) return;
    const created = await this.categoryService.create({
      name,
      icon: this.newCategoryIcon(),
      color: this.newCategoryColor(),
    });
    this.selectedChoice.set({ kind: 'custom', id: created.id!, icon: created.icon, color: created.color, label: created.name });
    this.creatingCategory.set(false);
  }

  toggleDay(day: WeekDay): void {
    const current = this.selectedSchedule();
    this.selectedSchedule.set(
      current.includes(day) ? current.filter((d) => d !== day) : [...current, day].sort(),
    );
  }

  isDaySelected(day: WeekDay): boolean {
    return this.selectedSchedule().includes(day);
  }

  stepInterval(delta: number): void {
    this.intervalDays.update((n) => Math.min(MAX_INTERVAL_DAYS, Math.max(MIN_INTERVAL_DAYS, n + delta)));
  }

  /**
   * Interval habits count from `intervalStart`. Keep the existing anchor when the rule
   * didn't change (so editing the title doesn't shift the cycle); otherwise start today.
   */
  private resolveIntervalStart(): string | null {
    if (this.repeatMode() !== 'interval') return null;
    const prev = this.habitToEdit;
    if (prev?.repeatMode === 'interval' && prev.intervalDays === this.intervalDays() && prev.intervalStart) {
      return prev.intervalStart;
    }
    return todayIso();
  }

  async save(): Promise<void> {
    if (!this.habitForm().valid() || !this.scheduleValid()) return;
    this.saving.set(true);
    try {
      const values = this.habitForm().value();
      const choice = this.selectedChoice();
      const payload = {
        title: values.title.trim(),
        icon: choice.icon,
        color: choice.color,
        category: choice.kind === 'preset' ? choice.key : ('custom' as const),
        customCategoryId: choice.kind === 'custom' ? choice.id : null,
        schedule: this.selectedSchedule(),
        repeatMode: this.repeatMode(),
        intervalDays: this.repeatMode() === 'interval' ? this.intervalDays() : null,
        intervalStart: this.resolveIntervalStart(),
        reminderTime: this.reminderTime(),
        archived: false,
      };

      if (this.habitToEdit?.id) {
        await this.habitService.update(this.habitToEdit.id, payload);
      } else {
        await this.habitService.create(payload);
      }

      this.dialogRef.close(true);
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
