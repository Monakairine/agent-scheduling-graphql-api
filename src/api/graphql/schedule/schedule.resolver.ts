import { Service } from 'typedi';
import {
  Arg, Mutation, Query, Resolver,
} from 'type-graphql';
import { ScheduleType } from './schedule.type';
import { CreateScheduleInput, UpdateScheduleInput } from './schedule.input';
import { CreateScheduleUseCase } from '../../../domain/schedule/create-schedule.use-case';
import { DeleteScheduleUseCase } from '../../../domain/schedule/delete-schedule.use-case';
import { ListSchedulesUseCase } from '../../../domain/schedule/list-schedule.use-case';
import { UpdateScheduleUseCase } from '../../../domain/schedule/update-schedule.use-case';
import { FindScheduleUseCase } from '../../../domain/schedule/find-schedule.use-case';

@Service()
@Resolver()
export class ScheduleResolver {
  constructor(
    private readonly createScheduleUseCase: CreateScheduleUseCase,
    private readonly updateScheduleUseCase: UpdateScheduleUseCase,
    private readonly deleteScheduleUseCase: DeleteScheduleUseCase,
    private readonly listSchedulesUseCase: ListSchedulesUseCase,
    private readonly findScheduleUseCase: FindScheduleUseCase
  ) { }

  @Query(() => [ScheduleType], { description: 'Get all schedules' })
  listSchedules(): Promise<ScheduleType[]> {
    return this.listSchedulesUseCase.exec();
  }

  @Query(() => ScheduleType, { description: 'Get a schedule by its id' })
  findSchedule(@Arg('id') id: string): Promise<ScheduleType> {
    return this.findScheduleUseCase.exec(id);
  }

  @Mutation(() => ScheduleType, { description: 'Create a new schedule' })
  createSchedule(
    @Arg('data') data: CreateScheduleInput,
  ): Promise<ScheduleType> {
    return this.createScheduleUseCase.exec(data);
  }

  @Mutation(() => ScheduleType, { description: 'Update a schedule' })
  updateSchedule(
    @Arg('data') data: UpdateScheduleInput,
  ): Promise<ScheduleType> {
    return this.updateScheduleUseCase.exec(data);
  }

  @Mutation(() => String, { description: 'Delete a schedule by its id' })
  deleteSchedule(@Arg('id') id: string): Promise<string> {
    return this.deleteScheduleUseCase.exec(id);
  }
}