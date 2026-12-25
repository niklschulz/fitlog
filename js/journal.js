// Merkliste für den geplanten Abgleich (ADR 0052): Jede Änderung an einer
// Daten-Tabelle - auch jedes Löschen - wird in `changes` notiert, und zwar in
// DERSELBEN IndexedDB-Transaktion wie die Änderung selbst. Deshalb hängt das
// als Dexie-Middleware unter allen Schreibwegen (add/put/update/modify/delete/
// clear/bulk*), statt in jeder Funktion aus db.js einzeln aufgerufen zu werden.
//
// Ein Eintrag je Datensatz: {key, table, recordId, changedAt, deleted, rev}.
// Der Inhalt wird nicht kopiert, er steht in der Daten-Tabelle. `rev` ändert
// sich bei jeder Notiz, damit beim Bestätigen keine neuere verloren geht.

export const JOURNAL_TABLE = 'changes';
export const DATA_TABLES = ['exercises', 'routines', 'routineExercises', 'workouts', 'sets', 'workoutExercises'];

export function changeEntry(table, recordId, deleted, changedAt = new Date().toISOString()) {
  return { key: `${table}/${recordId}`, table, recordId, changedAt, deleted, rev: crypto.randomUUID() };
}

// Schreibzugriffe in `fn` nicht notieren (Standard-Übungen anlegen, später:
// Stände vom Server übernehmen).
export function withoutJournal(db, tables, fn) {
  return db.transaction('rw', tables, () => {
    Dexie.currentTransaction.skipJournal = true;
    return fn();
  });
}

const listeners = new Set();
export function onJournal(listener) {
  listeners.add(listener);
}

// Merkt den gesamten Bestand vor, mit dem Änderungsstand des Datensatzes (ohne
// Zeitstempel: ganz alt), damit er keine spätere Änderung überschreibt.
// `source` ist die Datenbank oder eine Upgrade-Transaktion.
export async function journalAll(source) {
  for (const name of DATA_TABLES) {
    const rows = await source.table(name).toArray();
    await source.table(JOURNAL_TABLE).bulkPut(
      rows
        // Unveränderte Standard-Übungen bringt jedes Gerät selbst mit.
        .filter((row) => !(row.isBuiltin && !row.note))
        .map((row) => changeEntry(name, row.id, false, row.updatedAt ?? row.createdAt ?? new Date(0).toISOString()))
    );
  }
}

export function installJournal(db) {
  db.use({
    stack: 'dbcore',
    name: 'journal',
    create: (core) => ({
      ...core,
      // Jede schreibende Transaktion auf Daten schließt die Merkliste mit ein.
      transaction(stores, mode, options) {
        const tracked = mode === 'readwrite' && stores.some((s) => DATA_TABLES.includes(s));
        const all = tracked ? [...new Set([...stores, JOURNAL_TABLE])] : stores;
        return core.transaction(all, mode, options);
      },
      table(name) {
        const table = core.table(name);
        if (!DATA_TABLES.includes(name)) return table;
        return { ...table, mutate: (req) => mutateAndNote(core, table, name, req) };
      },
    }),
  });
}

async function mutateAndNote(core, table, name, req) {
  // Schema-Upgrades stellen nur das Format um und sind keine Nutzer-Änderung.
  if (req.trans.mode === 'versionchange' || Dexie.currentTransaction?.skipJournal) {
    return table.mutate(req);
  }

  const { primaryKey } = table.schema;
  let keys;
  if (req.type === 'deleteRange') {
    // clear()/Bereichs-Löschen nennt keine Kennungen - vorher nachsehen.
    ({ result: keys } = await table.query({
      trans: req.trans,
      values: false,
      query: { index: primaryKey, range: req.range },
    }));
  } else {
    keys = req.keys ?? req.values.map((value) => primaryKey.extractKey(value));
  }

  const response = await table.mutate(req);
  const deleted = req.type === 'delete' || req.type === 'deleteRange';
  const entries = keys
    .filter((_, i) => !(response.failures && i in response.failures))
    .map((id) => changeEntry(name, id, deleted));
  if (entries.length > 0) {
    await core.table(JOURNAL_TABLE).mutate({ type: 'put', trans: req.trans, values: entries });
    listeners.forEach((listener) => listener());
  }
  return response;
}
