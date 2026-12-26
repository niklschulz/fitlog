// Statistik-Tab (Bottom-Nav) - ersetzt seit ADR 0018 den bisherigen
// Übungen-Tab. Folgt render()/paint()/wireEvents() wie die übrigen Views
// (s. CLAUDE.md). Kein unmount() nötig: paint() liest zwar asynchron aus
// IndexedDB, überschreibt bei einem schnellen Tab-Wechsel aber denselben
// `viewContainer` wie jede andere View auch (s. app.js showView()) - dasselbe
// Risiko besteht z. B. auch in profile.js und wird dort ebenfalls nicht
// per Epoch-Sperre abgesichert, da das Zeitfenster bei rein lokalen
// IndexedDB-Lesezugriffen praktisch nicht auftritt.
import { db, getTrainedDates, getWeeklyTrainingVolumes, getMuscleStatsData, MUSCLES, MUSCLE_GROUPS, muscleGroupIdOf, todayISODate } from '../db.js';
import { getStatsRange, computeMuscleStats } from '../muscleStats.js';
import { formatDate } from '../dates.js';
import { escapeHtml, renderRangeControl, renderSegmentedControl, positionSegmentedIndicator, measureSegmentedIndicatorRect, CARD, LIST_ROW, TEXTLINK_ACTION } from '../utils.js';
import { buildYAxis, renderLineChart } from '../lineChart.js';
import { isoWeekNumber, formatVolumeTick, computeVolumeChartStats, formatChangeSinceLabel, buildWeekAxis } from '../weeklyVolume.js';
import { formatNumber } from '../numbers.js';
import { computeCounters, computeWeekBuckets, computeMonthBuckets, selectableYears, countTicks } from '../workoutCounts.js';
import { filterExercises } from '../exerciseFilter.js';
import {
  renderExerciseSheetShell,
  renderExerciseSheetContentFrame,
  repaintExerciseSheetContentInPlace as repaintSheetContent,
  repaintExerciseSheetBodyInPlace as repaintSheetBody,
  createMuscleFilterCloser,
  wireExerciseSheetControls,
} from '../exerciseSheetParts.js';
import { getSettings, saveSettings } from '../settings.js';
import * as exerciseDetail from './statistics-exercise-detail.js';
import { openPage, removePageLayer } from '../swipeBack.js';
import { openExerciseCreateSheet, unmountExerciseCreateSheet } from '../exerciseCreateSheet.js';
import { lockBodyScroll, unlockBodyScroll, raiseNavAboveSheet, resetNavZIndex, wireSheetDrag, createSheetCloser, cancelClosers, POPUP_CLOSE_ANIMATION_MS } from '../sheet.js';

// Zeitraum-Reiter der Karte "Workouts": 3M = Balken je Woche, 1J = Balken je
// Monat eines Kalenderjahres.
const WORKOUT_RANGE_TABS = [
  { key: '3m', label: '3M' },
  { key: '1j', label: '1J' },
];

let currentContainer = null;
// activeTab: 'overview' | 'exercises'; workoutRange: '3m' | '1j';
// workoutYear: gewähltes Jahr der 1J-Ansicht (null = laufendes); volumeRange: '3m' | '1j' | 'max';
// muscleGroupSheetId: geöffnetes Muskelgruppen-Sheet (null = keins)
// exerciseSheet*: Übungs-Sheet des Übungen-Reiters (Auswahl, welche Übungen
// in der Liste erscheinen)
const initialState = () => ({
  activeTab: 'overview',
  workoutRange: '3m',
  workoutYear: null,
  volumeRange: '3m',
  muscleGroupSheetId: null,
  muscleGroupSheetClosing: false,
  exerciseSheetOpen: false,
  exerciseSheetClosing: false,
  exerciseSheetSearch: '',
  exerciseSheetMuscleFilterId: null,
  exerciseSheetMuscleFilterOpen: false,
  exerciseSheetMuscleFilterClosing: false,
});
let state = initialState();

export function render(container) {
  currentContainer = container;
  state = initialState();
  removePageLayer();
  return paint();
}

// Analog zu profile.js's unmount() - ein offenes Muskelgruppen-Sheet hält
// einen unbeantworteten lockBodyScroll()/raiseNavAboveSheet()-Aufruf, der
// beim Tab-Wechsel (Bottom-Nav liegt über dem Sheet) ausgeglichen werden
// muss, s. js/sheet.js.
// Nach einem Abgleich: mit unverändertem Zustand neu zeichnen. Aufgerufen nur,
// wenn keine Unterseite und kein Sheet offen ist (js/syncController.js).
export function refresh() {
  return paint();
}

export function unmount() {
  exerciseDetail.unmount();
  removePageLayer();
  unmountExerciseCreateSheet();
  cancelClosers(muscleGroupSheetCloser, exerciseSheetCloser, exerciseSheetMuscleFilterCloser);
  if (state.muscleGroupSheetId || state.exerciseSheetOpen) {
    unlockBodyScroll();
    resetNavZIndex();
  }
}

