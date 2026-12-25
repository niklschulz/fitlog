// Tägliche Kopie der Datenbank auf demselben Rechner (ADR 0056). Schützt vor
// Fehlern im Abgleich oder versehentlichem Löschen, nicht vor dem Verlust des
// Speichers.
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export const KEEP_DAYS = 30;
const FILE = /^fitlog-\d{4}-\d{2}-\d{2}\.sqlite$/;

// Legt höchstens eine Kopie je Tag an und behält die neuesten KEEP_DAYS.
export function backupDatabase(db, dataDir, now = new Date()) {
  const dir = join(dataDir, 'backups');
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const target = join(dir, `fitlog-${now.toISOString().slice(0, 10)}.sqlite`);
  if (!existsSync(target)) {
    // Erst unter anderem Namen: ein Abbruch hinterlässt keine halbe Kopie.
    const partial = `${target}.tmp`;
    rmSync(partial, { force: true });
    db.prepare('VACUUM INTO ?').run(partial);
    renameSync(partial, target);
  }
  const old = readdirSync(dir).filter((name) => FILE.test(name)).sort().slice(0, -KEEP_DAYS);
  for (const name of old) rmSync(join(dir, name));
}
