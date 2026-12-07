# Laporan Pengujian FIELDVERSE

Dokumen ini hanya mencatat pengujian yang benar-benar dijalankan selama pengembangan.

## 1. Pengujian logika otomatis (Node.js 22)

Perintah: `npm test` (file `tests/run-tests.mjs`). Hasil terakhir: **35 lulus, 0 gagal**.

| # | Pengujian |
|---|---|
| 1 | State permainan baru valid (saldo, lahan, gudang, kapasitas) |
| 2 | Alur inti: tanam → tumbuh 5 menit → panen → jual |
| 3 | Ekonomi: pembelian tanpa uang ditolak, tidak ada inventaris negatif |
| 4 | Validasi penempatan (tumpang tindih, wilayah terkunci), putar, pindah, hapus |
| 5 | Gudang penuh: panen ditolak dan tanaman tetap di lahan |
| 6 | Pekerja menanam, memanen, dan membawa hasil ke gudang |
| 7 | Riset membutuhkan Kantor Riset dan membuka tanaman |
| 8 | Pabrik + operator + pekerja angkut → produk masuk gudang |
| 9 | Pabrik berhenti saat bahan habis dan masalah terdeteksi |
| 10 | Penanam & pemanen otomatis, serta garasi menghasilkan 2 truk |
| 11 | Sprinkler hanya aktif bila dekat Menara Air; lahan teririgasi |
| 12 | Kontrak: terima → kirim → hadiah |
| 13 | Ekspansi: syarat level & bersebelahan |
| 14 | Save/load: roundtrip, backup, save termodifikasi ditolak → backup dipakai |
| 15 | Offline growth dari timestamp; jam mundur = 0; batas 72 jam |
| 16 | Misi dan level memberi hadiah |
| 17 | Laporan efisiensi 7 aspek |
| 18 | Truk mengangkut hasil pemanen otomatis ke gudang lewat jalan |
| 19 | Konveyor memindahkan hasil pabrik ke gudang secara instan |
| 20 | Farm Manager: gerak dengan input, berlari lebih cepat, ditahan bangunan, berjalan via pathfinding |
| 21 | Farm Manager: tanam → siram (+25% tumbuh) → panen (+10%) |
| 22 | Farm Manager: angkut buffer pabrik & setor otomatis di gudang, perbaiki mesin (biaya 50%) |
| 23 | Pekerja: menyiram, montir memperbaiki mesin, XP & level, pelatihan, bonus pengawasan +15%, tampilan unik |
| 24 | Migrasi save versi 1: Manajer dibuat, indeks misi & data pekerja disesuaikan |
| 25 | Jalan desa publik menghubungkan pertanian ke Pasar Desa melewati wilayah terkunci; tidak bisa dihapus; nama lokasi |
| 26 | Pasar fisik: muat 20 wortel dari gudang → berjalan ke kios → jual 7 (tas berkurang, uang bertambah sesuai total, harga kios > pengepul, kios salah kategori menolak, kios tutup malam, grosir 24 jam) |
| 27 | Siang–malam: jam & fase, bonus pasar ramai siang hari |
| 28 | Warga: berjalan sesuai jadwal, pedagang & pembeli di pasar, berkumpul & mengobrol di taman sore hari, pulang ke rumah malam hari |
| 29 | Permintaan warga & dialog: harus mendekat, barang diserahkan, hadiah diterima; pengusaha memberi kontrak sekali sehari |
| 30 | Truk Pikap: naik, muat 60 (batas kapasitas), berkendara ke dermaga pasar lewat jalan, tidak bisa masuk lahan, jual dari bak, turun |
| 31 | Traktor: memanen lahan siap (+10%) ke bak dan menanam ulang saat dilewati |
| 32 | Truk Antar: sopir naik, muat sesuai aturan kirim (menyisakan stok), jual di dermaga, kembali parkir di pertanian |
| 33 | Save/load v3 (tas, kendaraan, permintaan) & migrasi v2 → v3 |
| 34 | Tutorial 9 misi lewat aksi nyata. Langkah yang dikerjakan duluan ikut tercatat; selada tidak dihitung sebagai wortel; panen tidak diminta sebelum siap; Rumah Pekerja dicek dari state; ada rekomendasi setelah selesai |
| 35 | Tutorial: progres tersimpan & dilanjutkan setelah load, skip, replay mulai dari awal; save lama level ≥ 3 tidak dipaksa tutorial |

