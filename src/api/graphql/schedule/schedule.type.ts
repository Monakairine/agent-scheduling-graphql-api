import { Field, ObjectType } from 'type-graphql';

@ObjectType()
export class ScheduleType {
  @Field()
  id!: string;

  @Field()
  account_id!: number;

  @Field()
  agent_id!: number;

  @Field()
  start_time!: Date;

  @Field()
  end_time!: Date;
}