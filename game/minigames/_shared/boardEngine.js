import { createRng } from './dominoEngine.js';

// === LUDO (KLASIK, QUICK LUDO, LITE) ===
export function createLudoGame(variant = 'ludo', seed = Date.now()) {
  const tokenCount = variant === 'ludo_lite' ? 2 : 4;
  const startOut = variant === 'quick_ludo' ? 1 : 0;
  const players = [0, 1, 2, 3].map((p) => ({
    id: p,
    name: p === 0 ? 'Anda' : `AI ${p}`,
    tokens: Array.from({ length: tokenCount }, (_, i) => (i < startOut ? 0 : -1)) // -1=base, 0..50=track, 51..56=home, 57=done
  }));
  return {
    type: 'ludo',
    variant,
    players,
    turn: 0,
    dice: null,
    finished: false,
    winner: null,
    rng: createRng(seed),
    safeSquares: [0, 8, 13, 21, 26, 34, 39, 47]
  };
}

export function rollLudoDice(state) {
  state.dice = Math.floor(state.rng() * 6) + 1;
  return state.dice;
}

export function getValidLudoTokens(state, playerIdx) {
  const d = state.dice;
  if (!d) return [];
  const tokens = state.players[playerIdx].tokens;
  const valid = [];
  tokens.forEach((pos, idx) => {
    if (pos === -1 && d === 6) valid.push(idx);
    else if (pos >= 0 && pos + d <= 57) valid.push(idx);
  });
  return valid;
}

export function moveLudoToken(state, playerIdx, tokenIdx) {
  const d = state.dice;
  const p = state.players[playerIdx];
  const pos = p.tokens[tokenIdx];
  let extraTurn = d === 6;

  if (pos === -1) {
    if (d !== 6) return { ok: false };
    p.tokens[tokenIdx] = 0;
  } else {
    if (pos + d > 57) return { ok: false };
    p.tokens[tokenIdx] = pos + d;
    if (p.tokens[tokenIdx] === 57) extraTurn = true;
  }

  // Capture check on main track (0..50)
  const newPos = p.tokens[tokenIdx];
  if (newPos >= 0 && newPos <= 50) {
    const absPos = (newPos + playerIdx * 13) % 52;
    if (!state.safeSquares.includes(absPos)) {
      state.players.forEach((other, oIdx) => {
        if (oIdx === playerIdx) return;
        other.tokens.forEach((op, otIdx) => {
          if (op >= 0 && op <= 50 && (op + oIdx * 13) % 52 === absPos) {
            other.tokens[otIdx] = -1;
            extraTurn = true;
          }
        });
      });
    }
  }

  const winTarget = state.variant === 'quick_ludo' ? 2 : p.tokens.length;
  if (p.tokens.filter((t) => t === 57).length >= winTarget) {
    state.finished = true;
    state.winner = playerIdx;
  } else if (!extraTurn) {
    state.turn = (state.turn + 1) % 4;
  }
  state.dice = null;
  return { ok: true, extraTurn };
}

// === ULAR TANGGA ===
export const SNAKES_AND_LADDERS = {
  4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92, // Ladders
  27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 // Snakes
};

export function createUlarTanggaGame(seed = Date.now()) {
  return {
    type: 'ular_tangga',
    positions: [1, 1],
    turn: 0,
    lastRoll: null,
    eventText: 'Lempar dadu untuk memulai!',
    finished: false,
    winner: null,
    rng: createRng(seed)
  };
}

export function stepUlarTangga(state) {
  if (state.finished) return state;
  const roll = Math.floor(state.rng() * 6) + 1;
  state.lastRoll = roll;
  const p = state.turn;
  let next = state.positions[p] + roll;
  if (next > 100) next = 100 - (next - 100);
  let msg = `${p === 0 ? 'Anda' : 'AI'} melempar ${roll} -> petak ${next}`;
  if (SNAKES_AND_LADDERS[next]) {
    const dest = SNAKES_AND_LADDERS[next];
    msg += dest > next ? ` (Tangga naik ke ${dest}!)` : ` (Ular turun ke ${dest}!)`;
    next = dest;
  }
  state.positions[p] = next;
  state.eventText = msg;
  if (next === 100) {
    state.finished = true;
    state.winner = p;
  } else if (roll !== 6) {
    state.turn = 1 - p;
  }
  return state;
}

// === CONGKLAK (2x7 pits + 2 stores) ===
export function createCongklakGame() {
  // 0..6: Player pits, 7: Player store, 8..14: AI pits, 15: AI store
  const board = [7,7,7,7,7,7,7, 0, 7,7,7,7,7,7,7, 0];
  return { type: 'congklak', board, turn: 0, finished: false, winner: null, lastAction: 'Pilih lubang Anda (1-7)' };
}

