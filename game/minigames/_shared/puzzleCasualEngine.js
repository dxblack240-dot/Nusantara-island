import { createRng } from './dominoEngine.js';

// === WOOD (9x9 Block Puzzle) ===
export const WOOD_SHAPES = [
  [[0, 0]],
  [[0, 0], [0, 1]],
  [[0, 0], [1, 0]],
  [[0, 0], [0, 1], [0, 2]],
  [[0, 0], [1, 0], [2, 0]],
  [[0, 0], [0, 1], [1, 0], [1, 1]],
  [[0, 0], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 1]]
];

export function createWoodGame(seed = Date.now()) {
  const rng = createRng(seed);
  const tray = () => [0, 1, 2].map(() => WOOD_SHAPES[Math.floor(rng() * WOOD_SHAPES.length)]);
  return {
    type: 'wood',
    grid: Array.from({ length: 9 }, () => Array(9).fill(0)),
    tray: tray(),
    score: 0,
    combo: 0,
    finished: false,
    rng,
    _genTray: tray
  };
}

export function canPlaceWood(grid, shape, r, c) {
  return shape.every(([dr, dc]) => {
    const nr = r + dr, nc = c + dc;
    return nr >= 0 && nr < 9 && nc >= 0 && nc < 9 && grid[nr][nc] === 0;
  });
}

export function placeWoodPiece(state, trayIdx, r, c) {
  const shape = state.tray[trayIdx];
  if (!shape || !canPlaceWood(state.grid, shape, r, c)) return { ok: false };
  for (const [dr, dc] of shape) state.grid[r + dr][c + dc] = 1;
  state.tray[trayIdx] = null;
  state.score += shape.length * 10;

  // Clear full rows, cols, 3x3 blocks
  const rowsToClear = [], colsToClear = [], boxesToClear = [];
  for (let i = 0; i < 9; i++) {
    if (state.grid[i].every((v) => v === 1)) rowsToClear.push(i);
    if (state.grid.every((row) => row[i] === 1)) colsToClear.push(i);
  }
  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 3; bc++) {
      let full = true;
      for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) {
        if (state.grid[br * 3 + dr][bc * 3 + dc] === 0) full = false;
      }
      if (full) boxesToClear.push([br, bc]);
    }
  }
  const cleared = rowsToClear.length + colsToClear.length + boxesToClear.length;
  rowsToClear.forEach((rr) => state.grid[rr].fill(0));
  colsToClear.forEach((cc) => state.grid.forEach((row) => (row[cc] = 0)));
  boxesToClear.forEach(([br, bc]) => {
    for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) state.grid[br * 3 + dr][bc * 3 + dc] = 0;
  });
  if (cleared > 0) {
    state.combo += 1;
    state.score += cleared * 100 * state.combo;
  } else {
    state.combo = 0;
  }

  if (state.tray.every((p) => p === null)) state.tray = state._genTray();

  // Check if any remaining piece fits anywhere
  const anyFits = state.tray.some((sh) => {
    if (!sh) return false;
    for (let rr = 0; rr < 9; rr++) for (let cc = 0; cc < 9; cc++) {
      if (canPlaceWood(state.grid, sh, rr, cc)) return true;
    }
    return false;
  });
  if (!anyFits) state.finished = true;
  return { ok: true, cleared };
}

// === SUSUN KATA (Kamus Indonesia) ===
export const KATA_PUZZLES = [
  { letters: ['P','U','L','A','U'], answers: ['PULAU', 'LUPA', 'PALU', 'ULA', 'ALU'] },
  { letters: ['K','A','R','T','U'], answers: ['KARTU', 'RATU', 'URAT', 'TUA', 'AKU'] },
  { letters: ['M','E','N','A','N','G'], answers: ['MENANG', 'ENAM', 'NAMA', 'AGEN', 'MANG'] },
  { letters: ['B','I','N','T','A','N','G'], answers: ['BINTANG', 'TANG', 'NANTI', 'NIAT', 'BINA'] },
  { letters: ['S','A','N','T','A','I'], answers: ['SANTAI', 'ATAS', 'SAAT', 'NASI', 'TAS'] }
];

export function createSusunKataGame(seed = Date.now()) {
  const rng = createRng(seed);
  const puzzle = KATA_PUZZLES[Math.floor(rng() * KATA_PUZZLES.length)];
  return {
    type: 'susun_kata',
    letters: [...puzzle.letters],
    answers: puzzle.answers,
    found: [],
    score: 0,
    finished: false
  };
}

