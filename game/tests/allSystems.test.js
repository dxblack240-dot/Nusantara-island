import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, makeGrid } from '../engine.js';
const g = (mid, rest = ['q','k','a','h1','h2']) => mid.map((s, i) => [rest[i], s, rest[(i + 2) % 5]]);
test('ukuran grid 5x3', () => {
  const x = makeGrid();
  assert.equal(x.length, 5);
  assert.ok(x.every((c) => c.length === 3));
});
test('lima simbol sama di garis tengah', () => {
  const r = evaluate(g(['h1','h1','h1','h1','h1'], ['q','k','a','j','h2']), 10000);
  assert.ok(r.wins.some((w) => w.cells.length === 5 && w.amount === 400000));
});
test('wild menggantikan simbol', () => {
  const r = evaluate(g(['a','wild','a','j','k']), 10000);
  assert.ok(r.wins.some((w) => w.cells.length === 3 && w.cells[0][1] === 1));
});
test('3 scatter memberi 10 free spin', () => {
  assert.equal(evaluate([['sc','j','q'],['k','sc','a'],['j','q','sc'],['k','a','j'],['q','k','a']], 1000).freeSpins, 10);
});
