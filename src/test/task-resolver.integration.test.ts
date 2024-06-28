import { expect } from 'chai';
import request from 'supertest';
import { prisma } from '../../src/data/db/prisma-client';
import { createTestAccounts, createTestAgents, createTestSchedules } from './test.utils';

const serverUrl = `http://localhost:${process.env.PORT}`;

describe('TaskResolver Integration Tests', () => {

  let accountId: number;
  let scheduleId: string;
  let agentId: number;

  beforeEach(async () => {
    accountId = (await createTestAccounts(1))[0].id;
    agentId = (await createTestAgents(1))[0].id;
    scheduleId = (await createTestSchedules(1, accountId, agentId))[0].id;
  });

  afterEach(async () => {
    await prisma.task.deleteMany();
    await prisma.schedule.deleteMany();
    await prisma.agent.deleteMany();
    await prisma.account.deleteMany();
  });

  after(async () => {
    await prisma.$disconnect();
  });

  it('listTasks - should list all tasks', async () => {
    await prisma.task.createMany({
      data: [
        { account_id: accountId, schedule_id: scheduleId, start_time: new Date(), duration: 60, type: 'work' },
        { account_id: accountId, schedule_id: scheduleId, start_time: new Date(), duration: 30, type: 'break' },
      ],
    });

    const query = `
      query {
        listTasks {
          id
          account_id
          schedule_id
          start_time
          duration
          type
        }
      }
    `;

    const response = await request(serverUrl).post('/graphql').send({ query });

    expect(response.status).to.equal(200);
    expect(response.body.data.listTasks).to.have.lengthOf(2);
  });

  it('createTask - should create a new task', async () => {
    const mutation = `
      mutation CreateTask($data: CreateTaskInput!) {
        createTask(data: $data) {
          id
          account_id
          schedule_id
          start_time
          duration
          type
        }
      }
    `;

    const variables = {
      data: {
        account_id: accountId,
        schedule_id: scheduleId,
        start_time: new Date(),
        duration: 60,
        type: 'work',
      },
    };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.data.createTask.account_id).to.equal(variables.data.account_id);
    expect(response.body.data.createTask.schedule_id).to.equal(variables.data.schedule_id);
    expect(response.body.data.createTask.start_time).to.equal(variables.data.start_time.toISOString());
    expect(response.body.data.createTask.duration).to.equal(variables.data.duration);
    expect(response.body.data.createTask.type).to.equal(variables.data.type);
  });

  it('updateTask - should update an existing task', async () => {
    const task = await prisma.task.create({
      data: {
        account_id: accountId,
        schedule_id: scheduleId,
        start_time: new Date(),
        duration: 60,
        type: 'work',
      },
    });

    const mutation = `
      mutation UpdateTask($data: UpdateTaskInput!) {
        updateTask(data: $data) {
          id
          account_id
          schedule_id
          start_time
          duration
          type
        }
      }
    `;

    const variables = {
      data: {
        id: task.id,
        duration: 90,
        type: 'break',
      },
    };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.data.updateTask.id).to.equal(task.id);
    expect(response.body.data.updateTask.duration).to.equal(90);
    expect(response.body.data.updateTask.type).to.equal('break');
  });

  it('deleteTask - should delete a task', async () => {
    const task = await prisma.task.create({
      data: {
        account_id: accountId,
        schedule_id: scheduleId,
        start_time: new Date(),
        duration: 60,
        type: 'work',
      },
    });

    const mutation = `
      mutation DeleteTask($id: String!) {
        deleteTask(id: $id)
      }
    `;

    const variables = { id: task.id };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.data.deleteTask).to.equal('Task deleted');

    const deletedTask = await prisma.task.findUnique({ where: { id: task.id } });
    expect(deletedTask).to.be.null;
  });

  it('deleteTask - should throw an error if task does not exist', async () => {

    const mutation = `
      mutation DeleteTask($id: String!) {
        deleteTask(id: $id)
      }
    `;

    const variables = { id: 'nonexistent-id' };

    const response = await request(serverUrl).post('/graphql').send({ query: mutation, variables });

    expect(response.status).to.equal(200);
    expect(response.body.errors).to.exist;
    expect(response.body.errors[0].message).to.equal('Task not found');
  });
});
