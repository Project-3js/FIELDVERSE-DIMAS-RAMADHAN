import * as THREE from 'three';
import { GRID } from '../core/constants.js';
import { escapeHtml as esc, formatMoney } from '../core/utils.js';
import { TUTORIAL } from '../data/tutorial.js';
import { GOALS, PHASES } from '../data/goals.js';

const HALF = GRID / 2;
const $ = (s) => document.querySelector(s);
const IDLE_HINT_MS = 40000;

// Selector cadangan bila target highlight sedang tidak terlihat (mis. tombol di dalam panel yang belum dibuka)
function fallbackSelector(sel) {
  if (sel.includes('buildType')) return '[data-act="tool"][data-a="build"]';
  if (sel.includes('plantCrop')) return '[data-act="tool"][data-a="plant"]';
  if (sel.includes('data-act="tab"][data-a="sell"]')) return '[data-act="panel"][data-a="market"]';
  if (sel.includes('#build-bar')) return null;
  return null;
}
const isTouch = () => document.body.classList.contains('has-joystick') || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
// Tampilkan hanya cara kontrol yang relevan dengan perangkat (HP vs keyboard/mouse)
export function deviceHow(how) {
  const parts = how.split(' · ');
  const touch = isTouch();
  const keep = parts.filter((p) => (touch ? !/^(Keyboard|Mouse)\b/i.test(p) : !/^HP\b/i.test(p)));
  return (keep.length ? keep : parts).join(' · ').replace(/^HP:\s*/i, '');
}
const visible = (el) => { if (!el || el.offsetParent === null) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };

// Tampilan tutorial: Mission Guide Panel, highlight tombol & objek dunia, popup instruksi,
// banner misi, petunjuk saat pemain diam, dan rekomendasi setelah tutorial selesai.
export class TutorialUI {
  constructor(app) {
    this.app = app;
    this.ring = $('#tut-ring');
    this.marks = [...document.querySelectorAll('.tut-mark')];
    this.queue = []; this.popTimer = 0; this.stepKey = ''; this.stepStart = performance.now(); this.hinted = false;
    this.justDone = new Map(); this.expanded = false; this.v = new THREE.Vector3();
  }
  get game() { return this.app.game; }
  get T() { return this.app.game?.tutorial; }

  // ---------- Event dari logika tutorial ----------
  bind(game) {
    const ev = game.events;
    ev.on('tutorialPop', ({ text, kind }) => { if (this.app.inGame) this.showPop(text, kind); });
    ev.on('tutorialStep', ({ step }) => { if (!this.app.inGame) return; this.justDone.set(step.id, performance.now()); this.app.audio.play('tick'); });
    // Satu banner per pergantian langkah: "Langkah 4 · Rawat Tanaman" + hadiah langkah sebelumnya
    ev.on('tutorialMissionDone', ({ mission }) => {
      if (!this.app.inGame) return;
      this.lastDone = mission; this.app.audio.play('level');
      const m = game.state.manager; this.app.effects.burst({ x: m.x - HALF, y: 0.8, z: m.z - HALF }, 0xf2b33d, 20, 3);
    });
    ev.on('tutorialMission', ({ index, mission }) => {
      if (!this.app.inGame) return;
      const prev = this.lastDone; this.lastDone = null;
      setTimeout(() => this.showBanner(`Langkah ${index + 1} · ${mission.title}`, prev?.reward ? `✓ Langkah sebelumnya selesai · +${formatMoney(prev.reward)}` : '', 'new'), 900);
    });
    ev.on('goalComplete', (goal) => {
      if (!this.app.inGame) return;
      this.showBanner('Misi selesai! ✓', `${goal.title} · +${formatMoney(goal.reward)}`, 'done');
      this.app.audio.play('coin');
      // Next action: misi baru + langkah pertama & lokasinya
      setTimeout(() => {
        const ng = game.progression.currentGoal(); if (!ng || !this.app.inGame) return;
        const st = game.progression.nextStep(ng);
        this.showBanner('Misi baru', ng.title, 'new');
        this.showPop(`🎯 ${ng.title}${st ? ` — ➜ ${st.text}${st.where ? `: ${st.where}` : ''}` : ''}`, 'info');
      }, 2700);
    });
    ev.on('tutorialEnd', ({ skipped }) => {
      if (!this.app.inGame) return;
      this.hideHighlights();
      if (!skipped) { this.showBanner('Tutorial selesai! 🎉', 'Kartu misi di kiri atas akan memandu langkah berikutnya.', 'done'); this.app.audio.play('level'); }
    });
  }

