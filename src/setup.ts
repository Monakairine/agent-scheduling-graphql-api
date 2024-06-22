import 'reflect-metadata';
import { ApolloServer } from 'apollo-server';
import * as dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { typeDefs } from './schema/typeDefs';
import { resolvers } from './schema/resolvers';

dotenv.config({ path: process.cwd() + (process.env.TEST === 'true' ? '/test.env' : '/.env') });


const prisma = new PrismaClient();

const server = async () => {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => ({
      token: req.headers.authorization,
      prisma,  // Passando o cliente Prisma para o contexto
    }),
  });
  const { url } = await server.listen({ port: process.env.PORT });
  console.log(`🚀  Server ready at ${url}`);
};

export const setup = async (): Promise<void> => {
  try {
    await prisma.$connect();
    await server();
  } catch (error) {
    console.error('error at setup start', error);
  }
};
