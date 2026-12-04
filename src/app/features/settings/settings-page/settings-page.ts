import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { InlineMessage } from '../../../shared/components/inline-message/inline-message';
import { Confirm } from '../../../shared/services/confirm';

import { SettingsStore } from '../../../core/services/settings-store';
import { UserStore } from '../../../core/services/user-store';
import { I18n } from '../../../core/services/i18n';
import { Theme } from '../../../core/services/theme';
import { Geolocation, CityEntry } from '../../../core/services/geolocation';
import { Backup, BackupValidationError } from '../../../core/services/backup';
import { Notification } from '../../../core/services/notification';
import {
  Language,
  LANGUAGE_OPTIONS,
  THEME_OPTIONS,
  ThemeMode,
  WeekDay,
  WEEK_DAY_OPTIONS,
} from '../../../core/models/common.model';
import { ActivityLevel, BodyGoal, BodyProfile, Sex } from '../../../core/models/user.model';
import { MADHABS, Madhab, PRAYER_METHODS, PRAYER_NAMES, PrayerMethod } from '../../../core/models/prayer.model';
import { Prayer } from '../../../core/services/prayer';
import { formatTime } from '../../../core/utils/date.util';
import { isValidBody, nutritionTargets } from '../../../core/utils/nutrition.util';

