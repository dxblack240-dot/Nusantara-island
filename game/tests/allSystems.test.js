import test from 'node:test';
import assert from 'node:assert/strict';

import { EventBus } from '../core/EventBus.js';
import { SaveManager, createMemoryStorage } from '../core/SaveManager.js';
import { EconomyManager } from '../core/EconomyManager.js';
import { ProfileManager } from '../core/ProfileManager.js';
import { GAME_CATALOG } from '../core/GameCatalog.js';

import {
  createDominoSet, createGapleGame, getValidGapleMoves, playGapleTile,
  evaluateQiuQiuHand, createQiuQiuGame, resolveQiuQiuAction
} from '../minigames/_shared/dominoEngine.js';
import {
  createStandardDeck, evaluate5CardPoker, evaluateSamgong,
  classifyCapsaBantingPlay, calculateDeadwood, evaluateVideoPoker
} from '../minigames/_shared/cardEngine.js';
import {
  createLudoGame, rollLudoDice, moveLudoToken,
  createUlarTanggaGame, stepUlarTangga,
  createCongklakGame, playCongklakPit,
  createSosGame, playSosMove,
  createSurakartaGame, moveSurakartaPiece,
  createBattleshipGame, fireBattleshipShot,
  createChessGame, moveChessPiece
} from '../minigames/_shared/boardEngine.js';
import { createPhysicsTable, shootCueBall, stepPhysics } from '../minigames/_shared/physics2dEngine.js';
import {
  createWoodGame, placeWoodPiece,
  createSusunKataGame, submitSusunKata,
  createJagoanAyamGame, playJagoanAyamRound,
  createCatCafeGame, serveCatCafeOrder,
  createMancingGame, castMancing
} from '../minigames/_shared/puzzleCasualEngine.js';
import { spinSlotMachine } from '../minigames/_shared/slotEngine.js';

test('Catalog contains all 69 identified mini-games across 4 categories', () => {
  assert.equal(GAME_CATALOG.length, 69);
  const validEngines = new Set(['domino', 'card', 'board', 'physics', 'puzzle', 'slot']);
  for (const g of GAME_CATALOG) {
    assert.ok(validEngines.has(g.engine), `Invalid engine for ${g.id}`);
  }
});

test('Core: SaveManager, EconomyManager anti-duplication, and ProfileManager XP', () => {
  const bus = new EventBus();
  const save = new SaveManager(createMemoryStorage());
  const state = save.load();
  const econ = new EconomyManager(state, bus, save);
  const prof = new ProfileManager(state, bus, save);

  const loginRes = prof.login('BudiNusantara');
  assert.equal(loginRes.ok, true);

  const d1 = econ.claimDailyBonus('2026-12-16');
  assert.equal(d1.ok, true);
  const d2 = econ.claimDailyBonus('2026-12-16');
  assert.equal(d2.ok, false);

  const buyRes = econ.buyShopItem('frame_gold');
  assert.equal(buyRes.ok, true);
  assert.ok(state.decorations.ownedFrames.includes('frame_gold'));

  prof.recordMatch({ gameId: 'domino_gaple', gameName: 'Domino Gaple', category: 'domino', won: true, coinDelta: 10000 });
  assert.equal(state.stats.gamesPlayed, 1);
  assert.equal(state.stats.gamesWon, 1);
});

test('Domino Engine: 28 tiles, Gaple move, QiuQiu special hands', () => {
  assert.equal(createDominoSet().length, 28);
  const g = createGapleGame({ seed: 42 });
  const moves = getValidGapleMoves(g, g.turn);
  assert.ok(moves.length > 0);
  const playRes = playGapleTile(g, g.turn, moves[0].tile.id, moves[0].side);
  assert.equal(playRes.ok, true);
  assert.equal(g.board.length, 1);

  const sixDevil = evaluateQiuQiuHand([
    { a: 0, b: 6, pips: 6, isDouble: false },
    { a: 1, b: 5, pips: 6, isDouble: false },
    { a: 2, b: 4, pips: 6, isDouble: false },
    { a: 3, b: 3, pips: 6, isDouble: true }
  ]);
  assert.equal(sixDevil.label, 'Enam Dewa');

  const qq = createQiuQiuGame({ seed: 99 });
  resolveQiuQiuAction(qq, 'check');
  assert.equal(qq.finished, true);
});

