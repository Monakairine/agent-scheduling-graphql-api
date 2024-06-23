/* eslint-disable no-console */
import 'reflect-metadata';
import { ApolloServer } from 'apollo-server';
import * as dotenv from 'dotenv';
import { buildSchema } from 'type-graphql';
import { Container } from 'typedi';
import { prisma } from './data/db/prisma-client';
import { AccountResolver } from './api/graphql/account/account.resolver';
import { AgentResolver } from './api/graphql/agent/agent.resolver';

dotenv.config({ path: process.cwd() + (process.env.TEST === 'true' ? '/test.env' : '/.env') });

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
    resolvers: [AccountResolver, AgentResolver],
    container: Container,
  });

  const server = new ApolloServer({
    schema,
    context: ({ req }) => ({
      token: req.headers.authorization,
      prisma,
    }),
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
