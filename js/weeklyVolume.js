// Wochenvolumen-Logik der Volumen-Diagramme: Wochenreihe, gleitender
// Durchschnitt (4 Kalenderwochen, ADR 0023/0026) und Achsen-Beschriftung.
// EINE Quelle für den Übersicht-Reiter (js/views/statistics.js, alle Übungen)
// und den Chip "Volumen" der Übungs-Statistik (js/exerciseStatsPanel.js, eine
// Übung, ADR 0046). Reine Funktionen ohne DOM- und Dexie-Zugriff; getestet in
// tests/weeklyVolume.test.js.
import { formatDate, addDays, mondayOf } from './dates.js';
import { pickLabelIndices, layoutAxisLabels, leftWithEdgeMargin } from './lineChart.js';

// ISO-8601-Kalenderwoche eines Montags: der Donnerstag derselben Woche
// bestimmt, in welches Wochennummer-Jahr sie fällt (Woche 1 ist die Woche
// mit dem ersten Donnerstag des Jahres). `mondayDateStr` ist hier immer ein
// Montag (kommt aus mondayOf()/addDays()-Arithmetik), deshalb reicht "+3 Tage" ohne eigene
// Wochentagsermittlung.
export function isoWeekNumber(mondayDateStr) {
  const [y, m, d] = mondayDateStr.split('-').map(Number);
  const thursday = new Date(Date.UTC(y, m - 1, d + 3));
  const firstThursday = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 4));
  const firstThursdayDow = (firstThursday.getUTCDay() + 6) % 7; // 0=Mo..6=So
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstThursdayDow + 3);
  return 1 + Math.round((thursday - firstThursday) / (7 * 86400000));
}

// "4800" -> "4,8k" (deutsches Dezimalkomma), sonst unverändert.
export function formatVolumeTick(value) {
  if (value >= 1000) return `${(Math.round(value / 100) / 10).toString().replace('.', ',')}k`;
  return `${Math.round(value)}`;
}

const VOLUME_MA_WINDOW = 4; // Moving-Average-Fenster, Kalenderwochen - für ALLE Reiter gleich (ADR 0026)
// Sichtbare Wochen je Reiter; `null` = gesamte Historie (Max).
const VOLUME_RANGE_WEEKS = { '3m': 13, '1j': 52, max: null };

// Montag der letzten VOLLSTÄNDIGEN Woche (ihr Sonntag ist bereits vorbei) -
// die laufende Woche selbst wird nie einbezogen (Nutzer-Vorgabe).
function lastCompleteWeekMonday(today) {
  return addDays(mondayOf(today), -7);
}

// Ordnet eine Woche (per Montag) ihrem Monat zu: der Monat, in dem ihr
// Donnerstag liegt (dieselbe ISO-8601-Regel wie bei isoWeekNumber() oben) -
// damit eine über einen Monatswechsel laufende Woche eindeutig genau einem
// Monat zugeordnet ist. Nur noch für die Achsen-/Vergleichs-Beschriftung in
// 1J/Max (seit ADR 0026 keine Monats-Aggregation mehr).
function monthOfWeek(weekStartMonday) {
  const [y, m, d] = weekStartMonday.split('-').map(Number);
  const thursday = new Date(y, m - 1, d + 3);
  return `${thursday.getFullYear()}-${String(thursday.getMonth() + 1).padStart(2, '0')}`;
}

