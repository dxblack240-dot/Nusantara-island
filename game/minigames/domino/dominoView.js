import {
  createGapleGame, getValidGapleMoves, playGapleTile, passGapleTurn, chooseAiGapleMove,
  createQiuQiuGame, resolveQiuQiuAction, evaluateQiuQiuHand
} from '../_shared/dominoEngine.js';

export function mountDominoGame({ container, game, bet, currency, audio, onFinish }) {
  const isGaple = game.variant === 'gaple' || game.variant === 'gaple_bet';
  let state = isGaple
    ? createGapleGame({ bet, isBetMode: game.variant === 'gaple_bet' })
    : createQiuQiuGame({ variant: game.variant, bet });

  let aiTimer = null;

  function renderDominoTile(a, b, horizontal = false, clickable = false, highlight = false) {
    return `<div class="domino-tile ${horizontal ? 'horiz' : ''} ${clickable ? 'clickable' : ''} ${highlight ? 'valid' : ''}">
      <span class="pip-half">${a}</span>
      <span class="pip-div"></span>
      <span class="pip-half">${b}</span>
    </div>`;
  }

  function render() {
    if (isGaple) {
      const validMoves = state.turn === 0 && !state.finished ? getValidGapleMoves(state, 0) : [];
      const validIds = new Set(validMoves.map((m) => m.tile.id));
      container.innerHTML = `
        <div class="arena-table">
          <div class="arena-top-info">
            <span>🤖 AI 1: ${state.hands[1].length} kartu</span>
            <span>🤖 AI 2: ${state.hands[2].length} kartu</span>
            <span>🤖 AI 3: ${state.hands[3].length} kartu</span>
            <span>Giliran: <b>${state.turn === 0 ? 'ANDA' : 'AI ' + state.turn}</b></span>
          </div>
          <div class="domino-board-scroll">
            ${state.board.length === 0 ? '<div class="muted">Meja kosong — pasang kartu pertama</div>' :
              state.board.map((t) => renderDominoTile(t.left, t.right, true)).join('')}
          </div>
          <div class="arena-log">${state.log.slice(0, 2).join(' • ')}</div>
          <div class="hand-tray" id="domino-hand">
            ${state.hands[0].map((t) => `
              <button class="tile-btn ${validIds.has(t.id) ? 'valid-btn' : ''}" data-id="${t.id}" ${state.turn !== 0 || !validIds.has(t.id) ? 'disabled' : ''}>
                ${renderDominoTile(t.a, t.b, false, validIds.has(t.id), validIds.has(t.id))}
              </button>
            `).join('')}
          </div>
          <div class="arena-controls">
            ${state.turn === 0 && validMoves.length === 0 && !state.finished
              ? `<button class="btn btn-warn" id="btn-pass">Lewat (Pass)</button>` : ''}
            ${state.board.length > 0 ? `<span class="badge">Ujung Kiri: ${state.leftEnd} | Kanan: ${state.rightEnd}</span>` : ''}
          </div>
        </div>
      `;

      container.querySelectorAll('.tile-btn').forEach((btn) => {
        btn.onclick = () => {
          const id = Number(btn.dataset.id);
          const moves = validMoves.filter((m) => m.tile.id === id);
          if (moves.length === 0) return;
          audio.playSfx('domino');
          playGapleTile(state, 0, id, moves[0].side);
          checkEndOrAi();
          render();
        };
      });
      const passBtn = container.querySelector('#btn-pass');
      if (passBtn) {
        passBtn.onclick = () => {
          audio.playSfx('click');
          passGapleTurn(state, 0);
          checkEndOrAi();
          render();
        };
      }
    } else {
      // QiuQiu / Bonus QQ / 5 Kartu / Bandar QQ
      const p0 = state.players[0];
      const eval0 = evaluateQiuQiuHand(p0.hand);
      container.innerHTML = `
        <div class="arena-table">
          <div class="arena-top-info">
            <span>Pot Meja: <b>${state.pot.toLocaleString()} ${currency === 'hCoins' ? 'H-Koin' : 'Koin'}</b></span>
            <span>Mode: <b>${game.name}</b></span>
          </div>
          <div class="qq-players">
            ${state.players.map((pl, idx) => `
              <div class="qq-seat ${state.winner === idx ? 'winner-seat' : ''}">
                <div class="qq-name">${pl.name} ${pl.folded ? '(Fold)' : ''}</div>
                <div class="qq-cards">
                  ${pl.hand.map((t) => state.phase === 'showdown' || idx === 0
                    ? renderDominoTile(t.a, t.b, false)
                    : '<div class="domino-tile back">?</div>').join('')}
                </div>
                ${state.phase === 'showdown' && state.results[idx]
                  ? `<div class="badge">${state.results[idx].eval.label}</div>` : ''}
              </div>
            `).join('')}
          </div>
          <div class="arena-controls">
            ${!state.finished ? `
              <span class="badge">Nilai Anda: ${eval0.label}</span>
              <button class="btn btn-primary" id="qq-check">Cek / Buka</button>
              <button class="btn btn-accent" id="qq-raise">Naik (+${bet.toLocaleString()})</button>
              <button class="btn btn-danger" id="qq-fold">Tutup (Fold)</button>
            ` : `<span class="badge">${state.winner === 0 ? 'Anda Menang!' : state.players[state.winner].name + ' Menang!'}</span>`}
          </div>
        </div>
      `;

      const finishQQ = (action, raise = 0) => {
        audio.playSfx('domino');
        resolveQiuQiuAction(state, action, raise);
        render();
        setTimeout(() => {
          const won = state.winner === 0;
          const mult = state.results[0]?.eval?.bonus || 1;
          const net = won ? (state.pot - state.players[0].bet) * mult : -state.players[0].bet;
          onFinish({ won, coinDelta: net, summary: `${state.results[0].eval.label} vs meja` });
        }, 1200);
      };
      const chk = container.querySelector('#qq-check');
      const rse = container.querySelector('#qq-raise');
      const fld = container.querySelector('#qq-fold');
      if (chk) chk.onclick = () => finishQQ('check', 0);
      if (rse) rse.onclick = () => finishQQ('raise', bet);
      if (fld) fld.onclick = () => finishQQ('fold', 0);
    }
  }

  function checkEndOrAi() {
    if (state.finished) {
      const won = state.winner === 0;
      const delta = won ? bet * 3 * state.multiplier : -bet;
      setTimeout(() => onFinish({ won, coinDelta: delta, summary: state.winReason }), 600);
      return;
    }
    if (state.turn !== 0) {
      aiTimer = setTimeout(() => {
        const mv = chooseAiGapleMove(state, state.turn);
        if (mv) {
          audio.playSfx('domino');
          playGapleTile(state, state.turn, mv.tile.id, mv.side);
        } else {
          passGapleTurn(state, state.turn);
        }
        checkEndOrAi();
        render();
      }, 450);
    }
  }

  render();
  if (isGaple && state.turn !== 0) checkEndOrAi();

  return () => { if (aiTimer) clearTimeout(aiTimer); };
}
