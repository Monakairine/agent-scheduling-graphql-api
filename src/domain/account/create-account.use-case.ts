import { Service } from 'typedi';
import { AccountDbDataSource } from '../../data/source/account.db.datasource';
import { AccountModel } from '../model/account.model';

@Service()
export class CreateAccountUseCase {
  constructor(private readonly accountDbDataSource: AccountDbDataSource) {}

  async exec(name: string): Promise<AccountModel> {
    // TO DO: Implement validation to block creation of accounts with the same name
    try {
      return await this.accountDbDataSource.create({ name });
    } catch (error) {
      throw new Error(`Failed to create account: ${error}`);
    }
  }
}
