/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';
import { Service } from 'typedi';
import { TaskEnum } from '../domain/model/task.model';

@Service()
export class TaskSeeds {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  private async fetchSchedules() {
    const schedules = await this.prisma.schedule.findMany({ select: { id: true, account_id: true } });

    if (schedules.length === 0) {
      throw new Error('No schedules found. Seed the schedules first.');
    }

    return schedules;
  }

  private generateTasks(schedules: { id: string, account_id: number }[]) {
    const tasks: Array<{
      account_id: number;
      schedule_id: string;
      start_time: Date;
      duration: number;
      type: TaskEnum;
    }> = [];

    schedules.forEach((schedule) => {
      Array.from({ length: 5 }).forEach((_, k) => {
        const startTime = new Date();

        tasks.push({
          account_id: schedule.account_id,
          schedule_id: schedule.id,
          start_time: startTime,
          duration: 60,
          type: k % 2 === 0 ? TaskEnum.work : TaskEnum.break,
        });
      });
    });

    return tasks;
  }

  public async seed() {
    try {
      const schedules = await this.fetchSchedules();
      const tasks = this.generateTasks(schedules);

      await this.prisma.task.createMany({ data: tasks });
      console.info('Tasks seeded successfully');
    } catch (error) {
      console.error('Error seeding tasks:', error);
    } finally {
      await this.prisma.$disconnect();
    }
  }
}
