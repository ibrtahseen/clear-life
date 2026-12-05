export type Sex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active';
export type BodyGoal = 'lose' | 'maintain' | 'gain';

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
  body?: BodyProfile;
  createdAt: string;
  updatedAt: string;
}
