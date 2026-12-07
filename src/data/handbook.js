// Buku Panduan: ringkasan cara bermain yang selalu bisa dibuka (☷ Lainnya → 📖 Panduan).
// Setiap topik: langkah singkat yang menyebut tempat, menu, dan tombol yang dipakai.
export const HANDBOOK = [
  { id: 'start', icon: '🧭', title: 'Mulai di sini', steps: [
    'Kamu adalah Farm Manager (jaket hijau, penanda emas di atas kepala).',
    'Gerak: WASD (Shift = lari) · klik kanan tanah · HP: joystick kiri bawah.',
    'Kartu misi di kiri atas selalu menunjukkan langkah berikutnya. Tekan "Cara?" untuk langkah lengkap dan 💡 untuk petunjuk + penanda lokasi.',
    'Siklus dasar: Tanam → Siram → Panen → isi rak Toko Tani / jual → bangun lebih banyak.',
  ] },
  { id: 'plant', icon: '🌱', title: 'Menanam', steps: [
    'Tekan 🌱 Tanam (menu bawah) → pilih benih ("Tanam ini").',
    'Klik atau seret di atas lahan kosong. Setiap lahan menjadi perintah untuk Manajer.',
    'Manajer berjalan ke lahan, berjongkok menanam, lalu lanjut ke lahan berikutnya. Tujuan ditandai bingkai emas; status & antrean tampil di pil bawah layar (✕ = batal).',
    'Bibit diambil dari lumbung; bila habis dibeli otomatis (atur di menu Gudang).',
    'Alternatif: pilih lahan kosong → tombol benih di panel lahan.',
  ] },
  { id: 'water', icon: '💧', title: 'Menyiram', steps: [
    'Pilih lahan yang sedang tumbuh → 💧 Siram, atau ☷ Lainnya → 💧 Siram lalu klik/seret lahan.',
    'Manajer berjalan ke lahan lalu menyiram. Lahan basah tumbuh 25% lebih cepat selama 4 menit dan kualitas ★ naik.',
    'Jangka panjang: Menara Air + Sprinkler menyiram otomatis (+30%).',
  ] },
  { id: 'harvest', icon: '🧺', title: 'Memanen', steps: [
    'Lahan siap panen bertanda ✓ dan tombol kuning 🧺 Panen muncul di layar.',
    'Tekan 🧺 Panen lalu klik/seret lahan ✓. Manajer berjalan ke sana dan memanen (+10% hasil).',
    'Hasil masuk gudang. Bila gudang penuh, panen tertunda: jual barang atau bangun gudang.',
  ] },
  { id: 'sell', icon: '🛒', title: 'Menjual & Toko Tani', steps: [
    'Toko Tani ada di pertanianmu, menghadap jalan desa.',
    'Datangi toko (pilih toko → 🚶 Datangi & atur rak, atau jalan ke konter lalu F / Aksi).',
    'Isi rak dari tas & gudang (+5 / +20 / Semua). Rak menampung 80 unit.',
    'Pembeli datang dari desa, mengantre di konter, lalu membeli barang yang ada di rak dengan harga pasar (siang +5%). Uang langsung masuk.',
    'Toko buka 06:00–21:00. Rak kosong = tidak ada pembeli. Level, reputasi, dan ragam barang membuat toko lebih ramai.',
    'Pilihan lain: kios Pasar Desa (bawa barang sendiri, harga penuh) atau pengepul di menu 🏪 Pasar (85%, tanpa jalan).',
  ] },
  { id: 'build', icon: '🏗️', title: 'Membangun', steps: [
    'Tekan 🏗️ Bangun → pilih tab kategori → "Pilih & taruh".',
    'Pratinjau hijau = bisa ditaruh, merah = tidak (alasannya tampil di bawah). R / ⟳ memutar.',
    'Pilih bangunan untuk Memindahkan, Memutar, atau Menghapus (uang kembali 50%).',
    'Bangunan aktif punya biaya perawatan per menit (tertulis di kartu).',
  ] },
  { id: 'storage', icon: '📦', title: 'Gudang', steps: [
    '📦 Gudang (menu bawah) menampilkan stok, kapasitas, bibit, dan pupuk.',
    'Untuk membawa barang: datangi gudang → F / Aksi → Muat ke tas (20 unit) → bawa ke toko atau pasar.',
    'Gudang penuh menghentikan panen dan pabrik. Bangun gudang tambahan di tab Gudang.',
  ] },
  { id: 'manage', icon: '📈', title: 'Mengelola perkebunan', steps: [
    'Level 3: Kantor Riset → riset membuka tanaman, pabrik, dan mesin.',
    'Level 4: Rumah Pekerja → rekrut pekerja Tani agar lahan ditanam & dipanen otomatis (pekerja juga berjalan ke lahan).',
    'Pabrik mengolah hasil panen menjadi produk mahal; Mesin otomatis menanam/memanen dalam radius 3.',
    'Pantau 📊 Efisiensi untuk biaya per menit dan tombol Masalah (kanan atas) untuk hal yang macet.',
  ] },
];
