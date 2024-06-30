import { Service } from 'typedi';
import { ScheduleDbDataSource } from '../../data/source/schedule.db.datasource';
import { ScheduleModel, UpdateScheduleModel } from '../model/schedule.model';
import { setSecondsToZero } from '../../utils/rount-time.utils';
import { ScheduleValidationService } from './schedule-validation';

@Service()
export class UpdateScheduleUseCase {
  constructor(
    private readonly scheduleDbDataSource: ScheduleDbDataSource,
    private readonly scheduleValidationService: ScheduleValidationService
  ) { }

  async exec(data: UpdateScheduleModel): Promise<ScheduleModel> {
    await this.validateData(data);

    try {
      return await this.scheduleDbDataSource.update(data);
    } catch (error) {
      throw new Error(`Failed to update schedule`);
    }
  }

  private async validateData(data: UpdateScheduleModel): Promise<void> {
    const original_schedule = await this.scheduleValidationService.ensureScheduleExists(data.id);

    if (data.start_time || data.end_time) {
      this.scheduleValidationService.validateTime(data.start_time ?? original_schedule.start_time, data.end_time ?? original_schedule.end_time);
    }

    if (data.account_id) {
      await this.scheduleValidationService.ensureAccountExists(data.account_id);
    }

    if (data.agent_id) {
      await this.scheduleValidationService.ensureAgentExists(data.agent_id);
    }

    if (data.start_time || data.end_time) {

      const end_time = setSecondsToZero(data.end_time ?? original_schedule.end_time);
      const start_time = setSecondsToZero(data.start_time ?? original_schedule.start_time);
      const account_id = data.account_id ?? original_schedule.account_id;
      const agent_id = data.agent_id ?? original_schedule.agent_id;

      await this.scheduleValidationService.ensureNoOverlappingSchedules(account_id, agent_id, start_time, end_time, data.id);
    }
  }
}
