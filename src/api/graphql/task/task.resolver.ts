import { Service } from 'typedi';
import {
  Arg, Mutation, Query, Resolver,
} from 'type-graphql';
import { CreateTaskUseCase } from '../../../domain/task/create-task.use-case';
import { DeleteTaskUseCase } from '../../../domain/task/delete-task.use-case';
import { UpdateTaskUseCase } from '../../../domain/task/update-task.use-case';
import { ListTasksUseCase } from '../../../domain/task/list-tasks.use-case';
import { TaskType } from './task.type';
import { TaskModel } from '../../../domain/model/task.model';
import { CreateTaskInput, UpdateTaskInput } from './task.input';
import { FindTaskUseCase } from '../../../domain/task/find-task.use-case';

@Service()
@Resolver()
export class TaskResolver {
  constructor(
    private readonly createTaskUseCase: CreateTaskUseCase,
    private readonly updateTaskUseCase: UpdateTaskUseCase,
    private readonly deleteTaskUseCase: DeleteTaskUseCase,
    private readonly listTasksUseCase: ListTasksUseCase,
    private readonly findTaskUseCase: FindTaskUseCase,
  ) { }

  @Query(() => TaskType, { description: 'Get a task by its id' })
  findTask(@Arg('id') id: string): Promise<TaskModel> {
    return this.findTaskUseCase.exec(id);
  }


  @Query(() => [TaskType], { description: 'Get all tasks' })
  listTasks(): Promise<TaskModel[]> {
    return this.listTasksUseCase.exec();
  }

  @Mutation(() => TaskType, { description: 'Create a new task' })
  createTask(
    @Arg('data') data: CreateTaskInput,
  ): Promise<TaskModel> {
    return this.createTaskUseCase.exec(data);
  }

  @Mutation(() => TaskType, { description: 'Update a task' })
  updateTask(
    @Arg('data') data: UpdateTaskInput,
  ): Promise<TaskModel> {
    return this.updateTaskUseCase.exec(data);
  }

  @Mutation(() => String, { description: 'Delete a task by its id' })
  deleteTask(@Arg('id') id: string): Promise<string> {
    return this.deleteTaskUseCase.exec(id);
  }
}
