export class ProfileManager {
  constructor(state, eventBus, saveManager) {
    this.state = state;
    this.bus = eventBus;
    this.saveManager = saveManager;
  }

  login(username, avatarId = null, password = '') {
    const clean = String(username || '').trim().slice(0, 18);
    if (clean.length < 2) {
      return { ok: false, error: 'Nama pemain minimal 2 karakter' };
    }
    this.state.profile.username = clean;
    if (avatarId) this.state.profile.avatarId = avatarId;
    if (password) this.state.profile.passwordHash = btoaSafe(password);
    this.state.profile.isLoggedIn = true;
    this.saveManager.save(this.state);
    this.bus.emit('profile:changed', { ...this.state.profile });
    return { ok: true, profile: this.state.profile };
  }

  addXp(xpAmount) {
    if (xpAmount <= 0) return;
    this.state.profile.xp += xpAmount;
    let needed = this.xpForNextLevel(this.state.profile.level);
    let leveledUp = false;
    while (this.state.profile.xp >= needed) {
      this.state.profile.xp -= needed;
      this.state.profile.level += 1;
      leveledUp = true;
      needed = this.xpForNextLevel(this.state.profile.level);
    }
    // H Pass XP
    this.state.hPass.xp += Math.round(xpAmount * 0.8);
    while (this.state.hPass.xp >= 200) {
      this.state.hPass.xp -= 200;
      this.state.hPass.level += 1;
    }
    this.saveManager.save(this.state);
    this.bus.emit('profile:changed', { ...this.state.profile, leveledUp });
    return leveledUp;
  }

  xpForNextLevel(level) {
    return 100 + (level - 1) * 75;
  }

  recordMatch({ gameId, gameName, category, won, coinDelta, xpEarned = 25 }) {
    this.state.stats.gamesPlayed += 1;
    if (won) {
      this.state.stats.gamesWon += 1;
      this.state.vip.monthlyWins += 1;
      if (coinDelta > 0) this.state.vip.monthlyCoinsWon += coinDelta;
    }

    if (!this.state.stats.byGame[gameId]) {
      this.state.stats.byGame[gameId] = { played: 0, won: 0, netCoins: 0 };
    }
    this.state.stats.byGame[gameId].played += 1;
    if (won) this.state.stats.byGame[gameId].won += 1;
    this.state.stats.byGame[gameId].netCoins += coinDelta;

    this.state.stats.history.unshift({
      gameId,
      gameName,
      category,
      won,
      coinDelta,
      at: new Date().toISOString()
    });
    if (this.state.stats.history.length > 30) {
      this.state.stats.history.length = 30;
    }

    // Update missions
    const missions = this.state.daily.missions;
    if (missions.play3 && !missions.play3.claimed) {
      missions.play3.progress = Math.min(missions.play3.target, missions.play3.progress + 1);
    }
    if (won && missions.win1 && !missions.win1.claimed) {
      missions.win1.progress = Math.min(missions.win1.target, missions.win1.progress + 1);
    }
    if (category === 'slot' && missions.spin5 && !missions.spin5.claimed) {
      missions.spin5.progress = Math.min(missions.spin5.target, missions.spin5.progress + 1);
    }

    this.addXp(won ? xpEarned * 2 : xpEarned);
    this.saveManager.save(this.state);
    this.bus.emit('stats:changed', { ...this.state.stats });
  }

  getSimulatedLeaderboard() {
    const rivals = [
      { name: 'RajaGaple99', level: 28, coins: 4850000, wins: 312 },
      { name: 'PutriNusantara', level: 24, coins: 3200000, wins: 245 },
      { name: 'SultanLudo', level: 19, coins: 2150000, wins: 190 },
      { name: 'MasterRemi_ID', level: 16, coins: 1450000, wins: 142 },
      { name: 'BintangBiliar', level: 12, coins: 890000, wins: 98 }
    ];
    rivals.push({
      name: this.state.profile.username,
      level: this.state.profile.level,
      coins: this.state.wallet.coins,
      wins: this.state.stats.gamesWon,
      isSelf: true
    });
    return rivals.sort((a, b) => b.coins - a.coins);
  }
}

function btoaSafe(str) {
  if (typeof btoa === 'function') return btoa(str);
  return Buffer.from(str, 'utf8').toString('base64');
}
