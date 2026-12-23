import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeCounters, computeWeekBuckets, computeMonthBuckets, selectableYears, countTicks } from '../js/workoutCounts.js';

const TODAY = '2026-12-23'; // Mittwoch

test('Kennzahlen: Woche, Monat, Vormonat', () => {
  const dates = ['2026-12-21', '2026-12-23', '2026-12-20', '2026-11-30', '2026-10-31'];
  assert.deepEqual(computeCounters(dates, TODAY), { thisWeekCount: 2, thisMonthCount: 3, lastMonthCount: 1 });
});

test('Wochen: 12 Balken, laufende zuletzt, leere Wochen bleiben', () => {
  const buckets = computeWeekBuckets(['2026-10-05', '2026-10-04', '2026-12-22'], TODAY);
  assert.equal(buckets.length, 12);
  assert.deepEqual(buckets[0], { weekStart: '2026-10-05', count: 1, isCurrent: false });
  assert.deepEqual(buckets[11], { weekStart: '2026-12-21', count: 1, isCurrent: true });
  assert.equal(buckets.reduce((sum, b) => sum + b.count, 0), 2);
});

test('Monate: nur das gewählte Jahr, laufender Monat markiert', () => {
  const dates = ['2025-12-31', '2026-01-01', '2026-01-15', '2026-12-01'];
  const buckets = computeMonthBuckets(dates, 2026, TODAY);
  assert.equal(buckets.length, 12);
  assert.equal(buckets[0].count, 2);
  assert.equal(buckets[11].count, 1);
  assert.equal(buckets[11].isCurrent, true);
  assert.equal(computeMonthBuckets(dates, 2025, TODAY).some((b) => b.isCurrent), false);
});

test('Jahre: vom ersten Training bis heute', () => {
  assert.deepEqual(selectableYears(['2024-05-01', '2026-01-01'], TODAY), { min: 2024, max: 2026 });
  assert.deepEqual(selectableYears([], TODAY), { min: 2026, max: 2026 });
});

test('Y-Achse: runde Schritte', () => {
  assert.deepEqual(countTicks(5), [5, 4, 3, 2, 1, 0]);
  assert.deepEqual(countTicks(7), [8, 6, 4, 2, 0]);
  assert.deepEqual(countTicks(23), [25, 20, 15, 10, 5, 0]);
  assert.deepEqual(countTicks(31), [40, 30, 20, 10, 0]);
});