// Drei unabhängige Segmented Controls auf derselben Seite (der Seiten-Reiter
// oben + die Zeitraum-Reiter der Karten "Workouts" und "Volumen") - jede braucht ihre eigene Positions-/Animations-
// Verfolgung, da measureSegmentedIndicatorRect()/positionSegmentedIndicator()
// (utils.js) jeweils nur die ERSTE `.segmented-control` innerhalb des
// übergebenen Containers finden - deshalb hier zwei eigene, per `#id`
// eingegrenzte Wrapper (`#page-tabs`/`#workout-range-control`/
// `#volume-range-control`) statt eines
// gemeinsamen `currentContainer`-Aufrufs. `pageFromRect`/`volumeFromRect`
// (je per measureSegmentedIndicatorRect() VOR dem jeweiligen Wechsel
// gemessen, s. wireEvents()) lassen nur den tatsächlich betroffenen
// Indikator gleitend animieren; der jeweils andere wird unverändert direkt
// repositioniert (kein Sprung, da er sich ja nicht bewegt hat).
async function paint({ pageFromRect = null, workoutFromRect = null, volumeFromRect = null } = {}) {
  const overviewHtml = state.activeTab === 'overview' ? await renderOverviewTab() : '';
  const exercisesHtml = state.activeTab === 'exercises' ? await renderExercisesTab() : '';

  currentContainer.innerHTML = `
    <div class="py-4 flex flex-col gap-4">
      <h1 class="text-screen-title">Statistik</h1>
      <div id="page-tabs">
        ${renderSegmentedControl(
          [
            { key: 'overview', label: 'Übersicht' },
            { key: 'exercises', label: 'Übungen' },
          ],
          state.activeTab
        )}
      </div>
      ${overviewHtml}
      ${exercisesHtml}
    </div>
  `;
  positionSegmentedIndicator(currentContainer.querySelector('#page-tabs'), { fromRect: pageFromRect });
  positionSegmentedIndicator(currentContainer.querySelector('#workout-range-control'), { fromRect: workoutFromRect });
  positionSegmentedIndicator(currentContainer.querySelector('#volume-range-control'), { fromRect: volumeFromRect });
  wireEvents();
}

// --- Übersicht-Reiter: "Workouts" (Zählung in js/workoutCounts.js) ---

function renderCounterColumn(value, label, { goal, paddingClass = '' } = {}) {
  return `
    <div class="flex-1 flex flex-col gap-1 ${paddingClass}">
      <span class="text-kpi text-ink">${value}${goal ? `<span class="text-muted">/${goal}</span>` : ''}</span>
      <span class="text-label uppercase text-muted">${label}</span>
    </div>
  `;
}

// Balkendiagramm ohne SVG/Chart-Library (kein Build-Schritt, s. CLAUDE.md) -
// y-Achse per CSS-Grid-artiger Flex-Spalte mit gepunkteten Trennlinien,
// Balken als absolut positionierte Flex-Kinder mit prozentualer Höhe
// (0 % ohne Training, bewusst kein Mindest-Balken). Laufende Woche bzw.
// laufender Monat in `bg-accent` hervorgehoben,
// übrige Balken in einer abgedunkelten Variante derselben Farbe statt eines
// unabhängigen zweiten Tons (s. Nutzer-Diskussion zum Feature) - als
// deckendes Token `bg-accent-muted` (#637456) statt `bg-accent/40`: optisch
// nahezu gleich, aber die gepunkteten Gitterlinien scheinen nicht mehr durch
// die Balken hindurch (Nutzer-Wunsch). Die y-Achsen-
// Spalte ist `w-8` (nicht das für einstellige Zahlen eigentlich ausreichende
// `w-6`) - MUSS mit der Spaltenbreite in renderVolumeChart() übereinstimmen,
// sonst beginnt der Plot-Bereich (Balken hier, Linie dort) bei
// unterschiedlichem X-Offset und die y-Achsen der beiden untereinander
// stehenden Diagramme wirken gegeneinander verschoben (Nutzer-Bugreport).
// Linksbündige Zahlen (Standard-Textausrichtung, keine Klasse nötig) - MUSS
// mit der Ausrichtung in renderVolumeChart() übereinstimmen (dort ebenfalls
// linksbündig, `left-0` statt `right-0`), sonst säßen die Ziffern trotz
// gleich breiter und gleich positionierter Spalte an entgegengesetzten
// Enden und wirkten weiterhin nicht bündig (Nutzer-Bugreport).
// `bars`: { count, isCurrent, label, title }. `axisTitle`: Einheit der
// X-Achse, einmal links statt unter jedem der zwölf schmalen Balken. `minMax`: Untergrenze
// der Y-Achse (Wochenansicht: Wochenziel). Jeder Balken mit
// Wert > 0 trägt seine Zahl am oberen Ende (per Achse schlecht ablesbar, und am
// Telefon gibt es keinen Tooltip); ist er dafür zu niedrig, steht sie darüber.
// Ab dieser Balkenhöhe (in % der 160 px hohen Fläche) passt die Zahl hinein.
const VALUE_INSIDE_MIN_PCT = 12;

function renderBarChart(bars, { minMax = 1, axisTitle = '' } = {}) {
  const ticks = countTicks(Math.max(minMax, ...bars.map((b) => b.count)));

  return `
    <div class="flex flex-col gap-2">
      <div class="flex gap-2">
        <div class="w-8 shrink-0 relative h-40">
          ${ticks.map((v, i) => `<span class="absolute left-0 text-label text-muted" style="top:${(i / (ticks.length - 1)) * 100}%; transform: translateY(-50%);">${v}</span>`).join('')}
        </div>
        <div class="flex-1 relative h-40">
          <div class="absolute inset-0 flex flex-col justify-between pointer-events-none">
            ${ticks.map(() => `<div class="border-t border-dotted border-white/15"></div>`).join('')}
          </div>
          <div class="absolute inset-0 flex items-end gap-1.5">
            ${bars
              .map((b) => {
                const heightPct = (b.count / ticks[0]) * 100;
                const inside = heightPct >= VALUE_INSIDE_MIN_PCT;
                const valuePosition = inside ? `top-0.5 ${b.isCurrent ? 'text-base' : 'text-ink'}` : 'bottom-full text-muted';
                const value = b.count > 0 ? `<span class="absolute inset-x-0 text-center text-label ${valuePosition}">${b.count}</span>` : '';
                return `<div class="relative flex-1 rounded-t-sm ${b.isCurrent ? 'bg-accent' : 'bg-accent-muted'}" style="height:${heightPct}%" title="${b.title}">${value}</div>`;
              })
              .join('')}
          </div>
        </div>
      </div>
      <div class="flex gap-2">
        <div class="w-8 shrink-0 text-label text-muted">${axisTitle}</div>
        <div class="flex-1 min-w-0 flex gap-1.5">
          ${bars
            .map((b) => `<div class="flex-1 min-w-0 flex justify-center text-label text-muted">${b.label}</div>`)
            .join('')}
        </div>
      </div>
    </div>
  `;
}