export function playCongklakPit(state, pitIdx) {
  if (state.finished) return { ok: false };
  const isPlayer = state.turn === 0;
  if (isPlayer && (pitIdx < 0 || pitIdx > 6)) return { ok: false };
  if (!isPlayer && (pitIdx < 8 || pitIdx > 14)) return { ok: false };
  if (state.board[pitIdx] === 0) return { ok: false };

  let seeds = state.board[pitIdx];
  state.board[pitIdx] = 0;
  let cur = pitIdx;
  const oppStore = isPlayer ? 15 : 7;
  const ownStore = isPlayer ? 7 : 15;

  while (seeds > 0) {
    cur = (cur + 1) % 16;
    if (cur === oppStore) continue;
    state.board[cur] += 1;
    seeds -= 1;
  }

  let extraTurn = false;
  if (cur === ownStore) {
    extraTurn = true;
    state.lastAction = `${isPlayer ? 'Anda' : 'AI'} berhenti di lumbung — giliran lagi!`;
  } else {
    const isOwnPit = isPlayer ? (cur >= 0 && cur <= 6) : (cur >= 8 && cur <= 14);
    if (isOwnPit && state.board[cur] === 1) {
      const oppPit = 14 - cur;
      if (state.board[oppPit] > 0) {
        const captured = state.board[oppPit] + 1;
        state.board[oppPit] = 0;
        state.board[cur] = 0;
        state.board[ownStore] += captured;
        state.lastAction = `${isPlayer ? 'Anda' : 'AI'} menembak ${captured} biji!`;
      }
    }
  }

  // Check if either side is empty
  const pEmpty = state.board.slice(0, 7).every((v) => v === 0);
  const aiEmpty = state.board.slice(8, 15).every((v) => v === 0);
  if (pEmpty || aiEmpty) {
    for (let i = 0; i < 7; i++) { state.board[7] += state.board[i]; state.board[i] = 0; }
    for (let i = 8; i < 15; i++) { state.board[15] += state.board[i]; state.board[i] = 0; }
    state.finished = true;
    state.winner = state.board[7] >= state.board[15] ? 0 : 1;
  } else if (!extraTurn) {
    state.turn = 1 - state.turn;
  }
  return { ok: true, extraTurn };
}

// === SOS (6x6 grid) ===
export function createSosGame(size = 6) {
  return {
    type: 'sos',
    size,
    grid: Array.from({ length: size * size }, () => ''),
    turn: 0,
    scores: [0, 0],
    finished: false,
    winner: null
  };
}

export function playSosMove(state, idx, letter) {
  if (state.finished || state.grid[idx] !== '' || (letter !== 'S' && letter !== 'O')) return { ok: false };
  state.grid[idx] = letter;
  const N = state.size;
  const r = Math.floor(idx / N);
  const c = idx % N;
  const dirs = [[0,1],[1,0],[1,1],[1,-1]];
  let made = 0;
  const at = (rr, cc) => (rr >= 0 && rr < N && cc >= 0 && cc < N ? state.grid[rr * N + cc] : '');

  for (const [dr, dc] of dirs) {
    if (letter === 'O') {
      if (at(r - dr, c - dc) === 'S' && at(r + dr, c + dc) === 'S') made++;
    } else {
      if (at(r + dr, c + dc) === 'O' && at(r + 2 * dr, c + 2 * dc) === 'S') made++;
      if (at(r - dr, c - dc) === 'O' && at(r - 2 * dr, c - 2 * dc) === 'S') made++;
    }
  }
  state.scores[state.turn] += made;
  if (state.grid.every((v) => v !== '')) {
    state.finished = true;
    state.winner = state.scores[0] >= state.scores[1] ? 0 : 1;
  } else if (made === 0) {
    state.turn = 1 - state.turn;
  }
  return { ok: true, made };
}

// === SURAKARTA (6x6) ===
export function createSurakartaGame() {
  const board = Array.from({ length: 6 }, (_, r) =>
    Array.from({ length: 6 }, (_, c) => (r < 2 ? 1 : r >= 4 ? 0 : -1))
  );
  return { type: 'surakarta', board, turn: 0, finished: false, winner: null };
}

export function moveSurakartaPiece(state, r1, c1, r2, c2) {
  if (state.finished) return { ok: false };
  const p = state.turn;
  if (state.board[r1]?.[c1] !== p) return { ok: false };
  const target = state.board[r2]?.[c2];
  if (target === undefined || target === p) return { ok: false };

  const dr = Math.abs(r2 - r1);
  const dc = Math.abs(c2 - c1);
  const isStep = dr <= 1 && dc <= 1 && (dr + dc > 0) && target === -1;
  const isLoopCapture = target === 1 - p && (r1 === 1 || r1 === 4 || c1 === 1 || c1 === 4 || r2 === 1 || r2 === 4 || c2 === 1 || c2 === 4);

  if (!isStep && !isLoopCapture) return { ok: false };
  state.board[r2][c2] = p;
  state.board[r1][c1] = -1;

  let p0 = 0, p1 = 0;
  for (const row of state.board) for (const cell of row) { if (cell === 0) p0++; if (cell === 1) p1++; }
  if (p0 === 0 || p1 === 0) {
    state.finished = true;
    state.winner = p0 > 0 ? 0 : 1;
  } else {
    state.turn = 1 - p;
  }
  return { ok: true };
}

