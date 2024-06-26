import { Service } from 'typedi';
import { ScheduleDbDataSource } from '../../data/source/schedule.db.datasource';
import { CreateScheduleModel, ScheduleModel } from '../model/schedule.model';

@Service()
export class CreateScheduleUseCase {
  constructor(private readonly scheduleDbDataSource: ScheduleDbDataSource) {}

  async exec(data: CreateScheduleModel): Promise<ScheduleModel> {
    this.validateTime(data.start_time, data.end_time);
    await this.ensureNoOverlappingSchedules(data.account_id, data.agent_id, data.start_time, data.end_time);

    try {
      return await this.scheduleDbDataSource.create({
        account_id: data.account_id,
        agent_id: data.agent_id,
        start_time: data.start_time,
        end_time: data.end_time,
      });
    } catch (error) {
      throw new Error(`Failed to create schedule: ${error}`);
    }
  }

  private validateTime(start_time: Date, end_time: Date): void {
    if (end_time <= start_time) {
      throw new Error('End time must be after start time');
    }
  }

  private async ensureNoOverlappingSchedules(account_id: number, agent_id: number, start_time: Date, end_time: Date): Promise<void> {
    const overlappingSchedules = await this.scheduleDbDataSource.findOverlappingSchedules(account_id, agent_id, start_time, end_time);
    if (overlappingSchedules.length > 0) {
      throw new Error('There is an overlapping schedule for the same agent and account');
    }
  }
}
