# FIELDVERSE: Farm Tycoon Simulator

**BUILD. AUTOMATE. EXPAND.**

FIELDVERSE adalah game farming tycoon 3D isometrik yang berjalan di browser. Kamu memulai dengan lahan kecil, dua petak tanah, dan modal terbatas, lalu membangun perusahaan pertanian modern yang otomatis dan tersebar di sembilan wilayah.

Teknologi: HTML5, CSS3, JavaScript (ES Modules), Three.js 0.160 (WebGL), LocalStorage, dan Web Audio API. Tidak membutuhkan Unity, Unreal, atau compiler apa pun.

---

## 1. Cara mengekstrak ZIP

1. Unduh `FIELDVERSE_FINAL_PROJECT.zip`.
2. Klik kanan file tersebut lalu pilih **Extract All…** (Windows), atau klik dua kali (macOS). Di Linux: `unzip FIELDVERSE_FINAL_PROJECT.zip`.
3. Hasilnya adalah folder `FIELDVERSE/` yang berisi `index.html`, `package.json`, folder `src/`, dan lainnya.

## 2. Cara membuka project di VS Code

1. Buka VS Code.
2. Pilih **File → Open Folder…** lalu pilih folder `FIELDVERSE` (folder yang berisi `index.html`, bukan folder induknya).
3. VS Code akan menyarankan ekstensi **Live Server** (disarankan lewat `.vscode/extensions.json`). Klik **Install** bila muncul.

## 3. Cara memasang dependency

Langkah ini **tidak wajib** untuk bermain. Three.js sudah disertakan di `src/vendor/three.module.min.js`, sehingga game bisa langsung dijalankan dengan Live Server tanpa internet.

