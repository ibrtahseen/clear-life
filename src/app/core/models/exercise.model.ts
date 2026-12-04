import { IsoDate } from './common.model';

/** One exercise from the plan, ticked off on a given day. Only completed items are stored. */
export interface ExerciseLogEntry {
  id?: number;
  date: IsoDate;
  exerciseId: string;
  completedAt: string;
}
