import { isNight } from '../core/clock.js';
import { WORLD_W, WORLD_H, MANAGER_WALK, MANAGER_RUN, MANAGER_CARRY, WATER_DURATION, SUPERVISE_RADIUS } from '../core/constants.js';
import { BUILDINGS, isProduction, isMachine, isStorage, isNetwork } from '../data/buildings.js';
import { CROPS } from '../data/crops.js';
import { ITEMS } from '../data/items.js';
import { VEHICLES } from '../data/vehicles.js';
import { STALLS, TOWN_BUILDINGS } from '../data/town.js';
import { footprint } from './GridSystem.js';
import { cargoTotal, cargoAdd, cargoTake } from './cargo.js';

const DURATION = { harvest: 1400, plant: 1100, water: 1500, repair: 2500, pickup: 900 };
export const ACTION_LABEL = {
  harvest: 'Panen', plant: 'Tanam', water: 'Siram', repair: 'Perbaiki', pickup: 'Angkut',
  storage: 'Buka gudang', shop: 'Buka toko', stall: 'Jual di', talk: 'Bicara dengan', drive: 'Kendarai', exit: 'Turun dari', dealer: 'Masuk',
};
const UI_KINDS = new Set(['storage', 'stall', 'talk', 'dealer', 'shop', 'house']);
const MAX_ORDERS = 16;
// Jarak interaksi (tile dari tepi objek). Aktivitas hanya dimulai bila Manajer sudah sedekat ini.
export const REACH = { field: 0.9, machine: 0.9, storage: 1.6, shop: 1.6 };
export const ORDER_LABEL = { plant: 'Tanam', harvest: 'Panen', water: 'Siram', repair: 'Perbaiki', goto: 'Datangi' };
export const ORDER_ICON = { plant: '🌱', harvest: '🧺', water: '💧', repair: '🔧', goto: '🚶' };
const DEALER = TOWN_BUILDINGS.find((b) => b.id === 'dealer');

export function createManager(x = 17.5, z = 15.5) {
  return { x, z, dir: 0, action: null, bag: {}, vehicleId: null, path: [], moving: false, running: false, plantCrop: 'lettuce' };
}

// Farm Manager: karakter pemain. Berjalan/berlari di seluruh dunia (pertanian + desa),
// berinteraksi dengan lahan, mesin, gudang, kios pasar, warga, dan mengendarai kendaraan.
export class ManagerSystem {
  constructor(game) { this.game = game; this.input = { x: 0, z: 0, run: false, mag: 0 }; this.fieldCd = new Map(); this.t = 0; this.orders = []; this.orderTarget = null; this.retries = 0; }
  get m() { return this.game.state.manager; }
  get vehicle() { return this.m.vehicleId ? this.game.vehicles.get(this.m.vehicleId) : null; }

  // ---------- Wadah barang yang dibawa ----------
  carrier() { const v = this.vehicle; return v ? v.cargo : this.m.bag; }
  carrierCap() { const v = this.vehicle; return v ? VEHICLES[v.type].cap : MANAGER_CARRY; }
  carrierFree() { return Math.max(0, this.carrierCap() - cargoTotal(this.carrier())); }
  carrierName() { const v = this.vehicle; return v ? `bak ${VEHICLES[v.type].name}` : 'tas Manajer'; }
  // Semua wadah yang dapat dipakai di lokasi saat ini: bawaan + kendaraan pemain yang diparkir dekat
  containers() {
    const out = [this.carrier()];
    for (const v of this.game.vehicles.nearbyPlayerVehicles(this.m.x, this.m.z, 4)) if (v.id !== this.m.vehicleId) out.push(v.cargo);
    return out;
  }
  carriedCount(id) { return this.containers().reduce((a, c) => a + (c[id] || 0), 0); }

  mode() { const v = this.vehicle; return v ? VEHICLES[v.type].mode : 'walk'; }
  canStand(x, z, mode = this.mode()) { return this.game.world.canStand(x, z, mode); }

