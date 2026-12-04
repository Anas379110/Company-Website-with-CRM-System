import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDb() {
  let uri = process.env.MONGODB_URI;
  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('qamar_crm');
    console.log('[db] dev mode: in-process MongoDB (mongodb-memory-server)');
  }
  await mongoose.connect(uri);
  return mongoose.connection;
}

export async function disconnectDb() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
