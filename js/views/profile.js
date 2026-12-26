import { getSyncInfo, onSyncInfo } from '../syncController.js';
import { getSettings, saveSettings } from '../settings.js';
import { showActionSheet } from '../actionSheet.js';
import { escapeHtml, BTN_SECONDARY, INPUT, CARD } from '../utils.js';
import { db, toISODate } from '../db.js';
import { formatDateDotted } from '../dates.js';
import { buildBackup, parseBackup, summarizeBackup, replaceAllData, BackupError } from '../backup.js';

let currentContainer = null;
let state = { dataStatus: null };
let stopListening = null;

export function render(container) {
  currentContainer = container;
  state = { dataStatus: null };
  stopListening?.();
  stopListening = onSyncInfo(showSyncInfo);
  paint();
}

// Nach einem Abgleich: mit unverändertem Zustand neu zeichnen. Aufgerufen nur,
// wenn keine Unterseite und kein Sheet offen ist (js/syncController.js).
export function refresh() {
  return paint();
}

export function unmount() {
  stopListening?.();
  stopListening = null;
}

// Abschnitt „Synchronisierung“: immer sichtbar, auch ohne eigenen Server.
const OFFLINE_TEXT = 'Server nicht erreichbar';
const NO_USER_TEXT = 'Kein Tailscale-User verbunden';
const REJECTED_TEXT = 'Unzulässiger Tailscale-User';
const SYNC_TEXT = {
  ok: 'Synchronisiert',
  offline: OFFLINE_TEXT,
  unavailable: OFFLINE_TEXT,
  denied: REJECTED_TEXT,
  unlinked: NO_USER_TEXT,
  otherUser: REJECTED_TEXT,
  outdated: 'Veraltete App-Version',
  error: 'Unbekannter Fehler',
};

function formatBackupTime(iso) {
  const date = new Date(iso);
  const day = date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const time = date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  return `${day} ${time} Uhr`;
}

// Ohne `status` läuft der erste Abgleich noch - dann nichts behaupten.
function renderSync({ status, login, lastSyncAt }) {
  if (!status) return '';
  const noUser = !login && (status === 'unavailable' || status === 'offline');
  // Nach „Nicht jetzt“ ist niemand verbunden - dann auch keinen Namen zeigen.
  const name = status === 'unlinked' ? null : login;
  return `
    <div class="flex flex-col gap-2">
      <p class="text-label-large text-muted">Synchronisierung</p>
      <div class="${CARD} flex flex-col gap-1">
        ${name ? `<p class="text-card-title truncate">${escapeHtml(name)}</p>` : ''}
        <p class="text-body text-muted" role="status">${escapeHtml(noUser ? NO_USER_TEXT : SYNC_TEXT[status])}</p>
        ${lastSyncAt ? `<p class="text-body text-muted">Letztes Backup: ${escapeHtml(formatBackupTime(lastSyncAt))}</p>` : ''}
      </div>
    </div>
  `;
}

function showSyncInfo(info) {
  const el = currentContainer?.querySelector('#sync-section');
  if (el) el.innerHTML = renderSync(info);
}

function paint() {
  currentContainer.innerHTML = `
    <div class="py-4 flex flex-col gap-4">
      <h1 class="text-screen-title">Profil</h1>
      <div id="sync-section">${renderSync(getSyncInfo())}</div>
      ${renderSettings(getSettings())}
      ${renderDataSection()}
      <p id="app-version" class="text-label text-muted text-center pt-2">Fitlog</p>
    </div>
  `;

  wireEvents();
  showAppVersion();
}

// App-Name + Version unten im Profil-Tab. Die Version ist der Name des
// aktuellen Service-Worker-Caches (`CACHE_NAME` in sw.js, z. B. `fitlog-v247`):
// der SW löscht beim Aktivieren alle anderen Fitlog-Caches, hier steht also immer die
// Fassung, die der SW tatsächlich ausliefert - so lässt sich prüfen, ob er die
// neueste schon geholt hat. Ohne SW/Cache-API (z. B. unsicherer Kontext) bleibt
// nur der App-Name stehen.
async function showAppVersion() {
  const el = currentContainer?.querySelector('#app-version');
  if (!el || !('caches' in window)) return;
  try {
    const names = (await caches.keys()).filter((n) => /^fitlog-v\d+$/.test(n));
    if (!names.length) return;
    names.sort((a, b) => Number(b.slice(8)) - Number(a.slice(8)));
    const live = currentContainer?.querySelector('#app-version');
    if (live) live.textContent = `Fitlog · Version ${names[0].slice(8)}`;
  } catch {
    /* nur Anzeige, Fehler ignorieren */
  }
}

