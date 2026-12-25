// Liste erlaubter Personen (ADR 0053). Sie liegt nur in der Datenbank auf dem
// Server, nie im Repo, und wird ausschließlich über fitlog-user.js geändert.
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

export const DEFAULT_DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), 'data');

export const normalizeLogin = (login) => login.trim().toLowerCase();

export function openDatabase(dataDir = process.env.FITLOG_DATA || DEFAULT_DATA_DIR) {
  mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(dataDir, 'fitlog.sqlite'));
  // WAL + Wartezeit: Server und fitlog-user greifen gleichzeitig zu.
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  // `id` bleibt beim Sperren erhalten: daran hängen später die Trainingsdaten.
  db.exec(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    login TEXT NOT NULL UNIQUE,
    active INTEGER NOT NULL DEFAULT 1,
    addedAt TEXT NOT NULL
  )`);
  return db;
}

export function addUser(db, login) {
  db.prepare(
    `INSERT INTO users (login, addedAt) VALUES (?, ?)
     ON CONFLICT (login) DO UPDATE SET active = 1`
  ).run(normalizeLogin(login), new Date().toISOString());
}

// Sperrt nur den Zugang. false = Name war nicht freigeschaltet.
export function removeUser(db, login) {
  return db.prepare('UPDATE users SET active = 0 WHERE login = ? AND active = 1').run(normalizeLogin(login)).changes > 0;
}

export function listUsers(db) {
  return db.prepare('SELECT login, active, addedAt FROM users ORDER BY login').all();
}

export function findActiveUser(db, login) {
  return db.prepare('SELECT id, login FROM users WHERE login = ? AND active = 1').get(normalizeLogin(login)) ?? null;
}
