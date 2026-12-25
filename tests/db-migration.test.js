// Schema-Upgrade auf Version 6 (kombinierte Indizes): Eine Datenbank im Stand
// der Version 5 muss sich mit allen Datensätzen öffnen lassen. Eigene Datei,
// damit die alte Datenbank angelegt werden kann, bevor js/db.js sie öffnet.
import './setup.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../js/db.js';

test('Upgrade von Version 5: Daten bleiben erhalten, Indizes und feste Kennungen sind da', async () => {
  const old = new Dexie('fitlog');
  old.version(5).stores({
    exercises: 'id, name, *primaryMuscleIds, *secondaryMuscleIds, isBuiltin, createdAt, updatedAt',
    routines: 'id, name, createdAt, updatedAt',
    routineExercises: 'id, routineId, exerciseId, order',
    workouts: 'id, routineId, date, createdAt, updatedAt',
    sets: 'id, workoutId, exerciseId, createdAt, updatedAt',
    workoutExercises: 'id, workoutId, exerciseId, order, sourceRoutineId, startedAt, createdAt, updatedAt',
  });
  const set = { id: 's1', workoutId: 'w1', exerciseId: 'e1', weight: 60, reps: 8, createdAt: '2026-01-01T10:00:00.000Z' };
  const entry = { id: 'we1', workoutId: 'w1', exerciseId: 'e1', order: 0, note: 'Notiz' };
  const day = '2026-01-01';
  const stamp = (hour) => `${day}T${hour}:00:00.000Z`;
  await old.workouts.bulkAdd([
    { id: 'w1', routineId: 'r1', date: day, createdAt: stamp('09'), updatedAt: stamp('09') },
    // zweites Workout am selben Tag (möglich ohne Unique-Index)
    { id: 'w2', routineId: null, date: day, createdAt: stamp('11'), updatedAt: stamp('11') },
  ]);
  const second = { ...set, id: 's2', workoutId: 'w2', createdAt: stamp('11') };
  await old.sets.bulkAdd([set, second]);
  await old.workoutExercises.bulkAdd([
    entry,
    { id: 'we2', workoutId: 'w2', exerciseId: 'e1', order: 1, startedAt: stamp('11'), note: 'Zweite' },
  ]);
  old.close();

  await db.open();
  assert.equal(db.verno, 8);
  const id = `workout-${day}`;
  assert.deepEqual(await db.workouts.toArray(), [
    { id, routineId: 'r1', date: day, createdAt: stamp('09'), updatedAt: stamp('11') },
  ]);
  assert.deepEqual(await db.sets.toArray(), [
    { ...set, workoutId: id },
    { ...second, workoutId: id },
  ]);
  const [merged, ...rest] = await db.workoutExercises.toArray();
  assert.equal(rest.length, 0);
  assert.equal(merged.id, `${id}:e1`);
  assert.equal(merged.note, 'Notiz\nZweite');
  assert.equal(merged.startedAt, stamp('11'));
  assert.equal(merged.order, 0);
  for (const table of [db.sets, db.workoutExercises]) {
    assert.ok(table.schema.indexes.some((x) => x.name === '[workoutId+exerciseId]'));
  }
  assert.equal(await db.sets.where('[workoutId+exerciseId]').equals([id, 'e1']).count(), 2);
  // Der umgestellte Bestand steht einmal in der Merkliste.
  assert.deepEqual(
    (await db.changes.toArray()).map((c) => [c.key, c.deleted]),
    [[`sets/s1`, false], [`sets/s2`, false], [`workoutExercises/${id}:e1`, false], [`workouts/${id}`, false]]
  );
  db.close();
});
