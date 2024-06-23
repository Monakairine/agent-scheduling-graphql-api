import { gql } from 'apollo-server';

// TO DO: delete this file after use graphql-type lib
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
    listAccounts: [Account!]!
  }

  type Mutation {
    createAccount(name: String!): Account!
    updateAccount(id: Int!, name: String!): Account!
    deleteAccount(id: Int!): Account!
  }
`;
