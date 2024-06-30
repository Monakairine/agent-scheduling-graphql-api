/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';
import { Service } from 'typedi';

@Service()
export class AgentSeeds {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  private generateAgents() {
    const agents = [];
    for (let i = 1; i < 3; i += 1) {
      agents.push({
        name: `Agent ${i}`,
      });
    }
    return agents;
  }

  public async seed() {
    const agents = this.generateAgents();

    try {
      await this.prisma.agent.createMany({ data: agents });
      console.info('Agents seeded successfully');
    } catch (error) {
      console.error('Error seeding agents:', error);
    } finally {
      await this.prisma.$disconnect();
    }
  }
}