  // ---------- Popup instruksi ----------
  // Pesan terbaru langsung tampil (tidak menumpuk); petunjuk tidak menimpa pesan sukses yang baru muncul
  // Popup panduan & banner langkah/misi memakai pusat notifikasi yang sama (bukan sistem terpisah).
  // Kunci tetap → popup baru menggantikan yang lama, tidak menumpuk.
  showPop(text, kind = 'info') {
    this.app.ui.toast(text, kind === 'hint' ? 'hint' : kind === 'good' ? 'good' : 'info', { priority: 'important', key: 'tut', replace: true, duration: kind === 'hint' ? 4500 : 2500 }); // satu slot tutorial: yang baru menggantikan, tidak menumpuk
  }
  closePop() {}
  showBanner(title, sub, kind) {
    this.app.ui.toast(sub || '', kind === 'done' ? 'good' : 'new', { priority: 'important', title, key: 'tut', replace: true, duration: 3000 });
  }

  // ---------- Mission Guide Panel (ringkas; langkah lengkap lewat "Cara?") ----------
  panelHtml() {
    const g = this.game; const T = this.T; const tut = g.state.tutorial; const pad = (n) => String(n).padStart(2, '0');
    const open = this.expanded;
    if (T.active) {
      // Satu langkah dalam satu waktu: judul, satu instruksi, progres, tombol Bantuan & Petunjuk
      const p = T.progress(); if (!p) return '';
      const { mission, step, index } = p; const n = index + 1, N = TUTORIAL.length;
      if (tut.hidden) return `<button class="g-pill" data-act="tutToggle" aria-label="Tampilkan panduan"><b>${n}/${N}</b><span>${esc(step?.text || mission.title)}</span><i>▸</i></button>`;
      const pr = step?.progress ? step.progress(g, tut) : null; const pt = step?.progressText ? step.progressText(g) : '';
      const info = step?.info ? `<ul class="g-info">${step.info.map((l) => `<li>${esc(l)}</li>`).join('')}</ul><button class="btn sm primary" data-act="tutAck" data-a="${esc(step.ack || 'ackGrowth')}">Mengerti ✓</button>` : '';
      const dots = TUTORIAL.map((_, i) => `<i class="${i < index ? 'd' : i === index ? 'c' : ''}"></i>`).join('');
      return `<div class="g-head"><span class="g-label">LANGKAH ${n} DARI ${N}</span><button class="g-icon" data-act="tutToggle" title="Sembunyikan" aria-label="Sembunyikan panduan">▾</button></div>
        <div class="g-title">${esc(mission.title)}</div>
        ${step ? `<div class="g-now"><b>${esc(step.text)}</b>${pr ? `<span class="g-count-n">${pr[0]}/${pr[1]}</span>` : ''}${pt ? `<small class="g-pt">${esc(pt)}</small>` : ''}</div>` : ''}
        ${info}
        ${open && step ? `<div class="g-more"><p class="g-how">${esc(mission.goal)}</p><p class="g-how">🎮 ${esc(deviceHow(step.how))}</p><button class="btn sm ghost" data-act="tutSkip">Lewati tutorial</button></div>` : ''}
        <div class="g-actions"><span class="g-dots" aria-label="Langkah ${n} dari ${N}">${dots}</span><span class="g-btns"><button class="btn sm" data-act="tutList">${open ? 'Tutup' : 'Bantuan'}</button><button class="btn sm" data-act="tutHint" title="Tunjukkan lokasinya" aria-label="Petunjuk">💡</button></span></div>`;
    }
    // ----- Misi lanjutan berpanduan -----
    const goal = g.progression.currentGoal();
    if (!goal) { const rec = T.recommend(); return `<div class="g-head"><span class="g-label">SEMUA MISI SELESAI 🏆</span></div><div class="g-rec"><span class="g-rec-ico">${rec.icon}</span><span>${esc(rec.text)}</span></div>`; }
    const gp = g.progression.goalProgress(); const steps = g.progression.guide(goal); const next = steps.find((x) => !x.done && !x.tip);
    const idx = g.state.goalIndex; const nextGoal = GOALS[idx + 1];
    if (tut.hidden) return `<button class="g-pill" data-act="tutToggle"><b>🎯 ${idx + 1}/${GOALS.length}</b><span>${esc(goal.title)}</span><i>▸</i></button>`;
    const stepList = steps.map((st, i) => `<li class="${st.done ? 'done' : ''} ${st === next ? 'cur' : ''} ${st.tip ? 'tip' : ''}"><i>${st.done ? '✓' : st.tip ? '•' : i + 1}</i><span><b>${esc(st.text)}</b>${!st.done && st.where ? `<small>📍 ${esc(st.where)}</small>` : ''}</span></li>`).join('');
    const rec = open ? T.recommend() : null;
    return `<div class="g-head"><span class="g-label">${esc(PHASES[goal.phase].split(' · ')[0].toUpperCase())} · MISI ${idx + 1}/${GOALS.length}</span><button class="g-icon" data-act="tutToggle" title="Sembunyikan" aria-label="Sembunyikan panduan">▾</button></div>
      <div class="g-title">${esc(goal.title)}</div>
      ${next ? `<div class="g-now"><b>➜ ${esc(next.text)}</b></div>` : ''}
      <div class="g-prog"><div class="bar"><div class="bar-fill" style="width:${gp.value / gp.target * 100}%"></div></div><span>${gp.value.toLocaleString('id-ID')}/${gp.target.toLocaleString('id-ID')}</span></div>
      ${open ? `<div class="g-more"><p class="g-goal">${esc(goal.why)}</p><ol class="g-steps">${stepList}</ol>
        <div class="g-meta"><span>🎁 ${formatMoney(goal.reward)} · ${goal.xp} XP</span>${nextGoal ? `<span>Berikutnya: ${esc(nextGoal.title)}</span>` : ''}</div>
        ${rec ? `<div class="g-rec small"><span class="g-rec-ico">${rec.icon}</span><span><b>Saran:</b> ${esc(rec.text)}</span><button class="btn sm" data-act="${rec.act}" data-a="${esc(rec.a || '')}">${esc(rec.label)}</button></div>` : ''}</div>` : ''}
      <div class="g-actions"><button class="btn sm" data-act="tutList">${open ? 'Tutup' : 'Cara?'}</button><button class="btn sm" data-act="tutHint" title="Petunjuk">💡</button><span class="g-reward">🎁 ${formatMoney(goal.reward)}</span></div>`;
  }