export function submitSusunKata(state, word) {
  const clean = String(word || '').trim().toUpperCase();
  if (!clean) return { ok: false, msg: 'Masukkan kata' };
  if (state.found.includes(clean)) return { ok: false, msg: 'Kata sudah ditemukan' };
  if (!state.answers.includes(clean)) return { ok: false, msg: 'Kata tidak ada di daftar' };
  state.found.push(clean);
  state.score += clean.length * 50;
  if (state.found.length >= state.answers.length) state.finished = true;
  return { ok: true, foundCount: state.found.length };
}

// === JAGOAN AYAM ===
export function createJagoanAyamGame(seed = Date.now()) {
  return {
    type: 'jagoan_ayam',
    playerHp: 100, aiHp: 100,
    playerStamina: 3, aiStamina: 3,
    round: 1,
    log: ['Pilih jurus: Patuk (Serang), Sayap (Tangkis), atau Jalu (Spesial)!'],
    finished: false, winner: null,
    rng: createRng(seed)
  };
}

export function playJagoanAyamRound(state, move) {
  if (state.finished) return state;
  const aiMoves = ['attack', 'defend', 'special'];
  const aiMove = state.aiStamina >= 2 ? aiMoves[Math.floor(state.rng() * 3)] : aiMoves[Math.floor(state.rng() * 2)];
  let pDmg = 0, aDmg = 0;

  if (move === 'special' && state.playerStamina >= 2) {
    state.playerStamina -= 2;
    pDmg = aiMove === 'defend' ? 15 : 35;
  } else if (move === 'attack') {
    state.playerStamina = Math.min(3, state.playerStamina + 1);
    pDmg = aiMove === 'defend' ? 5 : 20;
  } else {
    state.playerStamina = Math.min(3, state.playerStamina + 1);
  }

  if (aiMove === 'special' && state.aiStamina >= 2) {
    state.aiStamina -= 2;
    aDmg = move === 'defend' ? 12 : 32;
  } else if (aiMove === 'attack') {
    state.aiStamina = Math.min(3, state.aiStamina + 1);
    aDmg = move === 'defend' ? 4 : 18;
  } else {
    state.aiStamina = Math.min(3, state.aiStamina + 1);
  }

  state.aiHp = Math.max(0, state.aiHp - pDmg);
  state.playerHp = Math.max(0, state.playerHp - aDmg);
  state.log.unshift(`Ronde ${state.round}: Anda (${move}) -${aDmg} HP | AI (${aiMove}) -${pDmg} HP`);
  state.round += 1;

  if (state.aiHp === 0 || state.playerHp === 0) {
    state.finished = true;
    state.winner = state.playerHp >= state.aiHp ? 0 : 1;
  }
  return state;
}

// === CAT CAFE & MANCING SUPER ===
export function createCatCafeGame(seed = Date.now()) {
  const rng = createRng(seed);
  const menu = ['☕ Kopi', '🍰 Kue', '🍣 Ikan', '🥛 Susu'];
  const orders = [0, 1, 2].map(() => menu[Math.floor(rng() * menu.length)]);
  return { type: 'cat_cafe', menu, orders, served: 0, target: 8, score: 0, finished: false, rng };
}

export function serveCatCafeOrder(state, item) {
  if (state.finished) return { ok: false };
  if (state.orders[0] === item) {
    state.orders.shift();
    state.orders.push(state.menu[Math.floor(state.rng() * state.menu.length)]);
    state.served += 1;
    state.score += 120;
    if (state.served >= state.target) state.finished = true;
    return { ok: true, match: true };
  }
  state.score = Math.max(0, state.score - 30);
  return { ok: true, match: false };
}

export function createMancingGame(seed = Date.now()) {
  return {
    type: 'mancing',
    casts: 0,
    maxCasts: 5,
    score: 0,
    catches: [],
    finished: false,
    rng: createRng(seed)
  };
}

export function castMancing(state, timingPower) {
  if (state.finished) return null;
  state.casts += 1;
  const accuracy = 1 - Math.abs(0.5 - Math.max(0, Math.min(1, timingPower)));
  const roll = state.rng() * accuracy;
  let fish = { name: 'Ikan Kecil', pts: 50 };
  if (roll > 0.7) fish = { name: 'Arwana Emas', pts: 500 };
  else if (roll > 0.45) fish = { name: 'Kakap Merah', pts: 200 };
  else if (roll > 0.25) fish = { name: 'Nila Tropis', pts: 100 };
  state.score += fish.pts;
  state.catches.push(fish);
  if (state.casts >= state.maxCasts) state.finished = true;
  return fish;
}
