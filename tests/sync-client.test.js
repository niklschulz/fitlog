// Abgleich der App (js/sync.js) gegen den echten Server: zwei Geräte, je eine
// eigene Datenbank, erfundene Daten.
import './setup.js';
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { db, createExercise, deleteExercise, getOrCreateWorkoutForDate, addSet, deleteSet, updateSet } from '../js/db.js';
import { installJournal } from '../js/journal.js';
import { createSync } from '../js/sync.js';
import { createApp } from '../server/app.js';
import { openDatabase, addUser } from '../server/users.js';
import { initSync } from '../server/sync.js';

const dir = mkdtempSync(join(tmpdir(), 'fitlog-client-'));
const serverDb = openDatabase(dir);
let server;
let base;
let dbB;

before(async () => {
  addUser(serverDb, 'a@example.com');
  addUser(serverDb, 'b@example.com');
  await db.open();
  // Zweites Gerät mit demselben Schema.
  dbB = new Dexie('fitlog-b');
  installJournal(dbB);
  dbB.version(db.verno).stores(
    Object.fromEntries(db.tables.map((t) => [t.name, [t.schema.primKey, ...t.schema.indexes].map((i) => i.src).join(', ')]))
  );
  await dbB.open();
});

after(() => {
  server?.close();
  server?.closeAllConnections();
  db.close();
  dbB.close();
  serverDb.close();
  rmSync(dir, { recursive: true, force: true });
});

async function startServer() {
  server?.close();
  server?.closeAllConnections();
  const probe = createApp({ db: serverDb, log: () => {} });
  await new Promise((ok) => probe.listen(0, '127.0.0.1', ok));
  const { port } = probe.address();
  probe.close();
  base = `http://127.0.0.1:${port}/`;
  server = createApp({ db: serverDb, origin: `http://127.0.0.1:${port}`, log: () => {} });
  await new Promise((ok) => server.listen(port, '127.0.0.1', ok));
}

beforeEach(async () => {
  initSync(serverDb);
  serverDb.exec('DELETE FROM records; DELETE FROM meta;');
  for (const target of [db, dbB]) for (const table of target.tables) await table.clear();
  for (const target of [db, dbB]) await target.table('changes').clear();
  await startServer();
});

function device(database, login = 'a@example.com', options = {}) {
  const settings = { values: {}, changedAt: '' };
  const sync = createSync({
    ...options,
    db: database,
    url: base,
    settings: {
      read: () => ({ ...settings }),
      apply: (values, changedAt) => Object.assign(settings, { values, changedAt }),
    },
    // Was Browser und Tailscale mitschicken.
    fetch: (url, init) =>
      fetch(url, {
        ...init,
        headers: { ...init.headers, 'Tailscale-User-Login': login, Origin: base.slice(0, -1) },
      }),
  });
  return { sync, settings, login: (next) => (login = next) };
}

const snapshot = async (database) => {
  const out = {};
  for (const name of ['exercises', 'workouts', 'sets']) out[name] = await database.table(name).toArray();
  return out;
};

test('Daten, Änderungen und Löschungen kommen auf dem anderen Gerät an', async () => {
  const a = device(db);
  const b = device(dbB);
  const exercise = await createExercise('Test');
  const workout = await getOrCreateWorkoutForDate('2026-06-01');
  const set = await addSet(workout.id, exercise.id, 40, 8);
  assert.equal((await a.sync.run()).status, 'ok');
  assert.equal(await db.changes.count(), 0);
  const first = await b.sync.run();
  assert.equal(first.changed, true);
  assert.deepEqual(await snapshot(dbB), await snapshot(db));
  assert.equal(await dbB.table('changes').count(), 0, 'Übernommenes wird nicht zurückgeschickt');

  await new Promise((ok) => setTimeout(ok, 5));
  await updateSet(set.id, 45, 6);
  await a.sync.run();
  await b.sync.run();
  assert.equal((await dbB.table('sets').get(set.id)).weight, 45);

  await deleteSet(set.id);
  await a.sync.run();
  await b.sync.run();
  assert.equal(await dbB.table('sets').count(), 0);
});

