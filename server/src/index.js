import { config } from './config.js';
import { connectDatabases } from './db.js';
import { createApp } from './app.js';
import { createAgent } from './agent/createAgent.js';
import { resumeAll } from './agent/resume.js';

try {
  const databases = await connectDatabases();
  console.log('Connected to MongoDB');
  const agent = await createAgent(databases);
  const resumed = await resumeAll(agent);
  console.log(`Resumed ${resumed.length} event(s)`);

  createApp(agent).listen(config.port, (error) => {
    if (error) {
      console.error('Could not start the server:', error.message);
      process.exit(1);
    }
    console.log(`Server running on http://localhost:${config.port}`);
  });
} catch (error) {
  console.error('Could not start the server:', error.message);
  process.exit(1);
}
