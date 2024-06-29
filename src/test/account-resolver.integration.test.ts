import { expect } from 'chai';
import request from 'supertest';
import { prisma } from '../data/db/prisma-client';
import { createTestAccounts } from './test.utils';

const serverUrl = `http://localhost:${process.env.PORT}`;

describe('AccountResolver - Integration Tests', () => {

  beforeEach(async () => {
    await prisma.account.deleteMany();
  }
  );

  after(async () => {
    await prisma.$disconnect();
  });


  it('listAccounts - should list accounts', async () => {
    const total = 5;

    const created = await createTestAccounts(total);

    const query = `
      query {
        listAccounts {
          id
          name
        }
      }
    `;
    const response = await request(serverUrl).post('/graphql').send({ query });


    expect(response.status).to.equal(200);
    expect(response.body.data.listAccounts).to.have.lengthOf(total);
    expect(response.body.data.listAccounts).to.deep.equal(created);
  });

  it('createAccount - should create an account', async () => {

    const query = `
      mutation CreateAccount($name: String!) {
        createAccount(name: $name) {
          id
          name
        }
      }
    `;

    const variables = { name: 'New Account' };
    const response = await request(serverUrl).post('/graphql').send({ query, variables });
    const createdAccount = response.body.data.createAccount;

    expect(response.status).to.equal(200);
    expect(createdAccount).to.have.property('id');
    expect(createdAccount.name).to.equal('New Account');
    const accountInDb = await prisma.account.findUnique({ where: { id: createdAccount.id } });
    expect(accountInDb).to.not.be.null;
    expect(accountInDb?.name).to.equal('New Account');
  });
});
