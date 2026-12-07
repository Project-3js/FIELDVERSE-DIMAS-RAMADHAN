# Catatan Desain & Keterbatasan yang Diketahui

## Arsitektur
- Logika (`src/game`, `src/systems`) murni JavaScript tanpa Three.js, dapat diuji di Node.js.
- Render (`src/render`) membaca state logika setiap frame. UI berkomunikasi lewat API aksi `Game` dan `EventBus`.
- Simulasi dipecah ke langkah maksimal 250 ms agar stabil pada kecepatan 3×.
- Pertumbuhan tanaman disimpan sebagai progres (ms), sehingga kecepatan game dan progres offline konsisten.

## Karakter
- `ManagerSystem` (logika) dan `CharacterRig` (render) terpisah. Manajer bergerak dengan waktu nyata (tidak dipercepat 2×/3×), aksi interaksinya memakai durasi tetap.
- Animasi dipilih dari state logika: pekerja `move` → walk/run (run di jalan)/carry; `work` → sesuai jenis pekerjaan; `operate` → factory.
- Tampilan pekerja dibangkitkan deterministik dari seed (`makeLook`) dan disimpan di save. Seragam mengikuti tugas, sehingga model dibangun ulang saat tugas berubah.

## Tutorial
- `data/tutorial.js` berisi misi & langkah. `TutorialSystem` (logika, teruji di Node) menghitung counter dari event game (`built`, `planted`, `watered`, `harvested`, `sold`) dan flag dari aksi UI/kamera/input (`notify`). `TutorialUI` merender panel, highlight, popup, dan banner.
- Counter dihitung sejak tutorial dimulai/diulang, sehingga *Ulangi tutorial* meminta aksi baru. Langkah berbasis kondisi (Rumah Pekerja, pekerja) dicek dari state nyata.
- Hanya misi aktif yang dievaluasi, sehingga misi tidak meloncat. Langkah dalam misi boleh selesai dalam urutan apa pun.

## Dunia luas
- `WorldMap` menyatukan grid pertanian 36×36 (dinamis, bisa dibangun) dengan desa x 36–63 (tile statis dari `data/town.js`) menjadi peta navigasi 64×36. A* yang sama dipakai Manajer, warga, dan kendaraan dengan mode biaya berbeda: `walk`, `vehicle` (utamakan jalan; lahan & taman tertutup), `tractor` (boleh di lahan).
- Jalan desa (z=15, x 22–35) adalah entitas `road` dengan `public: true`: tetap bisa dilalui walau wilayahnya belum dibeli, dan tidak bisa dihapus atau dipindah.

## Pasar, warga, kendaraan
- Penjualan di kios mengambil barang dari wadah fisik (tas Manajer, bak kendaraan yang sedang dikendarai, atau kendaraan pemain yang diparkir dalam 4 tile).
- Harga per unit dihitung ulang tiap unit (permintaan turun 0,25% per unit, batas bawah 70%), sehingga menjual sekaligus dalam jumlah besar sedikit lebih murah. Permintaan pulih perlahan.
- Jadwal warga dipilih dari fase jam (pagi/siang/sore/malam) dengan peluang per peran. Warga di dalam rumah tidak dirender. Pencarian jalur NPC dibatasi 4 per tick.
- Truk Antar hanya mulai perjalanan bila ada sopir. Perjalanan yang sudah dimulai tetap selesai walau sopir dipindah tugas.

## Performa
- Geometri bangunan, rumah, kios, kendaraan, dan karakter digabung (vertex color), sehingga satu objek = satu draw call.
- Pohon, lampu jalan, genangan cahaya, dan batu memakai `InstancedMesh`. Partikel efek memakai object pool.
- Warga di luar layar atau di dalam rumah tidak dirender dan tidak dianimasikan. Saat kamera diperkecil jauh, warga memakai LOD satu mesh statis. Bayangan warga hanya aktif pada kualitas tinggi & zoom dekat.
- Satu material bersama untuk semua jendela/lampu, sehingga perubahan siang–malam hanya mengubah satu warna.
- Pengaturan *Jumlah warga* (12/22/30) untuk perangkat lemah.