// Noch ohne Design-Feinschliff - reine Funktions-Umsetzung der beiden bisher
// hart codierten Konstanten (DEFAULT_SET_COUNT in workout-exercise-detail.js,
// WEEKLY_GOAL in statistics.js), die genau für diesen Einstellungsbereich
// vorbereitet waren, s. js/settings.js. Speichert direkt bei `change`
// (Blur/Enter), kein eigener Speichern-Button nötig.
function renderSettings(settings) {
  return `
    <div class="flex flex-col gap-3">
      <div class="${CARD} flex flex-col gap-2">
        <label class="text-label-large text-muted" for="settings-default-set-count">Standardanzahl Sätze</label>
        <input
          id="settings-default-set-count"
          type="number"
          inputmode="numeric"
          min="1"
          step="1"
          value="${escapeHtml(settings.defaultSetCount)}"
          class="bg-white/[0.08] ${INPUT}"
        />
        <p class="text-body text-muted">Lege fest, wie viele Sätze Fitlog für jede Übung standardmäßig vorsehen soll. Du kannst jederzeit mehr oder weniger Sätze absolvieren.</p>
      </div>
      <div class="${CARD} flex flex-col gap-2">
        <label class="text-label-large text-muted" for="settings-weekly-goal">Wochenziel (Trainingstage pro Woche)</label>
        <input
          id="settings-weekly-goal"
          type="number"
          inputmode="numeric"
          min="1"
          step="1"
          value="${escapeHtml(settings.weeklyGoal)}"
          class="bg-white/[0.08] ${INPUT}"
        />
        <p class="text-body text-muted">Fitlog kann dir anzeigen, wie häufig du in der aktuellen Woche schon trainiert hast. Lege hier dein Wochenziel fest.</p>
      </div>
    </div>
  `;
}

// Export/Import als JSON-Backup, s. ADR 0034/js/backup.js.
function renderDataSection() {
  return `
    <div class="flex flex-col gap-2">
      <p class="text-label-large text-muted">Daten</p>
      <div class="${CARD} flex flex-col gap-3">
        <p class="text-body text-muted">Sichere alle Trainingsdaten und die Einstellungen als Datei oder spiele ein Backup wieder ein. Ein Import ersetzt alle aktuellen Daten.</p>
        <button id="export-btn" type="button" class="tap-feedback ${BTN_SECONDARY} py-3 min-h-[44px]">Daten exportieren</button>
        <button id="import-btn" type="button" class="tap-feedback ${BTN_SECONDARY} py-3 min-h-[44px]">Daten importieren</button>
        <input id="import-file-input" type="file" accept=".json,application/json" hidden />
        <p id="data-status" class="text-body text-muted" role="status" ${state.dataStatus ? '' : 'hidden'}>${escapeHtml(state.dataStatus ?? '')}</p>
      </div>
    </div>
  `;
}

function setDataStatus(message) {
  state.dataStatus = message;
  const el = currentContainer?.querySelector('#data-status');
  if (!el) return;
  el.textContent = message ?? '';
  el.hidden = !message;
}

// Web Share API (iPhone: Dateien, AirDrop, iCloud), sonst klassischer
// Download. Abbruch im Share-Dialog (AbortError) ist kein Fehler.
async function exportData() {
  try {
    const backup = await buildBackup(db, { profile: null, settings: getSettings() });
    const day = toISODate(new Date());
    const name = `fitlog-backup-${day}.json`;
    const file = new File([JSON.stringify(backup)], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        setDataStatus('Backup exportiert.');
      } catch (err) {
        if (err.name !== 'AbortError') throw err;
      }
      return;
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDataStatus('Backup exportiert.');
  } catch (err) {
    setDataStatus(`Export fehlgeschlagen: ${err.message}`);
  }
}

async function importData(file) {
  setDataStatus(null);
  try {
    const backup = parseBackup(await file.text(), db);
    const s = summarizeBackup(backup);
    const range = s.firstDate ? `, ${formatDateDotted(s.firstDate)} – ${formatDateDotted(s.lastDate)}` : '';
    const when = s.exportedAt ? ` vom ${formatDateDotted(s.exportedAt)}` : '';
    const confirmed = await showActionSheet({
      message: `Backup${when}: ${s.workoutCount} Workouts, ${s.setCount} Sätze, ${s.exerciseCount} Übungen, ${s.routineCount} Routinen${range}. Alle aktuellen Daten werden ersetzt${getSyncInfo().login ? ', auch auf deinen anderen Geräten' : ''}.`,
      actionLabel: 'Daten ersetzen',
    });
    if (!confirmed) return;
    await replaceAllData(db, backup);
    if (backup.settings) saveSettings({ ...getSettings(), ...backup.settings });
    // Alle Views halten Daten im Speicher - Neuladen ist der sicherste Weg.
    window.location.reload();
  } catch (err) {
    setDataStatus(err instanceof BackupError ? err.message : `Import fehlgeschlagen: ${err.message}`);
  }
}

function wireEvents() {
  currentContainer.querySelector('#settings-default-set-count')?.addEventListener('change', (e) => {
    const value = parseInt(e.target.value, 10);
    const settings = getSettings();
    if (!Number.isInteger(value) || value < 1) {
      e.target.value = settings.defaultSetCount;
      return;
    }
    saveSettings({ ...settings, defaultSetCount: value });
  });

  currentContainer.querySelector('#settings-weekly-goal')?.addEventListener('change', (e) => {
    const value = parseInt(e.target.value, 10);
    const settings = getSettings();
    if (!Number.isInteger(value) || value < 1) {
      e.target.value = settings.weeklyGoal;
      return;
    }
    saveSettings({ ...settings, weeklyGoal: value });
  });

  currentContainer.querySelector('#export-btn')?.addEventListener('click', exportData);
  const importInput = currentContainer.querySelector('#import-file-input');
  currentContainer.querySelector('#import-btn')?.addEventListener('click', () => importInput.click());
  importInput?.addEventListener('change', () => {
    const file = importInput.files[0];
    importInput.value = '';
    if (file) importData(file);
  });
}
