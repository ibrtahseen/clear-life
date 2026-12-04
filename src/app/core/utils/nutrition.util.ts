import { ActivityLevel, BodyGoal, BodyProfile } from '../models/user.model';

/** Standard activity multipliers applied to BMR to get total daily energy expenditure. */
export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
};

/** Daily calorie adjustment per goal: a modest surplus for lean gain, a moderate deficit for fat loss. */
const GOAL_ADJUSTMENT: Record<BodyGoal, number> = {
  lose: -400,
  maintain: 0,
  gain: 250,
};

const PROTEIN_G_PER_KG = 1.8;
const FAT_G_PER_KG = 0.9;
const WATER_ML_PER_KG = 35;

export interface NutritionTargets {
  bmr: number;
  maintenance: number;
  calories: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  waterL: number;
  bmi: number;
}

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

/** Estimates daily targets with the Mifflin–St Jeor equation. Results are a starting point, not a prescription. */
export function nutritionTargets(body: BodyProfile): NutritionTargets {
  const { sex, age, heightCm, weightKg } = body;
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
  const maintenance = bmr * ACTIVITY_FACTORS[body.activity];
  const calories = roundTo(maintenance + GOAL_ADJUSTMENT[body.goal], 50);
  const proteinG = Math.round(weightKg * PROTEIN_G_PER_KG);
  const fatG = Math.round(weightKg * FAT_G_PER_KG);
  const carbsG = Math.max(0, Math.round((calories - proteinG * 4 - fatG * 9) / 4));
  const heightM = heightCm / 100;

  return {
    bmr: Math.round(bmr),
    maintenance: roundTo(maintenance, 50),
    calories,
    proteinG,
    fatG,
    carbsG,
    waterL: Math.round(weightKg * WATER_ML_PER_KG) / 1000,
    bmi: Math.round((weightKg / (heightM * heightM)) * 10) / 10,
  };
}

/** Rejects values outside a plausible adult range before they reach the formula. */
export function isValidBody(body: Partial<BodyProfile>): body is BodyProfile {
  const inRange = (v: number | undefined, min: number, max: number) => v != null && v >= min && v <= max;
  return (
    !!body.sex &&
    !!body.activity &&
    !!body.goal &&
    inRange(body.age, 14, 100) &&
    inRange(body.heightCm, 120, 230) &&
    inRange(body.weightKg, 35, 250)
  );
}