// Dichte Wochen-Reihe von der ersten je trainierten Woche bis zur letzten
// vollständigen Woche - JEDE Kalenderwoche dazwischen bekommt einen Slot
// (`volume: null` bei einer "leeren Woche", auch wenn sie in `rawVolumes`
// komplett fehlt). Nötig, damit sowohl der gleitende Durchschnitt (der
// leere Wochen überspringen, aber ihre Kalenderposition im Fenster kennen
// muss) als auch die X-Achse (leere Wochen bekommen einen Slot, aber
// keinen Punkt, s. Spezifikation) korrekt funktionieren. `rawVolumes` kommt
// aufsteigend sortiert aus getWeeklyTrainingVolumes().
function buildWeeklySeries(rawVolumes, today) {
  if (rawVolumes.length === 0) return [];
  const volumeByWeekStart = Object.fromEntries(rawVolumes.map((w) => [w.weekStart, w.volume]));
  const lastMonday = lastCompleteWeekMonday(today);
  const firstMonday = rawVolumes[0].weekStart;
  if (firstMonday > lastMonday) return []; // erste je erfasste Woche ist die laufende Woche - noch keine vollständige Woche vorhanden

  const series = [];
  for (let w = firstMonday; w <= lastMonday; w = addDays(w, 7)) {
    series.push({ weekStart: w, volume: volumeByWeekStart[w] ?? null });
  }
  return series;
}

// Gleitender Durchschnitt über eine dichte Wochen-Reihe - exakt gegen das Rechenbeispiel der
// Spezifikation verifiziert. Regeln: Bei einer TRAINIERTEN Woche ist der
// Wert der Durchschnitt der vorhandenen (nicht-leeren) Werte innerhalb der
// letzten `windowSize` Kalenderwochen (leere Wochen im Fenster werden
// übersprungen, nicht als 0 gezählt); bei einer LEEREN Woche bleibt der
// Wert unverändert (Linie läuft flach weiter statt auf 0 zu fallen). Wird
// über die GESAMTE Historie berechnet (nicht nur den sichtbaren
// Ausschnitt), damit die Linie am linken Rand des sichtbaren Bereichs
// bereits eingeschwungen beginnt statt bei 0 neu anzulaufen (Regel 4 der
// Spezifikation) - der Aufrufer schneidet den sichtbaren Ausschnitt danach
// per slice() zu.
function computeMovingAverage(periods, windowSize) {
  let lastValue = null;
  return periods.map((p, i) => {
    if (p.volume == null) return lastValue;
    const windowStart = Math.max(0, i - windowSize + 1);
    const trainedInWindow = periods.slice(windowStart, i + 1).filter((q) => q.volume != null);
    lastValue = trainedInWindow.reduce((sum, q) => sum + q.volume, 0) / trainedInWindow.length;
    return lastValue;
  });
}

// Reine Berechnung, getrennt vom Rendering. `tabKey`: '3m' | '1j' | 'max'. Der
// Reiter bestimmt NUR den sichtbaren Ausschnitt (ADR 0026) - `maLast` ist
// dadurch in allen Reitern identisch und zugleich der Endpunkt der Linie;
// nur `changePct` (erster vs. letzter sichtbarer Punkt) hängt vom Reiter ab.
export function computeVolumeChartStats(rawWeeklyVolumes, tabKey, today) {
  const weeklySeries = buildWeeklySeries(rawWeeklyVolumes, today);
  if (weeklySeries.length === 0) return { periods: [], ma: [], maLast: null, changePct: null, tabKey };

  const weeklyMA = computeMovingAverage(weeklySeries, VOLUME_MA_WINDOW);
  const visibleWeeks = VOLUME_RANGE_WEEKS[tabKey] ?? weeklySeries.length;
  const start = Math.max(0, weeklySeries.length - visibleWeeks);
  const periods = weeklySeries.slice(start);
  const ma = weeklyMA.slice(start);
  const maLast = ma[ma.length - 1];
  const maStart = ma[0];

  // "Nur ein Datenpunkt" (s. Sonderfälle in der Spezifikation) - global
  // über die GESAMTE Wochen-Historie ausgewertet, nicht nur den sichtbaren
  // Ausschnitt: Mit nur einer je trainierten Woche ist die MA-Linie
  // zwangsläufig überall identisch (nichts zum Vergleichen), eine
  // prozentuale Veränderung wäre also immer exakt 0 % und damit
  // nichtssagend statt informativ, selbst wenn zufällig ≥2 Slots im
  // sichtbaren Fenster liegen. Ebenso keine Anzeige bei nur einer
  // sichtbaren Woche (Vergleich mit sich selbst).
  const trainedCount = weeklySeries.filter((p) => p.volume != null).length;
  const changePct = trainedCount > 1 && periods.length > 1 && maStart ? Math.round(((maLast - maStart) / maStart) * 100) : null;

  return { periods, ma, maLast, changePct, tabKey };
}

