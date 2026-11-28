// Tests für js/weeklyVolume.js: Wochenvolumen mit gleitendem Durchschnitt. Reine Funktionen, keine DB nötig.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeVolumeChartStats, buildWeekAxis, isoWeekNumber } from '../js/weeklyVolume.js';

// Wie getWeeklyTrainingVolumes(), aufsteigend. 2026-11-28 ist ein Samstag.
const weeks = [
  { weekStart: '2026-11-02', volume: 600 },
  { weekStart: '2026-11-16', volume: 400 },
  { weekStart: '2026-11-23', volume: 1000 }, // laufende Woche
];

test('Durchschnitt ohne laufende Woche, leere Woche läuft flach weiter', () => {
  const s = computeVolumeChartStats(weeks, '3m', '2026-11-28');
  assert.deepEqual(s.periods.map((p) => p.weekStart), ['2026-11-02', '2026-11-09', '2026-11-16']);
  assert.deepEqual(s.ma, [600, 600, 500]);
});

test('Nur laufende Woche oder keine Daten: leere Reihe', () => {
  assert.deepEqual(computeVolumeChartStats([weeks[2]], 'max', '2026-11-28').periods, []);
  assert.deepEqual(computeVolumeChartStats([], '3m', '2026-11-28').periods, []);
});

test('3M zeigt höchstens 13 Wochen', () => {
  const s = computeVolumeChartStats([{ weekStart: '2026-01-05', volume: 100 }], '3m', '2026-11-28');
  assert.equal(s.periods.length, 13);
  assert.equal(s.periods.at(-1).weekStart, '2026-11-16');
});

test('buildWeekAxis und isoWeekNumber', () => {
  assert.deepEqual(buildWeekAxis(['2026-11-16'], '3m'), { xPcts: [50], labels: [{ leftPct: 50, text: 'KW 47' }] });
  assert.deepEqual(buildWeekAxis(['2026-11-09', '2026-11-16'], '3m').xPcts, [0, 100]);
  assert.equal(isoWeekNumber('2026-12-28'), 53);
});
