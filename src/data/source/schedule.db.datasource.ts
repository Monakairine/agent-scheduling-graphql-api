import { Schedule, Task } from '@prisma/client';
import { Service } from 'typedi';
import { prisma } from '../db/prisma-client';
import { UpdateScheduleModel } from '../../domain/model/schedule.model';

@Service()
export class ScheduleDbDataSource {
  async create(data: { account_id: number; agent_id: number; start_time: Date; end_time: Date }): Promise<Schedule> {
    return prisma.schedule.create({ data });
  }

  async update(data: UpdateScheduleModel): Promise<Schedule> {
    return prisma.schedule.update({
      where: { id: data.id },
      data,
    });
  }

  async delete(id: string): Promise<Schedule> {
    return prisma.schedule.delete({ where: { id } });
  }

  async findById(id: string): Promise<Schedule | null> {
    return prisma.schedule.findUnique({ where: { id } });
  }

  async findAll(): Promise<Schedule[]> {
    return prisma.schedule.findMany();
  }

  async findOverlappingSchedules(account_id: number, agent_id: number, start_time: Date, end_time: Date): Promise<Schedule[]> {
    return prisma.schedule.findMany({
      where: {
        account_id,
        agent_id,
        OR: [
          {
            start_time: {
              lte: end_time,
            },
            end_time: {
              gte: start_time,
            },
          },
        ],
      },
    });
  }

}
