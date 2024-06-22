import 'reflect-metadata';
import { ApolloServer } from 'apollo-server';
import * as dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { typeDefs } from './schema/typeDefs';
import { resolvers } from './schema/resolvers';

dotenv.config({ path: process.cwd() + (process.env.TEST === 'true' ? '/test.env' : '/.env') });

const prisma = new PrismaClient();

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
  const server = new ApolloServer({
    typeDefs,
    resolvers,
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
