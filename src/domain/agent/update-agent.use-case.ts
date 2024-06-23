import { Service } from 'typedi';
import { AgentDbDataSource } from '../../data/source/agent.db.datasource';
import { AgentModel } from '../model/agent.model';

@Service()
export class UpdateAgentUseCase {
  constructor(private readonly agentDbDataSource: AgentDbDataSource) {}

  async exec(id: number, name: string): Promise<AgentModel> {
    try {
      return await this.agentDbDataSource.update(id, { name });
    } catch (error) {
      throw new Error(`Failed to update agent with id ${id}: ${error}`);
    }
  }
}
