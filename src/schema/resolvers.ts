import { ListAccountsUseCase } from '../domain/account/list-account.use-case';
import { Container } from 'typedi';
import { CreateAccountUseCase } from '../domain/account/create-account.use-case';
import { DeleteAccountUseCase } from '../domain/account/delete-account.use-case';
import { UpdateAccountUseCase } from '../domain/account/update-account.use-case';


export const resolvers = {
  Query: {
    listAccounts: async () => {
      const useCase = Container.get(ListAccountsUseCase);
      return await useCase.exec();
    }
  },
  
  Mutation: {
    createAccount: async (_: any, { name }: { name: string }) => {
      const useCase = Container.get(CreateAccountUseCase);
      return await useCase.exec(name);
    },

    deleteAccount: async (_: any, { id }: { id: number }) => {  
      const useCase = Container.get(DeleteAccountUseCase);
      return await useCase.exec(id);    
    },

    updateAccount: async (_: any, { id, name }: { id: number, name: string }) => {
      const useCase = Container.get(UpdateAccountUseCase);
      return await useCase.exec(id, name);
    },
  }
};
