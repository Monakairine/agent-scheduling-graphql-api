import 'reflect-metadata';
import { Container } from 'typedi';
import { Seeds } from '../data/db/seed/seeds';

export async function runSeed() {
  const seedService = Container.get(Seeds);
  await seedService.run();
}

runSeed().catch((error) => {
  console.error('Error running seeds:', error);
  process.exit(1);
});