  distTo(e) {
    const f = footprint(e.type, e.rot);
    const dx = Math.max(e.x - this.m.x, 0, this.m.x - (e.x + f.w));
    const dz = Math.max(e.z - this.m.z, 0, this.m.z - (e.z + f.h));
    return Math.hypot(dx, dz);
  }
  distPt(p) { return Math.hypot(p[0] - this.m.x, p[1] - this.m.z); }

  isSupervising(w) { return Math.hypot(w.x - this.m.x, w.z - this.m.z) <= SUPERVISE_RADIUS; }
  bufOf(e) { return isProduction(e.type) ? e.outBuf : isMachine(e.type) ? e.buffer : null; }

  actionFor(e) {
    const g = this.game;
    if (e.type === 'field') {
      if (g.crops.isReady(e)) return 'harvest';
      if (!e.crop) return 'plant';
      if (!e.irrigated && !(e.wateredUntil > g.state.simTime)) return 'water';
      return null;
    }
    if (isStorage(e.type)) return 'storage';
    if (e.type === 'farm_shop') return 'shop';
    if (e.type === 'farmhouse') return 'house';
    if (isMachine(e.type) && e.durability < 100) return 'repair';
    const buf = this.bufOf(e);
    if (buf && this.carrierFree() > 0 && Object.values(buf).some((n) => n > 0)) return 'pickup';
    return null;
  }

  // Target interaksi terdekat
  nearby() {
    const g = this.game; const m = this.m; const cands = [];
    const driving = !!this.vehicle;
    for (const e of Object.values(g.state.entities)) {
      if (isNetwork(e.type) || BUILDINGS[e.type].decor) continue;
      const reach = isStorage(e.type) || e.type === 'farm_shop' || e.type === 'farmhouse' ? 1.6 : driving ? 0 : 0.9;
      const d = this.distTo(e); if (d > reach) continue;
      const kind = this.actionFor(e); if (!kind) continue;
      if (driving && kind !== 'storage' && kind !== 'shop') continue;
      cands.push({ d, kind, entity: e });
    }
    for (const s of STALLS) { const d = this.distPt(s.front); if (d <= (driving ? 2.6 : 1.4)) cands.push({ d, kind: 'stall', stall: s }); }
    if (DEALER && this.distPt(DEALER.door) <= (driving ? 2.6 : 1.4)) cands.push({ d: this.distPt(DEALER.door), kind: 'dealer' });
    if (!driving) {
      for (const v of g.villagers.list) {
        if (v.hidden) continue;
        const d = Math.hypot(v.x - m.x, v.z - m.z); if (d <= 1.5) cands.push({ d: d - 0.3, kind: 'talk', npc: v });
      }
      for (const v of g.vehicles.list) {
        if (!VEHICLES[v.type].drivable || v.driver) continue;
        const d = Math.hypot(v.x - m.x, v.z - m.z); if (d <= 1.4) cands.push({ d: d - 0.1, kind: 'drive', veh: v });
      }
    }
    cands.sort((a, b) => a.d - b.d);
    const t = cands[0] || (driving ? { kind: 'exit', veh: this.vehicle } : null);
    if (t) t.label = this.label(t);
    return t;
  }

  label(t) {
    const L = ACTION_LABEL[t.kind];
    switch (t.kind) {
      case 'stall': return `${L} ${t.stall.name.split(' (')[0]}`;
      case 'talk': return `${L} ${t.npc.name}${this.game.villagers.requestOf(t.npc.id) ? ' (!)' : ''}`;
      case 'drive': case 'exit': return `${L} ${VEHICLES[t.veh.type].name}`;
      case 'dealer': return `${L} Dealer Kendaraan`;
      case 'storage': return `${L} (muat/setor)`;
      case 'shop': return 'Buka Toko Tani';
      case 'house': return isNight(this.game.clock().hour) ? 'Tidur sampai 07:00' : 'Rumah (tidur mulai 19:00)';
    }
    const e = t.entity;
    if (e.type === 'field') {
      const crop = e.crop || this.m.plantCrop; // lahan kosong: benih yang sedang dipilih pemain
      return `${L} ${CROPS[crop]?.name || ''}`.trim() + (t.kind === 'harvest' ? ' (+10%)' : '');
    }
    return `${L} ${BUILDINGS[e.type].name}`;
  }

