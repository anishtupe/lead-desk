import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

process.env.TZ = 'UTC'; // behave like the live server

test('a lead at 1 AM IST is in that day\'s summary', async (t) => {
  // 9:00 AM IST on 11 January
  const { db, request, close } = await startTestServer({ clock: () => new Date('2026-01-11T03:30:00Z') });
  t.after(close);

  // 1:00 AM IST on 10 January
  db.prepare("INSERT INTO leads (name, email, message, created_at) VALUES ('Night', 'n@test.example', 'Hi', '2026-01-09T19:30:00.000Z')").run();

  const res = await request('/api/internal/digest', { method: 'POST' });
  assert.equal(res.body.count, 1);
});