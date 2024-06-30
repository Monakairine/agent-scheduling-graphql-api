import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config({ path: process.cwd() + (process.env.TEST === 'true' ? '/test.env' : '/.env') });

// Import the required modules later to configure the environment
import { buildSchema } from 'type-graphql';
import { Container } from 'typedi';
import depthLimit from 'graphql-depth-limit';
import * as path from 'node:path';
import { prisma } from '../data/db/prisma-client';
import { AccountResolver } from './graphql/account/account.resolver';
import { AgentResolver } from './graphql/agent/agent.resolver';
import { ScheduleResolver } from './graphql/schedule/schedule.resolver';
import { TaskResolver } from './graphql/task/task.resolver';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import express, { Request, Response } from 'express';
import { json } from 'body-parser';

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
  const introspectionEnabled = process.env.GRAPHQL_SCHEMA_VISIBLE === 'true';

  const schema = await buildSchema({
    resolvers: [AccountResolver, AgentResolver, ScheduleResolver, TaskResolver],
    container: Container,
    emitSchemaFile: path.resolve(__dirname, '.', "graphql/generated-schema.graphql"),
  });

  const server = new ApolloServer({
    schema,
    validationRules: [depthLimit(5)],
    introspection: introspectionEnabled,
  });

  await server.start();

  const app = express();
  app.use('/graphql', json(), expressMiddleware(server, {
    context: async ({ req }: { req: Request, res: Response }) => ({
      token: req.headers.authorization,
      prisma,
    }),
  }));

  const port = process.env.PORT || 4001;
  app.listen({ port }, () =>
    console.log(`🚀 Server ready at http://localhost:${port}/graphql`)
  );
};

export const setup = async (): Promise<void> => {
  try {
    await initializeDatabase();
    await initializeServer();
  } catch (error) {
    console.error('Error during setup:', error);
  }
};
