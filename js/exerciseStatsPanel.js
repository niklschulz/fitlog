// Statistik-Panel einer Übung: Zeitraum-Auswahl, Verlaufsdiagramm einer Größe,
// persönliche Bestwerte und Reps-Schätzung. Gemeinsam genutzt von der Übungs-Seite im
// Statistik-Tab (views/statistics-exercise-detail.js) und dem Reiter
// "Statistik" der Workout-Übungsseite (views/workout-exercise-detail.js), damit
// beide dieselbe Darstellung und Berechnung zeigen.
//
// Jede Seite hält ihre eigene Instanz (createStatsPanel()) mit eigenem Zustand
// (Zeitraum, Größe, gewählter Punkt) - die Einstellungen sind also je Seite
// unabhängig. Das Panel zeichnet nur HTML-Text (renderHtml) und hängt danach
// seine Events an (wire); das Neuzeichnen der Seite bleibt bei der Seite
// (`repaint`-Callback).
//
// Diagramm-Details (ADR 0043): Kopfzeile mit Wert + Datum des ausgewählten
// (Standard: letzten) Punkts, Liniendiagramm mit Einzelpunkten (Tippen/Wischen
// wählt einen Punkt), darunter die Größen-Leiste. Weitere Größen später nur als
// zusätzlicher Eintrag in CHART_METRICS: jede liefert `[{ date, value, ... }]`.
// Diagramm-Markup und Achsen: js/lineChart.js.
import { todayISODate } from './db.js';
import { escapeHtml, renderRangeControl, positionSegmentedIndicator, measureSegmentedIndicatorRect, renderPRIcon, CARD } from './utils.js';
import { computePersonalBests, computeMaxWeightSeries, computeMaxRepsSeries, computeOneRmSeries, computeVolumeSeries, computeRepsTable } from './exerciseStats.js';
import { formatVolumeTick } from './weeklyVolume.js';
import { buildYAxis, buildTimeAxis, renderLineChart, renderChartGuide, nearestIndexByX } from './lineChart.js';
import { formatDate as formatDateVariant } from './dates.js';

const formatNumber = (n) => n.toLocaleString('de-DE', { maximumFractionDigits: 2 });
// 1RM ist eine Schätzung: eine Nachkommastelle (",0" entfällt)
const formatOneRm = (n) => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });
// Y-Ticks und Kopfzahl: bis zu zwei Nachkommastellen (2,5-kg-Scheiben), ",0" entfällt
const formatTick = (n) => n.toLocaleString('de-DE', { maximumFractionDigits: 2 });

// Das Jahr steht immer dabei (Nutzer-Vorgabe) - Zeiträume und Bestwerte
// können über Jahre zurückreichen.
function formatDate(dateStr, { weekday = false } = {}) {
  return formatDateVariant(dateStr, weekday ? 'weekdayDayMonthShortYear' : 'dayMonthShortYear');
}

// `detail(point)`: Zusatz hinter der Kopfzahl (HTML), `minStep`: Untergrenze
// des Y-Tick-Schritts (Reps/1RM: ganze Zahlen), `format(n)`: Format der Kopfzahl.
// Optional statt `minStep`: `minStepFor(domainMax)`; `tickLabel(n)`: eigenes
// Format der Y-Beschriftung.
const detailSpan = (text) => ` <span class="text-muted text-body font-normal">(${escapeHtml(text)})</span>`;
const CHART_METRICS = [
  {
    key: 'oneRm',
    label: '1RM',
    unit: 'kg',
    series: computeOneRmSeries,
    detail: () => '',
    minStep: 1,
    format: (n) => formatOneRm(n),
  },
  {
    key: 'volume',
    label: 'Volumen',
    unit: 'kg',
    series: computeVolumeSeries,
    detail: () => '',
    // Y-Achse ab 1000 kg in der "k"-Kurzform mit einer Nachkommastelle, daher
    // Schritte ab 100
    tickLabel: formatVolumeTick,
    minStepFor: (domainMax) => (domainMax >= 1000 ? 100 : 1),
    format: (n) => formatNumber(n),
  },
  {
    key: 'maxWeight',
    label: 'Gewicht',
    unit: 'kg',
    series: computeMaxWeightSeries,
    detail: (p) => (p.reps ? detailSpan(`x${p.reps}`) : ''),
    minStep: 0,
    format: (n) => formatNumber(n),
  },
  {
    key: 'maxReps',
    label: 'Reps',
    unit: 'Reps',
    series: computeMaxRepsSeries,
    detail: (p) => detailSpan(`${formatNumber(p.weight)} kg`),
    minStep: 1,
    format: (n) => formatNumber(n),
  },
];

