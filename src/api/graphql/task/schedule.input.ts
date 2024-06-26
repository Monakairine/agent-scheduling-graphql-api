import { InputType, Field } from 'type-graphql';
import { CreateScheduleModel, ScheduleModel } from '../../../domain/model/schedule.model';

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
export class UpdateScheduleInput extends CreateScheduleInput implements ScheduleModel{
  @Field()
  id!: string;
}

