import { Service } from 'typedi';
import { AgentDbDataSource } from '../../data/source/agent.db.datasource';
import { AgentModel } from '../model/agent.model';

@Service()
export class ListAgentsUseCase {
  constructor(private readonly agentDbDataSource: AgentDbDataSource) {}

  async exec(): Promise<AgentModel[]> {
    try {
      return await this.agentDbDataSource.findAll();
    } catch (error) {
      throw new Error(`Failed to list accounts: ${error}`);
    }
  }
}
