import { config } from './config.js';
import { connectDatabases } from './db.js';
import { createApp } from './app.js';

try {
  await connectDatabases();
  console.log('Connected to MongoDB');

  // TODO (Step 9): resume unfinished events here.

  createApp().listen(config.port, (error) => {
    if (error) {
      console.error('Could not start the server:', error.message);
      process.exit(1);
    }
    console.log(`Server running on http://localhost:${config.port}`);
  });
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}
