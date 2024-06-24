import { expect } from 'chai';
import request from 'supertest';
import { prisma } from '../data/db/prisma-client';
import { AgentModel } from '../domain/model/agent.model';

const serverUrl = `http://localhost:${process.env.PORT}`;


describe('AgentResolver tests', () => {
  after(async () => {
    await prisma.$disconnect();
  });

  const addFakeAgents = async () => {
    const agents = [];
    for (let i = 1; i <= 5; i++) {
      agents.push({ name: `Agent ${i}` });
    }
    await prisma.agent.createMany({ data: agents });
  };

  it('should list agents', async () => {
    await prisma.agent.deleteMany(); 
    await addFakeAgents();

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
    expect(response.body.data.listAgents).to.have.lengthOf(5);
    response.body.data.listAgents.forEach((agent: AgentModel, index: number) => {
      expect(agent.name).to.equal(`Agent ${index + 1}`);
    });
  });

  it('should create an agent', async () => {
    await prisma.agent.deleteMany();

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
