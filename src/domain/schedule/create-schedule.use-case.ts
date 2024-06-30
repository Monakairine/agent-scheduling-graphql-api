import { Service } from 'typedi';
import { ScheduleDbDataSource } from '../../data/source/schedule.db.datasource';
import { CreateScheduleModel, ScheduleModel } from '../model/schedule.model';
import { ScheduleValidationService } from './schedule-validation';

@Service()
export class CreateScheduleUseCase {
  constructor(
    private readonly scheduleDbDataSource: ScheduleDbDataSource,
    private readonly scheduleValidationService: ScheduleValidationService
  ) { }

  async exec(data: CreateScheduleModel): Promise<ScheduleModel> {
    this.scheduleValidationService.validateTime({ start_time: data.start_time, end_time: data.end_time });
    await this.scheduleValidationService.ensureAccountExists(data.account_id);
    await this.scheduleValidationService.ensureAgentExists(data.agent_id);
    await this.scheduleValidationService.ensureNoOverlappingSchedules(data.account_id, data.agent_id, data.start_time, data.end_time);

    try {
      return await this.scheduleDbDataSource.create(data);
    } catch (error) {
      throw new Error(`Failed to create schedule`);
    }
  }

}
