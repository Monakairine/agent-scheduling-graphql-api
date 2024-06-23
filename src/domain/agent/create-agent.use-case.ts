import { Service } from 'typedi';
import { AgentDbDataSource } from '../../data/source/agent.db.datasource';
import { AgentModel } from '../model/agent.model';

@Service()
export class CreateAgentUseCase {
  constructor(private readonly agentDbDataSource: AgentDbDataSource) {}

  async exec(name: string): Promise<AgentModel> {
    // TO DO: Implement validation to block creation of accounts with the same name
    try {
      return await this.agentDbDataSource.create({ name });
    } catch (error) {
      throw new Error(`Failed to create account: ${error}`);
    }
  }
}
