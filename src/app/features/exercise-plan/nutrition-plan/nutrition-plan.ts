import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { UserStore } from '../../../core/services/user-store';
import { I18n } from '../../../core/services/i18n';
import { Text, localize } from '../../../core/data/exercise-plan.data';
import { MEAL_SLOTS, PROTEIN_REFERENCE } from '../../../core/data/meal-plan.data';
import { nutritionTargets } from '../../../core/utils/nutrition.util';

/** Daily targets from the user's body profile, split into a sample day of meals. */
@Component({
  selector: 'app-nutrition-plan',
  imports: [RouterLink, TranslatePipe, MatButtonModule, MatIconModule],
  templateUrl: './nutrition-plan.html',
  styleUrl: './nutrition-plan.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NutritionPlan {
  private readonly userStore = inject(UserStore);
  private readonly i18n = inject(I18n);

  readonly proteinReference = PROTEIN_REFERENCE;

  readonly targets = computed(() => {
    const body = this.userStore.profile()?.body;
    return body ? nutritionTargets(body) : null;
  });

  readonly meals = computed(() => {
    const t = this.targets();
    if (!t) return [];
    return MEAL_SLOTS.map((slot) => ({
      ...slot,
      calories: Math.round((t.calories * slot.calorieShare) / 10) * 10,
      protein: Math.round(t.proteinG * slot.proteinShare),
    }));
  });

  tx(text: Text): string {
    return localize(text, this.i18n.language());
  }
}
