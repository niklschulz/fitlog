import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase, addUser, listUsers } from '../server/users.js';
import { backupDatabase, KEEP_DAYS } from '../server/dbBackup.js';
import { DatabaseSync } from 'node:sqlite';

test('eine Kopie je Tag, lesbar, alte werden entfernt', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'fitlog-backup-'));
  const db = openDatabase(dir);
  t.after(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });
  addUser(db, 'a@example.com');
  const day = (n) => new Date(Date.UTC(2026, 0, 1 + n, 12));
  for (let i = 0; i < KEEP_DAYS + 3; i++) backupDatabase(db, dir, day(i));
  backupDatabase(db, dir, day(KEEP_DAYS + 2));

  const files = readdirSync(join(dir, 'backups')).sort();
  assert.equal(files.length, KEEP_DAYS);
  assert.equal(files[0], 'fitlog-2026-01-04.sqlite');
  const copy = new DatabaseSync(join(dir, 'backups', files.at(-1)), { readOnly: true });
  assert.equal(listUsers(copy)[0].login, 'a@example.com');
  copy.close();
});
