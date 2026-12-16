export const SYMBOLS = ['j','q','k','a','h2','h1','wild','sc'];
export const WEIGHTS = { j:10, q:10, k:9, a:8, h2:6, h1:5, wild:3, sc:2 };
// Bayaran per garis (dikali taruhan per garis) untuk 3, 4, 5 simbol
export const PAYS = {
  j:[5,15,50], q:[5,20,60], k:[10,25,80], a:[10,30,100],
  h2:[20,60,200], h1:[30,100,400], wild:[50,200,1000]
};
export const LINES = [
  [1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],
  [0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0]
];
export function randomSymbol(rng = Math.random) {
  let r = rng() * SYMBOLS.reduce((t, s) => t + WEIGHTS[s], 0);
  for (const s of SYMBOLS) { r -= WEIGHTS[s]; if (r < 0) return s; }
  return 'j';
}
// grid[kolom][baris]
export function makeGrid(rng = Math.random) {
  return Array.from({ length: 5 }, () => Array.from({ length: 3 }, () => randomSymbol(rng)));
}
export function evaluate(grid, bet, multiplier = 1) {
  const lineBet = bet / LINES.length, wins = [];
  for (const line of LINES) {
    const syms = line.map((row, col) => grid[col][row]);
    let wilds = 0;
    while (wilds < 5 && syms[wilds] === 'wild') wilds++;
    let best = wilds >= 3 ? { n: wilds, pay: PAYS.wild[wilds - 3] } : null;
    const target = syms[wilds];
    if (target && target !== 'sc') {
      let n = wilds;
      while (n < 5 && (syms[n] === target || syms[n] === 'wild')) n++;
      if (n >= 3 && (!best || PAYS[target][n - 3] > best.pay)) best = { n, pay: PAYS[target][n - 3] };
    }
    if (best) wins.push({
      cells: line.slice(0, best.n).map((row, col) => [col, row]),
      amount: Math.round(best.pay * lineBet * multiplier)
    });
  }
  const scatters = [];
  grid.forEach((c, col) => c.forEach((s, row) => { if (s === 'sc') scatters.push([col, row]); }));
  return {
    wins, scatters,
    total: wins.reduce((t, w) => t + w.amount, 0),
    freeSpins: scatters.length >= 3 ? 10 : 0
  };
}
