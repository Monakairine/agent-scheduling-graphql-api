/* eslint-disable no-console */
import 'reflect-metadata';
import { Container } from 'typedi';
import Migration from '../data/db/migrate';

export async function runMigrate() {
  const migrateService = Container.get(Migration);
  await migrateService.run();
}

runMigrate().catch((error) => {
  console.error('Error running migrate:', error);
  process.exit(1);
});
