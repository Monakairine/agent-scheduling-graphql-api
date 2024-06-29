import { Service } from 'typedi';
import { TaskDbDataSource } from '../../data/source/task.db.datasource';
import { UpdateTaskModel, TaskModel } from '../model/task.model';

@Service()
export class UpdateTaskUseCase {
  constructor(
    private readonly taskDbDataSource: TaskDbDataSource
  ) { }

  async exec(data: UpdateTaskModel): Promise<TaskModel> {
    await this.ensureTaskExists(data.id);

    try {
      return await this.taskDbDataSource.update(data);
    } catch (error) {
      throw new Error(`Failed to update task`);
    }
  }

  private async ensureTaskExists(id: string): Promise<void> {
    const task = await this.taskDbDataSource.findById(id);
    if (!task) {
      throw new Error(`Task not found`);
    }
  }
}