  // Mulai interaksi. Untuk interaksi menu (gudang, kios, warga, dealer) mengembalikan { ui, ... }.
  interact() {
    const m = this.m; const g = this.game;
    if (m.action) return { ok: false, msg: 'Manajer sedang sibuk' };
    // Klik & tombol F memakai sistem yang sama: selama ada perintah berjalan, F tidak memotongnya
    if (this.orders.length) return { ok: false, msg: 'Manajer sedang menjalankan perintah (lihat status di bawah layar). Tunggu sampai selesai, atau tekan ✕ untuk membatalkan.' };
    const t = this.nearby();
    if (!t) return { ok: false, msg: 'Tidak ada yang bisa dikerjakan di dekat Manajer. Dekati lahan, gudang, kios pasar, warga, atau kendaraan.' };
    if (UI_KINDS.has(t.kind)) {
      if (t.npc) { t.npc.dir = Math.atan2(m.x - t.npc.x, m.z - t.npc.z); m.dir = Math.atan2(t.npc.x - m.x, t.npc.z - m.z); t.npc.wave = 1500; }
      return { ok: true, kind: t.kind, ui: t.kind, stall: t.stall?.id, npc: t.npc?.id, entity: t.entity?.id };
    }
    if (t.kind === 'drive') return this.enter(t.veh.id);
    if (t.kind === 'exit') return this.exit();
    const e = t.entity;
    if (t.kind === 'harvest' && g.inventory.free() < Math.ceil(g.crops.expectedYield(e) * 1.1)) return { ok: false, msg: 'Gudang penuh' };
    if (t.kind === 'repair' && !g.economy.canAfford(this.repairCost(e))) return { ok: false, msg: 'Uang tidak cukup untuk suku cadang' };
    let crop;
    if (t.kind === 'plant') { // tanam benih yang sedang dipilih; bila habis, beri tahu (tidak diganti tanaman lain)
      crop = m.plantCrop || 'lettuce';
      const v = this.validate({ kind: 'plant', id: e.id, crop }); if (!v.ok) return v;
    }
    m.action = { kind: t.kind, id: e.id, timer: DURATION[t.kind], total: DURATION[t.kind], crop };
    m.path = []; m.moving = false;
    const f = footprint(e.type, e.rot);
    m.dir = Math.atan2(e.x + f.w / 2 - m.x, e.z + f.h / 2 - m.z);
    return { ok: true, kind: t.kind };
  }

  repairCost(e) { return Math.round(this.game.automation.repairCost(e) * 0.5); }

  complete(a) {
    const g = this.game; const m = this.m; const e = g.state.entities[a.id];
    if (!e) return;
    switch (a.kind) {
      case 'harvest': {
        if (!g.crops.isReady(e)) return;
        const qty = Math.ceil(g.crops.expectedYield(e) * 1.1);
        if (g.inventory.free() < qty) { g.events.emit('toast', { text: 'Gudang penuh', kind: 'warn' }); return; }
        const r = g.crops.takeHarvest(e);
        g.inventory.add(r.item, qty);
        g.events.emit('harvested', { id: e.id, item: r.item, qty, quality: r.quality, source: 'manager' });
        break;
      }
      case 'plant': {
        const r = g.crops.plant(e, a.crop || m.plantCrop, 'manager');
        if (!r.ok) g.events.emit('toast', { text: r.msg, kind: 'warn' });
        break;
      }
      case 'water':
        e.wateredUntil = g.state.simTime + WATER_DURATION;
        g.state.stats.watered = (g.state.stats.watered || 0) + 1;
        g.progression.addXp(2);
        g.events.emit('watered', { id: e.id, source: 'manager' });
        break;
      case 'repair':
        if (g.economy.spend(this.repairCost(e), 'maintenance')) { e.durability = 100; g.events.emit('repaired', { id: e.id }); }
        break;
      case 'pickup': {
        const buf = this.bufOf(e); let free = this.carrierFree(); let took = 0;
        for (const item of Object.keys(buf).sort((x, y) => buf[y] - buf[x])) {
          const n = cargoTake(buf, item, free); cargoAdd(this.carrier(), item, n); free -= n; took += n;
          if (free <= 0) break;
        }
        if (took) g.events.emit('toast', { text: `Manajer membawa ${took} barang. Setor ke gudang atau jual di Pasar Desa.`, kind: 'info' });
        break;
      }
    }
  }

