import { prisma } from "../data/db/prisma-client";
import { AccountModel } from "../domain/model/account.model";
import { AgentModel } from "../domain/model/agent.model";
import { ScheduleModel } from "../domain/model/schedule.model";

export async function createTestAccounts(numberOfAccounts: number): Promise<AccountModel[]> {

  const accountData = Array.from({ length: numberOfAccounts }, (_, i) => ({
    name: `account ${i + 1}`,
  }));

  await prisma.account.createMany({
    data: accountData,
  });

  return prisma.account.findMany();
}

export async function createTestAgents(numberOfAgents: number): Promise<AgentModel[]> {
  const agentData = Array.from({ length: numberOfAgents }, (_, i) => ({
    name: `Agent ${i + 1}`,
  }));

  await prisma.agent.createMany({
    data: agentData,
  });

  return prisma.agent.findMany();
}

export async function createTestSchedules(numberOfSchedules: number, accountId: number, agentId: number): Promise<ScheduleModel[]> {
  const scheduleData = Array.from({ length: numberOfSchedules }, (_, i) => ({
    account_id: accountId,
    agent_id: agentId,
    start_time: new Date(Date.now() + i * 3600000),
    end_time: new Date(Date.now() + (i + 1) * 3600000),
  }));

  await prisma.schedule.createMany({
    data: scheduleData,
  });

  return prisma.schedule.findMany({
    where: {
      account_id: accountId,
      agent_id: agentId,
    },
  });
}