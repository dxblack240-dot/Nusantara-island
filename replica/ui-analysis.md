# UI/UX Analysis — Struktur Layar, Alur & Komponen

Analisis sistem antarmuka berbasis prinsip clean-room (`replica-recon` & `replica-design`) untuk proyek replika beridentitas orisinal.

## 1. Inventarisasi Layar (Screen Inventory)

| ID | Layar | Rute / Akses | Tujuan | Komponen Utama | State |
|---|---|---|---|---|---|
| S01 | Splash & Loading | Boot aplikasi | Inisialisasi Save/Audio/Assets | Logo orisinal, Progress Bar, Tips bermain | loading, error |
| S02 | Login / Pilih Profil | Setelah S01 (jika belum login) | Masuk akun lokal / Guest | Input Username, Pilihan Avatar, Guest Login | default, validation-error |
| S03 | Main Lobby | Hub utama | Memilih kategori & mini-game | Top Bar (Avatar, Level, Koin, H-Koin, VIP, Settings), Category Tabs, Game Carousel, Bottom Dock | default, filtered, empty-search |
| S04 | Game Room Selector | Tap kartu mini-game di S03 | Memilih tier kamar / mode AI | Daftar Room Tier (Pemula/Menengah/VIP/Turnamen), Info Min-Koin, Tombol Tutorial | default, insufficient-coins |
| S05 | Mini-Game Table / Arena | Masuk dari S04 | Gameplay utama mini-game | HUD Meja (Avatar pemain, Timer, Saldo), Area Main, Quick Chat/Emoticon, Tombol Pause/Keluar | playing, paused, tutorial-overlay |
| S06 | Match Result Modal | Akhir ronde di S05 | Menampilkan hasil & hadiah | Banner Menang/Kalah, Rincian Koin/XP, Tombol Main Lagi & Kembali ke Lobi | win, lose, draw |
| S07 | Player Profile & Stats | Tap Avatar di S03 | Melihat statistik & riwayat | Kartu Profil, Bingkai, Level/XP Bar, Statistik per Kategori, Riwayat Match | default, edit-name |
| S08 | Shop & Dekorasi | Tap Toko / Dekorasi di S03 | Membeli & memakai kosmetik | Tab Bingkai/Efek/Emoticon/Koin Simulasi, Preview, Tombol Beli/Pakai | default, owned, equipped |
| S09 | Daily Bonus & Misi | Tap Hadiah / Misi di S03 | Klaim bonus harian & misi | Grid 7 Hari, Daftar Misi Harian, Progress Bar, Tombol Klaim | claimable, claimed |
| S10 | VIP Lounge | Tap ikon VIP di S03 | Info level VIP & klaim harian | Tier VIP 1-8, Daftar Hak Istimewa, Statistik Bulanan | locked, active |
| S11 | H Pass & Turnamen | Tap H Pass di S03 | Jalur hadiah musiman & turnamen | Track Gratis vs Pass, Daftar Turnamen (Ludo/9 Ball), Bracket/Skor | active, completed |
| S12 | Leaderboard | Tap Ranking di S03 | Papan peringkat pemain | Tab Koin / Level / Kemenangan, Daftar Top 50 + Posisi Pemain | loaded |
| S13 | Inbox & Notifikasi | Tap Surat di S03 | Pesan hadiah & pengumuman | Daftar Pesan, Detail Pesan, Tombol Klaim Semua | unread, empty |
| S14 | Settings Modal | Tap Gear di S03 / S05 | Pengaturan audio, grafis, bahasa | Slider BGM/SFX, Kualitas Grafis, Bahasa (ID/EN), Reset Data | default |
| S15 | Tutorial & Service | Tap `?` di S04 / Service di S03 | Panduan aturan & bantuan lokal | Accordion Aturan per Game, FAQ | default |

## 2. Alur Pengguna Utama (User Flows)

```
F01 Masuk & Bermain Mini-Game
    S01 (Splash) -> S02 (Profil Lokal) -> S03 (Main Lobby) -> S04 (Pilih Room) -> S05 (Arena Main) -> S06 (Hasil) -> S03/S05
    Happy path clicks: 4 klik dari Lobby ke meja bermain.
    Edge cases: Koin kurang dari syarat room (tawarkan klaim bonus/mode gratis), keluar tengah ronde.

F02 Klaim Bonus & Progres
    S03 (Main Lobby) -> S09 (Bonus/Misi) -> Klaim Koin & XP -> Update Saldo Top Bar
    Edge cases: Anti-double-claim berdasarkan tanggal lokal & ID transaksi.

F03 Kustomisasi Profil & Dekorasi
    S03 -> S08 (Shop/Dekorasi) -> Beli dengan Koin Simulasi -> Pasang Bingkai -> Tampil di S03 & S05
```

## 3. Karakteristik Visual & Token Desain (Orisinal, Terinspirasi Nuansa Tropis-Kasual)
- **Orientasi**: Lanskap (16:9 / responsif *safe area* untuk rasio layar Android modern 18:9 s.d. 21:9).
- **Palet Warna Orisinal (*Nusantara Tropis & Emas*)**:
  - Background Utama: `#0E2A38` (Teal Laut Dalam) & `#153B4E` (Surface Panel).
  - Aksen Utama: `#F5B731` (Emas Hangat) & `#FF7A2F` (Oranye Tropis untuk CTA).
  - Status: `#2ECC71` (Menang/Aktif), `#E74C3C` (Kalah/Peringatan), `#F8FAFC` (Teks Utama).
- **Tipografi & Hierarki**: Font sans-serif tegas untuk angka/koin (`tabular-nums`) dan display rounded untuk judul kartu game; ukuran sentuh minimum `48x48 dp` untuk semua tombol Android.
- **Aturan Clean-Room**: Zero aset/logo/musik/teks dari aplikasi referensi. Semua ikon, kartu domino, kartu remi, papan ludo, dan simbol slot digambar/digenerate secara prosedural/orisinal.
