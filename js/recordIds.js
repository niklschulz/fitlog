// Feste Kennungen für Tages-Workouts und deren Übungs-Einträge (ADR 0051).
// Zwei Geräte, die unabhängig voneinander am selben Tag trainieren, erzeugen
// damit dieselbe Kennung statt zweier Zufalls-UUIDs - Voraussetzung für den
// geplanten Abgleich. Reine Funktionen ohne Dexie, damit Schema-Upgrade
// (db.js) und Backup-Import (backup.js) dieselbe Umstellung nutzen.

export function workoutIdFor(date) {
  return `workout-${date}`;
}

export function workoutExerciseIdFor(workoutId, exerciseId) {
  return `${workoutId}:${exerciseId}`;
}

// ISO-Zeitstempel lassen sich als Text vergleichen; fehlende Werte zählen nicht.
const earliest = (a, b) => (!a ? b : !b ? a : a < b ? a : b);
const latest = (a, b) => (!a ? b : !b ? a : a > b ? a : b);

// Zwei Workouts desselben Tages: die zuletzt geänderte gewählte Routine gilt.
function mergeWorkouts(a, b) {
  const [older, newer] = (a.updatedAt ?? '') <= (b.updatedAt ?? '') ? [a, b] : [b, a];
  return {
    ...older,
    ...newer,
    routineId: newer.routineId ?? older.routineId ?? null,
    createdAt: earliest(a.createdAt, b.createdAt),
  };
}

// Zweimal dieselbe Übung am selben Tag: nichts verwerfen, was Trainingsdaten
// schützt (begonnen, Notiz, manuell hinzugefügt).
function mergeEntries(a, b) {
  const merged = {
    ...a,
    order: Math.min(a.order, b.order),
    sourceRoutineId: a.sourceRoutineId && b.sourceRoutineId ? a.sourceRoutineId : null,
    startedAt: earliest(a.startedAt, b.startedAt) ?? null,
    createdAt: earliest(a.createdAt, b.createdAt),
    updatedAt: latest(a.updatedAt, b.updatedAt),
  };
  const notes = [...new Set([a.note, b.note].filter(Boolean))];
  if (notes.length > 0) merged.note = notes.join('\n');
  return merged;
}

// Fügt `row` unter `row.id` in die Map ein bzw. verschmilzt mit dem Vorhandenen.
function collect(map, row, merge) {
  const existing = map.get(row.id);
  map.set(row.id, existing ? merge(existing, row) : row);
}

// Stellt die drei betroffenen Tabellen auf feste Kennungen um. Idempotent.
// Workouts ohne `date` (Stand vor Schema 2) behalten ihre Kennung.
export function normalizeIds({ workouts, sets, workoutExercises }) {
  const newWorkoutIds = new Map();
  const workoutsById = new Map();
  for (const workout of workouts) {
    const id = typeof workout.date === 'string' ? workoutIdFor(workout.date) : workout.id;
    newWorkoutIds.set(workout.id, id);
    collect(workoutsById, { ...workout, id }, mergeWorkouts);
  }

  const remap = (workoutId) => newWorkoutIds.get(workoutId) ?? workoutId;

  const entriesById = new Map();
  for (const entry of workoutExercises) {
    const workoutId = remap(entry.workoutId);
    const id = workoutExerciseIdFor(workoutId, entry.exerciseId);
    collect(entriesById, { ...entry, id, workoutId }, mergeEntries);
  }

  return {
    workouts: [...workoutsById.values()],
    sets: sets.map((set) => ({ ...set, workoutId: remap(set.workoutId) })),
    workoutExercises: [...entriesById.values()],
  };
}
