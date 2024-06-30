import { Service } from 'typedi';
import {
  Arg, Mutation, Query, Resolver,
} from 'type-graphql';
import { ListAccountsUseCase } from '../../../domain/account/list-accounts.use-case';
import { AccountModel } from '../../../domain/model/account.model';
import { CreateAccountUseCase } from '../../../domain/account/create-account.use-case';
import { UpdateAccountUseCase } from '../../../domain/account/update-account.use-case';
import { AccountType } from './account.type';

@Service()
@Resolver()
export class AccountResolver {
  constructor(
    private readonly listAccountsUseCase: ListAccountsUseCase,
    private readonly createAccountUseCase: CreateAccountUseCase,
    private readonly updateAccountUseCase: UpdateAccountUseCase,
  ) { }

  @Query(() => [AccountType], { description: 'Get all accounts' })
  listAccounts(): Promise<AccountModel[]> {
    return this.listAccountsUseCase.exec();
  }

  @Mutation(() => AccountType, { description: 'Create a new account' })
  createAccount(@Arg('name') name: string): Promise<AccountModel> {
    return this.createAccountUseCase.exec(name);
  }

  @Mutation(() => AccountType, { description: 'Update an account' })
  updateAccount(
    @Arg('id') id: number,
    @Arg('name') name: string,
  ): Promise<AccountModel> {
    return this.updateAccountUseCase.exec(id, name);
  }

}
