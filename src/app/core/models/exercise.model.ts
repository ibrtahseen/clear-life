import { IsoDate } from './common.model';

export interface ExerciseLogEntry {
  id?: number;
  date: IsoDate;
  exerciseId: string;
  completedAt: string;
}
