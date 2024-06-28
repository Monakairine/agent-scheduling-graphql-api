# API Challenge

## Libs

This project uses the following main technologies and libraries:

- [Node.js](https://nodejs.org/en/)
- [Typescript](https://www.typescriptlang.org/)
- [GraphQL](https://graphql.org/)
- [PostgreSQL](https://www.postgresql.org/)
- [TypeDI](https://github.com/pleerock/typedi)
- [Prisma](https://github.com/prisma/prisma)

## Code architecture

This project architecture was made based on the [Clean Architecture](https://blog.8thlight.com/uncle-bob/2012/08/13/the-clean-architecture.html).

The contents of the folders inside `src` are:

- **api** - Controllers, where you define your routes (the *presentation* layer)

- **data** - Communication with the database and other data sources (the *data* layer)
- **domain** - The use cases, your business rules (the *application specific* layer)
- **script** - Scripts that helps some cli operations
- **test** - Code that helps with integration tests

I didn't include them, but in larger projects, I also use the following folders:
- **core** - Code that independ from the project, so you shouldn't have to necessarily change it when creating your own application from this template. Ideally it could be used as libs.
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

### Run tests