const YEAR_ARROW = 'tap-feedback w-9 h-11 flex items-center justify-center text-muted disabled:opacity-30';

// Zeile zwischen Kennzahlen und Diagramm: links in 1J der Jahreswechsel, rechts
// der Schalter 3M/1J. Beide Varianten sind gleich hoch, damit das Diagramm beim
// Umschalten nicht springt.
function renderWorkoutControls(range, year, years) {
  const yearSwitch =
    range === '1j'
      ? `<div class="flex items-center -ml-2">
           <button type="button" data-year-step="-1" class="${YEAR_ARROW}" aria-label="Vorheriges Jahr" ${year <= years.min ? 'disabled' : ''}>${CHEVRON_LEFT_ICON}</button>
           <span class="text-body text-ink">${year}</span>
           <button type="button" data-year-step="1" class="${YEAR_ARROW}" aria-label="Nächstes Jahr" ${year >= years.max ? 'disabled' : ''}>${CHEVRON_ICON}</button>
         </div>`
      : '';

  return `
    <div class="flex items-center gap-3 h-11">
      ${yearSwitch}
      <div class="ml-auto">${renderRangeControl('workout-range-control', range, WORKOUT_RANGE_TABS, 'w-24')}</div>
    </div>
  `;
}

function renderWorkoutSection(trainedDates, today) {
  const counters = computeCounters(trainedDates, today);
  const { weeklyGoal } = getSettings();
  const range = state.workoutRange;
  const years = selectableYears(trainedDates, today);
  const year = Math.min(Math.max(state.workoutYear ?? years.max, years.min), years.max);

  let chartHtml;
  if (range === '3m') {
    const bars = computeWeekBuckets(trainedDates, today).map((b) => ({
      ...b,
      label: isoWeekNumber(b.weekStart),
      title: b.count,
    }));
    chartHtml = renderBarChart(bars, { minMax: weeklyGoal, axisTitle: 'KW' });
  } else {
    const bars = computeMonthBuckets(trainedDates, year, today).map((b) => ({
      ...b,
      label: formatDate(b.yearMonth, 'monthNarrow'),
      title: `${formatDate(b.yearMonth, 'monthYearLong')}: ${b.count}`,
    }));
    chartHtml = renderBarChart(bars);
  }

  return `
    <div class="flex flex-col gap-2">
      <p class="text-label-large text-muted">Workouts</p>
      <div class="${CARD} flex flex-col gap-4">
        <div class="flex divide-x divide-divider">
          ${renderCounterColumn(counters.thisWeekCount, 'Diese Woche', { goal: weeklyGoal, paddingClass: 'pr-4' })}
          ${renderCounterColumn(counters.thisMonthCount, 'Dieser Monat', { paddingClass: 'px-4' })}
          ${renderCounterColumn(counters.lastMonthCount, 'Vorheriger Monat', { paddingClass: 'pl-4' })}
        </div>
        <div class="border-t border-divider"></div>
        ${renderWorkoutControls(range, year, years)}
        ${chartHtml}
      </div>
    </div>
  `;
}

// --- Übersicht-Reiter: "Volumen" (Zeitraum-Reiter 3M/1J/Max) ---
//
// Ersetzt seit der Hundertzweiundzwanzigsten Iteration das ursprüngliche
// "Volumen pro Trainingstag"-Diagramm (Hunderteinundzwanzigste Iteration)
// vollständig - nach einer vom Nutzer verfassten, deutlich ausführlicheren
// Markdown-Spezifikation umgesetzt (s. Session). Volumen eines Satzes =
// Gewicht × Wiederholungen; Wochenvolumen = Summe über alle Sätze/Übungen
// einer Kalenderwoche (Montag-Sonntag, ISO 8601). Die laufende
// (unvollständige) Woche fließt NIRGENDS ein.
//
// Seit ADR 0026 gibt es genau EINE Datenreihe für alle drei Reiter: der
// gleitende Durchschnitt (4 Kalenderwochen) über die Wochenwerte, einmal
// über die gesamte Historie berechnet - die Reiter schneiden davon nur
// unterschiedlich lange Ausschnitte ab (13 / 52 Wochen / alles), statt wie
// vorher in 1J/Max auf eine eigene Monats-Aggregation mit 3-Monats-
// Durchschnitt umzuschalten. Dadurch endet die Linie in jedem Reiter am
// selben Punkt (letzte vollständige Woche) mit demselben Wert, und die
// KPI-Zahl IST dieser Endpunkt (Nutzer-Bugreport: unterschiedliche
// Endpunkte je Reiter). Läuft bei einer leeren Woche flach weiter statt
// auf 0 zu fallen, s. computeMovingAverage().
//
// `Falls Sätze als Aufwärmsatz markiert werden können, zählen diese nicht
// mit`: Die App kennt aktuell keine Aufwärmsatz-Markierung (kein `isWarmup`-
// Feld an `sets`) - dieser Punkt der Spezifikation ist damit aktuell nicht
// anwendbar, alle Sätze zählen. Sobald ein solches Feld existiert, muss
// getWeeklyTrainingVolumes() (js/db.js) entsprechend gefiltert werden.

// Liniendiagramm des Gleitenden Durchschnitts: Markup und Achsen-Mechanik
// (gezoomte Y-Achse, Grundlinie, non-scaling-stroke) kommen aus
// js/lineChart.js (ADR 0043), hier nur die volumenspezifischen Teile. Zeigt
// NUR den gleitenden Durchschnitt - Rohwert-Punkte wurden auf Nutzer-Wunsch
// entfernt (ADR 0026), der Werte-Bereich der Y-Achse berücksichtigt nur die
// MA-Werte.
function renderVolumeChart(stats) {
  const { periods, ma, tabKey } = stats;

  // MA-Linie durchgängig über ALLE Perioden (auch leere) - nur Segmente mit
  // bekanntem Wert werden gezeichnet (ganz am linken Rand, bevor die erste
  // trainierte Periode je stattfand, gibt es noch keinen MA-Wert).
  const { xPcts, labels } = buildWeekAxis(periods.map((p) => p.weekStart), tabKey);
  const points = ma.map((value, i) => (value == null ? null : { xPct: xPcts[i], value })).filter(Boolean);

  // Ab 1000 kg zeigt formatVolumeTick() die "k"-Kurzform - ohne Untergrenze
  // könnte der Schritt dabei z. B. 500 ergeben ("4,5k" statt einer ganzen
  // Zahl); `minStep: 1000` erzwingt dort ganze Tausender-Schritte.
  const yAxis = buildYAxis(
    points.map((p) => p.value),
    { minStepFor: (domainMax) => (domainMax >= 1000 ? 1000 : 1) }
  );

  return renderLineChart({ points, yAxis, tickLabel: formatVolumeTick, labels });
}

