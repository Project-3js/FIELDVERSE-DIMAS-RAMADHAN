// Pusat notifikasi FIELDVERSE — satu sistem untuk semua platform (desktop, Android, iOS; potret & landscape).
// Menggantikan isi lama UIManager.toast (tumpukan 4 toast tanpa antrean) dan juga dipakai tutorial
// (popup petunjuk & banner langkah/misi), jadi tidak ada sistem notifikasi ganda.
//
// • Prioritas: critical (merah, 6,5 dtk, boleh tampil di atas HUD bila tidak ada ruang),
//              important (4,5 dtk), info (3 dtk, boleh ditunda/dibuang ke riwayat).
// • Notifikasi serupa digabung (kunci sama → "×3" + teks terbaru) dan diberi jeda agar tidak berulang.
// • Maksimal 2 tampil bersamaan di HP, 3 di desktop; sisanya antre menurut prioritas.
// • Posisi dicari otomatis: zona kosong yang tidak menabrak HUD, panel, joystick, tombol, navigasi,
//   area aman (notch/Dynamic Island/status bar/home indicator/navigasi Android) dan karakter.
// • Semua notifikasi tercatat di riwayat (tombol Masalah → Riwayat) agar tidak ada info penting yang hilang.
import { escapeHtml as esc } from '../core/utils.js';

export const PRIORITY = { critical: 3, important: 2, info: 1 };
const DURATION = { critical: 5000, important: 3000, info: 2500 }; // biasa 2,5 dtk, penting 3 dtk, kritis 5 dtk
const QUEUE_TTL = { critical: Infinity, important: 12000, info: 6000 }; // yang basi tidak ditampilkan terlambat (tetap di riwayat)
const COOLDOWN = 10000;                 // kunci yang sama tidak ditampilkan ulang sebagai item baru dalam 10 dtk
const KIND_PRIORITY = { bad: 'critical', warn: 'important', good: 'important', info: 'info', hint: 'important', new: 'important', done: 'important' };
// Elemen HUD yang tidak boleh tertutup notifikasi
const OCCUPIED = ['#topbar', '#goal-card', '#side-top', '#toolbar', '#mgr-bar', '#joystick', '#ctx-harvest', '#order-pill', '#hint',
  '#panel', '#inspector', '#more-sheet', '#build-bar', '#alerts-list', '#minimap-wrap.big', '#speed-btn', '#topbar .speed.open'];

export class Notifications {
  constructor(ui) {
    this.ui = ui; this.box = document.getElementById('toasts');
    this.visible = []; this.queue = []; this.history = []; this.lastShown = new Map(); this.seq = 0;
    this.box.addEventListener('click', (e) => { const el = e.target.closest('.toast'); if (el) this.dismiss(Number(el.dataset.id)); });
    this.safe = this.readSafe(); addEventListener('resize', () => { this.safe = this.readSafe(); this.place(true); });
    // panel/inspektor/mode bangun dibuka-tutup → HUD berpindah: hitung ulang posisi saat itu juga
    if (typeof MutationObserver !== 'undefined') new MutationObserver(() => this.place(true)).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    addEventListener('orientationchange', () => setTimeout(() => { this.safe = this.readSafe(); this.place(true); }, 120));
  }

  // Area aman dari CSS env() (iPhone notch/Dynamic Island/home indicator, status bar & tombol navigasi Android)
  readSafe() {
    const p = document.createElement('div');
    p.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:var(--safe-t) var(--safe-r) var(--safe-b) var(--safe-l)';
    document.body.appendChild(p); const cs = getComputedStyle(p);
    const v = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
    p.remove(); return v;
  }
  // HP: 1 popup sekaligus (kritis boleh menambah 1); tablet/desktop: 2
  maxVisible(next) {
    const phone = innerWidth <= 760 || innerHeight <= 520;
    const base = phone ? 1 : 2;
    return next?.priority === 'critical' && !this.visible.some((x) => !x.leaving && x.priority === 'critical') ? base + 1 : base;
  }

