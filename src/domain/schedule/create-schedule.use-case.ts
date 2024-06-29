import { Service } from 'typedi';
import { ScheduleDbDataSource } from '../../data/source/schedule.db.datasource';
import { CreateScheduleModel, ScheduleModel } from '../model/schedule.model';
import { AgentDbDataSource } from '../../data/source/agent.db.datasource';
import { AccountDbDataSource } from '../../data/source/account.db.datasource';
import { setSecondsToZero } from '../../utils/rount-time.utils';

@Service()
export class CreateScheduleUseCase {
  constructor(
    private readonly scheduleDbDataSource: ScheduleDbDataSource,
    private readonly agentDbDataSource: AgentDbDataSource,
    private readonly accountDbDataSource: AccountDbDataSource
  ) { }

  async exec(data: CreateScheduleModel): Promise<ScheduleModel> {
    this.validateTime(data.start_time, data.end_time);
    await this.ensureAccountExists(data.account_id);
    await this.ensureAgentExists(data.agent_id);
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
    if (end_time.getTime() <= start_time.getTime()) {
      throw new Error('End time must be after start time');
    }
  }

  private async ensureNoOverlappingSchedules(account_id: number, agent_id: number, start_time: Date, end_time: Date): Promise<void> {
    const overlappingSchedules = await this.scheduleDbDataSource.findOverlappingSchedules(account_id, agent_id, setSecondsToZero(start_time), setSecondsToZero(end_time));
    if (overlappingSchedules.length > 0) {
      throw new Error('There is an overlapping schedule for the same agent and account');
    }
  }

  private async ensureAccountExists(account_id: number): Promise<void> {
    const accountExists = await this.accountDbDataSource.findById(account_id);
    if (!accountExists) {
      throw new Error(`Account not found`);
    }
  }

  private async ensureAgentExists(agent_id: number): Promise<void> {
    const agentExists = await this.agentDbDataSource.findById(agent_id);
    if (!agentExists) {
      throw new Error(`Agent not found`);
    }
  }
}