Jika ingin memakai perintah npm (server alternatif dan pengujian otomatis), pasang [Node.js](https://nodejs.org) versi 18 atau lebih baru, lalu di terminal VS Code (**Terminal → New Terminal**) jalankan:

```bash
npm install
```

Perintah ini memasang `three` (0.160.0) dan `http-server` (dev). Untuk menyalin ulang Three.js dari `node_modules` ke `src/vendor`, jalankan `npm run vendor`.

## 4. Cara menjalankan Live Server

1. Pastikan ekstensi **Live Server** (Ritwick Dey) sudah terpasang.
2. Di panel Explorer VS Code, klik kanan `index.html` → **Open with Live Server**.
   Bisa juga klik tombol **Go Live** di pojok kanan bawah VS Code.
3. Browser akan terbuka di `http://127.0.0.1:5500/index.html`.

> **Penting:** jangan membuka `index.html` dengan klik dua kali (alamat `file://`). Browser memblokir ES Modules dari `file://`, sehingga layar akan berhenti di "Menyiapkan ladang…". Selalu gunakan server lokal.

## 5. Cara menjalankan game

Pilih salah satu cara berikut:

- **Live Server**: lihat bagian 4.
- **npm**: setelah `npm install`, jalankan `npm start`. Game terbuka di `http://localhost:8080`.
- **Python** (bila terpasang): jalankan `python -m http.server 8080` di folder project, lalu buka `http://localhost:8080`.

Browser yang disarankan: Chrome, Edge, atau Firefox versi terbaru dengan akselerasi hardware aktif (dibutuhkan WebGL).

## 6. Cara memainkan game

Di menu utama, pilih **Permainan baru**, lalu **Mulai tutorial**. **Panel misi** di kiri atas memandu langkah demi langkah (lihat bagian *Tutorial interaktif*). Setelah tutorial selesai, panel yang sama memberi **satu rekomendasi langkah berikutnya** dan misi lanjutan.

Alur permainan:

**Rencanakan → Bangun → Tanam → Siram → Panen → Isi rak Toko Tani / jual di pasar → Riset → Otomatiskan → Perluas**

Lupa cara melakukan sesuatu? Buka **☷ Lainnya → 📖 Panduan**: langkah singkat untuk menanam, menyiram, memanen, menjual & Toko Tani, membangun, gudang, dan mengelola perkebunan, plus tabel tanaman dan daftar semua bangunan beserta fungsinya.

1. Gerakkan **Farm Manager** (karakter bertopi hijau dengan cincin & penanda emas). Tanam Selada dan Wortel di dua lahan awal, siram, lalu panen. **Manajer selalu berjalan ke lahan dulu**: kamu memilih lahan, ia mendatanginya, lalu bekerja.
2. **Toko Tani** (di samping gudang, menghadap jalan desa): datangi toko, isi rak dari gudang, lalu pembeli dari desa datang, mengantre di konter, dan membeli dengan harga pasar.
3. Atau bawa sendiri ke desa: di samping gudang tekan `F` → **Muat** hasil panen ke tas Manajer. Ikuti **jalan desa** ke timur sampai **Pasar Desa**, dekati kios, tekan `F`, pilih barang & jumlah, lalu **Jual**. (Cara cepat tanpa berjalan: menu Pasar → jual ke pengepul dengan harga 85%.)
4. Bangun lebih banyak **Lahan Tanam** dan **Jalan**. Terima **Kontrak** dan penuhi **permintaan warga** (tanda ❗) untuk hadiah lebih besar.
5. Di level 4 (setelah bertani sendiri cukup lama), bangun **Rumah Pekerja** (F$ 600), lalu rekrut pekerja (F$ 300, gaji F$ 6/menit). Pekerja *Tani* menanam ulang (sesuai "Tanaman rencana" lahan) dan memanen otomatis.
6. Di level 3, bangun **Kantor Riset** (F$ 900) untuk membuka tanaman baru, pabrik, mesin, truk, konveyor, dan peningkatan lainnya.
7. Bangun **Menara Air + Sprinkler** di dekat lahan agar tanaman tumbuh 30% lebih cepat dan kualitasnya naik.
8. Bangun pabrik, misalnya Penggilingan (Gandum → Tepung) atau Toko Roti (Tepung → Roti). Pabrik membutuhkan:
   - jalan yang menghubungkannya ke gudang,
   - operator (pekerja bertugas *Operator*), atau riset *Produksi Otomatis*,
   - pengangkut hasil: pekerja *Angkut*, **Garasi Truk**, atau **Konveyor** yang tersambung ke gudang.
9. Pasang **Penanam/Pemanen Otomatis** di tengah kelompok lahan. Mesin perlu diperbaiki saat ketahanannya habis.
10. Beli **wilayah baru** di menu Wilayah. Setiap wilayah punya bonus tanaman sendiri.
11. Beli **kendaraan** (menu Kendaraan atau Dealer di desa): Truk Pikap untuk membawa 60 unit ke pasar, Traktor untuk memanen & menanam sambil berkendara, Truk Antar + pekerja Sopir untuk penjualan otomatis.
12. Pantau tombol **Masalah** (kanan atas) dan **Laporan Efisiensi**. Keduanya menjelaskan apa yang macet dan bagaimana memperbaikinya.

**Tahap perusahaan:** Lahan Kecil → Pertanian Berkembang → dengan Fasilitas → dengan Pekerja → dengan Pabrik → Otomatis → Beberapa Wilayah → Perusahaan Pertanian Besar.

## 7. Kontrol kamera & karakter

| Aksi | Mouse / Keyboard | Layar sentuh |
|---|---|---|
| Gerakkan Farm Manager | W A S D (relatif terhadap arah kamera) | **Joystick** kiri bawah (8 arah + analog) |
| Berlari | Tahan `Shift` sambil W A S D | Dorong joystick sampai ujung |
| Manajer berjalan ke titik | Klik kanan di tanah, atau klik ganda | Ketuk ganda di tanah |
| Interaksi Manajer (panen, tanam, siram, perbaiki, gudang, kios, bicara, naik kendaraan) | `F` atau tombol **Aksi** | Tombol **Aksi** |
| Turun dari kendaraan | `G` atau tombol **Turun** | Tombol **Turun** |
| Mini-map besar / kecil | `M` atau tombol ⤢ | Tombol ⤢ |
| Lompat kamera ke lokasi | Klik mini-map | Ketuk mini-map |
| Kamera ikuti Manajer / bebas | `C` atau tombol **Ikuti** | Tombol **Ikuti** |
| Pilih & ikuti Manajer | Klik karakternya atau tombol **Manajer** | Ketuk tombol **Manajer** |
| Geser kamera | Seret klik kiri (mode Pilih), seret klik kanan, atau tombol panah | Geser satu jari di area kosong layar (bisa bersamaan dengan joystick) |
| Zoom | Roda mouse, atau `+` / `-` | Cubit dua jari |
| Putar kamera 90° | `Q` / `E` | — |
| Pilih objek / pekerja | Klik | Ketuk |
| Batal / kembali ke mode Pilih | `Esc` (atau klik kanan saat memakai alat) | Ketuk alat **Pilih** |
| Putar bangunan | `R` | Tombol **Putar** di panel objek |
| Hapus objek terpilih | `Delete` | Tombol **Hapus** |
| Jeda / lanjut | `Spasi` | Tombol **II** |
| Kecepatan 1×/2×/3× | `1` `2` `3` | Tombol kecepatan |
| Menu bangun / alat panen | `B` / `H` | Menu bawah (Bangun) · tombol 🧺 Panen muncul saat ada lahan siap panen |

Menggeser kamera secara manual melepas mode ikuti; menggerakkan Manajer dengan WASD atau joystick menyalakannya kembali.

**Joystick (Android & iOS):** muncul otomatis di perangkat layar sentuh (pengaturan *Joystick layar sentuh*: Otomatis / Selalu tampil / Sembunyikan). Dorongan kecil = berjalan pelan, dorongan penuh = berlari, lepas = berhenti. *Sensitivitas joystick* bisa diatur di Pengaturan. Joystick dan keyboard memakai sistem gerak yang sama. Mainkan dalam posisi **landscape** untuk pengalaman terbaik.

## 8. Cara menanam dan memanen

**Menanam**
**Interaksi berbasis jarak.** Menanam, menyiram, memanen, memperbaiki mesin, dan mengisi rak toko hanya terjadi bila Farm Manager berada di dekat objeknya. Saat kamu memilih lahan dari jauh, lahan itu menjadi **perintah**: Manajer mencari jalan (A*, tidak menembus bangunan), berjalan ke sana, memainkan animasi kerja, lalu hasilnya muncul. Perintah diantre dan dikerjakan **satu per satu** (maks. 16). Tujuan ditandai **bingkai emas + panah**, dan **pil status** di bawah layar menampilkan "Menuju lahan…", "Menanam…" + progres, serta jumlah antrean (✕ = batalkan semua). Menggerakkan Manajer secara manual (WASD/joystick) membatalkan antrean.

- Klik alat **Tanam**, pilih tanaman, lalu klik atau seret di atas lahan kosong. Setiap lahan yang diseret masuk antrean Manajer.
- Cara lain: pilih sebuah lahan lalu klik tombol tanaman di panel objek (Manajer berjalan ke lahan itu).
- Saat sudah berdiri di/dekat lahan: tekan `F` / tombol Aksi. F selalu menanam **benih yang sedang dipilih** (label tombol Aksi menampilkannya, mis. "Tanam Wortel"), bukan tanaman rencana lahan. Bila bibitnya habis dan uang tidak cukup, muncul pemberitahuan dan tidak ada tanaman lain yang ditanam. Selama Manajer menjalankan perintah, F tidak memotongnya.
- Perintah ke lahan membuat Manajer **masuk ke petak lahan** (bukan berhenti di sebelahnya) sebelum animasi menanam/menyiram/memanen. Lahan yang tidak bisa dijangkau ditolak saat diklik dengan alasannya.
- **Menyiram**: pilih lahan yang sedang tumbuh → **💧 Siram**, atau ☷ Lainnya → 💧 Siram (`J`) lalu klik/seret lahan. Siraman mempercepat pertumbuhan 25% selama 4 menit dan menghitung sebagai air untuk kualitas. Pekerja Tani juga menyiram lahan yang tidak terjangkau sprinkler.
- Bibit diambil dari lumbung. Jika stok habis dan kebijakan *Beli bibit otomatis* aktif (menu Gudang), bibit dibeli saat menanam. Bibit grosir (20+, diskon 15%) tersedia di Pasar → Beli bibit.

**Waktu tumbuh (waktu game, kecepatan 1×)**

| Tanaman | Waktu tumbuh |
|---|---|
| Selada | 60 detik |
| Wortel | 90 detik |
| Jagung | 2 menit |
| Tomat | 2,5 menit |
| Padi | 3 menit (butuh irigasi) |
| Gandum | 3,5 menit |
| Stroberi | 5 menit (butuh pupuk) |

Karena panen jauh lebih sering, hasil per panen lebih kecil (Selada & Wortel 2 unit, Jagung & Tomat 3, Padi 4, Gandum 5, Stroberi 3) dan harga bibit lebih tinggi. Keuntungan bersih per lahan sekitar F$ 12–14 per menit (sebelumnya ±F$ 10), dan sebagian besar tambahan itu "dibayar" dengan kerja Manajer berjalan ke lahan. Kontrak tanaman meminta lebih banyak unit dengan premi lebih kecil. Pupuk, siraman, sprinkler, riset Bibit Unggul, dan bonus wilayah tetap berlaku.

**Memanen**
- Lahan yang siap panen menampilkan tanda ✓ hijau.
- Tombol kuning **🧺 Panen** muncul saat ada lahan siap. Tekan, lalu klik atau seret di atas lahan (`H` di keyboard). Manajer berjalan ke setiap lahan dan memanen.
- Cara lain: pilih lahan lalu klik **🧺 Panen (Manajer ke sini)**, atau klik lahan yang sudah terpilih sekali lagi.
- Panen oleh **Farm Manager** memberi **+10% hasil**.
- Hasil masuk gudang. Jika gudang penuh, panen ditolak dan tanaman tetap aman di lahan.

**Kualitas (★)** naik bila lahan dipupuk dan disiram sprinkler minimal separuh masa tumbuh. Kualitas lebih tinggi berarti hasil panen lebih banyak.

## 9. Cara membangun

1. Klik **Bangun** (`B`), pilih kategori (Pertanian, Infrastruktur, Gudang, Irigasi, Mesin, Pabrik, Dekorasi), lalu klik **Pilih & taruh**.
2. Arahkan kursor ke dunia. Pratinjau **hijau** berarti posisi valid; **merah** berarti tidak valid (alasannya tampil di bilah petunjuk bawah).
3. Klik untuk menaruh. Jalan, konveyor, pagar, dan lahan bisa dibangun beruntun dengan menyeret. Tahan `Shift` agar tetap di mode bangun untuk bangunan besar.
4. Tekan `R` untuk memutar sebelum menaruh.
5. Pilih objek yang sudah ada untuk **Pindahkan** (gratis), **Putar**, atau **Hapus** (uang kembali 50%).

Tata letak sangat berpengaruh:
- Pekerja berjalan 2× lebih cepat di jalan.
- Pabrik yang tidak terhubung jalan ke gudang tidak bisa berproduksi.
- Pabrik yang jauh dari gudang lebih lama mengambil bahan.
- Sprinkler harus berada dalam radius 7 dari Menara Air.
- Dekorasi di sekitar Rumah Pekerja menambah efisiensi pekerja (maksimal +10%).

## 10. Cara menyimpan progres

- **Otomatis**: tersimpan setiap 30 detik (bisa diubah di Pengaturan), saat tab disembunyikan, dan saat browser ditutup.
- **Manual**: tekan `Esc` atau ☰ → **Simpan sekarang**.
- Data disimpan di **LocalStorage** browser, lengkap dengan checksum dan satu salinan backup otomatis. Jika save utama rusak, game memulihkan dari backup.
- **Ekspor/Impor**: Pengaturan → *Ekspor save (.json)* untuk mencadangkan atau memindahkan progres ke browser lain; tempel isinya lalu klik *Impor save*.

> Save terikat pada browser dan alamat yang sama. Membuka game lewat `127.0.0.1:5500` (Live Server) dan `localhost:8080` (npm) menghasilkan save yang **berbeda**. Gunakan Ekspor/Impor untuk memindahkannya.

## 11. Cara melanjutkan permainan

Buka game, lalu pilih **Lanjutkan** di menu utama. Save dari versi sebelumnya dimigrasikan otomatis: Farm Manager ditambahkan, pekerja lama mendapat penampilan & level, barang yang dibawa Manajer pindah ke tas, jalan desa dibuat, dan progres misi disesuaikan. Waktu sejak penyimpanan terakhir dihitung dari timestamp save, dan sebuah ringkasan "Selamat datang kembali" menampilkan apa yang terjadi selama kamu offline.

Yang **berjalan** saat offline:
- tanaman tumbuh;
- mesin otomatis menanam dan memanen;
- pabrik dengan *Produksi Otomatis* berproduksi;
- konveyor dan truk mengantar barang;
- riset berjalan.

Yang **berhenti** saat offline:
- pekerja beristirahat dan tidak digaji;
- kontrak dan pasar tidak berjalan, sehingga tenggat kontrak tidak hangus selama offline;
- warga, jam desa, dan Truk Antar juga berhenti (jam melanjutkan dari waktu save).

## Tutorial interaktif

Tutorial terdiri dari 9 misi berurutan. Setiap langkah dicentang otomatis dari aksi nyata di game: tombol yang benar-benar ditekan, lahan yang dibangun, benih yang ditanam, panen, dan penjualan. Tidak ada langkah yang ditandai selesai secara palsu.

| Misi | Isi |
|---|---|
| 1 Kenali Perkebunan | Gerakkan karakter; lihat tempat yang ditandai (lahan, gudang, Toko Tani, rumah) |
| 2 Pilih Benih | Buka 🌱 Tanam, pilih Wortel |
| 3 Saatnya Menanam! | Ketuk 2 lahan kosong: karakter berjalan lalu menanam (progres 0/2) |
| 4 Rawat Tanaman | Siram wortel (💧) |
| 5 Tunggu Tanaman Tumbuh | Sisa waktu ditampilkan; 3× mempercepat |
| 6 Waktunya Panen! | Tombol 🧺 Panen → ketuk lahan ✓ (hanya setelah siap) |
| 7 Simpan Hasil Panen | Buka 📦 Gudang |
| 8 Jual Hasil Panen | Isi rak Toko Tani, tunggu pembeli pertama |
| 9 Kembangkan Perkebunan | Buka 🏗️ Bangun, taruh 2 lahan baru |

Fitur tutorial:
- **Panel misi:** judul, tujuan, instruksi saat ini, tombol yang harus ditekan, progres (mis. 2/3), checklist ✓, tombol 💡 Petunjuk, dan tombol **Lewati**. Panel bisa disembunyikan menjadi pil kecil (▾).
- **Highlight:** cincin emas pada tombol yang harus ditekan, serta penanda ▼ di atas objek dunia (lahan kosong, lahan siap panen, gudang, Manajer). Penanda mengikuti kamera dan berubah menjadi panah di tepi layar bila objeknya di luar pandangan.
- **Popup instruksi singkat** saat langkah selesai (mis. "Panen berhasil! +5 Wortel…"), dan **banner** saat misi selesai atau misi baru terbuka.
- **Hadiah** uang & XP tiap misi, suara centang, serta efek partikel.
- **Panduan cerdas:**
  - Langkah yang sudah kamu kerjakan duluan ikut dicentang.
  - Panen tidak diminta sebelum tanaman siap.
  - Bila kamu diam 40 detik, petunjuk muncul otomatis (misi lanjutan: 100 detik).
- Tombol **Petunjuk** mengarahkan kamera ke objek tujuan. Instruksi kontrol menyesuaikan perangkat (HP atau keyboard/mouse).
- Progres tutorial **tersimpan di save** dan dilanjutkan setelah game dibuka lagi. Ulangi tutorial lewat **Pengaturan → Ulangi tutorial dari awal**; progres pertanian tidak hilang.
- Mode bangun punya tombol **⟳ Putar** dan **✕ Selesai** di bawah layar, sehingga nyaman dipakai di HP.

**Satu langkah dalam satu waktu:** kartu tutorial hanya menampilkan judul singkat, satu instruksi, progres (mis. 0/2), titik 9 langkah, tombol **Bantuan** (cara melakukannya + Lewati tutorial) dan **💡** (menunjuk lokasi/tombol). Tidak ada daftar panjang. Fitur lanjutan (riset, wilayah, kontrak, pekerja, pabrik, kamera) dijelaskan oleh kartu panduan fitur saat menunya pertama kali dibuka, oleh 📖 Panduan, dan oleh misi lanjutan. Langkah tutorial dicentang **berurutan**: langkah berikutnya baru aktif setelah langkah sebelumnya selesai, dan tutorial tidak pernah meminta panen sebelum ada tanaman yang siap. Save lama yang sedang di tengah tutorial dipetakan ke urutan baru tanpa hadiah ganda.

## Tidur (Rumah Manajer)

- Rumah Manajer (rumah kecil beratap hijau di samping jalan desa) sudah ada di permainan baru. Pada save lama, rumah ditaruh gratis di tempat kosong dekat gudang; bila tidak ada ruang, bangun di 🏗️ Bangun → Infrastruktur (F$ 250, maks. 1).
- **Malam = 19:00–05:00.** Datangi rumah lalu tekan `F` / tombol Aksi (**Tidur sampai 07:00**), atau pilih rumah → **😴 Tidur**. Bila Manajer jauh, ia berjalan pulang dulu.
- Muncul konfirmasi yang menjelaskan berapa lama waktu permainan maju. Setelah setuju, game **disimpan**, layar meredup, waktu dimajukan sampai **07:00 hari berikutnya** dengan menjalankan simulasi biasa, lalu game **disimpan lagi** dan ringkasan pagi ditampilkan (lahan siap panen, produk dibuat, perubahan saldo).
- Karena memakai simulasi biasa, tanaman tumbuh **sebesar waktu yang lewat** (malam ±4–6 menit permainan; Selada siap, Stroberi belum). Pabrik bekerja, gaji & perawatan dibayar, kontrak tetap berjalan. Tidak ada pertumbuhan instan dan hari tidak diulang.
- Alasan tidak bisa tidur selalu ditampilkan: belum malam (dengan jam sekarang), belum di rumah, masih di kendaraan, atau Manajer masih menjalankan perintah.

## Level & XP

- **Kebutuhan XP per level** = `150 × level^1,6 × faktor awal`, dengan faktor awal `min(1; 0,4 + 0,12 × (level − 1))`:

  | Naik ke | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 11 |
  |---|---|---|---|---|---|---|---|---|
  | XP | 60 | 237 | 557 | 1.048 | 1.734 | 2.630 | 3.464 | 5.970 |

  Level 1–5 ringan; mulai level 6 kurva kembali penuh.
- **Sumber XP:** menanam sendiri (+1), memanen (+1 s.d. +8 per lahan sesuai tanaman), menyiram (+2), menjual, kontrak (bonus = hadiah/16 untuk hasil bumi, /8 untuk produk), permintaan warga, membangun (biaya/60), riset, wilayah, misi.
- **XP penjualan** (Toko Tani, kios Pasar Desa, pengepul, truk antar) = `unit × (0,4 hasil bumi | 1,0 produk olahan | 0,6 lainnya) + nilai / 25`. Contoh: pembeli Toko Tani membeli 3 Selada seharga F$ 39 → +2,8 XP (dulu +1). 20 Selada sekaligus = 20 transaksi @1 Selada (rumus linear tanpa pembulatan per transaksi, jadi tidak bisa dieksploitasi). XP ditampilkan di toast penjualan, angka melayang di atas Toko Tani, dan log toko.
- Hasil bot simulasi: level 2 menit ke-2, level 3 menit ke-7, level 4 menit ke-16, level 5 menit ke-35, level 6 menit ke-70 (sebelumnya 5 / 15 / 33 / 99 / —).

## Toko Tani & pembeli NPC

- **Bangunan:** Toko Tani (3×2, krem dengan atap hijau, tenda bergaris, konter kayu) sudah ada di permainan baru, di samping gudang dan menghadap jalan desa. Save lama bisa membangunnya di 🏗️ Bangun → tab Gudang (F$ 400, maks. 1). Hadapkan sisi depan (konter) ke jalan.
- **Mengisi rak:** pilih toko → **🚶 Datangi & atur rak** (Manajer berjalan ke konter lalu panel terbuka otomatis), atau jalan ke konter lalu `F`/Aksi. Isi dari tas Manajer dulu, lalu dari gudang (+5 / +20 / Semua). Rak menampung 80 unit. Barang di rak bisa diambil kembali ke gudang. Mengisi/mengambil hanya bisa saat Manajer berada di toko.
- **Pembeli:** datang dari jalan desa (bukan muncul di depan toko), berjalan dengan pathfinding, **mengantre** di depan konter (maks. 3–6 orang tergantung level), menunggu, lalu membeli di konter (animasi berbelanja) dan pulang. Pembeli yang menunggu lebih dari ±45 detik pergi.
- **Transaksi:** pembeli memilih barang yang benar-benar ada di rak (tidak pernah melebihi stok), 2–6 unit hasil bumi atau 1–2 produk, kadang dua jenis barang. Harga = harga pasar (siang +5%) dan menurunkan permintaan sedikit seperti penjualan lain. Uang masuk ke saldo, angka "+F$" melayang di atas toko, dan transaksi tercatat di panel toko & Laporan Efisiensi (kategori *Toko Tani*).
- **Keramaian:** jarak antar pembeli dipengaruhi level, reputasi kontrak, ragam barang di rak, dan jam (siang lebih ramai). Pembeli kadang datang berombongan sehingga terbentuk antrean. Toko buka 06:00–21:00, bisa ditutup manual, dan rak kosong = tidak ada pembeli.
- **Misi:** misi baru "Layani 5 pembeli di Toko Tani" (Fase Awal) dan misi tutorial 06 "Buka Toko Tani".

## Tampilan antarmuka (UI minimalis & responsif)

Tata letak memakai **sistem zona**: setiap elemen diposisikan dari variabel yang sama (tinggi baris atas, navigasi, baris kontrol jempol, lebar panel samping, dan area aman iPhone/Android), sehingga elemen tidak saling bertabrakan di ukuran layar mana pun. Kamera otomatis menggeser pusat pandang ke area dunia yang masih terlihat saat panel terbuka, jadi karakter tidak tertutup panel.

- **Desktop:** baris info di atas; kartu misi kiri atas; mini-map kanan atas; navigasi dok di tengah bawah; panel menu di kanan (dok & notifikasi ikut bergeser ke area yang terlihat). Jendela sempit (≤1180 px) menaikkan kontrol Manajer & kartu objek ke baris di atas dok.
- **Tablet sentuh:** seperti desktop, ditambah baris kontrol jempol (joystick kiri, Aksi kanan) di atas dok; panel & menu berhenti di atas baris kontrol sehingga joystick tetap bisa dipakai.
- **HP potret (Android & iPhone):** baris info ringkas (saldo, level, gudang, jam) + tombol kecepatan ringkas (ketuk → pilih II/1×/2×/3×); navigasi 5 tombol di bawah; baris kontrol jempol di atasnya. Panel, menu Lainnya, dan kartu objek muncul sebagai lembar **di atas baris kontrol** (joystick & Aksi tetap terlihat dan bisa dipakai), sementara kartu misi menyusut menjadi strip satu baris agar instruksi tetap terlihat. ☰ Menu game ada di ☷ Lainnya.
- **HP landscape:** navigasi berupa rel di kanan; kartu misi & joystick di kiri; panel/kartu objek memakai satu slot di sebelah rel yang lebarnya menyesuaikan layar (260–360 px).
- **Area aman:** notch, Dynamic Island, home indicator, dan sisi kiri/kanan landscape dihitung lewat `env(safe-area-inset-*)`; tinggi panel memakai `100dvh` agar tidak terpotong bilah alamat browser HP.
- Tombol sentuh minimal ±34–44 px; tombol Panen 🧺 hanya muncul bila ada lahan siap; petunjuk "aksi terdekat" disembunyikan di layar sentuh karena tombol Aksi sudah menyebutnya.

## Misi lanjutan & panduan kontekstual

Setelah tutorial, panel kecil di kiri atas menampilkan **satu misi aktif**: judul, langkah yang sedang dikerjakan, dan progres. Tombol **Cara?** membuka langkah lengkap bernomor beserta 📍 lokasi menu/fasilitas, syarat (level, uang, riset), hadiah, dan misi berikutnya. Tombol 💡 menampilkan petunjuk dan, bila perlu, mengarahkan kamera.

- Panduan membaca **kondisi game nyata**. Contoh: bila Kantor Riset belum dibangun, langkah pertama misi riset adalah "Capai level 3" atau "Bangun Kantor Riset", bukan "buka riset". Bila uang kurang, panduan menulis "Kurang F$ X, jual hasil panen di kios Pasar Desa".
- Tombol yang perlu ditekan diberi cincin halus; penanda objek dunia hanya muncul saat **Cara?** dibuka atau setelah 💡.
- Setelah misi selesai, banner kecil dan **saran langkah berikutnya** muncul (misi baru + langkah pertamanya).
- **25 misi dalam 4 fase:** Awal (perluas lahan, panen 30 unit — tanam → tunggu → panen, jual di kios, Toko Tani, modal), Menengah (Kantor Riset, riset pertama, gudang, irigasi, jalan), Lanjutan (Rumah Pekerja, tim kerja, pabrik, kendaraan, mesin otomatis, wilayah), dan Akhir (pabrik kedua, rantai produksi, riset lanjutan, perusahaan besar).
- **Panduan fitur:** saat panel Riset, Bangun (tiap kategori: Infrastruktur, Gudang, Irigasi, Mesin, Pabrik), Gudang, Pekerja, Produksi, Kontrak, Pasar, Kendaraan, Desa, Wilayah, atau Efisiensi pertama kali dibuka, kartu ℹ️ singkat muncul. Tekan **Mengerti** untuk menyembunyikannya; tombol **?** di kepala panel menampilkannya lagi.
- Misi lanjutan tidak berjalan bersamaan dengan tutorial, sehingga layar tidak ramai.

### Ekonomi
- Modal awal F$ 500. Lahan F$ 60 untuk 4 lahan pertama, lalu naik F$ 15 per lahan (maks. F$ 300).
- Bangunan, mesin, dan kendaraan aktif punya **biaya perawatan per menit** (tertulis di kartu Bangun). Bila saldo tidak cukup, pabrik dan mesin berhenti sementara; saldo tidak pernah negatif. Sprinkler dan mesin yang dimatikan, serta pabrik yang dihentikan, tidak dikenai perawatan.
- Laporan Efisiensi menampilkan **biaya tetap per menit** (perawatan + gaji).
- Pekerja terbuka di level 4. Spesialisasi terbuka bertahap: *Angkut* setelah ada pabrik/mesin, *Operator* setelah ada pabrik, *Montir* setelah riset Penanam Otomatis, *Sopir* setelah punya Truk Antar. Tombol yang terkunci menampilkan alasannya.
- Dengan permainan wajar: level 3 sekitar menit ke-15–20, riset pertama sekitar menit ke-20, Rumah Pekerja sekitar menit ke-60–70.

## Desa Fieldverse: peta luas, pasar, warga

**Peta.** Dunia kini 64×36 tile: **pertanian** (barat, 9 wilayah 12×12, tempat membangun) dan **Desa Fieldverse** (timur). Keduanya disambung **jalan desa** umum yang tetap bisa dilalui walau wilayah timur belum dibeli. Desa berisi:
- **Area pasar:** Gedung Pasar Desa (grosir 24 jam), 4 kios (sayur, biji-bijian, buah, olahan), area pembeli, dan dermaga bongkar muat.
- **Pemukiman:** 10 rumah dengan 4 gaya berbeda, jalan lingkungan, dan taman kecil.
- **Taman Desa:** air mancur dan bangku, tempat warga berkumpul.
- **Dealer Kendaraan.**
- **Wilayah perluasan:** 8 wilayah pertanian yang masih terkunci (dibeli lewat menu Wilayah), termasuk **Kawasan Industri Timur** (pabrik +10% lebih cepat).

**Pasar fisik.** Barang harus dibawa ke pasar: muat di gudang → berjalan atau berkendara ke kios → pilih barang & jumlah → jual. Uang bertambah sesuai harga × jumlah, dan barang berkurang dari tas/bak.

| Cara menjual | Harga |
|---|---|
| Kios Pasar Desa | 100% harga pasar |
| Kios khusus kategori (mis. wortel di Kios Sayur) | +5% |
| Siang hari 11:00–15:00 (pasar ramai) | +5% tambahan di semua kios |
| Truk Antar otomatis (dermaga) | 95% |
| Pengepul (menu Pasar, langsung dari gudang) | 85% |

Kios khusus buka 06:00–19:00; Grosir di gedung pasar buka 24 jam. **Papan harga** (menu Pasar) menampilkan harga kios & pengepul, panah tren, permintaan, ketersediaan stok pasar, dan tanaman paling menguntungkan. Harga berubah tiap ±2 menit dalam batas 70%–135% harga dasar.

**Warga NPC.** 22 warga (bisa 12/30 di Pengaturan) + 5 pedagang. Mereka punya rumah, peran (warga, pembeli setia, pekerja kantor, pengusaha kuliner, pedagang), penampilan berbeda (bentuk tubuh, kaos/kemeja/gamis, kerudung/peci/topi, rambut, warna), dan jadwal:
- **Pagi:** keluar rumah, berangkat kerja, mulai ke pasar.
- **Siang:** pasar ramai, warga berbelanja.
- **Sore:** berkumpul, mengobrol, dan duduk di taman.
- **Malam:** pulang dan masuk rumah; kios tutup.

Dekati warga lalu tekan `F` untuk berbicara: dapat info pasar, **permintaan barang** (mis. "butuh 10 Wortel", hadiah ±1,7× harga), atau **kontrak** dari pengusaha (sekali sehari).

**Siang & malam.** 1 hari = 18 menit pada kecepatan 1× (malam dipersingkat menjadi 4 menit). Pencahayaan, warna langit, dan arah matahari berubah. Lampu jalan, jendela rumah, dan bangunan pertanian menyala di malam hari. Jam ada di bilah atas.

**Kendaraan.**

| Kendaraan | Harga | Muatan | Fungsi |
|---|---|---|---|
| Truk Pikap Kecil | F$ 1.800 (level 3) | 60 | Dikendarai Manajer; cepat di jalan, tidak bisa masuk lahan |
| Traktor | F$ 2.600 (level 4) | 40 | Dikendarai Manajer; memanen (+10%) & menanam otomatis lahan yang dilewati |
| Truk Antar | F$ 4.200 (level 5, riset Armada Truk) | 80 | Otomatis dengan pekerja **Sopir**: muat dari gudang → jual di dermaga pasar (95%) → kembali |

Aturan kirim Truk Antar (hasil panen / produk / semua / pilih sendiri, dan stok minimum yang disisakan) diatur di menu Kendaraan.

**Mini-map** (kanan atas) menampilkan wilayah terkunci 🔒, lahan & bangunan, pasar, taman, rumah warga, dealer, kendaraan, warga (titik kuning = warga dengan permintaan), Manajer (panah emas), area pandang kamera, dan nama lokasi Manajer saat ini.

## Karakter manusia

**Farm Manager (karakter pemain)**
- Model 3D low poly original: jaket hijau tua, dasi & emblem emas, topi manajer, papan klip. Ada cincin emas di kaki dan penanda di atas kepala agar mudah ditemukan.
- Animasi: diam (bernapas & menoleh), berjalan, berlari, membawa barang, menanam, menyiram, memanen, memperbaiki mesin, memuat barang.
- Kemampuan: panen (+10%), tanam, siram (+25% tumbuh), perbaiki mesin (biaya 50%), angkut hasil pabrik/mesin (maks. 20) yang otomatis disetor saat berdiri di samping gudang.
- Mengawasi: pekerja dalam radius 4 tile bekerja **15% lebih cepat** (lingkaran biru muncul saat Manajer dipilih).
- Manajer bergerak dengan waktu nyata, sehingga tetap nyaman dikendalikan pada kecepatan 2×/3×. Saat game dijeda, Manajer ikut berhenti.

**Pekerja**
- Setiap pekerja punya penampilan unik: 5 bentuk tubuh (ramping, sedang, kekar, pendek, tinggi), 6 warna kulit, warna & gaya rambut, warna celana, serta variasi warna seragam.
- Seragam menandai peran: Tani = overall hijau + topi jerami, Angkut = rompi oranye + topi, Operator = celemek biru, Montir = baju ungu + helm kuning.
- Animasi kerja: menanam (berjongkok menggali), menyiram (gembor), memanen (membungkuk memetik), membawa peti, memuat barang, bekerja di panel pabrik, memperbaiki mesin dengan kunci pas, serta berjalan/berlari (lebih cepat di jalan).
- Tugas: **Tani** (tanam, panen, siram, bawa ke gudang), **Angkut**, **Operator** pabrik, **Montir** (memperbaiki mesin otomatis di bawah 60%), **Istirahat**.
- Manajemen: rekrut, lihat status & riwayat kerja, atur tugas, prioritas, dan area kerja per wilayah.
- Progres: XP dari setiap pekerjaan, level 1–5 (Magang → Master), +6% efisiensi per level. Tombol **Latih** menaikkan level dengan biaya.

---

## Fitur lengkap

| Sistem | Isi |
|---|---|
| Dunia 3D | Kamera ortografis isometrik, bayangan dinamis, 9 wilayah dengan hutan, bebatuan, sungai, dan bukit |
| Farm Blueprint | Grid 36×36, preview, validasi, pilih/pindah/putar/hapus, bangun dengan menyeret, jaringan jalan, dan pathfinding A* |
| Tanaman | 7 tanaman, masing-masing dengan model 3D dan 4 tahap tumbuh sendiri; kualitas 1–3★, pupuk, irigasi, dan bonus wilayah |
| Ekonomi | Saldo, harga bibit/jual/produk, biaya bangunan, gaji, biaya produksi, perawatan, dan buku kas; transaksi divalidasi (tanpa saldo atau stok negatif) |
| Gudang | Kapasitas gabungan Gudang/Silo, peringatan penuh, lumbung bibit & pupuk terpisah |
| Karakter | Farm Manager yang dapat dikendalikan, pekerja dengan tubuh & seragam bervariasi, rig bersendi dengan 10 animasi prosedural |
| Pekerja | Rekrut, tugas (Tani/Angkut/Operator/Montir/Istirahat), prioritas, area kerja, XP & level, pelatihan, pengawasan Manajer, gaji |
| Pabrik | 10 fasilitas: Pengompos, Penggilingan, Toko Roti, Dapur Saus, Kandang Sapi, Pabrik Keju, Selai, Keripik, Penggilingan Padi, Pengemas Salad |
| Otomatisasi | Penanam & Pemanen Otomatis (dengan keausan), Menara Air + Sprinkler, Garasi Truk (2 truk), Konveyor, Produksi Otomatis, dan deteksi masalah beserta solusi |
| Riset | 30 teknologi bertingkat: tanaman, pabrik, mesin, kapasitas, efisiensi, harga pasar, izin wilayah |
| Pasar & kontrak | Harga dinamis mengikuti permintaan dan tren, kontrak dengan tenggat, reputasi, serta kontrak tantangan (level 6+) |
| Ekspansi | 9 wilayah dengan harga, syarat level, dan bonus berbeda; wilayah sudut membutuhkan riset izin |
| Efisiensi | Skor 7 aspek (produktivitas, pengangkutan, gudang, mesin, pekerja, biaya, kelancaran produksi) beserta saran |
| Progres | Level & XP, 24 misi berantai, 8 tahap perusahaan, statistik |
| Dunia | Peta 64×36: pertanian + Desa Fieldverse (pasar, pemukiman, taman, dealer), jalan desa, mini-map, siang–malam |
| Pasar & warga | 5 kios/grosir dengan transaksi nyata, papan harga, 27 NPC berjadwal, permintaan barang, dialog, kontrak warga |
| Kendaraan | Truk Pikap, Traktor, Truk Antar + Sopir (semuanya memiliki kapasitas & bergerak di jalan) |
| Audio | Musik ambient dan efek suara yang dibangkitkan dengan Web Audio; volume musik dan efek terpisah |
| Tutorial | 9 misi interaktif dengan checklist otomatis, highlight tombol & objek, popup, petunjuk saat diam, skip/replay, tersimpan di save, lalu rekomendasi langkah berikutnya |
| UI | Menu utama, Lanjutkan, Pengaturan, HUD + jam, 15 panel, mini-map, dialog warga, inspektor objek/warga/kendaraan, joystick, menu jeda, tutorial; responsif desktop, HP landscape, dan potret |

## Notifikasi (satu pusat untuk semua platform)

Semua pesan singkat — umpan balik aksi, kejadian (gudang penuh, kontrak, mesin rusak, naik level), popup & banner tutorial — lewat **satu** pusat notifikasi (`src/ui/Notifications.js`):

- **Prioritas**: ⚠ Kritis (merah, 5 dtk), Penting (3 dtk), Info (2,5 dtk). Kritis mendahului antrean.
- **Maksimal tampil**: 1 di HP (+1 khusus peringatan kritis), 2 di tablet/desktop; sisanya antre, yang basi dibuang ke riwayat.
- **Aktivitas rutin tanpa popup**: penawaran kontrak, permintaan warga, pengiriman truk, tren pasar, level pekerja → langsung ke riwayat, tombol status menampilkan 🔔 jumlah belum dibaca.
- **Tutorial**: satu slot — pesan langkah baru menggantikan yang lama.
- **Digabung**: pesan sejenis menjadi satu (mis. "4 penawaran kontrak baru", "Uang tidak cukup ×3"), dengan jeda agar tidak berulang.
- **Posisi otomatis**: dicari ruang kosong yang tidak menutupi HUD, panel, joystick, tombol, navigasi, karakter, serta area aman iPhone (notch/Dynamic Island/home indicator) dan Android (status bar/tombol navigasi).
- **Tidak ada yang hilang**: ketuk tombol status (✓ Lancar / ⚠ masalah) → **Riwayat notifikasi**. Ketuk notifikasi untuk menutupnya.

## Potret & landscape

Game bisa dimainkan tegak maupun mendatar di Android dan iOS. Putar HP kapan saja: tampilan menyesuaikan seketika tanpa memuat ulang, dan progres, posisi karakter, tanaman serta bangunan tidak berubah.

- **Potret**: bilah atas ringkas, navigasi di bawah (dekat jempol), joystick kiri-bawah, tombol aksi kanan-bawah, panel menjadi lembar bawah yang bisa digulir.
- **Landscape**: kartu misi di kiri, minimap & navigasi menjadi rel di kanan, area 3D di tengah; panel muncul di samping tanpa menutupi karakter.
- Skala objek di layar sama di kedua orientasi (kamera membingkai berdasarkan sisi layar terpendek); sisi panjang otomatis memperlihatkan area lebih luas.

## Layar penuh di HP

- **iPhone/iPad**: Safari tidak mengizinkan situs menyembunyikan bilah alamat/tab. Untuk layar penuh: buka game di Safari → **Bagikan** → **Tambahkan ke Layar Utama** → buka dari ikon FIELDVERSE. Game lalu berjalan tanpa bilah browser (potret & landscape), area notch/Dynamic Island ditangani otomatis. Petunjuk ini muncul di menu utama hanya di iOS.
- **Android**: menu **☷ Lainnya → ⛶ Layar penuh**, atau Chrome → ⋮ → **Instal aplikasi / Tambahkan ke layar utama**.
- Versi web biasa tetap berjalan normal di semua browser.

## Struktur project

```
FIELDVERSE/
├── index.html                 Struktur halaman & import map Three.js
├── package.json / package-lock.json
├── README.md
├── docs/                      Dokumentasi pengujian, aset, & keterbatasan
├── public/assets/icons/       Favicon (SVG original)
├── scripts/copy-vendor.mjs    Menyalin Three.js ke src/vendor
├── tests/run-tests.mjs        43 pengujian logika (npm test)
├── tests/balance-sim.mjs      Bot simulasi tempo ekonomi
└── src/
    ├── main.js                Aplikasi: loop, menu, save/load, event → efek
    ├── core/                  Konstanta, utilitas, EventBus
    ├── data/                  Tanaman, barang, bangunan, riset, wilayah, misi, tutorial, karakter,
    │                          tata letak desa (town.js), kendaraan, buku panduan (handbook.js),
    │                          panduan fitur (onboarding.js)
    ├── game/                  Game (orkestrasi & API aksi), state awal
    ├── systems/               Tutorial, WorldMap (navigasi dunia), Villager (warga), Vehicle,
    │                          Grid, Ekonomi, Gudang, Tanaman, Pasar, Pekerja, Manajer,
    │                          Produksi, Logistik, Otomatisasi, Riset, Kontrak,
    │                          Ekspansi, Progres, Masalah, Efisiensi, Shop (Toko Tani & pembeli NPC)
    ├── save/                  SaveSystem (checksum, backup, offline)
    ├── render/                Scene, kamera, model prosedural, dunia, efek,
    │                          CharacterRig (karakter & animasi), TownView/TownModels (desa)
    ├── input/                 Mouse, keyboard, layar sentuh, joystick virtual
    ├── ui/                    UIManager, panel, inspektor, mini-map, TutorialUI, layar menu
    ├── audio/                 AudioManager (Web Audio)
    ├── styles/main.css
    └── vendor/                three.module.min.js (+ lisensi MIT)
```

Logika game (`src/game`, `src/systems`) tidak bergantung pada Three.js, sehingga bisa diuji di Node.js tanpa browser.

## Pengujian

```bash
npm test
```

Perintah ini menjalankan 35 pengujian logika (termasuk seluruh alur tutorial 9 misi, skip, replay, dan save tutorial): alur inti, ekonomi, gudang, pekerja, riset, pabrik, truk, konveyor, irigasi, kontrak, ekspansi, save/load, data rusak, offline growth, misi, efisiensi, Farm Manager, aktivitas & level pekerja, jalan desa & navigasi dunia, penjualan di kios (inventaris berkurang, uang bertambah), siang–malam, jadwal & obrolan warga, permintaan warga, pikap, traktor, Truk Antar, dan migrasi save v1/v2 → v3. Detail pengujian browser yang sudah dilakukan ada di `docs/TESTING.md`.

## Pemecahan masalah

| Gejala | Solusi |
|---|---|
| Layar berhenti di "Menyiapkan ladang…" / muncul "Game gagal dimuat" | (1) Game dibuka via `file://` (klik ganda index.html): jalankan lewat Live Server atau `npm start`. (2) Browser memakai file versi lama dari cache setelah update: tekan **Ctrl+Shift+R**; di HP hapus cache situs atau pakai tab penyamaran. Layar akan menampilkan penyebabnya dalam ±20 detik. |
| Pesan "WebGL tidak tersedia" | Aktifkan akselerasi hardware di pengaturan browser, atau perbarui driver grafis. |
| FPS rendah | Pengaturan → Bayangan *Rendah/Mati* dan Kualitas render *Rendah*. Aktifkan *Tampilkan FPS* untuk memantau. |
| Tidak ada suara | Browser baru mengizinkan audio setelah ada klik pertama. Periksa juga volume di Pengaturan. |
| Joystick tidak muncul di HP | Pengaturan → *Joystick layar sentuh* → Selalu tampil. |
| HP terasa berat | Pengaturan → Kualitas *Rendah*, Bayangan *Mati*, Jumlah warga *Sedikit*. |
| Manajer bergerak lambat | FPS rendah: turunkan kualitas render & bayangan di Pengaturan. |
| Tombol Lanjutkan tidak aktif | Belum ada save di browser/alamat ini (lihat catatan di bagian 10). |

## Lisensi & originalitas

Semua model 3D, ikon, tekstur, musik, dan efek suara dibuat secara prosedural/original untuk project ini. Tidak ada aset dari game lain. Three.js berlisensi MIT (`src/vendor/THREE_LICENSE.txt`). Lihat `docs/ASSETS.md`.
