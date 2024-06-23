/* eslint-disable import/first */
import 'reflect-metadata';
import * as dotenv from 'dotenv';

dotenv.config({ path: process.cwd() + (process.env.TEST === 'true' ? '/test.env' : '/.env') });

// Importing this later to make sure env is configured before using logger
import { setup } from './setup';

setup();
