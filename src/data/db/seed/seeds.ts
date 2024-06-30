import { Service } from 'typedi';
import { SchedulesSeed } from './schedule.seed';
import { TaskSeeds } from './task.seed';
import { AccountSeeds } from './accounts.seed';
import { AgentSeeds } from './agent.seed';
import { DeleteAllData } from './delete-all-data.seed';

@Service()
export class Seeds {
  constructor(
    private readonly deleteAllData: DeleteAllData,
    private readonly scheduleSeed: SchedulesSeed,
    private readonly taskSeed: TaskSeeds,
    private readonly agentSeed: AgentSeeds,
    private readonly accountSeed: AccountSeeds,
  ) { }

  public async run() {
    await this.deleteAllData.execute();
    await this.agentSeed.seed();
    await this.accountSeed.seed();
    await this.scheduleSeed.seed();
    await this.taskSeed.seed();
  }
}
