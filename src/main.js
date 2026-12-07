import { Vector3 } from 'three';
import { SceneManager } from './render/SceneManager.js';
import { ModelFactory } from './render/ModelFactory.js';
import { WorldView, entityCenter } from './render/WorldView.js';
import { Effects } from './render/Effects.js';
import { InputController } from './input/InputController.js';
import { UIManager, fmtXp } from './ui/UIManager.js';
import * as Screens from './ui/screens.js';
import { AudioManager } from './audio/AudioManager.js';
import { Game } from './game/Game.js';
import { createNewState } from './game/GameState.js';
import { SaveSystem, computeOffline } from './save/SaveSystem.js';
import { GRID, CHUNK, CHUNKS_PER_SIDE } from './core/constants.js';
import { ITEMS } from './data/items.js';
import { RESEARCH } from './data/research.js';
import { formatMoney } from './core/utils.js';
import { TownView } from './render/TownView.js';
import { Minimap } from './ui/Minimap.js';
import { Joystick } from './input/Joystick.js';
import { VEHICLES } from './data/vehicles.js';
import { TutorialUI } from './ui/TutorialUI.js';

const HALF = GRID / 2;
const DEFAULT_SETTINGS = { music: 0.4, sfx: 0.7, shadows: 'high', quality: 'high', autosave: 30, showGrid: false, effects: true, showFps: false, joystick: 'auto', joySens: 1, npc: 'normal', minimap: true };
const NPC_COUNT = { few: 12, normal: 22, many: 30 };
const isTouch = () => (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window || navigator.maxTouchPoints > 0;

class App {
  constructor() {
    this.save = new SaveSystem(window.localStorage);
    this.settings = { ...DEFAULT_SETTINGS, ...this.save.loadSettings() };
    this.audio = new AudioManager();
    this.audio.setVolumes(this.settings.music, this.settings.sfx);
    this.inGame = false; this.modalOpen = false;
    this.autosaveTimer = 0; this.fps = { frames: 0, t: 0, value: 0 };
  }

  boot() {
    const canvas = document.getElementById('game-canvas');
    try {
      this.sm = new SceneManager(canvas, this.settings);
    } catch (err) {
      console.error(err);
      document.getElementById('loading').innerHTML = '<div class="fatal"><h2>WebGL tidak tersedia</h2><p>Browser atau kartu grafis tidak mendukung WebGL. Coba Chrome/Edge/Firefox versi terbaru dan aktifkan akselerasi perangkat keras.</p></div>';
      return;
    }
    this.factory = new ModelFactory();
    this.effects = new Effects(this.sm.scene);
    this.effects.enabled = this.settings.effects;
    this.ui = new UIManager(this);
    this.input = new InputController({ canvas, sceneMgr: this.sm, game: null, view: null, ui: this.ui, audio: this.audio, effects: this.effects });
    this.joystick = new Joystick(document.getElementById('joystick'), { sensitivity: this.settings.joySens });
    this.joystick.onStart = () => { this.sm.cameraCtl.follow = true; this.audio.init(); };
    this.input.joystick = this.joystick;
    this.minimap = new Minimap(this, document.getElementById('minimap'));
    this.tutorialUI = new TutorialUI(this);
    this.sm.cameraCtl.onUser = (k) => { if (this.inGame && !this.modalOpen) this.game?.tutorial.notify('camera', k); };
    // Orientasi: satu penangan untuk resize/rotasi. Tidak memuat ulang, tidak menyentuh state permainan.
    this.sm.onResize = () => this.onViewportChange();
    window.addEventListener('resize', () => this.onViewportChange());
    window.addEventListener('orientationchange', () => { for (const t of [60, 250, 600]) setTimeout(() => { this.sm.resize(); this.onViewportChange(); }, t); }); // iOS melaporkan ukuran final terlambat
    screen.orientation?.addEventListener?.('change', () => setTimeout(() => { this.sm.resize(); this.onViewportChange(); }, 60));
    this.setupMobileShell();
    this.onViewportChange();
    this.showMenu();
    document.getElementById('loading').hidden = true;
    window.addEventListener('beforeunload', () => this.saveGame());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.saveGame(); });
    window.addEventListener('pointerdown', () => this.audio.init(), { once: true });
    this.last = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  hasSave() { return this.save.hasSave(); }

  // ---------- Dunia ----------
  setWorld(game) {
    if (this.view) this.view.dispose();
    if (this.town) this.town.dispose();
    this.game = game;
    this.view = new WorldView(this.sm, game, this.factory);
    this.town = new TownView(this.sm, game, this.factory);
    this.input.townView = this.town;
    this.tutorialUI.bind(game);
    this.view.setGridVisible(this.settings.showGrid);
    this.input.setWorld(game, this.view);
    this.sm.cameraCtl.followFn = () => { const m = game.state.manager; return m && { x: m.x - HALF, z: m.z - HALF }; };
    this.bindGameEvents(game);
  }

  showMenu() {
    // Dunia demo di belakang menu utama (tidak disimpan)
    const s = createNewState();
    s.tutorial.active = false;
    const g = new Game(s, 42, { villagers: NPC_COUNT[this.settings.npc] });
    const fields = g.entitiesOf('field');
    g.plantField(fields[0].id, 'lettuce'); g.plantField(fields[1].id, 'carrot');
    fields[0].growth = fields[0].growTotal; fields[1].growth = fields[1].growTotal * 0.6;
    g.state.level = 5; g.state.money = 99999; g.state.researched.push('cereals', 'horticulture');
    g.build('field', 13, 19, 0, {}); g.plantField(g.entitiesOf('field')[2].id, 'corn'); g.entitiesOf('field')[2].growth = 9e5;
    g.build('field', 16, 19, 0, {}); g.plantField(g.entitiesOf('field')[3].id, 'tomato'); g.entitiesOf('field')[3].growth = 1.4e6;
    g.build('worker_house', 20, 19); g.build('water_tower', 20, 16); g.build('sprinkler', 15, 18);
    g.workers.hire(); g.workers.hire();
    this.inGame = false;
    this.setWorld(g);
    this.input.enabled = false;
    this.ui.showHud(false); this.ui.closePanel();
    document.getElementById('main-menu').hidden = false;
    document.getElementById('btn-continue').disabled = !this.hasSave();
    this.sm.cameraCtl.follow = false; this.sm.cameraCtl.setTarget(-1, 2); this.sm.cameraCtl.goalZoom = 1.4;
  }

  startGame(game) {
    this.setWorld(game);
    this.inGame = true;
    this.input.enabled = true;
    document.getElementById('main-menu').hidden = true;
    this.ui.showHud(true); this.ui.closeModal(); this.ui.closePanel();
    this.sm.cameraCtl.follow = true; this.sm.cameraCtl.goalZoom = 1.3;
    this.input.setMode({ kind: 'select' });
    this.ui.renderHud();
    this.updateJoystickVisibility();
    this.minimap.key = ''; this.minimap.update(0, true);
  }

  // Joystick tampil di perangkat sentuh (atau sesuai pengaturan)
  // ---- Tampilan HP: iOS Safari / Android Chrome / mode Layar Utama (PWA) ----
  setupMobileShell() {
    const ua = navigator.userAgent; const b = document.body;
    const iOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const standalone = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
    this.isIOS = iOS; this.standalone = standalone;
    b.classList.toggle('ios', iOS); b.classList.toggle('standalone', standalone);
    // iOS di browser: petunjuk "Tambahkan ke Layar Utama" (satu-satunya cara layar penuh tanpa bilah Safari)
    if (iOS && !standalone) document.querySelectorAll('.ios-tip').forEach((e) => { e.hidden = false; });
    // Android/desktop: Fullscreen API tersedia → tombol Layar penuh di menu Lainnya (tidak ditampilkan di iOS)
    const fsBtn = document.getElementById('fs-btn');
    if (fsBtn && !iOS && !standalone && document.fullscreenEnabled && matchMedia('(pointer: coarse)').matches) fsBtn.hidden = false;
    document.addEventListener('fullscreenchange', () => { setTimeout(() => { this.sm.resize(true); this.onViewportChange(); }, 60); });
    // Safari mengabaikan user-scalable=no: blokir gestur cubit-zoom halaman (cubit di dunia 3D tetap untuk zoom kamera)
    for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
    // ketuk-ganda: dicegah lewat CSS touch-action (tanpa menahan klik cepat beruntun pada tombol)
    // dvh tidak didukung (iOS < 15.4): pakai tinggi viewport yang benar-benar terlihat
    this.noDvh = !(window.CSS && CSS.supports && CSS.supports('height', '100dvh'));
  }
  toggleFullscreen() {
    if (document.fullscreenElement) return document.exitFullscreen?.();
    const el = document.documentElement;
    (el.requestFullscreen?.({ navigationUI: 'hide' }) || Promise.reject()).then(() => screen.orientation?.unlock?.()).catch(() => this.ui.toast('Layar penuh tidak didukung browser ini', 'info'));
  }
  onViewportChange() {
    const W = innerWidth, H = innerHeight; const o = W >= H ? 'landscape' : 'portrait';
    const b = document.body;
    // iOS kadang menyisakan halaman tergeser/ter-zoom setelah rotasi → kembalikan ke posisi 0 dan skala 1
    if (scrollX || scrollY) scrollTo(0, 0);
    document.documentElement.scrollTop = 0; b.scrollTop = 0;
    const vv = window.visualViewport;
    if (vv && vv.scale > 1.01) { const m = document.querySelector('meta[name=viewport]'); if (m) { const c = m.content; m.content = c + ', minimum-scale=1'; setTimeout(() => { m.content = c; }, 50); } }
    if (this.noDvh) document.documentElement.style.setProperty('--vh', `${Math.round(vv ? vv.height : H)}px`);
    const rotated = !b.classList.contains('orient-' + o);
    if (rotated) { b.classList.remove('orient-portrait', 'orient-landscape'); b.classList.add('orient-' + o); this.orientation = o; }
    this.updateJoystickVisibility();
    if (rotated) this.joystick?.reset(); // sentuhan yang berlangsung dibatalkan saat diputar agar karakter tidak terus berjalan
    if (this.inGame) { this.minimap?.update(0, true); this.tutorialUI?.layout?.(); this.ui?.updateViewInset?.(); }
  }
  updateJoystickVisibility() {
    const mode = this.settings.joystick;
    const show = this.inGame && (mode === 'on' || (mode === 'auto' && isTouch()));
    const el = document.getElementById('joystick');
    el.hidden = !show; document.body.classList.toggle('has-joystick', show);
    if (!show) this.joystick.reset();
  }

  toggleBigMap() {
    const w = document.getElementById('minimap-wrap'); this.minimap.big = !this.minimap.big;
    w.classList.toggle('big', this.minimap.big); this.minimap.key = ''; this.minimap.update(0, true);
  }

  // Efek koin di atas Manajer setelah transaksi
  coinFx(total) {
    const m = this.game.state.manager; const p = { x: m.x - HALF, y: 0.6, z: m.z - HALF };
    this.effects.burst(p, 0xf2b33d, 14, 2.6); this.effects.text(p, `+${formatMoney(total)}`, '#ffe28a');
  }

  newGame() {
    this.audio.init();
    this.save.clear();
    const g = new Game(createNewState(), Date.now(), { villagers: NPC_COUNT[this.settings.npc] });
    this.startGame(g);
    this.saveGame();
    this.ui.openModal(Screens.welcome());
  }

  continueGame() {
    this.audio.init();
    const loaded = this.save.load();
    if (!loaded) { this.ui.toast(this.save.lastError ? 'Data save rusak dan tidak bisa dipulihkan. Mulai permainan baru.' : 'Belum ada data save.', 'bad'); return; }
    let g;
    try { g = new Game(loaded.state, Date.now(), { villagers: NPC_COUNT[this.settings.npc] }); }
    catch (err) { console.error(err); this.ui.toast('Gagal memuat save: ' + err.message, 'bad'); return; }
    const off = computeOffline(loaded.savedAt);
    let rep = null;
    if (off.ms > 5000) rep = g.simulateOffline(off.ms);
    this.startGame(g);
    if (loaded.source === 'backup') this.ui.toast('Save utama rusak — dipulihkan dari backup.', 'warn');
    if (rep) this.ui.openModal(Screens.offline(rep, off.warning));
    else if (off.warning) this.ui.toast(off.warning, 'warn');
    this.saveGame();
  }

  toMainMenu() { this.saveGame(); this.showMenu(); }

  saveGame(manual = false) {
    if (!this.inGame || !this.game) return;
    const ok = this.save.save(this.game.state);
    if (manual) this.ui.toast(ok ? 'Permainan tersimpan' : 'Gagal menyimpan: ' + (this.save.lastError?.message || 'penyimpanan penuh'), ok ? 'info' : 'bad', { key: 'save' });
    else if (!ok) this.ui.toast('Gagal menyimpan otomatis! Periksa ruang penyimpanan browser.', 'bad', { key: 'saveFail' });
  }

  exportSave() {
    this.saveGame();
    const data = this.save.exportString();
    if (!data) return this.ui.toast('Belum ada save untuk diekspor', 'warn');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = `fieldverse-save-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  importSave(text) {
    const r = this.save.importString(text.trim());
    if (!r.ok) return this.ui.toast(r.msg, 'bad');
    this.ui.closeModal(); this.ui.toast('Save diimpor', 'good'); this.continueGame();
  }
  deleteSave() { this.save.clear(); this.ui.toast('Data save dihapus', 'info'); if (this.inGame) this.showMenu(); else document.getElementById('btn-continue').disabled = true; }

  applySetting(key, v) {
    if (key === 'autosave') v = Number(v);
    this.settings[key] = v;
    this.save.saveSettings(this.settings);
    if (key === 'music' || key === 'sfx') this.audio.setVolumes(this.settings.music, this.settings.sfx);
    if (key === 'shadows' || key === 'quality') { this.sm.applySettings(this.settings); this.sm.resize(true); }
    if (key === 'showGrid') this.view?.setGridVisible(v || this.input.mode.kind === 'build');
    if (key === 'effects') this.effects.enabled = v;
    if (key === 'showFps') document.getElementById('fps').hidden = !v;
    if (key === 'joySens') { v = Number(v); this.settings.joySens = v; this.joystick.sensitivity = v; this.save.saveSettings(this.settings); }
    if (key === 'joystick') this.updateJoystickVisibility();
    if (key === 'npc' && this.game) this.game.villagers.setCount(NPC_COUNT[v]);
    if (key === 'minimap') document.getElementById('minimap-wrap').hidden = !v;
  }

  // ---------- Kamera ----------
  focusWorld(tx, tz) { this.sm.cameraCtl.setTarget(tx - HALF, tz - HALF); }
  // Posisi Farm Manager di layar (px) — dipakai pusat notifikasi agar tidak menutupi karakter
  managerScreen() {
    if (!this.game || !this.inGame) return null; const m = this.game.state.manager;
    const v = (this._mv ||= new Vector3()).set(m.x - HALF, 0.8, m.z - HALF).project(this.sm.camera);
    return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
  }
  focusEntity(e) { const c = entityCenter(e.type, e.x, e.z, e.rot); this.sm.cameraCtl.setTarget(c.x, c.z); }
  focusRegion(i) { const cx = i % CHUNKS_PER_SIDE, cz = Math.floor(i / CHUNKS_PER_SIDE); this.focusWorld(cx * CHUNK + CHUNK / 2, cz * CHUNK + CHUNK / 2); this.sm.cameraCtl.goalZoom = 0.8; }

  // ---------- Event game → efek, audio, notifikasi ----------
  bindGameEvents(g) {
    const ev = g.events; const fx = this.effects; const ui = this.ui; const au = this.audio;
    const pos = (id) => { const e = g.get(id); return e ? entityCenter(e.type, e.x, e.z, e.rot) : null; };
    let lastFull = 0;
    ev.on('harvested', ({ id, item, qty, source }) => {
      if (!this.inGame) return;
      const p = pos(id); if (p) { fx.burst(p, 0xf2b33d, 12); fx.text(p, `+${qty} ${ITEMS[item].name}`, '#ffe28a'); }
      if (source === 'player' || source === 'manager') au.play('harvest');
    });
    ev.on('planted', ({ id, source }) => { if (!this.inGame || source !== 'manager') return; const p = pos(id); if (p) fx.burst(p, 0x8fd16a, 8, 1.5); au.play('plant'); });
    ev.on('watered', ({ id, source }) => { if (!this.inGame || source !== 'manager') return; const p = pos(id); if (p) fx.burst(p, 0x6fc3e8, 10, 1.6); });
    let lastLost = 0;
    ev.on('shopSale', ({ id, total, name, units, xp }) => { if (!this.inGame) return; const p = pos(id); if (p) { fx.text(p, `+${formatMoney(total)} · +${fmtXp(xp)} XP`, '#ffe28a'); fx.burst(p, 0xf2b33d, 6, 1.2); } au.play('coin'); if ((g.state.stats.shopBuyers || 0) <= 1) ui.toast(`${name} membeli ${units} barang: +${formatMoney(total)} · +${fmtXp(xp)} XP`, 'good', { title: '🛒 Pembeli pertama!' }); });
    ev.on('shopLost', ({ name, reason }) => { if (!this.inGame) return; ui.toast(reason === 'empty' ? `${name} pergi: rak Toko Tani kosong. Isi rak lagi.` : `${name} pergi karena antre terlalu lama.`, 'warn', { key: 'shopLost|' + reason, merge: (n) => (reason === 'empty' ? `${n} pembeli pergi: rak Toko Tani kosong. Isi rak lagi.` : `${n} pembeli pergi karena antre terlalu lama.`), cooldown: 30000 }); });
    // Manajer tiba di gudang/toko yang didatangi lewat tombol "Datangi": buka menunya otomatis
    ev.on('managerArrived', ({ type, open }) => { if (!this.inGame || !open) return; if (open === 'shop') ui.openPanel('shop'); else if (open === 'storage') ui.openPanel('storage'); else if (open === 'sleep') ui.trySleep(); });
    ev.on('produced', ({ id, out }) => {
      if (!this.inGame) return;
      const p = pos(id); if (p) { p.y = 1; fx.burst(p, 0xffffff, 8, 3); fx.text(p, Object.entries(out).map(([k, n]) => `+${n} ${ITEMS[k].name}`).join(' '), '#bfe9ff'); }
      au.play('produce');
    });
    ev.on('storageFull', () => { if (!this.inGame) return; const now = performance.now(); if (now - lastFull > 6000) { lastFull = now; ui.toast('Gudang penuh! Jual barang atau bangun gudang baru.', 'bad', { key: 'storageFull' }); } });
    ev.on('levelUp', ({ level, bonus }) => { if (!this.inGame) return; au.play('level'); ui.toast(`Bonus ${formatMoney(bonus)}. Cek menu Bangun & Riset untuk hal baru.`, 'good', { title: `Naik ke level ${level}! 🎉`, key: 'levelUp', replace: true }); });
    // goalComplete ditangani TutorialUI (banner + saran langkah berikutnya)
    ev.on('stageUp', ({ name }) => { if (this.inGame) ui.toast(name, 'good', { title: 'Perusahaan naik tahap', key: 'stage' }); });
    ev.on('contractOffer', (o) => { if (this.inGame) ui.toast(`Penawaran kontrak baru dari ${o.client}`, 'info', { key: 'contractOffer', icon: '📜', silent: true, merge: (n, t) => (n > 1 ? `${n} penawaran kontrak baru (menu Kontrak)` : t), cooldown: 20000 }); });
    ev.on('contractDone', () => { if (this.inGame) au.play('coin'); });
    ev.on('researchDone', ({ id }) => { if (this.inGame) au.play('level'); void RESEARCH[id]; });
    // pesan dari sistem (pekerja, tren, kontrak, mesin…): yang berprioritas info = aktivitas rutin → riwayat saja; peringatan tetap popup
    ev.on('toast', ({ text, kind, key, priority, title }) => { if (this.inGame) ui.toast(text, kind, { key, priority, title, silent: (priority || (kind === 'info' ? 'info' : '')) === 'info' }); });
    ev.on('built', ({ id }) => { const p = pos(id); if (p && this.inGame) fx.burst(p, 0xd8c79a, 14, 2.4); });
    ev.on('request', (r) => { if (this.inGame) ui.toast(`${g.villagers.get(r.npc)?.name} butuh ${r.qty} ${ITEMS[r.item].name} (menu Desa)`, 'info', { key: 'request', silent: true, icon: '❗', merge: (n, t) => (n > 1 ? `${n} warga butuh barang (menu Desa)` : t), cooldown: 20000 }); });
    ev.on('requestDone', () => { if (this.inGame) au.play('coin'); });
    ev.on('delivery', ({ units, total }) => { if (this.inGame && units) ui.toast(`🚚 Truk Antar menjual ${units} barang di Pasar Desa: +${formatMoney(total)}`, 'info', { key: 'delivery', silent: true }); });
    ev.on('vehicleEnter', ({ id }) => { if (this.inGame) ui.toast(`Mengendarai ${VEHICLES[g.vehicles.get(id).type].name}. F/Aksi di dekat gudang atau kios, tombol Turun untuk keluar.`, 'info', { key: 'vehicleEnter', cooldown: 60000, silent: false }); });
  }

  // ---------- Loop utama ----------
  loop(now) {
    const raw = now - this.last; const dt = Math.min(100, raw); this.last = now;
    try {
      if (this.game) {
        const paused = this.inGame && this.modalOpen;
        this.game.manager.input = this.inGame && !paused ? this.input.managerInput() : { x: 0, z: 0, run: false };
        if (!paused) this.game.update(dt);
        if (!this.inGame) this.sm.cameraCtl.goalYaw += dt / 1000 * 0.05;
        this.sm.cameraCtl.update(dt);
        this.view.update(dt, this.game.problems.byEntity);
        this.town.update(dt, this.settings.quality);
        this.tutorialUI.update(raw);
        const night = this.sm.setDaylight(this.game.clock().hour);
        this.town.setNight(night);
        this.effects.update(dt);
        if (this.inGame) {
          this.ui.update(dt);
          if (this.settings.minimap) this.minimap.update(dt);
          this.autosaveTimer += dt;
          if (this.autosaveTimer > this.settings.autosave * 1000) { this.autosaveTimer = 0; this.saveGame(); }
        }
        this.sm.render();
      }
    } catch (err) {
      console.error('[Loop]', err);
      if (!this._errShown) { this._errShown = true; this.ui?.toast('Error: ' + err.message + ' (lihat konsol)', 'bad'); }
    }
    this.fps.frames++; this.fps.t += raw;
    if (this.fps.t > 1000) { this.fps.value = Math.round(this.fps.frames * 1000 / this.fps.t); this.fps.frames = 0; this.fps.t = 0; const el = document.getElementById('fps'); if (el && !el.hidden) el.textContent = `${this.fps.value} FPS`; }
    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('error', (e) => console.error('[Global error]', e.error || e.message));
const app = new App();
window.FIELDVERSE = app; // untuk debugging dari konsol
try { app.boot(); } catch (err) { console.error(err); window.__fvFail?.(err.message); }
document.getElementById('fps').hidden = !app.settings.showFps;
