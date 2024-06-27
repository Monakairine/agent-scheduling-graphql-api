import { expect } from 'chai';
import sinon from 'sinon';
import { CreateScheduleUseCase } from '../../src/domain/schedule/create-schedule.use-case';
import { ScheduleDbDataSource } from '../../src/data/source/schedule.db.datasource';
import { AgentDbDataSource } from '../../src/data/source/agent.db.datasource';
import { AccountDbDataSource } from '../../src/data/source/account.db.datasource';
import { ScheduleModel } from '../../src/domain/model/schedule.model';
import { ListSchedulesUseCase } from '../domain/schedule/list-schedule.use-case';

describe('CreateScheduleUseCase Unit Tests', () => {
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

  describe('validateTime', () => {
    it('should throw an error if end time is before start time', () => {
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() - 3600000); // 1 hour earlier

      try {
        (createScheduleUseCase as any).validateTime(startTime, endTime);
      } catch (error: any) {
        expect(error.message).to.equal('End time must be after start time');
      }
    });

    it('should not throw an error if end time is after start time', () => {
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + 3600000); // 1 hour later

      (createScheduleUseCase as any).validateTime(startTime, endTime);
    });
  });

  describe('ensureNoOverlappingSchedules', () => {
    it('should throw an error if there is an overlapping schedule', async () => {
      accountDbDataSource.findById.resolves({ id: 1, name: 'Account 1' })
      agentDbDataSource.findById.resolves({ id: 1, name: 'Agent 1' });

      scheduleDbDataSource.findOverlappingSchedules.resolves([{} as ScheduleModel]);

      try {
        await (createScheduleUseCase as any).ensureNoOverlappingSchedules(1, 1, new Date(), new Date(new Date().getTime() + 3600000));
      } catch (error: any) {
        expect(error.message).to.equal('There is an overlapping schedule for the same agent and account');
      }
    });

    it('should not throw an error if there are no overlapping schedules', async () => {
      scheduleDbDataSource.findOverlappingSchedules.resolves([]);

      await (createScheduleUseCase as any).ensureNoOverlappingSchedules(1, 1, new Date(), new Date(new Date().getTime() + 3600000));
    });
  });

  describe('ensureAccountExists', () => {
    it('should throw an error if the account does not exist', async () => {
      accountDbDataSource.findById.resolves(null);

      try {
        await (createScheduleUseCase as any).ensureAccountExists(1);
      } catch (error: any) {
        expect(error.message).to.equal('Account not found');
      }
    });

    it('should not throw an error if the account exists', async () => {
      accountDbDataSource.findById.resolves({ id: 1, name: 'Account 1' });

      await (createScheduleUseCase as any).ensureAccountExists(1);
    });
  });

  describe('ensureAgentExists', () => {
    it('should throw an error if the agent does not exist', async () => {
      accountDbDataSource.findById.resolves({ id: 1, name: 'Account 1' })
      agentDbDataSource.findById.resolves(null);

      try {
        await (createScheduleUseCase as any).ensureAgentExists(1);
      } catch (error: any) {
        expect(error.message).to.equal('Agent not found');
      }
    });

    it('should not throw an error if the agent exists', async () => {
      agentDbDataSource.findById.resolves({ id: 1, name: 'Agent 1' });

      await (createScheduleUseCase as any).ensureAgentExists(1);
    });
  });
});

describe('ListSchedulesUseCase Unit Tests', () => {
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