function renderChartHeader(metric, point) {
  if (!point) return '';
  return `
    <span class="text-kpi text-ink whitespace-nowrap">${metric.format(point.value)} <span class="text-muted text-body font-normal">${metric.unit}</span>${metric.detail(point)}</span>
    <span class="text-label uppercase text-muted whitespace-nowrap">${escapeHtml(formatDate(point.date))}</span>
  `;
}

// --- Persönliche Bestwerte ---
//
// Tabelle nach Vorbild der Referenz-App: Überschrift links, Zeitraum rechts,
// darunter eine Karte mit je einer Zeile pro Wert (Icon-Kreis, Name, rechts
// Wert + Datum). Berechnung: js/exerciseStats.js (computePersonalBests).
const ICON_ATTRS = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"';
const BEST_ICONS = {
  oneRm: `<svg ${ICON_ATTRS}><path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 20h6M10 17h4" /></svg>`,
  // Gewicht und Reps: dieselben Formen wie die PR-Markierungen, als Outline
  weight: renderPRIcon('weight', { sizeClass: 'w-5 h-5', outline: true }),
  volume: `<svg ${ICON_ATTRS}><path d="M6 20v-8M12 20V5M18 20v-9" /></svg>`,
  reps: renderPRIcon('reps', { sizeClass: 'w-5 h-5', outline: true }),
};

function renderBestRow(icon, label, best, valueText) {
  const value = best
    ? `<span class="text-body text-ink">${valueText}</span>
       <span class="text-label uppercase text-muted">${escapeHtml(formatDate(best.date, { weekday: true }))}</span>`
    : `<span class="text-body text-muted">–</span>`;
  return `
    <div class="flex items-center gap-3 py-3 min-h-[56px]">
      <span class="w-10 h-10 rounded-full bg-white/[0.08] text-ink flex items-center justify-center flex-shrink-0" aria-hidden="true">${icon}</span>
      <span class="text-card-title flex-1 min-w-0 truncate">${label}</span>
      <span class="flex flex-col items-end gap-0.5 text-right">${value}</span>
    </div>
  `;
}

function renderPersonalBests(bests) {
  const periodLabel = bests.rangeStart ? `${formatDate(bests.rangeStart)} – ${formatDate(todayISODate())}` : '';
  const o = bests.oneRm;
  const w = bests.weight;
  const v = bests.volume;
  const r = bests.reps;
  return `
    <div class="flex flex-col gap-2">
      <div class="flex items-baseline justify-between gap-3">
        <p class="text-label-large text-muted">Persönliche Bestwerte</p>
        <span class="text-label text-muted">${escapeHtml(periodLabel)}</span>
      </div>
      <div class="${CARD} !py-0 divide-y divide-divider">
        ${renderBestRow(BEST_ICONS.oneRm, '1RM', o, o ? `${formatOneRm(o.oneRm)} kg` : '')}
        ${renderBestRow(BEST_ICONS.weight, 'Gewicht', w, w ? `${formatNumber(w.weight)} kg <span class="text-muted">(x${escapeHtml(w.reps)})</span>` : '')}
        ${renderBestRow(BEST_ICONS.volume, 'Volumen', v, v ? `${formatNumber(v.volume)} kg` : '')}
        ${renderBestRow(BEST_ICONS.reps, 'Reps', r, r ? `${escapeHtml(r.reps)} Reps <span class="text-muted">(${formatNumber(r.weight)} kg)</span>` : '')}
      </div>
    </div>
  `;
}

// --- Reps-Schätzung & 1RM (ADR 0048) ---
//
// Ganz unten im Panel: je Wiederholungszahl Anteil am 1RM, geschätztes Gewicht
// und die beste echte Leistung. Berechnung: computeRepsTable().
// Feste Spaltenbreiten: Jede Zeile ist ein eigenes Raster, mit `auto` würden
// die Spalten je nach Inhalt zwischen den Zeilen verrutschen.
const REPS_GRID = 'grid grid-cols-[2rem_4rem_2.75rem_1fr] items-center gap-2';

