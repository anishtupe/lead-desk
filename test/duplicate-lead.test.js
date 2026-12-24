import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('tapping Send twice makes one lead and one email', async (t) => {
  const { db, request, close } = await startTestServer();
  t.after(close);

  const body = { name: 'Test', email: 't@test.example', message: 'Hi', submission_id: 'abc' };
  const send = () => request('/api/leads', { method: 'POST', body });
  await Promise.all([send(), send()]); // both at the same time

  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM leads').get().n, 1);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n, 1);
});