  // API utama. opts: { priority, key, title, merge(count, text) → teks gabungan, duration, icon }
  push(text, kind = 'info', opts = {}) {
    const priority = opts.priority || KIND_PRIORITY[kind] || 'info';
    const key = opts.key || `${kind}|${text}`;
    const now = performance.now();
    this.history.unshift({ text: opts.title ? `${opts.title} — ${text}` : text, kind, priority, t: Date.now() });
    if (this.history.length > 40) this.history.length = 40;
    // Aktivitas rutin (silent): tidak muncul sebagai popup, hanya masuk Riwayat notifikasi + angka di tombol status
    if (opts.silent && priority !== 'critical') { this.unread = (this.unread || 0) + 1; this.ui.onNotifyUnread?.(this.unread); return null; }
    // gabungkan dengan yang sedang tampil / antre
    const same = this.visible.find((n) => n.key === key) || this.queue.find((n) => n.key === key);
    if (same) {
      if (!opts.replace) same.count++; same.text = opts.merge ? opts.merge(same.count, text) : text; same.title = opts.title || same.title; same.kind = kind;
      if (PRIORITY[priority] > PRIORITY[same.priority]) same.priority = priority;
      if (this.visible.includes(same)) { same.until = Math.max(same.until, now + (opts.replace ? (opts.duration || DURATION[same.priority]) : Math.min(DURATION[same.priority], 2500))); this.render(); }
      return same.id;
    }
    // jeda untuk kunci yang baru saja tampil (mis. "Gudang penuh" berulang): hanya catat ke riwayat
    if (priority !== 'critical' && now - (this.lastShown.get(key) ?? -1e9) < (opts.cooldown ?? COOLDOWN)) return null;
    const n = { id: ++this.seq, text, kind, priority, key, title: opts.title || '', icon: opts.icon || '', count: 1, merge: opts.merge,
      created: now, duration: opts.duration || DURATION[priority], until: 0 };
    this.queue.push(n);
    this.queue.sort((a, b) => PRIORITY[b.priority] - PRIORITY[a.priority] || a.created - b.created);
    this.pump();
    return n.id;
  }

  dismiss(id) {
    const n = this.visible.find((x) => x.id === id); if (!n) return;
    n.leaving = true; n.goneAt = performance.now() + 260; this.render();
  }
  markRead() { this.unread = 0; this.ui.onNotifyUnread?.(0); }
  clear() { this.visible = []; this.queue = []; this.render(); }

  // Pindahkan dari antrean ke layar sesuai batas & prioritas (critical boleh menggeser info)
  pump() {
    const now = performance.now();
    this.queue = this.queue.filter((n) => now - n.created < QUEUE_TTL[n.priority]);
    while (this.queue.length) {
      const i = this.queue.findIndex((x) => !(x.wait > now)); if (i < 0) break; // item yang menunggu ruang dilewati sementara
      const n = this.queue[i];
      if (this.visible.filter((x) => !x.leaving).length >= this.maxVisible(n)) {
        // yang lebih rendah mengalah: info langsung; 'penting' mengalah pada 'kritis' setelah sempat terbaca ±1,2 dtk
        // (sudah tercatat di riwayat, jadi tidak hilang)
        const weak = this.visible.filter((x) => !x.leaving && PRIORITY[x.priority] < PRIORITY[n.priority]
          && (x.priority === 'info' || now - (x.until - x.duration) > 1200)).sort((p, q) => PRIORITY[p.priority] - PRIORITY[q.priority])[0];
        if (weak) weak.until = Math.min(weak.until, now);
        break;
      }
      this.queue.splice(i, 1); n.until = now + n.duration; n.wait = 0; this.lastShown.set(n.key, now);
      this.visible.push(n);
    }
    this.render();
  }

  update() {
    if (!this.visible.length && !this.queue.length) return;
    const now = performance.now(); let changed = false;
    // keluar dengan animasi 260 ms, dihapus oleh jam frame (bukan setTimeout) agar tetap konsisten saat tab dijeda
    for (const n of this.visible) if (!n.leaving && now >= n.until) { n.leaving = true; n.goneAt = now + 260; changed = true; }
    const before = this.visible.length; this.visible = this.visible.filter((n) => !(n.leaving && now >= n.goneAt));
    if (this.visible.length !== before) { changed = true; this.pump(); }
    if (changed) this.render();
    if (this.queue.length) this.pump();
    this.place();
  }

  render() {
    const html = this.visible.map((n) => `<div class="toast ${n.kind} p-${n.priority}${n.leaving ? ' out' : ''}${n.title ? ' banner' : ''}" data-id="${n.id}" role="${n.priority === 'critical' ? 'alert' : 'status'}">`
      + `${n.title ? `<b class="t-title">${esc(n.title)}</b>` : ''}<span class="t-text">${n.icon ? `${n.icon} ` : ''}${esc(n.text)}</span>${n.count > 1 ? `<i class="t-count">×${n.count}</i>` : ''}</div>`).join('');
    if (this.box._html !== html) { this.box.innerHTML = html; this.box._html = html; }
    this.place(true);
  }

