export type Sex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active';
export type BodyGoal = 'lose' | 'maintain' | 'gain';

/** Body data used to estimate daily calorie and macro targets. */
export interface BodyProfile {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: ActivityLevel;
  goal: BodyGoal;
}

export interface UserProfile {
  id: number;
  name: string;
  /** Optional — set from Settings › Body & nutrition. */
  body?: BodyProfile;
  createdAt: string;
  updatedAt: string;
}
