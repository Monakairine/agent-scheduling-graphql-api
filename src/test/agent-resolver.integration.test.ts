import { expect } from 'chai';
import request from 'supertest';
import { prisma } from '../data/db/prisma-client';
import { AgentModel } from '../domain/model/agent.model';
import { createTestAgents } from './test.utils';

const serverUrl = `http://localhost:${process.env.PORT}`;

describe('AgentResolver - Integration Tests', () => {

  afterEach(async () => {
    await prisma.agent.deleteMany();
  }
  );

  after(async () => {
    await prisma.$disconnect();
  });


  it('listAgents - should list agents', async () => {
    const totalFakeAgents = 5;

    await createTestAgents(totalFakeAgents);

    const query = `
      query {
        listAgents {
          id
          name
        }
      }
    `;
    const response = await request(serverUrl).post('/graphql').send({ query });

    expect(response.status).to.equal(200);
    expect(response.body.data.listAgents).to.have.lengthOf(totalFakeAgents);
    response.body.data.listAgents.forEach((agent: AgentModel, index: number) => {
      expect(agent.name).to.equal(`Agent ${index + 1}`);
    });
  });

  it('createAgent - should create an agent', async () => {

    const query = `
      mutation CreateAgent($name: String!) {
        createAgent(name: $name) {
          id
          name
        }
      }
    `;
    const variables = { name: 'New Agent' };
    const response = await request(serverUrl).post('/graphql').send({ query, variables });

    expect(response.status).to.equal(200);
    const createdAgent = response.body.data.createAgent;

    expect(createdAgent).to.have.property('id');
    expect(createdAgent.name).to.equal('New Agent');

    const agentInDb = await prisma.agent.findUnique({ where: { id: createdAgent.id } });
    expect(agentInDb).to.not.be.null;
    expect(agentInDb?.name).to.equal('New Agent');
  });
});