  // ---------- Gudang ↔ bawaan ----------
  nearStorage() {
    for (const e of Object.values(this.game.state.entities)) if (isStorage(e.type) && this.distTo(e) <= 1.6) return true;
    return false;
  }
  load(item, qty) {
    const g = this.game;
    if (!this.nearStorage()) return { ok: false, msg: 'Dekati gudang dulu' };
    if (ITEMS[item]?.category === 'supply') return { ok: false, msg: 'Pupuk & bibit tidak perlu dibawa' };
    const n = Math.min(Math.floor(qty), g.inventory.count(item), this.carrierFree());
    if (!Number.isFinite(n) || n <= 0) return { ok: false, msg: this.carrierFree() <= 0 ? `${this.carrierName()} penuh` : 'Stok gudang kosong' };
    g.inventory.remove(item, n); cargoAdd(this.carrier(), item, n);
    return { ok: true, n };
  }
  deposit(item, qty = Infinity) {
    const g = this.game;
    if (!this.nearStorage()) return { ok: false, msg: 'Dekati gudang dulu' };
    const c = this.carrier(); const want = Math.min(c[item] || 0, qty);
    if (want <= 0) return { ok: false, msg: 'Tidak ada barang itu di bawaan' };
    const added = g.inventory.add(item, want, true);
    cargoTake(c, item, added);
    if (added) g.events.emit('delivered', { item, qty: added, via: 'manager' });
    return added ? { ok: true, n: added } : { ok: false, msg: 'Gudang penuh' };
  }
  depositAll() {
    let n = 0; for (const id of Object.keys(this.carrier())) { const r = this.deposit(id); if (r.ok) n += r.n; }
    return n ? { ok: true, n } : { ok: false, msg: cargoTotal(this.carrier()) ? 'Gudang penuh' : 'Bawaan kosong' };
  }

  // ---------- Kendaraan ----------
  enter(id) {
    const v = this.game.vehicles.get(id); const m = this.m;
    if (!v || !VEHICLES[v.type].drivable) return { ok: false, msg: 'Kendaraan ini tidak bisa dikendarai' };
    if (v.driver) return { ok: false, msg: 'Kendaraan sedang dipakai' };
    if (Math.hypot(v.x - m.x, v.z - m.z) > 2) return { ok: false, msg: 'Dekati kendaraan dulu' };
    // isi tas dipindah ke bak bila muat
    for (const it of Object.keys(m.bag)) { const n = Math.min(m.bag[it], this.game.vehicles.free(v)); cargoAdd(v.cargo, it, cargoTake(m.bag, it, n)); }
    this.cancelOrders();
    v.driver = 'manager'; m.vehicleId = v.id; m.x = v.x; m.z = v.z; m.dir = v.dir; m.path = [];
    this.game.events.emit('vehicleEnter', { id });
    return { ok: true, kind: 'drive' };
  }
  exit() {
    const v = this.vehicle; const m = this.m; if (!v) return { ok: false, msg: 'Tidak sedang berkendara' };
    // turun di samping kendaraan pada tile yang bisa dipijak
    const side = [[Math.cos(v.dir), -Math.sin(v.dir)], [-Math.cos(v.dir), Math.sin(v.dir)], [Math.sin(v.dir), Math.cos(v.dir)], [-Math.sin(v.dir), -Math.cos(v.dir)]];
    let px = v.x, pz = v.z;
    for (const [dx, dz] of side) if (this.game.world.canStand(v.x + dx, v.z + dz, 'walk')) { px = v.x + dx; pz = v.z + dz; break; }
    v.driver = null; v.moving = false; m.vehicleId = null; m.x = px; m.z = pz; m.path = [];
    if (!this.game.world.canStand(m.x, m.z, 'walk')) this.unstuck();
    this.game.events.emit('vehicleExit', { id: v.id });
    return { ok: true, kind: 'exit' };
  }

