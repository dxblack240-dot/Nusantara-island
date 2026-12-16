import { createRng } from './dominoEngine.js';

export const SLOT_THEMES = {
  slot_duofuduocai: { symbols: ['🧧','🪙','🐢','⛵','💎','🀅'], wild: '🃏', scatter: '🔔', mult: 1.2 },
  slot_fafafa: { symbols: ['👴','🀄','🪙','🎋','🧨','💎'], wild: '🃏', scatter: '🧧', mult: 1.2 },
  slot_fafafa2: { symbols: ['🏮','👴','🪙','🐉','🎋','💎'], wild: '🃏', scatter: '🧧', mult: 1.3 },
  slot_5dragon: { symbols: ['🐉','🟡','🔴','🔵','🟢','🪙'], wild: '🐲', scatter: '🔮', mult: 1.3 },
  slot_rezeki: { symbols: ['💰','🪙','🌾','🏡','🐔','💎'], wild: '🌟', scatter: '🎁', mult: 1.2 },
  slot_panda: { symbols: ['🐼','🎋','🪙','🪷','🏮','💎'], wild: '🐾', scatter: '☯️', mult: 1.2 },
  slot_jinjibaoxi: { symbols: ['🐓','🪙','🍑','🏮','🎋','💎'], wild: '🌟', scatter: '🔔', mult: 1.2 },
  slot_777: { symbols: ['7️⃣','🍒','🍋','🍇','🍉','🔔'], wild: '⭐', scatter: '💎', mult: 1.5 },
  slot_dominowild: { symbols: ['🁡','🁣','🁩','🂓','🪙','💎'], wild: '🃏', scatter: '🎲', mult: 1.2 },
  slot_arowana: { symbols: ['🐟','🐠','🪙','🪷','💎','🌊'], wild: '🐉', scatter: '🔮', mult: 1.25 },
  slot_eyesfortune: { symbols: ['🧿','💎','🪙','🌙','⭐','🔮'], wild: '✨', scatter: '👁️', mult: 1.2 },
  slot_5lions: { symbols: ['🦁','🐉','🐢','🐟','🪙','💎'], wild: '👑', scatter: '☯️', mult: 1.3 },
  slot_superace: { symbols: ['🂡','🂮','🂭','🂫','🪙','💎'], wild: '🃏', scatter: '⭐', mult: 1.4 },
  slot_wildbandito: { symbols: ['🤠','🎸','💀','🥃','🪙','💎'], wild: '🔫', scatter: '🌵', mult: 1.35 },
  slot_aztec: { symbols: ['🗿','🌞','🐆','🐍','💎','🪙'], wild: '👑', scatter: '🏛️', mult: 1.4 },
  slot_fulushou: { symbols: ['🎋','🍑','🦌','🪙','🏮','💎'], wild: '🌟', scatter: '🧧', mult: 1.2 },
  slot_romax: { symbols: ['🏛️','🛡️','⚔️','🦁','👑','🍇'], wild: '🦅', scatter: '🏆', mult: 1.35 },
  slot_easterndragon: { symbols: ['🐲','🔥','🪙','🏮','💎','🎋'], wild: '🐉', scatter: '🔮', mult: 1.3 },
  slot_lavaloot: { symbols: ['🌋','🔥','💎','🪙','🪨','👑'], wild: '💥', scatter: '🌟', mult: 1.35 },
  slot_mahjongways: { symbols: ['🀄','🀅','🀆','🀇','🀐','🀙'], wild: '🌟', scatter: '🏮', mult: 1.4 },
  slot_luckyneko: { symbols: ['🐱','🍣','🏮','🪙','🔔','💎'], wild: '🐾', scatter: '🌸', mult: 1.35 },
  slot_hurricanehorse: { symbols: ['🐎','🌪️','🪙','🏆','💎','⭐'], wild: '⚡', scatter: '🔔', mult: 1.25 },
  slot_carnivalcow: { symbols: ['🐮','🎪','🎭','🪙','💎','🎉'], wild: '🌟', scatter: '🎁', mult: 1.25 },
  slot_midnighthunting: { symbols: ['🐺','🌙','🏹','🌲','💎','🪙'], wild: '🦊', scatter: '🔥', mult: 1.35 },
  slot_sibotakdesa: { symbols: ['🏡','🌾','🥥','🪙','🍌','💎'], wild: '⭐', scatter: '🎁', mult: 1.3 },
  slot_kingatlantis: { symbols: ['🔱','🧜','🐚','🐠','💎','🪙'], wild: '👑', scatter: '🔮', mult: 1.4 },
  slot_trainriches: { symbols: ['🚂','💰','💎','🧭','🎟️','🪙'], wild: '⭐', scatter: '🔔', mult: 1.35 },
  slot_mesinbuah: { symbols: ['🍒','🍋','🍉','🍇','7️⃣','🔔'], wild: '⭐', scatter: '💎', mult: 1.2 }
};

export function spinSlotMachine({ gameId, rows = 3, cols = 5, bet = 5000, mechanic = 'ways', seed = Date.now() }) {
  const theme = SLOT_THEMES[gameId] || SLOT_THEMES.slot_duofuduocai;
  const rng = createRng(seed);
  const pool = [...theme.symbols, ...theme.symbols, theme.wild, theme.scatter];

  const grid = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => pool[Math.floor(rng() * pool.length)])
  );

  let totalWin = 0;
  let scatterCount = 0;
  const winLines = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === theme.scatter) scatterCount++;
    }
  }

  // Evaluate horizontal lines & ways
  for (let r = 0; r < rows; r++) {
    const first = grid[r][0] === theme.wild ? grid[r][1] : grid[r][0];
    let match = 1;
    for (let c = 1; c < cols; c++) {
      if (grid[r][c] === first || grid[r][c] === theme.wild) match++;
      else break;
    }
    if (match >= 3 && first !== theme.scatter) {
      const payout = Math.round(bet * (match === 3 ? 1.5 : match === 4 ? 4 : 12) * theme.mult);
      totalWin += payout;
      winLines.push({ row: r, match, symbol: first, payout });
    }
  }

  // Cascade bonus simulation if mechanic === 'cascade' and won
  let cascadeBonus = 0;
  if (mechanic === 'cascade' && totalWin > 0) {
    cascadeBonus = Math.round(totalWin * 0.5);
    totalWin += cascadeBonus;
  }

  const freeSpins = scatterCount >= 3 ? scatterCount * 3 : 0;
  const winTier = totalWin >= bet * 10 ? 'MEGA WIN' : totalWin >= bet * 4 ? 'BIG WIN' : totalWin > 0 ? 'WIN' : '';

  return {
    grid,
    totalWin,
    cascadeBonus,
    freeSpins,
    winLines,
    winTier,
    scatterCount
  };
}
