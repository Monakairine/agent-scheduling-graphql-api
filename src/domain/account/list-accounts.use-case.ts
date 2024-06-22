import { Account } from '@prisma/client';
import { Service } from 'typedi';
import { AccountDbDataSource } from '../../data/source/account.db.datasource';

@Service()
export class ListAccountsUseCase {
  constructor(private readonly accountDbDataSource: AccountDbDataSource) {}

  async exec(): Promise<Account[]> {
    try {
      return await this.accountDbDataSource.findAll();
    } catch (error) {
      throw new Error(`Failed to list accounts: ${error}`);
    }
  }
}
