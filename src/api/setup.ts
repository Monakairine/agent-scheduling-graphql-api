/* eslint-disable import/first */
/* eslint-disable no-console */
import 'reflect-metadata';
import * as dotenv from 'dotenv';

dotenv.config({ path: process.cwd() + (process.env.TEST === 'true' ? '/test.env' : '/.env') });

// Importing this later to make sure env is configured before 
import { ApolloServer } from 'apollo-server';
import { buildSchema } from 'type-graphql';
import { Container } from 'typedi';
import { prisma } from '../data/db/prisma-client';
import { AccountResolver } from './graphql/account/account.resolver';
import { AgentResolver } from './graphql/agent/agent.resolver';
import { ScheduleResolver } from './graphql/schedule/schedule.resolver';
import depthLimit from 'graphql-depth-limit';
import { TaskResolver } from './graphql/task/task.resolver';
import * as path from 'node:path';


const initializeDatabase = async (): Promise<void> => {
  try {
    await prisma.$connect();
    console.log('🚀 Database connected successfully');
  } catch (error) {
    console.error('Error connecting to the database:', error);
    throw error;
  }
};

const initializeServer = async (): Promise<void> => {
  const schema = await buildSchema({
    resolvers: [AccountResolver, AgentResolver, ScheduleResolver, TaskResolver],
    container: Container,
    emitSchemaFile: path.resolve(__dirname, '.', "graphql/generated-schema.graphql"),
  });

  const server = new ApolloServer({
    schema,
    context: ({ req }) => ({
      token: req.headers.authorization,
      prisma,
    }),
    validationRules: [depthLimit(5)],
    introspection: process.env.NODE_ENV !== 'production',
  });

  const { url } = await server.listen({ port: process.env.PORT });
  console.log(`🚀 Server ready at ${url}`);
};

export const setup = async (): Promise<void> => {
  try {
    await initializeDatabase();
    await initializeServer();
  } catch (error) {
    console.error('Error during setup:', error);
  }
};
