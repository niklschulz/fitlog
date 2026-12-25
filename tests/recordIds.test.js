import './setup.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeIds } from '../js/recordIds.js';
import { parseBackup } from '../js/backup.js';
import {
  db,
  getOrCreateWorkoutForDate,
  addExercisesToWorkout,
  getWorkoutExercises,
  createRoutine,
  appendExerciseToRoutine,
  applyRoutineToWorkout,
} from '../js/db.js';

const old = () => ({
  workouts: [{ id: 'zufall', date: '2026-03-01', routineId: null }],
  sets: [{ id: 's1', workoutId: 'zufall', exerciseId: 'e1', weight: 40, reps: 10 }],
  workoutExercises: [{ id: 'x', workoutId: 'zufall', exerciseId: 'e1', order: 0, startedAt: null, sourceRoutineId: null }],
});

test('normalizeIds ist idempotent und hängt Sätze um', () => {
  const once = normalizeIds(old());
  assert.equal(once.sets[0].workoutId, 'workout-2026-03-01');
  assert.equal(once.workoutExercises[0].id, 'workout-2026-03-01:e1');
  assert.deepEqual(normalizeIds(once), once);
});

test('Import eines alten Backups bekommt feste Kennungen', () => {
  const data = { exercises: [], routines: [], routineExercises: [], ...old() };
  const backup = parseBackup(JSON.stringify({ app: 'fitlog', formatVersion: 1, data }), db);
  assert.equal(backup.data.workouts[0].id, 'workout-2026-03-01');
  assert.equal(backup.data.sets[0].workoutId, 'workout-2026-03-01');
});

test('gleichzeitiges Anlegen und doppeltes Hinzufügen erzeugen keine Doppelten', async () => {
  await db.open();
  const [a, b] = await Promise.all([getOrCreateWorkoutForDate('2026-03-02'), getOrCreateWorkoutForDate('2026-03-02')]);
  assert.equal(a.id, 'workout-2026-03-02');
  assert.equal(b.id, a.id);
  assert.equal(await db.workouts.count(), 1);

  await addExercisesToWorkout(a.id, ['e1', 'e1']);
  await addExercisesToWorkout(a.id, ['e1', 'e2']);
  assert.deepEqual((await getWorkoutExercises(a.id)).map((e) => [e.exerciseId, e.order]), [['e1', 0], ['e2', 1]]);

  const routine = await createRoutine('Test');
  for (const id of ['e3', 'e3', 'e1']) await appendExerciseToRoutine(routine.id, id);
  await applyRoutineToWorkout(a.id, routine.id);
  const ids = (await getWorkoutExercises(a.id)).map((e) => e.exerciseId).sort();
  assert.deepEqual(ids, ['e1', 'e2', 'e3']);
  db.close();
});