  // Traktor: memanen & menanam lahan yang dilewati
  tractorWork(v) {
    const g = this.game; const now = g.state.simTime;
    const e = g.grid.entityAt(Math.floor(v.x), Math.floor(v.z));
    if (!e || e.type !== 'field') return;
    if ((this.fieldCd.get(e.id) || 0) > this.t) return;
    this.fieldCd.set(e.id, this.t + 1200);
    if (g.crops.isReady(e)) {
      const qty = Math.ceil(g.crops.expectedYield(e) * 1.1);
      if (g.vehicles.free(v) < qty) { if (!this._fullWarn || now - this._fullWarn > 8000) { this._fullWarn = now; g.events.emit('toast', { text: 'Bak traktor penuh. Setor ke gudang.', kind: 'warn' }); } return; }
      const r = g.crops.takeHarvest(e);
      cargoAdd(v.cargo, r.item, qty);
      g.state.stats.tractorWork = (g.state.stats.tractorWork || 0) + 1;
      g.events.emit('harvested', { id: e.id, item: r.item, qty, quality: r.quality, source: 'tractor' });
    } else if (!e.crop && (e.plannedCrop || this.m.plantCrop)) {
      const r = g.crops.plant(e, e.plannedCrop || this.m.plantCrop, 'tractor');
      if (r.ok) g.state.stats.tractorWork = (g.state.stats.tractorWork || 0) + 1;
    }
  }

  // ---------- Perintah berbasis jarak ----------
  // Pemain memilih objek (lahan, mesin, gudang, toko); Manajer berjalan ke sana lalu bekerja.
  // Perintah diantrekan dan dikerjakan satu per satu; aktivitas tidak pernah selesai dari jauh.
  reachFor(e) {
    if (e.type === 'field') return REACH.field;
    if (e.type === 'farm_shop') return REACH.shop;
    if (isStorage(e.type)) return REACH.storage;
    return REACH.machine;
  }
  inReach(e) { return this.distTo(e) <= this.reachFor(e); }
  // Perintah ke lahan: Manajer benar-benar masuk ke petak lahan (bukan berhenti di sebelahnya)
  orderReach(e) { return e.type === 'field' && this.fieldWalkable(e) ? 0.3 : this.reachFor(e); }
  fieldWalkable(e) { const f = footprint(e.type, e.rot); for (let dz = 0; dz < f.h; dz++) for (let dx = 0; dx < f.w; dx++) if (this.game.world.canStand(e.x + dx + 0.5, e.z + dz + 0.5, 'walk')) return true; return false; }

  validate(o) {
    const g = this.game; const e = g.state.entities[o.id];
    if (!e) return { ok: false, msg: 'Objek sudah tidak ada' };
    switch (o.kind) {
      case 'plant': {
        if (e.type !== 'field') return { ok: false, msg: 'Bukan lahan tanam' };
        if (e.crop) return { ok: false, msg: 'Lahan masih berisi tanaman' };
        const c = CROPS[o.crop]; if (!c) return { ok: false, msg: 'Pilih benih dulu' };
        if (!g.crops.isUnlocked(o.crop)) return { ok: false, msg: `${c.name} belum dibuka (riset)` };
        const s = g.state;
        if ((s.seeds[o.crop] || 0) <= 0 && !(s.policy.autoBuySeeds && g.economy.canAfford(c.seedPrice))) return { ok: false, msg: `Bibit ${c.name} habis dan uang tidak cukup` };
        return { ok: true };
      }
      case 'harvest':
        if (e.type !== 'field') return { ok: false, msg: 'Bukan lahan' };
        if (!g.crops.isReady(e)) return { ok: false, msg: e.crop ? 'Belum siap panen' : 'Lahan kosong' };
        if (g.inventory.free() < Math.ceil(g.crops.expectedYield(e) * 1.1)) { g.events.emit('storageFull', { id: e.crop, n: 0 }); return { ok: false, msg: 'Gudang penuh. Jual atau pindahkan barang dulu.' }; }
        return { ok: true };
      case 'water':
        if (e.type !== 'field' || !e.crop) return { ok: false, msg: 'Tidak ada tanaman untuk disiram' };
        if (g.crops.isReady(e)) return { ok: false, msg: 'Tanaman sudah siap panen' };
        if (e.irrigated) return { ok: false, msg: 'Lahan ini sudah diairi sprinkler' };
        if (e.wateredUntil > g.state.simTime) return { ok: false, msg: 'Lahan ini masih basah' };
        return { ok: true };
      case 'repair':
        if (!isMachine(e.type)) return { ok: false, msg: 'Hanya mesin yang bisa diperbaiki' };
        if (e.durability >= 100) return { ok: false, msg: 'Mesin masih dalam kondisi baik' };
        if (!g.economy.canAfford(this.repairCost(e))) return { ok: false, msg: 'Uang tidak cukup untuk suku cadang' };
        return { ok: true };
      case 'goto': return { ok: true };
    }
    return { ok: false, msg: 'Perintah tidak dikenal' };
  }

