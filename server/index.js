// Start: node server/index.js
// Umgebung: PORT, HOST, FITLOG_DATA (Datenordner), FITLOG_ORIGIN (eigene Adresse).
import { createApp } from './app.js';
import { openDatabase, DEFAULT_DATA_DIR } from './users.js';
import { backupDatabase } from './dbBackup.js';

// Standard nur lokal erreichbar. HOST ausschließlich im Container ändern, dessen
// Port nach außen an die lokale Schleife gebunden ist (ADR 0053).
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 8080);
const dataDir = process.env.FITLOG_DATA || DEFAULT_DATA_DIR;
const db = openDatabase(dataDir);
const server = createApp({ db, origin: process.env.FITLOG_ORIGIN });

// Stündlich prüfen; angelegt wird nur, wenn die Kopie des Tages fehlt.
function backup() {
  try {
    backupDatabase(db, dataDir);
  } catch (err) {
    console.error(`Sicherungskopie fehlgeschlagen: ${err.code ?? err.name}`);
  }
}
backup();
setInterval(backup, 3_600_000).unref();

server.listen(port, host, () => console.log(`FitLog-Server läuft auf ${host}:${port}`));

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close();
    server.closeAllConnections();
    db.close();
    process.exit(0);
  });
}
