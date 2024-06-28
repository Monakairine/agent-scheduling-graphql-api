export interface ScheduleModel {
    id: string;
    account_id: number;
    agent_id: number;
    start_time: Date;
    end_time: Date;
}

export type CreateScheduleModel = Omit<ScheduleModel, 'id'>;

export interface UpdateScheduleModel {
    id: string;
    account_id?: number;
    agent_id?: number;
    start_time?: Date;
    end_time?: Date;
}