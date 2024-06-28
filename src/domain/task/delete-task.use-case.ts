import { Service } from 'typedi';
import { TaskDbDataSource } from '../../data/source/task.db.datasource';

@Service()
export class DeleteTaskUseCase {
  constructor(private readonly taskDbDataSource: TaskDbDataSource) { }

  async exec(id: string): Promise<string> {
    await this.ensureScheduleExists(id);

    try {
      await this.taskDbDataSource.delete(id);
      return 'Task deleted';
    } catch (error) {
      throw new Error(`Failed to delete schedule`);
    }
  }


  private async ensureScheduleExists(id: string): Promise<void> {
    const schedule = await this.taskDbDataSource.findById(id);
    if (!schedule) {
      throw new Error(`Schedule not found`);
    }
  }
}
