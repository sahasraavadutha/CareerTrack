import { createApp } from './app.js';
import { connectDb } from './config/db.js';
import { loadEnv } from './config/env.js';

try {
  const env = loadEnv();
  await connectDb(env.mongoUri);
  console.log('Connected to MongoDB');

  createApp(env).listen(env.port, (error) => {
    if (error) throw error;
    console.log(`API listening on http://localhost:${env.port}`);
  });
} catch (error) {
  console.error('Failed to start:', error.message);
  process.exit(1);
}