@Component({
  selector: 'app-settings-page',
  imports: [
    FormsModule,
    FormField,
    RouterLink,
    TranslatePipe,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonToggleModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatAutocompleteModule,
    MatIconModule,
    InlineMessage,
  ],
  templateUrl: './settings-page.html',
  styleUrl: './settings-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {
  private readonly settingsStore = inject(SettingsStore);
  private readonly userStore = inject(UserStore);
  private readonly i18n = inject(I18n);
  private readonly theme = inject(Theme);
  private readonly geolocation = inject(Geolocation);
  private readonly backup = inject(Backup);
  private readonly notification = inject(Notification);
  private readonly confirm = inject(Confirm);
  private readonly prayer = inject(Prayer);
  private readonly translate = inject(TranslateService);

  readonly settings = computed(() => this.settingsStore.settings());

  private readonly nameModel = signal({ name: '' });
  readonly nameForm = form(this.nameModel, (path) => {
    required(path.name, { message: 'settings.nameRequired' });
  });
  readonly nameDirty = signal(false);

  readonly quranPagesModel = signal(this.settings().quranPagePerPry);
  readonly quranPagesDirty = signal(false);
  readonly quranPageOptions = Array.from({ length: 20 }, (_, i) => i + 1);

  readonly languageOptions = LANGUAGE_OPTIONS;
  readonly themeOptions = THEME_OPTIONS;
  readonly weekDayOptions = WEEK_DAY_OPTIONS;

  readonly locationMode = signal<'gps' | 'manual'>(this.settings().location?.type ?? 'gps');
  readonly citySuggestions = signal<CityEntry[]>([]);
  readonly selectedCity = signal<CityEntry | null>(
    this.settings().location?.type === 'manual'
      ? {
          city: this.settings().location!.city ?? '',
          country: this.settings().location!.country ?? '',
          lat: this.settings().location!.latitude,
          lng: this.settings().location!.longitude,
          timezone: this.settings().location!.timezone ?? '',
        }
      : null,
  );
  readonly locatingGps = signal(false);
  readonly gpsError = signal<string | null>(null);
  readonly gpsStatus = signal<'idle' | 'success'>(this.settings().location?.type === 'gps' ? 'success' : 'idle');

  readonly prayerMethods = PRAYER_METHODS;
  readonly madhabs = MADHABS;
  readonly prayerNames = PRAYER_NAMES;
  /** Today's times with the current method, so the effect of a change is visible immediately. */
  readonly prayerPreview = this.prayer.schedule;

  readonly sexOptions: Sex[] = ['male', 'female'];
  readonly activityOptions: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active'];
  readonly goalOptions: BodyGoal[] = ['lose', 'maintain', 'gain'];

  /** Unsaved edits of the body profile; numbers stay undefined until typed. */
  readonly bodyDraft = signal<Partial<BodyProfile>>(
    this.userStore.profile()?.body ?? { sex: 'male', activity: 'light', goal: 'maintain' },
  );
  readonly bodyDirty = signal(false);
  readonly bodyValid = computed(() => isValidBody(this.bodyDraft()));
  /** Live preview of the targets while editing. */
  readonly bodyTargets = computed(() => {
    const draft = this.bodyDraft();
    return isValidBody(draft) ? nutritionTargets(draft) : null;
  });

  readonly notificationPermission = this.notification.permission;
  readonly exporting = signal(false);
  readonly importing = signal(false);
  readonly importMessage = signal<{ kind: 'success' | 'error'; text: string } | null>(null);

  constructor() {
    const currentName = this.userStore.profile()?.name;
    if (currentName) {
      this.nameModel.set({ name: currentName });
    }
  }

  async saveName(): Promise<void> {
    if (!this.nameForm.name().valid()) return;
    await this.userStore.setName(this.nameForm().value().name.trim());
    this.nameDirty.set(false);
  }

  updateBody<K extends keyof BodyProfile>(key: K, value: BodyProfile[K]): void {
    this.bodyDraft.update((draft) => ({ ...draft, [key]: value }));
    this.bodyDirty.set(true);
  }

  /** Number inputs give '' when cleared — treat that as "not entered". */
  updateBodyNumber(key: 'age' | 'heightCm' | 'weightKg', value: number | string | null): void {
    const n = value === '' || value === null ? undefined : Number(value);
    this.updateBody(key, n as number);
  }

  async saveBody(): Promise<void> {
    const draft = this.bodyDraft();
    if (!isValidBody(draft)) return;
    await this.userStore.setBody(draft);
    this.bodyDirty.set(false);
  }

  async setPrayerMethod(prayerMethod: PrayerMethod): Promise<void> {
    await this.settingsStore.update({ prayerMethod });
  }

  async setMadhab(madhab: Madhab): Promise<void> {
    await this.settingsStore.update({ madhab });
  }

  formattedTime(time: string): string {
    return formatTime(time);
  }

  async setTheme(theme: ThemeMode): Promise<void> {
    await this.theme.setMode(theme);
  }

  async setLanguage(language: Language): Promise<void> {
    await this.i18n.setLanguage(language);
  }

  async setFirstDayOfWeek(day: WeekDay): Promise<void> {
    await this.settingsStore.update({ firstDayOfWeek: day });
  }

  onQuranPagesInput(pages: number): void {
    this.quranPagesModel.set(pages);
    this.quranPagesDirty.set(true);
  }

  async saveQuranPages(): Promise<void> {
    await this.settingsStore.update({ quranPagePerPry: this.quranPagesModel() });
    this.quranPagesDirty.set(false);
  }

  async togglePrayerReminders(enabled: boolean): Promise<void> {
    await this.settingsStore.update({
      notifications: { ...this.settings().notifications, prayerRemindersEnabled: enabled },
    });
  }

  async toggleHabitReminders(enabled: boolean): Promise<void> {
    await this.settingsStore.update({
      notifications: { ...this.settings().notifications, habitRemindersEnabled: enabled },
    });
  }

  async requestNotificationPermission(): Promise<void> {
    await this.notification.requestPermission();
  }

  async useGps(): Promise<void> {
    this.locationMode.set('gps');
    this.locatingGps.set(true);
    this.gpsError.set(null);
    try {
      const location = await this.geolocation.getCurrentPosition();
      await this.settingsStore.update({ location });
      this.gpsStatus.set('success');
    } catch {
      this.gpsError.set('gps-denied');
    } finally {
      this.locatingGps.set(false);
    }
  }

  useManualEntry(): void {
    this.locationMode.set('manual');
    this.gpsStatus.set('idle');
  }

  async searchCities(query: string): Promise<void> {
    this.citySuggestions.set(await this.geolocation.searchCities(query));
  }

  cityDisplayFn = (city: CityEntry | null): string => (city ? `${city.city}, ${city.country}` : '');

  async onCitySelected(event: MatAutocompleteSelectedEvent): Promise<void> {
    const city = event.option.value as CityEntry;
    this.selectedCity.set(city);
    await this.settingsStore.update({ location: this.geolocation.toManualLocation(city) });
  }

  async exportData(): Promise<void> {
    this.exporting.set(true);
    try {
      await this.backup.exportToFile();
    } finally {
      this.exporting.set(false);
    }
  }

  async onImportFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    this.importMessage.set(null);
    try {
      const parsedBackup = await this.backup.parseFile(file);
      const confirmed = await this.confirm.ask({
        header: this.translate.instant('settings.importConfirmHeader'),
        message: this.translate.instant('settings.importConfirmMessage'),
        danger: true,
      });
      if (confirmed) {
        await this.applyImport(parsedBackup);
      }
    } catch (error) {
      const text =
        error instanceof BackupValidationError ? error.message : this.translate.instant('settings.importFailed');
      this.importMessage.set({ kind: 'error', text });
    }
  }

  private async applyImport(parsedBackup: Awaited<ReturnType<Backup['parseFile']>>): Promise<void> {
    this.importing.set(true);
    try {
      await this.backup.restore(parsedBackup);
      window.location.reload();
    } catch {
      this.importMessage.set({ kind: 'error', text: this.translate.instant('settings.importFailed') });
      this.importing.set(false);
    }
  }
}
