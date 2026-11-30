# Agent Scheduling GraphQL API

A GraphQL API for scheduling agents' shifts.
An account has agents, each schedule is a shift for one agent, and each shift holds work and break tasks.
The API creates, lists and updates accounts and agents.
It creates, finds, lists, updates and deletes schedules and tasks, and it checks that a shift ends after it starts.

It runs on plain Node.js and TypeScript, without NestJS.
Apollo Server and type-graphql serve the schema, Prisma talks to PostgreSQL, and TypeDI wires the layers together.
The code is split into API, domain and data layers, with unit and integration tests.

[Libs](#libs)

[Code architecture](#code-architecture)

[Prerequisites](#prerequisites)

[Project setup](#project-setup)

[Run tests](#run-tests)

[Api Endpoints](#api-endpoints)

[Future improvements](#future-improvements)

## Libs 

This project uses the following main technologies and libraries:

- [Node.js](https://nodejs.org/en/)
- [Typescript](https://www.typescriptlang.org/)
- [GraphQL](https://graphql.org/)
- [PostgreSQL](https://www.postgresql.org/)
- [TypeDI](https://github.com/pleerock/typedi)
- [Prisma](https://github.com/prisma/prisma)

## Code architecture

The contents of the folders inside `src` are:

- **api** - Controllers, where you define your routes (the *presentation* layer)

- **data** - Communication with the database and other data sources (the *data* layer)
- **domain** - The use cases, your business rules (the *application specific* layer)
- **test** - Code that helps with integration tests
- **utils** - Utility functions and helpers used throughout the project
- **workers** - Workers that can run separated from the API



## Prerequisites

1. **Ensure Node version from `.nvmrc` file it is same from `package.json` file and you are using this version**
    - Ensure you're using it - `$ nvm use`
    - If it errors because you don't have it, install Node - `$ nvm install`

2. Install and setup a Docker environment (Engine + Compose) following [these instructions](https://docs.docker.com/compose/install/)

## Project setup

### Environment Setup

1. Open the project in Visual Studio Code, or any other preferred IDE

2. If everything is installed correctly you can run this to start docker images from this project root
    ```bash
    $ docker-compose up -d
    ```

    It'll create and start containers for each item on [docker-compose](docker-compose.yml) file

    The flag `-d` is used to run the command in background. To stop the services run:
    ```bash
    $ docker-compose stop
    ```

    Create your own `.env` file using .env.sample as base.
    Change your `DATABASE_URL` parameters following with your `docker-compose.yml` values.
    As an example:

    ```
    DATABASE_URL='postgresql://postgres:postgres@localhost:1234/exampleDB'
    ```

### Installing npm dependencies
- Run `$npm install` to install your npm dependencies.

### Creating database and seeding data

1. Initialize Prisma and generate the Prisma client
    ```bash
    $ npx prisma generate
    ```

1. Run database migration
    ```bash
    $ npm run migrate
    ```

1. Run database seeds
    ```bash
    $ npm run seeds
    ```

**Note**: Be aware that running the seeds will automatically delete all data in all tables and add new fake data. Ensure you run it with the correct database URL to avoid unintended data loss.

### Starting the project

To start the project, it is possible just to run:
```bash
$ npm run start
```

Or run for development (watching changes):
```bash
$ npm run dev
```

## Run tests

To run the tests, follow these steps:

1. If you haven't already initialized Prisma, run:

    ```bash
    $ npx prisma generate
    ```

2. Run the database migration for the test environment:

    ```bash
    $ npm run migrate:test
    ```

3. Finally, run the tests:

    ```bash
    $ npm run test
    ```

## API Endpoints

This project provides several GraphQL endpoints to manage accounts, schedules, tasks, and agents. Below are the details of the available queries and mutations for each resource ([Accounts](#accounts), [Agents](#Agents), [Schedules](#schedules) and [Tasks](#tasks)).

You can try these endpoints on [Apollo Playground](https://www.apollographql.com/tutorials/lift-off-part3/06-query-building-in-apollo-sandbox). Apollo Playground is an interactive, in-browser GraphQL IDE that allows you to explore your GraphQL API, run queries and mutations, and see real-time results. 

**Note**: If the link does not open a, just type the address `http://localhost:4001/graphql` in your browser, replacing `4001` with the port used by your server. Make sure your server is running before trying to access Apollo Playground.

<a href="http://localhost:4001/graphql" style="display: inline-block; background-color: #007bff; color: white; padding: 4px 8px; text-align: center; text-decoration: none; border-radius: 4px; font-weight: bold;">Run in Apollo Playground</a>

<a href="https://app.getpostman.com/run-collection/14342137-77dd15f1-49ec-4efa-93de-b4d33701e5e8?action=collection%2Ffork&source=rip_markdown&collection-url=entityId%3D14342137-77dd15f1-49ec-4efa-93de-b4d33701e5e8%26entityType%3Dcollection%26workspaceId%3Dfd48bb79-9916-4ae2-aa4c-41c9246f562b" style="display: inline-block; background-color: #ff6c37; color: white; padding: 4px 8px; text-align: center; text-decoration: none; border-radius: 4px; font-weight: bold;">Run in Postman</a>


### Accounts

#### Queries

- **listAccounts**
  - **Description**: Get all accounts
  - **Returns**: An array of `AccountType`
  - **Example**:
    ```graphql
    query {
      listAccounts {
        id
        name
      }
    }
    ```

#### Mutations

- **createAccount**
  - **Description**: Create a new account
  - **Arguments**:
    - `name` (String, required)
  - **Returns**: The created `AccountType`
  - **Example**:
    ```graphql
    mutation {
      createAccount(name: "New Account") {
        id
        name
      }
    }
    ```

- **updateAccount**
  - **Description**: Update an existing account
  - **Arguments**:
    - `id` (Int, required)
    - `name` (String, required)
  - **Returns**: The updated `AccountType`
  - **Example**:
    ```graphql
    mutation {
      updateAccount(id: 1, name: "Updated Account") {
        id
        name
      }
    }
    ```

### Agents

#### Queries

- **listAgents**
  - **Description**: Get all agents
  - **Returns**: An array of `AgentType`
  - **Example**:
    ```graphql
    query {
      listAgents {
        id
        name
      }
    }
    ```

#### Mutations

- **createAgent**
  - **Description**: Create a new agent
  - **Arguments**:
    - `name` (String, required)
  - **Returns**: The created `AgentType`
  - **Example**:
    ```graphql
    mutation {
      createAgent(name: "New Agent") {
        id
        name
      }
    }
    ```

- **updateAgent**
  - **Description**: Update an existing agent
  - **Arguments**:
    - `id` (Int, required)
    - `name` (String, required)
  - **Returns**: The updated `AgentType`
  - **Example**:
    ```graphql
    mutation {
      updateAgent(id: 1, name: "Updated Agent") {
        id
        name
      }
    }
    ```


### Schedules

#### Queries

- **listSchedules**
  - **Description**: Get all schedules
  - **Returns**: An array of `ScheduleType`
  - **Example**:
    ```graphql
    query {
      listSchedules {
        id
        name
      }
    }
    ```

- **findSchedule**
  - **Description**: Get a schedule by its ID
  - **Arguments**:
    - `id` (String, required)
  - **Returns**: A single `ScheduleType`
  - **Example**:
    ```graphql
    query {
      findSchedule(id: "1") {
        id
        name
      }
    }
    ```

#### Mutations

- **createSchedule**
  - **Description**: Create a new schedule
  - **Arguments**:
    - `data` (CreateScheduleInput, required)
  - **Returns**: The created `ScheduleType`
  - **Example**:
    ```graphql
    mutation {
      createSchedule(data: { name: "New Schedule" }) {
        id
        name
      }
    }
    ```

- **updateSchedule**
  - **Description**: Update an existing schedule
  - **Arguments**:
    - `data` (UpdateScheduleInput, required)
  - **Returns**: The updated `ScheduleType`
  - **Example**:
    ```graphql
    mutation {
      updateSchedule(data: { id: "1", name: "Updated Schedule" }) {
        id
        name
      }
    }
    ```

- **deleteSchedule**
  - **Description**: Delete a schedule by its ID
  - **Arguments**:
    - `id` (String, required)
  - **Returns**: A confirmation message (String)
  - **Example**:
    ```graphql
    mutation {
      deleteSchedule(id: "1")
    }
    ```

### Tasks

#### Queries

- **listTasks**
  - **Description**: Get all tasks
  - **Returns**: An array of `TaskType`
  - **Example**:
    ```graphql
    query {
      listTasks {
        id
        name
      }
    }
    ```

- **findTask**
  - **Description**: Get a task by its ID
  - **Arguments**:
    - `id` (String, required)
  - **Returns**: A single `TaskType`
  - **Example**:
    ```graphql
    query {
      findTask(id: "1") {
        id
        name
      }
    }
    ```

#### Mutations

- **createTask**
  - **Description**: Create a new task
  - **Arguments**:
    - `data` (CreateTaskInput, required)
  - **Returns**: The created `TaskType`
  - **Example**:
    ```graphql
    mutation {
      createTask(data: { name: "New Task" }) {
        id
        name
      }
    }
    ```

- **updateTask**
  - **Description**: Update an existing task
  - **Arguments**:
    - `data` (UpdateTaskInput, required)
  - **Returns**: The updated `TaskType`
  - **Example**:
    ```graphql
    mutation {
      updateTask(data: { id: "1", name: "Updated Task" }) {
        id
        name
      }
    }
    ```

- **deleteTask**
  - **Description**: Delete a task by its ID
  - **Arguments**:
    - `id` (String, required)
  - **Returns**: A confirmation message (String)
  - **Example**:
    ```graphql
    mutation {
      deleteTask(id: "1")
    }
    ```

## Future improvements

The following are suggested enhancements I would make for the project in the future.


- **Error Handling**:

Implement a error handling mechanism. For example, creating custom error classes to represent different types of application errors.

- **Logging**:

Improve and imprement logging by integrating a logging library to help in tracking errors.

- **Authentication Middleware**:

Add an authentication middleware to handle user authentication and authorization.

- **Test**:

Automatically discover and run all tests without manually importing each test file. Keeping tests close to the functions/classes/resolver they test.

- **Code Reuse**:

There are some classes that have the same or similar methods that I just realize later. So I could create base classes for common functionality and use inheritance or composition to extend or inject these base classes into other classes. Or just creating common utility functions.

- **More endpoints**

Add more endpoints and also endpoints with some filters. For example, implement an endpoint to list schedules within a specific time interval, among others.

- **Interfaces**

Add interfaces for all classes to define clear contracts. This will make the code easier to read and keep things consistent.
