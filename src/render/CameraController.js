import * as THREE from 'three';
import { GRID, WORLD_W } from '../core/constants.js';
import { clamp } from '../core/utils.js';

// Kamera isometrik ortografis: pan, zoom, dan rotasi 90°.
export class CameraController {
  constructor(canvas) {
    this.canvas = canvas;
    this.viewSize = 20;
    this.camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 300);
    this.target = new THREE.Vector3(0, 0, 0);
    this.goalTarget = this.target.clone();
    this.zoom = 1; this.goalZoom = 1.15;
    this.yawIndex = 0; this.yaw = Math.PI / 4; this.goalYaw = this.yaw;
    this.keys = new Set();
    this.follow = true; this.followFn = null; // kamera mengikuti Farm Manager
    // Area layar yang tertutup panel UI (px). Pusat pandang digeser ke area yang masih terlihat
    // agar karakter tidak tertutup panel. Hanya tampilan; logika & input tetap sama.
    this.inset = { l: 0, r: 0, t: 0, b: 0 }; this.goalInset = { l: 0, r: 0, t: 0, b: 0 };
    // batas kamera mencakup pertanian (barat) dan Desa Fieldverse (timur)
    this.minX = -GRID / 2 - 4; this.maxX = WORLD_W - GRID / 2 + 4; this.minZ = -GRID / 2 - 4; this.maxZ = GRID / 2 + 6;
    this.update(0);
  }

  // Framing berdasar sisi layar terpendek: jumlah petak yang terlihat di sisi pendek = S (14 di HP, 20 di layar besar).
  // Akibatnya skala objek di layar (px per petak) SAMA saat HP diputar potret ↔ landscape — karakter, tanaman,
  // bangunan tidak tiba-tiba membesar/mengecil — dan sisi panjang otomatis memperlihatkan area lebih luas.
  static framing(w, h) {
    const short = Math.min(w, h); const S = clamp(short / 28, 14, 20);
    return w < h ? S * h / w : S; // viewSize = tinggi pandang (unit dunia)
  }
  resize(w, h) {
    if (!(w > 0 && h > 0)) return; // kanvas sementara 0×0 saat rotasi iOS: abaikan, tunggu ukuran valid
    this.aspect = w / h;
    this.viewSize = CameraController.framing(w, h);
    const vs = this.viewSize;
    Object.assign(this.camera, { left: -vs * this.aspect / 2, right: vs * this.aspect / 2, top: vs / 2, bottom: -vs / 2 });
    this.camera.updateProjectionMatrix();
  }

  rotate(dir) { this.yawIndex = (this.yawIndex + dir + 4) % 4; this.goalYaw += dir * Math.PI / 2; }
  zoomBy(f) { this.goalZoom = clamp(this.goalZoom * f, 0.45, 3.2); this.onUser?.('zoom'); }
  setTarget(x, z) { this.goalTarget.set(clamp(x, this.minX, this.maxX), 0, clamp(z, this.minZ, this.maxZ)); }

  // Pan berdasarkan delta piksel layar
  panPixels(dx, dy) {
    const h = this.canvas.clientHeight || 1;
    const unitsPerPx = this.viewSize / this.zoom / h;
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    // faktor 1/sin(elevasi) agar pan vertikal terasa natural pada kamera miring
    const t = this.goalTarget.clone().addScaledVector(right, -dx * unitsPerPx).addScaledVector(fwd, dy * unitsPerPx * 1.45);
    this.follow = false; // menggeser manual melepas mode ikuti
    if (Math.abs(dx) + Math.abs(dy) > 2) this.onUser?.('pan');
    this.setTarget(t.x, t.z);
    this.target.copy(this.goalTarget);
  }

  update(dt) {
    const k = 1 - Math.pow(0.0001, dt / 1000 || 0);
    // Pan dengan keyboard
    const sp = 18 / this.zoom * dt / 1000;
    let mx = 0, mz = 0;
    if (this.keys.has('arrowup')) mz -= 1;
    if (this.keys.has('arrowdown')) mz += 1;
    if (this.keys.has('arrowleft')) mx -= 1;
    if (this.keys.has('arrowright')) mx += 1;
    if (mx || mz) { this.follow = false; this.onUser?.('pan'); }
    else if (this.follow && this.followFn) { const p = this.followFn(); if (p) this.setTarget(p.x, p.z); }
    if (mx || mz) {
      const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const t = this.goalTarget.clone().addScaledVector(right, mx * sp).addScaledVector(fwd, -mz * sp);
      this.setTarget(t.x, t.z);
    }
    this.yaw += (this.goalYaw - this.yaw) * (dt ? k : 1);
    this.zoom += (this.goalZoom - this.zoom) * (dt ? k : 1);
    this.target.lerp(this.goalTarget, dt ? k : 1);
    const D = 50;
    this.camera.position.set(this.target.x + Math.sin(this.yaw) * D, D * 0.95, this.target.z + Math.cos(this.yaw) * D);
    this.camera.lookAt(this.target);
    this.camera.zoom = this.zoom;
    for (const k of ['l', 'r', 't', 'b']) this.inset[k] += (this.goalInset[k] - this.inset[k]) * (dt ? Math.min(1, k2(dt)) : 1);
    const h = this.canvas.clientHeight || 1; const upp = this.viewSize / h / this.zoom;
    const ox = -(this.inset.l - this.inset.r) / 2 * upp, oy = (this.inset.t - this.inset.b) / 2 * upp;
    const hw = this.viewSize * this.aspect / 2, hh = this.viewSize / 2;
    this.camera.left = -hw + ox; this.camera.right = hw + ox; this.camera.top = hh + oy; this.camera.bottom = -hh + oy;
    this.camera.updateProjectionMatrix();
  }
  setInset(i) { Object.assign(this.goalInset, { l: 0, r: 0, t: 0, b: 0 }, i); }
}
const k2 = (dt) => 1 - Math.pow(0.002, dt / 1000);
