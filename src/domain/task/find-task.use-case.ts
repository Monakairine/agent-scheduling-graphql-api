import { Service } from 'typedi';
import { TaskDbDataSource } from '../../data/source/task.db.datasource';
import { TaskModel } from '../model/task.model';

@Service()
export class FindTaskUseCase {
    constructor(
        private readonly taskDbDataSource: TaskDbDataSource,
    ) { }

    async exec(id: string): Promise<TaskModel> {
        const task = await this.taskDbDataSource.findById(id);
        if (!task) {
            throw new Error(`Task not found`);
        }
        return task;
    }
}
