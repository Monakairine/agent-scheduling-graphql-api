import { Service } from 'typedi';
import { TaskDbDataSource } from '../../data/source/task.db.datasource';
import { ScheduleDbDataSource } from '../../data/source/schedule.db.datasource';
import { AccountDbDataSource } from '../../data/source/account.db.datasource';
import { CreateTaskModel, TaskModel } from '../model/task.model';

@Service()
export class CreateTaskUseCase {
  constructor(
    private readonly taskDbDataSource: TaskDbDataSource,
    private readonly scheduleDbDataSource: ScheduleDbDataSource,
    private readonly accountDbDataSource: AccountDbDataSource
  ) { }

  async exec(data: CreateTaskModel): Promise<TaskModel> {
    await this.ensureAccountExists(data.account_id);
    await this.ensureScheduleExists(data.schedule_id);
    await this.ensureNoOverlappingTasks(data.account_id, data.schedule_id, data.start_time, data.duration);

    try {
      return await this.taskDbDataSource.create({
        account_id: data.account_id,
        schedule_id: data.schedule_id,
        start_time: data.start_time,
        duration: data.duration,
        type: data.type,
      });
    } catch (error) {
      throw new Error(`Failed to create task: ${error}`);
    }
  }


  private async ensureNoOverlappingTasks(account_id: number, schedule_id: string, start_time: Date, duration: number): Promise<void> {
    const end_time = new Date(start_time.getTime() + duration * 60000); // Assume duration is in minutes
    const overlappingTasks = await this.taskDbDataSource.findOverlappingTasks(account_id, schedule_id, start_time, end_time);
    if (overlappingTasks.length > 0) {
      throw new Error('There is an overlapping task for the same schedule and account');
    }
  }

  private async ensureAccountExists(account_id: number): Promise<void> {
    const accountExists = await this.accountDbDataSource.findById(account_id);
    if (!accountExists) {
      throw new Error(`Account not found`);
    }
  }

  private async ensureScheduleExists(schedule_id: string): Promise<void> {
    const scheduleExists = await this.scheduleDbDataSource.findById(schedule_id);
    if (!scheduleExists) {
      throw new Error(`Schedule not found`);
    }
  }
}
