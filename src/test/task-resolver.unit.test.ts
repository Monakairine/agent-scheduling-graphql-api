import { expect } from 'chai';
import sinon from 'sinon';
import { CreateTaskUseCase } from '../../src/domain/task/create-task.use-case';
import { TaskDbDataSource } from '../../src/data/source/task.db.datasource';
import { ScheduleDbDataSource } from '../../src/data/source/schedule.db.datasource';
import { AccountDbDataSource } from '../../src/data/source/account.db.datasource';
import { TaskModel, UpdateTaskModel } from '../../src/domain/model/task.model';
import { TaskEnum } from '@prisma/client';
import { DeleteTaskUseCase } from '../domain/task/delete-task.use-case';
import { ListTasksUseCase } from '../domain/task/list-tasks.use-case';
import { FindTaskUseCase } from '../domain/task/find-task.use-case';
import { UpdateTaskUseCase } from '../domain/task/update-task.use-case';
import { offsetDateByHours } from './test.utils';

describe('TaskResolver - CreateTaskUseCase Unit Tests', () => {
  let createTaskUseCase: CreateTaskUseCase;
  let taskDbDataSource: sinon.SinonStubbedInstance<TaskDbDataSource>;
  let scheduleDbDataSource: sinon.SinonStubbedInstance<ScheduleDbDataSource>;
  let accountDbDataSource: sinon.SinonStubbedInstance<AccountDbDataSource>;

  beforeEach(() => {
    taskDbDataSource = sinon.createStubInstance(TaskDbDataSource);
    scheduleDbDataSource = sinon.createStubInstance(ScheduleDbDataSource);
    accountDbDataSource = sinon.createStubInstance(AccountDbDataSource);

    createTaskUseCase = new CreateTaskUseCase(taskDbDataSource, scheduleDbDataSource, accountDbDataSource);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('exec', () => {
    it('should create a new task', async () => {
      const newTask: TaskModel = { id: '1', account_id: 1, schedule_id: 'schedule-1', start_time: new Date(), duration: 60, type: TaskEnum.work };
      taskDbDataSource.create.resolves(newTask);
      accountDbDataSource.findById.resolves({ id: 1, name: 'Account 1' });
      scheduleDbDataSource.findById.resolves({ id: 'schedule-1', account_id: 1, agent_id: 1, start_time: new Date(), end_time: new Date() });
      taskDbDataSource.findOverlappingTasks.resolves([]);

      const result = await createTaskUseCase.exec({
        account_id: 1,
        schedule_id: 'schedule-1',
        start_time: new Date(),
        duration: 60,
        type: TaskEnum.work,
      });

      expect(result).to.deep.equal(newTask);
      sinon.assert.calledOnceWithExactly(taskDbDataSource.create, sinon.match.any);
    });

    it('should throw an error if there is an overlapping task', async () => {
      accountDbDataSource.findById.resolves({ id: 1, name: 'Account 1' });
      scheduleDbDataSource.findById.resolves({ id: 'schedule-1', account_id: 1, agent_id: 1, start_time: new Date(), end_time: new Date() });
      taskDbDataSource.findOverlappingTasks.resolves([{} as TaskModel]);

      try {
        await createTaskUseCase.exec({
          account_id: 1,
          schedule_id: 'schedule-1',
          start_time: new Date(),
          duration: 60,
          type: TaskEnum.work,
        });
      } catch (error: any) {
        expect(error.message).to.equal('There is an overlapping task for the same schedule and account');
      }
    });

    it('should throw an error if the account does not exist', async () => {
      accountDbDataSource.findById.resolves(null);

      try {
        await createTaskUseCase.exec({
          account_id: 1,
          schedule_id: 'schedule-1',
          start_time: new Date(),
          duration: 60,
          type: TaskEnum.work,
        });
      } catch (error: any) {
        expect(error.message).to.equal('Account not found');
      }
    });

    it('should throw an error if the schedule does not exist', async () => {
      accountDbDataSource.findById.resolves({ id: 1, name: 'Account 1' });
      scheduleDbDataSource.findById.resolves(null);

      try {
        await createTaskUseCase.exec({
          account_id: 1,
          schedule_id: 'nonexistent-schedule',
          start_time: new Date(),
          duration: 60,
          type: TaskEnum.work,
        });
      } catch (error: any) {
        expect(error.message).to.equal('Schedule not found');
      }
    });

    it('should throw an error if task creation fails', async () => {
      accountDbDataSource.findById.resolves({ id: 1, name: 'Account 1' });
      scheduleDbDataSource.findById.resolves({ id: 'schedule-1', account_id: 1, agent_id: 1, start_time: new Date(), end_time: new Date() });
      taskDbDataSource.findOverlappingTasks.resolves([]);
      taskDbDataSource.create.rejects(new Error('Database error'));

      try {
        await createTaskUseCase.exec({
          account_id: 1,
          schedule_id: 'schedule-1',
          start_time: new Date(),
          duration: 60,
          type: TaskEnum.work,
        });
      } catch (error: any) {
        expect(error.message).to.equal('Failed to create task');
      }
    });
  });
});

describe('TaskResolver - DeleteTaskUseCase Unit Tests', () => {
  let deleteTaskUseCase: DeleteTaskUseCase;
  let taskDbDataSource: sinon.SinonStubbedInstance<TaskDbDataSource>;

  beforeEach(() => {
    taskDbDataSource = sinon.createStubInstance(TaskDbDataSource);
    deleteTaskUseCase = new DeleteTaskUseCase(taskDbDataSource);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('exec', () => {
    it('should delete a task successfully', async () => {
      const task_id = '1';
      taskDbDataSource.findById.resolves({ id: task_id, account_id: 1, schedule_id: 'id', start_time: new Date(), duration: 60, type: TaskEnum.work });
      taskDbDataSource.delete.resolves();

      const result = await deleteTaskUseCase.exec(task_id);

      expect(result).to.equal('Task deleted');
      sinon.assert.calledOnceWithExactly(taskDbDataSource.findById, task_id);
      sinon.assert.calledOnceWithExactly(taskDbDataSource.delete, task_id);
    });

    it('should throw an error if the task does not exist', async () => {
      const task_id = 'aaa';
      taskDbDataSource.findById.resolves(null);

      try {
        await deleteTaskUseCase.exec(task_id);
      } catch (error: any) {
        expect(error.message).to.equal('Task not found');
      }

      sinon.assert.calledOnceWithExactly(taskDbDataSource.findById, task_id);
      sinon.assert.notCalled(taskDbDataSource.delete);
    });

    it('should throw an error if task deletion fails', async () => {
      const task_id = '1';
      taskDbDataSource.findById.resolves({ id: task_id, account_id: 1, schedule_id: 'id', start_time: new Date(), duration: 60, type: TaskEnum.work });
      taskDbDataSource.delete.rejects(new Error('Database error'));

      try {
        await deleteTaskUseCase.exec(task_id);
      } catch (error: any) {
        expect(error.message).to.equal('Failed to delete task');
      }

      sinon.assert.calledOnceWithExactly(taskDbDataSource.findById, task_id);
      sinon.assert.calledOnceWithExactly(taskDbDataSource.delete, task_id);
    });
  });
});

describe('TaskResolver - ListTasksUseCase Unit Tests', () => {
  let listTasksUseCase: ListTasksUseCase;
  let taskDbDataSource: sinon.SinonStubbedInstance<TaskDbDataSource>;

  beforeEach(() => {
    taskDbDataSource = sinon.createStubInstance(TaskDbDataSource);
    listTasksUseCase = new ListTasksUseCase(taskDbDataSource);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('exec', () => {
    it('should list all tasks successfully', async () => {
      const fakeTasks: TaskModel[] = [
        { id: '1', account_id: 1, schedule_id: 'schedule-1', start_time: new Date(), duration: 60, type: TaskEnum.work },
        { id: '2', account_id: 2, schedule_id: 'schedule-2', start_time: new Date(), duration: 30, type: TaskEnum.break },
      ];

      taskDbDataSource.findAll.resolves(fakeTasks);

      const result = await listTasksUseCase.exec();

      expect(result).to.deep.equal(fakeTasks);
      sinon.assert.calledOnce(taskDbDataSource.findAll);
    });

    it('should throw an error if listing tasks fails', async () => {
      taskDbDataSource.findAll.rejects(new Error('Database error'));

      try {
        await listTasksUseCase.exec();
      } catch (error: any) {
        expect(error.message).to.equal('Failed to list tasks');
      }

      sinon.assert.calledOnce(taskDbDataSource.findAll);
    });
  });
});

describe('TaskResolver - FindTaskUseCase Unit Tests', () => {
  let findTaskUseCase: FindTaskUseCase;
  let taskDbDataSource: sinon.SinonStubbedInstance<TaskDbDataSource>;

  beforeEach(() => {
    taskDbDataSource = sinon.createStubInstance(TaskDbDataSource);
    findTaskUseCase = new FindTaskUseCase(taskDbDataSource);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('exec', () => {
    it('should find a task successfully', async () => {
      const taskId = '1';
      const fakeTask: TaskModel = { id: taskId, account_id: 1, schedule_id: 'id', start_time: new Date(), duration: 60, type: TaskEnum.work };
      taskDbDataSource.findById.resolves(fakeTask);

      const result = await findTaskUseCase.exec(taskId);

      expect(result).to.deep.equal(fakeTask);
      sinon.assert.calledOnceWithExactly(taskDbDataSource.findById, taskId);
    });

    it('should throw an error if the task does not exist', async () => {
      const taskId = 'aaa';
      taskDbDataSource.findById.resolves(null);

      try {
        await findTaskUseCase.exec(taskId);
      } catch (error: any) {
        expect(error.message).to.equal('Task not found');
      }

      sinon.assert.calledOnceWithExactly(taskDbDataSource.findById, taskId);
    });

    it('should throw an error if there is a database error', async () => {
      const taskId = '1';
      taskDbDataSource.findById.rejects(new Error('Database error'));

      try {
        await findTaskUseCase.exec(taskId);
      } catch (error: any) {
        expect(error.message).to.equal('Database error');
      }

      sinon.assert.calledOnceWithExactly(taskDbDataSource.findById, taskId);
    });
  });
});

describe('TaskResolver - UpdateTaskUseCase Unit Tests', () => {
  let updateTaskUseCase: UpdateTaskUseCase;
  let taskDbDataSource: sinon.SinonStubbedInstance<TaskDbDataSource>;

  beforeEach(() => {
    taskDbDataSource = sinon.createStubInstance(TaskDbDataSource);
    updateTaskUseCase = new UpdateTaskUseCase(taskDbDataSource);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('exec', () => {
    it('should update a task successfully', async () => {
      const taskId = '1';
      const existingTask: TaskModel = {
        id: taskId,
        account_id: 1,
        schedule_id: 'id',
        start_time: new Date(),
        duration: 60,
        type: TaskEnum.work
      };

      const updateData: UpdateTaskModel = {
        id: taskId,
        start_time: offsetDateByHours(existingTask.start_time, 1),
        duration: 90,
        type: TaskEnum.break
      };

      const expectedTask: TaskModel = {
        ...existingTask,
        start_time: updateData.start_time ?? existingTask.start_time,
        duration: updateData.duration ?? existingTask.duration,
        type: updateData.type ?? existingTask.type
      };

      taskDbDataSource.findById.resolves(existingTask);
      taskDbDataSource.update.resolves(expectedTask);

      const result = await updateTaskUseCase.exec(updateData);

      expect(result).to.deep.equal(expectedTask);
      sinon.assert.calledOnceWithExactly(taskDbDataSource.findById, taskId);
      sinon.assert.calledOnceWithExactly(taskDbDataSource.update, updateData);
    });

    it('should throw an error if the task does not exist', async () => {
      const taskId = 'aaa';
      const updateData: UpdateTaskModel = { id: taskId, start_time: new Date(), duration: 60, type: TaskEnum.work };

      taskDbDataSource.findById.resolves(null);

      try {
        await updateTaskUseCase.exec(updateData);
      } catch (error: any) {
        expect(error.message).to.equal('Task not found');
      }

      sinon.assert.calledOnceWithExactly(taskDbDataSource.findById, taskId);
      sinon.assert.notCalled(taskDbDataSource.update);
    });

    it('should throw an error if task update fails', async () => {
      const taskId = '1';
      const updateData: UpdateTaskModel = { id: taskId, start_time: new Date(), duration: 60, type: TaskEnum.work };

      taskDbDataSource.findById.resolves({ id: taskId, account_id: 1, schedule_id: 'id', start_time: new Date(), duration: 60, type: TaskEnum.work });
      taskDbDataSource.update.rejects(new Error('Database error'));

      try {
        await updateTaskUseCase.exec(updateData);
      } catch (error: any) {
        expect(error.message).to.equal('Failed to update task');
      }

      sinon.assert.calledOnceWithExactly(taskDbDataSource.findById, taskId);
      sinon.assert.calledOnceWithExactly(taskDbDataSource.update, updateData);
    });
  });


});
