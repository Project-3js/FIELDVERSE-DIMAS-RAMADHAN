import { VILLAGE_ROAD_Z } from '../core/constants.js';
import { makeRng } from '../core/utils.js';
import { ITEMS } from '../data/items.js';
import { villagerLook } from '../data/characters.js';
import { VILLAGER_NAMES } from '../data/names.js';
import { footprint } from './GridSystem.js';
import { cargoTake } from './cargo.js';

export const SHOP_CAP = 80;            // kapasitas rak Toko Tani (unit)
export const SHOP_HOURS = [6, 21];     // jam buka (waktu desa)
export const SHOP_FACTOR = 1.0;        // harga = harga pasar (siang hari +5%)
const WALK = 1.4;                      // tile/detik
const BUY_TIME = 3400;                 // lama transaksi di konter
const PATIENCE = 45000;                // pembeli pergi bila menunggu terlalu lama
const SLOTS = 6;                       // panjang antrean maksimal
const EXIT = [35.5, VILLAGE_ROAD_Z + 0.5]; // pembeli datang & pulang lewat jalan desa
// Arah depan bangunan per rotasi (sesuai WorldView: rotation.y = -rot·90°)
const FRONT = [[0, 1], [-1, 0], [0, -1], [1, 0]];

// Toko Tani: bangunan fisik di pertanian. Manajer mengisi rak dari gudang/tas,
// pembeli NPC berjalan dari desa, mengantre di konter, membeli barang yang tersedia, lalu pulang.
// Transaksi memakai harga pasar & mengurangi permintaan (seperti penjualan lain).
export class ShopSystem {
  constructor(game) {
    this.game = game; this.buyers = []; this.queue = []; this.seq = 0;
    this.rng = makeRng(4242); this.spawnT = 6000; this.slotCache = null;
  }

  get shop() { for (const e of Object.values(this.game.state.entities)) if (e.type === 'farm_shop') return e; return null; }
  stock(e = this.shop) { if (!e) return {}; if (!e.stock) e.stock = {}; return e.stock; }
  stockTotal(e = this.shop) { return Object.values(this.stock(e)).reduce((a, n) => a + n, 0); }
  free(e = this.shop) { return Math.max(0, SHOP_CAP - this.stockTotal(e)); }
  inHours() { const h = this.game.clock().hour; return h >= SHOP_HOURS[0] && h < SHOP_HOURS[1]; }
  isOpen(e = this.shop) { return !!e && e.open !== false && this.inHours(); }
  near(e = this.shop) { return !!e && !this.game.state.manager.vehicleId && this.game.manager.distTo(e) <= 1.6; }
  stats() { const s = this.game.state.stats; return { units: s.shopSales || 0, buyers: s.shopBuyers || 0, earned: s.shopEarned || 0 }; }
  get log() { const s = this.game.state; if (!s.shopLog) s.shopLog = []; return s.shopLog; }

