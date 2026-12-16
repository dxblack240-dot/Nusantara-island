import { CATEGORIES, GAME_CATALOG, ROOM_TIERS } from '../core/GameCatalog.js';
import { DAILY_REWARDS, SHOP_ITEMS } from '../core/EconomyManager.js';
import { mountDominoGame } from '../minigames/domino/dominoView.js';
import { mountCardGame } from '../minigames/card/cardView.js';
import { mountCasualGame } from '../minigames/casual/casualView.js';
import { mountSlotGame } from '../minigames/slot/slotView.js';

export class AppController {
  constructor({ root, state, bus, save, economy, profile, audio }) {
    this.root = root;
    this.state = state;
    this.bus = bus;
    this.save = save;
    this.economy = economy;
    this.profile = profile;
    this.audio = audio;

    this.screen = 'splash'; // splash | login | lobby | arena
    this.activeCategory = 'all';
    this.searchQuery = '';
    this.activeGame = null;
    this.activeTier = null;
    this.cleanupArena = null;
    this.modal = null;

    this.bus.on('wallet:changed', () => {
      if (this.screen === 'lobby' && !this.root.querySelector('.modal-backdrop')) this.render();
    });
  }

  start() {
    this.render();
    setTimeout(() => {
      this.screen = this.state.profile.isLoggedIn ? 'lobby' : 'login';
      this.render();
    }, 550);
  }

  render() {
    if (this.screen === 'splash') {
      this.root.innerHTML = `<div class="modal-backdrop"><div class="modal-box" style="text-align:center">
        <div style="font-size:3rem">🏝️</div>
        <h2>Nusantara Games Island</h2>
        <p class="muted">Memuat 69 mini-game & sistem lokal...</p>
      </div></div>`;
      return;
    }

    if (this.screen === 'login') {
      this.root.innerHTML = `<div class="modal-backdrop"><div class="modal-box">
        <h2>🏝️ Masuk ke Nusantara Games Island</h2>
        <p class="muted">Buat profil lokal Anda untuk menyimpan koin, level, dan riwayat pertandingan.</p>
        <input id="login-name" class="search-input" placeholder="Nama Pemain (min. 2 huruf)" value="${this.state.profile.username}">
        <div class="arena-controls">
          <button class="btn btn-accent btn-lg" id="btn-login">Masuk & Main</button>
        </div>
      </div></div>`;
      this.root.querySelector('#btn-login').onclick = () => {
        const name = this.root.querySelector('#login-name').value;
        const res = this.profile.login(name);
        if (res.ok) {
          this.audio.playSfx('win');
          this.audio.startBgm();
          this.screen = 'lobby';
          this.render();
        }
      };
      return;
    }

    if (this.screen === 'arena') {
      this.renderArenaShell();
      return;
    }

    this.renderLobby();
  }

