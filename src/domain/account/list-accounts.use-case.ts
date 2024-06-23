import { Service } from 'typedi';
import { AccountDbDataSource } from '../../data/source/account.db.datasource';
import { AccountModel } from '../model/account.model';

@Service()
export class ListAccountsUseCase {
  constructor(private readonly accountDbDataSource: AccountDbDataSource) {}

  async exec(): Promise<AccountModel[]> {
    try {
      return await this.accountDbDataSource.findAll();
    } catch (error) {
      throw new Error(`Failed to list accounts: ${error}`);
    }
  }
}
