// Aufruf: node server/fitlog-user.js add|list|remove [anmeldename] | restored
// `restored` nach dem Zurückspielen einer Kopie (ADR 0056), danach Server neu starten.
import { openDatabase, addUser, removeUser, listUsers, normalizeLogin } from './users.js';
import { initSync } from './sync.js';

const [command, login] = process.argv.slice(2);
const USAGE = 'Aufruf: fitlog-user add <anmeldename> | list | remove <anmeldename> | restored';

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!['add', 'list', 'remove', 'restored'].includes(command)) fail(USAGE);
if (['add', 'remove'].includes(command) && !login?.trim()) fail(USAGE);

const db = openDatabase();
if (command === 'restored') {
  // Neue Serverkennung beim nächsten Start: Alle Geräte gleichen vollständig ab.
  initSync(db);
  db.prepare("DELETE FROM meta WHERE key = 'serverId'").run();
  console.log('Vorgemerkt. Jetzt den Server neu starten.');
} else if (command === 'add') {
  addUser(db, login);
  console.log(`Freigeschaltet: ${normalizeLogin(login)}`);
} else if (command === 'remove') {
  if (!removeUser(db, login)) fail(`Nicht freigeschaltet: ${normalizeLogin(login)}`);
  console.log(`Gesperrt: ${normalizeLogin(login)} (Daten bleiben erhalten)`);
} else {
  const users = listUsers(db);
  if (users.length === 0) console.log('Noch niemand freigeschaltet.');
  for (const u of users) console.log(`${u.active ? 'aktiv   ' : 'gesperrt'}  ${u.login}  (seit ${u.addedAt.slice(0, 10)})`);
}
db.close();
