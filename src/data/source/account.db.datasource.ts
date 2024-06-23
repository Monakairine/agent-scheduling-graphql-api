import { Service } from 'typedi';
import { prisma } from '../db/prisma-client';
import { AccountModel } from '../../domain/model/account.model';

@Service()
export class AccountDbDataSource {
  async create(data: { name: string }): Promise<AccountModel> {
    return prisma.account.create({ data });
  }

  async update(id: number, data: { name: string }): Promise<AccountModel> {
    return prisma.account.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<AccountModel> {
    return prisma.account.delete({ where: { id } });
  }

  async findById(id: number): Promise<AccountModel | null> {
    return prisma.account.findUnique({ where: { id } });
  }

  async findAll(): Promise<AccountModel[]> {
    return prisma.account.findMany();
  }
}
