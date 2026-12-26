// Zugangsprüfung und Auslieferung des Servers (ADR 0053), mit erfundenen Namen.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp, decodeHeader, loadStaticFiles, readCommit } from '../server/app.js';
import { openDatabase, addUser, removeUser, listUsers } from '../server/users.js';

const ORIGIN = 'https://fitlog.example';
const dir = mkdtempSync(join(tmpdir(), 'fitlog-test-'));
const db = openDatabase(dir);
const server = createApp({ db, origin: ORIGIN, log: () => {} });
let base;

before(async () => {
  addUser(db, 'Anna@Example.com');
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  server.closeAllConnections();
  db.close();
  rmSync(dir, { recursive: true, force: true });
});

const get = (path, login, init = {}) =>
  fetch(base + path, { ...init, headers: { ...(login && { 'Tailscale-User-Login': login }), ...init.headers } });

test('api/me nur für freigeschaltete Personen', async () => {
  const ok = await get('/api/me', 'anna@example.com');
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { login: 'anna@example.com' });
  assert.equal((await get('/api/me')).status, 403);
  assert.equal((await get('/api/me', 'fremd@example.com')).status, 403);
  assert.equal((await get('/api/anderes')).status, 403);
});

test('Sperren wirkt sofort, der Eintrag bleibt erhalten', async () => {
  addUser(db, 'ben@example.com');
  assert.equal((await get('/api/me', 'ben@example.com')).status, 200);
  assert.equal(removeUser(db, 'ben@example.com'), true);
  assert.equal((await get('/api/me', 'ben@example.com')).status, 403);
  assert.equal(listUsers(db).find((u) => u.login === 'ben@example.com').active, 0);
  assert.equal(removeUser(db, 'ben@example.com'), false);
});

test('Änderungen nur von der eigenen Adresse und als JSON', async () => {
  const post = (headers) => get('/api/x', 'anna@example.com', { method: 'POST', headers, body: '{}' });
  assert.equal((await post({ 'Content-Type': 'application/json' })).status, 403);
  assert.equal((await post({ Origin: 'https://boese.example', 'Content-Type': 'application/json' })).status, 403);
  assert.equal((await post({ Origin: ORIGIN, 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post({ Origin: ORIGIN, 'Content-Type': 'application/json' })).status, 404);
});

test('api/sync nimmt Änderungen an und begrenzt die Größe', async () => {
  const post = (body) =>
    get('/api/sync', 'anna@example.com', {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body,
    });
  const ok = await post(JSON.stringify({ protocol: 1, deviceId: 'a', since: 0, changes: [] }));
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).cursor, 0);
  assert.equal((await post('kein json')).status, 400);
  assert.equal((await post(' '.repeat(6 * 1024 * 1024))).status, 413);
});

test('liefert die App mit Sicherheits-Kopfzeilen, ohne CORS-Freigabe', async () => {
  for (const path of ['/', '/index.html', '/sw.js', '/js/app.js', '/manifest.json']) {
    const res = await get(path);
    assert.equal(res.status, 200, path);
    assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
    assert.equal(res.headers.get('access-control-allow-origin'), null);
  }
});

test('gibt nichts außerhalb der App-Dateien heraus', async () => {
  const paths = ['/server/data/fitlog.sqlite', '/server/app.js', '/.git/config', '/package.json', '/CLAUDE.md'];
  for (const path of [...paths, '/js/../server/app.js', '/js/%2e%2e/server/users.js', '/tests/setup.js']) {
    assert.equal((await get(path)).status, 404, path);
  }
  assert.equal((await get('/index.html', null, { method: 'POST' })).status, 405);
});

test('bremst viele abgelehnte Versuche, Freigeschaltete bleiben erreichbar', async () => {
  let status;
  for (let i = 0; i <= 30; i++) status = (await get('/api/me', 'rate@example.com')).status;
  assert.equal(status, 429);
  assert.equal((await get('/api/me', 'anna@example.com')).status, 200);
});

test('decodeHeader entschlüsselt Sonderzeichen', () => {
  assert.equal(decodeHeader('=?utf-8?q?j=C3=BCrgen@example.com?='), 'jürgen@example.com');
  assert.equal(decodeHeader('anna@example.com'), 'anna@example.com');
});

test('Commit-Nummer: loser Ref, gepackter Ref, fester Stand, sonst leer', () => {
  const root = mkdtempSync(join(tmpdir(), 'fitlog-git-'));
  const git = (path, text) => writeFileSync(join(root, '.git', path), text);
  try {
    assert.equal(readCommit(root), '');
    mkdirSync(join(root, '.git', 'refs', 'heads'), { recursive: true });
    git('HEAD', 'ref: refs/heads/main\n');
    assert.equal(readCommit(root), '');
    git('packed-refs', `# pack-refs\n${'b'.repeat(40)} refs/heads/main\n`);
    assert.equal(readCommit(root), 'bbbbbbb');
    git('refs/heads/main', `${'a'.repeat(40)}\n`);
    assert.equal(readCommit(root), 'aaaaaaa');
    git('HEAD', `${'c'.repeat(40)}\n`);
    assert.equal(readCommit(root), 'ccccccc');
    git('HEAD', "'; alert(1); '\n");
    assert.equal(readCommit(root), '');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('Server setzt den Commit in js/build.js ein', () => {
  const body = loadStaticFiles().get('/js/build.js').body.toString();
  const commit = readCommit();
  assert.match(body, new RegExp(`export const COMMIT = '${commit}';`));
});