test('offline auf beiden Geräten: beide Sätze bleiben, ein gemeinsames Training', async () => {
  const a = device(db);
  const b = device(dbB);
  const workout = await getOrCreateWorkoutForDate('2026-06-02');
  await addSet(workout.id, 'e', 40, 8);
  await dbB.table('workouts').add({ ...workout });
  await dbB.table('sets').add({ id: 'von-b', workoutId: workout.id, exerciseId: 'e', weight: 50, reps: 5 });
  await a.sync.run();
  await b.sync.run();
  await a.sync.run();
  assert.equal(await db.sets.count(), 2);
  assert.equal(await dbB.table('sets').count(), 2);
  assert.equal(await db.workouts.count(), 1);
});

test('Löschung einer Übung wird aufgehoben, wenn anderswo neue Sätze warten', async () => {
  const a = device(db);
  const b = device(dbB);
  const exercise = await createExercise('Test');
  await a.sync.run();
  await b.sync.run();
  const workout = await getOrCreateWorkoutForDate('2026-06-03');
  await dbB.table('workouts').add({ ...workout });
  await dbB.table('sets').add({ id: 's', workoutId: workout.id, exerciseId: exercise.id, weight: 1, reps: 1 });
  await b.sync.run();
  await deleteExercise(exercise.id);
  await a.sync.run();
  assert.ok(await db.exercises.get(exercise.id));
});

test('Einstellungen wandern mit', async () => {
  const a = device(db);
  const b = device(dbB);
  Object.assign(a.settings, { values: { weeklyGoal: 3 }, changedAt: '2026-06-01T10:00:00.000Z' });
  await a.sync.run();
  await b.sync.run();
  assert.equal(b.settings.values.weeklyGoal, 3);
});

test('andere Person am selben Gerät und unbekannte Person: nichts wird gesendet', async () => {
  const a = device(db);
  await a.sync.run();
  await createExercise('Geheim');
  a.login('b@example.com');
  assert.equal((await a.sync.run()).status, 'otherUser');
  a.login('fremd@example.com');
  assert.equal((await a.sync.run()).status, 'denied');
  assert.equal(await db.changes.count(), 1);
});

test('erstes Verbinden abgelehnt: nichts wird gesendet, keine zweite Frage', async () => {
  const asked = [];
  const a = device(db, 'a@example.com', { confirmLink: async (login) => (asked.push(login), false) });
  await createExercise('Test');
  assert.equal((await a.sync.run()).status, 'unlinked');
  assert.equal((await a.sync.run()).status, 'unlinked');
  assert.deepEqual(asked, ['a@example.com']);
  assert.equal(await db.changes.count(), 1);
  assert.equal(serverDb.prepare('SELECT COUNT(*) AS n FROM records').get().n, 0);
});

test('ohne Server bleibt alles vorgemerkt', async () => {
  const a = device(db);
  await createExercise('Test');
  server.close();
  server.closeAllConnections();
  assert.equal((await a.sync.run()).status, 'offline');
  assert.equal(await db.changes.count(), 1);
});

test('neu aufgesetzter Server: das Gerät schickt alles erneut', async () => {
  const a = device(db);
  await createExercise('Test');
  await a.sync.run();
  serverDb.exec('DELETE FROM records; DELETE FROM meta;');
  await startServer();
  // Gleiche Gerätedaten, neue Adresse (in Node nötig, im Browser dieselbe).
  const again = device(db);
  assert.equal((await again.sync.run()).status, 'ok');
  assert.equal(serverDb.prepare('SELECT COUNT(*) AS n FROM records').get().n, 1);
});

test('viele Einträge gehen in mehreren Paketen', async () => {
  const a = device(db);
  const b = device(dbB);
  await db.routines.bulkAdd(Array.from({ length: 1700 }, (_, i) => ({ id: `r${i}`, name: 'x' })));
  assert.equal((await a.sync.run()).status, 'ok');
  assert.equal((await b.sync.run()).status, 'ok');
  assert.equal(await dbB.table('routines').count(), 1700);
});
