// Schema-Upgrade auf Version 6 (kombinierte Indizes): Eine Datenbank im Stand
// der Version 5 muss sich mit allen Datensätzen öffnen lassen. Eigene Datei,
// damit die alte Datenbank angelegt werden kann, bevor js/db.js sie öffnet.
import './setup.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../js/db.js';

test('Upgrade von Version 5: Daten bleiben erhalten, kombinierte Indizes sind da', async () => {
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
  await old.sets.add(set);
  await old.workoutExercises.add(entry);
  old.close();

  await db.open();
  assert.equal(db.verno, 6);
  assert.deepEqual(await db.sets.toArray(), [set]);
  assert.deepEqual(await db.workoutExercises.toArray(), [entry]);
  for (const table of [db.sets, db.workoutExercises]) {
    assert.ok(table.schema.indexes.some((i) => i.name === '[workoutId+exerciseId]'));
    assert.equal(await table.where('[workoutId+exerciseId]').equals(['w1', 'e1']).count(), 1);
  }
  db.close();
});
