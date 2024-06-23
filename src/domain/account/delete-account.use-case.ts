import { Service } from 'typedi';
import { AccountDbDataSource } from '../../data/source/account.db.datasource';

@Service()
export class DeleteAccountUseCase {
  constructor(private readonly accountDbDataSource: AccountDbDataSource) {}

  async exec(id: number): Promise<string> {
    // TO DO: Implement validation to verify if the account exists before trying to delete it
    try {
      await this.accountDbDataSource.delete(id);

      return 'Account deleted successfully!';
    } catch (error) {
      throw new Error(`Failed to delete account with id ${id}: ${error}`);
    }
  }
}