  renderPanel() {
    const el = $('#goal-card'); if (!this.game) return;
    const html = this.panelHtml();
    el.classList.toggle('collapsed', !!this.game.state.tutorial.hidden);
    el.classList.toggle('tut', this.T.active);
    if (el._html !== html) { el.innerHTML = html; el._html = html; }
  }

  // ---------- Aksi tombol ----------
  handle(act, a) {
    const T = this.T; if (!T) return false;
    switch (act) {
      case 'tutToggle': T.setHidden(!this.game.state.tutorial.hidden); this.renderPanel(); return true;
      case 'tutList': this.expanded = !this.expanded; this.renderPanel(); return true;
      case 'tutHint': this.hint(true); return true;
      case 'tutAck': T.notify('ack', a); this.renderPanel(); return true;
      case 'tutPopClose': this.closePop(); return true;
      case 'tutSkip': this.app.ui.confirm('Lewati tutorial? Kamu bisa mengulanginya kapan saja dari Pengaturan → Ulangi tutorial.', () => { T.skip(); this.hideHighlights(); this.renderPanel(); }); return true;
      case 'tutStart': this.app.ui.closeModal(); if (!T.active) T.start(); this.stepKey = ''; this.renderPanel(); return true;
      case 'tutReplay': this.app.ui.closeModal(); T.replay(); this.game.state.tutorial.hidden = false; this.stepKey = ''; this.renderPanel(); this.app.ui.toast('Tutorial dimulai ulang dari Misi 01', 'info'); return true;
      case 'tutWelcomeSkip': this.app.ui.closeModal(); T.skip(); this.renderPanel(); this.app.ui.toast('Tutorial dilewati. Ulangi kapan saja dari Pengaturan.', 'info'); return true;
    }
    return false;
  }

  // Langkah yang sedang dipandu (tutorial atau misi lanjutan)
  activeStep() {
    const T = this.T; if (!T) return null;
    if (T.active) { const p = T.current(); return p?.step ? { step: p.step, key: `t${p.index}:${p.step.id}`, text: p.step.text, how: deviceHow(p.step.how), tutorial: true } : null; }
    const goal = this.game.progression.currentGoal(); if (!goal) return null;
    const st = this.mStep; if (!st) return null;
    return { step: st, key: `g${this.game.state.goalIndex}:${st.text}`, text: st.text, how: st.where || '', tutorial: false };
  }

  // Petunjuk: tampilkan cara melakukan langkah & arahkan kamera ke objek tujuan
  hint(fromButton) {
    const a = this.activeStep(); if (!a) return;
    this.showPop(`💡 ${a.text}${a.how ? `: ${a.how}` : ''}`, 'hint');
    this.hinted = true; this.urgentUntil = performance.now() + 8000;
    if (fromButton && a.step.world && a.step.world !== 'manager') {
      const t = this.T.worldTargets(a.step.world)[0];
      if (t) { this.app.sm.cameraCtl.follow = false; this.app.focusWorld(t.x, t.z); }
    }
  }

