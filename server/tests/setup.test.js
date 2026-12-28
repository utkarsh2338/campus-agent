import { afterAll, beforeAll, expect, test } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDatabases } from '../src/db.js';

let mongo;
let databases;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  databases = await connectDatabases(mongo.getUri());
});

afterAll(async () => {
  await databases?.close();
  await mongo?.stop();
});

test('the agent and the services use separate databases', () => {
  expect(databases.agentConn.name).not.toBe(databases.servicesConn.name);
});
