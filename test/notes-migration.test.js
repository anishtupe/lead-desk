import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';
import { addUser } from './helpers.js';

test('notes written before 003 keep their text', () => {
  // a temporary folder holding only the old migrations
  const oldDir = mkdtempSync(join(tmpdir(), 'mig-'));
  for (const f of ['001_init.sql', '002_notes.sql']) {
    copyFileSync(join('server/migrations', f), join(oldDir, f));
  }

  const db = openDb();
  migrate(db, oldDir); // the database as it was before 003

  addUser(db, { id: 1, role: 'admin', team: 'sales' });
    // TODO 1: insert a lead (name, email and message are required)
    db.prepare("INSERT INTO leads (id, name, email, message) VALUES (1, 'Test', 't@test.example', 'Hi')").run();
    // TODO 2: insert a note for it, using body
     db.prepare("INSERT INTO notes (id, lead_id, author_id, body) VALUES (1, 1, 1, 'Call back Monday')").run();

  migrate(db); // runs 003 and anything newer

    // TODO 3: read content from the note and assert.equal it to your text
     const note = db.prepare('SELECT content FROM notes WHERE id = 1').get();
     assert.equal(note.content, 'Call back Monday');
});