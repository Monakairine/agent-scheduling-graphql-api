import { Account } from '@prisma/client';
import { Service } from 'typedi';
import { AccountDbDataSource } from '../../data/source/account.db.datasource';

@Service()
export class UpdateAccountUseCase {
  constructor(private readonly accountDbDataSource: AccountDbDataSource) {}

  async exec(id: number, name: string): Promise<Account> {
    try {
      return await this.accountDbDataSource.update(id, { name });
    } catch (error) {
      throw new Error(`Failed to update account with id ${id}: ${error}`);
    }
  }
}
