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
    await this.validateTimeData(data);
    await this.validateAccount(data.account_id);
    await this.validateAgent(data.agent_id);

  }

  private async validateTimeData(data: UpdateScheduleModel): Promise<void> {
    const { start_time: new_start_time, end_time: new_end_time, account_id: new_account_id, agent_id: new_agent_id } = data;
    const original_schedule = await this.scheduleValidationService.ensureScheduleExists(data.id);

    if (new_start_time || new_end_time) {
      const end_time = setSecondsToZero(new_end_time ?? original_schedule.end_time);
      const start_time = setSecondsToZero(new_start_time ?? original_schedule.start_time);
      const account_id = new_account_id ?? original_schedule.account_id;
      const agent_id = new_agent_id ?? original_schedule.agent_id;

      this.scheduleValidationService.validateTime({ start_time, end_time });
      await this.scheduleValidationService.ensureNoOverlappingSchedules(account_id, agent_id, start_time, end_time, data.id);
    }

  }

  private async validateAccount(new_account_id?: number): Promise<void> {
    if (new_account_id) {
      await this.scheduleValidationService.ensureAccountExists(new_account_id);
    }
  }

  private async validateAgent(new_agent_id?: number): Promise<void> {
    if (new_agent_id) {
      await this.scheduleValidationService.ensureAgentExists(new_agent_id);
    }
  }
}
