import { connectDatabases } from '../src/db.js';

// Step 1 check: can Node reach MongoDB?
try {
  const { agentConn, servicesConn, close } = await connectDatabases();
  console.log(`Connected to "${agentConn.name}" and "${servicesConn.name}"`);
  await close();
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}
