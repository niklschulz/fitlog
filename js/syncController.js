// Wann abgeglichen wird und was die Oberfläche davon sieht (ADR 0055).
import { db } from './db.js';
import { createSync } from './sync.js';
import { onJournal } from './journal.js';
import { getSettings, getSettingsChangedAt, applyRemoteSettings, onSettingsChanged } from './settings.js';
import { isPageOpen } from './swipeBack.js';
import { showActionSheet } from './actionSheet.js';

const DEBOUNCE_MS = 2000;
const INTERVAL_MS = 60_000;

const sync = createSync({
  db,
  settings: { read: () => ({ values: getSettings(), changedAt: getSettingsChangedAt() }), apply: applyRemoteSettings },
  fetch: (...args) => window.fetch(...args),
  confirmLink: (login) =>
    showActionSheet({
      message: `Dieses Gerät mit dem Konto ${login} verbinden? Die Daten auf diesem Gerät werden in dieses Konto übertragen.`,
      actionLabel: 'Verbinden',
      cancelLabel: 'Nicht jetzt',
    }),
});

let current = { status: null };
let refreshView = () => {};
let refreshPending = false;
let pointerDown = false;
let debounce = null;
let stopped = false;
const listeners = new Set();

export const getSyncInfo = () => current;

export function onSyncInfo(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Neu zeichnen nur, wenn dabei nichts verloren geht: keine Unterseite, kein
// Sheet/Menü, kein Eingabefeld, kein laufender Finger-Zug.
function busy() {
  return (
    pointerDown ||
    isPageOpen() ||
    Boolean(document.querySelector('.bottom-sheet, .action-sheet, .popup-glass')) ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
  );
}

function refreshIfIdle() {
  if (!refreshPending || busy()) return;
  refreshPending = false;
  refreshView();
}

async function syncNow() {
  if (stopped || document.visibilityState !== 'visible') return;
  const result = await sync.run();
  current = result;
  // Ohne Server und ohne je verbunden gewesen zu sein: nicht weiter fragen.
  if (result.status === 'unavailable' && !result.login) stopped = true;
  listeners.forEach((listener) => listener(current));
  if (result.changed) refreshPending = true;
  refreshIfIdle();
}

const syncSoon = () => {
  clearTimeout(debounce);
  debounce = setTimeout(syncNow, DEBOUNCE_MS);
};

export function startSync({ refresh }) {
  refreshView = refresh;
  onJournal(syncSoon);
  onSettingsChanged(syncSoon);
  window.addEventListener('online', syncNow);
  document.addEventListener('visibilitychange', syncNow);
  document.addEventListener('pointerdown', () => (pointerDown = true), true);
  for (const type of ['pointerup', 'pointercancel']) {
    document.addEventListener(type, () => (pointerDown = false), true);
  }
  setInterval(syncNow, INTERVAL_MS);
  // Zurückgestelltes Neuzeichnen nachholen, sobald die Oberfläche frei ist.
  setInterval(refreshIfIdle, 1000);
  syncNow();
}
