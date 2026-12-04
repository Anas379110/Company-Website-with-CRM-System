import express from 'express';
import { connectDb } from './db.js';
import { router } from './routes.js';
import { seed } from './seed.js';

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  res.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use('/api', router);

const port = Number(process.env.PORT || 8100);

if (process.argv[1] && process.argv[1].endsWith('index.js')) {
  const conn = await connectDb();
  await seed();
  app.listen(port, () => console.log(`[api] Qamar CRM listening on :${port} (db ${conn.name})`));
}

export { app };

// Serve the built Angular app (production shape: one container).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const dist = process.env.FRONTEND_DIST || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/dist/frontend/browser');
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { maxAge: '7d', index: false }));
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}
