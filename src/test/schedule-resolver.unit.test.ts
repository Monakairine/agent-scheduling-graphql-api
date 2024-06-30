import { expect } from 'chai';
import sinon from 'sinon';
import { CreateScheduleUseCase } from '../../src/domain/schedule/create-schedule.use-case';
import { ScheduleDbDataSource } from '../../src/data/source/schedule.db.datasource';
import { ScheduleValidationService } from '../../src/domain/schedule/schedule-validation';
import { ScheduleModel, UpdateScheduleModel } from '../../src/domain/model/schedule.model';
import { ListSchedulesUseCase } from '../domain/schedule/list-schedule.use-case';
import { DeleteScheduleUseCase } from '../domain/schedule/delete-schedule.use-case';
import { UpdateScheduleUseCase } from '../domain/schedule/update-schedule.use-case';
import { offsetDateByHours } from './test.utils';

describe('ScheduleResolver - CreateScheduleUseCase Unit Tests', () => {
  let createScheduleUseCase: CreateScheduleUseCase;
  let scheduleDbDataSource: sinon.SinonStubbedInstance<ScheduleDbDataSource>;
  let scheduleValidationService: sinon.SinonStubbedInstance<ScheduleValidationService>;

  beforeEach(() => {
    scheduleDbDataSource = sinon.createStubInstance(ScheduleDbDataSource);
    scheduleValidationService = sinon.createStubInstance(ScheduleValidationService);

    createScheduleUseCase = new CreateScheduleUseCase(scheduleDbDataSource, scheduleValidationService);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('exec', () => {
    it('should create a new schedule', async () => {
      const newSchedule: ScheduleModel = { id: '1', account_id: 1, agent_id: 1, start_time: new Date(), end_time: new Date() };
      scheduleDbDataSource.create.resolves(newSchedule);
      scheduleValidationService.ensureAccountExists.resolves();
      scheduleValidationService.ensureAgentExists.resolves();
      scheduleDbDataSource.findOverlappingSchedules.resolves([]);

      const result = await createScheduleUseCase.exec({
        account_id: 1,
        agent_id: 1,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 1),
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
          end_time: offsetDateByHours(new Date(), -1),
        });
      } catch (error: any) {
        expect(error.message).to.equal('End time must be after start time');
      }
    });

    it('should throw an error if there is an overlapping schedule', async () => {
      scheduleValidationService.ensureAccountExists.resolves();
      scheduleValidationService.ensureAgentExists.resolves();
      scheduleDbDataSource.findOverlappingSchedules.resolves([{} as ScheduleModel]);

      try {
        await createScheduleUseCase.exec({
          account_id: 1,
          agent_id: 1,
          start_time: offsetDateByHours(new Date(), 1),
          end_time: offsetDateByHours(new Date(), 3),
        });
      } catch (error: any) {
        expect(error.message).to.equal('There is an overlapping schedule for the same agent and account');
      }
    });

    it('should throw an error if the account does not exist', async () => {
      scheduleValidationService.ensureAccountExists.rejects(new Error('Account not found'));

      try {
        await createScheduleUseCase.exec({
          account_id: 1,
          agent_id: 1,
          start_time: new Date(),
          end_time: offsetDateByHours(new Date(), 1),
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
        { id: '1', account_id: 1, agent_id: 1, start_time: new Date(), end_time: offsetDateByHours(new Date(), 1) },
        { id: '2', account_id: 2, agent_id: 2, start_time: new Date(), end_time: offsetDateByHours(new Date(), 1) },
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

describe('ScheduleResolver - UpdateScheduleUseCase Unit Tests', () => {
  let updateScheduleUseCase: UpdateScheduleUseCase;
  let scheduleDbDataSource: sinon.SinonStubbedInstance<ScheduleDbDataSource>;
  let scheduleValidationService: sinon.SinonStubbedInstance<ScheduleValidationService>;

  beforeEach(() => {
    scheduleDbDataSource = sinon.createStubInstance(ScheduleDbDataSource);
    scheduleValidationService = sinon.createStubInstance(ScheduleValidationService);

    updateScheduleUseCase = new UpdateScheduleUseCase(scheduleDbDataSource, scheduleValidationService);
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('exec', () => {
    it('should update an existing schedule', async () => {
      const existingSchedule: ScheduleModel = {
        id: '1',
        account_id: 1,
        agent_id: 2,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 2),
      };

      const updateData: UpdateScheduleModel = {
        id: '1',
        end_time: offsetDateByHours(new Date(), 3),
      };

      const expectedSchedule: ScheduleModel = {
        ...existingSchedule,
        end_time: offsetDateByHours(new Date(), 3),
      };

      scheduleDbDataSource.update.resolves(expectedSchedule);
      scheduleValidationService.ensureScheduleExists.resolves(existingSchedule);
      scheduleValidationService.validateTime.resolves();
      scheduleValidationService.ensureAccountExists.resolves();
      scheduleValidationService.ensureAgentExists.resolves();
      scheduleDbDataSource.findOverlappingSchedules.resolves([]);

      const result = await updateScheduleUseCase.exec(updateData);

      expect(result).to.deep.equal(expectedSchedule);
      sinon.assert.calledOnceWithExactly(scheduleDbDataSource.update, updateData);
    });

    it('should throw an error if the schedule does not exist', async () => {
      scheduleDbDataSource.findById.resolves(null);
      scheduleValidationService.ensureScheduleExists.rejects(new Error('Schedule not found'));

      try {
        await updateScheduleUseCase.exec({ id: 'aaa', account_id: 1, agent_id: 1, start_time: new Date(), end_time: offsetDateByHours(new Date(), 1) } as UpdateScheduleModel);
      } catch (error: any) {
        expect(error.message).to.equal('Schedule not found');
      }
    });

    it('should throw an error if end time is before start time', async () => {
      const existingSchedule: ScheduleModel = {
        id: '1',
        account_id: 1,
        agent_id: 1,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 1),
      };
      const updateData: UpdateScheduleModel = {
        id: '1',
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), -1),
        account_id: 1,
        agent_id: 1,
      };

      scheduleDbDataSource.findById.resolves(existingSchedule);
      scheduleValidationService.ensureScheduleExists.resolves(existingSchedule);

      try {
        await updateScheduleUseCase.exec(updateData);
      } catch (error: any) {
        expect(error.message).to.equal('End time must be after start time');
      }
    });

    it('should throw an error if there is an overlapping schedule', async () => {
      const existingSchedule: ScheduleModel = {
        id: '1',
        account_id: 1,
        agent_id: 1,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 1),
      };
      const overlappingSchedule: ScheduleModel = {
        id: '2',
        account_id: 1,
        agent_id: 1,
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 2),
      };
      const updateData: UpdateScheduleModel = {
        id: '1',
        start_time: new Date(),
        end_time: offsetDateByHours(new Date(), 4),
        account_id: 1,
        agent_id: 1,
      };

      scheduleDbDataSource.findById.resolves(existingSchedule);
      scheduleDbDataSource.findOverlappingSchedules.resolves([overlappingSchedule]);
      scheduleValidationService.ensureScheduleExists.resolves(existingSchedule);

      try {
        await updateScheduleUseCase.exec(updateData);
      } catch (error: any) {
        expect(error.message).to.equal('There is an overlapping schedule for the same agent and account');
      }
    });
  });
});
