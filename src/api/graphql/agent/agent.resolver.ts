import { Service } from 'typedi';
import {
  Arg, Mutation, Query, Resolver,
} from 'type-graphql';
import { ListAgentsUseCase } from '../../../domain/agent/list-agents.use-case';
import { UpdateAgentUseCase } from '../../../domain/agent/update-agent.use-case';
import { CreateAgentUseCase } from '../../../domain/agent/create-agent.use-case';
import { AgentType } from './agent.type';
import { AgentModel } from '../../../domain/model/agent.model';

@Service()
@Resolver()
export class AgentResolver {
  constructor(
    private readonly listAgentsUseCase: ListAgentsUseCase,
    private readonly createAgentUseCase: CreateAgentUseCase,
    private readonly updateAgentUseCase: UpdateAgentUseCase,
  ) { }

  @Query(() => [AgentType], { description: 'Get all agents' })
  listAgents(): Promise<AgentModel[]> {
    return this.listAgentsUseCase.exec();
  }

  @Mutation(() => AgentType, { description: 'Create a new agent' })
  createAgent(@Arg('name') name: string): Promise<AgentModel> {
    return this.createAgentUseCase.exec(name);
  }

  @Mutation(() => AgentType, { description: 'Update an agent' })
  updateAgent(
    @Arg('id') id: number,
    @Arg('name') name: string,
  ): Promise<AgentModel> {
    return this.updateAgentUseCase.exec(id, name);
  }

}