  order(kind, id, opt = {}) {
    const g = this.game; const e = g.state.entities[id];
    if (!e) return { ok: false, msg: 'Objek tidak ditemukan' };
    if (this.vehicle) return { ok: false, msg: 'Turun dari kendaraan dulu (tombol Aksi atau G), lalu beri perintah.' };
    if (kind === 'plant' && opt.crop) this.m.plantCrop = opt.crop; // benih aktif = benih terakhir yang dipilih
    const o = { kind, id, crop: opt.crop, open: opt.open };
    const v = this.validate(o); if (!v.ok) return v;
    if (this.orders.some((x) => x.id === id && x.kind === kind) || (this.m.action && this.m.action.id === id && this.m.action.kind === kind)) return { ok: true, dup: true, queued: this.orders.length };
    if (this.orders.length >= MAX_ORDERS) return { ok: false, msg: `Antrean perintah penuh (maks. ${MAX_ORDERS}). Tunggu Manajer menyelesaikannya.` };
    if (kind === 'goto') this.orders = this.orders.filter((x) => x.kind !== 'goto');
    // Beri tahu langsung bila objek tidak bisa dijangkau (bukan setelah Manajer mencoba berjalan)
    if (this.distTo(e) > this.orderReach(e) && !this.pathTo(e)) return { ok: false, msg: `${e.type === 'field' ? 'Lahan itu' : BUILDINGS[e.type].name} tidak bisa dijangkau Manajer: jalannya terhalang bangunan atau wilayah terkunci.` };
    this.orders.push(o);
    g.events.emit('orders', { added: o });
    return { ok: true, queued: this.orders.length, far: !this.inReach(e) };
  }

  cancelOrders(msg) {
    if (!this.orders.length) return;
    this.orders = []; this.orderTarget = null; this.m.path = [];
    this.game.events.emit('orders', { cancelled: true });
    if (msg) this.game.events.emit('toast', { text: msg, kind: 'info', key: 'ordersCancel' });
  }

  // Jalur ke tile terdekat dari mana Manajer bisa menjangkau objek
  pathTo(e) {
    const g = this.game; const m = this.m; const f = footprint(e.type, e.rot);
    const goals = [];
    if (e.type === 'field') for (let dz = 0; dz < f.h; dz++) for (let dx = 0; dx < f.w; dx++) if (g.world.canStand(e.x + dx + 0.5, e.z + dz + 0.5, 'walk')) goals.push([e.x + dx, e.z + dz]);
    if (!goals.length) for (let x = e.x - 1; x <= e.x + f.w; x++) for (let z = e.z - 1; z <= e.z + f.h; z++) {
      const inside = x >= e.x && x < e.x + f.w && z >= e.z && z < e.z + f.h;
      if (!inside && g.world.canStand(x + 0.5, z + 0.5, 'walk')) goals.push([x, z]);
    }
    const st = g.world.nearestStandable(Math.floor(m.x), Math.floor(m.z), 'walk', 3);
    if (!st || !goals.length) return null;
    return g.world.findPath(st[0], st[1], goals.filter(([x, z]) => g.world.canStand(x + 0.5, z + 0.5, 'walk')), 'walk');
  }

