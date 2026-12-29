import mongoose from 'mongoose';
import { config } from './config.js';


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
