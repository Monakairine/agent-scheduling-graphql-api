/* eslint-disable no-console */
import 'reflect-metadata';
import { Container } from 'typedi';
import { Seeds } from '../seed/seeds';

export async function runSeed() {
  const seedService = Container.get(Seeds);
  await seedService.run();
}

runSeed().catch((error) => {
  console.error('Error running seeds:', error);
  process.exit(1);
});
