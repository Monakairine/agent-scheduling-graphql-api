import { TaskEnum } from '@prisma/client';
import { Field, ObjectType, ID } from 'type-graphql';

@ObjectType()
export class TaskType {
  @Field(() => ID)
  id!: string;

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