  // ---------- Stok (hanya saat Manajer berada di toko) ----------
  restock(item, qty) {
    const g = this.game; const e = this.shop;
    if (!e) return { ok: false, msg: 'Belum punya Toko Tani' };
    if (!this.near(e)) return { ok: false, msg: 'Datangi Toko Tani dulu untuk mengisi rak' };
    if (!ITEMS[item] || ITEMS[item].category === 'supply') return { ok: false, msg: 'Barang ini tidak dijual di toko' };
    const bag = g.manager.containers(); const carried = bag.reduce((a, c) => a + (c[item] || 0), 0);
    const n = Math.min(Math.floor(qty), carried + g.inventory.count(item), this.free(e));
    if (!Number.isFinite(n) || n <= 0) return { ok: false, msg: this.free(e) <= 0 ? `Rak toko penuh (${SHOP_CAP} unit)` : `Tidak ada ${ITEMS[item].name} di tas atau gudang` };
    let left = n; for (const c of bag) left -= cargoTake(c, item, left); // tas Manajer dulu
    if (left > 0) g.inventory.remove(item, left);
    const st = this.stock(e); const was = this.stockTotal(e);
    st[item] = (st[item] || 0) + n;
    if (was === 0) this.spawnT = Math.min(this.spawnT, 4000); // pembeli pertama segera datang
    g.events.emit('shopStock', { item, qty: n });
    return { ok: true, n };
  }
  unstock(item, qty = Infinity) {
    const g = this.game; const e = this.shop;
    if (!e) return { ok: false, msg: 'Belum punya Toko Tani' };
    if (!this.near(e)) return { ok: false, msg: 'Datangi Toko Tani dulu' };
    const st = this.stock(e); const n = Math.min(st[item] || 0, qty);
    if (n <= 0) return { ok: false, msg: 'Barang itu tidak ada di rak' };
    const added = g.inventory.add(item, n, true);
    st[item] -= added; if (st[item] <= 0) delete st[item];
    return added ? { ok: true, n: added } : { ok: false, msg: 'Gudang penuh' };
  }
  toggleOpen() { const e = this.shop; if (!e) return { ok: false, msg: 'Belum punya Toko Tani' }; e.open = e.open === false; return { ok: true, open: e.open }; }

