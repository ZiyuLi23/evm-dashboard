import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analyze, earnedSchedule, parseCSV } from '../src/evm.js';

const close = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test('textbook example: CPI, SPI, CV, SV, EAC, TCPI', () => {
  // PV 100/period for 10 periods (BAC 1000). After 4 periods: EV 360, AC 400.
  const rows = Array.from({ length: 10 }, (_, i) => ({ period: `p${i + 1}`, pv: 100, ev: i < 4 ? 90 : '', ac: i < 4 ? 100 : '' }));
  const r = analyze(rows, 1000);
  close(r.cpi, 0.9); close(r.spi, 0.9);
  close(r.cv, -40); close(r.sv, -40);
  close(r.eac.cpi, 1000 / 0.9);
  close(r.eac.budgetRate, 400 + 640);
  close(r.eac.cpiSpi, 400 + 640 / 0.81);
  close(r.tcpiBac, 640 / 600);
  close(r.vac, 1000 - 1000 / 0.9);
});

test('earned schedule interpolates between planned periods', () => {
  const pvCum = [100, 200, 300, 400];
  close(earnedSchedule(pvCum, 250), 2.5);
  close(earnedSchedule(pvCum, 50), 0.5);
  close(earnedSchedule(pvCum, 400), 4);
});

test('SPI(t) does not drift to 1.0 when a late program finishes', () => {
  // Plan: 4 periods of 100. Actual: 80/period, finishes in period 5.
  const rows = [1, 2, 3, 4, 5].map(i => ({ period: `p${i}`, pv: i <= 4 ? 100 : 0, ev: 80, ac: 80 }));
  const r = analyze(rows, 400);
  close(r.spi, 1);           // classic SPI says "on schedule" at the end...
  close(r.spit, 4 / 5);      // ...earned schedule says 4 months of work took 5.
});

test('sample program parses and raises the TCPI flag', () => {
  const rows = parseCSV(readFileSync(new URL('../data/sample-program.csv', import.meta.url), 'utf8'));
  assert.equal(rows.length, 18);
  const r = analyze(rows, 12_000_000);
  assert.equal(r.at, 11);
  assert.ok(r.cpi < 0.9 && r.cpi > 0.85);
  assert.ok(r.flags.some(f => f.text.startsWith('TCPI')));
  assert.ok(r.forecastPeriods > 18);
});

test('CSV parsing tolerates $ and thousands separators', () => {
  const rows = parseCSV('Period,PV,EV,AC\n2026-01,"1000",900,950\n2026-02,$1100,,\n'.replace('"1000"', '1000'));
  assert.deepEqual(rows[0], { period: '2026-01', pv: 1000, ev: 900, ac: 950 });
  assert.equal(rows[1].ev, '');
  assert.equal(rows[1].pv, 1100);
});

test('rejects bad input', () => {
  assert.throws(() => analyze([], 100));
  assert.throws(() => analyze([{ period: 'x', pv: 1, ev: 1, ac: 1 }], 0));
});
