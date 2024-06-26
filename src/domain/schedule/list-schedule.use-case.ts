import { Service } from 'typedi';
import { ScheduleDbDataSource } from '../../data/source/schedule.db.datasource';
import { ScheduleModel } from '../model/schedule.model';

@Service()
export class ListSchedulesUseCase {
  constructor(private readonly scheduleDbDataSource: ScheduleDbDataSource) {}

  async exec(): Promise<ScheduleModel[]> {
    try {
      return await this.scheduleDbDataSource.findAll();
    } catch (error) {
      throw new Error(`Failed to list schedules`);
    }
  }
}