## Logistik (aturan permainan)
- Bahan baku pabrik diambil dari gudang bila pabrik terhubung jalan/konveyor ke gudang. Waktu ambil = panjang jalur × 0,25 dtk.
- Hasil pabrik & pemanen otomatis menumpuk di buffer (20 / 40) dan harus diangkut oleh pekerja Angkut, truk, atau konveyor yang tersambung langsung ke gudang (instan).
- Barang tidak pernah dihapus diam-diam. Bila gudang penuh, pengangkut menunggu dan produksi berhenti dengan peringatan.

## Offline progression
- Dihitung dari `savedAt` (timestamp perangkat). Jam yang dimundurkan lebih dari 1 menit dianggap tidak valid (0 progres + peringatan). Batas maksimal 72 jam.
- Karena memakai jam perangkat, pemain dapat memajukan jam untuk mempercepat progres. Ini keterbatasan umum game offline tanpa server waktu.
- Saat offline yang disimulasikan: tanaman, mesin otomatis, pabrik dengan Produksi Otomatis, konveyor, truk (diringkas), dan riset. Pekerja beristirahat tanpa gaji; kontrak & pasar dibekukan.

## Keterbatasan yang diketahui
- Pathfinding pekerja & Manajer tidak menghindari karakter lain; karakter bisa saling menembus.
- Animasi bersifat prosedural (rotasi sendi), bukan animasi skeletal/mocap; lengan dan kaki tidak memiliki siku/lutut.
- Manajer tidak memiliki kontrol gerak dengan joystick layar sentuh; di perangkat sentuh, Manajer digerakkan dengan ketuk ganda.
- Kualitas panen meningkatkan jumlah hasil, bukan menjadi barang terpisah per kualitas.
- Save tersimpan per browser + alamat (origin). Gunakan Ekspor/Impor untuk memindahkan.
- Belum ada fitur undo.
- Kendaraan dan karakter tidak saling bertabrakan (bisa saling menembus).
- Warga tidak berjalan ke area pertanian pemain (aktivitas mereka di desa dan jalan desa).
- Kendaraan tidak diuji dengan kontrol sentuh fisik; di HP kendaraan dikemudikan dengan joystick yang sama.
- Bila save lama punya bangunan di jalur jalan desa (z=15, x 22–35, wilayah timur sudah dibeli), tile tersebut dilewati dan jalur ke desa bisa terputus; pindahkan bangunannya.
- Balancing (harga, waktu, biaya) adalah nilai awal dan dapat disetel di `src/data/*.js`.

## Revisi gameplay: panduan kontekstual & ekonomi
- **Data misi** (`src/data/goals.js`): 24 misi dalam 4 fase. Setiap misi punya `why`, `check(g)` (progres nyata), dan `guide(g)` yang menghasilkan langkah `{text, where, done, req, tip, ui, world}` dari kondisi game saat itu. Helper `L.building()` otomatis menyisipkan syarat level → riset → uang → bangun, sehingga misi tidak pernah meminta fitur yang masih terkunci tanpa menyebut cara membukanya (diperiksa oleh tes).
- **UI panduan** (`src/ui/TutorialUI.js`): satu panel ringkas untuk tutorial dan misi; langkah lengkap hanya muncul lewat **Cara?**. Highlight misi memakai cincin "soft"; penanda dunia hanya saat panel dibuka atau setelah 💡. Petunjuk otomatis misi lanjutan muncul setelah 100 detik diam.
- **Onboarding fitur** (`src/data/onboarding.js`): kartu per panel/kategori, disimpan di `state.onboarding`, satu kartu ditampilkan sekaligus.
- **Ekonomi:** modal F$ 500, biaya lahan progresif, perawatan per menit (`upkeepOf`, `VEHICLE_UPKEEP`), riset ×1,6 biaya & ×1,5 waktu, kurva XP 150·level^1,6. Pekerja terbuka di level 4, spesialisasi dikunci oleh kondisi (`WorkerSystem.taskUnlock`).
- **Save lama:** `missionsV` menandai skema misi baru; save lama disinkronkan diam-diam (misi yang sudah terpenuhi dilewati tanpa hadiah massal).