Semua file `.js` juga diperiksa sintaksnya dengan `node --check`.

## 2. Pengujian browser (Chromium headless, WebGL via SwiftShader)

Dijalankan dengan Playwright terhadap server lokal. Interaksi memakai klik mouse dan ketukan layar sentuh sungguhan, bukan pemanggilan fungsi langsung, kecuali percepatan waktu dan penyiapan skenario mid-game.

| Skenario | Hasil |
|---|---|
| Menu utama dengan dunia 3D di latar | ✓ tampil |
| Permainan baru → tutorial → HUD | ✓ |
| Tanam 2 lahan lewat alat Tanam + klik di dunia | ✓ 2 lahan tertanam |
| Panen lewat alat Panen (tombol H) + klik | ✓ 8 Selada masuk gudang |
| Jual lewat panel Pasar | ✓ saldo bertambah |
| Bangun lahan lewat menu Bangun (preview + klik) | ✓ |
| Seret untuk membangun 5 jalan | ✓ |
| Pilih objek → inspektor tampil | ✓ |
| Membuka 9 panel (Gudang, Pasar, Pekerja, Produksi, Riset, Kontrak, Wilayah, Efisiensi, Misi) | ✓ semua terisi |
| Esc → menu jeda → Simpan → kembali ke menu → Lanjutkan | ✓ saldo & lahan sama |
| Skenario mid-game (pabrik, 4 pekerja, truk, mesin, irigasi) berjalan 3× selama ±45 dtk waktu game | ✓ pekerja berjalan & bekerja, asap pabrik, ikon masalah "tanpa operator" muncul dengan benar |
| Ponsel landscape 844×390 & potret 390×844 (emulasi sentuh) | ✓ tata letak responsif, menanam dengan ketukan berhasil |
| Farm Manager: WASD berjalan, Shift berlari, klik kanan berjalan ke tile, F menanam, tombol Aksi menyiram, klik karakter membuka panel Manajer | ✓ |
| Tampilan karakter: 6 pekerja dengan pose menanam, menyiram, memanen, membawa peti, memperbaiki mesin, bekerja di pabrik + Manajer | ✓ diperiksa lewat tangkapan layar |
| Bar Manajer (Manajer/Ikuti/Aksi) di desktop, ponsel landscape & potret | ✓ |
| Desa: kios, pedagang, pembeli, rumah 4 gaya, taman, dealer, lampu jalan | ✓ diperiksa lewat tangkapan layar |
| Malam hari: langit gelap, jendela & lampu jalan menyala | ✓ |
| Alur pasar lewat UI: F di gudang → Muat Maks → "Pergi ke Pasar Desa" → F di kios → isi jumlah 12 → Jual (tas 20→8, uang +274) | ✓ |
| Dialog warga: F di dekat warga bertanda ❗ → Serahkan → hadiah | ✓ |
| Beli 3 kendaraan lewat menu, naik dengan F, menyetir WASD, turun dengan G, Truk Antar dengan sopir | ✓ |
| Mini-map besar (M), label lokasi Manajer | ✓ |
| Joystick HP landscape (844×390, sentuh multi-jari lewat CDP): jalan pelan, berlari saat didorong penuh, berhenti saat dilepas, kamera bisa digeser jari kedua bersamaan, cubit zoom | ✓ |
| HP potret (390×844): joystick, tombol Aksi, panel Desa | ✓ |
| Migrasi save v2 di browser → Lanjutkan → tersimpan sebagai v3 | ✓ |
| Regresi: tanam/panen dengan alat, jual ke pengepul, seret jalan, 11 panel, pengaturan, simpan → menu → Lanjutkan | ✓ |
| Tutorial lengkap di desktop dengan klik & tombol sungguhan: Misi 01 (WASD, seret kamera, roda mouse) sampai Misi 09 (tugas pekerja, pekerja bekerja sendiri) → panel berubah menjadi rekomendasi | ✓ |
| Cincin highlight pada tombol Bangun / Selesai, penanda ▼ "Kamu" / lahan, banner misi, popup hasil panen (+5 Wortel) | ✓ diperiksa lewat tangkapan layar |
| Model 3D di lahan sesuai benih yang dipilih (wortel) | ✓ |
| Pengaturan → Ulangi tutorial, simpan → menu → Lanjutkan (progres tutorial dipertahankan), Lewati tutorial | ✓ |
| HP landscape & potret: cincin di joystick, daftar bisa dibuka/tutup, joystick menyelesaikan langkah gerak, geser + cubit kamera, tombol Putar/Selesai saat membangun (joystick disembunyikan), panel bisa diciutkan | ✓ |
| Petunjuk otomatis setelah 40 detik diam | ✓ |
| Revisi gameplay (desktop 1366×768, HP potret 390×844, HP landscape 844×390): lewati tutorial → panel misi ringkas → **Cara?** membuka langkah bernomor + 📍 lokasi + hadiah + misi berikutnya → cincin halus di tombol Bangun | ✓ |
| Kartu panduan fitur (Riset, Bangun/Irigasi, Pekerja) muncul saat panel pertama dibuka, hilang setelah **Mengerti**, tampil lagi lewat **?**, status tersimpan setelah reload | ✓ |
| Panel Riset tanpa Kantor Riset: pesan "Capai level 3 … Bangun → Infrastruktur → Kantor Riset (F$ 900)" + tombol Buka menu Bangun | ✓ |
| Misi selesai → banner + saran langkah berikutnya (misi baru beserta langkah & lokasinya) | ✓ |
| Irigasi: bangun Menara Air + Sprinkler → inspector "💧 Aktif", tombol Matikan → sprinkler mati | ✓ |
| Panel Pekerja terkunci menjelaskan syarat level 4 + Rumah Pekerja; Laporan Efisiensi menampilkan biaya tetap per menit | ✓ |
| Simpan → reload → Lanjutkan: indeks misi & status panduan fitur tetap | ✓ |
| Redesign UI minimalis: pemeriksaan otomatis tumpang-tindih & keluar layar untuk topbar, navigasi, kartu misi, mini-map, kontrol Manajer, joystick, tombol Panen kontekstual, panel, kartu objek, lembar Lainnya, bar bangun, petunjuk; di 1366×768, 390×844, 360×740, 844×390, 1024×1366 (tablet sentuh), 1280×800 (tablet sentuh) pada keadaan: HUD, lembar Lainnya, panel, lahan siap panen, kartu objek, mode bangun, Cara? terbuka | ✓ tidak ada tumpang-tindih / keluar layar |
| Semua menu dibuka lewat navigasi baru di HP (Bangun, Tanam, Gudang + 14 item Lainnya termasuk Pengaturan & Menu game); lembar Lainnya tertutup setelah memilih | ✓ |
| Tutorial: langkah "Buka Pasar" → cincin di ☷ Lainnya → setelah dibuka cincin pindah ke Pasar → langkah selesai | ✓ desktop & HP |
| Regresi setelah redesign: panduan misi, Cara?, onboarding fitur, misi selesai + saran, irigasi, save/reload; joystick (jalan, lari, lepas), geser kamera dua jari, cubit zoom, tombol Aksi | ✓ |
| **v6 · Interaksi berbasis jarak** (desktop, HP potret, HP landscape): Manajer diletakkan 10 tile dari lahan → alat Tanam → klik lahan di layar → lahan *belum* tertanam, pil status "Menuju lahan · Tanam Selada" tampil, Manajer berjalan (posisi berubah tiap 300 ms), animasi menanam, lalu tanaman muncul | ✓ |
| v6 · Toko Tani: pilih toko → 🚶 Datangi & atur rak → panel toko terbuka otomatis saat tiba → isi rak 30 Selada + 10 Wortel → kecepatan 3× → pembeli berjalan dari jalan desa, antrean hingga 3 orang, transaksi menambah uang sama dengan catatan toko, rig pembeli dirender | ✓ |
| v6 · Simpan → reload → Lanjutkan: isi rak toko & statistik pembeli tetap | ✓ |
| v6 · Tutorial 01–09 dimainkan penuh di browser dengan input nyata (keyboard, seret kamera, roda mouse, klik tile dunia untuk membangun/menanam/memanen, tombol 💧 Siram, Datangi Toko Tani, isi rak, terima kontrak) sampai "tutorial selesai" | ✓ |
| v6 · Semua menu (termasuk 💧 Siram, 🛒 Toko Tani, 📖 Panduan) dibuka lewat navigasi di HP | ✓ |
| v6 · Pemeriksaan tumpang-tindih UI dengan pil status perintah di 6 ukuran layar | ✓ (sisa: bingkai kontainer kontrol Manajer bersinggungan dengan pil di HP potret, tombolnya sendiri tidak tertutup) |
| **v7 · Tutorial urutan baru** dimainkan penuh di browser dengan input nyata: kenali area → Tanam (klik 2 lahan, Manajer berjalan & menanam wortel) → Siram → tunggu → Panen (tombol 🧺 baru muncul setelah siap) → Gudang → Toko Tani → Bangun 2 lahan → Kembangkan → Rencana → selesai, uang akhir F$ 1.129 | ✓ |
| v7 · Pilih Wortel → F / tombol Aksi di lahan bertanaman rencana Selada → yang tertanam Wortel (desktop & HP) | ✓ |
| v7 · Klik lahan dari 4 posisi berbeda (desktop & HP): Manajer masuk ke petak lahan (jarak 0,21–0,30 tile) lalu menanam | ✓ |
| v7 · Tidur: malam di rumah → F → konfirmasi → layar meredup → Hari 2, 07:00, ringkasan pagi → reload → hari & jam tersimpan | ✓ desktop & HP |
| v7 · Regresi: Toko Tani (antrean 3, transaksi), joystick & kamera, semua menu, irigasi, misi, save/load, tata letak HP | ✓ |
| **v8 · Audit UI otomatis** (tabrakan antar elemen nyata, keluar layar, scroll horizontal, target sentuh <32 px, teks terpotong, area aman disimulasikan: potret 47/34 px, landscape 47 px kiri/kanan) pada 8 keadaan: tutorial, Bantuan terbuka, panel Tanam, menu Lainnya, bermain + perintah berjalan, kartu objek, mode bangun, panel Toko Tani. Ukuran: 1920×1080, 1366×768, 1024×768, 768×1024 (mouse & sentuh), 1180×700, 1280×800, 390×844, 375×812, 360×800, 430×932, 844×390, 812×375, 800×360, 932×430, 667×375, 740×360 | ✓ semua bersih |
| v8 · Joystick & Aksi bisa disentuh dan menggerakkan karakter saat panel terbuka (390×844, 360×800, 844×390) | ✓ |
| v8 · Tutorial 9 langkah dimainkan penuh di browser; kartu hanya menampilkan satu instruksi (tanpa daftar langkah) | ✓ |
| v8 · Regresi: Toko Tani, F = benih terpilih, klik lahan (4 posisi), tidur, semua menu, joystick/kamera/cubit, irigasi, misi, save/load | ✓ |
| Error/peringatan konsol selama skenario di atas | Tidak ada |


