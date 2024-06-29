import { Service } from 'typedi';
import { ScheduleDbDataSource } from '../../data/source/schedule.db.datasource';
import { ScheduleModel } from '../model/schedule.model';

@Service()
export class FindScheduleUseCase {
    constructor(
        private readonly scheduleDatasource: ScheduleDbDataSource,
    ) { }

    async exec(id: string): Promise<ScheduleModel> {
        const schedule = await this.scheduleDatasource.findById(id);
        if (!schedule) {
            throw new Error(`Schedule not found`);
        }
        return schedule;
    }
}
