export const DAILY_REWARDS = [50000, 75000, 100000, 150000, 200000, 300000, 500000];

export const SHOP_ITEMS = [
  { id: 'frame_gold', type: 'frame', name: 'Bingkai Emas Tropis', price: 150000, currency: 'coins' },
  { id: 'frame_batik', type: 'frame', name: 'Bingkai Batik Megamendung', price: 250000, currency: 'coins' },
  { id: 'frame_royal', type: 'frame', name: 'Bingkai Raja Pulau', price: 5000, currency: 'hCoins' },
  { id: 'table_wood', type: 'table', name: 'Meja Jati Klasik', price: 120000, currency: 'coins' },
  { id: 'table_ocean', type: 'table', name: 'Meja Samudra Biru', price: 200000, currency: 'coins' },
  { id: 'pack_nusantara', type: 'emoticon', name: 'Paket Emoticon Nusantara', price: 80000, currency: 'coins' }
];

export class EconomyManager {
  constructor(state, eventBus, saveManager) {
    this.state = state;
    this.bus = eventBus;
    this.saveManager = saveManager;
  }

  getBalance(currency = 'coins') {
    return Number.MAX_SAFE_INTEGER; // koin & H-Koin unlimited
  }

  credit(amount, currency = 'coins', reason = 'reward', idempotencyKey = null) {
    if (amount <= 0) return { ok: false, error: 'Jumlah harus positif' };
    if (idempotencyKey && this.state.wallet.claimedKeys.includes(idempotencyKey)) {
      return { ok: false, error: 'Hadiah sudah pernah diklaim' };
    }
    this.state.wallet[currency] = (this.state.wallet[currency] || 0) + amount;
    if (idempotencyKey) {
      this.state.wallet.claimedKeys.push(idempotencyKey);
      if (this.state.wallet.claimedKeys.length > 200) {
        this.state.wallet.claimedKeys.shift();
      }
    }
    this._logTx('credit', amount, currency, reason);
    this.saveManager.save(this.state);
    this.bus.emit('wallet:changed', { ...this.state.wallet });
    return { ok: true, balance: this.state.wallet[currency] };
  }

  debit(amount, currency = 'coins', reason = 'bet') {
    if (amount <= 0) return { ok: false, error: 'Jumlah harus positif' };
    this._logTx('debit', amount, currency, reason);
    this.saveManager.save(this.state);
    this.bus.emit('wallet:changed', { ...this.state.wallet });
    return { ok: true, balance: this.state.wallet[currency] };
  }

  claimDailyBonus(todayStr = new Date().toISOString().slice(0, 10)) {
    if (this.state.daily.lastClaimDate === todayStr) {
      return { ok: false, error: 'Bonus harian hari ini sudah diklaim' };
    }
    const idx = this.state.daily.streak % DAILY_REWARDS.length;
    const reward = DAILY_REWARDS[idx];
    const key = `daily_${todayStr}`;
    const res = this.credit(reward, 'coins', `Bonus Harian Hari ${idx + 1}`, key);
    if (!res.ok) return res;
    this.state.daily.streak += 1;
    this.state.daily.lastClaimDate = todayStr;
    this.saveManager.save(this.state);
    return { ok: true, reward, day: idx + 1, streak: this.state.daily.streak };
  }

  claimMission(missionKey) {
    const m = this.state.daily.missions[missionKey];
    if (!m) return { ok: false, error: 'Misi tidak ditemukan' };
    if (m.claimed) return { ok: false, error: 'Misi sudah diklaim' };
    if (m.progress < m.target) return { ok: false, error: 'Misi belum selesai' };
    const todayStr = new Date().toISOString().slice(0, 10);
    const res = this.credit(m.reward, 'coins', `Misi: ${missionKey}`, `mission_${missionKey}_${todayStr}`);
    if (!res.ok) return res;
    m.claimed = true;
    this.saveManager.save(this.state);
    return { ok: true, reward: m.reward };
  }

  buyShopItem(itemId) {
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return { ok: false, error: 'Item tidak ditemukan' };

    if (item.type === 'frame' && this.state.decorations.ownedFrames.includes(item.id)) {
      return { ok: false, error: 'Bingkai sudah dimiliki' };
    }
    if (item.type === 'table' && this.state.decorations.ownedTables.includes(item.id)) {
      return { ok: false, error: 'Meja sudah dimiliki' };
    }
    if (item.type === 'emoticon' && this.state.decorations.ownedEmoticons.includes(item.id)) {
      return { ok: false, error: 'Paket emoticon sudah dimiliki' };
    }

    const paid = this.debit(item.price, item.currency, `Beli ${item.name}`);
    if (!paid.ok) return paid;

    if (item.type === 'frame') {
      this.state.decorations.ownedFrames.push(item.id);
      this.state.decorations.equippedFrame = item.id;
    } else if (item.type === 'table') {
      this.state.decorations.ownedTables.push(item.id);
      this.state.decorations.equippedTable = item.id;
    } else if (item.type === 'emoticon') {
      this.state.decorations.ownedEmoticons.push(item.id);
    }
    this.saveManager.save(this.state);
    this.bus.emit('decorations:changed', { ...this.state.decorations });
    return { ok: true, item };
  }

  _logTx(type, amount, currency, reason) {
    this.state.wallet.transactions.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      type,
      amount,
      currency,
      reason,
      at: new Date().toISOString()
    });
    if (this.state.wallet.transactions.length > 50) {
      this.state.wallet.transactions.length = 50;
    }
  }
}