function renderRepsRow({ reps, percent, weight, best }) {
  const estimate = weight === null ? '<span class="text-muted">–</span>' : `${formatOneRm(weight)} kg`;
  const performance = best
    ? `<span class="text-body text-ink">${formatNumber(best.weight)} kg <span class="text-muted">(x${escapeHtml(best.reps)})</span></span>
       <span class="text-label uppercase text-muted">${escapeHtml(formatDate(best.date, { weekday: true }))}</span>`
    : `<span class="text-body text-muted">–</span>`;
  return `
    <div role="row" class="${REPS_GRID} py-3 min-h-[56px]">
      <span role="cell" class="w-8 h-8 rounded-full bg-white/[0.08] text-body text-ink flex items-center justify-center">${reps}</span>
      <span role="cell" class="text-body text-ink whitespace-nowrap">${estimate}</span>
      <span role="cell" class="text-body text-muted whitespace-nowrap">${Math.round(percent)} %</span>
      <span role="cell" class="flex flex-col items-end gap-0.5 text-right">${performance}</span>
    </div>
  `;
}

function renderRepsTable(rows) {
  const head = (text, extra = '') => `<span role="columnheader" class="text-label uppercase text-muted whitespace-nowrap ${extra}">${text}</span>`;
  return `
    <div class="flex flex-col gap-2">
      <p class="text-label-large text-muted">Reps-Schätzung &amp; 1RM</p>
      <div id="stat-reps-table" role="table" aria-label="Reps-Schätzung und 1RM" class="${CARD} !py-0 divide-y divide-divider">
        <div role="row" class="${REPS_GRID} py-3">
          ${head('Reps')}${head('Gewicht')}${head('1RM %')}${head('Bestleistung', 'text-right')}
        </div>
        ${rows.map(renderRepsRow).join('')}
      </div>
    </div>
  `;
}

