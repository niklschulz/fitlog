// Geräte-lokale App-Einstellungen (Standardanzahl Sätze, Wochenziel) -
// bewusst in localStorage statt Dexie, dieselbe Begründung wie js/profile.js:
// reine Geräte-Konfiguration, keine Trainingsdaten. Ersetzt die bisherigen
// hart codierten Konstanten DEFAULT_SET_COUNT (workout-exercise-detail.js)
// und WEEKLY_GOAL (statistics.js), die genau für diesen Zweck vorbereitet
// waren.
const STORAGE_KEY = 'fitlog:settings';
// Zeitpunkt der letzten echten Änderung, für den Abgleich (ADR 0052). Eigener
// Schlüssel, damit er nicht in Einstellungen oder Backup auftaucht.
const CHANGED_AT_KEY = 'fitlog:settingsChangedAt';

const DEFAULTS = {
  defaultSetCount: 3,
  weeklyGoal: 5,
  // Statistik-Tab, Reiter "Übungen": vom Nutzer ausgewählte Übungen (IDs)
  statsExerciseIds: [],
  // Scheiben-Rechner (js/plateSheet.js, ADR 0044): zuletzt eingegebenes
  // Stangengewicht in kg (Start 20 = Olympia-Stange).
  plateBarWeight: 20,
};

export function getSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings) {
  const changed = JSON.stringify({ ...getSettings(), ...settings }) !== JSON.stringify(getSettings());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  if (changed) {
    localStorage.setItem(CHANGED_AT_KEY, new Date().toISOString());
    listeners.forEach((listener) => listener());
  }
}

const listeners = new Set();
export function onSettingsChanged(listener) {
  listeners.add(listener);
}

// Stand vom Server übernehmen: mit dessen Zeitpunkt und ohne erneutes Senden.
export function applyRemoteSettings(values, changedAt) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...getSettings(), ...values }));
  localStorage.setItem(CHANGED_AT_KEY, changedAt);
}

// '' = auf diesem Gerät noch nie geändert.
export function getSettingsChangedAt() {
  return localStorage.getItem(CHANGED_AT_KEY) ?? '';
}