  // Mengerjakan antrean. Mengembalikan true bila aksi baru saja dimulai.
  runOrders() {
    const g = this.game; const m = this.m;
    while (this.orders.length) {
      const o = this.orders[0]; const e = g.state.entities[o.id];
      const v = e ? this.validate(o) : { ok: false, msg: 'Objek sudah tidak ada' };
      if (!v.ok) {
        this.orders.shift(); this.orderTarget = null;
        g.events.emit('orders', { skipped: o, msg: v.msg });
        if (v.msg) g.events.emit('toast', { text: `${ORDER_LABEL[o.kind]} dilewati: ${v.msg}`, key: 'orderSkip|' + v.msg, kind: 'warn' });
        continue;
      }
      if (this.distTo(e) <= this.orderReach(e)) {
        this.orders.shift(); this.orderTarget = null; this.retries = 0; m.path = []; m.moving = false;
        const f = footprint(e.type, e.rot);
        m.dir = Math.atan2(e.x + f.w / 2 - m.x, e.z + f.h / 2 - m.z);
        if (o.kind === 'goto') { g.events.emit('orders', { arrived: o }); g.events.emit('managerArrived', { id: e.id, type: e.type, open: o.open }); return false; }
        m.action = { kind: o.kind, id: e.id, timer: DURATION[o.kind], total: DURATION[o.kind], crop: o.crop };
        g.events.emit('orders', { started: o });
        return true;
      }
      if (this.orderTarget !== o || (!m.path.length && this.retries < 3)) {
        if (this.orderTarget === o) this.retries++; else this.retries = 0;
        const path = this.pathTo(e);
        if (!path || this.retries >= 3) {
          this.orders.shift(); this.orderTarget = null;
          g.events.emit('toast', { text: `Manajer tidak bisa mencapai ${e.type === 'field' ? 'lahan itu' : BUILDINGS[e.type].name} (jalan terhalang).`, kind: 'warn' });
          g.events.emit('orders', { skipped: o });
          continue;
        }
        m.path = path; m.pathRun = path.length > 4; this.orderTarget = o;
      }
      return false;
    }
    return false;
  }

  // Ringkasan untuk UI: aksi berjalan / tujuan / sisa antrean
  orderStatus() {
    const m = this.m; const g = this.game;
    const name = (o) => { const e = g.state.entities[o.id]; if (!e) return ''; if (e.type === 'field') { const c = CROPS[o.crop || e.crop]; return c ? c.name : 'lahan'; } return BUILDINGS[e.type].name; };
    if (m.action && ORDER_LABEL[m.action.kind]) {
      const p = 1 - m.action.timer / m.action.total;
      return { busy: true, icon: ORDER_ICON[m.action.kind], text: `${{ plant: 'Menanam', harvest: 'Memanen', water: 'Menyiram', repair: 'Memperbaiki' }[m.action.kind] || 'Bekerja'} ${name(m.action)}`, progress: p, left: this.orders.length };
    }
    const o = this.orders[0]; if (!o) return null;
    return { busy: false, icon: '🚶', text: `Menuju ${o.kind === 'goto' ? name(o) : `lahan · ${ORDER_LABEL[o.kind]} ${name(o)}`}`.replace('lahan · Perbaiki', 'mesin · Perbaiki'), progress: null, left: this.orders.length - 1 };
  }

  // ---------- Navigasi ----------
  walkTo(tx, tz) {
    const g = this.game; const m = this.m;
    if (m.action) return { ok: false, msg: 'Manajer sedang sibuk' };
    this.cancelOrders();
    const mode = this.mode();
    const path = g.world.route(m.x, m.z, tx + 0.5, tz + 0.5, mode);
    if (!path) return { ok: false, msg: mode === 'walk' ? 'Manajer tidak bisa ke sana' : 'Kendaraan tidak bisa ke sana (butuh jalan)' };
    m.path = path; m.pathRun = path.length > 6;
    return { ok: true };
  }