// Zeitraum-Reiter (3M/1J/Max): renderRangeControl() in utils.js (geteilt mit der
// Statistik der Übungs-Seite) - Wrapper-`id` s. paint()/wireEvents() für die
// Begründung, warum ein eigener Wrapper nötig ist.
function renderVolumeSection(volumeRange, stats) {
  const hasData = stats.periods.length > 0;
  // Eigene Zeile unter der KPI-Zahl statt daneben (flex-wrap) - sonst
  // sprang die Zeile je nach Textlänge ("+31 % seit Okt 25" vs. "-2 % seit
  // Okt 23") beim Reiter-Wechsel zwischen neben und unter die Zahl.
  const changeHtml =
    stats.changePct == null
      ? ''
      : `<span class="inline-flex items-baseline gap-1 whitespace-nowrap">
           <span class="text-body ${stats.changePct >= 0 ? 'text-accent' : 'text-red-400'}">${stats.changePct >= 0 ? '+' : ''}${formatNumber(stats.changePct)} %</span>
           <span class="text-label text-muted">${formatChangeSinceLabel(stats.periods[0].weekStart, stats.tabKey)}</span>
         </span>`;

  // Kompakt statt volle Kartenbreite (Nutzer-Wunsch): derselbe
  // renderSegmentedControl() wie überall sonst, aber in einen schmalen,
  // rechtsbündigen Wrapper gesteckt statt in einen vollbreiten - die
  // Segmente selbst bleiben `flex-1` (füllen weiterhin GENAU diesen
  // schmalen Wrapper, nicht mehr die ganze Karte). Keine Änderung an
  // utils.js nötig.
  const tabsHtml = renderRangeControl('volume-range-control', volumeRange);

  if (!hasData) {
    return `
      <div class="flex flex-col gap-2">
        <p class="text-label-large text-muted">Volumen</p>
        <div class="${CARD} flex flex-col gap-4">
          <div class="flex justify-end">${tabsHtml}</div>
          <p class="text-body text-muted text-center py-6">Noch keine vollständige Trainingswoche erfasst.</p>
        </div>
      </div>
    `;
  }

  return `
    <div class="flex flex-col gap-2">
      <p class="text-label-large text-muted">Volumen</p>
      <div class="${CARD} flex flex-col gap-4">
        <div class="flex items-start justify-between gap-3">
          <div class="flex flex-col gap-1 min-w-0">
            <span class="text-kpi text-ink whitespace-nowrap">${formatNumber(Math.round(stats.maLast))} <span class="text-muted text-body font-normal">kg</span></span>
            ${changeHtml}
            <span class="text-label uppercase text-muted whitespace-nowrap">Ø Wochenvolumen</span>
          </div>
          ${tabsHtml}
        </div>
        <div class="border-t border-divider"></div>
        ${renderVolumeChart(stats)}
      </div>
    </div>
  `;
}

// --- Übersicht-Reiter: "Frequenz pro Muskelgruppe" ---
//
// Tabelle unter dem Volumen-Chart, s. ADR 0027 - Ø Sätze und Ø Trainingstage
// pro Woche je Muskelgruppe (MUSCLE_GROUPS, alphabetisch). Übungen sind
// einzelnen Muskeln zugeordnet; für die Tabelle wird jede Zuordnung auf die
// Gruppe des Muskels abgebildet, bevor computeMuscleStats() (js/muscleStats.js,
// reine Funktionen, getestet) rechnet - ein Satz zählt pro Gruppe höchstens
// einmal, auch wenn er mehrere Muskeln derselben Gruppe trifft (z. B. Bizeps
// und Unterarme -> "Arme" einmal). Ein Tipp auf eine Gruppe öffnet ein
// Bottom-Sheet mit derselben Tabelle für die einzelnen Muskeln dieser Gruppe
// (ADR 0028) - beide Tabellen kommen aus renderFrequencyTable().

const muscleStatNumberFormat = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function formatRangeLabel(weeks) {
  return weeks === 1 ? 'Durchschnitt der vergangenen Woche' : `Durchschnitt der vergangenen ${weeks} Wochen`;
}

function toMuscleGroupMap(exerciseMuscles) {
  return new Map([...exerciseMuscles].map(([exerciseId, muscleIds]) => [exerciseId, muscleIds.map(muscleGroupIdOf).filter(Boolean)]));
}

const byGermanName = (a, b) => a.name.localeCompare(b.name, 'de');

// Kleines "i" im Kreis vor der Zeitraum-Erklärung (erstes Info-Icon der
// App, gleiche Strich-Optik wie CHEVRON_ICON).
const INFO_ICON = `<svg viewBox="0 0 24 24" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.75" r="1.25" fill="currentColor"/></svg>`;

