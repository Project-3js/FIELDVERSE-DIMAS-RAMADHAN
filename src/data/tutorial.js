// Isi tutorial interaktif FIELDVERSE: 9 misi, masing-masing dengan checklist langkah.
// Setiap langkah selesai berdasarkan kejadian nyata di game (counter/flag dari event & aksi UI)
// atau kondisi state game — tidak ada penanda selesai palsu.
//
// Field langkah:
//   text   : instruksi (apa yang dilakukan)
//   how    : kontrol yang ditekan (desktop / HP)
//   check  : (game, tut) => boolean
//   ui     : selector tombol yang di-highlight
//   world  : jenis target 3D yang ditandai (lihat TutorialSystem.worldTargets)
//   done   : pesan popup saat langkah selesai
//   ack    : langkah informasi yang selesai lewat tombol "Mengerti"

const C = (k, n = 1) => (g, t) => (t.counters[k] || 0) >= n;
const F = (k) => (g, t) => !!t.flags[k];

// Tutorial v3 — "satu langkah dalam satu waktu".
// 9 langkah sesuai alur bermain. Setiap langkah punya judul singkat dan instruksi pendek; sebagian besar
// langkah hanya berisi satu tugas. Langkah dicentang berurutan berdasarkan kejadian nyata di game.
// Fitur lanjutan (kamera, riset, wilayah, kontrak, pekerja, pabrik) dijelaskan oleh kartu panduan fitur
// saat menunya pertama kali dibuka dan oleh misi lanjutan — bukan oleh tutorial.
export const TUTORIAL_V = 3;

export const TUTORIAL = [
  {
    id: 't1', title: 'Kenali Perkebunan', reward: 30,
    goal: 'Ini perkebunanmu. Kamu adalah Farm Manager.',
    steps: [
      { id: 'walk', text: 'Coba gerakkan karaktermu', how: 'Keyboard: W A S D · HP: joystick di kiri bawah · Mouse: klik kanan tanah', check: (g, t) => (t.counters.walk || 0) >= 3, world: 'manager', ui: '#joystick:not([hidden]) .joy-base', done: 'Bagus!' },
      { id: 'area', text: 'Lihat tempat-tempat yang ditandai', how: 'Baca ringkasan singkat ini, lalu tekan "Mengerti"', ack: 'ackArea', check: F('ackArea'), world: 'farmArea',
        info: ['Lahan: tempat menanam', 'Gudang: hasil panen disimpan', 'Toko Tani: tempat menjual', 'Rumah: tempat tidur malam hari'], done: null },
    ],
  },
  {
    id: 't2', title: 'Pilih Benih', reward: 40,
    goal: 'Pilih benih yang ingin ditanam.',
    steps: [
      { id: 'openPlant', text: 'Buka menu 🌱 Tanam', how: 'Tombol 🌱 Tanam di menu bawah', check: F('openPlant'), ui: '[data-act="tool"][data-a="plant"]', done: null },
      { id: 'pickCarrot', text: 'Pilih benih Wortel 🥕', how: 'Tekan "Tanam ini" di kartu Wortel', check: F('pickCarrot'), ui: '[data-act="plantCrop"][data-a="carrot"]', done: 'Benih wortel siap ditanam.' },
    ],
  },
  {
    id: 't3', title: 'Saatnya Menanam!', reward: 40,
    goal: 'Tanam wortel di lahan kosong.',
    steps: [
      { id: 'plantCarrot', text: 'Ketuk lahan kosong yang bertanda', how: 'Karaktermu berjalan ke lahan itu lalu menanam. Atau berdiri di lahan dan tekan F / tombol Aksi', check: (g, t) => (t.counters.carrot || 0) >= 2, progress: (g, t) => [Math.min(2, t.counters.carrot || 0), 2], world: 'emptyFields', ui: '[data-act="plantCrop"][data-a="carrot"]', done: 'Wortel tertanam!' },
    ],
  },
  {
    id: 't4', title: 'Rawat Tanaman', reward: 40,
    goal: 'Tanaman yang disiram tumbuh lebih cepat.',
    steps: [
      { id: 'water', text: 'Siram tanaman wortelmu', how: 'Ketuk lahan wortel → 💧 Siram. Atau dekati lahan dan tekan F / tombol Aksi', check: C('watered'), world: 'unwatered', ui: ['[data-act="waterSel"]', '#mgr-act'], done: 'Disiram! Tumbuh 25% lebih cepat.' },
    ],
  },
  {
    id: 't5', title: 'Tunggu Tanaman Tumbuh', reward: 40,
    goal: 'Wortel siap dalam ±90 detik.',
    steps: [
      { id: 'wait', text: 'Tunggu sampai muncul tanda ✓', how: 'Tombol 3× di kanan atas mempercepat waktu', check: (g, t) => g.fieldsReady() > 0 || (t.counters.harvest || 0) > 0, world: 'growing', progressText: (g) => readyText(g), done: 'Tanamanmu siap dipanen!' },
    ],
  },
  {
    id: 't6', title: 'Waktunya Panen!', reward: 60,
    goal: 'Panen lahan yang bertanda ✓.',
    steps: [
      { id: 'harvest', text: 'Tekan 🧺 Panen, lalu ketuk lahan ✓', how: 'Tombol kuning 🧺 Panen muncul saat ada lahan siap. Karaktermu berjalan ke sana dan memanen', check: C('harvest'), world: 'ready', ui: ['#ctx-harvest', '[data-act="tool"][data-a="harvest"]'], done: null },
    ],
  },
  {
    id: 't7', title: 'Simpan Hasil Panen', reward: 40,
    goal: 'Hasil panen otomatis masuk gudang.',
    steps: [
      { id: 'openInv', text: 'Buka 📦 Gudang untuk melihat hasil panenmu', how: 'Tombol 📦 Gudang di menu bawah', check: F('openInventory'), ui: '[data-act="panel"][data-a="inventory"]', done: 'Gudang menyimpan semua hasil panen. Kalau penuh, panen tertunda.' },
    ],
  },
  {
    id: 't8', title: 'Jual Hasil Panen', reward: 60,
    goal: 'Isi rak Toko Tani. Pembeli akan datang sendiri.',
    steps: [
      { id: 'stockShop', text: 'Isi rak Toko Tani', how: 'Ketuk Toko Tani → 🚶 Datangi & atur rak → tekan "Semua"', check: (g, t) => (t.counters.shopStock || 0) >= 1 || (!g.shop.shop && (t.counters.sold || 0) >= 1), world: 'shop', ui: ['[data-act="shopAdd"]', '[data-act="gotoEnt"]', '#mgr-act'], progressText: (g) => (hasGoods(g) ? '' : 'Gudang kosong: panen dulu, lalu kembali ke sini.'), done: 'Rak terisi! Pembeli sedang menuju tokomu.' },
      { id: 'shopSale', text: 'Tunggu pembeli pertama', how: 'Pembeli datang dari jalan desa, antre, lalu membayar', check: (g, t) => (t.counters.shopSale || 0) >= 1 || (!g.shop.shop && (t.counters.sold || 0) >= 1), world: 'shop', progressText: (g) => shopText(g), done: 'Terjual! Kamu dapat uang dan XP.' },
    ],
  },
  {
    id: 't9', title: 'Kembangkan Perkebunan', reward: 130,
    goal: 'Pakai uangmu untuk menambah lahan.',
    steps: [
      { id: 'openBuild', text: 'Buka menu 🏗️ Bangun', how: 'Tombol 🏗️ Bangun di menu bawah', check: F('openBuild'), ui: '[data-act="tool"][data-a="build"]', done: null },
      { id: 'build3', text: 'Taruh 2 lahan baru', how: 'Pilih "Lahan Tanam", lalu ketuk tanah kosong. Hijau = bisa, merah = tidak', check: C('fields', 2), progress: (g, t) => [Math.min(2, t.counters.fields || 0), 2], world: 'buildArea', ui: '[data-act="buildType"][data-a="field"]', done: 'Lahan baru siap! Tekan ✕ Selesai untuk berhenti membangun.' },
    ],
  },
];

