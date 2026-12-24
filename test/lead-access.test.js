import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('a sales manager cannot reach accounts leads', async (t) => {
  const { db, request, close } = await startTestServer();
  t.after(close);

  addUser(db, { id: 2, role: 'manager', team: 'sales' });
  db.prepare("INSERT INTO leads (id, name, email, message, team) VALUES (1, 'Test', 't@test.example', 'Hi', 'accounts')").run();

  const list = await request('/api/leads', { userId: 2 });
  assert.deepEqual(list.body, []);

  const one = await request('/api/leads/1', { userId: 2 });
  assert.equal(one.status, 404);

  const note = await request('/api/leads/1/notes', { method: 'POST', userId: 2, body: { text: 'hello' } });
  assert.equal(note.status, 404);
});