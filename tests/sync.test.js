// Zusammenführungs-Regeln des Servers (ADR 0054), mit erfundenen Daten.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase, addUser, findActiveUser } from '../server/users.js';
import { initSync, applySync, PAGE_SIZE } from '../server/sync.js';

let db;
let user;
let other;

beforeEach((t) => {
  const dir = mkdtempSync(join(tmpdir(), 'fitlog-sync-'));
  db = openDatabase(dir);
  initSync(db);
  addUser(db, 'a@example.com');
  addUser(db, 'b@example.com');
  user = findActiveUser(db, 'a@example.com').id;
  other = findActiveUser(db, 'b@example.com').id;
  const own = db;
  t.after(() => {
    own.close();
    rmSync(dir, { recursive: true, force: true });
  });
});

const at = (hour) => `2026-05-01T${String(hour).padStart(2, '0')}:00:00.000Z`;
const put = (table, id, hour, data = {}) => ({ table, id, changedAt: at(hour), deleted: false, data: { id, ...data } });
const del = (table, id, hour) => ({ table, id, changedAt: at(hour), deleted: true });

// Ein Gerät merkt sich seine Nummer zwischen den Abgleichen.
function device(deviceId, userId = () => user) {
  const d = {
    since: 0,
    sync(...changes) {
      const res = applySync(db, userId(), { protocol: 1, deviceId, since: d.since, changes }, new Date(at(23)));
      d.since = res.cursor;
      return res;
    },
  };
  return d;
}

// Vollständiger Stand, wie ihn ein neues Gerät bekäme.
const state = () =>
  new Map(device('neu').sync().changes.map((c) => [`${c.table}/${c.id}`, c]));
const alive = (key) => state().get(key)?.deleted === false;
const keys = (res) => res.changes.map((c) => `${c.table}/${c.id}`).sort();

const DAY = 'workout-2026-05-01';
const set = (id, hour, extra = {}) =>
  put('sets', id, hour, { workoutId: DAY, exerciseId: 'e1', weight: 50, reps: 5, createdAt: at(hour), ...extra });
const entry = (hour, extra = {}) =>
  put('workoutExercises', `${DAY}:e1`, hour, { workoutId: DAY, exerciseId: 'e1', startedAt: null, ...extra });
const base = () => [put('exercises', 'e1', 1, { name: 'A' }), put('workouts', DAY, 1, { date: '2026-05-01' })];

test('verschiedene Sätze bleiben beide, jedes Gerät bekommt nur Fremdes', () => {
  const a = device('a');
  const b = device('b');
  a.sync(...base());
  b.sync();
  assert.deepEqual(keys(a.sync(set('s1', 2))), []);
  const res = b.sync(set('s2', 3));
  assert.deepEqual(keys(res), ['sets/s1']);
  assert.deepEqual(keys(a.sync()), ['sets/s2']);
  assert.deepEqual(keys(a.sync()), []);
});

test('derselbe Eintrag: die spätere Änderung gewinnt, der Verlierer bekommt sie zurück', () => {
  const a = device('a');
  const b = device('b');
  a.sync(put('routines', 'r', 1, { name: 'alt' }));
  b.sync();
  a.sync(put('routines', 'r', 5, { name: 'spät' }));
  const res = b.sync(put('routines', 'r', 3, { name: 'früh' }));
  assert.equal(res.changes[0].data.name, 'spät');
  assert.equal(state().get('routines/r').data.name, 'spät');
  // auch wenn das Gerät den Serverstand schon kannte (nachgehende Uhr)
  assert.equal(b.sync(put('routines', 'r', 2, { name: 'noch früher' })).changes[0].data.name, 'spät');
});

test('Löschen gegen Ändern: die spätere Aktion gewinnt', () => {
  const a = device('a');
  a.sync(put('routines', 'r', 1), put('routines', 'q', 1));
  a.sync(del('routines', 'r', 5), put('routines', 'q', 5, { name: 'neu' }));
  const b = device('b');
  b.sync(put('routines', 'r', 3, { name: 'x' }), del('routines', 'q', 3));
  assert.equal(alive('routines/r'), false);
  assert.equal(alive('routines/q'), true);
});

test('Uhr in der Zukunft wird gekürzt', () => {
  const a = device('a');
  a.sync({ ...put('routines', 'r', 1), changedAt: '2099-01-01T00:00:00.000Z' });
  assert.equal(state().get('routines/r').changedAt, at(23));
});