  renderLobby() {
    const filtered = GAME_CATALOG.filter((g) => {
      const catOk = this.activeCategory === 'all' || g.category === this.activeCategory;
      const qOk = !this.searchQuery || g.name.toLowerCase().includes(this.searchQuery.toLowerCase());
      return catOk && qOk;
    });

    this.root.innerHTML = `
      <header class="topbar">
        <div class="profile-pill" id="open-profile">
          <span>🏝️</span>
          <div>
            <div><b>${this.state.profile.username}</b> <span class="badge">Lv.${this.state.profile.level}</span></div>
            <div style="font-size:0.75rem" class="muted">VIP ${this.state.vip.level} • ${this.state.profile.id}</div>
          </div>
        </div>
        <div class="wallet-row">
          <div class="coin-pill">🪙 ∞</div>
          <div class="coin-pill">💠 ∞ H-Koin</div>
          <button class="btn btn-secondary btn-sm" id="open-settings">⚙️</button>
        </div>
      </header>

      <div class="lobby-controls">
        <div class="cat-tabs">
          ${CATEGORIES.map((c) => `
            <button class="btn btn-sm ${this.activeCategory === c.id ? 'btn-accent' : 'btn-secondary'}" data-cat="${c.id}">
              ${c.icon} ${c.label}
            </button>
          `).join('')}
        </div>
        <input class="search-input" id="lobby-search" placeholder="Cari mini-game (${GAME_CATALOG.length})..." value="${this.searchQuery}">
      </div>

      <div class="banner-strip">
        <span>🎉 <b>${this.state.hPass.season}</b> — Level ${this.state.hPass.level} | Koin Simulasi & Mode AI Aktif</span>
        <button class="btn btn-accent btn-sm" id="open-daily">Klaim Bonus Harian</button>
      </div>

      <main class="game-grid">
        ${filtered.length === 0 ? '<div class="muted">Tidak ada mini-game yang cocok.</div>' :
          filtered.map((g) => `
            <button class="game-card" style="border-top-color:${g.accent}" data-game="${g.id}">
              <div class="game-icon">${g.icon}</div>
              <div class="game-title">${g.name}</div>
              <div class="game-cat">${g.category}</div>
            </button>
          `).join('')}
      </main>

      <footer class="bottom-dock">
        <button class="btn btn-secondary btn-sm" id="dock-daily">🎁 Hadiah & Misi</button>
        <button class="btn btn-secondary btn-sm" id="dock-vip">👑 VIP</button>
        <button class="btn btn-secondary btn-sm" id="dock-hpass">🏆 H Pass</button>
        <button class="btn btn-secondary btn-sm" id="dock-shop">🎨 Toko & Dekorasi</button>
        <button class="btn btn-secondary btn-sm" id="dock-rank">📊 Ranking</button>
        <button class="btn btn-secondary btn-sm" id="dock-inbox">✉️ Inbox (${this.state.inbox.filter((m) => !m.claimed).length})</button>
        <button class="btn btn-secondary btn-sm" id="dock-service">❓ Bantuan</button>
      </footer>
      <div id="modal-root"></div>
    `;

    this.root.querySelectorAll('[data-cat]').forEach((b) => {
      b.onclick = () => { this.audio.playSfx('click'); this.activeCategory = b.dataset.cat; this.render(); };
    });
    this.root.querySelector('#lobby-search').oninput = (e) => {
      this.searchQuery = e.target.value;
      this.render();
      const el = this.root.querySelector('#lobby-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    };
    this.root.querySelectorAll('[data-game]').forEach((card) => {
      card.onclick = () => {
        this.audio.playSfx('click');
        const g = GAME_CATALOG.find((x) => x.id === card.dataset.game);
        this.openRoomModal(g);
      };
    });

    this.root.querySelector('#open-profile').onclick = () => this.openProfileModal();
    this.root.querySelector('#open-settings').onclick = () => this.openSettingsModal();
    this.root.querySelector('#open-daily').onclick = () => this.openDailyModal();
    this.root.querySelector('#dock-daily').onclick = () => this.openDailyModal();
    this.root.querySelector('#dock-vip').onclick = () => this.openVipModal();
    this.root.querySelector('#dock-hpass').onclick = () => this.openHPassModal();
    this.root.querySelector('#dock-shop').onclick = () => this.openShopModal();
    this.root.querySelector('#dock-rank').onclick = () => this.openLeaderboardModal();
    this.root.querySelector('#dock-inbox').onclick = () => this.openInboxModal();
    this.root.querySelector('#dock-service').onclick = () => this.openServiceModal();
  }

  showModal(title, bodyHtml, onBind) {
    const mRoot = this.root.querySelector('#modal-root') || this.root;
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML = `<div class="modal-box">
      <div class="modal-head"><h3>${title}</h3><button class="btn btn-danger btn-sm" id="m-close">✕</button></div>
      ${bodyHtml}
    </div>`;
    mRoot.innerHTML = '';
    mRoot.appendChild(wrap);
    wrap.querySelector('#m-close').onclick = () => { wrap.remove(); };
    if (onBind) onBind(wrap);
  }

  openRoomModal(game) {
    this.showModal(`${game.icon} ${game.name}`, `
      <p class="muted">${game.desc}</p>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${ROOM_TIERS.map((t) => {
          const bal = this.economy.getBalance(t.currency);
          const canEnter = bal >= t.minCoins;
          return `<div class="list-row">
            <div><b>${t.name}</b><br><small class="muted">Min: ${t.minCoins.toLocaleString()} ${t.currency === 'hCoins' ? 'H-Koin' : 'Koin'}</small></div>
            <button class="btn ${canEnter ? 'btn-accent' : 'btn-secondary'} btn-sm" data-tier="${t.id}" ${!canEnter ? 'disabled' : ''}>Masuk</button>
          </div>`;
        }).join('')}
      </div>
    `, (wrap) => {
      wrap.querySelectorAll('[data-tier]').forEach((b) => {
        b.onclick = () => {
          const tier = ROOM_TIERS.find((x) => x.id === b.dataset.tier);
          wrap.remove();
          this.launchGame(game, tier);
        };
      });
    });
  }

  launchGame(game, tier) {
    this.activeGame = game;
    this.activeTier = tier;
    this.screen = 'arena';
    this.render();
  }

  renderArenaShell() {
    const g = this.activeGame;
    const t = this.activeTier;
    this.root.innerHTML = `
      <header class="topbar">
        <button class="btn btn-secondary btn-sm" id="btn-back-lobby">⬅️ Lobi</button>
        <div><b>${g.icon} ${g.name}</b> <span class="badge">${t.name}</span></div>
        <div class="wallet-row">
          <span class="coin-pill">🪙 ∞</span>
          <button class="btn btn-secondary btn-sm" id="btn-emote">😄</button>
        </div>
      </header>
      <div class="arena-shell" id="arena-mount"></div>
      <div id="modal-root"></div>
    `;

    this.root.querySelector('#btn-back-lobby').onclick = () => {
      if (this.cleanupArena) { this.cleanupArena(); this.cleanupArena = null; }
      this.screen = 'lobby';
      this.render();
    };
    this.root.querySelector('#btn-emote').onclick = () => {
      this.audio.playSfx('click');
      this.showModal('Emoticon Cepat', `<div class="arena-controls">
        ${['😄 Mantap!', '🔥 Gacor!', '👏 Hebat!', '😅 Waduh!'].map((em) => `<button class="btn btn-secondary" data-em="${em}">${em}</button>`).join('')}
      </div>`, (w) => {
        w.querySelectorAll('[data-em]').forEach((b) => { b.onclick = () => w.remove(); });
      });
    };

    const mountEl = this.root.querySelector('#arena-mount');
    const onFinish = ({ won, coinDelta, summary }) => {
      if (this.cleanupArena) { this.cleanupArena(); this.cleanupArena = null; }
      if (t.id === 'free') coinDelta = 0;
      if (g.engine !== 'slot' && coinDelta !== 0) {
        if (coinDelta > 0) this.economy.credit(coinDelta, t.currency, `Menang ${g.name}`);
        else this.economy.debit(Math.min(this.economy.getBalance(t.currency), Math.abs(coinDelta)), t.currency, `Kalah ${g.name}`);
      }
      if (g.engine !== 'slot') {
        this.profile.recordMatch({ gameId: g.id, gameName: g.name, category: g.category, won, coinDelta });
      }
      this.audio.playSfx(won ? 'win' : 'lose');
      this.showModal(won ? '🏆 Kemenangan!' : '🎯 Hasil Pertandingan', `
        <p>${summary}</p>
        <div class="list-row"><span>Perubahan Saldo</span><b>${coinDelta >= 0 ? '+' : ''}${coinDelta.toLocaleString()}</b></div>
        <div class="arena-controls">
          <button class="btn btn-accent" id="res-replay">Main Lagi</button>
          <button class="btn btn-secondary" id="res-lobby">Kembali ke Lobi</button>
        </div>
      `, (w) => {
        w.querySelector('#res-replay').onclick = () => { w.remove(); this.render(); };
        w.querySelector('#res-lobby').onclick = () => { w.remove(); this.screen = 'lobby'; this.render(); };
      });
    };

    const ctx = {
      container: mountEl,
      game: g,
      bet: t.entryBet || 5000,
      currency: t.currency,
      audio: this.audio,
      economy: t.id === 'free' ? { debit: () => ({ ok: true }), credit: () => ({ ok: true }) } : this.economy,
      profile: this.profile,
      onFinish
    };

    if (g.engine === 'domino') this.cleanupArena = mountDominoGame(ctx);
    else if (g.engine === 'card') this.cleanupArena = mountCardGame(ctx);
    else if (g.engine === 'slot') this.cleanupArena = mountSlotGame(ctx);
    else this.cleanupArena = mountCasualGame(ctx);
  }

  openProfileModal() {
    const s = this.state;
    this.showModal('👤 Profil Pemain', `
      <div class="list-row"><span>Nama</span><b>${s.profile.username}</b></div>
      <div class="list-row"><span>Level / XP</span><b>Lv.${s.profile.level} (${s.profile.xp}/${this.profile.xpForNextLevel(s.profile.level)})</b></div>
      <div class="list-row"><span>Total Main / Menang</span><b>${s.stats.gamesPlayed} / ${s.stats.gamesWon}</b></div>
      <h4>Riwayat Terbaru</h4>
      ${s.stats.history.slice(0, 5).map((h) => `<div class="list-row"><span>${h.gameName}</span><span>${h.won ? '✅' : '❌'} ${h.coinDelta >= 0 ? '+' : ''}${h.coinDelta.toLocaleString()}</span></div>`).join('') || '<p class="muted">Belum ada riwayat.</p>'}
    `);
  }

  openDailyModal() {
    const m = this.state.daily.missions;
    this.showModal('🎁 Hadiah Harian & Misi', `
      <div class="list-row"><span>Bonus Harian (Streak: ${this.state.daily.streak})</span>
        <button class="btn btn-accent btn-sm" id="claim-daily">Klaim (+${DAILY_REWARDS[this.state.daily.streak % 7].toLocaleString()})</button>
      </div>
      ${Object.entries(m).map(([k, v]) => `<div class="list-row">
        <span>Misi ${k} (${v.progress}/${v.target})</span>
        <button class="btn btn-primary btn-sm" data-m="${k}" ${v.claimed || v.progress < v.target ? 'disabled' : ''}>${v.claimed ? 'Sudah' : 'Klaim'}</button>
      </div>`).join('')}
      <div id="daily-msg" class="muted"></div>
    `, (w) => {
      w.querySelector('#claim-daily').onclick = () => {
        const r = this.economy.claimDailyBonus();
        w.querySelector('#daily-msg').textContent = r.ok ? `Berhasil klaim +${r.reward.toLocaleString()} Koin!` : r.error;
        if (r.ok) { this.audio.playSfx('win'); this.render(); }
      };
      w.querySelectorAll('[data-m]').forEach((b) => {
        b.onclick = () => {
          const r = this.economy.claimMission(b.dataset.m);
          if (r.ok) { this.audio.playSfx('win'); w.remove(); this.openDailyModal(); }
        };
      });
    });
  }

  openVipModal() {
    this.showModal('👑 VIP Lounge', `
      <div class="list-row"><span>Level VIP Saat Ini</span><b>VIP ${this.state.vip.level}</b></div>
      <div class="list-row"><span>Kemenangan Bulan Ini</span><b>${this.state.vip.monthlyWins}</b></div>
      <div class="list-row"><span>Total Koin Dimenangkan</span><b>${this.state.vip.monthlyCoinsWon.toLocaleString()}</b></div>
      <p class="muted">Hak istimewa VIP: Akses kamar Sultan, statistik bulanan, dan akses awal slot terbaru.</p>
    `);
  }

  openHPassModal() {
    this.showModal('🏆 H Pass & Turnamen', `
      <div class="list-row"><span>Musim Aktif</span><b>${this.state.hPass.season}</b></div>
      <div class="list-row"><span>Level H Pass</span><b>Lv.${this.state.hPass.level} (${this.state.hPass.xp}/200 XP)</b></div>
      <p class="muted">Mainkan Ludo, 9 Ball, dan mini-game Santai lainnya untuk menaikkan level H Pass!</p>
    `);
  }

  openShopModal() {
    this.showModal('🎨 Toko & Dekorasi (Simulasi)', `
      ${SHOP_ITEMS.map((i) => `<div class="list-row">
        <span><b>${i.name}</b> (${i.price.toLocaleString()} ${i.currency === 'hCoins' ? 'H-Koin' : 'Koin'})</span>
        <button class="btn btn-accent btn-sm" data-buy="${i.id}">Beli</button>
      </div>`).join('')}
      <div id="shop-msg" class="muted"></div>
    `, (w) => {
      w.querySelectorAll('[data-buy]').forEach((b) => {
        b.onclick = () => {
          const res = this.economy.buyShopItem(b.dataset.buy);
          w.querySelector('#shop-msg').textContent = res.ok ? `Berhasil membeli ${res.item.name}!` : res.error;
          if (res.ok) this.audio.playSfx('win');
        };
      });
    });
  }

  openLeaderboardModal() {
    const list = this.profile.getSimulatedLeaderboard();
    this.showModal('📊 Papan Peringkat', list.map((r, i) => `
      <div class="list-row" style="${r.isSelf ? 'border:1px solid var(--accent-gold)' : ''}">
        <span>#${i + 1} <b>${r.name}</b> (Lv.${r.level})</span>
        <b>🪙 ${r.coins.toLocaleString()}</b>
      </div>
    `).join(''));
  }

  openInboxModal() {
    this.showModal('✉️ Kotak Masuk', this.state.inbox.map((m) => `
      <div class="list-row">
        <div><b>${m.title}</b><br><small class="muted">${m.body}</small></div>
        <button class="btn btn-accent btn-sm" data-inb="${m.id}" ${m.claimed ? 'disabled' : ''}>${m.claimed ? 'Diklaim' : 'Klaim'}</button>
      </div>
    `).join(''), (w) => {
      w.querySelectorAll('[data-inb]').forEach((b) => {
        b.onclick = () => {
          const item = this.state.inbox.find((x) => x.id === b.dataset.inb);
          if (item && !item.claimed) {
            item.claimed = true;
            this.economy.credit(item.rewardCoins, 'coins', item.title, `inbox_${item.id}`);
            this.audio.playSfx('win');
            w.remove();
            this.openInboxModal();
          }
        };
      });
    });
  }

  openSettingsModal() {
    const st = this.state.settings;
    this.showModal('⚙️ Pengaturan', `
      <div class="list-row"><span>Volume Musik (BGM)</span><input type="range" id="set-bgm" min="0" max="1" step="0.1" value="${st.bgmVolume}"></div>
      <div class="list-row"><span>Volume Efek (SFX)</span><input type="range" id="set-sfx" min="0" max="1" step="0.1" value="${st.sfxVolume}"></div>
      <div class="list-row"><span>Bisukan Semua Audio</span><input type="checkbox" id="set-mute" ${st.muted ? 'checked' : ''}></div>
      <div class="list-row"><span>Kualitas Grafis</span><select id="set-gfx"><option value="high">Tinggi</option><option value="low">Hemat Baterai</option></select></div>
      <button class="btn btn-danger btn-sm" id="set-reset">Reset Data Lokal</button>
    `, (w) => {
      w.querySelector('#set-bgm').oninput = (e) => { st.bgmVolume = Number(e.target.value); this.save.save(this.state); };
      w.querySelector('#set-sfx').oninput = (e) => { st.sfxVolume = Number(e.target.value); this.save.save(this.state); };
      w.querySelector('#set-mute').onchange = (e) => { st.muted = e.target.checked; this.save.save(this.state); };
      w.querySelector('#set-gfx').value = st.graphics;
      w.querySelector('#set-gfx').onchange = (e) => { st.graphics = e.target.value; this.save.save(this.state); };
      w.querySelector('#set-reset').onclick = () => {
        this.save.reset();
        location.reload();
      };
    });
  }

  openServiceModal() {
    this.showModal('❓ Pusat Bantuan & Panduan', `
      <p><b>Nusantara Games Island</b> adalah platform simulasi hiburan berisi 69 mini-game lokal Indonesia & kasual.</p>
      <p class="muted">• Seluruh koin & H-Koin bersifat virtual simulasi (tidak ada transaksi uang asli).<br>
      • Jika koin habis, gunakan kamar <b>Latihan (Gratis)</b> atau klaim <b>Bonus Harian</b>.</p>
    `);
  }
}
