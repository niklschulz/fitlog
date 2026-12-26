import { getSyncInfo, onSyncInfo } from '../syncController.js';
import { getSettings, saveSettings } from '../settings.js';
import { showActionSheet } from '../actionSheet.js';
import { COMMIT } from '../build.js';
import { escapeHtml, CARD, LIST_ROW } from '../utils.js';
import { formatNumber } from '../numbers.js';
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

// Gemeinsame Hülle der Outline-Icons (Strichstärke wie in der Bottom-Nav).
function renderIcon(paths) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5" aria-hidden="true">${paths}</svg>`;
}

function renderIconCircle(paths, color) {
  return `<span class="w-10 h-10 rounded-full bg-white/[0.08] ${color} flex items-center justify-center flex-shrink-0">${renderIcon(paths)}</span>`;
}

const CLOUD = '<path d="M7 18a4.5 4.5 0 0 1-.6-8.96 6 6 0 0 1 11.6 1.5A3.75 3.75 0 0 1 17.25 18z"/>';
const CLOUD_OK = `${CLOUD}<path d="M9 12.5l2 2 3.5-3.5"/>`;
const CLOUD_OFF = `${CLOUD}<path d="M4 4l16 16"/>`;
const CLOUD_ERROR = `${CLOUD}<path d="M12 9.5v3M12 15.5h.01"/>`;
const EXPORT_ICON = '<path d="M12 15V4M8 8l4-4 4 4M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>';
const IMPORT_ICON = '<path d="M12 4v11M8 11l4 4 4-4M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>';

// Hantel wie im App-Icon (icons/icon-512.png), nachgezeichnet.
const LOGO_ICON = `<svg viewBox="80 80 352 352" fill="currentColor" class="w-4 h-4 text-accent flex-shrink-0" aria-hidden="true"><g transform="translate(256 256) rotate(-45)"><rect x="-181" y="-74" width="48" height="148" rx="18"/><rect x="-121" y="-106" width="52" height="212" rx="20"/><rect x="-72" y="-20" width="144" height="40"/><rect x="69" y="-106" width="52" height="212" rx="20"/><rect x="133" y="-74" width="48" height="148" rx="18"/></g></svg>`;

// Ohne `status` läuft der erste Abgleich noch - dann nichts behaupten.
function renderSync({ status, login, lastSyncAt }) {
  if (!status) return '';
  const noUser = !login && (status === 'unavailable' || status === 'offline');
  // Nach „Nicht jetzt“ ist niemand verbunden - dann auch keinen Namen zeigen.
  const name = status === 'unlinked' ? null : login;
  // Grün: abgeglichen. Grau: niemand verbunden (kein Fehler). Rot: Fehler.
  let icon = renderIconCircle(CLOUD_ERROR, 'text-red-400');
  if (status === 'ok') icon = renderIconCircle(CLOUD_OK, 'text-accent');
  else if (noUser || status === 'unlinked') icon = renderIconCircle(CLOUD_OFF, 'text-muted');
  return `
    <div class="flex flex-col gap-2">
      <p class="text-label-large text-muted">Synchronisierung</p>
      <div class="${CARD} flex flex-col gap-3">
        <div class="flex items-center gap-3">
          ${icon}
          <div class="min-w-0 flex flex-col gap-1">
            ${name ? `<p class="text-card-title truncate">${escapeHtml(name)}</p>` : ''}
            <p class="text-body text-muted" role="status">${escapeHtml(noUser ? NO_USER_TEXT : SYNC_TEXT[status])}</p>
          </div>
        </div>
        ${
          lastSyncAt
            ? `<div class="flex flex-wrap justify-between gap-x-3 gap-y-1 pl-[52px] text-body text-muted"><span>Letztes Backup</span><span>${escapeHtml(formatBackupTime(lastSyncAt))}</span></div>`
            : ''
        }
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
      ${renderAppSection()}
    </div>
  `;

  wireEvents();
  showAppVersion();
}

// App-Name + Version unten im Profil-Tab. Die Version ist der Name des
// aktuellen Service-Worker-Caches (`CACHE_NAME` in sw.js, z. B. `fitlog-v247`):
// der SW löscht beim Aktivieren alle anderen Fitlog-Caches, hier steht also immer die
// Fassung, die der SW tatsächlich ausliefert - so lässt sich prüfen, ob er die
// neueste schon geholt hat. Dahinter der Commit, nur vom eigenen Server (ADR 0058).
function renderAppSection() {
  return `
    <div class="flex flex-col gap-2">
      <p class="text-label-large text-muted">App</p>
      <div class="${CARD} flex items-center justify-between gap-3">
        <p class="flex items-center gap-2 text-card-title">${LOGO_ICON}Fitlog</p>
        <p id="app-version" class="text-body text-muted">${escapeHtml(COMMIT)}</p>
      </div>
    </div>
  `;
}