const CHEVRON_LEFT_ICON = `<svg viewBox="0 0 24 24" class="w-4 h-4" aria-hidden="true"><path d="m15 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const CHEVRON_ICON = `<svg viewBox="0 0 24 24" class="w-4 h-4" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Feste Spaltenbreiten für Kopfzeile und Datenzeilen gemeinsam, damit die
// Zahlen-Spalten exakt untereinander stehen. Freq-Spalte bewusst breiter als
// ihr Inhalt - da beide Zahlen rechtsbündig sind, bestimmt ihre Breite den
// sichtbaren Abstand zwischen den beiden Wertespalten (Nutzer-Wunsch). Auf
// 375px Viewport-Breite ausgereizt: Dort bleiben für die erste Spalte noch
// ~107px, gerade genug für den Kopf "MUSKELGRUPPE" (~103px) - die Wertespalten
// nicht weiter verbreitern, sonst stößt er an "SÄTZE/WO". Die Variante ohne
// Chevron-Spalte gilt für die nicht antippbaren Muskel-Zeilen im Sheet.
const FREQUENCY_TABLE_COLS_WITH_CHEVRON = 'grid grid-cols-[minmax(0,1fr)_4.25rem_4.5rem_1rem] items-center gap-2';
const FREQUENCY_TABLE_COLS = 'grid grid-cols-[minmax(0,1fr)_4.25rem_4.5rem] items-center gap-2';

// Genau zwei Zeilenformate, die sich NUR im Hintergrund unterscheiden
// (Nutzer-Vorgabe) - keine Dämpfung untrainierter Einträge, die Schriftfarbe
// ist in jeder Zeile dieselbe. `interactive`: Zeile als Button mit Chevron
// (Muskelgruppen, öffnen das Sheet), sonst reine Anzeige (Muskeln im Sheet).
// `stripeClass`: Hintergrund jeder zweiten Zeile - abhängig davon, auf
// welcher Karte die Tabelle sitzt (s. renderMuscleGroupSheet()).
function renderFrequencyRow(item, stat, index, interactive, stripeClass) {
  const sets = muscleStatNumberFormat.format(stat.avgSetsPerWeek);
  const freq = `${muscleStatNumberFormat.format(stat.freqPerWeek)}x`;
  const cells = `
      <span class="text-body text-ink">${item.name}</span>
      <span class="text-body text-muted text-right tabular-nums">${sets}</span>
      <span class="text-body text-muted text-right tabular-nums">${freq}</span>`;
  const rowClass = `w-full text-left px-3 py-3 rounded-btn ${index % 2 === 0 ? stripeClass : ''}`;
  if (!interactive) return `<div class="${FREQUENCY_TABLE_COLS} ${rowClass}">${cells}</div>`;
  return `
    <button type="button" data-muscle-group-id="${item.id}"
      class="${FREQUENCY_TABLE_COLS_WITH_CHEVRON} ${rowClass}"
      aria-label="${item.name}: ${sets} Sätze pro Woche, ${freq} pro Woche trainiert. Details öffnen">
      ${cells}
      <span class="text-muted justify-self-end">${CHEVRON_ICON}</span>
    </button>
  `;
}

// Kopfzeile, Zeilen und Zeitraum-Fußzeile - ohne umgebende Karte, damit das
// Sheet (selbst schon `bg-surface`) dieselbe Tabelle direkt einbetten kann.
function renderFrequencyTable({ firstColumnLabel, items, statById, range, interactive, stripeClass = 'bg-raised' }) {
  return `
    <div class="${interactive ? FREQUENCY_TABLE_COLS_WITH_CHEVRON : FREQUENCY_TABLE_COLS} px-3 text-label uppercase text-muted">
      <span>${firstColumnLabel}</span>
      <span class="text-right whitespace-nowrap">Sätze/Wo</span>
      <span class="text-right whitespace-nowrap">Freq/Wo</span>
      ${interactive ? '<span></span>' : ''}
    </div>
    <div class="flex flex-col">
      ${items.map((item, i) => renderFrequencyRow(item, statById[item.id], i, interactive, stripeClass)).join('')}
    </div>
    <p class="flex items-center gap-1.5 px-3 mt-2 text-label text-muted">${INFO_ICON}${formatRangeLabel(range.weeks)}</p>
  `;
}

function renderMuscleStatsSection(data, range) {
  const heading = `<p class="text-label-large text-muted">Frequenz pro Muskelgruppe</p>`;

  if (!range) {
    return `
      <div class="flex flex-col gap-2">
        ${heading}
        <div class="${CARD}">
          <p class="text-body text-muted text-center py-6">Statistik ab der ersten abgeschlossenen Woche verfügbar.</p>
        </div>
      </div>
    `;
  }

  const groups = [...MUSCLE_GROUPS].sort(byGermanName);
  const statById = Object.fromEntries(
    computeMuscleStats(data.sets, toMuscleGroupMap(data.exerciseMuscles), groups, range).map((s) => [s.muscleId, s])
  );

  return `
    <div class="flex flex-col gap-2">
      ${heading}
      <div class="${CARD} flex flex-col gap-3">
        ${renderFrequencyTable({ firstColumnLabel: 'Muskelgruppe', items: groups, statById, range, interactive: true })}
      </div>
    </div>
  `;
}