  resetTransient() {
    this.orders = []; this.orderTarget = null;
    const m = this.m; m.action = null; m.path = []; m.moving = false; m.running = false;
    if (m.vehicleId) { const v = this.vehicle; if (v) { v.driver = 'manager'; m.x = v.x; m.z = v.z; } else m.vehicleId = null; }
    if (!this.canStand(m.x, m.z)) this.unstuck();
  }

  unstuck() {
    const m = this.m; const mode = this.mode();
    const t = this.game.world.nearestStandable(Math.floor(m.x), Math.floor(m.z), mode, Math.max(WORLD_W, WORLD_H));
    if (t) { m.x = t[0] + 0.5; m.z = t[1] + 0.5; }
    const v = this.vehicle; if (v) { v.x = m.x; v.z = m.z; }
  }

  update(dt) {
    const m = this.m; const s = dt / 1000; this.t += dt;
    const v = this.vehicle;
    if (!this.canStand(m.x, m.z)) this.unstuck();
    if (m.action) {
      m.moving = false;
      m.action.timer -= dt;
      if (m.action.timer <= 0) { const a = m.action; m.action = null; this.complete(a); }
      return;
    }
    const inp = this.input;
    if (this.orders.length) {
      if (inp.x || inp.z) this.cancelOrders('Perintah dibatalkan karena Manajer digerakkan manual.');
      else if (this.runOrders()) return; // aksi dimulai
    }
    let vx = inp.x, vz = inp.z, run = inp.run;
    let mag = Math.min(1, Math.hypot(vx, vz));
    if (vx || vz) m.path = [];
    else if (m.path.length) {
      while (m.path.length && Math.hypot(m.path[0].x + 0.5 - m.x, m.path[0].z + 0.5 - m.z) < 0.08) m.path.shift();
      if (m.path.length) { const n = m.path[0]; vx = n.x + 0.5 - m.x; vz = n.z + 0.5 - m.z; run = m.pathRun; mag = 1; }
    }
    const len = Math.hypot(vx, vz);
    const mode = this.mode();
    if (len < 1e-4) { m.moving = false; m.running = false; if (v) v.moving = false; }
    else {
      let speed;
      const cost = this.game.world.cost(Math.floor(m.x), Math.floor(m.z), mode);
      if (v) { const d = VEHICLES[v.type]; speed = (cost <= 1 ? d.speedRoad : d.speedOff) * (run ? 1.15 : 1); }
      else speed = (run ? MANAGER_RUN : MANAGER_WALK) * (cost <= 1 ? 1.25 : 1);
      speed *= Math.max(0.35, mag); // analog: dorongan kecil = gerak pelan
      let step = speed * s;
      if (m.path.length && !inp.x && !inp.z) step = Math.min(step, len);
      const dx = vx / len * step, dz = vz / len * step;
      const ox = m.x, oz = m.z; const look = v ? 0.45 : 0.2;
      // gerak per sumbu agar bisa "meluncur" di sepanjang dinding
      if (this.canStand(m.x + dx + Math.sign(dx) * look, m.z, mode)) m.x += dx;
      if (this.canStand(m.x, m.z + dz + Math.sign(dz) * look, mode)) m.z += dz;
      const moved = Math.hypot(m.x - ox, m.z - oz);
      m.moving = moved > 1e-4; m.running = m.moving && run && !v;
      const target = Math.atan2(vx, vz);
      if (v) { const dd = target - v.dir; v.dir += Math.atan2(Math.sin(dd), Math.cos(dd)) * Math.min(1, dt / 120); m.dir = v.dir; }
      else m.dir = target;
      this.game.state.stats.managerDistance = (this.game.state.stats.managerDistance || 0) + moved;
      if (!m.moving && m.path.length) m.path = [];
    }
    if (v) {
      v.x = m.x; v.z = m.z; v.moving = m.moving;
      if (VEHICLES[v.type].farmwork) this.tractorWork(v);
    }
  }
}
