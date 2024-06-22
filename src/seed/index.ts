import { seedAccounts } from './accounts-seed';
import { seedAgents } from './agent-seed';
import { seedSchedules } from './schedule-seed';
import { seedTasks } from './task-seed';

export async function generateSeed() {
  await seedAccounts();
  await seedAgents();
  await seedSchedules();
  await seedTasks();
}

generateSeed();
