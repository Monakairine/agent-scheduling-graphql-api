import { Account } from '@prisma/client';
import { prisma } from './db/prisma-client';
import { Service } from 'typedi';

@Service()
export class AccountDbDataSource {
  async create(data: { name: string }): Promise<Account> {
    return await prisma.account.create({ data });
  }

  async update(id: number, data: { name: string }): Promise<Account> {
    return await prisma.account.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<Account> {
    return await prisma.account.delete({ where: { id } });
  }

  async findById(id: number): Promise<Account | null> {
    return await prisma.account.findUnique({ where: { id } });
  }

  async findAll(): Promise<Account[]> {
    return await prisma.account.findMany({
      include: {
        schedules: true,
        tasks: true,
      },
    });
  }
}