// "KW 37" statt Datum - auf Nutzer-Wunsch dasselbe Format wie im
// Balkendiagramm oben ("Workouts pro Woche"), das isoWeekNumber() bereits
// für genau diesen Zweck nutzt (dort zweizeilig "KW"/"37", hier wegen der
// absolut positionierten, nur teilweise sichtbaren Labels einzeilig).
function formatWeekAxisLabel(weekStart) {
  return `KW ${isoWeekNumber(weekStart)}`;
}

// `tabKey` unterscheidet 1J von Max (unterschiedliches Label-Format, auf
// Nutzer-Wunsch): 1J zeigt
// Monat+Jahr zweistellig ("Sep 26"), da hier immer nur ein einziges Jahr
// oder ein Jahreswechsel sichtbar ist - Max dagegen oft mehrere Jahre
// gleichzeitig, dort wären wiederholte Monatskürzel ohne Jahr mehrdeutig
// (s. ADR 0023, "bekannte Einschränkung"), deshalb dort nur die Jahreszahl
// ("2026") statt des Monats.
function formatMonthAxisLabel(yearMonth, tabKey) {
  const y = Number(yearMonth.split('-')[0]);
  if (tabKey === 'max') return `${y}`;
  const monthShort = formatDate(yearMonth, 'monthShort');
  return `${monthShort} ${String(y).slice(-2)}`;
}

// X-Achsen-Beschriftung einer Woche je Reiter: 3M als Kalenderwoche, 1J/Max
// über den Monat der Woche (s. monthOfWeek()) - die Datenpunkte selbst sind
// seit ADR 0026 in allen Reitern Wochen, nur die Beschriftung wird gröber.
export function volumeAxisLabel(weekStart, tabKey) {
  return tabKey === '3m' ? formatWeekAxisLabel(weekStart) : formatMonthAxisLabel(monthOfWeek(weekStart), tabKey);
}

// Bezugspunkt der Prozent-Veränderung ("seit KW 27" / "seit Okt 25") - macht
// sichtbar, dass nur diese Zahl vom Reiter abhängt, die KPI-Zahl daneben
// nicht (ADR 0026). Auch in Max mit Monat statt nur Jahreszahl, da hier ein
// einzelner Zeitpunkt gemeint ist, keine Achsen-Einteilung.
export function formatChangeSinceLabel(weekStart, tabKey) {
  return `seit ${tabKey === '3m' ? formatWeekAxisLabel(weekStart) : formatMonthAxisLabel(monthOfWeek(weekStart), '1j')}`;
}

// X-Positionen und Beschriftungen des Volumen-Diagramms: Wochen gleichmäßig
// nach Index verteilt (eine einzelne Woche mittig), Beschriftungen auf der
// Rand-Marge-Skala, unabhängig von den Datenpunkten.
export function buildWeekAxis(weekStarts, tabKey) {
  const count = weekStarts.length;
  const xPct = (i) => (count > 1 ? (i / (count - 1)) * 100 : 50);
  const labels = layoutAxisLabels(
    pickLabelIndices(count).map((i) => ({ pos: i, text: volumeAxisLabel(weekStarts[i], tabKey) })),
    (i) => (count > 1 ? leftWithEdgeMargin(xPct(i)) : 50)
  );
  return { xPcts: weekStarts.map((_, i) => xPct(i)), labels };
}
