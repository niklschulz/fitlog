import './setup.js';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  db,
  createExercise,
  updateExercise,
  deleteExercise,
  setExerciseNote,
  seedBuiltinExercises,
  createRoutine,
  appendExerciseToRoutine,
  applyRoutineToWorkout,
  deleteRoutine,
  getOrCreateWorkoutForDate,
  addSet,
  deleteSet,
} from '../js/db.js';
import { buildBackup, parseBackup, replaceAllData } from '../js/backup.js';

await db.open();

beforeEach(async () => {
  for (const table of db.tables.filter((t) => t.name !== 'changes')) await table.clear();
  await db.changes.clear();
});

const journal = async () => new Map((await db.changes.toArray()).map((c) => [c.key, c.deleted]));

test('Anlegen, Ändern und Löschen stehen je Datensatz einmal in der Merkliste', async () => {
  const exercise = await createExercise('A');
  const key = `exercises/${exercise.id}`;
  assert.deepEqual([...(await journal())], [[key, false]]);
  const before = (await db.changes.get(key)).rev;
  await updateExercise(exercise.id, 'B');
  assert.notEqual((await db.changes.get(key)).rev, before);
  await deleteExercise(exercise.id);
  assert.deepEqual([...(await journal())], [[key, true]]);
});

test('Lösch-Kaskaden und modify() werden vollständig notiert', async () => {
  const exercise = await createExercise('A');
  const routine = await createRoutine('R');
  const link = await appendExerciseToRoutine(routine.id, exercise.id);
  const workout = await getOrCreateWorkoutForDate('2026-04-01');
  await applyRoutineToWorkout(workout.id, routine.id);
  await db.changes.clear();

  await deleteRoutine(routine.id);
  assert.deepEqual(
    await journal(),
    new Map([
      [`routineExercises/${link.id}`, true],
      [`routines/${routine.id}`, true],
      [`workoutExercises/${workout.id}:${exercise.id}`, true],
      [`workouts/${workout.id}`, false],
    ])
  );
});

test('clear() notiert jede Löschung', async () => {
  const workout = await getOrCreateWorkoutForDate('2026-04-02');
  const set = await addSet(workout.id, 'e', 50, 5);
  await db.sets.clear();
  assert.equal((await journal()).get(`sets/${set.id}`), true);
});

test('abgebrochene Transaktion hinterlässt keine Notiz', async () => {
  await assert.rejects(
    db.transaction('rw', db.sets, async () => {
      await db.sets.add({ id: 'x' });
      throw new Error('Abbruch');
    })
  );
  assert.equal(await db.sets.count(), 0);
  assert.equal(await db.changes.count(), 0);
});

test('Satz löschen wird notiert', async () => {
  const workout = await getOrCreateWorkoutForDate('2026-04-03');
  const set = await addSet(workout.id, 'e', 50, 5);
  await deleteSet(set.id);
  assert.equal((await journal()).get(`sets/${set.id}`), true);
});

test('Standard-Übungen anlegen wird nicht notiert, ihre Notiz schon', async () => {
  const defs = [{ id: 'std', name: 'Std', primaryMuscleIds: ['brust'], secondaryMuscleIds: [] }];
  await seedBuiltinExercises(defs);
  assert.equal(await db.changes.count(), 0);
  await setExerciseNote('std', 'Griff eng');
  assert.equal((await journal()).get('exercises/std'), false);
});

test('Import: Entferntes gilt als gelöscht, die Merkliste bleibt aus dem Backup', async () => {
  const workout = await getOrCreateWorkoutForDate('2026-04-04');
  const kept = await addSet(workout.id, 'e', 50, 5);
  const backup = await buildBackup(db, { profile: null, settings: {} });
  assert.equal(backup.data.changes, undefined);
  const extra = await addSet(workout.id, 'e', 60, 5);

  await replaceAllData(db, parseBackup(JSON.stringify(backup), db));
  const notes = await journal();
  assert.equal(notes.get(`sets/${extra.id}`), true);
  assert.equal(notes.get(`sets/${kept.id}`), false);
});
