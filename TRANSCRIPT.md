MM - Software Developer Intern Assignment - Round
 1

hey ive got an assignment i want you to explain me what i should do as i wanna give them the best output

They're testing how you debug, not how much code you write. Small fixes, one proving test each, and a clear write-up will beat anything fancy. The 48 hours started when you received the brief, so check that time first.

Setup (first 30 minutes)

Fork the repo, clone it and read the whole README, especially the production notes. I'd expect clues there, particularly for problem 2.
Run the app and the existing tests before changing anything, then commit.

For each bug

Reproduce it.
Write a test that fails, and run it to see it fail.
Make the smallest fix, then run all the tests.
Write the INCIDENTS.md entry while it's fresh, and commit. Never go more than 30 minutes without committing.

Where to look first (guesses from the brief, I haven't checked the code)

Problem	Check
1. Late-night leads	UTC vs IST date boundaries
2. Counter resets	A count held in server memory, lost on restart or split across instances
3. Slow list	A query per lead, missing indexes, no pagination
4. Other team's leads	Whether the API itself filters by the logged-in user's team
5. Empty notes	A migration that added or renamed a column without copying the data
6. Duplicates	Double clicks or retries with no protection on the server or database

Do 4 and 5 early, since a data leak and missing notes are the most serious.

Each incident entry: symptom, how you found it, root cause, fix, and the test that proves it. A line on anything you noticed but left alone shows good judgement.

Watch out for

Your own work: AI is allowed, but they also say to do the work yourself. Understand every line well enough to explain it in an interview.
Transcripts: they must be unedited, including this advice. Don't share a link to this whole chat, because it has your phone number and resume drafts. Copy from your assignment message onward, and do the rest in a new chat.
Final check: clone your public repo into an empty folder and follow the README to make sure the tests pass.

Send the repo link and resume to hr@marketingmojito.com with the subject "Assignment submission for Software Developer Internship at Marketing Mojito". Change the "AI Agent Developer" line in your resume summary first.

Start with the README and first test run. If something confuses you, paste the error and what you've tried.

# Lead Desk

Lead Desk collects enquiries from the contact forms on client websites, lists them for the sales and accounts teams, and emails the sales head a summary of the previous day's leads every morning.

## Requirements

Node.js 22.13 or later (the app uses the built-in node:sqlite module)
npm

No accounts, API keys or paid services are needed.

## Setup

npm install
npm run seed      # creates data/lead-desk.db with sample users and leads

Run the API and the web app in two terminals:

npm run server    # API on http://localhost:4000
npm run web       # web app on http://localhost:5173

Run the tests:

npm test

## Using the app

There is no login screen. Pick a user from the "Signed in as" menu at the top; the web app sends that user's id in the x-user-id header.

| User | Role | Team |
|---|---|---|
| Asha Rao | admin | sales |
| Ravi Menon | manager | sales |
| Meera Shah | manager | accounts |
| Kabir Singh | member | sales |
| Neha Iyer | member | accounts |

The "Enquiry form" page is the same form that is embedded on client websites.

Emails are not really sent. They are written to the outbox table, so you can see them with any SQLite viewer or with:

node -e "const {DatabaseSync}=require('node:sqlite');console.table(new DatabaseSync('data/lead-desk.db').prepare('select * from outbox order by id desc limit 10').all())"

## Project layout

server/
  app.js              routes
  db.js               database connection and migration runner
  migrate.js          applies pending migrations (npm run migrate)
  seed.js             sample data
  lib/access.js       who can see which leads
  lib/digest.js       daily lead summary
  lib/mailer.js       email sending
  migrations/         SQL migrations, applied in name order
web/src/              React app
test/                 tests (node:test)

## Database changes

Add a new numbered file to server/migrations/. The runner records each applied file in schema_migrations and never runs it again, so a migration that has already run in production must not be edited.

## Production

The API runs on AWS Lambda in the Mumbai region (ap-south-1), so the server clock is in IST.
Lambda runs several copies of the API at the same time and routes each request to any of them. Copies that sit idle are frozen and later shut down.
The database is a hosted SQLite service. Every query is a network round trip of about 10 ms.
A scheduler calls POST /api/internal/digest every day at 9:00 AM IST.
The enquiry form is embedded on several client websites. Mobile users on slow connections often tap Send more than once.
Migrations 001 to 003 have all been applied in production. this is the readme.md

The README gives a lot away, especially under Production. Run this first (you need Node 22.13 or later):

bash
node -v
npm install
npm run seed
npm test

Commit, then work through these. The causes are still guesses until you've seen them in the code.

Problem	README clue	What your test should do
5. Empty notes	001 to 003 already ran, so fix with a new 004	Put notes in the old schema, migrate, check they're still there
4. Accounts leads visible	lib/access.js	Ask as Ravi (sales manager) and check no accounts leads come back, on every route that returns leads
1. Late-night leads	IST server, 9 AM digest. Compare how timestamps are saved and how "yesterday" is worked out	Add leads just before and after midnight IST and check the right day's summary
6. Duplicates	Repeat taps, several Lambda copies	Send the same enquiry twice at once; expect one lead and one email
2. Counter resets	Copies get frozen and shut down	Two app instances on one database should show the same count
3. Slow list	10 ms per query	Count queries, and check the number doesn't grow with the number of leads

Three traps:

Duplicates: disabling the button or remembering requests in server memory won't hold across Lambda copies. The protection needs to be in the database.
Time zones: make the test set the time zone, so it behaves the same on the reviewer's machine.
Login: anyone can change x-user-id. Mention it in INCIDENTS.md, but don't build a login system, since it isn't one of the six problems.

Start with problem 5: open the files in server/migrations/ and work out where the notes were before 003 and where the app reads them now. Tell me what you find.

can you explain me is easier way

Think of Lead Desk as a shared register where website enquiries get written down. Six things are going wrong with it:

Late-night leads: the app probably gets confused about which day a late enquiry belongs to.
Counter goes to zero: it may be keeping the count in its head. When the server restarts, it forgets. It should count from the database.
Slow list: it's probably asking the database for things one at a time. Ask for them all together.
Seeing other team's leads: the "who can see what" rule has a hole.
Empty notes: a database change probably moved the notes to a new place but didn't copy the old ones.
Double leads: someone taps Send twice and it saves twice. It should notice it's the same enquiry.

For every problem, do the same five steps:

See it break.
Write a test that shows it's broken.
Fix as little as possible.
Run the test again. It should pass now.
Write 3 or 4 lines about it, then commit.

A test is just code that checks something for you, like "after the update, is the note still there?"

Do this now: run npm install, npm run seed and npm test, and paste me what you see. Then we'll start with the empty notes.

 tupea on  ~/OneDrive/Desktop/assignment tech/lead-desk  main 
# npm -v
11.6.0
 tupea on  ~/OneDrive/Desktop/assignment tech/lead-desk  main 
# npm run seed 

lead-desk@1.4.0 seed
node server/seed.js

Seeded 5 users and 400 leads.
(node:4668) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
 tupea on  ~/OneDrive/Desktop/assignment tech/lead-desk  main 
# npm test

lead-desk@1.4.0 test
node --test test/

node:internal/modules/cjs/loader:1423
  throw err;
  ^

Error: Cannot find module 'C:\Users\tupea\OneDrive\Desktop\assignment tech\lead-desk\test'
    at Module._resolveFilename (node:internal/modules/cjs/loader:1420:15)
    at defaultResolveImpl (node:internal/modules/cjs/loader:1058:19)
    at resolveForCJSWithHooks (node:internal/modules/cjs/loader:1063:22)
    at Module._load (node:internal/modules/cjs/loader:1226:37)
    at TracingChannel.traceSync (node:diagnostics_channel:328:14)
    at wrapModuleLoad (node:internal/modules/cjs/loader:244:24)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:154:5)
    at node:internal/main/run_main_module:33:47 {
  code: 'MODULE_NOT_FOUND',
  requireStack: []
}

Node.js v24.9.0
✖ test (75.1998ms)
ℹ tests 1
ℹ suites 0
ℹ pass 0
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 85.0743

✖ failing tests:

test at test:1:1
✖ test (75.1998ms)
  'test failed'
 tupea on  ~/OneDrive/Desktop/assignment tech/lead-desk  main 
#   this is the output

Good, setup and seeding worked. The SQLite warning is harmless.

The test failure isn't your mistake. You're on Node 24, which reads test/ as a single file instead of a folder.

Open package.json and change this:

json
"test": "node --test test/"

to this:

json
"test": "node --test"

With nothing after it, Node finds the test files by itself. Then run:

bash
npm test

