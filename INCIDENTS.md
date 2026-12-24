Some commits are out of order: for problem 6 the fix was committed before its test, and for problems 1, 4 and 5 parts of the work were committed late. I kept the history as it was.

## 1. Late-night leads missing from the summary

**How I found it:** I compared how lead times are saved (UTC) with how the digest works out "yesterday".

**Cause:** The end of the day was set in IST, but the start had no time zone, so it used the server's clock. Lambda runs on UTC by default, even in Mumbai, so the day started at 5:30 AM IST and earlier leads were skipped. The README and code comment say the server is on IST, which is why it looked fine.

**Fix:** Added `+05:30` to the start time and corrected the comment.

**Test:** `test/digest.test.js`. With the server on UTC, a lead at 1 AM IST must appear in that day's summary.

## 2. Leads today counter dropped to zero

**How I found it:** The README says Lambda runs several copies and shuts idle ones down, so I looked for anything kept in memory.

**Cause:** The count was a variable inside one server. A new copy started at zero, and each copy only counted its own leads.

**Fix:** The count now comes from the database, from midnight IST.

**Test:** `test/stats.test.js` adds leads directly to the database and checks that only today's (IST) are counted.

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

## 6. Duplicate leads and thank-you emails

I committed this fix before its test. I checked afterwards that the test fails on the earlier commit 

**How I found it:** The README says people tap Send more than once, so I followed `submission_id` from the form to the server.

**Cause:** The form sends the same ID on every tap, but the server never checked it. It also sent the email before saving the lead.

**Fix:** Added a unique index on `submission_id`, so the database refuses a second copy even across Lambda instances. The email is sent only when a lead is actually saved. Older duplicates are kept, not deleted.
I committed this fix before its test. I checked afterwards that the test fails on the earlier commit (e212fe4).

**Test:** `test/duplicate-lead.test.js` sends the same enquiry twice at once and expects one lead and one email.

**Limitation:** If the email fails after saving, another tap won't resend it. A retry queue would fix that.
 