// Save lama: misi tutorial v1/v2 yang sudah selesai → langkah v3 yang dianggap sudah dihadiahi.
// v1: 0 Selamat datang, 1 Bangun lahan, 2 Tanam, 3 Rawat, 4 Panen, 5 Toko, 6 Kelola, 7 Kembangkan, 8 Rencana
export const TUTORIAL_V1_TO_V3 = [['t1'], ['t9'], ['t2', 't3'], ['t4', 't5'], ['t6'], ['t8'], ['t7'], [], []];
// v2: m1 area, m2 tanam, m3 rawat & tunggu, m4 panen, m5 gudang, m6 jual, m7 perluas, m8, m9
export const TUTORIAL_V2_TO_V3 = { m1: ['t1'], m2: ['t2', 't3'], m3: ['t4', 't5'], m4: ['t6'], m5: ['t7'], m6: ['t8'], m7: ['t9'], m8: [], m9: [] };
export const TUTORIAL_V2_ORDER = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9'];

function hasGoods(g) { return Object.entries(g.state.inventory).some(([id, n]) => n > 0 && id !== 'fertilizer') || g.manager.carriedCount && Object.keys(g.state.inventory).some((id) => g.manager.carriedCount(id) > 0); }

function shopText(g) {
  const st = g.shop.status(); if (!st.exists) return '';
  if (!st.stock) return 'Rak kosong: isi lagi agar pembeli datang.';
  if (!st.open) return 'Toko sedang tutup (buka 06:00–21:00).';
  return st.queue ? `${st.queue} pembeli di antrean${st.coming ? ` · ${st.coming} sedang berjalan` : ''}` : 'Menunggu pembeli datang dari desa…';
}

function readyText(g) {
  let best = Infinity;
  for (const f of Object.values(g.state.entities)) if (f.type === 'field' && f.crop && !g.crops.isReady(f)) best = Math.min(best, g.crops.remaining(f) / Math.max(1, g.state.speed));
  if (best === Infinity) return g.fieldsReady() ? '' : 'Belum ada tanaman yang tumbuh — tanam dulu lewat menu 🌱 Tanam.';
  const s = Math.ceil(best / 1000); return `Lahan tercepat siap dalam ${s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}d` : `${s}d`}`;
}
