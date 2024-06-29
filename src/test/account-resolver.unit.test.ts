import { expect } from 'chai';
import sinon from 'sinon';
import { AgentModel } from '../domain/model/agent.model';
import { AccountResolver } from '../api/graphql/account/account.resolver';
import { ListAccountsUseCase } from '../domain/account/list-accounts.use-case';
import { CreateAccountUseCase } from '../domain/account/create-account.use-case';
import { UpdateAccountUseCase } from '../domain/account/update-account.use-case';
import { DeleteAccountUseCase } from '../domain/account/delete-account.use-case';
import { AccountModel } from '../domain/model/account.model';

describe('AccountResolver - Unit Tests', () => {
  let accountResolver: AccountResolver;
  let listAccountsUseCase: sinon.SinonStubbedInstance<ListAccountsUseCase>;
  let createAccountUseCase: sinon.SinonStubbedInstance<CreateAccountUseCase>;
  let updateAccountUseCase: sinon.SinonStubbedInstance<UpdateAccountUseCase>;
  let deleteAccountUseCase: sinon.SinonStubbedInstance<DeleteAccountUseCase>;

  beforeEach(() => {
    listAccountsUseCase = sinon.createStubInstance(ListAccountsUseCase);
    createAccountUseCase = sinon.createStubInstance(CreateAccountUseCase);
    updateAccountUseCase = sinon.createStubInstance(UpdateAccountUseCase);
    deleteAccountUseCase = sinon.createStubInstance(DeleteAccountUseCase);

    accountResolver = new AccountResolver(
      listAccountsUseCase,
      createAccountUseCase,
      updateAccountUseCase,
      deleteAccountUseCase
    );
  });


  it('should list agents', async () => {
    const fakeAgents: AccountModel[] = [
      { id: 1, name: 'Acount 1' },
      { id: 2, name: 'Acount 2' },
      { id: 3, name: 'Acount 3' },
    ];

    listAccountsUseCase.exec.resolves(fakeAgents);

    const result = await accountResolver.listAccounts();

    expect(result).to.have.lengthOf(3);
    expect(result).to.deep.equal(fakeAgents);
    sinon.assert.calledOnce(listAccountsUseCase.exec);
  });


  it('should create an agent', async () => {
    const newAgent: AgentModel = { id: 1, name: 'New Account' };

    createAccountUseCase.exec.resolves(newAgent);

    const result = await accountResolver.createAccount('New Account');

    expect(result).to.deep.equal(newAgent);
    sinon.assert.calledOnceWithExactly(createAccountUseCase.exec, 'New Account');
  });


  it('should update an agent', async () => {
    const updatedAgent: AgentModel = { id: 1, name: 'Updated Agent' };

    updateAccountUseCase.exec.resolves(updatedAgent);

    const result = await accountResolver.updateAccount(1, 'Updated Agent');

    expect(result).to.deep.equal(updatedAgent);
    sinon.assert.calledOnceWithExactly(updateAccountUseCase.exec, 1, 'Updated Agent');
  });


  it('should delete an agent', async () => {
    deleteAccountUseCase.exec.resolves('Agent deleted successfully');

    const result = await accountResolver.deleteAccount(1);

    expect(result).to.equal('Agent deleted successfully');
    sinon.assert.calledOnceWithExactly(deleteAccountUseCase.exec, 1);
  });
});