export function createStatsPanel() {
  // Zeitraum für ALLE Statistiken ('3m' | '1j' | 'max'), Größe im Diagramm
  // (Schlüssel aus CHART_METRICS) und ausgewählter Punkt (`null` = letzter).
  // `chipScroll`: Scroll-Position der Größen-Leiste, damit ein hinten liegender
  // Chip nach dem Neuzeichnen sichtbar bleibt.
  const state = { range: '3m', metric: 'maxWeight', selectedIndex: null, chipScroll: 0 };

  // Daten der aktuell gezeichneten Diagramm-Karte, damit die Punkt-Auswahl
  // Kopfzeile und Hervorhebung ohne neues Zeichnen der Seite aktualisieren kann.
  let chartView = null;

  function renderMetricChips() {
    return `
      <div id="stat-metric-chips" class="flex gap-2 overflow-x-auto py-2" role="group" aria-label="Größe">
        ${CHART_METRICS.map((m) => {
          const active = m.key === state.metric;
          return `<button type="button" data-metric="${m.key}" aria-pressed="${active}" class="metric-chip tap-feedback shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-body ${
            active ? 'bg-accent text-base' : 'bg-white/[0.08] text-ink'
          }">${escapeHtml(m.label)}</button>`;
        }).join('')}
      </div>
    `;
  }

  function renderMetricChart(metric, series) {
    const chips = renderMetricChips();
    if (series.length === 0) {
      return `
        <div class="${CARD} flex flex-col gap-4">
          <p class="text-body text-muted text-center py-6">Keine Daten im Zeitraum.</p>
          ${chips}
        </div>
      `;
    }
    const { xPcts, labels } = buildTimeAxis(series.map((p) => p.date), state.range);
    const points = series.map((p, i) => ({ xPct: xPcts[i], value: p.value }));
    const yAxis = buildYAxis(
      points.map((p) => p.value),
      { minStepFor: metric.minStepFor ?? (() => metric.minStep) }
    );
    const selected = state.selectedIndex ?? series.length - 1;
    chartView = { metric, series, xPcts };
    const last = series[series.length - 1];
    const ariaLabel = `${metric.label}, ${series.length} ${series.length === 1 ? 'Trainingstag' : 'Trainingstage'}, zuletzt ${metric.format(last.value)} ${metric.unit} am ${formatDate(last.date)}`;
    return `
      <div class="${CARD} flex flex-col gap-4">
        <div id="stat-chart-header" class="flex flex-col gap-1">${renderChartHeader(metric, series[selected])}</div>
        <div class="border-t border-divider"></div>
        ${renderLineChart({
          points,
          yAxis,
          tickLabel: metric.tickLabel ?? formatTick,
          labels,
          rootAttrs: `role="img" aria-label="${escapeHtml(ariaLabel)}"`,
          plotClass: 'chart-plot-interactive',
          plotAttrs: 'id="stat-chart-plot"',
          overlayHtml: renderChartGuide(points, selected),
        })}
        ${chips}
      </div>
    `;
  }

  // Punkt auswählen: nur Kopfzeile und Hilfslinie ändern, kein neues Zeichnen
  function selectChartPoint(container, index) {
    if (!chartView || index < 0 || index === state.selectedIndex) return;
    state.selectedIndex = index;
    const { metric, series, xPcts } = chartView;
    container.querySelector('#stat-chart-header').innerHTML = renderChartHeader(metric, series[index]);
    const guide = container.querySelector('#stat-chart-plot .chart-guide');
    guide.style.left = `${xPcts[index]}%`;
    guide.style.display = '';
  }

  function wireChartSelection(container) {
    const plot = container.querySelector('#stat-chart-plot');
    if (!plot || !chartView) return;
    const select = (e) => {
      const rect = plot.getBoundingClientRect();
      if (rect.width === 0) return;
      selectChartPoint(container, nearestIndexByX(chartView.xPcts, ((e.clientX - rect.left) / rect.width) * 100));
    };
    plot.addEventListener('pointerdown', (e) => {
      plot.setPointerCapture?.(e.pointerId);
      select(e);
    });
    plot.addEventListener('pointermove', (e) => {
      if (plot.hasPointerCapture?.(e.pointerId)) select(e);
    });
  }

  return {
    // Zeitraum/Größe/Auswahl zurück auf die Startwerte (beim Öffnen der Seite)
    reset() {
      state.range = '3m';
      state.metric = 'maxWeight';
      state.selectedIndex = null;
      state.chipScroll = 0;
    },

    // HTML des Panels für den Satz-Verlauf einer Übung (getExerciseSetHistory)
    renderHtml(history) {
      chartView = null;
      const bests = computePersonalBests(history, state.range, todayISODate());
      const metric = CHART_METRICS.find((m) => m.key === state.metric);
      const series = metric.series(history, state.range, todayISODate());
      return `
        <div class="flex justify-end">${renderRangeControl('stat-range-control', state.range)}</div>
        ${renderMetricChart(metric, series)}
        ${renderPersonalBests(bests)}
        ${renderRepsTable(computeRepsTable(history, state.range, todayISODate()))}
      `;
    },

    // Nach dem Setzen des HTML aufrufen: Zeitraum-Indikator und Chip-Leiste
    // positionieren
    position(container, { rangeFromRect = null } = {}) {
      positionSegmentedIndicator(container.querySelector('#stat-range-control'), { fromRect: rangeFromRect });
      const chips = container.querySelector('#stat-metric-chips');
      if (chips) {
        chips.scrollLeft = state.chipScroll;
        // Gewählten Chip ganz zeigen, falls er angeschnitten ist
        const box = chips.getBoundingClientRect();
        const active = chips.querySelector('[aria-pressed="true"]').getBoundingClientRect();
        if (active.right > box.right) chips.scrollLeft += active.right - box.right;
        else if (active.left < box.left) chips.scrollLeft -= box.left - active.left;
      }
    },

    // Events anhängen. `repaint({ rangeFromRect })` zeichnet die Seite neu.
    wire(container, repaint) {
      wireChartSelection(container);
      const chips = container.querySelector('#stat-metric-chips');
      chips?.addEventListener('scroll', () => {
        state.chipScroll = chips.scrollLeft;
      });
      container.querySelectorAll('#stat-metric-chips .metric-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.metric === btn.dataset.metric) return;
          state.metric = btn.dataset.metric;
          state.selectedIndex = null;
          repaint({});
        });
      });
      container.querySelectorAll('#stat-range-control .segmented-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.range === btn.dataset.tab) return;
          const fromRect = measureSegmentedIndicatorRect(container.querySelector('#stat-range-control'));
          state.range = btn.dataset.tab;
          state.selectedIndex = null;
          repaint({ rangeFromRect: fromRect });
        });
      });
    },
  };
}
