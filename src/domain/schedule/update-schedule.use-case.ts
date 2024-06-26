import { Service } from 'typedi';
import { ScheduleDbDataSource } from '../../data/source/schedule.db.datasource';
import { ScheduleModel } from '../model/schedule.model';

@Service()
export class UpdateScheduleUseCase {
  constructor(private readonly scheduleDbDataSource: ScheduleDbDataSource) {}

  async exec(data: ScheduleModel): Promise<ScheduleModel> {
    const { start_time, end_time, id, account_id, agent_id} = data;

    await this.ensureScheduleExists(id);
    this.validateTime(start_time, end_time);
    await this.ensureNoOverlappingSchedules(id, account_id, agent_id, start_time, end_time);

    try {
      return await this.scheduleDbDataSource.update(id, data);
    } catch (error) {
      throw new Error(`Failed to update schedule`);
    }
  }

  private async ensureScheduleExists(id: string): Promise<void> {
    const schedule = await this.scheduleDbDataSource.findById(id);
    if (!schedule) {
      throw new Error(`Schedule not found`);
    }
  }

  private validateTime(start_time?: Date, end_time?: Date): void {
    if (start_time && end_time && end_time <= start_time) {
      throw new Error('End time must be after start time');
    }
  }

  private async ensureNoOverlappingSchedules(id: string, account_id: number, agent_id: number, start_time: Date, end_time: Date): Promise<void> {
    const overlappingSchedules = await this.scheduleDbDataSource.findOverlappingSchedules(account_id, agent_id, start_time, end_time);
    const filteredSchedules = overlappingSchedules.filter(schedule => schedule.id !== id);
    if (filteredSchedules.length > 0) {
      throw new Error('There is an overlapping schedule for the same agent and account');
    }
  }
}
