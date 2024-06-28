import { Service } from 'typedi';
import { TaskDbDataSource } from '../../data/source/task.db.datasource';
import { UpdateTaskModel, TaskModel } from '../model/task.model';

@Service()
export class UpdateTaskUseCase {
  constructor(
    private readonly taskDbDataSource: TaskDbDataSource
  ) { }

  async exec(data: UpdateTaskModel): Promise<TaskModel> {
    try {
      return await this.taskDbDataSource.update(data.id, {
        start_time: data.start_time,
        duration: data.duration,
        type: data.type,
      });
    } catch (error) {
      throw new Error(`Failed to update task: ${error}`);
    }
  }
}