// --- Muskelgruppen-Sheet (ADR 0028) ---
//
// Top-Level-Bottom-Sheet wie "Profil verknüpfen" (profile.js) - Teil des
// normalen paint()-Strings, Öffnen/Schließen über State + paint(). Abweichend
// vom Standard-Sheet-Kopf (Schließen links) sitzt der Glass-Schließen-Button
// hier auf Nutzer-Wunsch rechts oben; links ein leerer Platzhalter, damit der
// Titel zentriert bleibt. Inhalt: "Frequenz pro Muskel" für alle Muskeln der
// Gruppe (alphabetisch, gleicher Zeitraum und dieselbe Berechnung wie die
// Gruppen-Tabelle, nur ohne Abbildung auf Gruppen). Die Tabelle sitzt in
// einer eigenen optischen Karte (Nutzer-Wunsch): Da das Sheet selbst schon
// `bg-surface` ist, hellt sie die Fläche per `bg-white/[0.06]` auf (dieselbe
// Sheet-Konvention wie Suchfeld/Chips mit `bg-white/[0.08]`), die
// Zebra-Zeilen hellen darauf noch einmal um denselben Wert auf. Gruppen mit nur einem
// Muskel (Brust, Po) bekommen bewusst keinen Inhalt - die Tabelle würde
// exakt die Gruppen-Zeile wiederholen (Nutzer-Vorgabe: Sheet bleibt leer).
function renderMuscleGroupSheet(data, range) {
  const group = MUSCLE_GROUPS.find((g) => g.id === state.muscleGroupSheetId);
  if (!group) return '';
  const muscles = MUSCLES.filter((m) => m.groupId === group.id).sort(byGermanName);
  const closing = state.muscleGroupSheetClosing ? 'closing' : '';

  let content = '';
  if (muscles.length > 1 && range) {
    const statById = Object.fromEntries(computeMuscleStats(data.sets, data.exerciseMuscles, muscles, range).map((s) => [s.muscleId, s]));
    content = `
      <div class="flex flex-col gap-2">
        <p class="text-label-large text-muted">Frequenz pro Muskel</p>
        <div class="bg-white/[0.06] rounded-card p-4 flex flex-col gap-3">
          ${renderFrequencyTable({ firstColumnLabel: 'Muskel', items: muscles, statById, range, interactive: false, stripeClass: 'bg-white/[0.06]' })}
        </div>
      </div>
    `;
  }

  return `
    <div id="muscle-group-sheet-backdrop" class="bottom-sheet-backdrop ${closing} fixed inset-0 z-50 bg-black/50"></div>
    <div class="bottom-sheet ${closing} fixed left-0 right-0 bottom-0 z-[51] bg-surface rounded-sheet flex flex-col" role="dialog" aria-label="${group.name}">
      <div class="grid grid-cols-[44px_1fr_44px] items-center px-4 pt-3 pb-5 flex-shrink-0">
        <div></div>
        <div id="muscle-group-sheet-handle" class="justify-self-center flex items-center justify-center w-full py-3 min-h-[44px]" style="touch-action: none;">
          <span class="text-card-title">${group.name}</span>
        </div>
        <button id="muscle-group-sheet-close-btn" type="button" class="icon-btn-glass tap-feedback justify-self-end text-ink" aria-label="Schließen">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div class="bottom-sheet-scroll flex-1 overflow-y-auto min-h-0 px-4 pb-[calc(env(safe-area-inset-bottom)+112px)]">
        ${content}
      </div>
    </div>
  `;
}

function openMuscleGroupSheet(muscleGroupId) {
  if (state.muscleGroupSheetId) return;
  state.muscleGroupSheetId = muscleGroupId;
  state.muscleGroupSheetClosing = false;
  lockBodyScroll();
  raiseNavAboveSheet();
  paint();
}

// Analog zu closeLinkSheet in profile.js: erst die Schließen-Animation
// abspielen (muss zur Dauer von .bottom-sheet.closing in css/styles.css
// passen), danach erst wirklich aus State/DOM entfernen.
function finalizeMuscleGroupSheetClose() {
  state.muscleGroupSheetId = null;
  state.muscleGroupSheetClosing = false;
  unlockBodyScroll();
  resetNavZIndex();
  paint();
}

const muscleGroupSheetCloser = createSheetCloser({
  isOpen: () => !!state.muscleGroupSheetId,
  isClosing: () => state.muscleGroupSheetClosing,
  setClosing: () => { state.muscleGroupSheetClosing = true; },
  animate: paint,
  finalize: finalizeMuscleGroupSheetClose,
});

function closeMuscleGroupSheet() {
  muscleGroupSheetCloser.close();
}

function wireMuscleGroupSheet() {
  const backdropEl = currentContainer.querySelector('#muscle-group-sheet-backdrop');
  if (!backdropEl) return;
  backdropEl.addEventListener('click', closeMuscleGroupSheet);
  currentContainer.querySelector('#muscle-group-sheet-close-btn')?.addEventListener('click', closeMuscleGroupSheet);
  wireSheetDrag({
    handle: currentContainer.querySelector('#muscle-group-sheet-handle'),
    sheetEl: backdropEl.nextElementSibling,
    backdropEl,
    isClosing: () => state.muscleGroupSheetClosing,
    onDismiss: () => muscleGroupSheetCloser.dismissedByDrag(),
  });
}

async function renderOverviewTab() {
  const trainedDates = await getTrainedDates();
  const volumeStats = computeVolumeChartStats(await getWeeklyTrainingVolumes(), state.volumeRange, todayISODate());
  const muscleStatsData = await getMuscleStatsData();
  const muscleStatsRange = getStatsRange(todayISODate(), muscleStatsData.firstTrainedDate);

  return `
    ${renderWorkoutSection(trainedDates, todayISODate())}
    ${renderVolumeSection(state.volumeRange, volumeStats)}
    ${renderMuscleStatsSection(muscleStatsData, muscleStatsRange)}
    ${state.muscleGroupSheetId ? renderMuscleGroupSheet(muscleStatsData, muscleStatsRange) : ''}
  `;
}

// Übungen-Reiter: als Favorit (Stern) markierte Übungen als Buttons, optisch
// identisch zur unbegonnenen Roster-Karte im Workout-Tab (`bg-surface
// rounded-card`, Titel `text-card-title`, Zeilenhöhe 68px = 12px Padding +
// 44px Inhalt, s. renderExerciseRow() in workout.js). Es werden bewusst NICHT
// alle Übungen gezeigt: Die Liste startet leer; Favoriten setzt/entfernt man im
// Übungs-Sheet ("Alle Übungen"), die IDs liegen geräte-lokal in den
// Einstellungen.
// Tipp auf eine Zeile öffnet die Übungs-Seite (statistics-exercise-detail.js).
async function renderExercisesTab() {
  const all = await db.exercises.orderBy('name').toArray();
  const listedIds = new Set(getSettings().statsExerciseIds);
  // Gelöschte Übungen fallen automatisch raus (nur existierende werden gezeigt)
  const listed = all.filter((e) => listedIds.has(e.id));
  const rows = listed
    .map(
      (e) => `
      <li>
        <button type="button" data-stat-exercise-id="${escapeHtml(e.id)}" class="tap-feedback w-full text-left px-4 py-3 bg-surface rounded-card">
          <span class="text-card-title truncate flex items-center min-h-[44px]">${escapeHtml(e.name)}</span>
        </button>
      </li>`
    )
    .join('');
  return `
    ${listed.length > 0 ? `<ul class="flex flex-col gap-2">${rows}</ul>` : `<p class="text-body text-muted text-center py-8">Noch keine Favoriten markiert.</p>`}
    <button id="all-exercises-btn" type="button" class="tap-feedback w-full flex items-center justify-center py-3 min-h-[44px] ${TEXTLINK_ACTION}">Alle Übungen</button>
  `;
}

