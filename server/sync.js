// Abgleich mehrerer Geräte (ADR 0054). Je Person und Datensatz wird der
// neueste Stand gehalten; jede angenommene Änderung bekommt die nächste
// laufende Nummer (`seq`), an der sich die Geräte orientieren.
//
// Ob zwei Änderungen voneinander wussten, ergibt sich aus der Nummer: Ein
// Stand mit `seq` > `since` eines Geräts, den ein ANDERES Gerät geschrieben
// hat, war diesem Gerät beim Ändern unbekannt.
import { randomUUID } from 'node:crypto';

export const PROTOCOL = 1;
export const TABLES = ['exercises', 'routines', 'routineExercises', 'workouts', 'sets', 'workoutExercises', 'settings'];
export const MAX_CHANGES = 2000;
export const PAGE_SIZE = 1000;
const MAX_RECORD_CHARS = 20_000;

export class SyncError extends Error {
  constructor(status, message, body = {}) {
    super(message);
    this.status = status;
    this.body = { error: message, ...body };
  }
}

export function initSync(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS records (
    userId INTEGER NOT NULL REFERENCES users (id),
    tbl TEXT NOT NULL,
    recordId TEXT NOT NULL,
    data TEXT,
    changedAt TEXT NOT NULL,
    deleted INTEGER NOT NULL,
    seq INTEGER NOT NULL,
    deviceId TEXT NOT NULL,
    PRIMARY KEY (userId, tbl, recordId)
  );
  CREATE INDEX IF NOT EXISTS records_seq ON records (userId, seq);
  CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);`);
  // Kennung dieser Datenbank: Nach einem Zurückspielen oder Neuaufsetzen
  // merken die Geräte daran, dass ihre Nummer nicht mehr gilt.
  db.prepare("INSERT OR IGNORE INTO meta VALUES ('serverId', ?)").run(randomUUID());
  db.prepare("INSERT OR IGNORE INTO meta VALUES ('seq', '0')").run();
}

const isText = (value, max = 200) => typeof value === 'string' && value.length > 0 && value.length <= max;

// Prüft die Anfrage vollständig, bevor irgendetwas geschrieben wird.
function parseRequest(body, now) {
  const bad = (message) => new SyncError(400, message);
  if (!body || typeof body !== 'object') throw bad('Ungültige Anfrage.');
  if (body.protocol !== PROTOCOL) throw new SyncError(426, 'App und Server passen nicht zusammen. App neu laden.');
  if (!isText(body.deviceId)) throw bad('Gerätekennung fehlt.');
  if (!Number.isSafeInteger(body.since) || body.since < 0) throw bad('Ungültige Nummer.');
  if (!Array.isArray(body.changes) || body.changes.length > MAX_CHANGES) throw bad('Ungültige Änderungsliste.');

  const changes = body.changes.map((c) => {
    if (!c || !TABLES.includes(c.table) || !isText(c.id) || typeof c.deleted !== 'boolean') throw bad('Ungültige Änderung.');
    const time = Date.parse(c.changedAt);
    if (Number.isNaN(time)) throw bad('Ungültiger Zeitpunkt.');
    let data = null;
    if (!c.deleted) {
      if (!c.data || typeof c.data !== 'object' || Array.isArray(c.data) || c.data.id !== c.id) throw bad('Ungültiger Inhalt.');
      data = JSON.stringify(c.data);
      if (data.length > MAX_RECORD_CHARS) throw bad('Eintrag zu groß.');
    }
    // Eine vorgehende Geräteuhr darf nicht dauerhaft gewinnen.
    const changedAt = new Date(Math.min(time, now.getTime())).toISOString();
    return { table: c.table, id: c.id, deleted: c.deleted, changedAt, data };
  });
  return { deviceId: body.deviceId, since: body.since, serverId: body.serverId, changes };
}

const toWire = (row) => ({
  table: row.tbl,
  id: row.recordId,
  changedAt: row.changedAt,
  deleted: Boolean(row.deleted),
  data: row.deleted ? null : JSON.parse(row.data),
});

// Führt die Änderungen eines Geräts ein und liefert, was es noch nicht kennt.
export function applySync(db, userId, body, now = new Date()) {
  const request = parseRequest(body, now);
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = run(db, userId, request, now);
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function run(db, userId, { deviceId, since, serverId: knownServerId, changes }, now) {
  const meta = (key) => db.prepare('SELECT value FROM meta WHERE key = ?').get(key).value;
  const serverId = meta('serverId');
  let seq = Number(meta('seq'));
  if ((knownServerId && knownServerId !== serverId) || since > seq) {
    throw new SyncError(409, 'Stand unbekannt, vollständiger Abgleich nötig.', { serverId, reset: true });
  }

  const read = db.prepare('SELECT * FROM records WHERE userId = ? AND tbl = ? AND recordId = ?');
  const write = db.prepare(
    `INSERT INTO records (userId, tbl, recordId, data, changedAt, deleted, seq, deviceId)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (userId, tbl, recordId) DO UPDATE SET
       data = excluded.data, changedAt = excluded.changedAt, deleted = excluded.deleted,
       seq = excluded.seq, deviceId = excluded.deviceId`
  );
  // Lebende Datensätze einer Tabelle, deren JSON-Feld `field` den Wert hat.
  const referring = (table, field, value) =>
    db
      .prepare(
        `SELECT * FROM records WHERE userId = ? AND tbl = ? AND deleted = 0 AND json_extract(data, '$.' || ?) = ?`
      )
      .all(userId, table, field, value);

  const get = (table, id) => read.get(userId, table, id);
  const unseen = (row) => row.seq > since && row.deviceId !== deviceId;
  const put = (table, id, data, changedAt, deleted, device = deviceId) =>
    write.run(userId, table, id, data, changedAt, deleted ? 1 : 0, ++seq, device);
  // Vom Server selbst vorgenommene Korrekturen: kein Gerät "kennt" sie schon.
  const fix = (row, data, deleted) =>
    put(row.tbl, row.recordId, data, now.toISOString(), deleted, 'server');

  const echoes = new Map(); // Schlüssel -> seq eines unverändert übernommenen Stands
  const losers = new Map(); // Schlüssel -> [table, id]: Gerät braucht den Serverstand
  const accepted = [];

  for (const change of changes) {
    const { table, id, deleted, changedAt } = change;
    const key = `${table}/${id}`;
    const current = get(table, id);
    if (current && changedAt <= current.changedAt) {
      const same = Boolean(current.deleted) === deleted && (deleted || current.data === change.data);
      if (!same) losers.set(key, [table, id]);
      continue;
    }
    // Beim Löschen bleibt der letzte Inhalt liegen, um wiederherstellen zu können.
    put(table, id, deleted ? (current?.data ?? null) : change.data, changedAt, deleted);
    echoes.set(key, seq);
    accepted.push(change);
  }

  // Regeln zwischen Datensätzen, erst nachdem alle Änderungen da sind.
  const revive = (table, id) => {
    const row = get(table, id);
    if (row?.deleted && row.data) {
      fix(row, row.data, false);
      losers.set(`${table}/${id}`, [table, id]);
    }
  };

  for (const { table, id, deleted } of accepted) {
    const row = get(table, id);
    if (table === 'sets' && !deleted) {
      // Ein Satz, dessen Gerät eine Löschung noch nicht kannte, holt zurück,
      // woran er hängt. Kannte es sie, ist der verwaiste Verweis gewollt
      // (Übung gelöscht, Verlauf bleibt).
      const { workoutId, exerciseId } = JSON.parse(row.data);
      for (const [t, parentId] of [
        ['workouts', workoutId],
        ['exercises', exerciseId],
        ['workoutExercises', `${workoutId}:${exerciseId}`],
      ]) {
        const parent = get(t, parentId);
        if (parent?.deleted && parent.seq > since && parent.deviceId !== deviceId) revive(t, parentId);
      }
    }
    if (deleted && ['exercises', 'workouts', 'workoutExercises'].includes(table)) {
      // Umgekehrte Reihenfolge: Die Löschung kommt nach den unbekannten Sätzen.
      const sets =
        table === 'exercises'
          ? referring('sets', 'exerciseId', id)
          : table === 'workouts'
            ? referring('sets', 'workoutId', id)
            : referring('sets', 'workoutId', id.slice(0, id.indexOf(':'))).filter(
                (s) => JSON.parse(s.data).exerciseId === id.slice(id.indexOf(':') + 1)
              );
      if (sets.some(unseen)) revive(table, id);
    }
  }

  for (const { table, id } of accepted) {
    const row = get(table, id);
    // Verknüpfungen zu Gelöschtem entfernen bzw. nicht entstehen lassen.
    if (row.deleted && (table === 'exercises' || table === 'routines')) {
      const field = table === 'exercises' ? 'exerciseId' : 'routineId';
      for (const link of referring('routineExercises', field, id)) fix(link, link.data, true);
    }
    if (table === 'routineExercises' && !row.deleted) {
      const { routineId, exerciseId } = JSON.parse(row.data);
      if (get('routines', routineId)?.deleted || get('exercises', exerciseId)?.deleted) {
        fix(row, row.data, true);
        losers.set(`${table}/${id}`, [table, id]);
      }
    }
  }

  // "Begonnen" folgt den Sätzen: Ein später gewonnener Stand ohne startedAt
  // darf vorhandene Sätze nicht verdecken.
  for (const { table, id } of accepted) {
    if (table !== 'sets' && table !== 'workoutExercises') continue;
    const row = get(table, id);
    if (row.deleted) continue;
    const { workoutId, exerciseId } = JSON.parse(row.data);
    const entry = get('workoutExercises', `${workoutId}:${exerciseId}`);
    if (!entry || entry.deleted) continue;
    const data = JSON.parse(entry.data);
    if (data.startedAt) continue;
    const times = referring('sets', 'workoutId', workoutId)
      .map((s) => JSON.parse(s.data))
      .filter((s) => s.exerciseId === exerciseId)
      .map((s) => s.createdAt)
      .filter(Boolean)
      .sort();
    if (times.length === 0) continue;
    fix(entry, JSON.stringify({ ...data, startedAt: times[0] }), false);
    losers.set(`workoutExercises/${entry.recordId}`, ['workoutExercises', entry.recordId]);
  }

  db.prepare("UPDATE meta SET value = ? WHERE key = 'seq'").run(String(seq));

  const page = db
    .prepare('SELECT * FROM records WHERE userId = ? AND seq > ? ORDER BY seq LIMIT ?')
    .all(userId, since, PAGE_SIZE + 1);
  const more = page.length > PAGE_SIZE;
  if (more) page.pop();

  const out = new Map();
  for (const row of page) {
    const key = `${row.tbl}/${row.recordId}`;
    if (echoes.get(key) !== row.seq) out.set(key, toWire(row));
  }
  for (const [key, [table, id]] of losers) out.set(key, toWire(get(table, id)));

  return { protocol: PROTOCOL, serverId, cursor: more ? page.at(-1).seq : seq, more, changes: [...out.values()] };
}
