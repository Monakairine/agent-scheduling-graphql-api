import { expect } from 'chai';
import request from 'supertest';
import { prisma } from '../../src/data/db/prisma-client';
import { createTestAccounts, createTestAgents } from './test.utils';

const serverUrl = `http://localhost:${process.env.PORT}`;

describe('ScheduleResolver Integration Tests', () => {

  let accountId: number;
  let agentId: number;

  beforeEach(async () => {
    accountId = (await createTestAccounts(1))[0].id;
    agentId = (await createTestAgents(1))[0].id;
  });


  afterEach(async () => {
    await prisma.task.deleteMany();
    await prisma.schedule.deleteMany();
    await prisma.agent.deleteMany();
    await prisma.account.deleteMany();
  })

  after(async () => {
    await prisma.$disconnect();
  });


  it('listSchedules - should list all schedules', async () => {

    await prisma.schedule.createMany({
      data: [
        { id: '1', account_id: accountId, agent_id: agentId, start_time: new Date(), end_time: new Date(new Date().getTime() + 3600000) },
        { id: '2', account_id: accountId, agent_id: agentId, start_time: new Date(), end_time: new Date(new Date().getTime() + 3600000) },
      ],
    });

    const query = `
        query {
          listSchedules {
            id
            account_id
            agent_id
            start_time
            end_time
          }
        }
      `;

    const response = await request(serverUrl).post('/graphql').send({ query });

    expect(response.status).to.equal(200);
    expect(response.body.data.listSchedules).to.have.lengthOf(2);
  });

  it('createSchedule - should create a new schedule with correct start and end times', async () => {

    const mutation = `
        mutation CreateSchedule($data: CreateScheduleInput!) {
          createSchedule(data: $data) {
            id
            account_id
            agent_id
            start_time
            end_time
          }
        }
      `;

    const variables = {
      data: {
        account_id: accountId,
        agent_id: agentId,
        start_time: new Date(),
        end_time: new Date(new Date().getTime() + 3600000), // 1 hour later
      },
    };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.data.createSchedule.account_id).to.equal(variables.data.account_id);
    expect(response.body.data.createSchedule.agent_id).to.equal(variables.data.agent_id);
    expect(response.body.data.createSchedule.start_time).to.equal(variables.data.start_time.toISOString());
    expect(response.body.data.createSchedule.end_time).to.equal(variables.data.end_time.toISOString());
  });

  it('createSchedule - should throw an error if end time is before start time', async () => {

    const mutation = `
        mutation CreateSchedule($data: CreateScheduleInput!) {
          createSchedule(data: $data) {
            id
            account_id
            agent_id
            start_time
            end_time
          }
        }
      `;

    const variables = {
      data: {
        account_id: accountId,
        agent_id: agentId,
        start_time: new Date(),
        end_time: new Date(new Date().getTime() - 3600000), // 1 hour earlier
      },
    };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.errors).to.exist;
    expect(response.body.errors[0].message).to.equal('End time must be after start time');
  });


  it('createSchedule - should throw an error if there is an overlapping schedule', async () => {

    // Create an existing schedule
    await prisma.schedule.create({
      data: {
        account_id: accountId,
        agent_id: agentId,
        start_time: new Date(),
        end_time: new Date(new Date().getTime() + 7200000),
      },
    });

    const mutation = `
      mutation CreateSchedule($data: CreateScheduleInput!) {
        createSchedule(data: $data) {
          id
          account_id
          agent_id
          start_time
          end_time
        }
      }
    `;

    const variables = {
      data: {
        account_id: accountId,
        agent_id: agentId,
        start_time: new Date(),
        end_time: new Date(new Date().getTime() + 10800000),
      },
    };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.errors).to.exist;
    expect(response.body.errors[0].message).to.equal('There is an overlapping schedule for the same agent and account');
  });


  it('deleteSchedule - should delete a schedule', async () => {
    const schedule = await prisma.schedule.create({
      data: {
        account_id: accountId,
        agent_id: agentId,
        start_time: new Date(),
        end_time: new Date(new Date().getTime() + 10800000), // 3 hours later
      },
    });

    const mutation = `
        mutation DeleteSchedule($id: String!) {
          deleteSchedule(id: $id)
        }
      `;

    const variables = { id: schedule.id };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.data.deleteSchedule).to.equal('Schedule deleted');

    const deletedSchedule = await prisma.schedule.findUnique({ where: { id: schedule.id } });
    expect(deletedSchedule).to.be.null;
  });
});


