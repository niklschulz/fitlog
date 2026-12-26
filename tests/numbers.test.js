import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatNumber, parseNumber } from '../js/numbers.js';

test('formatNumber: Komma und Tausenderpunkt', () => {
  assert.equal(formatNumber(72.5), '72,5');
  assert.equal(formatNumber(1000), '1.000');
  assert.equal(formatNumber(11219), '11.219');
  assert.equal(formatNumber(1234567.5), '1.234.567,5');
  assert.equal(formatNumber(1.125), '1,125');
  assert.equal(formatNumber(146.666, 1), '146,7');
  assert.equal(formatNumber(0), '0');
});

test('parseNumber: Komma, Tausenderpunkt und Dezimalpunkt', () => {
  assert.equal(parseNumber('72,5'), 72.5);
  assert.equal(parseNumber('72.5'), 72.5);
  assert.equal(parseNumber('1.250'), 1250);
  assert.equal(parseNumber('1.250,5'), 1250.5);
  assert.equal(parseNumber('0.125'), 0.125);
  assert.equal(parseNumber(' 80, '), 80);
});

test('parseNumber: ungültige Eingaben → NaN', () => {
  for (const bad of ['', '  ', 'abc', '-5', '1,2,3', '1.2.3', ',']) {
    assert.ok(Number.isNaN(parseNumber(bad)), `"${bad}"`);
  }
});

test('parseNumber liest, was formatNumber schreibt', () => {
  for (const n of [0, 1.25, 72.5, 1000, 1250.125, 1234567]) {
    assert.equal(parseNumber(formatNumber(n)), n);
  }
});