  layout() {
    const gc = $('#goal-card'); const insp = $('#inspector');
    const gr0 = gc.getBoundingClientRect();
    let limit = window.innerHeight - 12;
    for (const el of [insp, $('#joystick'), $('#hint'), $('#build-bar'), $('#order-pill'), $('#ctx-harvest')]) {
      if (!el || el.hidden || el.offsetParent === null) continue;
      const ir = el.getBoundingClientRect(); if (ir.left < gr0.right && ir.right > gr0.left && ir.top > gr0.top) limit = Math.min(limit, ir.top - 10);
    }
    const maxH = Math.max(110, limit - gr0.top);
    if (gc._maxH !== maxH) { gc.style.maxHeight = `${maxH}px`; gc._maxH = maxH; }
  }

  hideHighlights() { this.ring.hidden = true; for (const m of this.marks) m.hidden = true; }

  // ---------- Highlight per frame ----------
  update(dt) {
    this.layout();
    const T = this.T;
    if (!T || !this.app.inGame || this.app.modalOpen) { this.hideHighlights(); return; }
    T.flush();
    if (!T.active) { this.gCd = (this.gCd || 0) - dt; if (this.gCd <= 0) { this.gCd = 400; const goal = this.game.progression.currentGoal(); this.mStep = goal ? this.game.progression.nextStep(goal) : null; } }
    const a = this.activeStep();
    if (!a) { this.hideHighlights(); return; }
    if (a.key !== this.stepKey) { this.stepKey = a.key; this.stepStart = performance.now(); this.hinted = false; this.scrolled = false; }
    const idleMs = a.tutorial ? IDLE_HINT_MS : IDLE_HINT_MS * 2.5; // misi lanjutan: petunjuk lebih jarang
    if (!this.hinted && !this.game.state.tutorial.hidden && performance.now() - this.stepStart > idleMs) this.hint(false);
    const urgent = (this.urgentUntil || 0) > performance.now();
    // Highlight tombol UI: pilih selector pertama yang terlihat
    let el = null;
    const sels = a.step.ui ? (Array.isArray(a.step.ui) ? a.step.ui : [a.step.ui]) : [];
    // Elemen yang ada di lembar "Lainnya" yang tertutup → sorot tombol Lainnya
    const pick = (sel) => { if (!sel) return null; const all = [...document.querySelectorAll(sel)];
      const v = all.find(visible); if (v) return v;
      if (all.some((x) => x.closest('#more-sheet'))) { const mb = document.getElementById('more-btn'); return visible(mb) ? mb : null; }
      return null; };
    for (const sel of sels) {
      const e = pick(sel) || pick(fallbackSelector(sel));
      if (e) { el = e; break; }
    }
    if (el) {
      if (!this.scrolled && el.closest('#toolbar')) { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); this.scrolled = true; }
      const r = el.getBoundingClientRect(); const pad = a.tutorial ? 5 : 3;
      Object.assign(this.ring.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
      this.ring.hidden = false; this.ring.classList.toggle('urgent', urgent); this.ring.classList.toggle('soft', !a.tutorial && !urgent);
    } else this.ring.hidden = true;
    // Penanda objek dunia: tutorial selalu; misi lanjutan hanya saat "Cara?" dibuka atau setelah Petunjuk
    const showWorld = a.tutorial || this.expanded || urgent;
    const targets = showWorld && a.step.world ? T.worldTargets(a.step.world) : [];
    const cam = this.app.sm.camera; const W = window.innerWidth, H = window.innerHeight;
    this.marks.forEach((m, i) => {
      const t = targets[i]; if (!t) { m.hidden = true; return; }
      this.v.set(t.x - HALF, 0.9, t.z - HALF).project(cam);
      let x = (this.v.x + 1) / 2 * W, y = (1 - this.v.y) / 2 * H;
      const margin = 40; const off = x < margin || x > W - margin || y < 70 || y > H - margin;
      m.hidden = false; m.classList.toggle('edge', off); m.classList.toggle('urgent', urgent);
      if (off) {
        const cx = W / 2, cy = H / 2; const ang = Math.atan2(y - cy, x - cx);
        const k = Math.min((W / 2 - margin) / Math.abs(Math.cos(ang) || 1e-6), (H / 2 - margin - 20) / Math.abs(Math.sin(ang) || 1e-6));
        x = cx + Math.cos(ang) * k; y = cy + Math.sin(ang) * k;
        m.style.setProperty('--rot', `${ang * 180 / Math.PI + 90}deg`);
      }
      m.style.transform = `translate(${x}px, ${y}px)`;
      const lab = m.querySelector('span'); if (lab.textContent !== t.label) lab.textContent = t.label;
    });
  }
}
