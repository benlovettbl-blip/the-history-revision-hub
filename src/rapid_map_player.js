/**
 * HistoryStep — Zero-Cookie 2-Pass Rapid Map Interactive Player
 *
 * Mirrors our locked 2-Pass YouTube Short architecture ("Facts -> Box-by-Box Judgement"):
 *   - Pure British Studio Voices (zero background music, subtle clicks) streamed from Cloudflare R2
 *   - Pass 1: Hook + 3 Boxes with staggered bread-and-butter AO1 Fact Chips
 *   - Pass 2: Overall Verdict + Box-by-Box Judgement Footer Bars (emerald glow on decisive factor)
 *   - Full-unit "Auto-Next" cram mode + 0.9x–1.25x speed + Hide & Blurt (masks facts, judgements & captions)
 *   - Zero external CDNs, zero Google Fonts, zero YouTube iframes, zero cookies
 */

import { resolveAudioUrl } from './engine/assets.js';

export const RAPID_MAP_UNITS = new Set(['weimar_nazi_germany', 'cme_new']);

function getLensFooterLabels(lens) {
  switch (String(lens || '').toLowerCase()) {
    case 'narrative':
      return { normalTag: 'LINK →', winTag: '★ TURNING POINT →', winPill: '★ Turning Point' };
    case 'consequence':
      return { normalTag: 'IMPACT →', winTag: '★ KEY IMPACT →', winPill: '★ Key Impact' };
    case 'importance':
      return { normalTag: 'SHIFT →', winTag: '★ BIGGEST SHIFT →', winPill: '★ Biggest Shift' };
    default:
      return { normalTag: 'ROLE →', winTag: '★ DECISIVE →', winPill: '★ Decisive' };
  }
}

const manifestCache = new Map();
let activeState = {
  unitId: '',
  unitData: null,
  lessonIdx: 0,
  autoNext: true,
  blurtOn: false,
  speed: 1.0,
  lastSpoken: '',
};

let modalEl = null;
let audioEl = null;

export function hasRapidMapUnit(unitId) {
  return Boolean(unitId && RAPID_MAP_UNITS.has(String(unitId).trim()));
}

function escHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtSec(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function injectStylesOnce() {
  if (typeof document === 'undefined' || document.getElementById('hh-rapid-map-styles')) return;
  const style = document.createElement('style');
  style.id = 'hh-rapid-map-styles';
  style.textContent = `
    #hh-rapid-map-modal {
      display: none;
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      z-index: 1000000;
      background: radial-gradient(circle at 50% -10%, #172554 0%, #070b14 60%);
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      flex-direction: column;
      overflow: hidden;
    }
    #hh-rapid-map-modal.open { display: flex; }
    .hrm-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: calc(8px + env(safe-area-inset-top, 0px)) 14px 8px;
      background: rgba(7, 13, 25, 0.96);
      border-bottom: 1px solid #1e293b;
      flex-shrink: 0;
    }
    .hrm-head-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex: 1 1 220px;
    }
    .hrm-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #0b1220;
      background: #fcc934;
      border-radius: 6px;
      padding: 4px 8px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hrm-select {
      flex: 1 1 auto;
      min-width: 140px;
      max-width: 380px;
      height: 36px;
      font-size: 16px;
      font-weight: 700;
      color: #f8fafc;
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 0 10px;
      cursor: pointer;
    }
    .hrm-head-right {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .hrm-hbtn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 34px;
      padding: 0 10px;
      border-radius: 8px;
      border: 1px solid #334155;
      background: #162238;
      color: #f8fafc;
      font-size: 0.76rem;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
    }
    .hrm-hbtn.autonext-on {
      background: rgba(16, 185, 129, 0.18);
      border-color: #34d399;
      color: #a7f3d0;
    }
    .hrm-hbtn.quickstory {
      background: rgba(245, 158, 11, 0.16);
      border-color: rgba(245, 158, 11, 0.55);
      color: #fde68a;
    }
    .hrm-hbtn.close {
      background: #7f1d1d;
      border-color: #ef4444;
      color: #ffffff;
      padding: 0 11px;
    }
    .hrm-scroll {
      flex: 1 1 auto;
      overflow-y: auto;
      padding: 10px 14px 12px;
      display: flex;
      justify-content: center;
      align-items: flex-start;
    }
    .hrm-stage {
      width: 100%;
      max-width: 780px;
      background: linear-gradient(180deg, rgba(17, 28, 51, 0.96), rgba(11, 18, 32, 0.98));
      border: 1px solid #24324d;
      border-radius: 18px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    }
    .hrm-dock {
      flex-shrink: 0;
      background: rgba(7, 13, 25, 0.98);
      border-top: 1px solid #1e293b;
      padding: 8px 14px calc(10px + env(safe-area-inset-bottom, 0px));
      display: flex;
      justify-content: center;
    }
    .hrm-dock-inner {
      width: 100%;
      max-width: 780px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .hrm-root {
      border: 2.5px solid #fcc934;
      border-radius: 12px;
      padding: 9px 14px;
      background: linear-gradient(135deg, #162447, #0f172a);
      text-align: center;
      cursor: pointer;
    }
    .hrm-root-eyebrow {
      font-size: 0.65rem;
      font-weight: 800;
      letter-spacing: 0.09em;
      color: #fcc934;
      text-transform: uppercase;
      margin-bottom: 2px;
    }
    .hrm-root-title {
      font-size: clamp(1.04rem, 3.2vw, 1.32rem);
      font-weight: 900;
      line-height: 1.18;
      color: #ffffff;
    }
    .hrm-spine {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-left: 32px;
    }
    .hrm-spine::before {
      content: "";
      position: absolute;
      left: 12px;
      top: 4px;
      bottom: 4px;
      width: 3px;
      background: #24324d;
      border-radius: 2px;
    }
    .hrm-node {
      position: relative;
      border-radius: 13px;
      border: 2px solid #24324d;
      background: #0d1628;
      padding: 8px 12px;
      cursor: pointer;
      transition: opacity 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
      opacity: 0.36;
    }
    .hrm-node::before {
      content: attr(data-num);
      position: absolute;
      left: -32px;
      top: 50%;
      transform: translateY(-50%);
      width: 24px;
      height: 24px;
      border-radius: 999px;
      background: #1e293b;
      color: #94a3b8;
      border: 2px solid #0b1220;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: 0.76rem;
    }
    .hrm-node.revealed { opacity: 0.9; border-color: var(--nc); }
    .hrm-node.revealed::before { background: var(--nc); color: #0b1220; }
    .hrm-node.p1-active {
      opacity: 1;
      background: #14223d;
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--nc) 28%, transparent);
    }
    .hrm-node.p2-active {
      opacity: 1;
      background: #14223d;
      border-color: #fbbf24;
      box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.28);
    }
    .hrm-node.p2-active::before { background: #fbbf24; color: #0b1220; }
    .hrm-node.dim { opacity: 0.62; }
    .hrm-node.winner {
      opacity: 1;
      background: #063b2d;
      border-color: #34d399;
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.30);
    }
    .hrm-node.winner::before { background: #34d399; color: #052e16; }
    .hrm-node-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .hrm-node-tag {
      font-size: 0.66rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--nc);
      text-transform: uppercase;
    }
    .hrm-node.winner .hrm-node-tag { color: #34d399; }
    .hrm-win-pill {
      display: none;
      background: #10b981;
      color: #052e16;
      font-size: 0.6rem;
      font-weight: 900;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 2px 8px;
      border-radius: 999px;
    }
    .hrm-node.winner .hrm-win-pill { display: inline-block; }
    .hrm-node-head {
      font-size: clamp(0.96rem, 2.8vw, 1.12rem);
      font-weight: 800;
      margin-top: 2px;
      color: #f8fafc;
    }
    .hrm-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 6px;
    }
    .hrm-chip {
      font-size: 0.72rem;
      font-weight: 700;
      color: #f1f5f9;
      background: rgba(7, 11, 20, 0.86);
      border: 1.4px solid color-mix(in srgb, var(--nc) 65%, transparent);
      border-radius: 999px;
      padding: 2px 9px;
      transition: opacity 0.18s ease, border-color 0.18s ease;
    }
    .hrm-chip.hidden { opacity: 0.16; }
    .hrm-chip.pop { border-color: #ffffff; background: #17284a; }
    .hrm-node.winner .hrm-chip { border-color: rgba(52, 211, 153, 0.85); }
    .hrm-jbar {
      margin-top: 5px;
      border-radius: 8px;
      padding: 5px 9px;
      font-size: 0.76rem;
      border: 1.2px dashed #1e293b;
      background: rgba(8, 14, 26, 0.65);
      color: #64748b;
      display: flex;
      align-items: baseline;
      gap: 6px;
      line-height: 1.32;
    }
    .hrm-jbar.stamped {
      border-style: solid;
      border-color: #f59e0b;
      background: #1b263b;
      color: #f8fafc;
      font-weight: 700;
    }
    .hrm-node.winner .hrm-jbar.stamped {
      border-color: #34d399;
      background: #052e16;
      color: #ffffff;
    }
    .hrm-jrole {
      font-size: 0.64rem;
      font-weight: 900;
      letter-spacing: 0.05em;
      color: #fbbf24;
      text-transform: uppercase;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .hrm-node.winner .hrm-jrole { color: #34d399; }
    .hrm-verdict {
      border-radius: 13px;
      border: 2.5px solid #26493e;
      background: #062b22;
      padding: 9px 13px;
      cursor: pointer;
      opacity: 0.36;
      transition: opacity 0.22s ease, border-color 0.2s ease;
    }
    .hrm-verdict.active {
      opacity: 1;
      border-color: #34d399;
      background: #064e3b;
    }
    .hrm-vbadge {
      display: inline-block;
      background: #10b981;
      color: #052e16;
      font-size: 0.64rem;
      font-weight: 900;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      padding: 2.5px 10px;
      border-radius: 999px;
      margin-bottom: 4px;
    }
    .hrm-vhead {
      font-size: clamp(1rem, 3vw, 1.18rem);
      font-weight: 900;
      color: #ffffff;
    }
    .hrm-vsub {
      font-size: 0.8rem;
      color: #a7f3d0;
      margin-top: 2px;
      font-weight: 600;
    }
    .hrm-blurt .hrm-mask { filter: blur(8px); user-select: none; }
    .hrm-blurt.peek .hrm-mask { filter: none; }
    .hrm-blurt-hint { display: none; font-size: 0.68rem; color: #fcc934; font-weight: 700; margin-top: 4px; }
    .hrm-blurt:not(.peek) .hrm-blurt-hint { display: block; }
    .hrm-caption {
      min-height: 40px;
      background: #0b1220;
      border: 1px solid #24324d;
      border-radius: 10px;
      padding: 6px 11px;
      font-size: 0.84rem;
      line-height: 1.32;
      color: #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
    }
    .hrm-caption.blurt-hidden { color: #fcc934; font-weight: 700; font-size: 0.82rem; }
    .hrm-track {
      width: 100%;
      height: 7px;
      border-radius: 999px;
      background: #1e293b;
      overflow: hidden;
      cursor: pointer;
    }
    .hrm-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #38bdf8, #fcc934, #10b981);
    }
    .hrm-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .hrm-grp {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .hrm-btn {
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 800;
      border-radius: 10px;
      border: 1px solid #2c3e5e;
      background: #162238;
      color: #f8fafc;
      padding: 8px 11px;
      cursor: pointer;
      white-space: nowrap;
    }
    .hrm-btn.play { background: #fcc934; color: #0b1220; border-color: #fcc934; }
    .hrm-btn.blurt-on { background: #064e3b; border-color: #34d399; color: #ecfdf5; }
    .hrm-btn.spd { padding: 6px 8px; font-size: 0.74rem; }
    .hrm-btn.spd.sel { background: #2563eb; border-color: #60a5fa; }
    .hrm-time {
      font-size: 0.75rem;
      color: #94a3b8;
      font-variant-numeric: tabular-nums;
      margin-left: 2px;
    }
    .hrm-foot {
      text-align: center;
      font-size: 0.71rem;
      color: #94a3b8;
      line-height: 1.4;
    }
    @media (max-width: 600px) {
      .hrm-scroll { padding: 8px 10px 10px; }
      .hrm-stage { padding: 10px; }
      .hrm-dock { padding: 7px 10px calc(9px + env(safe-area-inset-bottom, 0px)); }
      .hrm-spine { padding-left: 28px; }
      .hrm-node::before { left: -28px; width: 22px; height: 22px; font-size: 0.7rem; }
      .hrm-jbar { font-size: 0.73rem; padding: 5px 8px; }
      .hrm-head-left { flex-basis: 100%; }
      .hrm-head-right { width: 100%; justify-content: flex-end; }
      .hrm-select { max-width: none; }
      .hrm-btn { padding: 7px 9px; font-size: 0.76rem; }
      .hrm-foot { display: none; }
    }
  `;
  document.head.appendChild(style);
}

async function loadUnitManifest(unitId) {
  if (manifestCache.has(unitId)) return manifestCache.get(unitId);
  const res = await fetch(`/data/rapid_recap/${encodeURIComponent(unitId)}.json`);
  if (!res.ok) throw new Error(`Could not load Rapid Map manifest for ${unitId} (${res.status})`);
  const json = await res.json();
  manifestCache.set(unitId, json);
  return json;
}

function ensureModal() {
  injectStylesOnce();
  if (modalEl) return modalEl;

  modalEl = document.createElement('div');
  modalEl.id = 'hh-rapid-map-modal';
  modalEl.setAttribute('role', 'dialog');
  modalEl.setAttribute('aria-modal', 'true');
  modalEl.setAttribute('aria-label', 'HistoryStep 35-Second Recap Player');
  modalEl.innerHTML = `
    <header class="hrm-header">
      <div class="hrm-head-left">
        <span class="hrm-badge"><i class="fa-solid fa-bolt"></i> 35s Recap</span>
        <select class="hrm-select" id="hrm-lesson-select" aria-label="Choose lesson 35s recap"></select>
      </div>
      <div class="hrm-head-right">
        <button type="button" class="hrm-hbtn autonext-on" id="hrm-btn-autonext" title="Auto-play next lesson in unit">
          <i class="fa-solid fa-forward-step"></i> <span class="hrm-desktop-lbl">Auto-Next: ON</span>
        </button>
        <button type="button" class="hrm-hbtn quickstory" id="hrm-btn-quickstory" title="Switch to 2-Min Story with museum plates">
          <i class="fa-solid fa-film"></i> <span class="hrm-desktop-lbl">2-Min Story</span>
        </button>
        <button type="button" class="hrm-hbtn close" id="hrm-btn-close" aria-label="Close 35s Recap">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    </header>
    <div class="hrm-scroll">
      <div class="hrm-stage">
        <div class="hrm-root" id="hrm-root" title="Tap to restart lesson">
          <div class="hrm-root-eyebrow" id="hrm-eyebrow"></div>
          <div class="hrm-root-title" id="hrm-question"></div>
        </div>
        <div class="hrm-spine" id="hrm-nodes"></div>
        <div class="hrm-verdict" id="hrm-verdict">
          <div class="hrm-vbadge" id="hrm-vbadge"></div>
          <div class="hrm-vhead hrm-mask" id="hrm-vhead"></div>
          <div class="hrm-vsub hrm-mask" id="hrm-vsub"></div>
          <div class="hrm-blurt-hint">Tap to reveal overall verdict</div>
        </div>
      </div>
    </div>
    <footer class="hrm-dock">
      <div class="hrm-dock-inner">
        <div class="hrm-caption" id="hrm-caption"></div>
        <div class="hrm-track" id="hrm-track"><div class="hrm-fill" id="hrm-fill"></div></div>
        <div class="hrm-controls">
          <div class="hrm-grp">
            <button type="button" class="hrm-btn" id="hrm-prev" title="Previous lesson"><i class="fa-solid fa-chevron-left"></i></button>
            <button type="button" class="hrm-btn play" id="hrm-play"><i class="fa-solid fa-play"></i> Play</button>
            <button type="button" class="hrm-btn" id="hrm-next" title="Next lesson"><i class="fa-solid fa-chevron-right"></i></button>
            <button type="button" class="hrm-btn" id="hrm-replay" title="Replay from start"><i class="fa-solid fa-rotate-left"></i></button>
            <button type="button" class="hrm-btn" id="hrm-blurt"><i class="fa-solid fa-brain"></i> Hide &amp; Blurt</button>
            <span class="hrm-time" id="hrm-time">0:00 / 0:00</span>
          </div>
          <div class="hrm-grp" id="hrm-speeds">
            <button type="button" class="hrm-btn spd" data-spd="0.9">0.9×</button>
            <button type="button" class="hrm-btn spd sel" data-spd="1.0">1.0×</button>
            <button type="button" class="hrm-btn spd" data-spd="1.15">1.15×</button>
            <button type="button" class="hrm-btn spd" data-spd="1.25">1.25×</button>
          </div>
        </div>
        <div class="hrm-foot" id="hrm-foot"></div>
      </div>
    </footer>
  `;
  document.body.appendChild(modalEl);

  audioEl = new Audio();
  audioEl.preload = 'metadata';

  modalEl.querySelector('#hrm-btn-close').addEventListener('click', closeRapidMapModal);
  modalEl.querySelector('#hrm-lesson-select').addEventListener('change', (e) => {
    const idx = parseInt(e.target.value, 10);
    if (!Number.isNaN(idx)) renderLesson(idx, true);
  });
  modalEl.querySelector('#hrm-btn-autonext').addEventListener('click', () => {
    activeState.autoNext = !activeState.autoNext;
    updateAutoNextBtn();
  });
  modalEl.querySelector('#hrm-btn-quickstory').addEventListener('click', () => {
    const lesson = getCurrentLesson();
    const uId = activeState.unitId;
    closeRapidMapModal();
    if (lesson && typeof window.openLessonInfographicModal === 'function') {
      window.openLessonInfographicModal(lesson.id, uId, { initialMode: 'interactive' });
    }
  });
  modalEl.querySelector('#hrm-root').addEventListener('click', () => {
    audioEl.currentTime = 0;
    syncVisuals(0);
    audioEl.play().catch(() => {});
  });
  modalEl.querySelector('#hrm-verdict').addEventListener('click', () => {
    const vCard = modalEl.querySelector('#hrm-verdict');
    if (activeState.blurtOn && !vCard.classList.contains('peek')) {
      vCard.classList.add('peek');
      return;
    }
    const lesson = getCurrentLesson();
    if (lesson?.beats?.[4]) {
      audioEl.currentTime = lesson.beats[4].start;
      syncVisuals(lesson.beats[4].start);
      audioEl.play().catch(() => {});
    }
  });
  modalEl.querySelector('#hrm-play').addEventListener('click', () => {
    if (audioEl.paused) {
      const lesson = getCurrentLesson();
      if (audioEl.currentTime >= (lesson?.totalAudioDuration || 999) - 0.2) {
        audioEl.currentTime = 0;
        syncVisuals(0);
      }
      audioEl.play().catch(() => {});
    } else {
      audioEl.pause();
    }
  });
  modalEl.querySelector('#hrm-replay').addEventListener('click', () => {
    audioEl.currentTime = 0;
    syncVisuals(0);
    audioEl.play().catch(() => {});
  });
  modalEl.querySelector('#hrm-prev').addEventListener('click', () => {
    if (activeState.lessonIdx > 0) renderLesson(activeState.lessonIdx - 1, true);
  });
  modalEl.querySelector('#hrm-next').addEventListener('click', () => {
    const len = activeState.unitData?.lessons?.length || 0;
    if (activeState.lessonIdx + 1 < len) renderLesson(activeState.lessonIdx + 1, true);
  });
  modalEl.querySelector('#hrm-blurt').addEventListener('click', () => {
    activeState.blurtOn = !activeState.blurtOn;
    const btn = modalEl.querySelector('#hrm-blurt');
    btn.classList.toggle('blurt-on', activeState.blurtOn);
    btn.innerHTML = activeState.blurtOn
      ? '<i class="fa-solid fa-eye"></i> Reveal All'
      : '<i class="fa-solid fa-brain"></i> Hide &amp; Blurt';
    modalEl.querySelectorAll('.hrm-node, #hrm-verdict').forEach((el) => {
      el.classList.toggle('hrm-blurt', activeState.blurtOn);
      el.classList.remove('peek');
    });
    renderCaption();
  });
  modalEl.querySelector('#hrm-track').addEventListener('click', (e) => {
    const lesson = getCurrentLesson();
    if (!lesson) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const t = frac * (lesson.totalAudioDuration || audioEl.duration || 1);
    audioEl.currentTime = t;
    syncVisuals(t);
  });
  modalEl.querySelectorAll('#hrm-speeds .spd').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeState.speed = parseFloat(btn.dataset.spd) || 1.0;
      audioEl.playbackRate = activeState.speed;
      if ('preservesPitch' in audioEl) audioEl.preservesPitch = true;
      modalEl.querySelectorAll('#hrm-speeds .spd').forEach((b) => b.classList.remove('sel'));
      btn.classList.add('sel');
    });
  });

  audioEl.addEventListener('play', () => {
    modalEl.querySelector('#hrm-play').innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
  });
  audioEl.addEventListener('pause', () => {
    modalEl.querySelector('#hrm-play').innerHTML = '<i class="fa-solid fa-play"></i> Play';
  });
  audioEl.addEventListener('timeupdate', () => syncVisuals(audioEl.currentTime));
  audioEl.addEventListener('ended', () => {
    const len = activeState.unitData?.lessons?.length || 0;
    if (activeState.autoNext && activeState.lessonIdx + 1 < len) {
      renderLesson(activeState.lessonIdx + 1, true);
    } else {
      const lesson = getCurrentLesson();
      if (lesson?.beats?.length) syncVisuals(lesson.beats[lesson.beats.length - 1].start);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl.classList.contains('open')) {
      closeRapidMapModal();
    }
  });

  return modalEl;
}

