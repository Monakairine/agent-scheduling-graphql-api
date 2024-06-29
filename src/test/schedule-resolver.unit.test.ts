import { expect } from 'chai';
import sinon from 'sinon';
import { CreateScheduleUseCase } from '../../src/domain/schedule/create-schedule.use-case';
import { ScheduleDbDataSource } from '../../src/data/source/schedule.db.datasource';
import { AgentDbDataSource } from '../../src/data/source/agent.db.datasource';
import { AccountDbDataSource } from '../../src/data/source/account.db.datasource';
import { ScheduleModel } from '../../src/domain/model/schedule.model';
import { ListSchedulesUseCase } from '../domain/schedule/list-schedule.use-case';
import { DeleteScheduleUseCase } from '../domain/schedule/delete-schedule.use-case';

describe('ScheduleResolver - CreateScheduleUseCase Unit Tests', () => {
  let createScheduleUseCase: CreateScheduleUseCase;
  let scheduleDbDataSource: sinon.SinonStubbedInstance<ScheduleDbDataSource>;
  let agentDbDataSource: sinon.SinonStubbedInstance<AgentDbDataSource>;
  let accountDbDataSource: sinon.SinonStubbedInstance<AccountDbDataSource>;

  beforeEach(() => {
    scheduleDbDataSource = sinon.createStubInstance(ScheduleDbDataSource);
    agentDbDataSource = sinon.createStubInstance(AgentDbDataSource);
    accountDbDataSource = sinon.createStubInstance(AccountDbDataSource);

    createScheduleUseCase = new CreateScheduleUseCase(scheduleDbDataSource, agentDbDataSource, accountDbDataSource);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('exec', () => {
    it('should create a new schedule', async () => {
      const newSchedule: ScheduleModel = { id: '1', account_id: 1, agent_id: 1, start_time: new Date(), end_time: new Date() };
      scheduleDbDataSource.create.resolves(newSchedule);
      agentDbDataSource.findById.resolves({ id: 1, name: 'Agent 1' });
      accountDbDataSource.findById.resolves({ id: 1, name: 'Account 1' });
      scheduleDbDataSource.findOverlappingSchedules.resolves([]);

      const result = await createScheduleUseCase.exec({
        account_id: 1,
        agent_id: 1,
        start_time: new Date(),
        end_time: new Date(new Date().getTime() + 3600000),
      });

      expect(result).to.deep.equal(newSchedule);
      sinon.assert.calledOnceWithExactly(scheduleDbDataSource.create, sinon.match.any);
    });

    it('should throw an error if end time is before start time', async () => {
      try {
        await createScheduleUseCase.exec({
          account_id: 1,
          agent_id: 1,
          start_time: new Date(),
          end_time: new Date(new Date().getTime() - 3600000),
        });
      } catch (error: any) {
        expect(error.message).to.equal('End time must be after start time');
      }
    });

    it('should throw an error if there is an overlapping schedule', async () => {
      accountDbDataSource.findById.resolves({ id: 1, name: 'Account 1' })
      agentDbDataSource.findById.resolves({ id: 1, name: 'Agent 1' });

      scheduleDbDataSource.findOverlappingSchedules.resolves([{} as ScheduleModel]);

      try {
        await createScheduleUseCase.exec({
          account_id: 1,
          agent_id: 1,
          start_time: new Date(new Date().getTime() + 3600000),
          end_time: new Date(new Date().getTime() + 10800000),
        });
      } catch (error: any) {
        expect(error.message).to.equal('There is an overlapping schedule for the same agent and account');
      }
    });

    it('should throw an error if the account does not exist', async () => {
      accountDbDataSource.findById.resolves(null);

      try {
        await createScheduleUseCase.exec({
          account_id: 1,
          agent_id: 1,
          start_time: new Date(),
          end_time: new Date(new Date().getTime() + 3600000),
        });
      } catch (error: any) {
        expect(error.message).to.equal('Account not found');
      }
    });
  });

});

describe('ScheduleResolver - ListSchedulesUseCase Unit Tests', () => {
  let listSchedulesUseCase: ListSchedulesUseCase;
  let scheduleDbDataSource: sinon.SinonStubbedInstance<ScheduleDbDataSource>;

  beforeEach(() => {
    scheduleDbDataSource = sinon.createStubInstance(ScheduleDbDataSource);
    listSchedulesUseCase = new ListSchedulesUseCase(scheduleDbDataSource);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('exec', () => {
    it('should list all schedules', async () => {
      const fakeSchedules: ScheduleModel[] = [
        { id: '1', account_id: 1, agent_id: 1, start_time: new Date(), end_time: new Date(new Date().getTime() + 3600000) },
        { id: '2', account_id: 2, agent_id: 2, start_time: new Date(), end_time: new Date(new Date().getTime() + 3600000) },
      ];

      scheduleDbDataSource.findAll.resolves(fakeSchedules);

      const result = await listSchedulesUseCase.exec();

      expect(result).to.have.lengthOf(2);
      expect(result).to.deep.equal(fakeSchedules);
      sinon.assert.calledOnce(scheduleDbDataSource.findAll);
    });

    it('should throw an error if listing schedules fails', async () => {
      scheduleDbDataSource.findAll.rejects(new Error('Database error'));

      try {
        await listSchedulesUseCase.exec();
      } catch (error: any) {
        expect(error.message).to.equal('Failed to list schedules');
      }
    });
  });
});

describe('ScheduleResolver - DeleteScheduleUseCase Unit Tests', () => {
  let deleteScheduleUseCase: DeleteScheduleUseCase;
  let scheduleDbDataSource: sinon.SinonStubbedInstance<ScheduleDbDataSource>;

  beforeEach(() => {
    scheduleDbDataSource = sinon.createStubInstance(ScheduleDbDataSource);
    deleteScheduleUseCase = new DeleteScheduleUseCase(scheduleDbDataSource);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('exec', () => {
    it('should delete a schedule successfully', async () => {
      const scheduleId = '1';
      const existingSchedule: ScheduleModel = { id: scheduleId, account_id: 1, agent_id: 1, start_time: new Date(), end_time: new Date() };

      scheduleDbDataSource.findById.resolves(existingSchedule);
      scheduleDbDataSource.delete.resolves();

      const result = await deleteScheduleUseCase.exec(scheduleId);

      expect(result).to.equal('Schedule deleted');
      sinon.assert.calledOnceWithExactly(scheduleDbDataSource.findById, scheduleId);
      sinon.assert.calledOnceWithExactly(scheduleDbDataSource.delete, scheduleId);
    });

    it('should throw an error if the schedule does not exist', async () => {
      const scheduleId = 'aaa';

      scheduleDbDataSource.findById.resolves(null);

      try {
        await deleteScheduleUseCase.exec(scheduleId);
      } catch (error: any) {
        expect(error.message).to.equal('Schedule not found');
      }

      sinon.assert.calledOnceWithExactly(scheduleDbDataSource.findById, scheduleId);
      sinon.assert.notCalled(scheduleDbDataSource.delete);
    });

    it('should throw an error if schedule deletion fails', async () => {
      const scheduleId = '1';
      const existingSchedule: ScheduleModel = { id: scheduleId, account_id: 1, agent_id: 1, start_time: new Date(), end_time: new Date() };

      scheduleDbDataSource.findById.resolves(existingSchedule);
      scheduleDbDataSource.delete.rejects(new Error('Database error'));

      try {
        await deleteScheduleUseCase.exec(scheduleId);
      } catch (error: any) {
        expect(error.message).to.equal('Failed to delete schedule');
      }

      sinon.assert.calledOnceWithExactly(scheduleDbDataSource.findById, scheduleId);
      sinon.assert.calledOnceWithExactly(scheduleDbDataSource.delete, scheduleId);
    });
  });
});

