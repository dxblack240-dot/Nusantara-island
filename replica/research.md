# Research Report — Higgs Games Island (`com.neptune.domino`)

Tanggal Riset: 2026-12-16
Target Platform: Android (Minimal Android 7.0+, orientasi lanskap untuk lobi & sebagian besar meja permainan)
Developer Referensi: HIGGS TECHNOLOGY CO., LIMITED (aplikasi resmi menggunakan dual engine Cocos2d-X dan Unity3D).

## 1. Ringkasan Eksekutif

**Higgs Games Island** (sebelumnya dikenal luas sebagai *Higgs Domino Island*) adalah platform game kasual, papan tradisional Indonesia, permainan kartu, dan simulasi mesin bertema (*slot*) berbasis koin virtual dengan fitur sosial dan turnamen (*H Pass*).

## 2. Fakta Terverifikasi vs. Perkiraan vs. Belum Diketahui

### A. Fakta Terverifikasi (Berdasarkan S1–S7)
1. **Identitas Aplikasi**: Package `com.neptune.domino`, rating IGRS 18+ (permainan simulasi hiburan, bukan perjudian uang asli), 100M+ unduhan di Google Play.
2. **Kategori Permainan**:
   - **Domino**: Kamar Biasa (Gaple), Kamar Bet, QiuQiu (QQ/99), Bonus QiuQiu, Kamar 5 Kartu, Bandar QQ.
   - **Kartu / Poker**: Remi, RemiPro, Remipoin, Crazy Remi, Cangkulan, Capsa Susun, Capsa Banting, Samgong, Gin Rummy, Texas Hold'em (Texas, New Texas, Bonus Texas, 6+ Texas, Crazy Texas), Video Poker, Caribbean Stud, Leng.
   - **Santai / Papan & Kasual**: Ludo (Normal, Quick Ludo, Lite, H Pass), Wood, Jagoan Ayam, Susun Kata, Ular Tangga, Congklak, Surakarta, SOS, 8 Ball, 9 Ball (H Pass), Karambol, Kapal Perang, Wild Chess, Cat Cafe, Mancing Super.
   - **Slot / Mesin Bertema**: Duo Fu Duo Cai, Fa Fa Fa, Fa Fa Fa 2, 5 Dragon, Rezeki Nomplok, Panda, JinJiBaoXi, SLOT777, Domino Wild, Golden Arowana, Eyes of Fortune, 5 Lions, Super Ace, Wild Bandito, Aztec, FULUSHOU, Roma X, Eastern Dragon, Lava Loot, Mahjong Ways, Lucky Neko, Hurricane Horse, Carnival Cow, Midnight Hunting, Si Botak Desa, King of Atlantis, Train Riches, serta Mesin Buah di Capsa Susun.
3. **Sistem Utama Lobi & Metagame**:
   - Mata uang virtual (Koin Emas / Chip, H-Koin untuk kamar kasual/turnamen tertentu).
   - Sistem VIP (hak istimewa, akses awal game beta seperti Midnight Hunting, statistik bulanan VIP).
   - Sistem Dekorasi (bingkai avatar, efek khusus, emoticon interaktif dalam pertandingan).
   - H Pass (sistem turnamen & progres musiman untuk game kasual seperti Ludo dan 9 Ball).
   - Toko (pembelian item dekorasi/paket koin simulasi), Hadiah/Bonus Harian, Layanan Pelanggan (*Service*), Keamanan Password akun, dan Fitur Kirim (transfer item/koin antar pemain — catatan: dalam replika lokal/offline harus dibatasi sebagai simulasi aman tanpa transaksi uang nyata).

### B. Perkiraan Arsitektural & UX (Berdasarkan pola platform kasual sejenis)
- Tata letak lobi menggunakan orientasi lanskap dengan bar atas (profil pemain, level, saldo Koin & H-Koin, VIP, Toko, Pengaturan), area tengah berupa kartu/ikon kategori permainan yang dapat digeser (*horizontal scroll/carousel*), serta bar bawah (Event, Hadiah, H Pass, Dekorasi, Inbox/Misi).
- Setiap mini-game memiliki pemilihan ruang (*room tier*) berdasarkan minimal koin/taruhan virtual atau mode turnamen.

### C. Belum Terkonfirmasi (Memerlukan verifikasi visual langsung jika user memiliki referensi tambahan)
- Tata letak persis tiap sub-event musiman terbaru (mis. *Poker World Rewards*, *Slot Master*).
- Keberadaan *Kartu Setan* pada versi terbaru 2.87 (tercatat di literatur lama S8, tidak muncul di changelog v1.14–v2.87).
- Detail aturan persis beberapa variasi proprietary seperti *Jagoan Ayam* dan *Cat Cafe* (mekanisme dasarnya diadaptasi secara bersih dengan aturan yang jelas dan dapat dimainkan).

## 3. Ruang Lingkup Replika (Clean-Room)

Sesuai aturan `replica-recon` dan instruksi studio:
- **Dipertahankan**: Seluruh struktur lobi, navigasi, sistem progres, ekonomi koin virtual lokal/simulasi, seluruh kategori & mini-game teridentifikasi dengan aturan permainan asli yang lengkap dan dapat dimainkan.
- **Dikecualikan / Disesuaikan (Out of Scope)**:
  - Aset berhak cipta (logo Higgs, maskot, audio/musik proprietary, file hasil dekompilasi APK) -> diganti 100% dengan aset orisinal buatan sendiri.
  - Transaksi uang sungguhan (*Real-Money IAP*) & server live Higgs -> diganti dengan ekonomi virtual simulasi lokal & lawan AI cerdas / multiplayer lokal.