function getCurrentLesson() {
  return activeState.unitData?.lessons?.[activeState.lessonIdx] || null;
}

function updateAutoNextBtn() {
  const btn = modalEl?.querySelector('#hrm-btn-autonext');
  if (!btn) return;
  btn.classList.toggle('autonext-on', activeState.autoNext);
  const lbl = btn.querySelector('.hrm-desktop-lbl');
  if (lbl) lbl.textContent = activeState.autoNext ? 'Auto-Next: ON' : 'Auto-Next: OFF';
}

function renderCaption() {
  const bar = modalEl?.querySelector('#hrm-caption');
  if (!bar) return;
  if (activeState.blurtOn) {
    bar.classList.add('blurt-hidden');
    bar.textContent = 'Blurt mode active — recall the facts AND judgement for each box, then tap to check.';
  } else {
    bar.classList.remove('blurt-hidden');
    bar.textContent = activeState.lastSpoken || 'Press Play to start the 35-second recap.';
  }
}

function syncVisuals(t) {
  const lesson = getCurrentLesson();
  if (!lesson || !modalEl) return;
  const beats = lesson.beats || [];
  const total = lesson.totalAudioDuration || audioEl.duration || 1;
  const winIdx = typeof lesson.judgement?.winningNodeIndex === 'number' ? lesson.judgement.winningNodeIndex : -1;

  let activeIdx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (t >= beats[i].start - 0.02) activeIdx = i;
  }

  modalEl.querySelectorAll('.hrm-node').forEach((el, idx) => {
    const isP1 = activeIdx === idx + 1;
    const isP2 = activeIdx === 5 + idx;
    const isStamped = activeIdx >= 5 + idx;
    const isWin = idx === winIdx && (isP2 || activeIdx === 7);

    el.classList.toggle('revealed', activeIdx >= idx + 1);
    el.classList.toggle('p1-active', isP1);
    el.classList.toggle('p2-active', isP2 && idx !== winIdx);
    el.classList.toggle('winner', isWin);
    el.classList.toggle('dim', activeIdx >= 5 && activeIdx < 7 && !isP2);

    const chipEls = el.querySelectorAll('.hrm-chip');
    let visCount = 3;
    if (isP1 && beats[idx + 1]) {
      const bt = beats[idx + 1];
      const frac = Math.max(0, (t - bt.start) / Math.max(0.5, bt.voiceEnd));
      visCount = frac < 0.34 ? 1 : frac < 0.67 ? 2 : 3;
    } else if (activeIdx < idx + 1) {
      visCount = 0;
    }
    chipEls.forEach((ce, ci) => {
      ce.classList.toggle('hidden', ci >= visCount);
      ce.classList.toggle('pop', isP1 && ci === visCount - 1);
    });

    const jbar = el.querySelector('[data-jbar]');
    if (jbar) {
      if (isStamped && lesson.nodes[idx]?.judgementLine) {
        jbar.classList.add('stamped');
        const lensLabels = getLensFooterLabels(lesson.lens);
        const role = idx === winIdx ? lensLabels.winTag : lensLabels.normalTag;
        jbar.innerHTML = `<span class="hrm-jrole">${role}</span><span>${escHtml(lesson.nodes[idx].judgementLine)}</span>`;
      } else {
        jbar.classList.remove('stamped');
        jbar.textContent = 'JUDGEMENT PASS NEXT';
      }
    }
  });

  modalEl.querySelector('#hrm-verdict')?.classList.toggle('active', activeIdx >= 4);
  if (beats[activeIdx]?.spoken) activeState.lastSpoken = beats[activeIdx].spoken;
  renderCaption();

  modalEl.querySelector('#hrm-fill').style.width = `${Math.min(100, (t / total) * 100)}%`;
  modalEl.querySelector('#hrm-time').textContent = `${fmtSec(t)} / ${fmtSec(total)}`;
}

