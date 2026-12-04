import { app } from '../backend/src/index.js';
import { connectDb } from '../backend/src/db.js';
import { seed } from '../backend/src/seed.js';

let ready = null;

async function ensureReady() {
  if (!ready) {
    ready = (async () => {
      await connectDb();
      await seed();
    })().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

export default async function handler(req, res) {
  await ensureReady();
  return app(req, res);
}
