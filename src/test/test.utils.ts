import { prisma } from "../data/db/prisma-client";
import { AccountModel } from "../domain/model/account.model";
import { AgentModel } from "../domain/model/agent.model";
import { ScheduleModel } from "../domain/model/schedule.model";

export function offsetDateByHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
}

export async function createTestAccounts(total_accounts: number): Promise<AccountModel[]> {

  const accountData = Array.from({ length: total_accounts }, (_, i) => ({
    name: `account ${i + 1}`,
  }));

  await prisma.account.createMany({
    data: accountData,
  });

  return prisma.account.findMany();
}

export async function createTestAgents(total_agents: number): Promise<AgentModel[]> {
  const agentData = Array.from({ length: total_agents }, (_, i) => ({
    name: `Agent ${i + 1}`,
  }));

  await prisma.agent.createMany({
    data: agentData,
  });

  return prisma.agent.findMany();
}

export async function createTestSchedules(total_schedules: number, account_id: number, agent_id: number): Promise<ScheduleModel[]> {
  const scheduleData = Array.from({ length: total_schedules }, (_, i) => ({
    account_id,
    agent_id,
    start_time: new Date(Date.now() + i * 3600000),
    end_time: new Date(Date.now() + (i + 1) * 3600000),
  }));

  await prisma.schedule.createMany({
    data: scheduleData,
  });

  return prisma.schedule.findMany({
    where: {
      account_id,
      agent_id,
    },
  });
}