// === KAPAL PERANG (BATTLESHIP 8x8) ===
export function createBattleshipGame(seed = Date.now()) {
  const rng = createRng(seed);
  const placeShips = () => {
    const grid = Array.from({ length: 64 }, () => 0); // 0=empty,1=ship,2=miss,3=hit
    for (const len of [4, 3, 3, 2]) {
      let placed = false;
      while (!placed) {
        const horiz = rng() > 0.5;
        const r = Math.floor(rng() * (horiz ? 8 : 8 - len));
        const c = Math.floor(rng() * (horiz ? 8 - len : 8));
        const idxs = Array.from({ length: len }, (_, k) => (horiz ? r * 8 + c + k : (r + k) * 8 + c));
        if (idxs.every((i) => grid[i] === 0)) {
          idxs.forEach((i) => (grid[i] = 1));
          placed = true;
        }
      }
    }
    return grid;
  };
  return {
    type: 'battleship',
    playerGrid: placeShips(),
    aiGrid: placeShips(),
    turn: 0,
    finished: false,
    winner: null,
    rng
  };
}

export function fireBattleshipShot(state, idx) {
  if (state.finished || state.turn !== 0) return { ok: false };
  if (state.aiGrid[idx] >= 2) return { ok: false };
  const hit = state.aiGrid[idx] === 1;
  state.aiGrid[idx] = hit ? 3 : 2;
  if (!state.aiGrid.includes(1)) {
    state.finished = true;
    state.winner = 0;
    return { ok: true, hit };
  }
  // AI fires back
  const avail = [];
  state.playerGrid.forEach((v, i) => { if (v < 2) avail.push(i); });
  if (avail.length > 0) {
    const pick = avail[Math.floor(state.rng() * avail.length)];
    state.playerGrid[pick] = state.playerGrid[pick] === 1 ? 3 : 2;
    if (!state.playerGrid.includes(1)) {
      state.finished = true;
      state.winner = 1;
    }
  }
  return { ok: true, hit };
}

// === WILD CHESS (8x8) ===
export function createChessGame() {
  const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  const board = Array.from({ length: 8 }, (_, r) => {
    if (r === 0) return back.map((p) => 'b' + p);
    if (r === 1) return Array(8).fill('bp');
    if (r === 6) return Array(8).fill('wp');
    if (r === 7) return back.map((p) => 'w' + p);
    return Array(8).fill('');
  });
  return { type: 'chess', board, turn: 'w', finished: false, winner: null, wildCharges: 2 };
}

export function getChessMoves(board, r, c) {
  const piece = board[r][c];
  if (!piece) return [];
  const color = piece[0];
  const kind = piece[1];
  const moves = [];
  const addIfValid = (nr, nc) => {
    if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) return false;
    const t = board[nr][nc];
    if (!t) { moves.push([nr, nc]); return true; }
    if (t[0] !== color) moves.push([nr, nc]);
    return false;
  };
  if (kind === 'p') {
    const dir = color === 'w' ? -1 : 1;
    if (board[r + dir]?.[c] === '') {
      moves.push([r + dir, c]);
      if ((color === 'w' && r === 6 || color === 'b' && r === 1) && board[r + 2 * dir]?.[c] === '') {
        moves.push([r + 2 * dir, c]);
      }
    }
    for (const dc of [-1, 1]) {
      const t = board[r + dir]?.[c + dc];
      if (t && t[0] !== color) moves.push([r + dir, c + dc]);
    }
  } else if (kind === 'n') {
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) addIfValid(r + dr, c + dc);
  } else if (kind === 'k') {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) addIfValid(r + dr, c + dc);
  } else {
    const dirs = kind === 'r' ? [[1,0],[-1,0],[0,1],[0,-1]]
      : kind === 'b' ? [[1,1],[1,-1],[-1,1],[-1,-1]]
      : [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (addIfValid(nr, nc)) { nr += dr; nc += dc; }
    }
  }
  return moves;
}

export function moveChessPiece(state, r1, c1, r2, c2) {
  if (state.finished) return { ok: false };
  const piece = state.board[r1][c1];
  if (!piece || piece[0] !== state.turn) return { ok: false };
  const legal = getChessMoves(state.board, r1, c1);
  if (!legal.some(([lr, lc]) => lr === r2 && lc === c2)) return { ok: false };
  const captured = state.board[r2][c2];
  state.board[r2][c2] = piece[1] === 'p' && (r2 === 0 || r2 === 7) ? piece[0] + 'q' : piece;
  state.board[r1][c1] = '';
  if (captured[1] === 'k') {
    state.finished = true;
    state.winner = state.turn === 'w' ? 0 : 1;
  } else {
    state.turn = state.turn === 'w' ? 'b' : 'w';
  }
  return { ok: true };
}
