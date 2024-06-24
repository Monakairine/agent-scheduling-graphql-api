import * as dotenv from 'dotenv';

dotenv.config({ path: process.cwd() + (process.env.TEST === 'true' ? '/test.env' : '/.env') });
console.log(process.env.DATABASE_URL)

import { Service } from 'typedi';
import { prisma } from './prisma-client';
import { execSync } from 'child_process';

@Service()
export default class Migration {

    public async run(): Promise<void> {
        try {
            console.log('Running migrations...');

            execSync('npx prisma migrate deploy', {
                stdio: 'inherit',
                env: {
                    ...process.env,
                }
            });

            console.log('Migrations complete.');
        } catch (error) {
            console.error('Error running migrations:', error);
            process.exit(1);
        } finally {
            await prisma.$disconnect();
        }
    }
}
