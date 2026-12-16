import { createRng, shuffle } from './dominoEngine.js';

export const SUITS = ['♠', '♥', '♣', '♦'];
export const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // 11=J,12=Q,13=K,14=A

export function rankLabel(r) {
  if (r === 14) return 'A';
  if (r === 13) return 'K';
  if (r === 12) return 'Q';
  if (r === 11) return 'J';
  if (r === 0) return 'JOKER';
  return String(r);
}

export function createStandardDeck(shortDeck = false) {
  const deck = [];
  let id = 0;
  const minRank = shortDeck ? 6 : 2;
  for (const suit of SUITS) {
    for (let rank = minRank; rank <= 14; rank++) {
      deck.push({ id: id++, suit, rank, label: `${rankLabel(rank)}${suit}` });
    }
  }
  return deck;
}

// === POKER 5-CARD EVALUATOR (Standard & 6+ Short Deck) ===
export function evaluate5CardPoker(cards, shortDeck = false) {
  const ranks = cards.map((c) => c.rank).sort((a, b) => b - a);
  const suits = cards.map((c) => c.suit);
  const isFlush = suits.every((s) => s === suits[0]);

  const counts = {};
  for (const r of ranks) counts[r] = (counts[r] || 0) + 1;
  const groups = Object.entries(counts)
    .map(([r, c]) => ({ rank: Number(r), count: c }))
    .sort((a, b) => b.count - a.count || b.rank - a.rank);

  const unique = [...new Set(ranks)];
  let isStraight = false;
  let highStraight = unique[0];
  if (unique.length === 5) {
    if (unique[0] - unique[4] === 4) {
      isStraight = true;
    } else if (!shortDeck && unique.join(',') === '14,5,4,3,2') {
      isStraight = true;
      highStraight = 5;
    } else if (shortDeck && unique.join(',') === '14,9,8,7,6') {
      isStraight = true;
      highStraight = 9;
    }
  }

  let cat = 0;
  let name = 'High Card';
  if (isFlush && isStraight) {
    cat = highStraight === 14 ? 9 : 8;
    name = highStraight === 14 ? 'Royal Flush' : 'Straight Flush';
  } else if (groups[0].count === 4) {
    cat = 7;
    name = 'Four of a Kind';
  } else if (groups[0].count === 3 && groups[1].count === 2) {
    cat = shortDeck ? 5 : 6; // In 6+ Short Deck, Flush > Full House
    name = 'Full House';
  } else if (isFlush) {
    cat = shortDeck ? 6 : 5;
    name = 'Flush';
  } else if (isStraight) {
    cat = 4;
    name = 'Straight';
  } else if (groups[0].count === 3) {
    cat = 3;
    name = 'Three of a Kind';
  } else if (groups[0].count === 2 && groups[1].count === 2) {
    cat = 2;
    name = 'Two Pair';
  } else if (groups[0].count === 2) {
    cat = 1;
    name = 'One Pair';
  }

  const tieScore = groups.reduce((acc, g) => acc * 15 + g.rank, cat * 1000000);
  return { category: cat, name, score: tieScore };
}

export function bestPokerHand(cards, shortDeck = false) {
  if (cards.length === 5) return evaluate5CardPoker(cards, shortDeck);
  let best = { category: -1, name: '', score: -1 };
  const n = cards.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      for (let k = j + 1; k < n; k++) {
        for (let l = k + 1; l < n; l++) {
          for (let m = l + 1; m < n; m++) {
            const ev = evaluate5CardPoker([cards[i], cards[j], cards[k], cards[l], cards[m]], shortDeck);
            if (ev.score > best.score) best = ev;
          }
        }
      }
    }
  }
  return best;
}

// === SAMGONG (3-card, target 30) ===
export function evaluateSamgong(cards) {
  const total = cards.reduce((sum, c) => {
    if (c.rank === 14) return sum + 1;
    if (c.rank >= 10) return sum + 10;
    return sum + c.rank;
  }, 0);
  const isPureSamgong = cards.every((c) => c.rank >= 11 && c.rank <= 13);
  return { total, bust: total > 30, isPureSamgong };
}

