const env = require('./config/env');
const { connectDb } = require('./config/db');
const app = require('./app');

async function main() {
  await connectDb(env.mongoUri);
  console.log('MongoDB connected');
  app.listen(env.port, () => console.log(`API listening on http://localhost:${env.port}`));
}

main().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
