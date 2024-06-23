/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';
import { Service } from 'typedi';

@Service()
export class DeleteAllData {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async execute() {
    try {
      await this.prisma.task.deleteMany({});
      await this.prisma.schedule.deleteMany({});
      await this.prisma.account.deleteMany({});
      await this.prisma.agent.deleteMany({});
      console.info('All data deleted successfully');
    } catch (error) {
      console.error('Error deleting data:', error);
    } finally {
      await this.prisma.$disconnect();
    }
  }
}
