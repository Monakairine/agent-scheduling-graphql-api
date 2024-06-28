import { TaskEnum } from '@prisma/client';
import { InputType, Field, registerEnumType } from 'type-graphql';
import { CreateTaskModel, UpdateTaskModel } from '../../../domain/model/task.model';

registerEnumType(TaskEnum, {
  name: 'TaskEnum',
});

@InputType()
export class CreateTaskInput implements CreateTaskModel {
  @Field()
  account_id!: number;

  @Field()
  schedule_id!: string;

  @Field()
  start_time!: Date;

  @Field()
  duration!: number;

  @Field(() => TaskEnum)
  type!: TaskEnum;
}

@InputType()
export class UpdateTaskInput implements UpdateTaskModel {
  @Field()
  id!: string;

  @Field({ nullable: true })
  start_time?: Date;

  @Field({ nullable: true })
  duration?: number;

  @Field(() => TaskEnum, { nullable: true })
  type?: TaskEnum;
}