## Redesign UI minimalis (tampilan saja)
- Perubahan hanya pada `index.html` (susunan HUD & navigasi), `src/styles/main.css` (ditulis ulang: tema terang, variabel tata letak per ukuran layar), dan lapisan presentasi `UIManager` (`setMore`, `syncNav`, `renderContext`, atribut `data-kind` pada petunjuk) serta pemilihan elemen highlight di `TutorialUI` (elemen di lembar tertutup → tombol Lainnya).
- Tidak ada perubahan pada sistem gameplay, ekonomi, misi, tutorial (urutan & syarat), kontrol, atau save. Teks lokasi pada panduan disesuaikan ("menu bawah", "☷ Lainnya") agar sesuai tata letak baru.
- Semua tombol lama tetap ada dengan `data-act` yang sama; beberapa dipindah ke lembar Lainnya. Statistik Pekerja & Tahap disembunyikan dari baris atas lewat CSS (elemen tetap ada karena diperbarui oleh JS).
- Tidak ada sistem cuaca di game; baris atas menampilkan ikon fase hari (pagi/siang/sore/malam) bersama jam.

## v6 · Tanaman cepat, interaksi berbasis jarak, Toko Tani
- **Tanaman:** waktu tumbuh 60 dtk – 5 mnt (`src/data/crops.js`). Hasil per panen & XP diperkecil, harga bibit dinaikkan; keuntungan bersih ±F$ 12–14/menit per lahan (diuji: harus 8–20). Kontrak tanaman: unit lebih banyak (12–22 + 3/level), premi 10–25%, XP reward/16. Hasil bot: level 2 menit ke-5, Kantor Riset menit ke-15, Rumah Pekerja menit ke-41 (dulu 68), tetapi 12 menit pertama kini berisi panen & penjualan nyata (dulu nol).
- **Interaksi berbasis jarak** (`ManagerSystem.order/runOrders`): perintah `plant | harvest | water | repair | goto` divalidasi saat diberi *dan* tepat sebelum dikerjakan (stok bibit, gudang, kondisi lahan). Jalur dicari dengan `WorldMap.findPath` ke tile lahan/sekeliling bangunan yang bisa dipijak; bila terhalang dicoba ulang 3 kali lalu dilewati dengan pesan. Aksi hanya dimulai bila `distTo ≤ REACH`. `Game.plantField/harvestField` tetap ada sebagai API tingkat rendah untuk tes, bot, dan mesin; UI pemain selalu lewat perintah.
- **Toko Tani** (`ShopSystem`): stok di entitas (`e.stock`, tersimpan), pembeli bersifat sementara (tidak disimpan; setelah reload antrean kosong lalu pembeli datang lagi). Slot antrean dihitung dari konter mengikuti tile jalan termurah ke arah desa. Maksimal 6 pembeli dan 2 pencarian jalur per tick. Penjualan offline tidak disimulasikan.
- **Misi:** `missionsV` 3. Save v2 dengan indeks misi ≥ 3 digeser +1 agar misi yang sedang dikerjakan tetap sama.

## v7 · Perbaikan tutorial, benih, gerak, tidur, XP
- **Tutorial v2** (`TUTORIAL_V = 2`): urutan kenali area → tanam → rawat & tunggu → panen → gudang → jual → perluas → kembangkan → rencana. `TutorialSystem.evaluate` kini berhenti di langkah pertama yang belum terpenuhi (berurutan). Save v1 dipetakan lewat `TUTORIAL_V1_TO_V2`; misi yang sudah dihadiahi dicatat di `tutorial.rewarded`.
- **Bug benih:** `interact()` & `complete()` memakai `e.plannedCrop` lebih dulu daripada benih pilihan pemain → F menanam Selada di lahan awal. Sekarang F memakai `manager.plantCrop` (diisi saat memilih benih atau memberi perintah tanam), divalidasi sebelum aksi (bibit habis → pesan). `plannedCrop` tetap dipakai pekerja, mesin, dan traktor.
- **Gerak:** F saat perintah berjalan memotong antrean dan memulai aksi di lahan terdekat (Manajer "berhenti di tengah jalan"). Sekarang F ditolak selama ada perintah. Tujuan jalur untuk lahan = petak lahan itu sendiri, jarak mulai aksi 0,3 tile. Keterjangkauan dicek saat perintah diberikan.
- **Tidur:** `Game.canSleep/sleep` + `clock.msUntilHour`. Waktu dimajukan dengan `tick()` biasa (langkah 250 ms).
- **XP:** `earlyFactor` pada `xpForLevel`; `MarketSystem.saleXp` linear (anti pecah transaksi); +1 XP per tanam oleh pemain/Manajer.
- **Target awal:** misi "Panen 30 unit" (dulu 60). Modal awal F$ 500, bibit awal 6 Selada + 2 Wortel tidak diubah; 30 unit ≈ 10 panen Manajer (3 unit per lahan Selada/Wortel termasuk bonus +10%), biaya bibit tambahan ±F$ 50.

