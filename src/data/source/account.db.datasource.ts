import { Account } from '@prisma/client';
import { Service } from 'typedi';
import { prisma } from '../db/prisma-client';

@Service()
export class AccountDbDataSource {
  async create(data: { name: string }): Promise<Account> {
    return prisma.account.create({ data });
  }

  async update(id: number, data: { name: string }): Promise<Account> {
    return prisma.account.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<Account> {
    return prisma.account.delete({ where: { id } });
  }

  async findById(id: number): Promise<Account | null> {
    return prisma.account.findUnique({ where: { id } });
  }

  async findAll(): Promise<Account[]> {
    return prisma.account.findMany({
      include: {
        schedules: true,
        tasks: true,
      },
    });
  }
}
