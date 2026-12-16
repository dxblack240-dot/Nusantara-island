# Gameplay Analysis — Mekanisme Detail Tiap Kategori Mini-Game

Analisis 17 aspek gameplay untuk setiap keluarga mini-game yang teridentifikasi dalam `minigame-inventory.md`.

## A. Keluarga Domino (Gaple, Kamar Bet, QiuQiu, Bonus QiuQiu, Kamar 5 Kartu, Bandar QQ)
1. **Nama & Tujuan**: Menghabiskan kartu domino di tangan (Gaple) atau membentuk kombinasi nilai tertinggi 9-9 (QiuQiu/QQ).
2. **Aturan**: Dek 28 kartu domino standar (0-0 s.d. 6-6). Gaple: sambungkan ujung kiri/kanan dengan angka cocok; jika tidak ada, lewat (*pass*). QiuQiu: 4 kartu dibagi jadi 2 pasang (kiri & kanan), dihitung jumlah titik modulo 10; spesial: Enam Dewa, Kembar, Murni Besar, Murni Kecil.
3. **Mekanisme & Kontrol**: Tap atau drag kartu dari hand ke ujung meja yang disorot (*valid drop highlight*). Di QiuQiu: tombol Cek/Ikut, Naik (*Raise*), All-In, Tutup (*Fold*), serta tombol tukar pasangan kartu.
4. **Menang / Kalah / Skor**: Gaple menang jika kartu habis duluan atau total titik terkecil saat meja terkunci (*gaple/deadlock*); bonus x2/x3/x4 untuk *single/double/triple* balak penutup. QiuQiu menang jika kombinasi pasangan lebih tinggi dari lawan/bandar.
5. **Giliran, Pemain & Mode**: 2–4 pemain (Gaple), 2–6 pemain (QiuQiu/Bandar QQ); mode Kamar Biasa, Kamar Bet, Turnamen, serta Meja AI Lokal & Pass-and-Play.
6. **Animasi, VFX & SFX**: Kocok & bagi kartu meluncur, kartu mendarat dengan efek pantul & debu tipis, highlight ujung valid, suara ketukan kayu/keramik domino, suara koin berpindah ke pemenang.
7. **Alur Layar**: Pra-pertandingan (pilih tier kamar & minimal koin -> meja tunggu) -> Saat pertandingan (meja hijau/kayu lanskap, timer giliran melingkar di avatar, tombol emoticon & quick chat) -> Pasca-pertandingan (popup hasil, rincian koin +/- & XP, tombol Main Lagi / Kembali ke Lobi).

## B. Keluarga Kartu & Poker (Remi, RemiPro, Remipoin, Crazy Remi, Cangkulan, Capsa Susun, Capsa Banting, Samgong, Gin Rummy, Texas variants, Video Poker, Caribbean Stud, Leng, Kartu Setan)
1. **Tujuan & Aturan**:
   - *Remi / Gin Rummy*: Membentuk *meld* (3-4 kartu sama atau urutan sejenis >=3) dan membuang kartu tak terpakai.
   - *Cangkulan*: Ikuti jenis (*suit*) kartu di meja; jika kosong, ambil dari dek (*cangkul*) hingga cocok; pemenang trik memulai putaran berikutnya.
   - *Capsa Susun*: Susun 13 kartu menjadi 3 baris (Depan 3, Tengah 5, Belakang 5) dengan aturan Belakang >= Tengah >= Depan; bandingkan poin antar baris.
   - *Capsa Banting (Big 2)*: Keluarkan kombinasi valid lebih tinggi dari meja (3 terkecil, 2 terbesar; urutan jenis Sekop > Hati > Keriting > Wajik atau standar lokal).
   - *Texas Hold'em (Klasik, New, Bonus, 6+, Crazy)*: 2 *hole card* + 5 *community card*; ronde taruhan Preflop, Flop, Turn, River; evaluasi 5-card best poker hand.
   - *Samgong / Video Poker / Caribbean Stud / Leng*: Aturan 3-kartu maks 30 (Samgong), 5-card draw paytable (Video Poker), 5-card vs dealer (Caribbean Stud), trick-taking lokal (Leng).
