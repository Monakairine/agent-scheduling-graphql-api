import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedSchedules() {
  try {
    // Buscar os IDs existentes nas tabelas Account e Agent
    const accounts = await prisma.account.findMany();
    const agents = await prisma.agent.findMany();

    if (accounts.length === 0 || agents.length === 0) {
      throw new Error('No accounts or agents found. Seed the accounts and agents first.');
    }

    const schedules = [];

    for (let i = 0; i < accounts.length; i++) {
      const accountId = accounts[i].id;
      const agentId = agents[i % agents.length].id; // Distribuir agentes entre as contas

      for (let j = 1; j <= 5; j++) {
        const startTime = new Date();
        const endTime = new Date();
        endTime.setHours(startTime.getHours() + 1);

        schedules.push({
          id: `schedule-${i + 1}-${j}`,
          account_id: accountId,
          agent_id: agentId,
          start_time: startTime,
          end_time: endTime,
        });
      }
    }

    await prisma.schedule.createMany({ data: schedules });
    console.info('Schedules seeded successfully');
  } catch (error) {
    console.error('Error seeding schedules:', error);
  } finally {
    await prisma.$disconnect();
  }
}

