import dotenv from 'dotenv';

// Values already set in the environment win over .env, so a test can
// start the agent as a child process with its own MONGO_URI.
dotenv.config({ quiet: true });

export const config = {
  port: Number(process.env.PORT ?? 4000),
  mongoUri: process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017',
  agentDb: process.env.AGENT_DB ?? 'booking_agent',
  servicesDb: process.env.SERVICES_DB ?? 'booking_services',
};
