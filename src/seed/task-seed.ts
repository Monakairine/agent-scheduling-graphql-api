import { PrismaClient } from '@prisma/client';
import { TaskEnum } from '../domain/model/task.model';

const prisma = new PrismaClient();

export async function seedTasks() {
  try {
    const schedules = await prisma.schedule.findMany({ select: { id: true, account_id: true } });

    if (schedules.length === 0) {
      throw new Error('No schedules found. Seed the schedules first.');
    }

    const tasks = [];

    for (const schedule of schedules) {
      for (let k = 1; k <= 5; k++) {
        const startTime = new Date();

        tasks.push({
          account_id: schedule.account_id,
          schedule_id: schedule.id,
          start_time: startTime,
          duration: 60,
          type: k % 2 === 0 ? TaskEnum.work : TaskEnum.break,
        });
      }
    }

    await prisma.task.createMany({ data: tasks });
    console.info('Tasks seeded successfully');
  } catch (error) {
    console.error('Error seeding tasks:', error);
  } finally {
    await prisma.$disconnect();
  }
}