test('Card Engine: Poker, 6+ Short Deck, Samgong, Capsa Banting, Remi, Video Poker', () => {
  assert.equal(createStandardDeck(false).length, 52);
  assert.equal(createStandardDeck(true).length, 36);

  const rf = evaluate5CardPoker([
    { suit: '♠', rank: 14 }, { suit: '♠', rank: 13 }, { suit: '♠', rank: 12 },
    { suit: '♠', rank: 11 }, { suit: '♠', rank: 10 }
  ]);
  assert.equal(rf.name, 'Royal Flush');

  const sg = evaluateSamgong([{ rank: 13 }, { rank: 12 }, { rank: 11 }]);
  assert.equal(sg.total, 30);
  assert.equal(sg.isPureSamgong, true);

  const b2 = classifyCapsaBantingPlay([{ suit: '♠', rank: 2 }]);
  assert.equal(b2.type, 'single');
  assert.ok(b2.power > 140);

  const remi = calculateDeadwood([
    { id: 1, suit: '♠', rank: 7 }, { id: 2, suit: '♥', rank: 7 }, { id: 3, suit: '♣', rank: 7 },
    { id: 4, suit: '♦', rank: 4 }
  ]);
  assert.equal(remi.melds.length, 1);
  assert.equal(remi.deadwood, 4);

  const vp = evaluateVideoPoker([
    { suit: '♠', rank: 11 }, { suit: '♥', rank: 11 }, { suit: '♣', rank: 4 },
    { suit: '♦', rank: 7 }, { suit: '♠', rank: 9 }
  ]);
  assert.equal(vp.multiplier, 1);
});

test('Board & Physics Engines: Ludo, Ular Tangga, Congklak, SOS, Surakarta, Battleship, Chess, Physics2D', () => {
  const ludo = createLudoGame('quick_ludo', 10);
  ludo.dice = 4;
  assert.equal(moveLudoToken(ludo, 0, 0).ok, true);

  const ut = createUlarTanggaGame(10);
  stepUlarTangga(ut);
  assert.ok(ut.positions[0] >= 1);

  const cong = createCongklakGame();
  assert.equal(playCongklakPit(cong, 0).ok, true);

  const sos = createSosGame(6);
  playSosMove(sos, 0, 'S');
  sos.turn = 0;
  playSosMove(sos, 1, 'O');
  sos.turn = 0;
  const sosRes = playSosMove(sos, 2, 'S');
  assert.equal(sosRes.made, 1);

  const sura = createSurakartaGame();
  assert.equal(moveSurakartaPiece(sura, 4, 0, 3, 0).ok, true);

  const bs = createBattleshipGame(7);
  assert.equal(fireBattleshipShot(bs, 0).ok, true);

  const chess = createChessGame();
  assert.equal(moveChessPiece(chess, 6, 4, 4, 4).ok, true);

  const table = createPhysicsTable('8ball');
  shootCueBall(table, 600, 0);
  for (let i = 0; i < 60; i++) stepPhysics(table, 1 / 60);
  assert.equal(table.shots, 1);
});

test('Puzzle & All 28 Slot Themes run cleanly', () => {
  const wood = createWoodGame(5);
  assert.equal(placeWoodPiece(wood, 0, 0, 0).ok, true);

  const kata = createSusunKataGame(1);
  assert.equal(submitSusunKata(kata, kata.answers[0]).ok, true);

  const ayam = createJagoanAyamGame(1);
  playJagoanAyamRound(ayam, 'attack');
  assert.equal(ayam.round, 2);

  const cafe = createCatCafeGame(1);
  assert.equal(serveCatCafeOrder(cafe, cafe.orders[0]).match, true);

  const manc = createMancingGame(1);
  assert.ok(castMancing(manc, 0.5).pts >= 50);

  const slots = GAME_CATALOG.filter((g) => g.engine === 'slot');
  assert.equal(slots.length, 28);
  for (const s of slots) {
    const res = spinSlotMachine({ gameId: s.variant, rows: s.rows, cols: s.cols, mechanic: s.mechanic, seed: 777 });
    assert.equal(res.grid.length, s.rows);
    assert.equal(res.grid[0].length, s.cols);
  }
});
