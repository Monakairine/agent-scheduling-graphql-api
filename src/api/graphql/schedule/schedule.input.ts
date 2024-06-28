import { InputType, Field } from 'type-graphql';
import { CreateScheduleModel, ScheduleModel, UpdateScheduleModel } from '../../../domain/model/schedule.model';

@InputType()
export class CreateScheduleInput implements CreateScheduleModel {
  @Field()
  account_id!: number;

  @Field()
  agent_id!: number;

  @Field()
  start_time!: Date;

  @Field()
  end_time!: Date;
}


@InputType()
export class UpdateScheduleInput implements UpdateScheduleModel {
  @Field()
  id!: string;

  @Field({ nullable: true })
  account_id?: number;

  @Field({ nullable: true })
  agent_id?: number;

  @Field({ nullable: true })
  start_time?: Date;

  @Field({ nullable: true })
  end_time?: Date;
}

