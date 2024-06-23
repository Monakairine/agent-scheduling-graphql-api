import { PrismaClient } from '@prisma/client';
import { Service } from 'typedi';

@Service()
export class AccountSeeds {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  private generateAccounts() {
    const accounts = [];
    for (let i = 1; i <= 5; i += 1) {
      accounts.push({
        name: `Account ${i}`,
      });
    }
    return accounts;
  }

  public async seed() {
    const accounts = this.generateAccounts();

    try {
      await this.prisma.account.createMany({ data: accounts });
      console.info('Accounts seeded successfully');
    } catch (error) {
      console.error('Error seeding accounts:', error);
    } finally {
      await this.prisma.$disconnect();
    }
  }
}
