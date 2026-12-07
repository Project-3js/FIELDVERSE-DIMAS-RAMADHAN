// Uji logika pusat notifikasi (src/ui/Notifications.js) di Node dengan DOM tiruan minimal.
// Menguji: prioritas & antrean, batas tampil (HP 2 / desktop 3), penggabungan, jeda ulang, replace, riwayat, kedaluwarsa.
let now = 0;
globalThis.performance = { now: () => now };
globalThis.queueMicrotask = (f) => f();
globalThis.addEventListener = () => {};
globalThis.innerWidth = 390; globalThis.innerHeight = 844;
const el = () => ({ style: {}, classList: { add() {}, remove() {}, contains: () => false }, children: [], offsetHeight: 60,
  addEventListener() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }) });
const box = el();
globalThis.document = { getElementById: (id) => (id === 'toasts' ? box : null), createElement: el, querySelectorAll: () => [], body: el() };
globalThis.getComputedStyle = () => ({ paddingTop: '47px', paddingRight: '0', paddingBottom: '34px', paddingLeft: '0', display: 'block', visibility: 'visible', opacity: '1' });

const { Notifications } = await import('../src/ui/Notifications.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
const t = (name, fn) => { try { now = 0; fn(); console.log('✓ ' + name); } catch (e) { fail++; console.log('✗ ' + name + ': ' + e.message); } };
const mk = (w = 390, h = 844) => { innerWidth = w; innerHeight = h; return new Notifications({ app: { managerScreen: () => null } }); };
const tick = (N, ms) => { for (let i = 0; i < ms; i += 100) { now += 100; N.update(); } };
const shown = (N) => N.visible.filter((n) => !n.leaving);

t('Batas tampil: HP 1 (+1 khusus kritis), desktop 2; sisanya antre', () => {
  const N = mk(); for (let i = 0; i < 8; i++) N.push('Info ' + i, 'info');
  ok(shown(N).length === 1, 'HP maks 1: ' + shown(N).length); ok(N.queue.length === 7, 'antre 7');
  N.push('Mesin rusak', 'bad', { key: 'mb' }); ok(shown(N).length === 2 && shown(N).some((n) => n.priority === 'critical'), 'kritis boleh jadi item ke-2');
  const D = mk(1366, 768); for (let i = 0; i < 8; i++) D.push('Info ' + i, 'info');
  ok(shown(D).length === 2, 'desktop maks 2');
});

t('Aktivitas rutin (silent) tidak jadi popup, masuk riwayat + hitungan belum dibaca', () => {
  const N = mk(); for (let i = 0; i < 5; i++) N.push('Penawaran kontrak ' + i, 'info', { key: 'co', silent: true });
  ok(!N.visible.length && !N.queue.length, 'tanpa popup'); ok(N.history.length === 5 && N.unread === 5, 'riwayat 5, belum dibaca 5');
  N.push('Kontrak gagal', 'bad', { key: 'cf', silent: true }); ok(N.visible.length === 1, 'kritis tetap popup walau silent');
  N.markRead(); ok(N.unread === 0, 'dibaca');
});

t('Durasi: biasa 2,5 dtk, penting 3 dtk', () => {
  const D = mk(1366, 768); D.push('i', 'info'); D.push('p', 'warn');
  ok(D.visible.find((n) => n.text === 'i').duration === 2500 && D.visible.find((n) => n.text === 'p').duration === 3000, 'durasi');
});

t('Prioritas: kritis mendahului antrean dan menggeser info', () => {
  const N = mk(); N.push('a', 'info'); N.push('b', 'info'); N.push('c', 'info');
  N.push('Gudang penuh!', 'bad', { key: 'storageFull' });
  tick(N, 600);
  ok(shown(N).some((n) => n.priority === 'critical'), 'kritis tampil cepat');
  ok(N.queue[0]?.priority !== 'critical', 'kritis tidak tertahan di antrean');
});

t('Kritis menggeser "penting" setelah sempat terbaca, bukan langsung', () => {
  const N = mk(1366, 768); N.push('p1', 'warn'); N.push('p2', 'warn'); N.push('X rusak', 'bad', { key: 'm1' }); N.push('Y rusak', 'bad', { key: 'm2' });
  ok(shown(N).filter((n) => n.priority === 'critical').length === 1, 'satu kritis ekstra, sisanya menunggu');
  ok(shown(N).filter((n) => n.priority === 'important').length === 2, 'yang penting belum langsung dihapus');
  tick(N, 1700); ok(shown(N).filter((n) => n.priority === 'critical').length === 2, 'kritis kedua tampil setelah ±1,2 dtk'); ok(shown(N).some((n) => n.priority === 'critical'), 'kritis tampil setelah ±1,2 dtk');
});

t('Penggabungan: kunci sama → satu item dengan hitungan & teks gabungan', () => {
  const N = mk(); const merge = (n, tx) => (n > 1 ? `${n} penawaran kontrak baru` : tx);
  for (let i = 0; i < 4; i++) N.push('Penawaran dari ' + i, 'info', { key: 'contractOffer', merge });
  const all = [...N.visible, ...N.queue].filter((n) => n.key === 'contractOffer');
  ok(all.length === 1, 'satu item'); ok(all[0].count === 4 && all[0].text === '4 penawaran kontrak baru', all[0].text);
  ok(N.history.length === 4, 'semua tetap tercatat di riwayat');
});

t('Tanpa kunci: teks identik digabung', () => {
  const N = mk(); for (let i = 0; i < 3; i++) N.push('Uang tidak cukup', 'warn');
  ok([...N.visible, ...N.queue].length === 1, 'digabung');
});

t('Jeda ulang: kunci yang baru tampil tidak muncul lagi; kritis tetap muncul', () => {
  const N = mk(); N.push('Tren A', 'info', { key: 'trend' }); tick(N, 3600);
  ok(!N.visible.length, 'selesai tampil'); N.push('Tren B', 'info', { key: 'trend' });
  ok(!N.visible.length && !N.queue.length, 'diredam selama jeda'); ok(N.history[0].text === 'Tren B', 'tetap di riwayat');
  N.push('Gudang penuh', 'bad', { key: 'sf' }); tick(N, 7000); N.push('Gudang penuh', 'bad', { key: 'sf' });
  ok(N.visible.length === 1, 'kritis tidak diredam');
});

t('replace: popup tutorial menggantikan, bukan menumpuk/menghitung', () => {
  const N = mk(); N.push('Langkah 1', 'hint', { key: 'tut-hint', replace: true }); N.push('Langkah 2', 'hint', { key: 'tut-hint', replace: true });
  const it = [...N.visible, ...N.queue].filter((n) => n.key === 'tut-hint');
  ok(it.length === 1 && it[0].text === 'Langkah 2' && it[0].count === 1, 'diganti');
});

t('Durasi sesuai prioritas & kedaluwarsa antrean info', () => {
  const N = mk(); N.push('i', 'info'); N.push('c', 'bad', { key: 'c' });
  const i = N.visible.find((n) => n.text === 'i'), c = N.visible.find((n) => n.text === 'c');
  ok(c.duration > i.duration, 'kritis tampil lebih lama');
  const M = mk(); M.push('k1', 'bad', { key: 'k1' }); M.push('k2', 'bad', { key: 'k2' }); M.push('info lama', 'info');
  now += 13000; M.pump(); ok(!M.queue.some((n) => n.text === 'info lama'), 'info basi dibuang dari antrean (tetap di riwayat)');
  ok(M.history.some((h) => h.text === 'info lama'), 'riwayat menyimpan');
});

t('Ketuk untuk menutup', () => {
  const N = mk(); N.push('x', 'info'); const id = N.visible[0].id; N.dismiss(id); tick(N, 400);
  ok(!N.visible.length, 'tertutup');
});

console.log(`\n${pass} lulus, ${fail} gagal\n`);
process.exit(fail ? 1 : 0);
