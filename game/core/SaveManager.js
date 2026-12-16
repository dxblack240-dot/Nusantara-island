const STORAGE_KEY = 'ngi_save_v1';

export class SaveManager {
  constructor(storage = null) {
    this.storage = storage || (typeof localStorage !== 'undefined' ? localStorage : createMemoryStorage());
  }

  load() {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return this.createDefaultState();
      const parsed = JSON.parse(raw);
      return this.migrate(parsed);
    } catch {
      return this.createDefaultState();
    }
  }

  save(state) {
    const snapshot = {
      ...state,
      schemaVersion: 1,
      updatedAt: new Date().toISOString()
    };
    this.storage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return snapshot;
  }

  reset() {
    const fresh = this.createDefaultState();
    this.save(fresh);
    return fresh;
  }

  migrate(data) {
    const def = this.createDefaultState();
    return {
      ...def,
      ...data,
      profile: { ...def.profile, ...(data.profile || {}) },
      wallet: { ...def.wallet, ...(data.wallet || {}) },
      vip: { ...def.vip, ...(data.vip || {}) },
      hPass: { ...def.hPass, ...(data.hPass || {}) },
      settings: { ...def.settings, ...(data.settings || {}) },
      decorations: { ...def.decorations, ...(data.decorations || {}) },
      daily: { ...def.daily, ...(data.daily || {}) },
      stats: { ...def.stats, ...(data.stats || {}) }
    };
  }

  createDefaultState() {
    return {
      schemaVersion: 1,
      profile: {
        id: 'NGI-' + Math.floor(100000 + Math.random() * 900000),
        username: 'Pemain Baru',
        avatarId: 'av_nusantara_1',
        passwordHash: '',
        level: 1,
        xp: 0,
        isLoggedIn: false
      },
      wallet: {
        coins: 500000,
        hCoins: 10000,
        transactions: [],
        claimedKeys: []
      },
      vip: {
        level: 1,
        points: 100,
        monthlyWins: 0,
        monthlyCoinsWon: 0,
        lastDailyVipClaim: ''
      },
      hPass: {
        season: 'Musim Nusantara 1',
        level: 1,
        xp: 0,
        isPremium: false,
        claimedTiers: []
      },
      decorations: {
        equippedFrame: 'frame_classic',
        ownedFrames: ['frame_classic'],
        equippedTable: 'table_emerald',
        ownedTables: ['table_emerald'],
        ownedEmoticons: ['pack_basic']
      },
      daily: {
        streak: 0,
        lastClaimDate: '',
        missions: {
          play3: { progress: 0, target: 3, reward: 50000, claimed: false },
          win1: { progress: 0, target: 1, reward: 100000, claimed: false },
          spin5: { progress: 0, target: 5, reward: 30000, claimed: false }
        }
      },
      inbox: [
        {
          id: 'welcome_1',
          title: 'Selamat Datang di Nusantara Games Island!',
          body: 'Nikmati 69 mini-game kartu, domino, papan tradisional, biliar, dan slot simulasi.',
          rewardCoins: 100000,
          claimed: false,
          date: '2026-12-16'
        }
      ],
      stats: {
        gamesPlayed: 0,
        gamesWon: 0,
        byGame: {},
        history: []
      },
      settings: {
        bgmVolume: 0.6,
        sfxVolume: 0.8,
        muted: false,
        graphics: 'high',
        language: 'id',
        vibration: true
      }
    };
  }
}

export function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear()
  };
}
