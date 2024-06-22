import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedAccounts() {
  const accounts = [];

  for (let i = 1; i <= 5; i++) {
    accounts.push({
      name: `Account ${i}`,
    });
  }

  try {
    await prisma.account.createMany({ data: accounts });
    console.info('Accounts seeded successfully');
  } catch (error) {
    console.error('Error seeding accounts:', error);
  } finally {
    await prisma.$disconnect();
  }
}

