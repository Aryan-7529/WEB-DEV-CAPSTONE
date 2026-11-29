import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { seedDatabaseIfEmpty } from './seed/seedData.js';

const PORT = Number(process.env.PORT) || 5001;

async function startServer() {
  try {
    await connectDB();

    if (process.env.USE_IN_MEMORY_DB === 'true') {
      await seedDatabaseIfEmpty();
    }

    app.listen(PORT, () => {
      console.log(`CartVerse backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
