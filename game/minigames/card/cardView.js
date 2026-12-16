import {
  createCardMatch, bestPokerHand, evaluateSamgong, classifyCapsaBantingPlay,
  calculateDeadwood, evaluateVideoPoker, rankLabel
} from '../_shared/cardEngine.js';

function cardHtml(c, selected = false, hidden = false) {
  if (hidden) return `<div class="playing-card back">🂠</div>`;
  const isRed = c.suit === '♥' || c.suit === '♦';
  return `<div class="playing-card ${isRed ? 'red' : 'black'} ${selected ? 'selected' : ''}" data-id="${c.id}">
    <span class="card-rank">${rankLabel(c.rank)}</span>
    <span class="card-suit">${c.suit}</span>
  </div>`;
}

export function mountCardGame({ container, game, bet, audio, onFinish }) {
  const v = game.variant;
  const match = createCardMatch(v, bet);
  let selectedIds = new Set();

  // Route to appropriate real card sub-engine UI
  if (v === 'video_poker') return mountVideoPoker();
  if (['texas', 'new_texas', 'bonus_texas', 'texas_6plus', 'crazy_texas', 'caribbean_stud'].includes(v)) {
    return mountPokerTable(v === 'caribbean_stud');
  }
  if (v === 'samgong') return mountSamgong();
  if (v === 'capsa_susun') return mountCapsaSusun();
  if (v === 'capsa_banting') return mountCapsaBanting();
  if (['remi', 'remipro', 'remipoin', 'crazy_remi', 'gin_rummy'].includes(v)) return mountRemi();
  if (v === 'cangkulan' || v === 'leng') return mountCangkulanLeng();
  return mountKartuSetan();

  function mountVideoPoker() {
    let hand = match.deck.splice(0, 5);
    let phase = 'hold';
    const render = () => {
      const ev = evaluateVideoPoker(hand);
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🖥️ <b>${game.name}</b></span><span>Kombinasi: <b>${ev.name} (${ev.multiplier}x)</b></span></div>
        <div class="hand-tray">${hand.map((c) => `<button class="card-btn" data-id="${c.id}">${cardHtml(c, selectedIds.has(c.id))}</button>`).join('')}</div>
        <div class="arena-controls">
          ${phase === 'hold'
            ? `<button class="btn btn-accent" id="vp-draw">Tukar Kartu Tak Dipilih (Draw)</button>`
            : `<span class="badge">${ev.multiplier > 0 ? 'Menang ' + ev.multiplier + 'x!' : 'Belum beruntung'}</span>`}
        </div>
      </div>`;
      container.querySelectorAll('.card-btn').forEach((b) => {
        b.onclick = () => {
          if (phase !== 'hold') return;
          const id = Number(b.dataset.id);
          if (selectedIds.has(id)) selectedIds.delete(id); else selectedIds.add(id);
          audio.playSfx('card');
          render();
        };
      });
      const drawBtn = container.querySelector('#vp-draw');
      if (drawBtn) {
        drawBtn.onclick = () => {
          audio.playSfx('card');
          hand = hand.map((c) => (selectedIds.has(c.id) ? c : match.deck.pop()));
          phase = 'done';
          const finalEv = evaluateVideoPoker(hand);
          render();
          setTimeout(() => onFinish({
            won: finalEv.multiplier > 0,
            coinDelta: finalEv.multiplier > 0 ? bet * finalEv.multiplier : -bet,
            summary: finalEv.name
          }), 1100);
        };
      }
    };
    render();
    return () => {};
  }

  function mountPokerTable(isCaribbean) {
    const isShort = v === 'texas_6plus';
    const pHand = match.deck.splice(0, isCaribbean ? 5 : 2);
    const aiHand = match.deck.splice(0, isCaribbean ? 5 : 2);
    const community = isCaribbean ? [] : match.deck.splice(0, 5);
    let stage = isCaribbean ? 0 : 3; // 3=Flop, 4=Turn, 5=River, 6=Showdown
    let pot = bet * 2;
    const render = () => {
      const visibleComm = isCaribbean ? [] : community.slice(0, Math.min(5, stage));
      const pEval = bestPokerHand([...pHand, ...visibleComm], isShort);
      const aiEval = bestPokerHand([...aiHand, ...visibleComm], isShort);
      const showdown = stage >= 6;
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🤠 <b>${game.name}</b></span><span>Pot: <b>${pot.toLocaleString()}</b></span></div>
        <div class="qq-seat"><div>🤖 Lawan AI</div><div class="hand-tray">${aiHand.map((c) => cardHtml(c, false, !showdown)).join('')}</div>${showdown ? `<div class="badge">${aiEval.name}</div>` : ''}</div>
        ${!isCaribbean ? `<div class="community-row">${visibleComm.map((c) => cardHtml(c)).join('')}</div>` : ''}
        <div class="qq-seat"><div>👤 Anda (${pEval.name})</div><div class="hand-tray">${pHand.map((c) => cardHtml(c)).join('')}</div></div>
        <div class="arena-controls">
          ${!showdown ? `
            <button class="btn btn-primary" id="pk-call">${isCaribbean ? 'Buka & Adu' : 'Check / Lanjut'}</button>
            <button class="btn btn-accent" id="pk-raise">Raise (+${bet.toLocaleString()})</button>
            <button class="btn btn-danger" id="pk-fold">Fold</button>
          ` : `<span class="badge">${pEval.score >= aiEval.score ? 'Anda Menang!' : 'AI Menang!'}</span>`}
        </div>
      </div>`;
      const endPoker = (folded = false) => {
        stage = 6;
        render();
        const won = !folded && pEval.score >= aiEval.score;
        const mult = v === 'bonus_texas' && pEval.category >= 3 ? 2 : v === 'crazy_texas' ? 1.5 : 1;
        setTimeout(() => onFinish({
          won,
          coinDelta: won ? Math.round(pot * mult) : -bet,
          summary: folded ? 'Anda Fold' : `${pEval.name} vs ${aiEval.name}`
        }), 1100);
      };
      const callBtn = container.querySelector('#pk-call');
      const raiseBtn = container.querySelector('#pk-raise');
      const foldBtn = container.querySelector('#pk-fold');
      if (callBtn) callBtn.onclick = () => {
        audio.playSfx('card');
        if (isCaribbean || stage >= 5) endPoker(false);
        else { stage += 1; render(); }
      };
      if (raiseBtn) raiseBtn.onclick = () => {
        audio.playSfx('card');
        pot += bet * 2;
        if (isCaribbean || stage >= 5) endPoker(false);
        else { stage += 1; render(); }
      };
      if (foldBtn) foldBtn.onclick = () => endPoker(true);
    };
    render();
    return () => {};
  }

  function mountSamgong() {
    const pHand = match.deck.splice(0, 2);
    const aiHand = match.deck.splice(0, 2);
    let done = false;
    const render = () => {
      const pe = evaluateSamgong(pHand);
      const ae = evaluateSamgong(aiHand);
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>3️⃣ <b>Samgong (Target 30)</b></span><span>Skor Anda: <b>${pe.total}</b></span></div>
        <div class="qq-seat"><div>🤖 Bandar AI</div><div class="hand-tray">${aiHand.map((c) => cardHtml(c, false, !done)).join('')}</div>${done ? `<div class="badge">Total: ${ae.total}</div>` : ''}</div>
        <div class="qq-seat"><div>👤 Anda</div><div class="hand-tray">${pHand.map((c) => cardHtml(c)).join('')}</div></div>
        <div class="arena-controls">
          ${!done ? `
            ${pHand.length < 3 ? `<button class="btn btn-accent" id="sg-hit">Tambah Kartu (Maks 3)</button>` : ''}
            <button class="btn btn-primary" id="sg-stand">Buka (Stand)</button>
          ` : ''}
        </div>
      </div>`;
      const finish = () => {
        if (aiHand.length < 3 && evaluateSamgong(aiHand).total < 22) aiHand.push(match.deck.pop());
        done = true;
        render();
        const pFinal = evaluateSamgong(pHand);
        const aFinal = evaluateSamgong(aiHand);
        const won = !pFinal.bust && (aFinal.bust || pFinal.total >= aFinal.total);
        setTimeout(() => onFinish({ won, coinDelta: won ? bet : -bet, summary: `Anda ${pFinal.total} vs AI ${aFinal.total}` }), 1000);
      };
      const hitBtn = container.querySelector('#sg-hit');
      const standBtn = container.querySelector('#sg-stand');
      if (hitBtn) hitBtn.onclick = () => { audio.playSfx('card'); pHand.push(match.deck.pop()); if (pHand.length === 3) finish(); else render(); };
      if (standBtn) standBtn.onclick = () => finish();
    };
    render();
    return () => {};
  }

  function mountCapsaSusun() {
    let pCards = match.deck.splice(0, 13).sort((a, b) => b.rank - a.rank);
    const aiCards = match.deck.splice(0, 13).sort((a, b) => b.rank - a.rank);
    const render = () => {
      const front = pCards.slice(10, 13);
      const mid = pCards.slice(5, 10);
      const back = pCards.slice(0, 5);
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🎴 <b>Capsa Susun (3-5-5)</b></span><span>Susun otomatis atau adu langsung</span></div>
        <div class="capsa-rows">
          <div><small>Depan (3):</small><div class="hand-tray">${front.map((c) => cardHtml(c)).join('')}</div></div>
          <div><small>Tengah (5):</small><div class="hand-tray">${mid.map((c) => cardHtml(c)).join('')}</div></div>
          <div><small>Belakang (5):</small><div class="hand-tray">${back.map((c) => cardHtml(c)).join('')}</div></div>
        </div>
        <div class="arena-controls">
          <button class="btn btn-secondary" id="cs-shuffle">Acak Ulang</button>
          <button class="btn btn-accent" id="cs-fight">Adu Formasi!</button>
        </div>
      </div>`;
      container.querySelector('#cs-shuffle').onclick = () => { pCards = [...pCards].sort(() => Math.random() - 0.5); render(); };
      container.querySelector('#cs-fight').onclick = () => {
        audio.playSfx('card');
        const pMid = bestPokerHand(mid).score;
        const pBack = bestPokerHand(back).score;
        const aMid = bestPokerHand(aiCards.slice(5, 10)).score;
        const aBack = bestPokerHand(aiCards.slice(0, 5)).score;
        const pts = (pMid >= aMid ? 1 : -1) + (pBack >= aBack ? 1 : -1);
        const won = pts >= 0;
        onFinish({ won, coinDelta: won ? bet * 2 : -bet, summary: `Skor baris: ${pts >= 0 ? 'Unggul' : 'Kalah'}` });
      };
    };
    render();
    return () => {};
  }

  function mountCapsaBanting() {
    let pHand = match.deck.splice(0, 13).sort((a, b) => a.rank - b.rank);
    let aiHand = match.deck.splice(0, 13).sort((a, b) => a.rank - b.rank);
    let lastPlay = null;
    let lastOwner = -1;
    let msg = 'Pilih 1, 2, 3, atau 5 kartu lalu tekan Mainkan!';
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>💥 <b>Capsa Banting (Big 2)</b></span><span>Sisa AI: <b>${aiHand.length}</b></span></div>
        <div class="arena-log">${msg}</div>
        <div class="community-row">${lastPlay ? lastPlay.cards.map((c) => cardHtml(c)).join('') : '<span class="muted">Meja kosong</span>'}</div>
        <div class="hand-tray">${pHand.map((c) => `<button class="card-btn" data-id="${c.id}">${cardHtml(c, selectedIds.has(c.id))}</button>`).join('')}</div>
        <div class="arena-controls">
          <button class="btn btn-accent" id="cb-play">Mainkan Pilihan</button>
          <button class="btn btn-secondary" id="cb-pass">Lewat</button>
        </div>
      </div>`;
      container.querySelectorAll('.card-btn').forEach((b) => {
        b.onclick = () => {
          const id = Number(b.dataset.id);
          if (selectedIds.has(id)) selectedIds.delete(id); else selectedIds.add(id);
          render();
        };
      });
      const aiTurn = () => {
        if (pHand.length === 0) return onFinish({ won: true, coinDelta: bet * 2, summary: 'Kartu Anda habis duluan!' });
        const neededCount = lastOwner === 1 || !lastPlay ? 1 : lastPlay.count;
        let aiMove = null;
        if (neededCount === 1) {
          const cand = aiHand.find((c) => !lastPlay || lastOwner === 1 || classifyCapsaBantingPlay([c]).power > lastPlay.power);
          if (cand) aiMove = { cards: [cand], ...classifyCapsaBantingPlay([cand]) };
        }
        if (aiMove) {
          aiHand = aiHand.filter((c) => c.id !== aiMove.cards[0].id);
          lastPlay = aiMove;
          lastOwner = 0;
          msg = `AI memainkan ${aiMove.cards[0].label}`;
        } else {
          lastOwner = 1;
          msg = 'AI Lewat! Giliran bebas Anda.';
        }
        if (aiHand.length === 0) return onFinish({ won: false, coinDelta: -bet, summary: 'Kartu AI habis duluan!' });
        render();
      };
      container.querySelector('#cb-play').onclick = () => {
        const chosen = pHand.filter((c) => selectedIds.has(c.id));
        const cls = classifyCapsaBantingPlay(chosen);
        if (!cls) { msg = 'Kombinasi kartu tidak valid!'; render(); return; }
        if (lastPlay && lastOwner !== 1 && (cls.count !== lastPlay.count || cls.power <= lastPlay.power)) {
          msg = 'Harus lebih tinggi dengan jumlah kartu sama!'; render(); return;
        }
        audio.playSfx('card');
        pHand = pHand.filter((c) => !selectedIds.has(c.id));
        selectedIds.clear();
        lastPlay = { cards: chosen, ...cls };
        lastOwner = 0;
        aiTurn();
      };
      container.querySelector('#cb-pass').onclick = () => { lastPlay = null; aiTurn(); };
    };
    render();
    return () => {};
  }

  function mountRemi() {
    const wildRank = v === 'crazy_remi' ? 2 : null;
    let pHand = match.deck.splice(0, 7);
    let aiHand = match.deck.splice(0, 7);
    let discard = [match.deck.pop()];
    let drew = false;
    const render = () => {
      const evalP = calculateDeadwood(pHand, wildRank);
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>🃏 <b>${game.name}</b></span><span>Meld: <b>${evalP.melds.length}</b> | Deadwood: <b>${evalP.deadwood}</b></span></div>
        <div class="community-row">
          <button class="btn btn-primary" id="rm-draw-deck" ${drew ? 'disabled' : ''}>Ambil Dek (${match.deck.length})</button>
          <button class="btn btn-secondary" id="rm-draw-disc" ${drew || !discard.length ? 'disabled' : ''}>Ambil Buangan (${discard[discard.length - 1]?.label || '-'})</button>
        </div>
        <div class="hand-tray">${pHand.map((c) => `<button class="card-btn" data-id="${c.id}">${cardHtml(c, selectedIds.has(c.id))}</button>`).join('')}</div>
        <div class="arena-controls">
          <button class="btn btn-accent" id="rm-discard" ${!drew || selectedIds.size !== 1 ? 'disabled' : ''}>Buang Kartu Terpilih</button>
          <button class="btn btn-primary" id="rm-knock" ${evalP.deadwood > 15 ? 'disabled' : ''}>Knock / Tutup!</button>
        </div>
      </div>`;
      container.querySelector('#rm-draw-deck').onclick = () => {
        if (match.deck.length === 0) return;
        audio.playSfx('card'); pHand.push(match.deck.pop()); drew = true; render();
      };
      container.querySelector('#rm-draw-disc').onclick = () => {
        audio.playSfx('card'); pHand.push(discard.pop()); drew = true; render();
      };
      container.querySelectorAll('.card-btn').forEach((b) => {
        b.onclick = () => { selectedIds = new Set([Number(b.dataset.id)]); render(); };
      });
      container.querySelector('#rm-discard').onclick = () => {
        const id = [...selectedIds][0];
        const idx = pHand.findIndex((c) => c.id === id);
        if (idx === -1) return;
        discard.push(pHand.splice(idx, 1)[0]);
        selectedIds.clear();
        drew = false;
        if (match.deck.length > 0) {
          aiHand.push(match.deck.pop());
          discard.push(aiHand.pop());
        }
        if (match.deck.length === 0) {
          const pDw = calculateDeadwood(pHand, wildRank).deadwood;
          const aDw = calculateDeadwood(aiHand, wildRank).deadwood;
          onFinish({ won: pDw <= aDw, coinDelta: pDw <= aDw ? bet : -bet, summary: `Deadwood Anda ${pDw} vs AI ${aDw}` });
        } else render();
      };
      container.querySelector('#rm-knock').onclick = () => {
        const pDw = evalP.deadwood;
        const aDw = calculateDeadwood(aiHand, wildRank).deadwood;
        const won = pDw <= aDw;
        onFinish({ won, coinDelta: won ? bet * 2 : -bet, summary: `Knock! Deadwood Anda ${pDw} vs AI ${aDw}` });
      };
    };
    render();
    return () => {};
  }

  function mountCangkulanLeng() {
    let pHand = match.deck.splice(0, 7);
    let aiHand = match.deck.splice(0, 7);
    let tableCard = match.deck.pop();
    let msg = `Cocokkan jenis ${tableCard.suit} atau tekan Cangkul!`;
    const render = () => {
      const hasSuit = pHand.some((c) => c.suit === tableCard.suit);
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>⛏️ <b>${game.name}</b></span><span>AI: ${aiHand.length} kartu | Dek: ${match.deck.length}</span></div>
        <div class="arena-log">${msg}</div>
        <div class="community-row">${cardHtml(tableCard)}</div>
        <div class="hand-tray">${pHand.map((c) => `<button class="card-btn" data-id="${c.id}">${cardHtml(c, c.suit === tableCard.suit)}</button>`).join('')}</div>
        <div class="arena-controls">
          <button class="btn btn-warn" id="ck-draw" ${hasSuit || match.deck.length === 0 ? 'disabled' : ''}>Cangkul dari Dek</button>
        </div>
      </div>`;
      container.querySelectorAll('.card-btn').forEach((b) => {
        b.onclick = () => {
          const id = Number(b.dataset.id);
          const idx = pHand.findIndex((c) => c.id === id);
          const card = pHand[idx];
          if (card.suit !== tableCard.suit) return;
          audio.playSfx('card');
          pHand.splice(idx, 1);
          tableCard = card;
          if (pHand.length === 0) return onFinish({ won: true, coinDelta: bet * 2, summary: 'Kartu habis duluan!' });
          const aiIdx = aiHand.findIndex((c) => c.suit === tableCard.suit);
          if (aiIdx !== -1) {
            tableCard = aiHand.splice(aiIdx, 1)[0];
            msg = `AI membuang ${tableCard.label}`;
            if (aiHand.length === 0) return onFinish({ won: false, coinDelta: -bet, summary: 'AI menghabiskan kartu!' });
          } else if (match.deck.length > 0) {
            aiHand.push(match.deck.pop());
            msg = 'AI mencangkul 1 kartu.';
          }
          render();
        };
      });
      const drawBtn = container.querySelector('#ck-draw');
      if (drawBtn) drawBtn.onclick = () => {
        if (match.deck.length === 0) return onFinish({ won: pHand.length <= aiHand.length, coinDelta: bet, summary: 'Dek habis!' });
        audio.playSfx('card');
        pHand.push(match.deck.pop());
        render();
      };
    };
    render();
    return () => {};
  }

  function mountKartuSetan() {
    let pHand = match.deck.splice(0, 9);
    let aiHand = match.deck.splice(0, 8);
    const stripPairs = (h) => {
      const seen = {};
      const out = [];
      for (const c of h) {
        if (c.rank !== 0 && seen[c.rank]) { delete seen[c.rank]; }
        else if (c.rank !== 0) seen[c.rank] = c;
        else out.push(c);
      }
      return [...out, ...Object.values(seen)];
    };
    pHand = stripPairs(pHand);
    aiHand = stripPairs(aiHand);
    const render = () => {
      container.innerHTML = `<div class="arena-table">
        <div class="arena-top-info"><span>👹 <b>Kartu Setan</b></span><span>Sisa Anda: ${pHand.length} | AI: ${aiHand.length}</span></div>
        <div class="qq-seat"><div>Ambil 1 kartu dari AI:</div>
          <div class="hand-tray">${aiHand.map((_, i) => `<button class="card-btn" data-idx="${i}">${cardHtml(null, false, true)}</button>`).join('')}</div>
        </div>
        <div class="qq-seat"><div>Kartu Anda (pasangan otomatis dibuang):</div>
          <div class="hand-tray">${pHand.map((c) => cardHtml(c)).join('')}</div>
        </div>
      </div>`;
      container.querySelectorAll('.card-btn').forEach((b) => {
        b.onclick = () => {
          const i = Number(b.dataset.idx);
          audio.playSfx('card');
          pHand.push(aiHand.splice(i, 1)[0]);
          pHand = stripPairs(pHand);
          if (pHand.length === 0) return onFinish({ won: true, coinDelta: bet * 2, summary: 'Anda bebas dari Kartu Setan!' });
          if (aiHand.length === 0) return onFinish({ won: false, coinDelta: -bet, summary: 'Anda memegang Kartu Setan terakhir!' });
          const pick = Math.floor(Math.random() * pHand.length);
          aiHand.push(pHand.splice(pick, 1)[0]);
          aiHand = stripPairs(aiHand);
          if (pHand.length === 0) return onFinish({ won: true, coinDelta: bet * 2, summary: 'Anda bebas dari Kartu Setan!' });
          if (aiHand.length === 0) return onFinish({ won: false, coinDelta: -bet, summary: 'Anda memegang Kartu Setan terakhir!' });
          render();
        };
      });
    };
    render();
    return () => {};
  }
}
