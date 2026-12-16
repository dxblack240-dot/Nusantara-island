export const CATEGORIES = [
  { id: 'all', label: 'Semua', icon: '🏝️' },
  { id: 'domino', label: 'Domino', icon: '🁣' },
  { id: 'card', label: 'Kartu', icon: '🃏' },
  { id: 'casual', label: 'Santai', icon: '🎲' },
  { id: 'slot', label: 'Slot', icon: '🎰' }
];

export const ROOM_TIERS = [
  { id: 'free', name: 'Latihan (Gratis)', minCoins: 0, entryBet: 0, multiplier: 1, currency: 'coins' },
  { id: 'pemula', name: 'Kamar Pemula', minCoins: 5000, entryBet: 5000, multiplier: 1, currency: 'coins' },
  { id: 'menengah', name: 'Kamar Menengah', minCoins: 50000, entryBet: 25000, multiplier: 2, currency: 'coins' },
  { id: 'vip', name: 'Kamar Sultan (VIP)', minCoins: 250000, entryBet: 100000, multiplier: 5, currency: 'coins' },
  { id: 'hpass', name: 'Kamar H-Koin', minCoins: 500, entryBet: 500, multiplier: 2, currency: 'hCoins' }
];

const slotDef = (id, name, icon, accent, rows = 3, cols = 5, mechanic = 'ways') => ({
  id, name, category: 'slot', engine: 'slot', variant: id, icon, accent,
  desc: `Mesin simulasi ${name} (${cols}x${rows}, ${mechanic === 'cascade' ? 'Cascading Multiplier' : mechanic === 'lines' ? 'Paylines' : '243 Ways'}) dengan Wild, Scatter & Free Spin.`,
  rows, cols, mechanic
});

