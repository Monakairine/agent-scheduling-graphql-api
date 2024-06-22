import { Account } from '@prisma/client';
import { AccountDbDataSource } from '../../data/account.db.datasource';
import { Service } from 'typedi';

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
