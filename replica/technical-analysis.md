# Technical Analysis — Pemilihan Engine, Arsitektur & Roadmap

## 1. Evaluasi & Keputusan Game Engine (Phase 2)

### Kondisi Lingkungan Saat Ini
- Belum ada proyek game sebelumnya di workspace.
- Lingkungan VM sandbox saat ini memiliki: **Node.js, npm, Python 3, Java** (`godot`, `unityhub`, `gradle`, `adb`, dan Android SDK **tidak terpasang**, serta akses internet keluar pada VM dinonaktifkan).

### Perbandingan Engine

| Kriteria | Godot Engine 4.x (GDScript) | Unity 6 (C#) | Web/HTML5 + Phaser/Canvas + Capacitor (Android) |
|---|---|---|---|
| Kemampuan Banyak Mini-Game | Sangat baik (Scene modular, ringan) | Sangat baik | Sangat baik (modul ES/TS terisolasi) |
| Performa Android | Sangat baik (native Vulkan/GLES3) | Baik (overhead runtime lebih besar) | Baik (WebGL/Canvas via Android WebView) |
| Ukuran Build APK | Ringan (~25-45 MB) | Berat (~80-150+ MB) | Ringan (~10-25 MB) |
| Kemudahan Maintenance | Tinggi (GDScript ringkas, 1 bahasa) | Tinggi (C#) | Tinggi (JS/TS, zero compile lag) |
| Dapat Dijalankan & Diuji di VM Ini? | **Tidak** (binary `godot` & Android template tidak ada di VM) | **Tidak** (Unity Editor tidak ada di VM) | **Ya, 100%** (dapat dijalankan, diuji otomatis via `node --test`, & dimainkan langsung di browser/Canvas) |

### Keputusan Arsitektur yang Direkomendasikan
Karena target utama meminta **eksekusi nyata yang diuji penuh, bukan kode tanpa verifikasi**, terdapat dua opsi yang perlu dikonfirmasi sebelum Phase 3 dimulai:
1. **Opsi A (Disarankan untuk Eksekusi & Verifikasi Langsung + Android Wrapper): HTML5 / Modular Web Engine (Canvas 2D / WebGL + Audio Web API) siap-bungkus Capacitor Android**
   - Seluruh 60+ mini-game, AI lawan, fisika 2D, audio prosedural, sistem save lokal, dan UI responsif lanskap dapat **dibangun, dijalankan, diuji unit/integrasi dengan `node --test`, dan dimainkan langsung** di lingkungan ini, serta dilengkapi struktur proyek Android Capacitor (`capacitor.config.json`, `android/` manifest) siap build APK di mesin ber-Android SDK.
2. **Opsi B (Prioritas #1 Native Engine): Godot Engine 4.x (GDScript)**
   - Menghasilkan seluruh struktur proyek Godot 4.x (`project.godot`, `.tscn`, `.gd`, `export_presets.cfg`), namun kompilasi & pengujian runtime Godot serta export APK tidak dapat dieksekusi di VM ini karena binary `godot` dan Android SDK tidak tersedia.

## 2. Arsitektur Proyek Modular

```text
game/
├── core/                  # GameState, EventBus, SaveManager, AudioManager, EconomyManager
├── ui/                    # ScreenManager (stack), ThemeTokens, Components, Modals
├── lobby/                 # MainLobby, CategoryTabs, RoomSelector, Profile, Shop, VIP, HPass
├── minigames/
│   ├── _shared/           # CardDeck, DominoSet, Physics2D, SlotEngine, AIFramework
│   ├── domino/            # Gaple, KamarBet, QiuQiu, BonusQiuQiu, Kamar5Kartu, BandarQQ
│   ├── card/              # Remi (4), Cangkulan, CapsaSusun, CapsaBanting, Samgong, GinRummy, Texas (5), VideoPoker, CaribbeanStud, Leng, KartuSetan
│   ├── casual/            # Ludo (3), Wood, SusunKata, JagoanAyam, UlarTangga, Congklak, Surakarta, SOS, Billiard (8/9 Ball), Karambol, KapalPerang, WildChess, CatCafe, MancingSuper
│   └── slot/              # Data-driven SlotEngine + 28 konfigurasi tema unik
├── assets/                # Aset orisinal (SVG/PNG/WebAudio prosedural)
└── tests/                 # Automated unit & integration tests per modul
```

## 3. Strategi Optimasi Android
- **Lazy Loading & Unloading**: Modul mini-game hanya dimuat saat pemain masuk ke arena (`S05`) dan dilepaskan dari memori saat kembali ke lobi (`S03`).
- **Object Pooling**: Digunakan pada kartu, koin, partikel kemenangan, dan bola/bidak fisika.
- **Audio & Asset Budget**: Kompresi tekstur/sprite atlas terpadu dan sintesis/kompresi audio ringan agar total ukuran tetap efisien.
- **Responsive Safe Area**: Layout lanskap adaptif dengan batas aman (*safe area*) untuk notch/navigation bar Android.

## 4. Roadmap Pengerjaan (Phase 1–9)
- **Phase 1 — Research**: Selesai (`replica/*.md` & `feature-matrix.csv`).
- **Phase 2 — Technical Architecture**: Selesai (menunggu konfirmasi Opsi Engine A vs B).
- **Phase 3 — Core System**: EventBus, SaveManager, EconomyManager, AudioManager, UI Framework, Main Lobby, Profile, Settings.
- **Phase 4 — Mini-Game Development**: Batch 1 (Domino), Batch 2 (Kartu & Poker), Batch 3 (Santai & Fisika), Batch 4 (Slot Engine 28 Tema).
- **Phase 5 — Integration**: Hubungkan seluruh modul ke Lobby, XP/Level, Daily Bonus, VIP, H Pass, Dekorasi.
- **Phase 6 — Visual Polish**: Animasi transisi, game feel, partikel, SFX.
- **Phase 7 — Optimization**: Memory cleanup, pooling, FPS profiling.
- **Phase 8 — QA & Parity**: Automated test suite + parity check (`parity.py`, `sweep.py`).
- **Phase 9 — Final Build**: Persiapan & verifikasi paket build Android.