export const GAME_CATALOG = [
  // === 1. DOMINO (6) ===
  { id: 'domino_gaple', name: 'Domino Gaple', category: 'domino', engine: 'domino', variant: 'gaple', icon: '🁣', accent: '#1ABC9C', desc: 'Kamar Biasa 4 pemain. Sambungkan angka ujung meja hingga kartu habis.' },
  { id: 'domino_bet', name: 'Domino Kamar Bet', category: 'domino', engine: 'domino', variant: 'gaple_bet', icon: '🁩', accent: '#16A085', desc: 'Gaple taruhan tinggi dengan bonus lipat ganda balak penutup.' },
  { id: 'domino_qiuqiu', name: 'Domino QiuQiu', category: 'domino', engine: 'domino', variant: 'qiuqiu', icon: '🂓', accent: '#E67E22', desc: 'Adu 4 kartu dibagi 2 pasang (nilai tertinggi 9-9).' },
  { id: 'domino_bonus_qq', name: 'Bonus QiuQiu', category: 'domino', engine: 'domino', variant: 'bonus_qq', icon: '🂒', accent: '#D35400', desc: 'QiuQiu dengan bonus kombinasi Enam Dewa, Kembar, Murni Besar/Kecil.' },
  { id: 'domino_5kartu', name: 'Kamar 5 Kartu', category: 'domino', engine: 'domino', variant: 'five_card', icon: '🁫', accent: '#2980B9', desc: 'Varian domino 5 kartu dengan evaluasi kombinasi terbaik.' },
  { id: 'domino_bandar_qq', name: 'Bandar QQ', category: 'domino', engine: 'domino', variant: 'bandar_qq', icon: '👑', accent: '#F39C12', desc: 'Tantang Bandar dengan sistem adu nilai pasang kartu QiuQiu.' },

  // === 2. KARTU & POKER (18) ===
  { id: 'card_remi', name: 'Remi', category: 'card', engine: 'card', variant: 'remi', icon: '🃏', accent: '#27AE60', desc: 'Bentuk set & urutan (run) dari 52 kartu remi standar.' },
  { id: 'card_remipro', name: 'RemiPro', category: 'card', engine: 'card', variant: 'remipro', icon: '♠️', accent: '#229954', desc: 'Mode Remi cepat dengan penalti poin kartu sisa lebih besar.' },
  { id: 'card_remipoin', name: 'Remipoin', category: 'card', engine: 'card', variant: 'remipoin', icon: '♦️', accent: '#1E8449', desc: 'Akumulasi poin antar ronde dengan target kemenangan cepat.' },
  { id: 'card_crazy_remi', name: 'Crazy Remi', category: 'card', engine: 'card', variant: 'crazy_remi', icon: '🌀', accent: '#117A65', desc: 'Varian Remi dengan kartu liar (2 sebagai wild) & aksi ekstra.' },
  { id: 'card_cangkulan', name: 'Cangkulan', category: 'card', engine: 'card', variant: 'cangkulan', icon: '⛏️', accent: '#8E44AD', desc: 'Ikuti jenis kartu di meja atau cangkul dari dek hingga cocok.' },
  { id: 'card_capsa_susun', name: 'Capsa Susun', category: 'card', engine: 'card', variant: 'capsa_susun', icon: '🎴', accent: '#C0392B', desc: 'Susun 13 kartu menjadi formasi 3-5-5 dan adu tiap baris.' },
  { id: 'card_capsa_banting', name: 'Capsa Banting', category: 'card', engine: 'card', variant: 'capsa_banting', icon: '💥', accent: '#E74C3C', desc: 'Habiskan 13 kartu (Big 2) dengan kombinasi single, pair, atau 5-kartu.' },
  { id: 'card_samgong', name: 'Samgong', category: 'card', engine: 'card', variant: 'samgong', icon: '3️⃣', accent: '#D35400', desc: '3 kartu remi dengan nilai mendekati atau tepat 30.' },
  { id: 'card_gin_rummy', name: 'Gin Rummy', category: 'card', engine: 'card', variant: 'gin_rummy', icon: '🍸', accent: '#2980B9', desc: 'Rangkai meld, kurangi deadwood, lalu Knock atau Gin!' },
  { id: 'card_texas', name: 'Texas Hold\'em', category: 'card', engine: 'card', variant: 'texas', icon: '🤠', accent: '#1F618D', desc: 'Poker 2 hole card + 5 community card dengan Preflop-River.' },
  { id: 'card_new_texas', name: 'New Texas', category: 'card', engine: 'card', variant: 'new_texas', icon: '🌟', accent: '#2471A3', desc: 'Texas Hold\'em tempo cepat dengan tombol aksi instan.' },
  { id: 'card_bonus_texas', name: 'Bonus Texas', category: 'card', engine: 'card', variant: 'bonus_texas', icon: '🎁', accent: '#5499C7', desc: 'Texas Hold\'em dengan bonus jackpot untuk Three of a Kind+.' },
  { id: 'card_6plus_texas', name: '6+ Texas', category: 'card', engine: 'card', variant: 'texas_6plus', icon: '🔥', accent: '#A93226', desc: 'Short Deck Hold\'em (36 kartu: 6-A), Flush mengalahkan Full House.' },
  { id: 'card_crazy_texas', name: 'Crazy Texas', category: 'card', engine: 'card', variant: 'crazy_texas', icon: '⚡', accent: '#7D3C98', desc: 'Texas Hold\'em dengan multiplier pot dinamis tiap ronde.' },
  { id: 'card_video_poker', name: 'Video Poker', category: 'card', engine: 'card', variant: 'video_poker', icon: '🖥️', accent: '#2E86C1', desc: '5-Card Draw solo: pilih kartu Hold, tukar sisanya, raih paytable.' },
  { id: 'card_caribbean_stud', name: 'Caribbean Stud', category: 'card', engine: 'card', variant: 'caribbean_stud', icon: '🏝️', accent: '#17A589', desc: '5 kartu langsung melawan Dealer tanpa kartu komunitas.' },
  { id: 'card_leng', name: 'Leng', category: 'card', engine: 'card', variant: 'leng', icon: '🏮', accent: '#BA4A00', desc: 'Permainan kartu trik tradisional Indonesia dengan poin kartu.' },
  { id: 'card_setan', name: 'Kartu Setan', category: 'card', engine: 'card', variant: 'kartu_setan', icon: '👹', accent: '#922B21', desc: 'Buang pasangan angka sama dan hindari memegang kartu Joker terakhir.' },

  // === 3. SANTAI / PAPAN & KASUAL (17) ===
  { id: 'casual_ludo', name: 'Ludo Klasik', category: 'casual', engine: 'board', variant: 'ludo', icon: '🎲', accent: '#E74C3C', desc: 'Lempar dadu dan antarkan 4 bidak ke rumah tengah sebelum lawan.' },
  { id: 'casual_quick_ludo', name: 'Quick Ludo', category: 'casual', engine: 'board', variant: 'quick_ludo', icon: '⚡', accent: '#F39C12', desc: 'Ludo cepat: 1 bidak sudah di jalur, cukup 2 bidak finish untuk menang.' },
  { id: 'casual_ludo_lite', name: 'Ludo Lite', category: 'casual', engine: 'board', variant: 'ludo_lite', icon: '🪶', accent: '#3498DB', desc: 'Ludo ringkas 2 bidak per pemain untuk sesi singkat.' },
  { id: 'casual_wood', name: 'Wood', category: 'casual', engine: 'puzzle', variant: 'wood', icon: '🪵', accent: '#A04000', desc: 'Puzzle balok kayu 9x9. Bersihkan baris, kolom, atau kotak 3x3.' },
  { id: 'casual_jagoan_ayam', name: 'Jagoan Ayam', category: 'casual', engine: 'puzzle', variant: 'jagoan_ayam', icon: '🐓', accent: '#E67E22', desc: 'Duel taktis adu jurus & timing stamina melawan ayam jagoan AI.' },
  { id: 'casual_susun_kata', name: 'Susun Kata', category: 'casual', engine: 'puzzle', variant: 'susun_kata', icon: '🔤', accent: '#2E86C1', desc: 'Rangkai huruf acak menjadi kata bahasa Indonesia yang valid.' },
  { id: 'casual_ular_tangga', name: 'Ular Tangga', category: 'casual', engine: 'board', variant: 'ular_tangga', icon: '🐍', accent: '#27AE60', desc: 'Papan 1-100 dengan tangga naik dan ular turun melawan AI.' },
  { id: 'casual_congklak', name: 'Congklak', category: 'casual', engine: 'board', variant: 'congklak', icon: '🐚', accent: '#D35400', desc: 'Permainan tradisional 2x7 lubang + 2 lumbung dengan aturan tembak.' },
  { id: 'casual_surakarta', name: 'Surakarta', category: 'casual', engine: 'board', variant: 'surakarta', icon: '☸️', accent: '#7D3C98', desc: 'Papan strategi Jawa 6x6: tangkap bidak lewat jalur busur sudut.' },
  { id: 'casual_sos', name: 'SOS', category: 'casual', engine: 'board', variant: 'sos', icon: '⭕', accent: '#1ABC9C', desc: 'Tempatkan S atau O pada grid 6x6 untuk membentuk rangkaian SOS.' },
  { id: 'casual_8ball', name: '8 Ball Billiard', category: 'casual', engine: 'physics', variant: '8ball', icon: '🎱', accent: '#2C3E50', desc: 'Biliar fisika 2D: masukkan kelompok bola lalu bola 8.' },
  { id: 'casual_9ball', name: '9 Ball (H Pass)', category: 'casual', engine: 'physics', variant: '9ball', icon: '🟡', accent: '#F1C40F', desc: 'Biliar 9 bola berurutan dari angka terkecil hingga bola 9.' },
  { id: 'casual_karambol', name: 'Karambol', category: 'casual', engine: 'physics', variant: 'karambol', icon: '🎯', accent: '#B7950B', desc: 'Sentil striker untuk memasukkan koin warna & ratu ke 4 lubang sudut.' },
  { id: 'casual_kapal_perang', name: 'Kapal Perang', category: 'casual', engine: 'board', variant: 'battleship', icon: '🚢', accent: '#2874A6', desc: 'Tebak koordinat armada kapal lawan pada grid 8x8.' },
  { id: 'casual_wild_chess', name: 'Wild Chess', category: 'casual', engine: 'board', variant: 'chess', icon: '♟️', accent: '#34495E', desc: 'Catur lengkap dengan deteksi skak/skakmat & kartu buff kasual.' },
  { id: 'casual_cat_cafe', name: 'Cat Cafe', category: 'casual', engine: 'puzzle', variant: 'cat_cafe', icon: '🐱', accent: '#EC7063', desc: 'Layani pesanan pelanggan kafe kucing dengan cepat & tepat.' },
  { id: 'casual_mancing_super', name: 'Mancing Super', category: 'casual', engine: 'puzzle', variant: 'mancing', icon: '🎣', accent: '#1F618D', desc: 'Lempar kail & jaga ketegangan senar untuk menangkap ikan langka.' },

  // === 4. SLOT / MESIN BERTEMA (28) ===
  slotDef('slot_duofuduocai', 'Duo Fu Duo Cai', '🧧', '#C0392B', 3, 5, 'ways'),
  slotDef('slot_fafafa', 'Fa Fa Fa', '👴', '#E74C3C', 3, 5, 'lines'),
  slotDef('slot_fafafa2', 'Fa Fa Fa 2', '🏮', '#D35400', 3, 5, 'lines'),
  slotDef('slot_5dragon', '5 Dragon', '🐉', '#16A085', 3, 5, 'ways'),
  slotDef('slot_rezeki', 'Rezeki Nomplok', '💰', '#F39C12', 3, 5, 'lines'),
  slotDef('slot_panda', 'Panda', '🐼', '#27AE60', 3, 5, 'ways'),
  slotDef('slot_jinjibaoxi', 'JinJiBaoXi', '🐓', '#E67E22', 3, 5, 'ways'),
  slotDef('slot_777', 'SLOT777', '7️⃣', '#8E44AD', 3, 3, 'lines'),
  slotDef('slot_dominowild', 'Domino Wild', '🁡', '#2980B9', 3, 5, 'lines'),
  slotDef('slot_arowana', 'Golden Arowana', '🐟', '#D4AC0D', 3, 5, 'ways'),
  slotDef('slot_eyesfortune', 'Eyes of Fortune', '🧿', '#5B2C6F', 3, 5, 'lines'),
  slotDef('slot_5lions', '5 Lions', '🦁', '#B7950B', 3, 5, 'ways'),
  slotDef('slot_superace', 'Super Ace', '🂡', '#1F618D', 4, 5, 'cascade'),
  slotDef('slot_wildbandito', 'Wild Bandito', '🤠', '#7D3C98', 4, 5, 'cascade'),
  slotDef('slot_aztec', 'Aztec', '🗿', '#117A65', 5, 6, 'cascade'),
  slotDef('slot_fulushou', 'FULUSHOU', '🎋', '#C0392B', 3, 5, 'lines'),
  slotDef('slot_romax', 'Roma X', '🏛️', '#A04000', 3, 5, 'cascade'),
  slotDef('slot_easterndragon', 'Eastern Dragon', '🐲', '#148F77', 3, 5, 'ways'),
  slotDef('slot_lavaloot', 'Lava Loot', '🌋', '#BA4A00', 4, 5, 'cascade'),
  slotDef('slot_mahjongways', 'Mahjong Ways', '🀄', '#1E8449', 4, 5, 'cascade'),
  slotDef('slot_luckyneko', 'Lucky Neko', '🐱', '#E74C3C', 5, 6, 'cascade'),
  slotDef('slot_hurricanehorse', 'Hurricane Horse', '🐎', '#2E86C1', 3, 5, 'ways'),
  slotDef('slot_carnivalcow', 'Carnival Cow', '🐮', '#D35400', 3, 5, 'lines'),
  slotDef('slot_midnighthunting', 'Midnight Hunting', '🐺', '#1B2631', 4, 5, 'ways'),
  slotDef('slot_sibotakdesa', 'Si Botak Desa', '🏡', '#229954', 3, 5, 'lines'),
  slotDef('slot_kingatlantis', 'King of Atlantis', '🔱', '#1A5276', 4, 5, 'cascade'),
  slotDef('slot_trainriches', 'Train Riches', '🚂', '#7E5109', 3, 5, 'ways'),
  slotDef('slot_mesinbuah', 'Mesin Buah', '🍒', '#E67E22', 3, 3, 'lines')
];