// --- Übungs-Sheet (Übungen-Reiter) ---
//
// Kompakte Variante des Übungs-Sheets aus workout.js (Suche, Muskelgruppen-
// Filter, "+" für neue Übungen), nur ohne das gestapelte Detail-Sheet. Statt
// Auswahl-Kästchen hat jede Zeile einen Favoriten-Stern: Favoriten erscheinen
// im Übungen-Reiter, ein erneuter Tipp nimmt sie wieder heraus. Der Stern
// speichert sofort, ein "Hinzufügen" gibt es nicht. Wie dort wird das Sheet NICHT per paint() eingefügt,
// sondern direkt angehängt, und Suche/Auswahl ersetzen nur Teilbäume - sonst
// würde bei jedem Tastendruck die Slide-Animation neu spielen bzw. das
// Such-<input> neu erzeugt.
let exerciseSheetCache = { allExercises: [], listedIds: new Set() };
// Favoriten haben sich geändert -> Liste im Reiter nach dem Schließen neu zeichnen
let repaintListAfterSheetClose = false;

function renderExerciseSheetBody() {
  const { allExercises, listedIds } = exerciseSheetCache;
  const filtered = filterExercises(
    allExercises,
    { query: state.exerciseSheetSearch, muscleGroupId: state.exerciseSheetMuscleFilterId },
    muscleGroupIdOf
  );
  if (allExercises.length === 0) {
    return `<p class="text-body text-muted text-center py-12">Noch keine Übungen angelegt.</p>`;
  }
  if (filtered.length === 0) {
    return `<p class="text-body text-muted text-center py-12">Keine Übungen gefunden.</p>`;
  }
  return `<ul class="flex flex-col gap-1">${filtered.map((ex) => renderExerciseSheetRow(ex, listedIds.has(ex.id))).join('')}</ul>`;
}

function renderExerciseSheetRow(exercise, isFavorite) {
  const muscleNames = (exercise.primaryMuscleIds ?? []).map((id) => MUSCLES.find((m) => m.id === id)?.name).filter(Boolean);
  return `
    <li class="${LIST_ROW} flex items-center gap-3">
      <div class="flex-1 min-w-0 flex flex-col gap-0.5 text-left">
        <span class="text-card-title truncate">${escapeHtml(exercise.name)}</span>
        ${muscleNames.length > 0 ? `<span class="text-label text-muted uppercase">${escapeHtml(muscleNames.join(', '))}</span>` : ''}
      </div>
      <button type="button" data-id="${escapeHtml(exercise.id)}" class="exercise-favorite-btn tap-feedback min-w-[44px] min-h-[44px] flex items-center justify-center flex-shrink-0 ${isFavorite ? 'text-accent' : 'text-muted'}" aria-pressed="${isFavorite}" aria-label="${escapeHtml(exercise.name)} ${isFavorite ? 'als Favorit entfernen' : 'als Favorit markieren'}">
        <svg viewBox="0 0 24 24" fill="${isFavorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" class="w-6 h-6">
          <path d="M12 3.5l2.6 5.3 5.9.85-4.25 4.15 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.65l5.9-.85L12 3.5z" />
        </svg>
      </button>
    </li>
  `;
}

function renderExerciseSheetContent() {
  return renderExerciseSheetContentFrame(state, renderExerciseSheetBody());
}

function renderExerciseSheet() {
  return renderExerciseSheetShell({
    z: { bg: 50, panel: 51 },
    closing: state.exerciseSheetClosing,
    contentHtml: renderExerciseSheetContent(),
  });
}

// Teil-Repaints, s. js/exerciseSheetParts.js
function repaintExerciseSheetContentInPlace() {
  repaintSheetContent(currentContainer, renderExerciseSheetContent, wireExerciseSheetContentEvents);
}

function repaintExerciseSheetBodyInPlace() {
  repaintSheetBody(currentContainer, renderExerciseSheetBody, wireExerciseSheetBodyEvents);
}

const exerciseSheetMuscleFilterCloser = createMuscleFilterCloser(() => state, () => repaintExerciseSheetContentInPlace());

function closeExerciseSheetMuscleFilter() {
  exerciseSheetMuscleFilterCloser.close();
}

async function openExerciseSheet() {
  if (state.exerciseSheetOpen) return;
  state.exerciseSheetOpen = true;
  state.exerciseSheetClosing = false;
  state.exerciseSheetSearch = '';
  state.exerciseSheetMuscleFilterId = null;
  state.exerciseSheetMuscleFilterOpen = false;
  state.exerciseSheetMuscleFilterClosing = false;
  lockBodyScroll();
  raiseNavAboveSheet();
  exerciseSheetCache = {
    allExercises: await db.exercises.orderBy('name').toArray(),
    listedIds: new Set(getSettings().statsExerciseIds),
  };
  currentContainer.insertAdjacentHTML('beforeend', renderExerciseSheet());
  wireExerciseSheetEvents();
}

function finalizeExerciseSheetClose() {
  state.exerciseSheetOpen = false;
  state.exerciseSheetClosing = false;
  unlockBodyScroll();
  resetNavZIndex();
  currentContainer?.querySelector('#exercise-sheet-root')?.remove();
  if (repaintListAfterSheetClose) {
    repaintListAfterSheetClose = false;
    paint();
  }
}