## v8 · UI responsif & tutorial satu langkah
- **Penyebab tabrakan:** setiap widget (kontrol Manajer, kartu objek, status perintah, tombol Panen, lembar Lainnya) diposisikan sendiri dengan angka tetap, lalu ditambal per ukuran layar dalam blok CSS yang terus bertambah. Ukuran widget yang berubah (kolom kontrol Manajer, kartu objek, slot panel di landscape sempit dengan area aman) tidak diperhitungkan, dan aturan potret (≤760 px) ikut berlaku di HP landscape kecil.
- **Perbaikan:** `main.css` bagian tata letak ditulis ulang menjadi satu sistem zona (`--top-h`, `--dock-h`, `--rail-w`, `--ctrl-h`, `--side-w`, `--safe-*`, `--vh`). Potret = `(max-width:760px) and (min-height:521px), (max-width:560px)`; landscape = `(max-height:520px) and (min-width:561px)`. Kelas `body.insp-open` menandai kartu objek terbuka. `CameraController.setInset` + `UIManager.updateViewInset` menggeser frustum ortografis ke area yang terlihat (raycast & penanda tetap akurat karena memakai matriks proyeksi yang sama).
- **Tutorial v3:** 9 langkah, maksimal 2 tugas per langkah, instruksi ≤48 karakter, total hadiah tetap F$ 480. Save v1/v2 dipetakan tanpa hadiah ganda.

## v9 · Pembersihan notifikasi lintas platform (iOS + Android)

**Audit sebelum perubahan**: ada dua jalur notifikasi paralel — `UIManager.toast` (tumpukan 4 item, 3,2 dtk, tanpa antrean/prioritas/penggabungan, posisi CSS tetap per tata letak) dan popup/banner tutorial (`#tut-pop`, `#tut-banner`) dengan posisi sendiri. Kejadian berulang (penawaran kontrak, permintaan warga, tren, pembeli pergi, "Uang tidak cukup") menumpuk; posisi tetap bisa menabrak goal card, top bar, joystick, atau tertutup notch saat landscape.

**Perubahan**: isi `UIManager.toast` kini meneruskan ke `Notifications` (satu sistem, API lama tetap). Tutorial memakai API yang sama dengan kunci tetap (`replace`), elemen `#tut-pop`/`#tut-banner` dihapus. Setiap kategori kejadian diberi prioritas & kunci gabung di sumbernya (main.js, ContractSystem, AutomationSystem, WorkerSystem, MarketSystem, ManagerSystem) — hanya metadata tampilan, tidak ada perubahan logika permainan. Posisi dihitung JS: memindai pita vertikal (potret dari bawah ke atas, landscape/desktop dari atas) untuk interval horizontal bebas dari elemen HUD, area aman CSS `env()`, dan area karakter; bila tidak ada ruang, info ditunda, kritis/penting tampil sebagai lapisan tepat di bawah area aman atas. Penghapusan item memakai jam frame, bukan `setTimeout`.

## v10 · Dukungan orientasi potret ⇄ landscape

**Kondisi sebelumnya**: CSS sudah punya tata letak potret & landscape (media query), tetapi (1) renderer hanya mendengar `window.resize` — di iOS ukuran final setelah rotasi sering terlambat dilaporkan dan bilah alamat memicu `visualViewport` tanpa `resize`; (2) kamera memakai rumus bercabang (`aspect<1 ? 14/aspect : 20`), sehingga di HP landscape objek mengecil ±30% dibanding potret (lompatan skala saat diputar); (3) penanda/inset kamera tidak dihitung ulang saat rotasi, kartu tutorial besar di potret bisa menutupi karakter; (4) iOS memperbesar teks otomatis di landscape; (5) beberapa elemen bertabrakan di HP landscape sempit (≤700 px).