### Notifikasi lintas platform (v9)
- `node tests/notify-tests.mjs` — 20 pemeriksaan: batas tampil (HP 2/desktop 3), prioritas & antrean, kritis menggeser info/penting, penggabungan, jeda ulang, `replace`, durasi, kedaluwarsa antrean, riwayat, ketuk-tutup. **20 lulus**.
- Uji browser `notif.py`: ledakan ±35 notifikasi semua kategori (kontrak ×4, permintaan warga ×3, gudang penuh ×3, naik level, riset, kontrak gagal, mesin rusak, tren, level pekerja, pembeli pergi ×3, "Uang tidak cukup" ×3, popup & banner tutorial, info ×10), dicek pada t=0,5 dtk, +5 dtk, +12 dtk, dan saat panel terbuka. Area aman disimulasikan:
  Android 320×568, 360×640, 360×800, 412×915 (status bar 24–28, navigasi 24–48), 800×360 & 915×412 landscape (navigasi samping 48);
  iPhone SE 375×667 & 667×375, iPhone 14 390×844 & 844×390 (notch/Dynamic Island 47, home indicator 34/21), Pro Max 430×932 (59/34); tablet 768×1024; desktop 1366×768 & 1920×1080.
  Hasil: tidak ada notifikasi menabrak HUD/panel/joystick/tombol/navigasi, keluar area aman, atau menutupi karakter; maksimal 2 tampil di HP / 3 di desktop; riwayat lengkap di semua perangkat.
