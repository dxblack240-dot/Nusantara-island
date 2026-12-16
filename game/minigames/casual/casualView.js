import {
  createLudoGame, rollLudoDice, getValidLudoTokens, moveLudoToken,
  createUlarTanggaGame, stepUlarTangga, SNAKES_AND_LADDERS,
  createCongklakGame, playCongklakPit,
  createSosGame, playSosMove,
  createSurakartaGame, moveSurakartaPiece,
  createBattleshipGame, fireBattleshipShot,
  createChessGame, getChessMoves, moveChessPiece
} from '../_shared/boardEngine.js';
import { createPhysicsTable, shootCueBall, stepPhysics } from '../_shared/physics2dEngine.js';
import {
  createWoodGame, placeWoodPiece,
  createSusunKataGame, submitSusunKata,
  createJagoanAyamGame, playJagoanAyamRound,
  createCatCafeGame, serveCatCafeOrder,
  createMancingGame, castMancing
} from '../_shared/puzzleCasualEngine.js';

export function mountCasualGame({ container, game, bet, audio, onFinish }) {
  const v = game.variant;
  if (['ludo', 'quick_ludo', 'ludo_lite'].includes(v)) return mountLudo();
  if (v === 'ular_tangga') return mountUlarTangga();
  if (v === 'congklak') return mountCongklak();
  if (v === 'sos') return mountSos();
  if (v === 'surakarta') return mountSurakarta();
  if (v === 'battleship') return mountBattleship();
  if (v === 'chess') return mountChess();
  if (['8ball', '9ball', 'karambol'].includes(v)) return mountPhysics();
  if (v === 'wood') return mountWood();
  if (v === 'susun_kata') return mountSusunKata();
  if (v === 'jagoan_ayam') return mountJagoanAyam();
  if (v === 'cat_cafe') return mountCatCafe();
  return mountMancing();

  function mountLudo() {
    const state = createLudoGame(v);
    let timer = null;
    const render = () => {
      const valid = state.turn === 0 && state.dice ? getValidLudoTokens(state, 0) : [];
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🎲 <b>${game.name}</b></span><span>Giliran: <b>${state.players[state.turn].name}</b></span><span>Dadu: <b>${state.dice || '-'}</b></span></div>
        <div class="ludo-grid">
          ${state.players.map((pl, pIdx) => `
            <div class="ludo-card ${state.turn === pIdx ? 'active-seat' : ''}">
              <div><b>${pl.name}</b></div>
              <div class="token-row">
                ${pl.tokens.map((pos, tIdx) => `
                  <button class="btn btn-sm ${pIdx === 0 && valid.includes(tIdx) ? 'btn-accent' : 'btn-secondary'}"
                    data-t="${tIdx}" ${pIdx !== 0 || !valid.includes(tIdx) ? 'disabled' : ''}>
                    B${tIdx + 1}: ${pos === -1 ? 'Rumah' : pos === 57 ? '🏁' : pos}
                  </button>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
        <div class="arena-controls">
          <button class="btn btn-accent btn-lg" id="ld-roll" ${state.turn !== 0 || state.dice ? 'disabled' : ''}>Lempar Dadu</button>
        </div>
      </div>`;
      const checkAi = () => {
        if (state.finished) return setTimeout(() => onFinish({ won: state.winner === 0, coinDelta: state.winner === 0 ? bet * 3 : -bet, summary: `${state.players[state.winner].name} Finish!` }), 500);
        if (state.turn !== 0) {
          timer = setTimeout(() => {
            rollLudoDice(state);
            const av = getValidLudoTokens(state, state.turn);
            if (av.length > 0) moveLudoToken(state, state.turn, av[0]);
            else { state.dice = null; state.turn = (state.turn + 1) % 4; }
            render();
            checkAi();
          }, 350);
        }
      };
      container.querySelector('#ld-roll').onclick = () => {
        audio.playSfx('click');
        rollLudoDice(state);
        const av = getValidLudoTokens(state, 0);
        if (av.length === 0) { state.dice = null; state.turn = 1; render(); checkAi(); }
        else render();
      };
      container.querySelectorAll('[data-t]').forEach((b) => {
        b.onclick = () => {
          audio.playSfx('domino');
          moveLudoToken(state, 0, Number(b.dataset.t));
          render();
          checkAi();
        };
      });
    };
    render();
    return () => { if (timer) clearTimeout(timer); };
  }

  function mountUlarTangga() {
    const state = createUlarTanggaGame();
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🐍 <b>Ular Tangga</b></span><span>Anda: Petak ${state.positions[0]}</span><span>AI: Petak ${state.positions[1]}</span></div>
        <div class="arena-log">${state.eventText}</div>
        <div class="ut-board">
          ${Array.from({ length: 100 }, (_, i) => {
            const num = 100 - i;
            const hasP = state.positions[0] === num;
            const hasAi = state.positions[1] === num;
            const special = SNAKES_AND_LADDERS[num] ? (SNAKES_AND_LADDERS[num] > num ? '🪜' : '🐍') : '';
            return `<div class="ut-cell">${num}${special}${hasP ? '🔵' : ''}${hasAi ? '🔴' : ''}</div>`;
          }).join('')}
        </div>
        <div class="arena-controls">
          <button class="btn btn-accent" id="ut-roll" ${state.turn !== 0 || state.finished ? 'disabled' : ''}>Lempar Dadu</button>
        </div>
      </div>`;
      container.querySelector('#ut-roll').onclick = () => {
        audio.playSfx('click');
        stepUlarTangga(state);
        render();
        if (state.finished) return setTimeout(() => onFinish({ won: state.winner === 0, coinDelta: state.winner === 0 ? bet * 2 : -bet, summary: state.eventText }), 600);
        if (state.turn === 1) {
          setTimeout(() => {
            stepUlarTangga(state);
            render();
            if (state.finished) onFinish({ won: state.winner === 0, coinDelta: state.winner === 0 ? bet * 2 : -bet, summary: state.eventText });
          }, 450);
        }
      };
    };
    render();
    return () => {};
  }

  function mountCongklak() {
    const state = createCongklakGame();
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🐚 <b>Congklak</b></span><span>Lumbung Anda: ${state.board[7]} | AI: ${state.board[15]}</span></div>
        <div class="arena-log">${state.lastAction}</div>
        <div class="congklak-board">
          <div class="cong-row">${[14,13,12,11,10,9,8].map((i) => `<div class="pit ai-pit">${state.board[i]}</div>`).join('')}</div>
          <div class="cong-row">${[0,1,2,3,4,5,6].map((i) => `<button class="pit player-pit" data-pit="${i}" ${state.turn !== 0 || state.board[i] === 0 ? 'disabled' : ''}>${state.board[i]}</button>`).join('')}</div>
        </div>
      </div>`;
      container.querySelectorAll('[data-pit]').forEach((b) => {
        b.onclick = () => {
          audio.playSfx('domino');
          playCongklakPit(state, Number(b.dataset.pit));
          render();
          if (state.finished) return onFinish({ won: state.winner === 0, coinDelta: state.winner === 0 ? bet * 2 : -bet, summary: `Skor ${state.board[7]} vs ${state.board[15]}` });
          if (state.turn === 1) {
            setTimeout(() => {
              const aiPit = [8,9,10,11,12,13,14].find((p) => state.board[p] > 0);
              if (aiPit !== undefined) playCongklakPit(state, aiPit);
              render();
              if (state.finished) onFinish({ won: state.winner === 0, coinDelta: state.winner === 0 ? bet * 2 : -bet, summary: `Skor ${state.board[7]} vs ${state.board[15]}` });
            }, 450);
          }
        };
      });
    };
    render();
    return () => {};
  }

  function mountSos() {
    const state = createSosGame(6);
    let letter = 'S';
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>⭕ <b>SOS (6x6)</b></span><span>Anda: ${state.scores[0]} | AI: ${state.scores[1]}</span></div>
        <div class="grid-6x6">
          ${state.grid.map((v, i) => `<button class="grid-cell" data-i="${i}" ${v || state.turn !== 0 ? 'disabled' : ''}>${v}</button>`).join('')}
        </div>
        <div class="arena-controls">
          <button class="btn ${letter === 'S' ? 'btn-accent' : 'btn-secondary'}" id="sos-s">Huruf S</button>
          <button class="btn ${letter === 'O' ? 'btn-accent' : 'btn-secondary'}" id="sos-o">Huruf O</button>
        </div>
      </div>`;
      container.querySelector('#sos-s').onclick = () => { letter = 'S'; render(); };
      container.querySelector('#sos-o').onclick = () => { letter = 'O'; render(); };
      container.querySelectorAll('[data-i]').forEach((b) => {
        b.onclick = () => {
          audio.playSfx('click');
          playSosMove(state, Number(b.dataset.i), letter);
          while (!state.finished && state.turn === 1) {
            const empties = state.grid.map((v, idx) => (v === '' ? idx : -1)).filter((x) => x !== -1);
            if (empties.length === 0) break;
            playSosMove(state, empties[Math.floor(Math.random() * empties.length)], Math.random() > 0.5 ? 'S' : 'O');
          }
          render();
          if (state.finished) onFinish({ won: state.winner === 0, coinDelta: state.winner === 0 ? bet * 2 : -bet, summary: `SOS Anda ${state.scores[0]} vs AI ${state.scores[1]}` });
        };
      });
    };
    render();
    return () => {};
  }

  function mountSurakarta() {
    const state = createSurakartaGame();
    let sel = null;
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>☸️ <b>Surakarta</b></span><span>Giliran: ${state.turn === 0 ? 'Anda (🔵)' : 'AI (🔴)'}</span></div>
        <div class="grid-6x6">
          ${state.board.flatMap((row, r) => row.map((cell, c) => `
            <button class="grid-cell ${sel && sel[0] === r && sel[1] === c ? 'selected-cell' : ''}" data-r="${r}" data-c="${c}">
              ${cell === 0 ? '🔵' : cell === 1 ? '🔴' : '·'}
            </button>
          `)).join('')}
        </div>
      </div>`;
      container.querySelectorAll('[data-r]').forEach((b) => {
        b.onclick = () => {
          const r = Number(b.dataset.r), c = Number(b.dataset.c);
          if (!sel) { if (state.board[r][c] === 0) { sel = [r, c]; render(); } return; }
          const res = moveSurakartaPiece(state, sel[0], sel[1], r, c);
          sel = null;
          if (res.ok) {
            audio.playSfx('domino');
            if (!state.finished && state.turn === 1) {
              outer: for (let r1 = 0; r1 < 6; r1++) for (let c1 = 0; c1 < 6; c1++) if (state.board[r1][c1] === 1) {
                for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                  if (moveSurakartaPiece(state, r1, c1, r1 + dr, c1 + dc).ok) break outer;
                }
              }
            }
          }
          render();
          if (state.finished) onFinish({ won: state.winner === 0, coinDelta: state.winner === 0 ? bet * 2 : -bet, summary: 'Permainan Surakarta selesai!' });
        };
      });
    };
    render();
    return () => {};
  }

  function mountBattleship() {
    const state = createBattleshipGame();
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🚢 <b>Kapal Perang (8x8)</b></span><span>Ketuk grid radar untuk menembak armada lawan!</span></div>
        <div class="grid-8x8">
          ${state.aiGrid.map((v, i) => `
            <button class="grid-cell" data-i="${i}" ${v >= 2 ? 'disabled' : ''}>${v === 3 ? '💥' : v === 2 ? '🌊' : '🎯'}</button>
          `).join('')}
        </div>
      </div>`;
      container.querySelectorAll('[data-i]').forEach((b) => {
        b.onclick = () => {
          audio.playSfx('click');
          fireBattleshipShot(state, Number(b.dataset.i));
          render();
          if (state.finished) onFinish({ won: state.winner === 0, coinDelta: state.winner === 0 ? bet * 2 : -bet, summary: state.winner === 0 ? 'Armada lawan tenggelam!' : 'Armada Anda tenggelam!' });
        };
      });
    };
    render();
    return () => {};
  }

  function mountChess() {
    const state = createChessGame();
    const icons = { wp:'♙', wr:'♖', wn:'♘', wb:'♗', wq:'♕', wk:'♔', bp:'♟', br:'♜', bn:'♞', bb:'♝', bq:'♛', bk:'♚' };
    let sel = null;
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>♟️ <b>Wild Chess</b></span><span>Giliran: ${state.turn === 'w' ? 'Putih (Anda)' : 'Hitam (AI)'}</span></div>
        <div class="grid-8x8">
          ${state.board.flatMap((row, r) => row.map((p, c) => `
            <button class="grid-cell ${(r + c) % 2 === 0 ? 'light-sq' : 'dark-sq'} ${sel && sel[0] === r && sel[1] === c ? 'selected-cell' : ''}" data-r="${r}" data-c="${c}">
              ${icons[p] || ''}
            </button>
          `)).join('')}
        </div>
      </div>`;
      container.querySelectorAll('[data-r]').forEach((b) => {
        b.onclick = () => {
          const r = Number(b.dataset.r), c = Number(b.dataset.c);
          if (!sel) { if (state.board[r][c]?.startsWith('w')) { sel = [r, c]; render(); } return; }
          const res = moveChessPiece(state, sel[0], sel[1], r, c);
          sel = null;
          if (res.ok) {
            audio.playSfx('domino');
            if (!state.finished && state.turn === 'b') {
              outer: for (let r1 = 0; r1 < 8; r1++) for (let c1 = 0; c1 < 8; c1++) if (state.board[r1][c1]?.startsWith('b')) {
                const mvs = getChessMoves(state.board, r1, c1);
                if (mvs.length > 0) { moveChessPiece(state, r1, c1, mvs[0][0], mvs[0][1]); break outer; }
              }
            }
          }
          render();
          if (state.finished) onFinish({ won: state.winner === 0, coinDelta: state.winner === 0 ? bet * 3 : -bet, summary: 'Raja tertangkap!' });
        };
      });
    };
    render();
    return () => {};
  }

  function mountPhysics() {
    const table = createPhysicsTable(v);
    let raf = null;
    let aimAngle = 0;
    let power = 550;

    container.innerHTML = `<div class="arena-table">
      <div class="arena-top-info"><span>${game.icon} <b>${game.name}</b></span><span id="ph-score">Masuk: 0</span><span>Geser / ketuk meja untuk membidik</span></div>
      <canvas id="ph-canvas" width="${table.width}" height="${table.height}" class="physics-canvas"></canvas>
      <div class="arena-controls">
        <input type="range" id="ph-pwr" min="200" max="950" value="${power}">
        <button class="btn btn-accent" id="ph-shoot">Tembak!</button>
        <button class="btn btn-secondary" id="ph-done">Selesai</button>
      </div>
    </div>`;

    const canvas = container.querySelector('#ph-canvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = container.querySelector('#ph-score');

    canvas.onpointerdown = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * table.width;
      const y = ((e.clientY - rect.top) / rect.height) * table.height;
      const cue = table.balls[0];
      aimAngle = Math.atan2(y - cue.y, x - cue.x);
    };

    container.querySelector('#ph-pwr').oninput = (e) => { power = Number(e.target.value); };
    container.querySelector('#ph-shoot').onclick = () => {
      audio.playSfx('domino');
      shootCueBall(table, Math.cos(aimAngle) * power, Math.sin(aimAngle) * power);
    };
    container.querySelector('#ph-done').onclick = () => {
      cancelAnimationFrame(raf);
      onFinish({ won: table.scores[0] > 0, coinDelta: table.scores[0] > 0 ? bet * 2 : -bet, summary: `Bola masuk: ${table.scores[0]}` });
    };

    const loop = () => {
      stepPhysics(table, 1 / 60);
      scoreEl.textContent = `Masuk: ${table.scores[0]} | Tembakan: ${table.shots}`;
      ctx.fillStyle = v === 'karambol' ? '#D4AC0D' : '#145A32';
      ctx.fillRect(0, 0, table.width, table.height);
      ctx.strokeStyle = '#5D4037';
      ctx.lineWidth = 24;
      ctx.strokeRect(12, 12, table.width - 24, table.height - 24);

      for (const p of table.pockets) {
        ctx.fillStyle = '#111';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      const cue = table.balls[0];
      if (!cue.pocketed && Math.hypot(cue.vx, cue.vy) < 1) {
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(cue.x, cue.y);
        ctx.lineTo(cue.x + Math.cos(aimAngle) * 140, cue.y + Math.sin(aimAngle) * 140);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      for (const b of table.balls) {
        if (b.pocketed) continue;
        ctx.fillStyle = b.color;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        if (b.label) {
          ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(b.label, b.x, b.y);
        }
      }
      if (table.finished) {
        onFinish({ won: table.winner === 0, coinDelta: bet * 2, summary: `Meja bersih dalam ${table.shots} tembakan!` });
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }

  function mountWood() {
    const state = createWoodGame();
    let selTray = 0;
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🪵 <b>Wood 9x9</b></span><span>Skor: <b>${state.score}</b></span></div>
        <div class="grid-9x9">
          ${state.grid.flatMap((row, r) => row.map((v, c) => `<button class="grid-cell ${v ? 'wood-filled' : ''}" data-r="${r}" data-c="${c}"></button>`)).join('')}
        </div>
        <div class="arena-controls">
          ${state.tray.map((sh, idx) => `<button class="btn ${selTray === idx ? 'btn-accent' : 'btn-secondary'}" data-tr="${idx}" ${!sh ? 'disabled' : ''}>Blok ${idx + 1} (${sh ? sh.length : 0})</button>`).join('')}
        </div>
      </div>`;
      container.querySelectorAll('[data-tr]').forEach((b) => { b.onclick = () => { selTray = Number(b.dataset.tr); render(); }; });
      container.querySelectorAll('[data-r]').forEach((b) => {
        b.onclick = () => {
          if (placeWoodPiece(state, selTray, Number(b.dataset.r), Number(b.dataset.c)).ok) {
            audio.playSfx('domino');
            selTray = state.tray.findIndex((x) => x !== null);
            if (selTray === -1) selTray = 0;
          }
          render();
          if (state.finished) onFinish({ won: state.score >= 300, coinDelta: state.score >= 300 ? bet * 2 : -bet, summary: `Skor Wood: ${state.score}` });
        };
      });
    };
    render();
    return () => {};
  }

  function mountSusunKata() {
    const state = createSusunKataGame();
    let input = '';
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🔤 <b>Susun Kata</b></span><span>Ditemukan: ${state.found.length}/${state.answers.length} | Skor: ${state.score}</span></div>
        <div class="arena-log">Kata ditemukan: ${state.found.join(', ') || '-'}</div>
        <div class="word-input">${input || '_ _ _'}</div>
        <div class="hand-tray">${state.letters.map((l) => `<button class="btn btn-secondary" data-l="${l}">${l}</button>`).join('')}</div>
        <div class="arena-controls">
          <button class="btn btn-danger" id="sk-clr">Hapus</button>
          <button class="btn btn-accent" id="sk-sub">Cek Kata</button>
          <button class="btn btn-secondary" id="sk-end">Selesai</button>
        </div>
      </div>`;
      container.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { input += b.dataset.l; render(); }; });
      container.querySelector('#sk-clr').onclick = () => { input = ''; render(); };
      container.querySelector('#sk-sub').onclick = () => {
        const res = submitSusunKata(state, input);
        if (res.ok) audio.playSfx('win');
        input = '';
        render();
        if (state.finished) onFinish({ won: true, coinDelta: bet * 2, summary: `Semua ${state.answers.length} kata ditemukan!` });
      };
      container.querySelector('#sk-end').onclick = () => onFinish({ won: state.found.length >= 2, coinDelta: state.found.length >= 2 ? bet : -bet, summary: `Skor: ${state.score}` });
    };
    render();
    return () => {};
  }

  function mountJagoanAyam() {
    const state = createJagoanAyamGame();
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🐓 <b>Jagoan Ayam</b></span><span>HP Anda: ${state.playerHp} (⚡${state.playerStamina})</span><span>HP AI: ${state.aiHp}</span></div>
        <div class="arena-log">${state.log.slice(0, 3).join('<br>')}</div>
        <div class="arena-controls">
          <button class="btn btn-primary" data-mv="attack">Patuk (Serang)</button>
          <button class="btn btn-secondary" data-mv="defend">Sayap (Tangkis)</button>
          <button class="btn btn-accent" data-mv="special" ${state.playerStamina < 2 ? 'disabled' : ''}>Jalu Spesial (2⚡)</button>
        </div>
      </div>`;
      container.querySelectorAll('[data-mv]').forEach((b) => {
        b.onclick = () => {
          audio.playSfx('card');
          playJagoanAyamRound(state, b.dataset.mv);
          render();
          if (state.finished) onFinish({ won: state.winner === 0, coinDelta: state.winner === 0 ? bet * 2 : -bet, summary: `Sisa HP Anda: ${state.playerHp}` });
        };
      });
    };
    render();
    return () => {};
  }

  function mountCatCafe() {
    const state = createCatCafeGame();
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🐱 <b>Cat Cafe</b></span><span>Terlayani: ${state.served}/${state.target} | Skor: ${state.score}</span></div>
        <div class="arena-log">Pesanan berikutnya: <b style="font-size:1.3em">${state.orders[0]}</b> (Antrian: ${state.orders.slice(1).join(', ')})</div>
        <div class="arena-controls">
          ${state.menu.map((m) => `<button class="btn btn-accent" data-m="${m}">${m}</button>`).join('')}
        </div>
      </div>`;
      container.querySelectorAll('[data-m]').forEach((b) => {
        b.onclick = () => {
          const res = serveCatCafeOrder(state, b.dataset.m);
          audio.playSfx(res.match ? 'click' : 'lose');
          render();
          if (state.finished) onFinish({ won: state.score >= 600, coinDelta: bet * 2, summary: `Skor Cat Cafe: ${state.score}` });
        };
      });
    };
    render();
    return () => {};
  }

  function mountMancing() {
    const state = createMancingGame();
    let tension = 0.2;
    let dir = 1;
    const tmr = setInterval(() => {
      tension += dir * 0.08;
      if (tension >= 1 || tension <= 0) dir *= -1;
      const bar = container.querySelector('#mc-bar');
      if (bar) bar.style.width = `${Math.round(tension * 100)}%`;
    }, 60);
    const render = (lastMsg = 'Tekan Tarik Kail saat meteran di tengah (50%)!') => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🎣 <b>Mancing Super</b></span><span>Lemparan: ${state.casts}/${state.maxCasts} | Skor: ${state.score}</span></div>
        <div class="arena-log">${lastMsg}</div>
        <div class="tension-track"><div id="mc-bar" class="tension-fill"></div></div>
        <div class="arena-controls"><button class="btn btn-accent btn-lg" id="mc-cast">Tarik Kail!</button></div>
      </div>`;
      container.querySelector('#mc-cast').onclick = () => {
        audio.playSfx('win');
        const fish = castMancing(state, tension);
        if (state.finished) {
          clearInterval(tmr);
          onFinish({ won: state.score >= 400, coinDelta: state.score >= 400 ? bet * 2 : -bet, summary: `Total tangkapan: ${state.score} poin` });
        } else {
          render(`Dapat ${fish.name} (+${fish.pts} poin)!`);
        }
      };
    };
    render();
    return () => clearInterval(tmr);
  }
}
