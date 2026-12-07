// Definisi tanaman. growMin = waktu tumbuh (menit waktu game; 1 menit = 1 menit nyata pada kecepatan 1×).
// Tanaman awal ±1 menit, menengah 2–3 menit, lanjut 3,5–5 menit.
// Karena panen lebih sering, hasil per panen & XP dibuat lebih kecil dan harga bibit lebih tinggi,
// sehingga keuntungan per menit per lahan hanya sedikit naik (±15–18 F$/menit; sebelumnya ±10)
// dan sebagian besar keuntungan dari tempo cepat "dibayar" dengan kerja Manajer berjalan ke lahan.
// yield = jumlah unit per lahan (2x2) pada kualitas 1 bintang.
export const CROPS = {
  lettuce:    { id: 'lettuce',    name: 'Selada',    growMin: 1,   seedPrice: 11, yield: 2, xp: 1, unlock: null,            note: 'Cepat panen (1 menit), cocok untuk awal.' },
  carrot:     { id: 'carrot',     name: 'Wortel',    growMin: 1.5, seedPrice: 26, yield: 2, xp: 2, unlock: null,            note: 'Bahan Kotak Salad & kompos.' },
  corn:       { id: 'corn',       name: 'Jagung',    growMin: 2,   seedPrice: 46, yield: 3, xp: 3, unlock: 'cereals',       note: 'Pakan sapi & bahan keripik.' },
  tomato:     { id: 'tomato',     name: 'Tomat',     growMin: 2.5, seedPrice: 75, yield: 3, xp: 4, unlock: 'horticulture',  note: 'Diolah menjadi saus tomat.' },
  rice:       { id: 'rice',       name: 'Padi',      growMin: 3,   seedPrice: 80, yield: 4, xp: 5, unlock: 'paddy',         note: 'Butuh irigasi; tanpa air tumbuh 50% lebih lambat.', needsWater: true },
  wheat:      { id: 'wheat',      name: 'Gandum',    growMin: 3.5, seedPrice: 82, yield: 5, xp: 6, unlock: 'cereals',       note: 'Digiling menjadi tepung.' },
  strawberry: { id: 'strawberry', name: 'Stroberi',  growMin: 5,   seedPrice: 95, yield: 3, xp: 8, unlock: 'berries',       note: 'Butuh pupuk; tanpa pupuk hasil hanya 60%.', needsFertilizer: true },
};
export const CROP_LIST = Object.keys(CROPS);
export const STAGE_NAMES = ['Benih', 'Tunas', 'Tumbuh', 'Siap Panen'];

// Teks waktu tumbuh untuk UI: 60 dtk, 90 dtk, 2 mnt, 2,5 mnt
export const growText = (c) => (c.growMin < 2 ? `${Math.round(c.growMin * 60)} dtk` : `${String(c.growMin).replace('.', ',')} mnt`);
