import { Service, inject } from '@angular/core';
import { DatabaseService } from '../database.service';
import { ExerciseLogEntry } from '../../models/exercise.model';
import { IsoDate } from '../../models/common.model';

@Service()
export class ExerciseLogRepository {
  private readonly databaseService = inject(DatabaseService);
  private get table() {
    return this.databaseService.db.exerciseLog;
  }

  getAll(): Promise<ExerciseLogEntry[]> {
    return this.table.toArray();
  }

  getForDate(date: IsoDate): Promise<ExerciseLogEntry[]> {
    return this.table.where('date').equals(date).toArray();
  }

  async setCompletion(date: IsoDate, exerciseId: string, completed: boolean): Promise<void> {
    const existing = this.table.where('[date+exerciseId]').equals([date, exerciseId]);
    if (!completed) {
      await existing.delete();
    } else if ((await existing.count()) === 0) {
      await this.table.add({ date, exerciseId, completedAt: new Date().toISOString() });
    }
  }

  async bulkPut(entries: ExerciseLogEntry[]): Promise<void> {
    await this.table.bulkPut(entries);
  }

  async clear(): Promise<void> {
    await this.table.clear();
  }
}
