import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('the lead list does not run a query per lead', async (t) => {
  const { db, request, close } = await startTestServer();
  t.after(close);

  addUser(db, { id: 1, role: 'admin', team: 'sales' });
  for (let i = 0; i < 20; i++) {
    db.prepare("INSERT INTO leads (name, email, message, owner_id) VALUES ('T', 't@test.example', 'Hi', 1)").run();
  }

  let queries = 0;
  const prepare = db.prepare.bind(db);
  db.prepare = (sql) => { queries++; return prepare(sql); };

  const res = await request('/api/leads', { userId: 1 });
  assert.equal(res.body.length, 20);
  assert.ok(queries <= 3, `ran ${queries} queries`);
});