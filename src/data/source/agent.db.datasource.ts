import { Agent } from '@prisma/client';
import { Service } from 'typedi';
import { prisma } from '../db/prisma-client';

@Service()
export class AgentDbDataSource {
  async create(data: { name: string }): Promise<Agent> {
    return prisma.agent.create({ data });
  }

  async update(id: number, data: { name: string }): Promise<Agent> {
    return prisma.agent.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<Agent> {
    return prisma.agent.delete({ where: { id } });
  }

  async findById(id: number): Promise<Agent | null> {
    return prisma.agent.findUnique({ where: { id } });
  }

  async findAll(): Promise<Agent[]> {
    return prisma.agent.findMany();
  }
}
