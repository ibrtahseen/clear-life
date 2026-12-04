import { HabitCategory } from './common.model';

/** A user-created custom category (icon + color chosen at creation time). */
export interface Category {
  id?: number;
  name: string;
  icon: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export type PresetCategory = Exclude<HabitCategory, 'custom'>;

/** Fixed icon + color per built-in category — not user-editable. */
export const CATEGORY_PRESET_META: Record<PresetCategory, { icon: string; color: string }> = {
  health: { icon: 'favorite', color: '#ef4444' },
  reading: { icon: 'menu_book', color: '#6366f1' },
  exercise: { icon: 'fitness_center', color: '#22c55e' },
  study: { icon: 'school', color: '#06b6d4' },
  work: { icon: 'work', color: '#64748b' },
  personal: { icon: 'self_improvement', color: '#a855f7' },
  spirituality: { icon: 'spa', color: '#ec4899' },
  finance: { icon: 'savings', color: '#f59e0b' },
  family: { icon: 'family_restroom', color: '#84cc16' },
  social: { icon: 'groups', color: '#14b8a6' },
  creativity: { icon: 'palette', color: '#f97316' },
  sleep: { icon: 'bedtime', color: '#3b82f6' },
  nutrition: { icon: 'restaurant', color: '#10b981' },
  mindfulness: { icon: 'psychology', color: '#8b5cf6' },
};
