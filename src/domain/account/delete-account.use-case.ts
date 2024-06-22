import { Account } from '@prisma/client';
import { Service } from 'typedi';
import { AccountDbDataSource } from '../../data/source/account.db.datasource';

@Service()
export class DeleteAccountUseCase {
  constructor(private readonly accountDbDataSource: AccountDbDataSource) {}

  async exec(id: number): Promise<Account> {
    try {
      return await this.accountDbDataSource.delete(id);
    } catch (error) {
      throw new Error(`Failed to delete account with id ${id}: ${error}`);
    }
  }
}
