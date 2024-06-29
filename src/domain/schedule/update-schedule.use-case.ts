import { Service } from 'typedi';
import { ScheduleDbDataSource } from '../../data/source/schedule.db.datasource';
import { ScheduleModel, UpdateScheduleModel } from '../model/schedule.model';
import { AccountDbDataSource } from '../../data/source/account.db.datasource';
import { AgentDbDataSource } from '../../data/source/agent.db.datasource';
import { setSecondsToZero } from '../../utils/rount-time.utils';

@Service()
export class UpdateScheduleUseCase {
  constructor(
    private readonly scheduleDbDataSource: ScheduleDbDataSource,
    private readonly accountDbDataSource: AccountDbDataSource,
    private readonly agentDbDataSource: AgentDbDataSource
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
    const original_schedule = await this.ensureScheduleExists(data.id);

    if (data.start_time || data.end_time) {
      this.validateTime(data.start_time ?? original_schedule.start_time, data.end_time ?? original_schedule.end_time);
    }

    if (data.account_id) {
      await this.ensureAccountExists(data.account_id);
    }

    if (data.agent_id) {
      await this.ensureAgentExists(data.agent_id);
    }

    if (data.start_time || data.end_time) {
      await this.ensureNoOverlappingSchedules(data, original_schedule);
    }
  }

  private async ensureScheduleExists(id: string): Promise<ScheduleModel> {
    const schedule = await this.scheduleDbDataSource.findById(id);
    if (!schedule) {
      throw new Error(`Schedule not found`);
    }
    return schedule;
  }

  private async ensureAccountExists(account_id: number): Promise<void> {
    const account = await this.accountDbDataSource.findById(account_id);
    if (!account) {
      throw new Error(`Account not found`);
    }
  }

  private async ensureAgentExists(agent_id: number): Promise<void> {
    const agent = await this.agentDbDataSource.findById(agent_id);
    if (!agent) {
      throw new Error(`Agent not found`);
    }
  }

  private validateTime(start_time: Date, end_time: Date): void {
    if (end_time.getTime() <= start_time.getTime()) {
      throw new Error('End time must be after start time');
    }
  }

  private async ensureNoOverlappingSchedules(data: UpdateScheduleModel, original_schedule: ScheduleModel): Promise<void> {

    const end_time = setSecondsToZero(data.end_time ?? original_schedule.end_time);
    const start_time = setSecondsToZero(data.start_time ?? original_schedule.start_time);
    const account_id = data.account_id ?? original_schedule.account_id;
    const agent_id = data.agent_id ?? original_schedule.agent_id;

    const overlappingSchedules = await this.scheduleDbDataSource.findOverlappingSchedules(account_id, agent_id, start_time, end_time, data.id);

    if (overlappingSchedules.length > 0) {
      throw new Error('There is an overlapping schedule for the same agent and account');
    }
  }
}
