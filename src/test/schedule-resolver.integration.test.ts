import { expect } from 'chai';
import request from 'supertest';
import { prisma } from '../../src/data/db/prisma-client';
import { offsetDateByHours, createTestAccounts, createTestAgents } from './test.utils';
import { ScheduleModel } from '../domain/model/schedule.model';

const serverUrl = `http://localhost:${process.env.PORT}`;

describe('ScheduleResolver - Integration Tests', () => {

  let account_id: number;
  let agent_id: number;

  beforeEach(async () => {
    account_id = (await createTestAccounts(1))[0].id;
    agent_id = (await createTestAgents(1))[0].id;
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
        { id: '1', account_id, agent_id, start_time: new Date(), end_time: offsetDateByHours(new Date(), 1) },
        { id: '2', account_id, agent_id, start_time: new Date(), end_time: offsetDateByHours(new Date(), 1) },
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
        account_id,
        agent_id,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 1),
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
        account_id,
        agent_id,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), -1),
      },
    };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.errors).to.exist;
    expect(response.body.errors[0].message).to.equal('End time must be after start time');
  });

  it('createSchedule - should throw an error if there is an overlapping schedule', async () => {

    await prisma.schedule.create({
      data: {
        account_id,
        agent_id,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 1),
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
        account_id,
        agent_id,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 2),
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
        account_id,
        agent_id,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 1),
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

  it('updateSchedule - should update a schedule successfully', async () => {

    const originalScheduleData = {
      account_id,
      agent_id,
      start_time: new Date(),
      end_time: offsetDateByHours(new Date(), 1),
    };

    const originalSchedule = await prisma.schedule.create({
      data: originalScheduleData,
    });

    const mutation = `
      mutation UpdateSchedule($data: UpdateScheduleInput!) {
        updateSchedule(data: $data) {
          id
          account_id
          agent_id
          start_time
          end_time
        }
      }
    `;

    const updatedScheduleData = {
      id: originalSchedule.id,
      start_time: new Date(new Date().getTime() + 7200000), // 2 hours later
      end_time: new Date(new Date().getTime() + 10800000),  // 3 hours later
    };

    const variables = {
      data: updatedScheduleData,
    };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.data.updateSchedule.id).to.equal(originalSchedule.id);
    expect(new Date(response.body.data.updateSchedule.start_time).getTime()).to.equal(updatedScheduleData.start_time.getTime());
    expect(new Date(response.body.data.updateSchedule.end_time).getTime()).to.equal(updatedScheduleData.end_time.getTime());
  });

  it('updateSchedule - should throw an error if end time is before start time', async () => {
    const schedule = await prisma.schedule.create({
      data: {
        account_id,
        agent_id,
        start_time: new Date(),
        end_time: new Date(new Date().getTime() + 3600000),
      },
    });

    const mutation = `
      mutation UpdateSchedule($data: UpdateScheduleInput!) {
        updateSchedule(data: $data) {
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
        id: schedule.id,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), -1)
      },
    };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.errors).to.exist;
    expect(response.body.errors[0].message).to.equal('End time must be after start time');
  });

  it('updateSchedule - should throw an error if there is an overlapping schedule', async () => {
    const originalScheduleData = {
      account_id,
      agent_id,
      start_time: new Date(),
      end_time: offsetDateByHours(new Date(), 1),
    };

    const originalSchedule = await prisma.schedule.create({
      data: originalScheduleData,
    });

    await prisma.schedule.create({
      data: {
        account_id,
        agent_id,
        start_time: offsetDateByHours(new Date(), 1),
        end_time: offsetDateByHours(new Date(), 2),
      },
    });

    const mutation = `
      mutation UpdateSchedule($data: UpdateScheduleInput!) {
        updateSchedule(data: $data) {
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
        id: originalSchedule.id,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 2),
      },
    };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.errors).to.exist;
    expect(response.body.errors[0].message).to.equal('There is an overlapping schedule for the same agent and account');
  });

  it('updateSchedule - should throw an error if the agent does not exist', async () => {
    const originalScheduleData = {
      account_id,
      agent_id,
      start_time: new Date(),
      end_time: offsetDateByHours(new Date(), 1)
    };

    const originalSchedule = await prisma.schedule.create({
      data: originalScheduleData,
    });

    const mutation = `
      mutation UpdateSchedule($data: UpdateScheduleInput!) {
        updateSchedule(data: $data) {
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
        id: originalSchedule.id,
        agent_id: 99999,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 1),
      },
    };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.errors).to.exist;
    expect(response.body.errors[0].message).to.equal('Agent not found');
  });

  it('updateSchedule - should throw an error if the account does not exist', async () => {
    const originalScheduleData = {
      account_id,
      agent_id,
      start_time: new Date(),
      end_time: offsetDateByHours(new Date(), 1),
    };

    const originalSchedule = await prisma.schedule.create({
      data: originalScheduleData,
    });

    const mutation = `
      mutation UpdateSchedule($data: UpdateScheduleInput!) {
        updateSchedule(data: $data) {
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
        id: originalSchedule.id,
        account_id: 9999,
        end_time: offsetDateByHours(new Date(), 1),
      },
    };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.errors).to.exist;
    expect(response.body.errors[0].message).to.equal('Account not found');
  });

  it('findSchedule - should find a schedule by id', async () => {

    const scheduleData: ScheduleModel = {
      id: '1',
      account_id,
      agent_id,
      start_time: new Date(),
      end_time: offsetDateByHours(new Date(), 1),
    };

    const createdSchedule = await prisma.schedule.create({
      data: scheduleData,
    });

    const query = `
      query FindSchedule($id: String!) {
        findSchedule(id: $id) {
          id
          account_id
          agent_id
          start_time
          end_time
        }
      }
    `;

    const variables = { id: createdSchedule.id };

    const response = await request(serverUrl).post('/graphql').send({ query, variables });

    expect(response.status).to.equal(200);
    const foundSchedule = response.body.data.findSchedule;

    expect(foundSchedule).to.deep.equal({
      id: createdSchedule.id,
      account_id: createdSchedule.account_id,
      agent_id: createdSchedule.agent_id,
      start_time: createdSchedule.start_time.toISOString(),
      end_time: createdSchedule.end_time.toISOString(),
    });
  });
});