// === CAPSA BANTING (BIG 2) ===
export function big2Value(card) {
  const rankOrder = card.rank === 2 ? 15 : card.rank; // 2 is highest
  const suitOrder = { '♠': 4, '♥': 3, '♣': 2, '♦': 1 }[card.suit] || 0;
  return rankOrder * 10 + suitOrder;
}

export function classifyCapsaBantingPlay(cards) {
  if (cards.length === 1) return { type: 'single', power: big2Value(cards[0]), count: 1 };
  if (cards.length === 2 && cards[0].rank === cards[1].rank) {
    return { type: 'pair', power: Math.max(big2Value(cards[0]), big2Value(cards[1])), count: 2 };
  }
  if (cards.length === 3 && cards[0].rank === cards[1].rank && cards[1].rank === cards[2].rank) {
    return { type: 'triple', power: Math.max(...cards.map(big2Value)), count: 3 };
  }
  if (cards.length === 5) {
    const ev = evaluate5CardPoker(cards, false);
    if (ev.category >= 4) return { type: ev.name, power: ev.score, count: 5 };
  }
  return null;
}

// === REMI / GIN RUMMY MELD FINDER ===
export function calculateDeadwood(hand, wildRank = null) {
  const sorted = [...hand].sort((a, b) => a.rank - b.rank);
  const used = new Set();
  const melds = [];

  // Find sets of 3+ same rank
  const byRank = {};
  for (const c of sorted) {
    if (wildRank && c.rank === wildRank) continue;
    byRank[c.rank] = byRank[c.rank] || [];
    byRank[c.rank].push(c);
  }
  for (const group of Object.values(byRank)) {
    if (group.length >= 3) {
      melds.push(group);
      group.forEach((c) => used.add(c.id));
    }
  }

  // Find runs of 3+ same suit
  for (const suit of SUITS) {
    const suited = sorted.filter((c) => c.suit === suit && !used.has(c.id));
    let run = [];
    for (const c of suited) {
      if (run.length === 0 || c.rank === run[run.length - 1].rank + 1) {
        run.push(c);
      } else {
        if (run.length >= 3) {
          melds.push(run);
          run.forEach((x) => used.add(x.id));
        }
        run = [c];
      }
    }
    if (run.length >= 3) {
      melds.push(run);
      run.forEach((x) => used.add(x.id));
    }
  }

  const deadwoodCards = sorted.filter((c) => !used.has(c.id) && c.rank !== wildRank);
  const deadwood = deadwoodCards.reduce((s, c) => s + Math.min(10, c.rank === 14 ? 1 : c.rank), 0);
  return { melds, deadwoodCards, deadwood };
}

// === VIDEO POKER PAYTABLE ===
export function evaluateVideoPoker(cards) {
  const ev = evaluate5CardPoker(cards, false);
  const pairs = {};
  cards.forEach((c) => (pairs[c.rank] = (pairs[c.rank] || 0) + 1));
  const hasJacksOrBetter = Object.entries(pairs).some(([r, cnt]) => cnt === 2 && Number(r) >= 11);
  const multMap = { 9: 250, 8: 50, 7: 25, 6: 9, 5: 6, 4: 4, 3: 3, 2: 2 };
  const mult = ev.category >= 2 ? multMap[ev.category] : hasJacksOrBetter ? 1 : 0;
  return { name: ev.category === 1 && hasJacksOrBetter ? 'Jacks or Better' : ev.name, multiplier: mult };
}

// === GENERIC CARD SESSION CREATOR FOR ALL 18 CARD VARIANTS ===
export function createCardMatch(variant, bet = 5000, seed = Date.now()) {
  const rng = createRng(seed);
  const isShort = variant === 'texas_6plus';
  let deck = shuffle(createStandardDeck(isShort), rng);

  if (variant === 'kartu_setan') {
    deck.push({ id: 999, suit: '👹', rank: 0, label: 'SETAN' });
    deck = shuffle(deck, rng);
  }

  return {
    type: 'card',
    variant,
    bet,
    deck,
    rng
  };
}