function renderLesson(idx, autoplay = false) {
  const unitData = activeState.unitData;
  if (!unitData?.lessons?.length) return;
  activeState.lessonIdx = Math.max(0, Math.min(unitData.lessons.length - 1, idx));
  const lesson = unitData.lessons[activeState.lessonIdx];

  const selectEl = modalEl.querySelector('#hrm-lesson-select');
  selectEl.value = String(activeState.lessonIdx);

  modalEl.querySelector('#hrm-eyebrow').textContent = `⚡ ${lesson.kt} • 35-SECOND RECAP • ${lesson.lensLabel}`;
  modalEl.querySelector('#hrm-question').textContent = lesson.hookQuestion;
  modalEl.querySelector('#hrm-vbadge').textContent = lesson.judgement.badge;
  modalEl.querySelector('#hrm-vhead').textContent = lesson.judgement.headline;
  modalEl.querySelector('#hrm-vsub').textContent = lesson.judgement.sub;
  modalEl.querySelector('#hrm-prev').disabled = activeState.lessonIdx === 0;
  modalEl.querySelector('#hrm-next').disabled = activeState.lessonIdx >= unitData.lessons.length - 1;

  const nodesHost = modalEl.querySelector('#hrm-nodes');
  nodesHost.innerHTML = '';
  const lensLabels = getLensFooterLabels(lesson.lens);
  lesson.nodes.forEach((n, nIdx) => {
    const el = document.createElement('div');
    el.className = `hrm-node${activeState.blurtOn ? ' hrm-blurt' : ''}`;
    el.dataset.num = String(nIdx + 1);
    el.style.setProperty('--nc', n.color);
    const chipsHtml = (n.chips || []).map((c) => `<span class="hrm-chip">${escHtml(c)}</span>`).join('');
    el.innerHTML = `
      <div class="hrm-node-top"><span class="hrm-node-tag">${escHtml(n.tag)}</span><span class="hrm-win-pill">${escHtml(lensLabels.winPill)}</span></div>
      <div class="hrm-node-head hrm-mask">${escHtml(n.headline)}</div>
      <div class="hrm-chips hrm-mask">${chipsHtml}</div>
      <div class="hrm-jbar hrm-mask" data-jbar="1">JUDGEMENT PASS NEXT</div>
      <div class="hrm-blurt-hint">Tap to reveal facts &amp; judgement</div>
    `;
    el.addEventListener('click', () => {
      if (activeState.blurtOn && !el.classList.contains('peek')) {
        el.classList.add('peek');
        return;
      }
      const bt = lesson.beats?.[nIdx + 1];
      if (bt) {
        audioEl.currentTime = bt.start;
        syncVisuals(bt.start);
        audioEl.play().catch(() => {});
      }
    });
    nodesHost.appendChild(el);
  });

  const vCard = modalEl.querySelector('#hrm-verdict');
  vCard.classList.toggle('hrm-blurt', activeState.blurtOn);
  vCard.classList.remove('peek');

  const mins = Math.max(1, Math.round((unitData.totalDurationSec || 560) / 60));
  modalEl.querySelector('#hrm-foot').innerHTML =
    `Zero cookies · Pure British Studio voice (no music) · ${unitData.lessonCount} lessons (~${mins} mins total)`;

  audioEl.pause();
  audioEl.src = resolveAudioUrl(lesson.audioPath);
  audioEl.playbackRate = activeState.speed;
  if ('preservesPitch' in audioEl) audioEl.preservesPitch = true;

  if (autoplay) {
    syncVisuals(0);
    audioEl.play().catch(() => {});
  } else {
    // Show complete 2-pass map immediately on open so pupils can scan or hit Blurt right away
    const endStart = lesson.beats?.[lesson.beats.length - 1]?.start || 0;
    syncVisuals(endStart);
  }
}

export async function openRapidMapModal(unitId, lessonId = null, options = {}) {
  if (!hasRapidMapUnit(unitId)) return;
  const modal = ensureModal();
  activeState.unitId = unitId;
  activeState.autoNext = options.autoNext !== false;
  updateAutoNextBtn();
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  const unitData = await loadUnitManifest(unitId);
  activeState.unitData = unitData;

  const sel = modal.querySelector('#hrm-lesson-select');
  sel.innerHTML = unitData.lessons
    .map((l, i) => `<option value="${i}">${escHtml(l.kt)} — ${escHtml(l.hookQuestion)}</option>`)
    .join('');

  let startIdx = 0;
  if (lessonId) {
    const found = unitData.lessons.findIndex((l) => l.id === lessonId);
    if (found >= 0) startIdx = found;
  }
  renderLesson(startIdx, Boolean(options.autoplay));
}

export function closeRapidMapModal() {
  if (audioEl) {
    audioEl.pause();
    audioEl.currentTime = 0;
  }
  if (modalEl) modalEl.classList.remove('open');
  document.body.style.overflow = '';
}

if (typeof window !== 'undefined') {
  window.hasRapidMapUnit = hasRapidMapUnit;
  window.openRapidMapModal = openRapidMapModal;
}
