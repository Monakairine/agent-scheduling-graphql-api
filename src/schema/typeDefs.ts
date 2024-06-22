import { gql } from 'apollo-server';

export const typeDefs = gql`
  enum TaskType {
    break
    work
  }

  type Account {
    id: Int!
    name: String!
    schedules: [Schedule!]!
    tasks: [Task!]!
  }

  type Agent {
    id: Int!
    name: String!
    schedules: [Schedule!]!
  }

  type Schedule {
    id: String!
    account_id: Int!
    agent_id: Int!
    start_time: String!
    end_time: String!
    tasks: [Task!]!
    account: Account!
    agent: Agent!
  }

  type Task {
    id: String!
    account_id: Int!
    schedule_id: String!
    start_time: String!
    duration: Int!
    type: TaskType!
    schedule: Schedule!
    account: Account!
  }

  type Query {
    accounts: [Account!]!
    account(id: Int!): Account
    agents: [Agent!]!
    agent(id: Int!): Agent
    schedules: [Schedule!]!
    schedule(id: String!): Schedule
    tasks: [Task!]!
    task(id: String!): Task
  }

  type Mutation {
    createAccount(name: String!): Account!
    updateAccount(id: Int!, name: String!): Account!
    deleteAccount(id: Int!): Account!

    createAgent(name: String!): Agent!
    updateAgent(id: Int!, name: String!): Agent!
    deleteAgent(id: Int!): Agent!

    createSchedule(account_id: Int!, agent_id: Int!, start_time: String!, end_time: String!): Schedule!
    updateSchedule(id: String!, account_id: Int!, agent_id: Int!, start_time: String!, end_time: String!): Schedule!
    deleteSchedule(id: String!): Schedule!

    createTask(account_id: Int!, schedule_id: String!, start_time: String!, duration: Int!, type: TaskType!): Task!
    updateTask(id: String!, account_id: Int!, schedule_id: String!, start_time: String!, duration: Int!, type: TaskType!): Task!
    deleteTask(id: String!): Task!
  }
`;
