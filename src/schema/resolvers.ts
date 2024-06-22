import { PrismaClient, TaskType } from '@prisma/client';

const prisma = new PrismaClient();

export const resolvers = {
  Query: {
    accounts: async () => {
      return await prisma.account.findMany();
    },
    account: async (_: any, args: { id: number }) => {
      return await prisma.account.findUnique({ where: { id: args.id } });
    },
    agents: async () => {
      return await prisma.agent.findMany();
    },
    agent: async (_: any, args: { id: number }) => {
      return await prisma.agent.findUnique({ where: { id: args.id } });
    },
    schedules: async () => {
      return await prisma.schedule.findMany();
    },
    schedule: async (_: any, args: { id: string }) => {
      return await prisma.schedule.findUnique({ where: { id: args.id } });
    },
    tasks: async () => {
      return await prisma.task.findMany();
    },
    task: async (_: any, args: { id: string }) => {
      return await prisma.task.findUnique({ where: { id: args.id } });
    },
  },
  Mutation: {
    createAccount: async (_: any, args: { name: string }) => {
      return await prisma.account.create({
        data: { name: args.name },
      });
    },
    updateAccount: async (_: any, args: { id: number, name: string }) => {
      return await prisma.account.update({
        where: { id: args.id },
        data: { name: args.name },
      });
    },
    deleteAccount: async (_: any, args: { id: number }) => {
      return await prisma.account.delete({
        where: { id: args.id },
      });
    },

    createAgent: async (_: any, args: { name: string }) => {
      return await prisma.agent.create({
        data: { name: args.name },
      });
    },
    updateAgent: async (_: any, args: { id: number, name: string }) => {
      return await prisma.agent.update({
        where: { id: args.id },
        data: { name: args.name },
      });
    },
    deleteAgent: async (_: any, args: { id: number }) => {
      return await prisma.agent.delete({
        where: { id: args.id },
      });
    },

    createSchedule: async (_: any, args: { account_id: number, agent_id: number, start_time: string, end_time: string }) => {
      return await prisma.schedule.create({
        data: {
          account_id: args.account_id,
          agent_id: args.agent_id,
          start_time: new Date(args.start_time),
          end_time: new Date(args.end_time),
        },
      });
    },
    updateSchedule: async (_: any, args: { id: string, account_id: number, agent_id: number, start_time: string, end_time: string }) => {
      return await prisma.schedule.update({
        where: { id: args.id },
        data: {
          account_id: args.account_id,
          agent_id: args.agent_id,
          start_time: new Date(args.start_time),
          end_time: new Date(args.end_time),
        },
      });
    },
    deleteSchedule: async (_: any, args: { id: string }) => {
      return await prisma.schedule.delete({
        where: { id: args.id },
      });
    },

    createTask: async (_: any, args: { account_id: number, schedule_id: string, start_time: string, duration: number, type: TaskType }) => {
      return await prisma.task.create({
        data: {
          account_id: args.account_id,
          schedule_id: args.schedule_id,
          start_time: new Date(args.start_time),
          duration: args.duration,
          type: args.type,
        },
      });
    },
    updateTask: async (_: any, args: { id: string, account_id: number, schedule_id: string, start_time: string, duration: number, type: TaskType }) => {
      return await prisma.task.update({
        where: { id: args.id },
        data: {
          account_id: args.account_id,
          schedule_id: args.schedule_id,
          start_time: new Date(args.start_time),
          duration: args.duration,
          type: args.type,
        },
      });
    },
    deleteTask: async (_: any, args: { id: string }) => {
      return await prisma.task.delete({
        where: { id: args.id },
      });
    },
  },
};
