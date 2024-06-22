import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedAgents() {
  const agents = [];

  for (let i = 1; i <= 10; i++) {
    agents.push({
      name: `Agent ${i}`,
    });
  }

  try {
    await prisma.agent.createMany({ data: agents });
    console.info('Agents seeded successfully');
  } catch (error) {
    console.error('Error seeding agents:', error);
  } finally {
    await prisma.$disconnect();
  }
}

