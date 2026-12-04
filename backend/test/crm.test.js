import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { app } from '../src/index.js';
import { connectDb, disconnectDb } from '../src/db.js';
import { Lead } from '../src/models.js';

let server, base;
const OUTBOX = new URL('../outbox/', import.meta.url).pathname;

before(async () => {
  await connectDb();
  await new Promise((r) => { server = app.listen(0, () => r()); });
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => { server.close(); await disconnectDb(); });

test('lead capture stores lead and sends welcome email to outbox', async () => {
  fs.rmSync(OUTBOX, { recursive: true, force: true });
  const res = await fetch(`${base}/leads`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test Person', email: 'test@fictional.example', company: 'Test Co' }),
  });
  assert.equal(res.status, 201);
  const lead = await res.json();
  assert.equal(lead.stage, 'new');
  assert.ok(lead.timeline.some((t) => t.kind === 'email'));
  assert.ok(fs.readdirSync(OUTBOX).some((f) => f.includes('test_fictional_example')));
});

test('pipeline forward moves only; sequence fires per stage', async () => {
  const lead = await Lead.findOne({ email: 'test@fictional.example' });
  const bad = await fetch(`${base}/leads/${lead._id}/stage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stage: 'won' }),
  });
  assert.equal(bad.status, 409);
  const ok = await fetch(`${base}/leads/${lead._id}/stage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stage: 'contacted' }),
  });
  assert.equal(ok.status, 200);
  const updated = await ok.json();
  assert.equal(updated.stage, 'contacted');
  assert.ok(updated.timeline.filter((t) => t.kind === 'email').length >= 2);
});

test('pipeline summary and funnel report aggregate real data', async () => {
  const pipe = await (await fetch(`${base}/pipeline`)).json();
  assert.ok(Object.keys(pipe).includes('contacted'));
  await fetch(`${base}/events`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ visitor: 'tv1', name: 'page_view' }) });
  await fetch(`${base}/events`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ visitor: 'tv1', name: 'lead_submitted' }) });
  const funnel = await (await fetch(`${base}/analytics/funnel`)).json();
  assert.equal(funnel.steps[0].step, 'page_view');
  assert.equal(funnel.steps[0].visitors, 1);
  assert.equal(funnel.steps.at(-1).visitors, 1);
});
