import { Task, TaskEnum } from '@prisma/client';
import { Service } from 'typedi';
import { prisma } from '../db/prisma-client';
import { CreateTaskModel } from '../../domain/model/task.model';

@Service()
export class TaskDbDataSource {
  async create(data: CreateTaskModel): Promise<Task> {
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

  async findOverlappingTasks(account_id: number, schedule_id: string, start_time: Date, duration: number): Promise<Task[]> {
    const end_time = new Date(start_time.getTime() + duration * 60000);

    return await prisma.task.findMany({
      where: {
        account_id: account_id,
        schedule_id: schedule_id,
        AND: [
          {
            start_time: {
              lt: end_time,
            },
          },
          {
            start_time: {
              gt: new Date(start_time.getTime() - duration * 60000),
            },
          },
        ],
      },
    });
  }

}