const exerciseSheetCloser = createSheetCloser({
  isOpen: () => state.exerciseSheetOpen,
  isClosing: () => state.exerciseSheetClosing,
  setClosing: () => { state.exerciseSheetClosing = true; },
  animate: () => {
    const backdrop = currentContainer.querySelector('#exercise-sheet-backdrop');
    backdrop?.classList.add('closing');
    backdrop?.nextElementSibling?.classList.add('closing');
  },
  finalize: finalizeExerciseSheetClose,
});

function closeExerciseSheet() {
  exerciseSheetCloser.close();
}

function wireExerciseSheetEvents() {
  const backdropEl = currentContainer.querySelector('#exercise-sheet-backdrop');
  backdropEl?.addEventListener('click', closeExerciseSheet);
  currentContainer.querySelector('#exercise-sheet-close-btn')?.addEventListener('click', closeExerciseSheet);
  // Geteiltes Neue-Übung-Sheet (js/exerciseCreateSheet.js, dasselbe wie im
  // Workout-Tab) - liegt eine Ebene über diesem Sheet (z-52/53). Die neue
  // Übung erscheint vorausgewählt in der Liste dahinter.
  currentContainer.querySelector('#exercise-sheet-new-btn')?.addEventListener('click', () => {
    openExerciseCreateSheet({
      container: currentContainer,
      z: { bg: 52, panel: 53 },
      onSaved: async ({ exercise }) => {
        exerciseSheetCache.allExercises = await db.exercises.orderBy('name').toArray();
        // Neu angelegte Übung gleich als Favorit markieren
        toggleFavorite(exercise.id);
      },
    });
  });
  wireSheetDrag({
    handle: currentContainer.querySelector('#exercise-sheet-handle'),
    sheetEl: backdropEl?.nextElementSibling ?? null,
    backdropEl,
    isClosing: () => state.exerciseSheetClosing,
    onDismiss: () => exerciseSheetCloser.dismissedByDrag(),
  });
  wireExerciseSheetContentEvents();
}

function wireExerciseSheetContentEvents() {
  wireExerciseSheetControls(currentContainer, {
    state,
    repaintBody: repaintExerciseSheetBodyInPlace,
    repaintContent: repaintExerciseSheetContentInPlace,
    closeFilter: closeExerciseSheetMuscleFilter,
  });
  wireExerciseSheetBodyEvents();
}

function wireExerciseSheetBodyEvents() {
  currentContainer.querySelectorAll('.exercise-favorite-btn').forEach((btn) => {
    btn.addEventListener('click', () => toggleFavorite(btn.dataset.id));
  });
}

// Speichert sofort (kein Bestätigen-Schritt) und zeichnet nur die Liste im
// Sheet neu; der Reiter dahinter folgt nach dem Schließen.
function toggleFavorite(id) {
  const ids = new Set(getSettings().statsExerciseIds);
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  saveSettings({ ...getSettings(), statsExerciseIds: [...ids] });
  exerciseSheetCache.listedIds = ids;
  repaintListAfterSheetClose = true;
  repaintExerciseSheetBodyInPlace();
}

// Übungs-Seite liegt (wie die Workout-Übungsseite im Workout-Tab) in einer
// eigenen Seiten-Ebene über dem Reiter (js/swipeBack.js, ADR 0039); der Reiter
// darunter bleibt unangetastet und wird beim Zurückgehen in place neu
// gezeichnet (`refreshUnder`).
function showExerciseDetail(exerciseId, layer) {
  return exerciseDetail.render(layer, {
    exerciseId,
    refreshUnder: () => paint(),
    // `animated: true`: Übersicht wurde schon aktualisiert, Ebene wegschieben.
    onBack: ({ animated = false } = {}) => {
      exerciseDetail.unmount();
      if (animated) {
        removePageLayer();
        return;
      }
      Promise.resolve(paint()).finally(removePageLayer);
    },
  });
}

// Öffnen mit der iOS-Schiebe-Animation (js/swipeBack.js).
function openExerciseDetail(exerciseId) {
  openPage(currentContainer, (layer) => showExerciseDetail(exerciseId, layer));
}

function wireEvents() {
  currentContainer.querySelectorAll('#page-tabs .segmented-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.activeTab === btn.dataset.tab) return;
      const fromRect = measureSegmentedIndicatorRect(currentContainer.querySelector('#page-tabs'));
      state.activeTab = btn.dataset.tab;
      paint({ pageFromRect: fromRect });
    });
  });

  currentContainer.querySelectorAll('#workout-range-control .segmented-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.workoutRange === btn.dataset.tab) return;
      const fromRect = measureSegmentedIndicatorRect(currentContainer.querySelector('#workout-range-control'));
      state.workoutRange = btn.dataset.tab;
      paint({ workoutFromRect: fromRect });
    });
  });
  currentContainer.querySelectorAll('[data-year-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = state.workoutYear ?? Number(todayISODate().slice(0, 4));
      state.workoutYear = current + Number(btn.dataset.yearStep);
      paint();
    });
  });

  // Nur vorhanden, solange der Übersicht-Reiter aktiv ist (s.
  // renderVolumeSection()) - querySelectorAll liefert sonst einfach eine
  // leere Liste, forEach darauf ist ein No-op.
  currentContainer.querySelectorAll('#volume-range-control .segmented-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.volumeRange === btn.dataset.tab) return;
      const fromRect = measureSegmentedIndicatorRect(currentContainer.querySelector('#volume-range-control'));
      state.volumeRange = btn.dataset.tab;
      paint({ volumeFromRect: fromRect });
    });
  });

  currentContainer.querySelectorAll('[data-muscle-group-id]').forEach((btn) => {
    btn.addEventListener('click', () => openMuscleGroupSheet(btn.dataset.muscleGroupId));
  });
  wireMuscleGroupSheet();
  currentContainer.querySelector('#all-exercises-btn')?.addEventListener('click', openExerciseSheet);
  currentContainer.querySelectorAll('[data-stat-exercise-id]').forEach((btn) => {
    btn.addEventListener('click', () => openExerciseDetail(btn.dataset.statExerciseId));
  });
}
