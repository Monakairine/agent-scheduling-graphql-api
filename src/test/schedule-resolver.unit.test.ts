import { expect } from 'chai';
import sinon from 'sinon';
import { ScheduleResolver } from '../../src/api/graphql/schedule/schedule.resolver';
import { CreateScheduleUseCase } from '../../src/domain/schedule/create-schedule.use-case';
import { DeleteScheduleUseCase } from '../../src/domain/schedule/delete-schedule.use-case';
import { ListSchedulesUseCase } from '../../src/domain/schedule/list-schedule.use-case';
import { UpdateScheduleUseCase } from '../../src/domain/schedule/update-schedule.use-case';
import { ScheduleModel } from '../../src/domain/model/schedule.model';

describe('ScheduleResolver Unit Tests', () => {
  let scheduleResolver: ScheduleResolver;
  let createScheduleUseCase: sinon.SinonStubbedInstance<CreateScheduleUseCase>;
  let deleteScheduleUseCase: sinon.SinonStubbedInstance<DeleteScheduleUseCase>;
  let listSchedulesUseCase: sinon.SinonStubbedInstance<ListSchedulesUseCase>;
  let updateScheduleUseCase: sinon.SinonStubbedInstance<UpdateScheduleUseCase>;

  beforeEach(() => {
    createScheduleUseCase = sinon.createStubInstance(CreateScheduleUseCase);
    deleteScheduleUseCase = sinon.createStubInstance(DeleteScheduleUseCase);
    listSchedulesUseCase = sinon.createStubInstance(ListSchedulesUseCase);
    updateScheduleUseCase = sinon.createStubInstance(UpdateScheduleUseCase);

    scheduleResolver = new ScheduleResolver(
      createScheduleUseCase,
      updateScheduleUseCase,
      deleteScheduleUseCase,
      listSchedulesUseCase
    );
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('listSchedules', () => {
    it('should list all schedules', async () => {
      const fakeSchedules: ScheduleModel[] = [
        { id: '1', account_id: 1, agent_id: 1, start_time: new Date(), end_time: new Date() },
        { id: '2', account_id: 2, agent_id: 2, start_time: new Date(), end_time: new Date() },
      ];

      listSchedulesUseCase.exec.resolves(fakeSchedules);

      const result = await scheduleResolver.listSchedules();

      expect(result).to.deep.equal(fakeSchedules);
      sinon.assert.calledOnce(listSchedulesUseCase.exec);
    });
  });

  describe('createSchedule', () => {
    it('should create a new schedule', async () => {
      const newSchedule: ScheduleModel = { id: '1', account_id: 1, agent_id: 1, start_time: new Date(), end_time: new Date() };
      createScheduleUseCase.exec.resolves(newSchedule);

      const result = await scheduleResolver.createSchedule({
        account_id: 1,
        agent_id: 1,
        start_time: new Date(),
        end_time: new Date(new Date().getTime() + 3600000),
      });

      expect(result).to.deep.equal(newSchedule);
      sinon.assert.calledOnceWithExactly(createScheduleUseCase.exec, sinon.match.any);
    });

  });

  describe('updateSchedule', () => {
    it('should update a schedule', async () => {
      const updatedSchedule: ScheduleModel = { id: '1', account_id: 1, agent_id: 1, start_time: new Date(), end_time: new Date() };
      updateScheduleUseCase.exec.resolves(updatedSchedule);

      const result = await scheduleResolver.updateSchedule({
        id: '1',
        account_id: 1,
        agent_id: 1,
        start_time: new Date(),
        end_time: new Date(new Date().getTime() + 3600000),
      });

      expect(result).to.deep.equal(updatedSchedule);
      sinon.assert.calledOnceWithExactly(updateScheduleUseCase.exec, sinon.match.any);
    });
  });

  describe('deleteSchedule', () => {
    it('should delete a schedule', async () => {
      deleteScheduleUseCase.exec.resolves('Schedule deleted');

      const result = await scheduleResolver.deleteSchedule('1');

      expect(result).to.equal('Schedule deleted');
      sinon.assert.calledOnceWithExactly(deleteScheduleUseCase.exec, '1');
    });
  });
});
