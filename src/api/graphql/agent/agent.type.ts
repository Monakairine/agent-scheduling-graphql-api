import { Field, ID, ObjectType } from 'type-graphql';
import { AgentModel } from '../../../domain/model/agent.model';

@ObjectType()
export class AgentType implements AgentModel {
  @Field(() => ID, { description: 'Agent id' })
  id!: number;

  @Field({ description: 'Agent name' })
  name!: string;
}
