// Abgleich mit dem eigenen Server (ADR 0055): Merkliste senden, Neues holen,
// übernehmen. Ohne DOM und ohne db.js, damit er sich in Node gegen den echten
// Server testen lässt - alles Äußere wird hereingereicht (s. syncController.js).
//
// Ergebnis von run(): { status, login?, lastSyncAt?, changed }
//   ok | offline | unavailable (kein Server, z. B. GitHub Pages) | denied |
//   otherUser | unlinked (Verbinden abgelehnt) | outdated (App zu alt) | error
import { DATA_TABLES, JOURNAL_TABLE, withoutJournal, journalAll } from './journal.js';

export const SYNC_TABLE = 'syncState';
const PROTOCOL = 1;
const BATCH_COUNT = 500;
const BATCH_CHARS = 2_000_000;

// `confirmLink(login)`: Rückfrage, bevor ein Gerät erstmals einer Person
// zugeordnet wird. Nach einem Nein erst beim nächsten App-Start erneut.
export function createSync({ db, settings, fetch, url = '', confirmLink = async () => true }) {
  let running = null;
  let declined = false;

  async function loadState() {
    const stored = await db.table(SYNC_TABLE).get('state');
    if (stored) return stored;
    const fresh = { key: 'state', deviceId: crypto.randomUUID(), since: 0, serverId: null, login: null, lastSyncAt: null, settingsSyncedAt: '' };
    await db.table(SYNC_TABLE).put(fresh);
    return fresh;
  }

  async function request(path, options, timeout) {
    return fetch(url + path, { ...options, cache: 'no-store', signal: AbortSignal.timeout(timeout) });
  }

  // Nur eine Antwort mit Anmeldenamen beweist, dass hier der eigene Server ist.
  async function whoAmI() {
    let response;
    try {
      response = await request('api/me', {}, 5000);
    } catch {
      return { status: 'offline' };
    }
    if (response.status === 403) return { status: 'denied' };
    if (response.status >= 500) return { status: 'error' };
    const body = response.ok ? await response.json().catch(() => null) : null;
    return typeof body?.login === 'string' ? { status: 'ok', login: body.login } : { status: 'unavailable' };
  }

  async function collect(state) {
    const sent = [];
    const changes = [];
    let chars = 0;
    const pending = await db.table(JOURNAL_TABLE).toArray();
    for (const entry of pending) {
      if (changes.length >= BATCH_COUNT || chars >= BATCH_CHARS) break;
      const record = entry.deleted ? undefined : await db.table(entry.table).get(entry.recordId);
      const change = { table: entry.table, id: entry.recordId, changedAt: entry.changedAt, deleted: !record };
      if (record) change.data = record;
      chars += JSON.stringify(change).length;
      changes.push(change);
      sent.push(entry);
    }
    const rest = pending.length - sent.length;

    const { values, changedAt } = settings.read();
    let settingsSent = null;
    if (changedAt && changedAt !== state.settingsSyncedAt) {
      settingsSent = changedAt;
      changes.push({ table: 'settings', id: 'settings', changedAt, deleted: false, data: { ...values, id: 'settings' } });
    }
    return { changes, sent, settingsSent, rest };
  }

  // Bestätigtes von der Merkliste nehmen und Fremdes übernehmen - in einer
  // Transaktion, damit nie ein halber Stand bleibt.
  async function apply(body, batch, state) {
    let changed = false;
    let remoteSettings = null;
    const next = { ...state, serverId: body.serverId, since: body.cursor, login: state.login };
    await withoutJournal(db, [...DATA_TABLES, JOURNAL_TABLE, SYNC_TABLE], async () => {
      const journal = db.table(JOURNAL_TABLE);
      for (const entry of batch.sent) {
        // `rev` anders: inzwischen erneut geändert, bleibt vorgemerkt.
        if ((await journal.get(entry.key))?.rev === entry.rev) await journal.delete(entry.key);
      }
      for (const change of body.changes) {
        if (change.table === 'settings') {
          remoteSettings = change;
          continue;
        }
        if (!DATA_TABLES.includes(change.table)) continue;
        // Lokal noch nicht gesendet: erst senden, der Server entscheidet dann.
        if (await journal.get(`${change.table}/${change.id}`)) continue;
        const table = db.table(change.table);
        if (change.deleted) await table.delete(change.id);
        else await table.put(change.data);
        changed = true;
      }
      if (batch.settingsSent) next.settingsSyncedAt = batch.settingsSent;
      await db.table(SYNC_TABLE).put(next);
    });

    if (remoteSettings && !remoteSettings.deleted) {
      const local = settings.read().changedAt;
      // Während der Anfrage lokal neuer geändert: das geht beim nächsten Mal raus.
      if (local === (batch.settingsSent ?? local) || local <= remoteSettings.changedAt) {
        const { id: _id, ...values } = remoteSettings.data;
        settings.apply(values, remoteSettings.changedAt);
        next.settingsSyncedAt = remoteSettings.changedAt;
        await db.table(SYNC_TABLE).put(next);
        changed = true;
      }
    }
    return { state: next, changed };
  }

  async function exchange() {
    const me = await whoAmI();
    let state = await loadState();
    const result = (status, extra = {}) => ({ status, login: state.login, lastSyncAt: state.lastSyncAt, changed: false, ...extra });
    if (me.status !== 'ok') return result(me.status);
    // Ein Gerät gehört zu einer Person: nie Daten in ein fremdes Konto mischen.
    if (state.login && state.login !== me.login) return result('otherUser', { login: me.login });
    if (!state.login) {
      if (declined || !(await confirmLink(me.login))) {
        declined = true;
        return result('unlinked', { login: me.login });
      }
    }
    state = { ...state, login: me.login };
    // Sofort festhalten: Auch wenn der erste Durchlauf abbricht, bleibt es dabei.
    await db.table(SYNC_TABLE).put(state);

    let changed = false;
    let resets = 0;
    for (let round = 0; round < 200; round++) {
      const batch = await collect(state);
      let response;
      try {
        response = await request(
          'api/sync',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              protocol: PROTOCOL,
              deviceId: state.deviceId,
              since: state.since,
              serverId: state.serverId ?? undefined,
              changes: batch.changes,
            }),
          },
          30_000
        );
      } catch {
        return result('offline', { changed });
      }
      if (response.status === 409 && resets++ === 0) {
        // Der Server kennt unseren Stand nicht mehr: alles neu senden und holen.
        state = { ...state, since: 0, serverId: null, settingsSyncedAt: '' };
        await db.transaction('rw', [...DATA_TABLES, JOURNAL_TABLE, SYNC_TABLE], async () => {
          await journalAll(db);
          await db.table(SYNC_TABLE).put(state);
        });
        continue;
      }
      if (response.status === 426) return result('outdated', { changed });
      if (!response.ok) return result('error', { changed });

      const body = await response.json();
      const applied = await apply(body, batch, state);
      state = applied.state;
      changed ||= applied.changed;
      if (!body.more && batch.rest === 0) {
        state = { ...state, lastSyncAt: new Date().toISOString() };
        await db.table(SYNC_TABLE).put(state);
        return result('ok', { changed });
      }
    }
    return result('error', { changed });
  }

  return {
    // Gleichzeitige Auslöser teilen sich einen Durchlauf.
    run() {
      running ??= exchange()
        .catch((err) => {
          console.warn('Fitlog: Abgleich fehlgeschlagen', err);
          return { status: 'error', changed: false };
        })
        .finally(() => {
          running = null;
        });
      return running;
    },
    state: loadState,
  };
}
