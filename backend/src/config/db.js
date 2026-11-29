import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connects to MongoDB using MONGO_URI, or falls back to mongodb-memory-server
 * when USE_IN_MEMORY_DB=true is explicitly configured for local testing/demos.
 */
export async function connectDB() {
  const useMemory = process.env.USE_IN_MEMORY_DB === 'true';
  let uri = process.env.MONGO_URI;

  if (useMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('Connected to in-memory MongoDB instance');
  }

  if (!uri) {
    throw new Error(
      'MONGO_URI is not defined. Set MONGO_URI in backend/.env or set USE_IN_MEMORY_DB=true.'
    );
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
