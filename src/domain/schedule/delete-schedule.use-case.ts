import { Service } from 'typedi';
import { ScheduleDbDataSource } from '../../data/source/schedule.db.datasource';

@Service()
export class DeleteScheduleUseCase {
  constructor(private readonly scheduleDbDataSource: ScheduleDbDataSource) {}

  async exec(id: string): Promise<string> {
    await this.ensureScheduleExists(id);
    
    try {
      await this.scheduleDbDataSource.delete(id);
      return 'Schedule deleted';
    } catch (error) {
      throw new Error(`Failed to delete schedule`);
    }
  }


  private async ensureScheduleExists(id: string): Promise<void> {
    const schedule = await this.scheduleDbDataSource.findById(id);
    if (!schedule) {
      throw new Error(`Schedule not found`);
    }
  }
}