// Ohne SW/Cache-API (z. B. unsicherer Kontext) bleibt die Version weg.
async function showAppVersion() {
  if (!('caches' in window)) return;
  try {
    const names = (await caches.keys()).filter((n) => /^fitlog-v\d+$/.test(n));
    if (!names.length) return;
    names.sort((a, b) => Number(b.slice(8)) - Number(a.slice(8)));
    const live = currentContainer?.querySelector('#app-version');
    if (live) live.textContent = [`Version ${names[0].slice(8)}`, COMMIT].filter(Boolean).join(' · ');
  } catch {
    /* nur Anzeige, Fehler ignorieren */
  }
}

// Zahlen-Einstellung mit −/+ und direkter Eingabe. Gespeichert wird sofort,
// ohne eigenen Speichern-Button (js/settings.js).
function renderNumberSetting({ id, key, label, value, hint }) {
  const button = (delta, sign, name) =>
    `<button type="button" data-setting-step="${id}" data-delta="${delta}" aria-label="${label}: ${name}" class="stepper-btn tap-feedback w-8 h-8 rounded-lg bg-base text-ink text-lg font-semibold flex items-center justify-center flex-shrink-0">${sign}</button>`;
  return `
    <div class="${CARD} flex flex-col gap-2">
      <div class="flex items-center justify-between gap-3 min-h-[44px]">
        <label class="text-label-large" for="${id}">${label}</label>
        <div class="flex items-center gap-2 flex-shrink-0">
          ${button(-1, '−', 'weniger')}
          <input id="${id}" data-setting="${key}" type="number" inputmode="numeric" min="1" step="1" value="${escapeHtml(value)}" class="w-12 text-center bg-surface rounded-btn py-2 text-ink" />
          ${button(1, '+', 'mehr')}
        </div>
      </div>
      <p class="text-body text-muted">${hint}</p>
    </div>
  `;
}

function renderSettings(settings) {
  return `
    <div class="flex flex-col gap-2">
      <p class="text-label-large text-muted">Einstellungen</p>
      <div class="flex flex-col gap-3">
        ${renderNumberSetting({
          id: 'settings-default-set-count',
          key: 'defaultSetCount',
          label: 'Standardanzahl Sätze',
          value: settings.defaultSetCount,
          hint: 'Lege fest, wie viele leere Sätze Fitlog für Übungen anzeigen soll.',
        })}
        ${renderNumberSetting({
          id: 'settings-weekly-goal',
          key: 'weeklyGoal',
          label: 'Workouts pro Woche',
          value: settings.weeklyGoal,
          hint: 'Lege dein Ziel für die Anzahl der Workouts pro Woche fest.',
        })}
      </div>
    </div>
  `;
}

// Export/Import als JSON-Backup, s. ADR 0034/js/backup.js.
function renderDataSection() {
  const row = (id, icon, label) => `
    <button id="${id}" type="button" class="tap-feedback ${LIST_ROW} w-full flex items-center gap-3 text-left">
      ${renderIconCircle(icon, 'text-muted')}
      <span class="text-card-title">${label}</span>
    </button>`;
  return `
    <div class="flex flex-col gap-2">
      <p class="text-label-large text-muted">Daten</p>
      ${row('export-btn', EXPORT_ICON, 'Daten exportieren')}
      ${row('import-btn', IMPORT_ICON, 'Daten importieren')}
      <input id="import-file-input" type="file" accept=".json,application/json" hidden />
      <p id="data-status" class="text-body text-muted" role="status" ${state.dataStatus ? '' : 'hidden'}>${escapeHtml(state.dataStatus ?? '')}</p>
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
      message: `Backup${when}: ${formatNumber(s.workoutCount)} Workouts, ${formatNumber(s.setCount)} Sätze, ${formatNumber(s.exerciseCount)} Übungen, ${formatNumber(s.routineCount)} Routinen${range}.`,
      detail: `Alle aktuellen Daten werden ersetzt${getSyncInfo().login ? ', auch auf deinen anderen Geräten' : ''}.`,
      actionLabel: 'Daten ersetzen',
      icon: 'import',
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

// Ungültige Eingaben (leer, kleiner 1) springen auf den gespeicherten Wert zurück.
function saveNumberSetting(input) {
  const key = input.dataset.setting;
  const value = parseInt(input.value, 10);
  const settings = getSettings();
  if (!Number.isInteger(value) || value < 1) {
    input.value = settings[key];
    return;
  }
  saveSettings({ ...settings, [key]: value });
}

function wireEvents() {
  currentContainer.querySelectorAll('input[data-setting]').forEach((input) => {
    input.addEventListener('change', () => saveNumberSetting(input));
  });
  currentContainer.querySelectorAll('[data-setting-step]').forEach((button) => {
    button.addEventListener('click', () => {
      const input = currentContainer.querySelector(`#${button.dataset.settingStep}`);
      const current = parseInt(input.value, 10) || 0;
      input.value = Math.max(1, current + Number(button.dataset.delta));
      saveNumberSetting(input);
    });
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
