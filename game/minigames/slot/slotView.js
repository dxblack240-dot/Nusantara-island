import { spinSlotMachine, SLOT_THEMES } from '../_shared/slotEngine.js';

export function mountSlotGame({ container, game, bet, currency, audio, economy, profile, onFinish }) {
  const theme = SLOT_THEMES[game.variant] || SLOT_THEMES.slot_duofuduocai;
  let currentBet = Math.max(1000, bet || 5000);
  let freeSpins = 0;
  let lastResult = null;
  let autoCount = 0;
  let autoTimer = null;
  let totalNet = 0;

  // Initial grid
  lastResult = spinSlotMachine({
    gameId: game.variant,
    rows: game.rows || 3,
    cols: game.cols || 5,
    bet: currentBet,
    mechanic: game.mechanic || 'ways',
    seed: 12345
  });
  lastResult.totalWin = 0;
  lastResult.winTier = '';
  lastResult.freeSpins = 0;

  function doSpin() {
    if (freeSpins === 0) {
      const paid = economy.debit(currentBet, currency, `Spin ${game.name}`);
      if (!paid.ok) {
        autoCount = 0;
        render('Koin tidak cukup!');
        return;
      }
      totalNet -= currentBet;
    } else {
      freeSpins -= 1;
    }

    audio.playSfx('spin');
    const res = spinSlotMachine({
      gameId: game.variant,
      rows: game.rows || 3,
      cols: game.cols || 5,
      bet: currentBet,
      mechanic: game.mechanic || 'ways',
      seed: Date.now() + Math.floor(Math.random() * 99999)
    });
    lastResult = res;

    if (res.freeSpins > 0) freeSpins += res.freeSpins;
    if (res.totalWin > 0) {
      economy.credit(res.totalWin, currency, `Menang ${game.name}`);
      totalNet += res.totalWin;
      audio.playSfx('win');
    }
    profile.recordMatch({
      gameId: game.id,
      gameName: game.name,
      category: 'slot',
      won: res.totalWin > 0,
      coinDelta: res.totalWin - (freeSpins > 0 ? 0 : currentBet),
      xpEarned: 15
    });
    render();
  }

  function render(notice = '') {
    const winRows = new Set((lastResult?.winLines || []).map((l) => l.row));
    container.innerHTML = `
      <div class="arena-table slot-arena" style="border-color:${game.accent}">
        <div class="arena-top-info">
          <span>${game.icon} <b>${game.name}</b></span>
          <span>Wild: ${theme.wild} | Scatter: ${theme.scatter}</span>
          <span>Free Spin: <b>${freeSpins}</b></span>
        </div>

        <div class="slot-reels" style="grid-template-rows: repeat(${game.rows || 3}, 1fr)">
          ${lastResult.grid.map((row, rIdx) => `
            <div class="slot-row ${winRows.has(rIdx) ? 'win-row' : ''}">
              ${row.map((sym) => `<div class="slot-cell">${sym}</div>`).join('')}
            </div>
          `).join('')}
        </div>

        <div class="slot-banner">
          ${notice ? `<span class="badge danger">${notice}</span>` :
            lastResult.totalWin > 0
              ? `<span class="badge win">${lastResult.winTier} +${lastResult.totalWin.toLocaleString()}!</span>`
              : `<span class="muted">Tekan PUTAR untuk bermain</span>`}
          ${lastResult.cascadeBonus > 0 ? `<span class="badge">Cascade +${lastResult.cascadeBonus.toLocaleString()}</span>` : ''}
        </div>

        <div class="arena-controls">
          <button class="btn btn-secondary" id="bet-minus">- Bet</button>
          <span class="badge">Bet: ${currentBet.toLocaleString()}</span>
          <button class="btn btn-secondary" id="bet-plus">+ Bet</button>
          <button class="btn btn-accent btn-lg" id="btn-spin">${freeSpins > 0 ? 'FREE SPIN' : 'PUTAR'}</button>
          <button class="btn btn-primary" id="btn-auto">${autoCount > 0 ? `Stop (${autoCount})` : 'Auto 10x'}</button>
          <button class="btn btn-secondary" id="btn-slot-done">Selesai</button>
        </div>
      </div>
    `;

    container.querySelector('#bet-minus').onclick = () => {
      currentBet = Math.max(1000, Math.round(currentBet / 2));
      render();
    };
    container.querySelector('#bet-plus').onclick = () => {
      currentBet = Math.min(500000, currentBet * 2);
      render();
    };
    container.querySelector('#btn-spin').onclick = () => doSpin();
    container.querySelector('#btn-auto').onclick = () => {
      if (autoCount > 0) {
        autoCount = 0;
        clearInterval(autoTimer);
        render();
      } else {
        autoCount = 10;
        doSpin();
        autoTimer = setInterval(() => {
          autoCount -= 1;
          if (autoCount <= 0) clearInterval(autoTimer);
          doSpin();
        }, 650);
      }
    };
    container.querySelector('#btn-slot-done').onclick = () => {
      if (autoTimer) clearInterval(autoTimer);
      onFinish({
        won: totalNet >= 0,
        coinDelta: 0, // already settled per spin
        summary: `Sesi ${game.name} selesai (Net: ${totalNet >= 0 ? '+' : ''}${totalNet.toLocaleString()})`
      });
    };
  }

  render();
  return () => { if (autoTimer) clearInterval(autoTimer); };
}