  // ---------- Posisi konter & antrean ----------
  counter(e) {
    const f = footprint(e.type, e.rot); const [dx, dz] = FRONT[e.rot % 4];
    const cx = e.x + f.w / 2, cz = e.z + f.h / 2;
    const ext = dz ? f.h / 2 : f.w / 2;
    return { x: cx + dx * (ext + 0.5), z: cz + dz * (ext + 0.5), face: Math.atan2(-dx, -dz) };
  }
  slots(e) {
    const key = `${e.id}:${e.x},${e.z},${e.rot}:${Object.keys(this.game.state.entities).length}`;
    if (this.slotCache?.key === key) return this.slotCache.list;
    const W = this.game.world; const c = this.counter(e);
    const start = W.nearestStandable(Math.floor(c.x), Math.floor(c.z), 'walk', 2);
    const list = [];
    if (start) {
      // Antrean memanjang dari konter mengikuti jalan (tile termurah, mengarah ke jalan desa);
      // bila buntu, sisa slot diisi tile terdekat (BFS).
      const seen = new Set([`${start[0]},${start[1]}`]); let cur = start; list.push([cur[0] + 0.5, cur[1] + 0.5]);
      const nbs = ([x, z]) => [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]].filter(([nx, nz]) => !seen.has(`${nx},${nz}`) && W.cost(nx, nz, 'walk') < Infinity);
      while (list.length < SLOTS) {
        const nb = nbs(cur).sort((p, q) => (W.cost(p[0], p[1], 'walk') - W.cost(q[0], q[1], 'walk')) || (Math.hypot(p[0] + 0.5 - EXIT[0], p[1] + 0.5 - EXIT[1]) - Math.hypot(q[0] + 0.5 - EXIT[0], q[1] + 0.5 - EXIT[1])));
        if (!nb.length) break;
        cur = nb[0]; seen.add(`${cur[0]},${cur[1]}`); list.push([cur[0] + 0.5, cur[1] + 0.5]);
      }
      const q = [start];
      while (q.length && list.length < SLOTS) { for (const n of nbs(q.shift())) { seen.add(`${n[0]},${n[1]}`); list.push([n[0] + 0.5, n[1] + 0.5]); q.push(n); if (list.length >= SLOTS) break; } }
      if (list.length) { list[0] = [Math.max(list[0][0] - 0.5, Math.min(list[0][0] + 0.5, c.x)), Math.max(list[0][1] - 0.5, Math.min(list[0][1] + 0.5, c.z))]; }
    }
    this.slotCache = { key, list };
    return list;
  }
  reachable(e = this.shop) { if (!e) return false; const sl = this.slots(e); return !!sl.length && !!this.game.world.route(EXIT[0], EXIT[1], sl[0][0], sl[0][1], 'walk'); }

  maxBuyers() { return Math.min(SLOTS, 3 + Math.floor(this.game.state.level / 3)); }
  // Interval kedatangan: makin tinggi level, reputasi, dan ragam barang → makin ramai
  interval() {
    const s = this.game.state; const variety = Object.values(this.stock()).filter((n) => n > 0).length;
    const k = 1 + s.level * 0.04 + (s.contracts?.reputation || 0) * 0.05 + Math.min(5, variety) * 0.1;
    const peak = this.game.market.isPeak() ? 0.7 : 1; // siang hari lebih ramai
    return 22000 / k * peak * (0.6 + this.rng() * 0.8);
  }

  spawn(e) {
    const i = this.seq++; const name = VILLAGER_NAMES[Math.floor(this.rng() * VILLAGER_NAMES.length)];
    const b = { id: `b${i}`, name, role: 'pembeli', shopper: true, look: villagerLook(3000 + i * 7, 'pembeli'), x: EXIT[0], z: EXIT[1], dir: -Math.PI / 2,
      state: 'move', act: 'walk', path: [], goal: null, hidden: false, wait: 0, timer: 0, leaving: false };
    this.buyers.push(b); this.queue.push(b.id);
    this.goToSlot(b, e);
    this.game.events.emit('shopBuyer', { name });
  }

  goToSlot(b, e) {
    const sl = this.slots(e); const idx = this.queue.indexOf(b.id);
    const at = sl[Math.min(idx, sl.length - 1)];
    if (!at) return this.leave(b, 'noroute');
    if (b.goal && b.goal[0] === at[0] && b.goal[1] === at[1] && b.state !== 'move') return;
    const path = this.game.world.route(b.x, b.z, at[0], at[1], 'walk');
    if (!path) return this.leave(b, 'noroute');
    b.goal = at; b.path = path; b.state = 'move'; b.act = 'walk';
  }

  leave(b, reason) {
    if (b.leaving) return;
    b.leaving = true; b.reason = reason;
    this.queue = this.queue.filter((id) => id !== b.id);
    const path = this.game.world.route(b.x, b.z, EXIT[0], EXIT[1], 'walk');
    b.goal = EXIT; b.path = path || []; b.state = 'move'; b.act = 'walk';
    if (!path) { b.x = EXIT[0]; b.z = EXIT[1]; }
    // yang lain maju satu langkah
    const e = this.shop; if (e) for (const id of this.queue) { const o = this.buyers.find((x) => x.id === id); if (o && !o.leaving) o.requeue = true; }
    if (reason === 'empty' || reason === 'patience') this.game.events.emit('shopLost', { name: b.name, reason });
  }

  // Pilih barang & jumlah dari stok yang benar-benar ada, lalu bayar
  transact(b, e) {
    const g = this.game; const st = this.stock(e);
    const items = Object.keys(st).filter((id) => st[id] > 0);
    if (!items.length) return null;
    const bought = [];
    const pickOne = () => {
      const avail = Object.keys(st).filter((id) => st[id] > 0 && !bought.some((x) => x.item === id)); if (!avail.length) return;
      const tot = avail.reduce((a, id) => a + st[id], 0); let r = this.rng() * tot; let item = avail[0];
      for (const id of avail) { r -= st[id]; if (r <= 0) { item = id; break; } }
      const want = ITEMS[item].category === 'crop' ? 2 + Math.floor(this.rng() * 5) : 1 + Math.floor(this.rng() * 2);
      const qty = Math.min(want, st[item]); // tidak pernah membeli melebihi stok
      st[item] -= qty; if (st[item] <= 0) delete st[item];
      const factor = SHOP_FACTOR * (g.market.isPeak() ? 1.05 : 1);
      const total = g.market._sellUnits(item, qty, factor);
      const xp = g.market._record(item, qty, total, 'shop');
      bought.push({ item, qty, total, xp });
    };
    pickOne();
    if (this.rng() < 0.3) pickOne();
    const s = g.state.stats; const total = bought.reduce((a, x) => a + x.total, 0); const units = bought.reduce((a, x) => a + x.qty, 0); const xp = bought.reduce((a, x) => a + x.xp, 0);
    s.shopSales = (s.shopSales || 0) + units; s.shopBuyers = (s.shopBuyers || 0) + 1; s.shopEarned = (s.shopEarned || 0) + total;
    this.log.unshift({ day: g.clock().day, time: g.clock().label, name: b.name, items: bought.map((x) => [x.item, x.qty]), total, xp });
    if (this.log.length > 8) this.log.length = 8;
    g.events.emit('shopSale', { id: e.id, name: b.name, items: bought, total, units, xp });
    return { total, units, xp };
  }

  move(b, dt) {
    let rem = dt / 1000 * WALK;
    while (rem > 0 && b.path.length) {
      const n = b.path[0]; const dx = n.x + 0.5 - b.x, dz = n.z + 0.5 - b.z, d = Math.hypot(dx, dz);
      if (d > 1e-3) b.dir = Math.atan2(dx, dz);
      if (rem >= d) { b.x = n.x + 0.5; b.z = n.z + 0.5; b.path.shift(); rem -= d; } else { b.x += dx / d * rem; b.z += dz / d * rem; rem = 0; }
    }
    if (b.path.length) return false;
    const gx = b.goal[0] - b.x, gz = b.goal[1] - b.z, d = Math.hypot(gx, gz);
    if (d > 0.04) { const st = Math.min(d, rem || dt / 1000 * WALK); b.x += gx / d * st; b.z += gz / d * st; b.dir = Math.atan2(gx, gz); return false; }
    return true;
  }

  update(dt) {
    const e = this.shop;
    // kedatangan pembeli baru
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnT = this.interval();
      if (e && this.isOpen(e) && this.stockTotal(e) > 0 && this.queue.length < this.maxBuyers() && this.buyers.length < this.maxBuyers() + 2 && this.slots(e).length) {
        this.spawn(e);
        if (this.rng() < 0.35) this.spawnT = 1500 + this.rng() * 1500; // kadang datang berombongan → antre
      }
    }
    let routes = 2; // batas pencarian jalur per tick (performa)
    for (const b of this.buyers) {
      if (b.state === 'move') {
        if (this.move(b, dt)) {
          if (b.leaving) { b.gone = true; continue; }
          b.state = 'wait'; b.act = 'queue';
          if (e) b.dir = this.counter(e).face;
        }
        continue;
      }
      if (b.leaving) continue;
      if (!e) { this.leave(b, 'closed'); continue; }
      if (b.requeue && routes > 0) { b.requeue = false; routes--; this.goToSlot(b, e); continue; }
      b.wait += dt;
      const idx = this.queue.indexOf(b.id);
      if (idx === 0) {
        if (b.act !== 'buy') { b.act = 'buy'; b.timer = BUY_TIME; b.dir = this.counter(e).face; }
        b.timer -= dt;
        if (b.timer <= 0) {
          const r = this.isOpen(e) ? this.transact(b, e) : null;
          this.leave(b, r ? 'done' : this.isOpen(e) ? 'empty' : 'closed');
        }
      } else if (b.wait > PATIENCE || !this.isOpen(e)) this.leave(b, this.isOpen(e) ? 'patience' : 'closed');
    }
    if (this.buyers.some((b) => b.gone)) this.buyers = this.buyers.filter((b) => !b.gone);
  }

  // Ringkasan untuk UI & misi
  status() {
    const e = this.shop; if (!e) return { exists: false };
    return { exists: true, open: this.isOpen(e), manualOpen: e.open !== false, hours: this.inHours(), stock: this.stockTotal(e), cap: SHOP_CAP,
      queue: this.queue.length, coming: this.buyers.filter((b) => !b.leaving && b.state === 'move').length, near: this.near(e) };
  }
}
