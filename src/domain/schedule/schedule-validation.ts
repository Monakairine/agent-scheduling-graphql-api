import { Service } from "typedi";
import { AccountDbDataSource } from "../../data/source/account.db.datasource";
import { AgentDbDataSource } from "../../data/source/agent.db.datasource";
import { ScheduleDbDataSource } from "../../data/source/schedule.db.datasource";
import { ScheduleModel } from "../model/schedule.model";
import { setSecondsToZero } from "../../utils/rount-time.utils";

export interface ScheduleValidationServiceModel {
    ensureScheduleExists(id: string): Promise<ScheduleModel>;
    validateTime(params: { start_time: Date, end_time: Date }): void;
    ensureAccountExists(account_id: number): Promise<void>;
    ensureAgentExists(agent_id: number): Promise<void>;
    ensureNoOverlappingSchedules(account_id: number, agent_id: number, start_time: Date, end_time: Date, excluded_schedule_id?: string): Promise<void>;
}

@Service()
export class ScheduleValidationService implements ScheduleValidationServiceModel {
    constructor(
        private readonly scheduleDbDataSource: ScheduleDbDataSource,
        private readonly accountDbDataSource: AccountDbDataSource,
        private readonly agentDbDataSource: AgentDbDataSource
    ) { }

    validateTime({ start_time, end_time }: { start_time: Date, end_time: Date }): void {
        if (end_time.getTime() <= start_time.getTime()) {
            throw new Error('End time must be after start time');
        }
    }

    async ensureScheduleExists(id: string): Promise<ScheduleModel> {
        const schedule = await this.scheduleDbDataSource.findById(id);
        if (!schedule) {
            throw new Error(`Schedule not found`);
        }
        return schedule;
    }

    async ensureAccountExists(account_id: number): Promise<void> {
        const account = await this.accountDbDataSource.findById(account_id);
        if (!account) {
            throw new Error(`Account not found`);
        }
    }

    async ensureAgentExists(agent_id: number): Promise<void> {
        const agent = await this.agentDbDataSource.findById(agent_id);
        if (!agent) {
            throw new Error(`Agent not found`);
        }
    }

    async ensureNoOverlappingSchedules(account_id: number, agent_id: number, start_time: Date, end_time: Date, excluded_schedule_id?: string): Promise<void> {
        const overlappingSchedules = await this.scheduleDbDataSource.findOverlappingSchedules(account_id, agent_id, setSecondsToZero(start_time), setSecondsToZero(end_time), excluded_schedule_id);
        if (overlappingSchedules.length > 0) {
            throw new Error('There is an overlapping schedule for the same agent and account');
        }
    }
}