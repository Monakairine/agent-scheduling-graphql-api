/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';
import { Service } from 'typedi';
import { AccountModel } from '../domain/model/account.model';
import { AggentModel } from '../domain/model/aggent.model';

@Service()
export class SchedulesSeed {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async seed() {
    try {
      const { accounts, agents } = await this.fetchIds();
      const schedules = this.generateSchedules(accounts, agents);

      await this.prisma.schedule.createMany({ data: schedules });
      console.info('Schedules seeded successfully');
    } catch (error) {
      console.error('Error seeding schedules:', error);
    } finally {
      await this.prisma.$disconnect();
    }
  }

  private async fetchIds() {
    const accounts = await this.prisma.account.findMany();
    const agents = await this.prisma.agent.findMany();

    if (accounts.length === 0 || agents.length === 0) {
      throw new Error('No accounts or agents found. Seed the accounts and agents first.');
    }

    return { accounts, agents };
  }

  private generateSchedules(accounts: AccountModel[], agents: AggentModel[]) {
    const schedules = [];

    for (let i = 0; i < accounts.length; i += 1) {
      const accountId = accounts[i].id;
      const agentId = agents[i % agents.length].id;

      for (let j = 1; j <= 5; j += 1) {
        const startTime = new Date();
        const endTime = new Date();
        endTime.setHours(startTime.getHours() + 2);

        schedules.push({
          account_id: accountId,
          agent_id: agentId,
          start_time: startTime,
          end_time: endTime,
        });
      }
    }

    return schedules;
  }
}