**Perubahan**:
- `CameraController.framing(w,h)`: tinggi pandang = S/aspect (potret) atau S (landscape), S = clamp(sisiPendek/28, 14, 20) unit. Skala px/petak identik di kedua orientasi; desktop tetap 20 unit. Ukuran 0×0 sementara diabaikan.
- `SceneManager.resize()`: idempoten (hanya saat ukuran/pixel ratio berubah), dipicu `resize`, `visualViewport.resize`, `ResizeObserver(canvas)`; `onResize` → `App.onViewportChange()`.
- `App.onViewportChange()`: kelas `orient-portrait/landscape` di body, visibilitas joystick, batalkan sentuhan joystick yang menggantung saat diputar, minimap/tutorial/inset kamera dihitung ulang. `orientationchange` & `screen.orientation` memicu ulang pada 60/250/600 ms (iOS).
- Inset kamera di potret juga memperhitungkan kartu tutorial/misi yang terbuka lebar.
- CSS: `text-size-adjust:100%`, `overscroll-behavior:none`, body fixed; tabel panel menggulir di dalam tabelnya; HP landscape ≤700 px: joystick 100 px, tombol Manager ikon saja saat panel/inspektor terbuka, bilah atas dipadatkan; toggle 22 px dengan baris 40 px untuk sentuhan.

## v11 · Perbaikan kritis mobile: layout nyata, spam notifikasi, layar penuh iOS

**Akar masalah yang ditemukan**
1. *Pengujian sebelumnya memakai ukuran layar penuh* (mis. 390×844), padahal di Safari/Chrome bilah browser memakan ruang: iPhone 14 Safari potret ±390×664, landscape ±844×341; Android Chrome potret ±360×672, landscape ±800×280. Pada tinggi nyata ini: lembar panel di potret hanya ±200 px (isi tidak terbaca), jam di bilah atas disembunyikan pada lebar ≤380 px, status perintah landscape terpotong ("M."), kartu misi menabrak joystick di landscape ≤300 px, dan **menu utama terpotong 68 px** di iPhone landscape.
2. *Spam notifikasi*: tutorial memunculkan 2 popup per langkah (✓ + banner) — 23 popup dalam 63 dtk; kejadian rutin (kontrak, warga, tren, pengiriman) tetap popup.
3. *iOS*: Safari mengabaikan `user-scalable=no` → cubit/ketuk-ganda pada HUD bisa memperbesar halaman sehingga tampilan "tidak memenuhi layar"/tergeser; tidak ada koreksi halaman tergeser setelah rotasi; tidak ada mode Layar Utama (PWA) sehingga bilah Safari selalu ada.

**Perbaikan**
- Notifikasi: info 2,5 / penting 3 / kritis 5 dtk; HP 1 popup (+1 kritis), desktop 2; opsi `silent` (riwayat + 🔔 belum dibaca) untuk aktivitas rutin; tutorial satu kunci `tut` (replace); jeda ulang 10 dtk; TTL antrean info 6 dtk / penting 12 dtk.
- Layout: potret tinggi <720 px → lembar panel/kartu objek/menu Lainnya memakai ruang sampai navigasi, joystick & Aksi disembunyikan sementara; jam selalu tampil; landscape → status perintah di tengah atas (2 baris; ikon+progres di ≤760 px); landscape ≤320 px → kartu misi strip satu baris, peta disembunyikan; menu utama landscape dua kolom + bisa digulir + area aman.
- iOS/Android shell: `touch-action: pan-x pan-y` di seluruh UI (kanvas & joystick `none`), blok `gesturestart/gesturechange`, reset skala & scroll setelah rotasi, fallback `--vh` = tinggi visualViewport bila `dvh` tak didukung, manifest PWA (`display: fullscreen`, `orientation: any`), meta `apple-mobile-web-app-*` + `black-translucent`, ikon PNG; tombol ⛶ Layar penuh (Fullscreen API) hanya untuk Android/non-iOS.
