import { Task, TaskEnum } from '@prisma/client';
import { Service } from 'typedi';
import { prisma } from '../db/prisma-client';

@Service()
export class TaskDbDataSource {
  async create(data: { account_id: number; schedule_id: string; start_time: Date; duration: number; type: TaskEnum }): Promise<Task> {
    return prisma.task.create({ data });
  }

  async update(id: string, data: { start_time?: Date; duration?: number; type?: TaskEnum }): Promise<Task> {
    return prisma.task.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<Task> {
    return prisma.task.delete({ where: { id } });
  }

  async findById(id: string): Promise<Task | null> {
    return prisma.task.findUnique({ where: { id } });
  }

  async findAll(): Promise<Task[]> {
    return prisma.task.findMany();
  }

  async findOverlappingTasks(account_id: number, schedule_id: string, start_time: Date, end_time: Date): Promise<Task[]> {
    return prisma.task.findMany({
      where: {
        account_id,
        schedule_id,
        start_time: {
          lte: end_time,
        },
        AND: {
          start_time: {
            gte: start_time,
          },
        },
      },
    });
  }

}