  // ---------- Penempatan bebas tabrakan ----------
  occupied() {
    const out = []; const vis = (e) => { if (!e || e.hidden) return false; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
    for (const s of OCCUPIED) document.querySelectorAll(s).forEach((e) => { if (vis(e)) out.push(e.getBoundingClientRect()); });
    // area karakter (jangan tutupi Farm Manager)
    const c = this.ui.app?.managerScreen?.(); if (c) out.push({ left: c.x - 60, right: c.x + 60, top: c.y - 90, bottom: c.y + 40 });
    return out;
  }
  // Interval horizontal kosong pada pita vertikal [y0, y1]
  freeIntervals(y0, y1, rects, L, R) {
    const blocks = rects.filter((r) => r.bottom > y0 && r.top < y1).map((r) => [Math.max(L, r.left - 8), Math.min(R, r.right + 8)]).filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
    const free = []; let x = L;
    for (const [a, b] of blocks) { if (a > x) free.push([x, a]); x = Math.max(x, b); }
    if (x < R) free.push([x, R]);
    return free;
  }
  place(force) {
    if (!this.visible.length) { this.box.style.display = 'none'; this.box.classList.remove('overlay'); return; }
    const t = performance.now(); if (!force && t - (this.placedAt || 0) < 150) return; this.placedAt = t;
    const W = innerWidth, H = innerHeight, S = this.safe;
    const phone = W <= 760 || H <= 520; const minW = phone ? 200 : 240; const maxW = phone ? 360 : 420;
    const L = S.l + 8, R = W - S.r - 8, top0 = S.t + 6, bot0 = H - S.b - 6;
    const box = this.box; box.style.display = ''; box.classList.remove('overlay');
    box.style.width = `${Math.min(maxW, R - L)}px`; box.style.left = '-9999px'; box.style.top = '0px';
    const h = box.offsetHeight;
    const rects = this.occupied();
    const topBar = document.getElementById('topbar')?.getBoundingClientRect();
    const startY = Math.max(top0, (topBar?.bottom || top0) + 8);
    // potret: cari dari bawah (dekat jempol, di atas kontrol) lalu ke atas; desktop/landscape: dari atas
    const ys = []; const step = 8;
    if (W <= 760 && H > 520) { for (let y = bot0 - h; y >= startY; y -= step) ys.push(y); }
    else { for (let y = startY; y + h <= bot0; y += step) ys.push(y); }
    let best = null;
    for (const y of ys) {
      const fr = this.freeIntervals(y, y + h, rects, L, R).filter(([a, b]) => b - a >= minW);
      if (!fr.length) continue;
      const cx = W / 2; fr.sort((p, q) => Math.abs((p[0] + p[1]) / 2 - cx) - Math.abs((q[0] + q[1]) / 2 - cx));
      // lebar sempit → teks membungkus → kotak lebih tinggi: ukur ulang dan pastikan masih muat
      const w = Math.min(maxW, fr[0][1] - fr[0][0]);
      const x = Math.max(fr[0][0], Math.min(fr[0][1] - w, W / 2 - w / 2));
      box.style.width = `${w}px`; const h2 = box.offsetHeight;
      const y2 = (W <= 760 && H > 520) ? Math.min(y, bot0 - h2) : y;
      if (y2 < startY || y2 + h2 > bot0) continue;
      if (h2 > h && !this.freeIntervals(y2, y2 + h2, rects, L, R).some(([a2, b2]) => a2 <= x + 0.5 && b2 >= x + w - 0.5)) continue;
      best = { y: y2, x, w }; break;
    }
    if (best) { box.style.left = `${best.x}px`; box.style.top = `${best.y}px`; return; }
    // Tidak ada ruang: critical/important tampil sebagai lapisan di atas baris atas (di bawah area aman);
    // info ditahan di antrean sampai ada ruang (tetap tercatat di riwayat).
    const urgent = this.visible.filter((n) => n.priority !== 'info');
    const deferred = this.visible.filter((n) => n.priority === 'info');
    if (deferred.length) {
      const now = performance.now();
      this.visible = this.visible.filter((n) => n.priority !== 'info');
      for (const n of deferred) this.queue.push({ ...n, leaving: false, wait: now + 1500 });
      queueMicrotask(() => this.render());
    }
    if (!urgent.length) { box.style.display = 'none'; return; }
    const w = Math.min(maxW, R - L);
    box.classList.add('overlay'); box.style.width = `${w}px`; box.style.left = `${(W - w) / 2}px`; box.style.top = `${top0}px`;
  }
}