for (const order of ['Löschung zuerst', 'Sätze zuerst']) {
  test(`Übung gelöscht, anderswo offline neue Sätze (${order}): Übung kehrt zurück`, () => {
    const a = device('a');
    const b = device('b');
    a.sync(...base(), put('routines', 'r', 1), put('routineExercises', 'l', 1, { routineId: 'r', exerciseId: 'e1' }));
    b.sync();
    const removal = () => a.sync(del('exercises', 'e1', 6), del('routineExercises', 'l', 6));
    const training = () => b.sync(entry(4, { startedAt: at(4) }), set('s1', 4));
    if (order === 'Löschung zuerst') {
      removal();
      training();
    } else {
      training();
      const res = removal();
      assert.equal(res.changes.find((c) => c.table === 'exercises').deleted, false);
    }
    assert.equal(alive('exercises/e1'), true);
    assert.equal(alive('sets/s1'), true);
    assert.equal(alive(`workoutExercises/${DAY}:e1`), true);
    assert.equal(alive('routineExercises/l'), false);
  });
}

test('Übung löschen, deren Sätze das Gerät kennt, bleibt gelöscht - der Verlauf bleibt', () => {
  const a = device('a');
  const b = device('b');
  a.sync(...base());
  b.sync(entry(2, { startedAt: at(2) }), set('s1', 2));
  a.sync();
  a.sync(del('exercises', 'e1', 6));
  assert.equal(alive('exercises/e1'), false);
  assert.equal(alive('sets/s1'), true);
  // späteres Bearbeiten eines alten Satzes belebt sie nicht wieder
  b.sync();
  b.sync(set('s1', 8, { reps: 6 }));
  assert.equal(alive('exercises/e1'), false);
});

test('eigene Sätze verhindern die Löschung nicht', () => {
  const a = device('a');
  a.sync(...base(), set('s1', 2));
  a.since = 0; // Antwort ging verloren
  a.sync(del('exercises', 'e1', 6));
  assert.equal(alive('exercises/e1'), false);
});

test('Übung am Tag entfernt, anderswo Satz erfasst: Eintrag kehrt zurück', () => {
  const a = device('a');
  const b = device('b');
  a.sync(...base(), entry(1));
  b.sync();
  b.sync(entry(3, { startedAt: at(3) }), set('s1', 3));
  a.sync(del('workoutExercises', `${DAY}:e1`, 6));
  assert.equal(alive(`workoutExercises/${DAY}:e1`), true);
});

test('späterer Stand ohne startedAt verdeckt vorhandene Sätze nicht', () => {
  const a = device('a');
  const b = device('b');
  a.sync(...base(), entry(1));
  b.sync();
  a.sync(entry(3, { startedAt: at(3) }), set('s1', 3));
  b.sync(entry(5, { note: 'Notiz' }));
  const data = state().get(`workoutExercises/${DAY}:e1`).data;
  assert.equal(data.note, 'Notiz');
  assert.equal(data.startedAt, at(3));
});

test('Verknüpfung zu gelöschter Übung oder Routine entsteht nicht', () => {
  const a = device('a');
  const b = device('b');
  a.sync(...base(), put('routines', 'r', 1));
  b.sync();
  a.sync(del('routines', 'r', 5));
  const res = b.sync(put('routineExercises', 'l', 3, { routineId: 'r', exerciseId: 'e1' }));
  assert.equal(res.changes.find((c) => c.table === 'routineExercises').deleted, true);
});

test('Personen sehen nur ihre eigenen Daten', () => {
  device('a').sync(...base());
  assert.deepEqual(device('x', () => other).sync().changes, []);
});

test('viele Änderungen kommen seitenweise', () => {
  const many = Array.from({ length: PAGE_SIZE + 5 }, (_, i) => put('routines', `r${i}`, 1));
  device('a').sync(...many);
  const b = device('b');
  const first = b.sync();
  assert.equal(first.more, true);
  assert.equal(first.changes.length, PAGE_SIZE);
  const second = b.sync();
  assert.equal(second.more, false);
  assert.equal(second.changes.length, 5);
});

test('unbekannter Stand und ungültige Anfragen werden abgelehnt, ohne zu schreiben', () => {
  const call = (body) => () => applySync(db, user, { protocol: 1, deviceId: 'a', since: 0, changes: [], ...body });
  assert.throws(call({ since: 99 }), { status: 409 });
  assert.throws(call({ serverId: 'anderer' }), { status: 409 });
  assert.throws(call({ protocol: 2 }), { status: 426 });
  for (const bad of [
    put('users', 'x', 1),
    { ...put('sets', 'x', 1), data: { id: 'y' } },
    { ...put('sets', 'x', 1), changedAt: 'gestern' },
    put('sets', 'x', 1, { note: 'x'.repeat(30_000) }),
  ]) {
    assert.throws(call({ changes: [put('routines', 'ok', 1), bad] }), { status: 400 });
  }
  assert.equal(state().size, 0);
});
