// FitLog-Server (ADR 0053): liefert die App aus und beantwortet api/... nur für
// freigeschaltete Personen. Die Person wird an der Kopfzeile erkannt, die
// Tailscale setzt. Das ist nur sicher, wenn der Server ausschließlich über
// `tailscale serve` erreichbar ist - sonst könnte sie jeder selbst setzen.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findActiveUser } from './users.js';
import { initSync, applySync, SyncError } from './sync.js';

const APP_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
};

const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; " +
    "object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

const MAX_BODY_BYTES = 5 * 1024 * 1024;
const FAILURE_LIMIT = 30;
const FAILURE_WINDOW_MS = 60_000;

// Kurzform des ausgecheckten Commits, direkt aus den Git-Dateien gelesen (im
// Container gibt es kein git, ADR 0058). '' = nicht feststellbar.
export function readCommit(root = APP_ROOT) {
  const read = (path) => {
    try {
      return readFileSync(join(root, '.git', path), 'utf8').trim();
    } catch {
      return '';
    }
  };
  let hash = read('HEAD');
  const ref = hash.match(/^ref: (refs\/\S+)$/)?.[1];
  if (ref) {
    const packed = read('packed-refs').split('\n').find((line) => line.endsWith(` ${ref}`));
    hash = read(ref) || (packed?.split(' ')[0] ?? '');
  }
  return /^[0-9a-f]{40}$/.test(hash) ? hash.slice(0, 7) : '';
}

// Ausgeliefert wird ausschließlich, was in der App-Shell von sw.js steht (plus
// sw.js selbst). Der Pfad aus der Anfrage wird nie an das Dateisystem gereicht.
export function loadStaticFiles(root = APP_ROOT) {
  const sw = readFileSync(join(root, 'sw.js'), 'utf8');
  const list = sw.match(/const APP_SHELL\s*=\s*\[([\s\S]*?)\]/)?.[1];
  if (!list) throw new Error('APP_SHELL in sw.js nicht gefunden.');
  const paths = [...list.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter(Boolean);
  const files = new Map();
  for (const path of [...paths, 'sw.js']) {
    files.set(`/${path}`, { body: readFileSync(join(root, path)), type: TYPES[extname(path)] });
  }
  files.set('/', files.get('/index.html'));
  // Die Nummer steckt in einer Datei der App-Shell: So cacht der Service Worker
  // sie zusammen mit dem Code, zu dem sie gehört (ADR 0058).
  const commit = readCommit(root);
  if (commit) {
    files.set('/js/build.js', { body: Buffer.from(`export const COMMIT = '${commit}';\n`), type: TYPES['.js'] });
  }
  return files;
}

// Tailscale verpackt Namen mit Sonderzeichen nach RFC 2047 (`=?utf-8?q?…?=`).
export function decodeHeader(value) {
  const match = value.match(/^=\?utf-8\?q\?(.*)\?=$/i);
  if (!match) return value;
  const bytes = match[1]
    .replace(/_/g, ' ')
    .replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  return Buffer.from(bytes, 'latin1').toString('utf8');
}

// `origin`: die eigene Adresse, nötig für alle Änderungen (Schutz vor fremden
// Webseiten). Ohne Angabe wird jede Änderung abgelehnt.
export function createApp({ db, origin, files = loadStaticFiles(), log = console.log }) {
  const failures = new Map();
  initSync(db);

  async function readJson(req) {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      // Weiterlesen, aber nichts behalten: sonst käme die Antwort nicht an.
      if (size <= MAX_BODY_BYTES) chunks.push(chunk);
    }
    if (size > MAX_BODY_BYTES) throw new SyncError(413, 'Anfrage zu groß.');
    try {
      return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      throw new SyncError(400, 'Kein gültiges JSON.');
    }
  }

  function send(res, status, body, headers = {}) {
    res.writeHead(status, { ...SECURITY_HEADERS, 'Cache-Control': 'no-store', ...headers });
    res.end(body);
  }

  const sendJson = (res, status, data) =>
    send(res, status, JSON.stringify(data), { 'Content-Type': 'application/json; charset=utf-8' });

  function tooManyFailures(key) {
    const now = Date.now();
    const entry = failures.get(key);
    if (!entry || now - entry.since > FAILURE_WINDOW_MS) {
      if (failures.size > 1000) failures.clear();
      failures.set(key, { since: now, count: 1 });
      return false;
    }
    entry.count += 1;
    return entry.count > FAILURE_LIMIT;
  }

  async function handleApi(req, res, path) {
    const header = req.headers['tailscale-user-login'];
    const user = header ? findActiveUser(db, decodeHeader(header)) : null;
    if (!user) {
      // Protokolliert wird bewusst weder Name noch Inhalt.
      log(`abgelehnt: ${req.method} ${header ? 'Person nicht freigeschaltet' : 'ohne Anmeldename'}`);
      if (tooManyFailures(header ?? '')) return sendJson(res, 429, { error: 'Zu viele Versuche.' });
      return sendJson(res, 403, { error: 'Kein Zugang.' });
    }
    if (req.method !== 'GET') {
      if (!origin || req.headers.origin !== origin) return sendJson(res, 403, { error: 'Fremde Herkunft.' });
      if (!/^application\/json\b/.test(req.headers['content-type'] ?? '')) {
        return sendJson(res, 415, { error: 'Nur JSON.' });
      }
    }
    if (path === '/api/me' && req.method === 'GET') return sendJson(res, 200, { login: user.login });
    if (path === '/api/sync' && req.method === 'POST') {
      return sendJson(res, 200, applySync(db, user.id, await readJson(req)));
    }
    return sendJson(res, 404, { error: 'Unbekannt.' });
  }

  function handle(req, res) {
    const path = req.url.split('?')[0];
    if (path.startsWith('/api/')) return handleApi(req, res, path);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, '', { Allow: 'GET, HEAD' });
    const file = files.get(path);
    if (!file) return send(res, 404, '');
    return send(res, 200, req.method === 'HEAD' ? '' : file.body, {
      'Content-Type': file.type,
      'Cache-Control': 'no-cache',
    });
  }

  const server = createServer(async (req, res) => {
    try {
      await handle(req, res);
    } catch (err) {
      if (err instanceof SyncError && !res.headersSent) return sendJson(res, err.status, err.body);
      // Nur die Art des Fehlers: Meldungen können Inhalte enthalten.
      log(`Fehler: ${err.code ?? err.name}`);
      if (!res.headersSent) sendJson(res, 500, { error: 'Serverfehler.' });
    }
  });
  server.requestTimeout = 30_000;
  return server;
}
