import { Service } from 'typedi';
import { ScheduleDbDataSource } from '../../data/source/schedule.db.datasource';
import { CreateScheduleModel, ScheduleModel } from '../model/schedule.model';
import { setSecondsToZero } from '../../utils/rount-time.utils';
import { ScheduleValidationService } from './schedule-validation';

@Service()
export class CreateScheduleUseCase {
  constructor(
    private readonly scheduleDbDataSource: ScheduleDbDataSource,
    private readonly scheduleValidationService: ScheduleValidationService
  ) { }

  async exec(data: CreateScheduleModel): Promise<ScheduleModel> {
    this.scheduleValidationService.validateTime(data.start_time, data.end_time);
    await this.scheduleValidationService.ensureAccountExists(data.account_id);
    await this.scheduleValidationService.ensureAgentExists(data.agent_id);
    await this.ensureNoOverlappingSchedules(data.account_id, data.agent_id, data.start_time, data.end_time);

    try {
      return await this.scheduleDbDataSource.create(data);
    } catch (error) {
      throw new Error(`Failed to create schedule`);
    }
  }

  private async ensureNoOverlappingSchedules(account_id: number, agent_id: number, start_time: Date, end_time: Date): Promise<void> {
    const overlappingSchedules = await this.scheduleDbDataSource.findOverlappingSchedules(account_id, agent_id, setSecondsToZero(start_time), setSecondsToZero(end_time));
    if (overlappingSchedules.length > 0) {
      throw new Error('There is an overlapping schedule for the same agent and account');
    }
  }
}
