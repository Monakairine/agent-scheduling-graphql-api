import { prisma } from "../data/db/prisma-client";
import { AccountModel } from "../domain/model/account.model";
import { AgentModel } from "../domain/model/agent.model";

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