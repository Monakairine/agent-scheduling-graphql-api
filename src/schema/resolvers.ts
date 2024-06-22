import { Container } from 'typedi';
import { ListAccountsUseCase } from '../domain/account/list-accounts.use-case';
import { CreateAccountUseCase } from '../domain/account/create-account.use-case';
import { DeleteAccountUseCase } from '../domain/account/delete-account.use-case';
import { UpdateAccountUseCase } from '../domain/account/update-account.use-case';

export const resolvers = {
  Query: {
    listAccounts: async () => {
      const useCase = Container.get(ListAccountsUseCase);
      return useCase.exec();
    },
  },

  Mutation: {
    createAccount: async (_: any, { name }: { name: string }) => {
      const useCase = Container.get(CreateAccountUseCase);
      return useCase.exec(name);
    },

    deleteAccount: async (_: any, { id }: { id: number }) => {
      const useCase = Container.get(DeleteAccountUseCase);
      return useCase.exec(id);
    },

    updateAccount: async (_: any, { id, name }: { id: number, name: string }) => {
      const useCase = Container.get(UpdateAccountUseCase);
      return useCase.exec(id, name);
    },
  },
};