If it passes, commit:

bash
git add package.json
git commit -m "Fix test script on newer Node versions"

Add a short note at the bottom of INCIDENTS.md too, saying what broke and how you fixed it. It shows them you noticed something beyond the six problems.

Paste the new test output here. If it passes, we move to the empty notes.

npm test

lead-desk@1.4.0 test
node --test

(node:13912) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (6204.2953ms)
(node:7296) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (66.1471ms)
✔ enquiry form creates a lead and sends a thank-you email (482.9883ms)
✔ enquiry form rejects a missing email (9.4423ms)
✔ admin can list leads (28.432ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 6839.1308

All 5 tests pass, so you have a clean starting point. (helpers.js showing as a test is fine, since Node runs every file in test/.)

Commit if you haven't:

bash
git add package.json
git commit -m "Fix test script on newer Node versions"

Now the empty notes. We need to find out where the notes went. Run these:

bash
ls server/migrations
cat server/migrations/*.sql
git grep -n -i "note" -- server web/src test

The first two show every change made to the database. The third shows every place the app uses notes.

While reading, look for two things:

Was there an old place where notes were stored, and is there a new place now?
Did any migration copy the old notes across?

Paste the output here and tell me in one line what you think happened. A wrong guess is fine, and it's good practice for explaining it later.

Directory: C:\Users\tupea\OneDrive\Desktop\assignment tech\lead-desk\server\migrations

Mode                 LastWriteTime         Length Name                                                                
----                 -------------         ------ ----                                                                
-a----        24-12-2026     14:47            810 001_init.sql                                                        
-a----        24-12-2026     14:47            254 002_notes.sql                                                       
-a----        24-12-2026     14:47            252 003_notes_content.sql                                               
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'member')),
  team TEXT NOT NULL CHECK (team IN ('sales', 'accounts'))
);

CREATE TABLE leads (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'website',
  team TEXT NOT NULL DEFAULT 'sales',
  owner_id INTEGER REFERENCES users(id),
  submission_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE outbox (
  id INTEGER PRIMARY KEY,
  to_addr TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE TABLE notes (
  id INTEGER PRIMARY KEY,
  lead_id INTEGER NOT NULL REFERENCES leads(id),
  author_id INTEGER NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
-- Notes move to a new content column so we can store longer, formatted text.
-- body is kept for now and will be dropped in a later release.
ALTER TABLE notes ADD COLUMN content TEXT;
UPDATE notes SET content = body WHERE content IS NOT NULL;
server/app.js:74:      const { count } = db.prepare('SELECT COUNT(*) AS count FROM notes WHERE lead_id = ?').get(lead.id);
server/app.js:75:      return { ...lead, owner_name: owner?.name ?? null, notes_count: count };
server/app.js:85:    const notes = db
server/app.js:87:        SELECT notes.id, notes.content AS text, notes.created_at, users.name AS author
server/app.js:88:         FROM notes JOIN users ON users.id = notes.author_id
server/app.js:89:         WHERE notes.lead_id = ? ORDER BY notes.created_at,
server/app.js:93:    res.json({ ...lead, notes });
server/app.js:96:  app.post('/api/leads/:id/notes', requireUser, (req, res) => {
server/app.js:98:    if (!text) return res.status(400).json({ error: 'Note text is required' });
:

You found it. The : at the bottom just means the output is paused, so press q.

Look at the last line of 003:

sql
UPDATE notes SET content = body WHERE content IS NOT NULL;

It says "copy the old note into the new box, but only if the new box already has something". The new box was only just created, so it was empty on every row. Nothing got copied.

The good news is the old notes are still safe in body. The app just reads from content.

The fix: don't edit 003, because it has already run on the live database. Create 004_...sql that copies body into content. Think about which rows it should touch, so it never overwrites a newer note. Try writing that one line yourself.

Write the test first, though. In plain words:

Make an empty database and run only 001 and 002.
Add a user, a lead and a note in body.
Run the rest of the migrations.
Check that content has the note.

It should fail now and pass once you add 004.

To write it, we need to see how the app runs migrations and how the current tests are set up:

bash
cat server/db.js
cat test/helpers.js
git grep -n -A6 "INSERT INTO notes" -- server

Paste that along with your UPDATE line. The last command also checks that new notes are being saved in the right place.

explain me in more depth

A migration is a small script that changes the database. They run in order, once each. Yours went like this:

001 created users, leads and the outbox.
002 created notes, with the text in a column called body.
003 added a new column, content, and tried to copy body into it.

Right after 003 adds the column, a note looks like this (NULL means empty):

id	body	content
1	"Call back Monday"	NULL
2	"Sent the quote"	NULL

Then this runs:

sql
UPDATE notes SET content = body WHERE content IS NOT NULL;

Read it in three parts:

UPDATE notes: change rows in the notes table
SET content = body: put the old text into the new column
WHERE content IS NOT NULL: but only for rows where content already has something

Every row had an empty content, so zero rows matched. There was no error, which is why nobody noticed. The app asks for notes.content AS text, gets nothing and shows an empty note.

Why not just fix 003? The live database has already recorded 003 as done and will never run it again. An edit would only affect fresh databases, so the real users would still see empty notes. A new 004 runs everywhere.

What 004 must handle. By now the live table could look like this:

id	body	content	What should happen
1	"Call back Monday"	NULL	Copy it
3	depends on the app code	"Met today" (written after 003)	Leave it alone

So your WHERE needs to pick only the rows that are still missing their new text. Compare that with what 003 asked for.

Why test first? If you write the test after the fix and it passes, you can't tell whether it would ever have caught the bug. Seeing it fail first proves it checks the right thing. The test has to stop after 002 so it can add an old note, just as the live database had notes before 003 arrived.

Now try the 004 line, and paste it with the output of the three commands. If any part above is still fuzzy, tell me which one.

import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const MIGRATIONS_DIR = join(dirname(fileURLToPath(import.meta.url)), 'migrations');

export function openDb(path = ':memory:') {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON');
  if (path !== ':memory:') db.exec('PRAGMA journal_mode = WAL');
  return db;
}

// Applies every migration file that has not been applied yet, in name order.
export function migrate(db, dir = MIGRATIONS_DIR) {
  db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
  const applied = new Set(db.prepare('SELECT name FROM schema_migrations').all().map((r) => r.name));
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  const ran = [];
  for (const file of files) {
    if (applied.has(file)) continue;
    db.exec('BEGIN');
    try {
      db.exec(readFileSync(join(dir, file), 'utf8'));
      db.prepare('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)').run(file, new Date().toISOString());
      db.exec('COMMIT');
      ran.push(file);
    } catch (err) {
      db.exec('ROLLBACK');
      throw new Error(Migration ${file} failed: ${err.message});
    }
  }
  return ran;
}
import { openDb, migrate } from '../server/db.js';
import { createApp } from '../server/app.js';
import { createMailer } from '../server/lib/mailer.js';

// Starts the API on a random port with a fresh in-memory database.
export async function startTestServer({ clock } = {}) {
  const db = openDb(':memory:');
  migrate(db);
  const app = createApp({ db, mailer: createMailer(db, { delayMs: 5 }), clock });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const base = http://127.0.0.1:${server.address().port};

  async function request(path, { method = 'GET', body, userId } = {}) {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(userId ? { 'x-user-id': String(userId) } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  }

  return { db, request, close: () => new Promise((r) => server.close(r)) };
}

export function addUser(db, { id, role, team }) {
  db.prepare('INSERT INTO users (id, name, email, role, team) VALUES (?, ?, ?, ?, ?)').run(
    id,
    User ${id},
    user${id}@test.example,
    role,
    team,
  );
}
server/app.js:103:      .prepare('INSERT INTO notes (lead_id, author_id, body, content) VALUES (?, ?, ?, ?)')
server/app.js-104-      .run(lead.id, req.user.id, text, text);
server/app.js-105-    res.status(201).json({ id: Number(result.lastInsertRowid) });
server/app.js-106-  });
server/app.js-107-
server/app.js-108-  // Called by the scheduler every morning at 9:00 AM IST.
server/app.js-109-  app.post('/api/internal/digest', async (req, res) => {
--
server/seed.js:35:const insertNote = db.prepare('INSERT INTO notes (lead_id, author_id, body, created_at) VALUES (?, ?, ?, ?)');
server/seed.js-36-
server/seed.js-37-const now = Date.now();
server/seed.js-38-for (let i = 0; i < 400; i++) {
server/seed.js-39-  const first = firstNames[i % firstNames.length];
server/seed.js-40-  const last = lastNames[(i * 7) % lastNames.length];
server/seed.js-41-  const team = i % 3 === 0 ? 'accounts' : 'sales';

These three outputs give us everything we need.

What they show

db.js: migrate(db, dir) runs every .sql file in a folder that hasn't run yet. Since you can choose the folder, a test can stop after 002.
app.js: new notes are saved to both body and content. So only notes written before 003 are broken, and 004 must leave the others alone.
seed.js: it fills only body. It runs after all the migrations, so 004 won't fix sample notes added later. Add content to that insert too, or the reviewer will still see empty notes after seeding.

The test

Create test/notes-migration.test.js. Fill in the three TODOs yourself:

js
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
  // TODO 2: insert a note for it, using body

  migrate(db); // runs 003 and anything newer

  // TODO 3: read content from the note and assert.equal it to your text
});

For the inserts, copy the style of addUser in helpers.js: db.prepare('...').run(...). To read one row, use .get().

Then, in this order

Run npm test. The new test should fail, with content as null. Commit it.
Add your 004 file and fix the seed.
Run npm test again. It should pass. Commit.
Run npm run seed and open a lead in the app to see its note.

Paste your filled-in test and the failing output before you write 004.

i dont understand what to do so please explain me

Right now there's only one job: make a small program that proves the notes bug exists. You're not fixing anything yet.

It does what you'd do by hand: set up the database the old way, write a note, run the update, then check the note is still there.

Step 1. In VS Code, right-click the test folder, choose New File and name it notes-migration.test.js.

Step 2. Paste this in and save:

js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';
import { addUser } from './helpers.js';

test('notes written before 003 keep their text', () => {
  // 1. Build the database the old way (only 001 and 002)
  const oldDir = mkdtempSync(join(tmpdir(), 'mig-'));
  for (const f of ['001_init.sql', '002_notes.sql']) {
    copyFileSync(join('server/migrations', f), join(oldDir, f));
  }
  const db = openDb();
  migrate(db, oldDir);

  // 2. Add a user, a lead and an old note
  addUser(db, { id: 1, role: 'admin', team: 'sales' });
  db.prepare("INSERT INTO leads (id, name, email, message) VALUES (1, 'Test', 't@test.example', 'Hi')").run();
  db.prepare("INSERT INTO notes (id, lead_id, author_id, body) VALUES (1, 1, 1, 'Call back Monday')").run();

  // 3. Run the newer updates
  migrate(db);

  // 4. Is the note still there?
  const note = db.prepare('SELECT content FROM notes WHERE id = 1').get();
  assert.equal(note.content, 'Call back Monday');
});

Step 3. In the terminal, run:

bash
npm test

You should see one failure. That's what we want. It expected "Call back Monday" but got null, meaning the note went missing. You've caught the bug.

Step 4. Save your progress:

bash
git add test/notes-migration.test.js
git commit -m "Add failing test for empty notes after migration 003"

Read the four numbered comments until you can say each one in your own words, because they may ask. Then paste me the test output and we'll fix it.

 npm test

lead-desk@1.4.0 test
node --test

(node:24220) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (283.8852ms)
(node:19052) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (101.2799ms)
✔ enquiry form creates a lead and sends a thank-you email (44.863ms)
✔ enquiry form rejects a missing email (13.7113ms)
✔ admin can list leads (30.0949ms)
(node:23968) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✖ notes written before 003 keep their text (48.557ms)
ℹ tests 6
ℹ suites 0
ℹ pass 5
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 533.9455

✖ failing tests:

test at test\notes-migration.test.js:9:1
✖ notes written before 003 keep their text (48.557ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  + actual - expected

null

'Call back Monday'

  at TestContext.<anonymous> (file:///C:/Users/tupea/OneDrive/Desktop/assignment%20tech/lead-desk/test/notes-migration.test.js:29:13)
  at Test.runInAsyncScope (node:async_hooks:214:14)
  at Test.run (node:internal/test_runner/test:1106:25)
  at Test.start (node:internal/test_runner/test:1003:17)
  at startSubtestAfterBootstrap (node:internal/test_runner/harness:358:17) {
generatedMessage: true,
code: 'ERR_ASSERTION',
actual: null,
expected: 'Call back Monday',
operator: 'strictEqual',
diff: 'simple'

Checking the database update and seed script.

That failure is exactly right. + null is what your app has now, and - 'Call back Monday' is what it should have. You've proven the bug.

Now fix it. In server/migrations, create a new file called 004_backfill_notes_content.sql with this inside:

sql
-- 003 did not copy old notes. Fill only the empty ones.
UPDATE notes SET content = body WHERE content IS NULL;

The one important change from 003: it said IS NOT NULL ("only rows that already have something"). This says IS NULL ("only rows that are empty"). Newer notes aren't touched.

Run npm test. You should see 6 passing. Then:

bash
git add server/migrations/004_backfill_notes_content.sql
git commit -m "Backfill note content skipped by migration 003"

Write it up. In INCIDENTS.md, answer these in your own words, one or two lines each:

markdown
## 5. Notes showed empty after migration

**How I found it:**
**Cause:**
**Fix:**
**Test:** test/notes-migration.test.js

One thing is left for this bug: the sample data still saves notes only in the old column. Run this and paste the result so we can fix that too:

bash
git grep -n -B2 -A4 "insertNote" -- server/seed.js

npm test 

lead-desk@1.4.0 test
node --test

(node:12284) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (223.1907ms)
(node:3572) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (62.462ms)
✔ enquiry form creates a lead and sends a thank-you email (34.918ms)
✔ enquiry form rejects a missing email (12.8794ms)
✔ admin can list leads (24.0711ms)
(node:25156) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ notes written before 003 keep their text (11.8956ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 439.2942

All 6 pass. Problem 5 is fixed. Commit it if you haven't:

bash
git add server/migrations/004_backfill_notes_content.sql
git commit -m "Backfill note content skipped by migration 003"

One small thing left. The sample data script only fills the old column, so the notes would still look empty on your screen. Run this and paste what you get:

bash
git grep -n -A2 "insertNote" -- server/seed.js

I want to see how it's used before you change it.

git grep -n -A2 "insertNote" -- server/seed.js
server/seed.js:35:const insertNote = db.prepare('INSERT INTO notes (lead_id, author_id, body, created_at) VALUES (?, ?, ?, ?)');
server/seed.js-36-
server/seed.js-37-const now = Date.now();
--
server/seed.js:54:    insertNote.run(lastInsertRowid, team === 'sales' ? 2 : 3, Follow-up ${n + 1}: called, waiting on a reply., created);
server/seed.js-55-  }
server/seed.js-56-}

Two small edits in server/seed.js, so sample notes go into both columns, like the app does.

Line 35, change to:

js
const insertNote = db.prepare('INSERT INTO notes (lead_id, author_id, body, content, created_at) VALUES (?, ?, ?, ?, ?)');

Line 54, change to:

js
const text = `Follow-up ${n + 1}: called, waiting on a reply.`;
insertNote.run(lastInsertRowid, team === 'sales' ? 2 : 3, text, text, created);

Then rebuild the sample database. Stop the server first if it's running. This deletes only your local sample data:

bash
Remove-Item data/lead-desk.db*
npm run seed
npm test

Check it in the app: run npm run server and npm run web in two terminals, open a lead and see that the notes show text. Then commit:

bash
git add server/seed.js
git commit -m "Seed note content as well as body"

Next is problem 4, the sales manager seeing Accounts leads. Run these and paste the output:

bash
cat server/lib/access.js
cat server/app.js

While reading, look for one thing: which routes return leads, and does each one check who's asking?

import { openDb, migrate } from './db.js';

const db = openDb(process.env.DB_PATH || 'data/lead-desk.db');
migrate(db);

if (db.prepare('SELECT COUNT(*) AS n FROM users').get().n > 0) {
  console.log('Database already has data. Delete data/lead-desk.db to reseed.');
  process.exit(0);
}

const users = [
  [1, 'Asha Rao', 'asha@leaddesk.example', 'admin', 'sales'],
  [2, 'Ravi Menon', 'ravi@leaddesk.example', 'manager', 'sales'],
  [3, 'Meera Shah', 'meera@leaddesk.example', 'manager', 'accounts'],
  [4, 'Kabir Singh', 'kabir@leaddesk.example', 'member', 'sales'],
  [5, 'Neha Iyer', 'neha@leaddesk.example', 'member', 'accounts'],
];
const insertUser = db.prepare('INSERT INTO users (id, name, email, role, team) VALUES (?, ?, ?, ?, ?)');
for (const u of users) insertUser.run(...u);

const firstNames = ['Aarav', 'Diya', 'Ishaan', 'Kavya', 'Rohan', 'Sara', 'Vikram', 'Zoya', 'Arjun', 'Anika'];
const lastNames = ['Kapoor', 'Nair', 'Joshi', 'Desai', 'Bose', 'Reddy', 'Malhotra', 'Pillai'];
const messages = [
  'Looking for a quote on a website redesign.',
  'Can you share your pricing for monthly social media?',
  'Need help with an invoice from last month.',
  'Interested in a video shoot for our product launch.',
  'Please call me back about the proposal.',
  'Our payment did not go through, can you check?',
];

const insertLead = db.prepare(
  'INSERT INTO leads (name, email, phone, message, team, owner_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
);
const insertNote = db.prepare('INSERT INTO notes (lead_id, author_id, body, content, created_at) VALUES (?, ?, ?, ?, ?)');
const now = Date.now();
for (let i = 0; i < 400; i++) {
  const first = firstNames[i % firstNames.length];
  const last = lastNames[(i * 7) % lastNames.length];
  const team = i % 3 === 0 ? 'accounts' : 'sales';
  const owners = team === 'sales' ? [2, 4, null] : [3, 5, null];
  const created = new Date(now - i * 97 * 60 * 1000).toISOString();
  const { lastInsertRowid } = insertLead.run(
    `${first} ${last}`,
    `${first}.${last}${i}@mail.example`.toLowerCase(),
    `98${String(10000000 + i * 7919).slice(0, 8)}`,
    messages[i % messages.length],
    team,
    owners[i % owners.length],
    created,
  );
  for (let n = 0; n < i % 3; n++) {
    insertNote.run(lastInsertRowid, team === 'sales' ? 2 : 3, `Follow-up ${n + 1}: called, waiting on a reply.`, created);
  }
}

console.log('Seeded 5 users and 400 leads.');

Almost there. Line 35 is updated, but the second change isn't. The insert now expects five values, and you're still giving it four, so seeding will crash.

Find this line inside the last loop:

js
insertNote.run(lastInsertRowid, team === 'sales' ? 2 : 3, `Follow-up ${n + 1}: called, waiting on a reply.`, created);

Replace it with these two:

js
const text = `Follow-up ${n + 1}: called, waiting on a reply.`;
insertNote.run(lastInsertRowid, team === 'sales' ? 2 : 3, text, text, created);

text appears twice on purpose: once for body, once for content.

Save, stop the server if it's running, then:

bash
Remove-Item data/lead-desk.db*
npm run seed

You should see Seeded 5 users and 400 leads. If so, commit:

bash
git add server/seed.js
git commit -m "Seed note content as well as body"

Then on to problem 4. That was seed.js, and I need the other two files:

bash
cat server/lib/access.js
cat server/app.js
Remove-Item data/lead-desk.db* > npm run seed > lead-desk@1.4.0 seed > node server/seed.js Seeded 5 users and 400 leads. (node:25740) ExperimentalWarning: SQLite is an experimental feature and might change at any time (Use `node --trace-war
Pasted · 142 lines

Seed is fixed and committed. Now problem 4, and it has two holes:

In access.js, a manager gets 1 = 1, which means "show everything". It should be only their team.
In app.js, opening one lead and adding a note never check who's asking. Anyone can do it by changing the number in the URL.

Test first. Create test/lead-access.test.js:

js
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

Run npm test, check that it fails, then commit it.

Now you try the fix.

access.js: only an admin should get 1 = 1. Give managers their own line that filters by leads.team, with user.team in params.
app.js: in both /api/leads/:id routes, use leadScope the way the list route already does. The query will look like this:
js
const scope = leadScope(req.user);
db.prepare(`SELECT * FROM leads WHERE id = ? AND ${scope.where}`)
  .get(Number(req.params.id), ...scope.params);

In the notes route, keep it as SELECT id.

Run npm test again. When all 7 pass, commit and paste me your access.js.

 npm test 

lead-desk@1.4.0 test
node --test

(node:23884) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (251.1316ms)
(node:20932) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✖ a sales manager cannot reach accounts leads (70.3615ms)
(node:14400) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (60.81ms)
✔ enquiry form creates a lead and sends a thank-you email (38.3645ms)
✔ enquiry form rejects a missing email (10.2417ms)
✔ admin can list leads (36.8001ms)
(node:25084) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ notes written before 003 keep their text (16.6444ms)
ℹ tests 7
ℹ suites 0
ℹ pass 6
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 488.8948

✖ failing tests:

test at test\lead-access.test.js:5:1
✖ a sales manager cannot reach accounts leads (70.3615ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected

[

{

created_at: '2026-12-24T09:57:27.332Z',

email: 't@test.example',

id: 1,

message: 'Hi',

name: 'Test',

notes_count: 0,

owner_id: null,

owner_name: null,

phone: null,

source: 'website',

submission_id: null,

team: 'accounts'

}

]

[]

  at TestContext.<anonymous> (file:///C:/Users/tupea/OneDrive/Desktop/assignment%20tech/lead-desk/test/lead-access.test.js:13:10)
  at process.processTicksAndRejections (node:internal/process/task_queues:105:5)
  at async Test.run (node:internal/test_runner/test:1113:7)
  at async startSubtestAfterBootstrap (node:internal/test_runner/harness:358:3) {
generatedMessage: true,
code: 'ERR_ASSERTION',
actual: [ { id: 1, name: 'Test', email: 't@test.example', phone: null, message: 'Hi', source: 'website', team: 'accounts', owner_id: null, submission_id: null, created_at: '2026-12-24T09:57:27.332Z', owner_name: null, notes_count: 0 } ],
expected: [],
operator: 'deepStrictEqual',
diff: 'simple' next step will be ? explain me step by step

Planning the access.js and app.js edits after the failing test.

That failure is what we want. Ravi is a sales manager, the list should have been empty ([]), but he got an accounts lead. Bug proven.

Step 1: save the failing test

bash
git add test/lead-access.test.js
git commit -m "Add failing test for cross-team lead access"

Step 2: fix the rule. In server/lib/access.js, replace the first line inside leadScope:

js
if (user.role === 'admin' || user.role === 'manager') return { where: '1 = 1', params: [] };

with:

js
if (user.role === 'admin') return { where: '1 = 1', params: [] };
if (user.role === 'manager') return { where: 'leads.team = ?', params: [user.team] };

Now only the admin sees everything. Managers see their own team.

Step 3: protect "open one lead". In server/app.js, find app.get('/api/leads/:id'. Replace its const lead = ... line with:

js
const scope = leadScope(req.user);
const lead = db
  .prepare(`SELECT * FROM leads WHERE id = ? AND ${scope.where}`)
  .get(Number(req.params.id), ...scope.params);

Step 4: protect "add a note". Just below, in app.post('/api/leads/:id/notes', replace its const lead = ... line with:

js
const scope = leadScope(req.user);
const lead = db
  .prepare(`SELECT id FROM leads WHERE id = ? AND ${scope.where}`)
  .get(Number(req.params.id), ...scope.params);

Steps 3 and 4 mean "find this lead only if this person is allowed to see it". Otherwise they get "Lead not found".

Step 5: test. Run npm test. You want 7 passing.

Step 6: commit

bash
git add server/lib/access.js server/app.js
git commit -m "Limit lead access to the user's own scope"

Step 7: write it up in INCIDENTS.md, in your own words:

markdown
## 4. Manager could see another team's leads

**How I found it:**
**Cause:**
**Fix:**
**Test:** test/lead-access.test.js

Mention both holes: the manager rule, and the two routes that never checked. Then paste your npm test result, and we'll do the late-night leads.

import express from 'express'; import { createMailer } from './lib/mailer.js'; import { leadScope } from './lib/access.js'; import { runDigest } from './lib/digest.js'; const TEAMS = ['sales', 'accounts']; export function createApp({ db, ma
Pasted · 114 lines

this is app.js

This app.js still has the old lines, so steps 3 and 4 aren't in yet (or the file wasn't saved). Here are both routes ready to paste.

In server/app.js, select everything from app.get('/api/leads/:id' down to just above the // Called by the scheduler comment, and replace it with:

js
  app.get('/api/leads/:id', requireUser, (req, res) => {
    const scope = leadScope(req.user);
    const lead = db
      .prepare(`SELECT * FROM leads WHERE id = ? AND ${scope.where}`)
      .get(Number(req.params.id), ...scope.params);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    const notes = db
      .prepare(
        `SELECT notes.id, notes.content AS text, notes.created_at, users.name AS author
         FROM notes JOIN users ON users.id = notes.author_id
         WHERE notes.lead_id = ? ORDER BY notes.created_at`,
      )
      .all(lead.id);

    res.json({ ...lead, notes });
  });

  app.post('/api/leads/:id/notes', requireUser, (req, res) => {
    const text = req.body?.text?.trim();
    if (!text) return res.status(400).json({ error: 'Note text is required' });
    const scope = leadScope(req.user);
    const lead = db
      .prepare(`SELECT id FROM leads WHERE id = ? AND ${scope.where}`)
      .get(Number(req.params.id), ...scope.params);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    const result = db
      .prepare('INSERT INTO notes (lead_id, author_id, body, content) VALUES (?, ?, ?, ?)')
      .run(lead.id, req.user.id, text, text);
    res.status(201).json({ id: Number(result.lastInsertRowid) });
  });

Save with Ctrl+S. Then check that server/lib/access.js has these two lines in place of the old admin-or-manager line:

js
if (user.role === 'admin') return { where: '1 = 1', params: [] };
if (user.role === 'manager') return { where: 'leads.team = ?', params: [user.team] };

Now run:

bash
npm test

With 7 passing, commit:

bash
git add server/lib/access.js server/app.js
git commit -m "Limit lead access to the user's own scope"

Paste the test result here.

npm test 

lead-desk@1.4.0 test
node --test

(node:6156) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (239.2977ms)
(node:19292) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a sales manager cannot reach accounts leads (83.9793ms)
(node:17224) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (62.2762ms)
✔ enquiry form creates a lead and sends a thank-you email (41.2893ms)
✔ enquiry form rejects a missing email (10.1569ms)
✔ admin can list leads (25.7844ms)
(node:25144) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ notes written before 003 keep their text (11.4319ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 471.2

All 7 pass. Two of six done.

Commit it:

bash
git add server/lib/access.js server/app.js
git commit -m "Limit lead access to the user's own scope"

Fill in the INCIDENTS.md entries for problems 5 and 4 now, while you remember them, and commit that too:

bash
git add INCIDENTS.md
git commit -m "Write up incidents 4 and 5"

Next is problem 1: late-night leads missing from the morning summary. Run these and paste the output:

bash
cat server/lib/digest.js
git grep -n "runDigest" -- test server

While reading, keep this in mind: leads are saved in UTC (the times ending in Z), but your office runs on IST, which is 5 hours 30 minutes ahead. So a lead at 1:00 AM on the 25th in India is saved as 7:30 PM on the 24th.

See if you can spot where digest.js mixes those two up.

firstly i didnt yet write things into incedents.js i want you to suggest something in human words abt problem 4 and 5

Here's a plain version. It goes in INCIDENTS.md (not .js). Change any line you wouldn't say yourself, since they may ask you about it.

markdown
## 4. Manager could see another team's leads

**How I found it:** I read `access.js`, then checked every route in `app.js` that touches leads.

**Cause:** Two problems. Managers were treated like admins, so they could see every lead. Also, opening a single lead or adding a note never checked who was asking, so changing the ID was enough to reach any lead.

**Fix:** Only admins see everything now. Managers are limited to their own team, and both single-lead routes use the same access rule as the list.

**Test:** `test/lead-access.test.js`. A sales manager tries to list, open and add a note to an accounts lead.

**Noticed, not changed:** The app trusts the `x-user-id` header, so anyone can pretend to be another user. This needs real login, which I left out of this task.

## 5. Notes showed empty after the migration

**How I found it:** I read the migrations in order and compared them with the column the app reads notes from.

**Cause:** `003` added a `content` column and tried to copy the old text into it, but only where `content` was already filled. It was empty on every row, so nothing was copied. The old text was still safe in `body`.

**Fix:** I added `004` to copy `body` into empty `content` fields. I didn't edit `003` because it had already run in production. I also updated the seed script, which only filled `body`.

**Test:** `test/notes-migration.test.js`. It creates a note before `003`, runs the remaining migrations and checks the text is still there.

Save it, then:

bash
git add INCIDENTS.md
git commit -m "Write up incidents 4 and 5"

Then run the two commands for the late-night leads:

bash
cat server/lib/digest.js
git grep -n "runDigest" -- test server

cat server/lib/digest.js

git grep -n "runDigest" -- test server

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const SALES_HEAD = 'sales-head@leaddesk.example';

// The daily summary covers "yesterday" in India (IST).
export function digestWindow(now = new Date()) {
  const ymd = new Date(now.getTime() - 24 * 60 * 60 * 1000 + IST_OFFSET_MS).toISOString().slice(0, 10);
  // The server runs in the Mumbai region, so local midnight is IST midnight.
  const start = new Date(${ymd}T00:00:00);
  const end = new Date(${ymd}T23:59:59.999+05:30);
  return { ymd, start, end };
}

export async function runDigest(db, mailer, now = new Date()) {
  const { ymd, start, end } = digestWindow(now);
  const leads = db
    .prepare('SELECT id, name, email, team, created_at FROM leads WHERE created_at >= ? AND created_at <= ? ORDER BY created_at')
    .all(start.toISOString(), end.toISOString());

  const lines = leads.map((l) => - ${l.name} (${l.email}), ${l.team});
  const body = leads.length ? ${leads.length} new leads on ${ymd}:\n${lines.join('\n')} : No new leads on ${ymd}.;
  await mailer.send({ to: SALES_HEAD, subject: Lead summary for ${ymd}, body });

  return { date: ymd, count: leads.length, leads };
}
server/app.js:4:import { runDigest } from './lib/digest.js';
server/app.js:116:    res.json(await runDigest(db, mailer, clock()));
server/lib/digest.js:13:export async function runDigest(db, mailer, now = new Date()) {

Found it. Compare these two lines:

js
const start = new Date(`${ymd}T00:00:00`);
const end = new Date(`${ymd}T23:59:59.999+05:30`);

end says it's IST (+05:30). start says nothing, so it uses the server's clock.

The comment above it, and the README, say the server is on IST. That's wrong. AWS Lambda uses UTC by default, even in Mumbai. So the "day" starts at 5:30 AM IST, and leads from midnight to 5:30 are skipped. On your laptop it works because your laptop is on IST.

Step 1: write the test. Create test/digest.test.js:

js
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

Step 2: run npm test. It should fail with 0 instead of 1. Commit:

bash
git add test/digest.test.js
git commit -m "Add failing test for late-night leads missing from digest"

Step 3: fix it yourself. It's a few characters on the start line. Make it match end, and correct the wrong comment above it.

Step 4: run npm test. With 8 passing:

bash
git add server/lib/digest.js
git commit -m "Use IST midnight for the start of the digest day"

In the write-up, mention that the README's IST claim is wrong. Spotting that shows you didn't just trust the notes.

in which file am i supposed to do this

Two different files:

1. The test goes in a new file: test/digest.test.js. Right-click the test folder, choose New File, paste the test code and save. Then run npm test. It should fail.

2. The fix goes in an existing file: server/lib/digest.js. Find this line:

js
const start = new Date(`${ymd}T00:00:00`);

Change it to:

js
const start = new Date(`${ymd}T00:00:00+05:30`);

The only change is adding +05:30, which tells it "midnight in India". Also replace the comment above it, which is wrong:

js
// The server may run in UTC, so give the IST offset explicitly.

Do the test first, then the fix. Paste me both npm test results, or tell me if the test passes before you've changed anything.

 npm test

lead-desk@1.4.0 test
node --test

(node:15656) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✖ a lead at 1 AM IST is in that day's summary (99.7182ms)
(node:24528) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (247.1254ms)
(node:12872) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a sales manager cannot reach accounts leads (83.665ms)
(node:16268) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (61.1809ms)
✔ enquiry form creates a lead and sends a thank-you email (41.2979ms)
✔ enquiry form rejects a missing email (18.0624ms)
✔ admin can list leads (37.6493ms)
(node:24648) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ notes written before 003 keep their text (9.7353ms)
ℹ tests 8
ℹ suites 0
ℹ pass 7
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 522.6215

✖ failing tests:

test at test\digest.test.js:7:1
✖ a lead at 1 AM IST is in that day's summary (99.7182ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

  0 !== 1

      at TestContext.<anonymous> (file:///C:/Users/tupea/OneDrive/Desktop/assignment%20tech/lead-desk/test/digest.test.js:16:10)
      at process.processTicksAndRejections (node:internal/process/task_queues:105:5)
      at async Test.run (node:internal/test_runner/test:1113:7)
      at async startSubtestAfterBootstrap (node:internal/test_runner/harness:358:3) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: 0,
    expected: 1,
    operator: 'strictEqual',
    diff: 'simple'
  }

That's the right failure: 0 !== 1 means the 1 AM lead was left out of the summary.

1. Save the failing test

bash
git add test/digest.test.js
git commit -m "Add failing test for late-night leads missing from digest"

2. Fix it. In server/lib/digest.js, replace these two lines:

js
  // The server runs in the Mumbai region, so local midnight is IST midnight.
  const start = new Date(`${ymd}T00:00:00`);

with:

js
  // The server may run in UTC, so give the IST offset explicitly.
  const start = new Date(`${ymd}T00:00:00+05:30`);

Save, then run npm test. You want 8 passing.

3. Commit the fix

bash
git add server/lib/digest.js
git commit -m "Use IST midnight for the start of the digest day"

4. Add this to INCIDENTS.md

markdown
## 1. Late-night leads missing from the summary

**How I found it:** I compared how lead times are saved (UTC) with how the digest works out "yesterday".

**Cause:** The end of the day was set in IST, but the start had no time zone, so it used the server's clock. Lambda runs on UTC by default, even in Mumbai, so the day started at 5:30 AM IST and earlier leads were skipped. The README and code comment say the server is on IST, which is why it looked fine.

**Fix:** Added `+05:30` to the start time and corrected the comment.

**Test:** `test/digest.test.js`. With the server on UTC, a lead at 1 AM IST must appear in that day's summary.
bash
git add INCIDENTS.md
git commit -m "Write up incident 1"

That makes three of six. Next is the double leads. Run this and paste it:

bash
cat web/src/*Form*.jsx
git grep -n "submission_id" -- server web/src test

npm test 

lead-desk@1.4.0 test
node --test

(node:15536) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a lead at 1 AM IST is in that day's summary (101.0521ms)
(node:7408) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (262.9119ms)
(node:3260) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a sales manager cannot reach accounts leads (95.555ms)
(node:22236) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (72.4326ms)
✔ enquiry form creates a lead and sends a thank-you email (40.1683ms)
✔ enquiry form rejects a missing email (12.2491ms)
✔ admin can list leads (27.9672ms)
(node:13040) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ notes written before 003 keep their text (11.3128ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 520.7398

All 8 pass. Three of six done.

Commit the fix, then add the problem 1 write-up to INCIDENTS.md and commit that too:

bash
git add server/lib/digest.js
git commit -m "Use IST midnight for the start of the digest day"
git add INCIDENTS.md
git commit -m "Write up incident 1"

Next is problem 6: the double leads and double thank-you emails.

The server side of it is already in the app.js you sent. It does this, in order:

Sends the email (slow).
Saves the lead.
Never checks whether this enquiry has been saved before.

So two quick taps give two emails and two leads. The form sends a submission_id, which looks like it's meant to identify one enquiry. We need to check how the web app creates it:

bash
ls web/src
git grep -n -i -B3 -A3 "submission_id" -- web/src

Paste the output. If the same ID is sent on every tap, the database can use it to refuse the second copy. If a new one is made each tap, we'll have to fix that too.

ls web/src

git grep -n -i -B3 -A3 "submission_id" -- web/src

    Directory: C:\Users\tupea\OneDrive\Desktop\assignment tech\lead-desk\web\src

Mode                 LastWriteTime         Length Name                                                                
----                 -------------         ------ ----                                                                
-a----        24-12-2026     14:47            804 api.js                                                              
-a----        24-12-2026     14:47           1761 App.jsx                                                             
-a----        24-12-2026     14:47           1133 Dashboard.jsx                                                       
-a----        24-12-2026     14:47           1691 EnquiryForm.jsx                                                     
-a----        24-12-2026     14:47           1610 LeadDetail.jsx                                                      
-a----        24-12-2026     14:47           1161 LeadList.jsx                                                        
-a----        24-12-2026     14:47            166 main.jsx                                                            
-a----        24-12-2026     14:47           1498 styles.css                                                          
web/src/EnquiryForm.jsx-14-    e.preventDefault();
web/src/EnquiryForm.jsx-15-    setStatus('Sending...');
web/src/EnquiryForm.jsx-16-    try {
web/src/EnquiryForm.jsx:17:      await api('/leads', { method: 'POST', body: { ...form, submission_id: submissionId } });
web/src/EnquiryForm.jsx-18-      setStatus('Thanks! We will be in touch.');
web/src/EnquiryForm.jsx-19-      setForm(empty);
web/src/EnquiryForm.jsx-20-      setSubmissionId(crypto.randomUUID());

The web app is fine. It sends the same submission_id on every tap and only makes a new one after success. The server just ignores it.

1. Test first. Create test/duplicate-lead.test.js:

js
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

Run npm test, see it fail, then commit it.

2. Make the database refuse copies. Create server/migrations/005_unique_submission_id.sql:

sql
-- Keep old duplicate leads, but let only the first one keep the ID.
UPDATE leads SET submission_id = NULL
WHERE id NOT IN (SELECT MIN(id) FROM leads GROUP BY submission_id);

CREATE UNIQUE INDEX leads_submission_id ON leads(submission_id);

The live data probably already has duplicates, and the unique index can't be created until they're dealt with.

3. Save first, email second. In app.js, inside app.post('/api/leads', replace everything from await mailer.send({ down to the end of the .run(...) line with:

js
    const result = db
      .prepare(
        `INSERT INTO leads (name, email, phone, message, team, submission_id) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(submission_id) DO NOTHING`,
      )
      .run(name.trim(), email.trim(), phone ?? null, message.trim(), leadTeam, submission_id ?? null);

    // Already saved: don't email or count it again.
    if (result.changes === 0) {
      const existing = db.prepare('SELECT id FROM leads WHERE submission_id = ?').get(submission_id);
      return res.status(200).json({ id: existing.id });
    }

    await mailer.send({
      to: email,
      subject: 'Thanks for your enquiry',
      body: `Hi ${name.trim()}, thanks for getting in touch. Our ${leadTeam} team will reply shortly.`,
    });

Run npm test. You want 9 passing. Then commit:

bash
git add server/migrations/005_unique_submission_id.sql server/app.js
git commit -m "Save each enquiry only once"

In the write-up, mention one limit: if the email fails after the lead is saved, tapping again won't resend it. The lead is safe, but a retry queue would be the proper fix.

import express from 'express'; import { createMailer } from './lib/mailer.js'; import { leadScope } from './lib/access.js'; import { runDigest } from './lib/digest.js'; const TEAMS = ['sales', 'accounts']; export function createApp({ db, ma
Pasted · 120 lines

what should i replace in this

Planning the exact block replacement for the leads endpoint.

Replace the whole enquiry form route. Select from the // Public enquiry form. comment down to just above app.get('/api/stats', and paste this over it:

js
  // Public enquiry form.
  app.post('/api/leads', async (req, res) => {
    const { name, email, phone, message, team, submission_id } = req.body ?? {};
    if (!name?.trim() || !email?.includes('@') || !message?.trim()) {
      return res.status(400).json({ error: 'Name, a valid email and a message are required' });
    }
    const leadTeam = TEAMS.includes(team) ? team : 'sales';

    const result = db
      .prepare(
        `INSERT INTO leads (name, email, phone, message, team, submission_id) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(submission_id) DO NOTHING`,
      )
      .run(name.trim(), email.trim(), phone ?? null, message.trim(), leadTeam, submission_id ?? null);

    // Already saved: don't email or count it again.
    if (result.changes === 0) {
      const existing = db.prepare('SELECT id FROM leads WHERE submission_id = ?').get(submission_id);
      return res.status(200).json({ id: existing.id });
    }

    await mailer.send({
      to: email,
      subject: 'Thanks for your enquiry',
      body: `Hi ${name.trim()}, thanks for getting in touch. Our ${leadTeam} team will reply shortly.`,
    });

    if (clock().toDateString() !== counterDay) {
      counterDay = clock().toDateString();
      leadsToday = 0;
    }
    leadsToday += 1;

    res.status(201).json({ id: Number(result.lastInsertRowid) });
  });

Leave everything else as it is. The counter lines stay for now, since that's problem 2.

Order matters:

Before pasting this, create test/duplicate-lead.test.js, run npm test to see it fail, and commit it.
Create server/migrations/005_unique_submission_id.sql. Without it, ON CONFLICT will throw an error.
Paste the route, save and run npm test. You want 9 passing.

npm test 

lead-desk@1.4.0 test
node --test

(node:24264) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a lead at 1 AM IST is in that day's summary (112.1897ms)
(node:23152) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ tapping Send twice makes one lead and one email (94.5511ms)
(node:9136) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (296.1418ms)
(node:7736) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a sales manager cannot reach accounts leads (89.2481ms)
(node:24896) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (61.9657ms)
✔ enquiry form creates a lead and sends a thank-you email (48.9469ms)
✔ enquiry form rejects a missing email (11.5792ms)
✔ admin can list leads (33.2804ms)
(node:16168) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ notes written before 003 keep their text (14.764ms)
ℹ tests 9
ℹ suites 0
ℹ pass 9
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 563.2701

All 9 pass. Four of six done.

One check first, because I haven't seen this test fail and they ask for that. This puts your fix aside for a moment:

bash
git stash push -u -- server/app.js server/migrations/005_unique_submission_id.sql
npm test

The duplicate test should fail. If you haven't committed the test yet, do it now, while the fix is still aside:

bash
git add test/duplicate-lead.test.js
git commit -m "Add failing test for double-submitted enquiries"

Then bring the fix back and commit it:

bash
git stash pop
npm test
git add server/migrations/005_unique_submission_id.sql server/app.js
git commit -m "Save each enquiry only once"

Add this to INCIDENTS.md:

markdown
## 6. Duplicate leads and thank-you emails

**How I found it:** The README says people tap Send more than once, so I followed `submission_id` from the form to the server.

**Cause:** The form sends the same ID on every tap, but the server never checked it. It also sent the email before saving the lead.

**Fix:** Added a unique index on `submission_id`, so the database refuses a second copy even across Lambda instances. The email is sent only when a lead is actually saved. Older duplicates are kept, not deleted.

**Test:** `test/duplicate-lead.test.js` sends the same enquiry twice at once and expects one lead and one email.

**Limitation:** If the email fails after saving, another tap won't resend it. A retry queue would fix that.
bash
git add INCIDENTS.md
git commit -m "Write up incident 6"

Next is problem 2, the counter. You've already seen the cause: let leadsToday = 0 lives in one server's memory. Lambda runs several copies and shuts idle ones down. Before we fix it, run this and paste the output, so we know how the dashboard reads it:

bash
git grep -n -i "leadsToday" -- web/src test server

git grep -n -i "leadsToday" -- web/src test server
server/app.js:13:  let leadsToday = 0;
server/app.js:64:      leadsToday = 0;
server/app.js:66:    leadsToday += 1;
server/app.js:71:    res.json({ leadsToday });
web/src/Dashboard.jsx:30:        <strong>{stats ? stats.leadsToday : '...'}</strong>

Dashboard.jsx only reads the number, so the fix is all in server/app.js. Instead of keeping a count in memory, we'll count the leads in the database whenever someone asks.

(If you haven't done the git stash check for the duplicate test yet, do that first and commit.)

1. Test. Create test/stats.test.js:

js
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

Run npm test (it should fail with 0 !== 1), then commit:

bash
git add test/stats.test.js
git commit -m "Add failing test for leads today counter"

2. Fix. In app.js, make three changes.

Delete these lines near the top:

js
  // Counter for the dashboard. Reset when the day changes.
  let leadsToday = 0;
  let counterDay = clock().toDateString();

Inside the enquiry route, delete this block:

js
    if (clock().toDateString() !== counterDay) {
      counterDay = clock().toDateString();
      leadsToday = 0;
    }
    leadsToday += 1;

Replace the /api/stats route with:

js
  app.get('/api/stats', (req, res) => {
    // "Today" starts at midnight IST, whatever the server clock says.
    const ymd = new Date(clock().getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const start = new Date(`${ymd}T00:00:00+05:30`).toISOString();
    const { n } = db.prepare('SELECT COUNT(*) AS n FROM leads WHERE created_at >= ?').get(start);
    res.json({ leadsToday: n });
  });

3. Run npm test. You want 10 passing. Then:

bash
git add server/app.js
git commit -m "Count today's leads from the database"

Paste the result and I'll give you the write-up, then we'll do the last one, the slow list.

npm test 

lead-desk@1.4.0 test
node --test

(node:8984) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a lead at 1 AM IST is in that day's summary (117.7321ms)
(node:25160) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ tapping Send twice makes one lead and one email (126.3289ms)
(node:27180) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (336.5578ms)
(node:23840) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a sales manager cannot reach accounts leads (122.6345ms)
(node:22104) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (90.5401ms)
✔ enquiry form creates a lead and sends a thank-you email (43.303ms)
✔ enquiry form rejects a missing email (18.0839ms)
✔ admin can list leads (44.9698ms)
(node:20228) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ notes written before 003 keep their text (20.0514ms)
(node:25612) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✖ leads today comes from the database, using the IST day (91.1047ms)
ℹ tests 10
ℹ suites 0
ℹ pass 9
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 628.4909

✖ failing tests:

test at test\stats.test.js:7:1
✖ leads today comes from the database, using the IST day (91.1047ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

  0 !== 1

      at TestContext.<anonymous> (file:///C:/Users/tupea/OneDrive/Desktop/assignment%20tech/lead-desk/test/stats.test.js:18:10)
      at process.processTicksAndRejections (node:internal/process/task_queues:105:5)
      at async Test.run (node:internal/test_runner/test:1113:7)
      at async startSubtestAfterBootstrap (node:internal/test_runner/harness:358:3) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: 0,
    expected: 1,
    operator: 'strictEqual',
    diff: 'simple'
  }

That's the failure we want. The database has today's lead, but the counter says 0 because this copy's memory never saw it.

1. Commit the test

bash
git add test/stats.test.js
git commit -m "Add failing test for leads today counter"

2. Fix server/app.js, if you haven't yet:

Delete let leadsToday = 0;, let counterDay = ... and the comment above them.
In the enquiry route, delete the if (clock().toDateString() !== counterDay) block and leadsToday += 1;.
Replace the /api/stats route with:
js
  app.get('/api/stats', (req, res) => {
    // "Today" starts at midnight IST, whatever the server clock says.
    const ymd = new Date(clock().getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const start = new Date(`${ymd}T00:00:00+05:30`).toISOString();
    const { n } = db.prepare('SELECT COUNT(*) AS n FROM leads WHERE created_at >= ?').get(start);
    res.json({ leadsToday: n });
  });

3. Run npm test. With 10 passing:

bash
git add server/app.js
git commit -m "Count today's leads from the database"

4. Add to INCIDENTS.md

markdown
## 2. Leads today counter dropped to zero

**How I found it:** The README says Lambda runs several copies and shuts idle ones down, so I looked for anything kept in memory.

**Cause:** The count was a variable inside one server. A new copy started at zero, and each copy only counted its own leads.

**Fix:** The count now comes from the database, from midnight IST.

**Test:** `test/stats.test.js` adds leads directly to the database and checks that only today's (IST) are counted.
bash
git add INCIDENTS.md
git commit -m "Write up incident 2"

Paste your test result. Also run git log --oneline so we can check the duplicate-lead test has its own commit before we start the slow list.

npm test 

lead-desk@1.4.0 test
node --test

(node:14400) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a lead at 1 AM IST is in that day's summary (134.7312ms)
(node:20724) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ tapping Send twice makes one lead and one email (124.2891ms)
(node:13544) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (336.4375ms)
(node:27196) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a sales manager cannot reach accounts leads (129.8173ms)
(node:7368) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (97.093ms)
✔ enquiry form creates a lead and sends a thank-you email (51.2483ms)
✔ enquiry form rejects a missing email (20.3913ms)
✔ admin can list leads (33.8753ms)
(node:26428) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ notes written before 003 keep their text (28.3362ms)
(node:26828) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ leads today comes from the database, using the IST day (71.3615ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 625.2839

All 10 pass. Five of six done.

Commit the fix and the write-up:

bash
git add server/app.js
git commit -m "Count today's leads from the database"
git add INCIDENTS.md
git commit -m "Write up incident 2"

Then run this and paste the output:

bash
git log --oneline
git status

I want to check two things: each failing test has its own commit before its fix (especially the duplicate one), and nothing is left uncommitted. If two ended up in one commit, leave it. Don't rewrite history, since they asked you to keep it.

Last one: the slow list. You can already see the cause in the /api/leads route. For each lead it runs one query for the owner's name and another for the note count:

400 leads means about 801 queries
at 10 ms each, that's about 8 seconds

The fix is to get everything in one query. We'll write a test that counts the queries first.

it log --oneline

git status

b26d346 (HEAD -> main) Write up incident 2
906bf15 Count today's leads from the database
a840a7c Add failing test for leads today counter
a58209f Write up incident 6
0740365 Add failing test for double-submitted enquiries
2ad16a1 Save each enquiry only once
e212fe4 Write up incident 1
3cc5de2 Use IST midnight for the start of the digest day
fd8414b Write up incidents 4 and 5
57038ee Add failing test for cross-team lead access
00c7ff0 Seed note content as well as body

Press q if the log is still open. Your git status output didn't come through, and there are gaps I want to check:

Duplicates: the fix (2ad16a1) was committed before its test (0740365).
Access rule: I can't see a commit for the fix, "Limit lead access...".
Late-night leads: I can't see a commit for the failing digest test.

The last two may just be bundled into other commits. Run this and paste it:

bash
git status
git --no-pager log --stat --format="%n%h %s" -12

It shows which files went into each commit.

Don't rewrite the history to tidy it up, since they asked you to keep it. You can still show that the duplicate test fails without the fix. This runs it against the older code in a temporary folder, without touching your work:

bash
git worktree add before-fix e212fe4
cp test/duplicate-lead.test.js before-fix/test/
node --test before-fix/test/duplicate-lead.test.js
git worktree remove --force before-fix

It should fail. If it does, add this line under incident 6 in INCIDENTS.md:

I committed this fix before its test. I checked afterwards that the test fails on the earlier commit (e212fe4).

Being upfront is better than leaving them to spot it. Once this is sorted, we'll do the slow list.

git log --oneline

git status

b26d346 (HEAD -> main) Write up incident 2
906bf15 Count today's leads from the database
a840a7c Add failing test for leads today counter
a58209f Write up incident 6
0740365 Add failing test for double-submitted enquiries
2ad16a1 Save each enquiry only once
e212fe4 Write up incident 1
3cc5de2 Use IST midnight for the start of the digest day
fd8414b Write up incidents 4 and 5
57038ee Add failing test for cross-team lead access
00c7ff0 Seed note content as well as body
On branch main
Your branch is ahead of 'origin/main' by 13 commits.
  (use "git push" to publish your local commits)

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   package-lock.json
        modified:   server/lib/access.js

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        server/migrations/004_backfill_notes_content.sql
        test/digest.test.js

no changes added to commit (use "git add" and/or "git commit -a")

Good thing we checked. Two of your fixes aren't committed, so the reviewer wouldn't get them:

server/lib/access.js (problem 4)
server/migrations/004_backfill_notes_content.sql (problem 5)

The digest test (problem 1) is missing too. Your tests pass only because the files are on your laptop.

Press q if the log is open, then run:

bash
git add server/lib/access.js
git commit -m "Limit managers to their own team's leads"

git add server/migrations/004_backfill_notes_content.sql
git commit -m "Backfill note content skipped by migration 003"

git add test/digest.test.js
git commit -m "Add test for late-night leads missing from digest"

git restore package-lock.json
git status

The restore undoes an automatic change from npm install, since you haven't added any packages. git status should now say working tree clean.

Add this near the top of INCIDENTS.md, then commit it:

Some commits are out of order: for problem 6 the fix was committed before its test, and for problems 1, 4 and 5 parts of the work were committed late. I kept the history as it was.

bash
git add INCIDENTS.md
git commit -m "Note commit order in incidents"
git push

From now on, run git status after every commit.

Then start the slow list. Create test/lead-list.test.js:

js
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

Run npm test. It should fail with about 42 queries. Commit only the test, then paste the result.

 npm test

lead-desk@1.4.0 test
node --test

(node:26312) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a lead at 1 AM IST is in that day's summary (133.4428ms)
(node:20420) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ tapping Send twice makes one lead and one email (127.2902ms)
(node:20364) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (351.759ms)
(node:24980) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a sales manager cannot reach accounts leads (140.2648ms)
(node:19312) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✖ the lead list does not run a query per lead (90.3201ms)
(node:16244) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (90.729ms)
✔ enquiry form creates a lead and sends a thank-you email (55.8384ms)
✔ enquiry form rejects a missing email (16.9846ms)
✔ admin can list leads (37.496ms)
(node:27184) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ notes written before 003 keep their text (16.6919ms)
(node:20204) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ leads today comes from the database, using the IST day (80.5074ms)
ℹ tests 11
ℹ suites 0
ℹ pass 10
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 713.1785

✖ failing tests:

test at test\lead-list.test.js:5:1
✖ the lead list does not run a query per lead (90.3201ms)
  AssertionError [ERR_ASSERTION]: ran 42 queries
      at TestContext.<anonymous> (file:///C:/Users/tupea/OneDrive/Desktop/assignment%20tech/lead-desk/test/lead-list.test.js:20:10)
      at process.processTicksAndRejections (node:internal/process/task_queues:105:5)
      at async Test.run (node:internal/test_runner/test:1113:7)
      at async startSubtestAfterBootstrap (node:internal/test_runner/harness:358:3) {
    generatedMessage: false,
    code: 'ERR_ASSERTION',
    actual: false,
    expected: true,
    operator: '==',
    diff: 'simple'

42 queries for 20 leads is the failure we want.

1. Commit only the test

bash
git add test/lead-list.test.js
git commit -m "Add failing test for query-per-lead in lead list"

2. Fix it. In server/app.js, replace the whole app.get('/api/leads', ...) route (not the /:id one) with:

js
  app.get('/api/leads', requireUser, (req, res) => {
    const scope = leadScope(req.user);
    // One query for everything: each extra query is a network round trip.
    const rows = db
      .prepare(
        `SELECT leads.*, users.name AS owner_name,
                (SELECT COUNT(*) FROM notes WHERE notes.lead_id = leads.id) AS notes_count
         FROM leads
         LEFT JOIN users ON users.id = leads.owner_id
         WHERE ${scope.where}
         ORDER BY leads.created_at DESC`,
      )
      .all(...scope.params);

    res.json(rows);
  });

LEFT JOIN keeps leads that have no owner.

3. Add an index so counting notes stays quick as they pile up. Create server/migrations/006_index_notes_lead_id.sql:

sql
CREATE INDEX notes_lead_id ON notes(lead_id);

4. Run npm test. You want 11 passing. Then:

bash
git add server/app.js server/migrations/006_index_notes_lead_id.sql
git commit -m "Load the lead list in one query"

5. Add to INCIDENTS.md

markdown
## 3. Leads list was slow

**How I found it:** I read the list route and counted its database queries.

**Cause:** It ran two extra queries for every lead (owner name and note count). With 400 leads that is about 800 round trips at 10 ms each, around 8 seconds.

**Fix:** One query with a join for the owner and a count for notes, plus an index on `notes.lead_id`.

**Test:** `test/lead-list.test.js` loads 20 leads and checks that no more than 3 queries run.

**Not changed:** The list still returns every lead. Pagination would be the next step.
bash
git add INCIDENTS.md
git commit -m "Write up incident 3"
git status

That's all six. Paste the npm test and git status output, and we'll do the final checks before you submit.

git commit -m "Load the lead list in one query"

[main 38da399] Load the lead list in one query
 2 files changed, 11 insertions(+), 8 deletions(-)
 create mode 100644 server/migrations/006_index_notes_lead_id.sql
 tupea on  ~/OneDrive/Desktop/assignment tech/lead-desk  main 
# git add INCIDENTS.md

git commit -m "Write up incident 3"
git status

On branch main
Your branch is ahead of 'origin/main' by 2 commits.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean
On branch main
Your branch is ahead of 'origin/main' by 2 commits.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean
 tupea on  ~/OneDrive/Desktop/assignment tech/lead-desk  main 
# npm test 

lead-desk@1.4.0 test
node --test

(node:26712) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a lead at 1 AM IST is in that day's summary (106.8857ms)
(node:27268) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ tapping Send twice makes one lead and one email (104.9353ms)
(node:10948) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ test\helpers.js (307.666ms)
(node:27484) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ a sales manager cannot reach accounts leads (131.7027ms)
(node:15120) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ the lead list does not run a query per lead (85.4367ms)
(node:8572) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ health check responds (91.225ms)
✔ enquiry form creates a lead and sends a thank-you email (57.4914ms)
✔ enquiry form rejects a missing email (14.4662ms)
✔ admin can list leads (31.0695ms)
(node:26328) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ notes written before 003 keep their text (16.2175ms)
(node:10580) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use node --trace-warnings ... to show where the warning was created)
✔ leads today comes from the database, using the IST day (94.8855ms)
ℹ tests 11
ℹ suites 0
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 646.1417
 tupea on  ~/OneDrive/Desktop/assignment tech/lead-desk  main 
# git status
On branch main
Your branch is ahead of 'origin/main' by 2 commits.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean

All six are fixed, with 11 tests passing. Nice work. Now the submission checks, in this order.

1. Push

bash
git push
git remote -v
origin should be your GitHub repo, and it needs to be public.