- Audit tata letak (touch & mouse) 16 ukuran termasuk 320×568: semua OK.


### Orientasi potret ⇄ landscape (v10)
`rot.py` (dan `rot_tut.py` dengan tutorial aktif): buka potret → jalan dengan joystick, tanam, buka Gudang → putar ke landscape tanpa reload → jalan, buka 8 panel (gudang, pasar, kontrak, riset, pekerja, produksi, misi, toko) → putar kembali → buka 8 panel lagi → 4× rotasi cepat → simpan & muat ulang.
Perangkat (area aman disimulasikan): Android 360×640, 360×800, 412×915; iPhone SE 375×667, iPhone 14 390×844 (notch), Pro Max 430×932 (Dynamic Island); iPad 820×1180 — masing-masing potret & landscape.
Hasil semua perangkat: buffer kanvas = ukuran layar × pixel ratio, rasio kamera tepat, skala objek sama sebelum/sesudah putar (mis. 30,6 px/petak di iPhone 14), karakter terlihat & tidak tertutup HUD, konteks WebGL tidak hilang, state (uang, XP, level, entitas, tanaman, posisi manajer, misi) identik, penanda tutorial tetap di layar, simpan/muat setelah rotasi OK, 0 error console. Notifikasi saat rotasi tetap ≤2 & bebas tabrakan. Audit tata letak 19 ukuran (touch) + 5 (mouse): OK.


