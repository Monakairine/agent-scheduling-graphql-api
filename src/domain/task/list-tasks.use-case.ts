import { Service } from 'typedi';
import { TaskModel } from '../model/task.model';
import { TaskDbDataSource } from '../../data/source/task.db.datasource';


@Service()
export class ListTasksUseCase {
  constructor(
    private readonly taskDbDataSource: TaskDbDataSource
  ) { }

  async exec(): Promise<TaskModel[]> {
    try {
      return await this.taskDbDataSource.findAll();
    } catch (error) {
      throw new Error(`Failed to list schedules`);
    }
  }
}