2. **Kontrol**: Tap pilih kartu (multi-select dengan animasi naik 16px), tombol *Susun Otomatis/Sortir*, *Buang/Mainkan*, *Lewat*, serta kontrol taruhan (*Check/Call/Raise/Fold*).
3. **Animasi, VFX & SFX**: Flip kartu 2D/pseudo-3D, kipas kartu di tangan, efek percikan emas saat *Royal Flush / Dragon / Capsa*, suara gesekan kartu & chip.
4. **Alur Layar**: Pra (pilih ruang/taruhan & tutorial singkat) -> Pertandingan (meja kartu oval, indikator giliran, timer) -> Pasca (showdown terbuka semua kartu, perhitungan skor/koin, tombol Main Lagi / Lobi).

## C. Keluarga Santai / Papan & Kasual (Ludo, Quick Ludo, Ludo Lite, Wood, Jagoan Ayam, Susun Kata, Ular Tangga, Congklak, Surakarta, SOS, 8 Ball, 9 Ball, Karambol, Kapal Perang, Wild Chess, Cat Cafe, Mancing Super)
1. **Papan Dadu & Giliran (Ludo, Quick Ludo, Ludo Lite, Ular Tangga)**: Lempar dadu 3D/2D dengan fisika pantul, bidak melompat petak demi petak, aturan tangkap bidak lawan (*kick*), *safe zone* bintang, bonus lempar jika keluar 6 atau tangkap lawan.
2. **Papan Strategi Tradisional (Congklak, Surakarta, SOS, Wild Chess, Kapal Perang)**:
   - *Congklak*: 2 baris x 7 lubang kecil + 2 lumbung; sebar biji searah jarum jam, *nembak* lubang seberang jika berhenti di lubang kosong sisi sendiri.
   - *Surakarta*: Papan 6x6 dengan 4 busur sudut; menangkap bidak lawan wajib melewati minimal 1 jalur busur melingkar.
   - *SOS*: Grid NxN bergantian isi 'S' atau 'O'; membentuk garis lurus S-O-S memberi +1 poin & giliran ekstra.
   - *Wild Chess*: Catur standar dengan aturan validasi langkah lengkap (skak, skakmat, rokade, en passant) + mode varian kartu/buff kasual.
   - *Kapal Perang*: Penempatan 5 kapal pada grid 10x10 lalu tembak koordinat lawan secara bergantian.
3. **Fisika 2D (8 Ball, 9 Ball, Karambol)**:
   - Simulasi fisika 2D sub-step: gesekan meja, tumbukan elastis bola-bola dan bola-dinding (*cushion restitution*), garis bidik (*aiming guideline* + pantulan), kontrol power tarik-lepas, penalti *foul/scratch*.
4. **Puzzle & Aksi Kasual (Wood, Susun Kata, Jagoan Ayam, Cat Cafe, Mancing Super)**:
   - *Wood*: Drag-and-drop 3 blok kayu ke grid 9x9; hapus baris/kolom/sub-grid 3x3; combo & streak multiplier.
   - *Susun Kata*: Rangkai huruf acak pada roda/rak menjadi kata valid bahasa Indonesia (kamus lokal terintegrasi).
   - *Jagoan Ayam*: Duel timing & pemilihan jurus (Serang/Tangkis/Spesial) melawan AI/lawan.
   - *Cat Cafe*: Layani pesanan pelanggan kafe kucing dengan mencocokkan menu dalam batas waktu.
   - *Mancing Super*: Arahkan joran, tahan & lepas sesuai meteran tarikan (*tension bar*) untuk menangkap ikan berbagai kelas koin.

## D. Keluarga Slot / Mesin Bertema (28 Judul)
1. **Tujuan & Aturan**: Putar gulungan (*reel*) untuk mencocokkan simbol pada *payline* atau *ways-to-win* (243 / 1024 ways / cluster cascade).
2. **Mekanisme & Kontrol**: Tombol Spin (tap), Auto-Spin (tahan/opsi 10/50/100x), Bet +/-, Info Paytable. Fitur khusus per tema: *Wild*, *Scatter* (memicu Free Spins), *Cascading Reels* (Super Ace, Wild Bandito, Mahjong Ways, Aztec), *Multiplier*, dan *Until Bonus / Grand Jackpot* (simulasi koin virtual).
3. **Animasi, VFX & SFX**: Blur vertikal saat reel berputar, hentian bertahap kiri-ke-kanan (*staggered stop*) dengan efek *anticipation* saat 2 Scatter sudah mendarat, garis kemenangan menyala, hujan koin saat *Big Win / Mega Win / Super Win*.