### v11 · Viewport nyata (dengan bilah browser) & layar penuh
- **Volume notifikasi** (tutorial penuh, 1366×768): sebelum 23 popup / 63 dtk → sesudah 9 popup / 59 dtk (di HP maks 1 sekaligus). Uji 4 pekerja @3× ±4,5 menit permainan: 1 popup, 7 pesan rutin ke riwayat. `notify-tests.mjs`: 28 lulus.
- **Rotasi tanpa reload** (`rot.py`, 10 profil viewport nyata): Android Chrome 360×560⇄640×280, 360×672⇄800×280, 412×788⇄915×330, Android layar penuh 412×915⇄915×412; iPhone SE Safari 375×553⇄667×331; iPhone 14 Safari 390×664⇄844×341 & Layar Utama 390×844⇄844×390; Pro Max Safari 430×740⇄932×378 & Layar Utama 430×932⇄932×430; iPad Safari 820×1106⇄1180×746. Semua: kanvas = viewport × DPR, rasio kamera tepat, karakter terlihat, state identik, 8 panel tiap orientasi tanpa tabrakan, simpan/muat OK, 0 error console.
- **Shell** (`shell.py`, UA iPhone & Android): kanvas memenuhi viewport, tanpa scroll halaman, scroll tergeser dikembalikan ke 0 setelah rotasi, petunjuk Layar Utama hanya di iOS Safari, tombol Layar penuh hanya di Android, manifest & ikon HTTP 200, mode standalone terdeteksi.
- **Modal** (pengaturan, cara bermain, sambutan tutorial, menu game, konfirmasi) di 6 viewport nyata: OK. Menu utama landscape: muat penuh.
- **Tutorial dimainkan sampai selesai di 390×664** (ukuran Safari iPhone 14) dan 1366×768.
- Audit tata letak: 10 viewport nyata + 17 ukuran standar (touch) + 4 (mouse): OK.
- **Belum bisa diuji di sini**: Safari/WebKit sungguhan di iPhone (lingkungan uji hanya punya Chromium), perilaku bilah Safari saat landscape, dan instalasi PWA nyata.

## 3. Belum diuji (keterbatasan lingkungan)

- Performa (FPS) pada GPU fisik. Rendering diuji hanya dengan renderer perangkat lunak SwiftShader, yang lambat (±17 FPS pada kualitas rendah, jauh lebih rendah pada kualitas tinggi); karena itu kecepatan berjalan Manajer di browser headless tampak lebih lambat dari seharusnya. Logika gerak sendiri diverifikasi di pengujian Node.js.
- Perangkat layar sentuh fisik. Hanya diuji dengan emulasi sentuh Chromium.
- Suara yang benar-benar terdengar. Browser headless tidak memiliki keluaran audio; kode audio dijalankan tanpa error.
- Safari/iOS dan Firefox.
- Balancing jangka panjang diuji dengan bot simulasi (`node tests/balance-sim.mjs`) selama 90 menit waktu game, belum dengan pemain sungguhan. Hasil bot "wajar": level 2 di menit ke-7, Kantor Riset menit ke-19, riset pertama selesai menit ke-21, Rumah Pekerja menit ke-68.
