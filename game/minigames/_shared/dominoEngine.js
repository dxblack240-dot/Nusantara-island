export function createRng(seed = Date.now()) {
  let s = seed >>> 0 || 123456789;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createDominoSet() {
  const tiles = [];
  let id = 0;
  for (let a = 0; a <= 6; a++) {
    for (let b = a; b <= 6; b++) {
      tiles.push({ id: id++, a, b, isDouble: a === b, pips: a + b });
    }
  }
  return tiles;
}

export function shuffle(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// === GAPLE / KAMAR BET ENGINE ===
export function createGapleGame({ bet = 5000, isBetMode = false, seed = Date.now() } = {}) {
  const rng = createRng(seed);
  const deck = shuffle(createDominoSet(), rng);
  const hands = [deck.slice(0, 7), deck.slice(7, 14), deck.slice(14, 21), deck.slice(21, 28)];
  let starter = 0;
  for (let p = 0; p < 4; p++) {
    if (hands[p].some((t) => t.a === 6 && t.b === 6)) {
      starter = p;
      break;
    }
  }
  return {
    type: 'gaple',
    isBetMode,
    bet,
    hands,
    board: [],
    leftEnd: null,
    rightEnd: null,
    turn: starter,
    passCount: 0,
    finished: false,
    winner: null,
    winReason: '',
    multiplier: 1,
    log: [`Pemain ${starter === 0 ? 'Anda' : 'AI ' + starter} memulai ronde.`]
  };
}

export function getValidGapleMoves(state, playerIdx) {
  const hand = state.hands[playerIdx];
  if (state.board.length === 0) {
    return hand.map((t) => ({ tile: t, side: 'left' }));
  }
  const moves = [];
  for (const t of hand) {
    if (t.a === state.leftEnd || t.b === state.leftEnd) {
      moves.push({ tile: t, side: 'left' });
    }
    if (state.leftEnd !== state.rightEnd && (t.a === state.rightEnd || t.b === state.rightEnd)) {
      moves.push({ tile: t, side: 'right' });
    }
  }
  return moves;
}

export function playGapleTile(state, playerIdx, tileId, side = 'left') {
  if (state.finished || state.turn !== playerIdx) return { ok: false, error: 'Bukan giliran Anda' };
  const hand = state.hands[playerIdx];
  const idx = hand.findIndex((t) => t.id === tileId);
  if (idx === -1) return { ok: false, error: 'Kartu tidak ada' };
  const tile = hand[idx];

  if (state.board.length === 0) {
    hand.splice(idx, 1);
    state.board.push({ ...tile, left: tile.a, right: tile.b });
    state.leftEnd = tile.a;
    state.rightEnd = tile.b;
  } else if (side === 'left') {
    if (tile.b === state.leftEnd) {
      hand.splice(idx, 1);
      state.board.unshift({ ...tile, left: tile.a, right: tile.b });
      state.leftEnd = tile.a;
    } else if (tile.a === state.leftEnd) {
      hand.splice(idx, 1);
      state.board.unshift({ ...tile, left: tile.b, right: tile.a });
      state.leftEnd = tile.b;
    } else {
      return { ok: false, error: 'Kartu tidak cocok di ujung kiri' };
    }
  } else {
    if (tile.a === state.rightEnd) {
      hand.splice(idx, 1);
      state.board.push({ ...tile, left: tile.a, right: tile.b });
      state.rightEnd = tile.b;
    } else if (tile.b === state.rightEnd) {
      hand.splice(idx, 1);
      state.board.push({ ...tile, left: tile.b, right: tile.a });
      state.rightEnd = tile.a;
    } else {
      return { ok: false, error: 'Kartu tidak cocok di ujung kanan' };
    }
  }

  state.passCount = 0;
  state.log.unshift(`${playerIdx === 0 ? 'Anda' : 'AI ' + playerIdx} pasang [${tile.a}|${tile.b}]`);

  if (hand.length === 0) {
    state.finished = true;
    state.winner = playerIdx;
    state.multiplier = tile.isDouble ? (state.isBetMode ? 3 : 2) : 1;
    state.winReason = tile.isDouble ? 'Kartu habis (Balak Penutup!)' : 'Kartu habis duluan';
    return { ok: true };
  }

  state.turn = (state.turn + 1) % 4;
  return { ok: true };
}

export function passGapleTurn(state, playerIdx) {
  if (state.finished || state.turn !== playerIdx) return { ok: false, error: 'Bukan giliran Anda' };
  if (getValidGapleMoves(state, playerIdx).length > 0) {
    return { ok: false, error: 'Masih ada kartu yang bisa dimainkan' };
  }
  state.passCount += 1;
  state.log.unshift(`${playerIdx === 0 ? 'Anda' : 'AI ' + playerIdx} Lewat.`);
  if (state.passCount >= 4) {
    // Deadlock: lowest total pips wins
    const totals = state.hands.map((h) => h.reduce((acc, t) => acc + t.pips, 0));
    let best = 0;
    for (let i = 1; i < 4; i++) {
      if (totals[i] < totals[best]) best = i;
    }
    state.finished = true;
    state.winner = best;
    state.winReason = `Meja terkunci (Gaple)! Total titik terkecil: ${totals[best]}`;
    return { ok: true };
  }
  state.turn = (state.turn + 1) % 4;
  return { ok: true };
}

export function chooseAiGapleMove(state, aiIdx) {
  const moves = getValidGapleMoves(state, aiIdx);
  if (moves.length === 0) return null;
  moves.sort((m1, m2) => m2.tile.pips - m1.tile.pips);
  return moves[0];
}

// === QIUQIU / BONUS QQ / BANDAR QQ / 5 KARTU ===
export function evaluateQiuQiuHand(tiles) {
  if (tiles.length === 4) {
    const totalPips = tiles.reduce((s, t) => s + t.pips, 0);
    if (tiles.every((t) => t.pips === 6)) return { rank: 6, label: 'Enam Dewa', pair1: 9, pair2: 9, bonus: 4 };
    if (tiles.every((t) => t.isDouble)) return { rank: 5, label: 'Kartu Kembar', pair1: 9, pair2: 9, bonus: 3 };
    if (totalPips >= 39) return { rank: 4, label: 'Murni Besar', pair1: 9, pair2: 9, bonus: 2 };
    if (totalPips <= 9) return { rank: 3, label: 'Murni Kecil', pair1: 9, pair2: 9, bonus: 2 };
  }
  // Best 2 pairs from 4 (or best 4 out of 5 for 5-card variant)
  let best = { rank: 1, label: '0-0', pair1: 0, pair2: 0, bonus: 1 };
  const combos = tiles.length === 5
    ? [[0,1,2,3],[0,1,2,4],[0,1,3,4],[0,2,3,4],[1,2,3,4]]
    : [[0,1,2,3]];
  for (const c of combos) {
    const sub = c.map((i) => tiles[i]);
    const pairings = [
      [[sub[0], sub[1]], [sub[2], sub[3]]],
      [[sub[0], sub[2]], [sub[1], sub[3]]],
      [[sub[0], sub[3]], [sub[1], sub[2]]]
    ];
    for (const [g1, g2] of pairings) {
      const p1 = (g1[0].pips + g1[1].pips) % 10;
      const p2 = (g2[0].pips + g2[1].pips) % 10;
      const hi = Math.max(p1, p2);
      const lo = Math.min(p1, p2);
      const rank = hi === 9 && lo === 9 ? 2 : 1;
      const score = rank * 100 + hi * 10 + lo;
      const bestScore = best.rank * 100 + best.pair1 * 10 + best.pair2;
      if (score > bestScore) {
        best = {
          rank,
          label: hi === 9 && lo === 9 ? 'QiuQiu (9-9)' : `${hi}-${lo}`,
          pair1: hi,
          pair2: lo,
          bonus: hi === 9 && lo === 9 ? 2 : 1
        };
      }
    }
  }
  return best;
}

export function createQiuQiuGame({ variant = 'qiuqiu', bet = 5000, seed = Date.now() } = {}) {
  const rng = createRng(seed);
  const deck = shuffle(createDominoSet(), rng);
  const cardCount = variant === 'five_card' ? 5 : 4;
  const players = [
    { name: 'Anda', hand: deck.slice(0, cardCount), folded: false, bet },
    { name: variant === 'bandar_qq' ? 'Bandar AI' : 'AI 1', hand: deck.slice(cardCount, cardCount * 2), folded: false, bet },
    { name: 'AI 2', hand: deck.slice(cardCount * 2, cardCount * 3), folded: false, bet },
    { name: 'AI 3', hand: deck.slice(cardCount * 3, cardCount * 4), folded: false, bet }
  ];
  return {
    type: 'qiuqiu',
    variant,
    bet,
    pot: bet * 4,
    phase: 'betting', // betting -> showdown
    players,
    revealed: 3,
    finished: false,
    winner: null,
    results: []
  };
}

export function resolveQiuQiuAction(state, action, raiseAmount = 0) {
  if (state.finished) return state;
  if (action === 'fold') {
    state.players[0].folded = true;
  } else if (action === 'raise' && raiseAmount > 0) {
    state.players[0].bet += raiseAmount;
    state.pot += raiseAmount * 2;
  }
  state.revealed = state.players[0].hand.length;
  state.phase = 'showdown';
  state.finished = true;

  state.results = state.players.map((p, idx) => ({
    idx,
    name: p.name,
    folded: p.folded,
    eval: evaluateQiuQiuHand(p.hand)
  }));

  const active = state.results.filter((r) => !r.folded);
  active.sort((a, b) => {
    const sa = a.eval.rank * 1000 + a.eval.pair1 * 10 + a.eval.pair2;
    const sb = b.eval.rank * 1000 + b.eval.pair1 * 10 + b.eval.pair2;
    return sb - sa;
  });
  state.winner = active.length > 0 ? active[0].idx : 1;
  return state;
}
