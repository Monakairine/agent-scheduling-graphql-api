import { expect } from 'chai';
import sinon from 'sinon';
import { AgentModel } from '../domain/model/agent.model';
import { ListAgentsUseCase } from '../domain/agent/list-agents.use-case';
import { CreateAgentUseCase } from '../domain/agent/create-agent.use-case';
import { UpdateAgentUseCase } from '../domain/agent/update-agent.use-case';
import { DeleteAgentUseCase } from '../domain/agent/delete-agent.use-case';
import { AgentResolver } from '../api/graphql/agent/agent.resolver';

describe('AgentResolver Unit Tests', () => {
  let agentResolver: AgentResolver;
  let listAgentsUseCase: sinon.SinonStubbedInstance<ListAgentsUseCase>;
  let createAgentUseCase: sinon.SinonStubbedInstance<CreateAgentUseCase>;
  let updateAgentUseCase: sinon.SinonStubbedInstance<UpdateAgentUseCase>;
  let deleteAgentUseCase: sinon.SinonStubbedInstance<DeleteAgentUseCase>;

  beforeEach(() => {
    listAgentsUseCase = sinon.createStubInstance(ListAgentsUseCase);
    createAgentUseCase = sinon.createStubInstance(CreateAgentUseCase);
    updateAgentUseCase = sinon.createStubInstance(UpdateAgentUseCase);
    deleteAgentUseCase = sinon.createStubInstance(DeleteAgentUseCase);

    agentResolver = new AgentResolver(
      listAgentsUseCase,
      createAgentUseCase,
      updateAgentUseCase,
      deleteAgentUseCase
    );
  });


  it('should list agents', async () => {
    const fakeAgents: AgentModel[] = [
      { id: 1, name: 'Agent 1' },
      { id: 2, name: 'Agent 2' },
      { id: 3, name: 'Agent 3' },
    ];

    listAgentsUseCase.exec.resolves(fakeAgents);

    const result = await agentResolver.listAgents();

    expect(result).to.have.lengthOf(3);
    expect(result).to.deep.equal(fakeAgents);
    sinon.assert.calledOnce(listAgentsUseCase.exec);
  });


  it('should create an agent', async () => {
    const newAgent: AgentModel = { id: 1, name: 'New Agent' };

    createAgentUseCase.exec.resolves(newAgent);

    const result = await agentResolver.createAgent('New Agent');

    expect(result).to.deep.equal(newAgent);
    sinon.assert.calledOnceWithExactly(createAgentUseCase.exec, 'New Agent');
  });

  it('should create an agent', async () => {
    const newAgent: AgentModel = { id: 1, name: 'New Agent' };

    createAgentUseCase.exec.resolves(newAgent);

    const result = await agentResolver.createAgent('New Agent');

    expect(result).to.deep.equal(newAgent);
    sinon.assert.calledOnceWithExactly(createAgentUseCase.exec, 'New Agent');
  });


  it('should update an agent', async () => {
    const updatedAgent: AgentModel = { id: 1, name: 'Updated Agent' };

    updateAgentUseCase.exec.resolves(updatedAgent);

    const result = await agentResolver.updateAgent(1, 'Updated Agent');

    expect(result).to.deep.equal(updatedAgent);
    sinon.assert.calledOnceWithExactly(updateAgentUseCase.exec, 1, 'Updated Agent');
  });


  it('should delete an agent', async () => {
    deleteAgentUseCase.exec.resolves('Agent deleted successfully');

    const result = await agentResolver.deleteAgent(1);

    expect(result).to.equal('Agent deleted successfully');
    sinon.assert.calledOnceWithExactly(deleteAgentUseCase.exec, 1);
  });
});

