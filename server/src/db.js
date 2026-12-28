import mongoose from 'mongoose';
import { config } from './config.js';

// Two separate connections, because real booking services would not
// share a database with the agent. Define each model on the connection
// it belongs to, for example: agentConn.model('Event', eventSchema)
export async function connectDatabases(uri = config.mongoUri) {
  const options = { serverSelectionTimeoutMS: 5000 };

  const agentConn = await mongoose
    .createConnection(uri, { ...options, dbName: config.agentDb })
    .asPromise();
  const servicesConn = await mongoose
    .createConnection(uri, { ...options, dbName: config.servicesDb })
    .asPromise();

  return {
    agentConn,
    servicesConn,
    async close() {
      await Promise.all([agentConn.close(), servicesConn.close()]);
    },
  };
}
