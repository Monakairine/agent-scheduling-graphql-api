import { Account } from '@prisma/client';
import { AccountDbDataSource } from '../../data/account.db.datasource';
import { Service } from 'typedi';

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
