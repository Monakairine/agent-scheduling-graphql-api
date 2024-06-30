import { Schedule } from '@prisma/client';
import { Service } from 'typedi';
import { prisma } from '../db/prisma-client';
import { CreateScheduleModel, UpdateScheduleModel } from '../../domain/model/schedule.model';

@Service()
export class ScheduleDbDataSource {
  async create(data: CreateScheduleModel): Promise<Schedule> {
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

  async findOverlappingSchedules(account_id: number, agent_id: number, start_time: Date, end_time: Date, excluded_schedule_id?: string): Promise<Schedule[]> {

    return prisma.schedule.findMany({
      where: {
        account_id,
        agent_id,
        AND: [
          {
            start_time: {
              lt: end_time,
            },
            end_time: {
              gt: start_time,
            },
          },
          excluded_schedule_id ? { id: { not: excluded_schedule_id } } : {},
        ],
      },
    });
  }
}




