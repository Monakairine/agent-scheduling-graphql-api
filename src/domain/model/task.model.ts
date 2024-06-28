import { TaskEnum } from "@prisma/client";

export interface TaskModel {
  id: string;
  account_id: number;
  schedule_id: string;
  start_time: Date;
  duration: number;
  type: TaskEnum;
}

export interface CreateTaskModel extends Omit<TaskModel, 'id'> { }

export interface UpdateTaskModel {
  id: string;
  account_id?: number;
  schedule_id?: string;
  start_time?: Date;
  duration?: number;
  type?: TaskEnum;
}