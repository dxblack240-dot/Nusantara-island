# Nusantara Games Island (Clean-Room HTML5 + Capacitor Android)

Replika clean-room lengkap dengan 69 mini-game teridentifikasi across 4 kategori (**Domino**, **Kartu & Poker**, **Santai / Papan & Fisika 2D**, serta **Slot Data-Driven 28 Tema**), dilengkapi Lobby, Profil Lokal, Koin & H-Koin, Bonus Harian, Misi, VIP, H Pass, Dekorasi/Toko Simulasi, Leaderboard, Inbox, Audio Prosedural WebAudio, dan Pengaturan.

## Menjalankan & Menguji di Lokal

```bash
# Jalankan pengujian otomatis (Node.js 18+)
npm test

# Jalankan server lokal untuk bermain di browser
npm run serve
# Buka http://localhost:8080
```

## Build Android APK (Capacitor)

Proyek ini sudah dilengkapi `capacitor.config.json` dengan `webDir: "game"`. Pada mesin dengan Node.js & Android SDK / Android Studio terpasang:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android   # atau ./android/gradlew assembleRelease
```
