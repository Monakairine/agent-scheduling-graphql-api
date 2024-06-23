import { Service } from 'typedi';
import { AgentDbDataSource } from '../../data/source/agent.db.datasource';

@Service()
export class DeleteAgentUseCase {
  constructor(private readonly agentDbDataSource: AgentDbDataSource) {}

  async exec(id: number): Promise<string> {
    // TO DO: Implement validation to verify if the agent exists before trying to delete it
    try {
      await this.agentDbDataSource.delete(id);

      return 'Agent deleted successfully!';
    } catch (error) {
      throw new Error(`Failed to delete account with id ${id}: ${error}`);
    }
  }
}
