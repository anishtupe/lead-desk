import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

process.env.TZ = 'UTC';

test('leads today comes from the database, using the IST day', async (t) => {
  // 11:30 AM IST on 10 January
  const { db, request, close } = await startTestServer({ clock: () => new Date('2026-01-10T06:00:00Z') });
  t.after(close);

  // saved by "another copy" of the server, so this copy's memory never saw them
  const add = db.prepare("INSERT INTO leads (name, email, message, created_at) VALUES ('T', 't@test.example', 'Hi', ?)");
  add.run('2026-01-09T19:30:00.000Z'); // 1:00 AM IST today
  add.run('2026-01-09T18:00:00.000Z'); // 11:30 PM IST yesterday

  const res = await request('/api/stats');
  assert.equal(res.body.leadsToday, 1);
});