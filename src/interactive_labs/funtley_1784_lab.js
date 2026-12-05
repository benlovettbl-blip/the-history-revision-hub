/**
 * Inside Funtley Ironworks, 1784 — Reconstruction Film & Interactive Cutaway Lab
 *
 * Paired directly with Source C in `industrialisation_and_empire` Lesson 1.
 * Tab 1: 5-chapter BBC-style documentary film hosted on Cloudflare R2 (`media.historyrevisionhub.co.uk`)
 *        with Pause-After-Step whiteboard mode, synced subtitles, and real Funtley photo comparisons.
 * Tab 2: 60 fps canvas-rendered engineering cutaway of Cort's Feb 1784 reverberatory puddling
 *        furnace, River Meon 9 cwt waterwheel tilt hammer, and Jan 1783 grooved rollers + 1787
 *        Portsmouth Dockyard 200x microstructure & sledgehammer test.
 */

import { getAssetUrl } from '../engine/assets.js';
import { stopActiveSourceTourAudio } from '../engine/source_tour_engine.js';

const FALLBACK_FILM_DATA = {
  title: 'Inside Funtley Ironworks, 1784',
  subtitle: 'How Henry Cort’s Hampshire puddling furnace and grooved rollers transformed Britain',
  credit: 'Historical reconstruction grounded in the 1784 Funtley watercolour, National Archives E 144/31, and Patents No. 1351 (1783) & No. 1420 (1784).',
  durationSec: 47.83,
  chapters: [
    {
      id: 'c1',
      label: '1. Funtley Mill',
      badge: 'RIVER MEON • 1784',
      startSec: 0,
      endSec: 8.59,
      subtitle: 'Hampshire, 1784. Beside the River Meon at Funtley, Henry Cort paired coal heat with waterpower.',
    },
    {
      id: 'c2',
      label: '2. Brick Fire-Bridge',
      badge: 'PATENT NO. 1420 • FEB 1784',
      startSec: 8.59,
      endSec: 17.64,
      subtitle: 'Inside his brick air furnace, a solid wall blocked sulphur coal, bouncing clean flame onto melting pig iron.',
    },
    {
      id: 'c3',
      label: '3. Stirring & Blue Flames',
      badge: 'COMING TO NATURE',
      startSec: 17.64,
      endSec: 26.48,
      subtitle: 'Through the door slot, puddlers stirred the pool until blue flames burned carbon away into white-hot wrought iron.',
    },
    {
      id: 'c4',
      label: '4. Tilt Hammer',
      badge: '9 CWT SHINGLING HAMMER',
      startSec: 26.48,
      endSec: 36.41,
      subtitle: 'Next, a waterwheel tilt hammer smashed that spongy ball, squeezing out showers of black glassy Funtley waste slag.',
    },
    {
      id: 'c5',
      label: '5. Grooved Rollers',
      badge: 'PATENT NO. 1351 • JAN 1783',
      startSec: 36.41,
      endSec: 47.83,
      subtitle: 'Finally, Cort’s grooved rollers—patented a year earlier, in 1783—rolled uniform Royal Navy bars fifteen times faster than hand hammers.',
    },
  ],
};

const REAL_EVIDENCE_GALLERY = [
  {
    src: '/images/funtley/funtley_watercolour_iron_mills_1784.jpg',
    title: '1784 Funtley Iron Mills Watercolour',
    note: 'The only known contemporary view of Cort’s red-brick mill, timber gable, waterwheel, and square damper chimney on the River Meon.',
  },
  {
    src: '/images/funtley/funtley_weir_waterwheel_brickwork.jpg',
    title: 'Surviving River Meon Weir & Brickwork',
    note: 'Real Hampshire brickwork channel at Funtley where River Meon water drove Cort’s 9 cwt tilt hammer and rolling mill.',
  },
  {
    src: '/images/funtley/funtley_hampshire_slag_wall.jpg',
    title: 'Funtley’s Iron Slag Boundary Wall',
    note: 'Built from glassy black waste slag squeezed out of puddled iron during Cort’s trials along Iron Mill Lane.',
  },
  {
    src: '/images/ks3_ind/ind_l1_s2_reverberatory_puddling_furnace.jpg',
    title: '1873 Reverberatory Cutaway (Source C)',
    note: 'Louis Figuier’s 1873 technical cross-section showing the fire-bridge and vaulted heat-bouncing arch pioneered by Cort in February 1784.',
  },
];

function ensureStyles() {
  if (document.getElementById('hh-funtley-lab-styles')) return;
  const style = document.createElement('style');
  style.id = 'hh-funtley-lab-styles';
  style.textContent = `
    .hh-funtley-modal {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      max-width: 100vw;
      max-height: 100dvh;
      margin: 0;
      padding: 0;
      border: none;
      background: #020617;
      color: #f8fafc;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      overflow: hidden;
    }
    .hh-funtley-modal::backdrop {
      background: rgba(2, 6, 23, 0.96);
    }
    .hh-funtley-modal[open] {
      display: flex;
      flex-direction: column;
    }
    .hh-fl-shell {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      background: #020617;
      color: #f8fafc;
      overflow: hidden;
    }
    .hh-fl-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 18px;
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      border-bottom: 1px solid rgba(251, 191, 36, 0.22);
      flex-shrink: 0;
      z-index: 20;
    }
    .hh-fl-title-wrap {
      min-width: 0;
      flex: 1 1 auto;
    }
    .hh-fl-eyebrow {
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #fbbf24;
      margin-bottom: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hh-fl-title {
      margin: 0;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.08rem;
      font-weight: 700;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hh-fl-header-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .hh-fl-tabs {
      display: inline-flex;
      background: rgba(2, 6, 23, 0.7);
      border: 1px solid rgba(148, 163, 184, 0.28);
      border-radius: 10px;
      padding: 3px;
      gap: 4px;
    }
    .hh-fl-tab-btn {
      background: transparent;
      border: none;
      color: #cbd5e1;
      border-radius: 7px;
      padding: 6px 12px;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: background 0.16s ease, color 0.16s ease;
    }
    .hh-fl-tab-btn:hover {
      color: #fff;
      background: rgba(148, 163, 184, 0.16);
    }
    .hh-fl-tab-btn.is-active {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: #0f172a;
      box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
    }
    .hh-fl-close {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-radius: 8px;
      height: 36px;
      padding: 0 12px;
      font-size: 0.85rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .hh-fl-close:hover {
      background: rgba(255, 255, 255, 0.22);
    }
    .hh-fl-body {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      position: relative;
    }
    .hh-fl-panel {
      display: none;
      flex-direction: column;
      flex: 1 1 auto;
      min-height: 0;
      overflow: hidden;
    }
    .hh-fl-panel.is-active {
      display: flex;
    }

    /* TAB 1: FILM PLAYER */
    .hh-fl-video-stage {
      position: relative;
      flex: 1 1 auto;
      min-height: 0;
      background: #000000;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      cursor: pointer;
    }
    .hh-fl-video {
      width: 100%;
      height: 100%;
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      display: block;
      background: #000;
    }
    .hh-fl-center-play {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s ease;
      background: radial-gradient(circle, rgba(2,6,23,0.45) 0%, transparent 60%);
    }
    .hh-fl-video-stage.is-paused .hh-fl-center-play {
      opacity: 1;
    }
    .hh-fl-center-play-circle {
      width: 72px;
      height: 72px;
      border-radius: 999px;
      background: rgba(245, 158, 11, 0.92);
      color: #0f172a;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
      padding-left: 4px;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65);
    }
    .hh-fl-pause-banner {
      position: absolute;
      top: 14px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(15, 23, 42, 0.92);
      border: 1px solid rgba(251, 191, 36, 0.6);
      color: #fef3c7;
      border-radius: 999px;
      padding: 6px 14px;
      font-size: 0.78rem;
      font-weight: 700;
      display: none;
      align-items: center;
      gap: 8px;
      z-index: 8;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.55);
    }
    .hh-fl-pause-banner.is-visible {
      display: inline-flex;
    }
    .hh-fl-subtitle-bar {
      background: #0f172a;
      border-top: 1px solid rgba(148, 163, 184, 0.22);
      padding: 9px 22px;
      min-height: 62px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      text-align: center;
    }
    .hh-fl-subtitle-bar.is-hidden {
      display: none;
    }
    .hh-fl-chap-pill {
      font-size: 0.66rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #fde68a;
      background: rgba(217, 119, 6, 0.24);
      border: 1px solid rgba(251, 191, 36, 0.42);
      border-radius: 999px;
      padding: 2px 10px;
    }
    .hh-fl-sub-text {
      font-size: 0.98rem;
      line-height: 1.4;
      color: #f8fafc;
      font-weight: 500;
      max-width: 920px;
    }
    .hh-fl-controls {
      background: #1e293b;
      border-top: 1px solid rgba(148, 163, 184, 0.2);
      padding: 10px 18px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .hh-fl-chapters-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    .hh-fl-chap-btn {
      background: rgba(15, 23, 42, 0.72);
      color: #cbd5e1;
      border: 1px solid rgba(148, 163, 184, 0.28);
      border-radius: 8px;
      padding: 5px 10px;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .hh-fl-chap-btn:hover {
      color: #fff;
      border-color: rgba(251, 191, 36, 0.55);
    }
    .hh-fl-chap-btn.is-active {
      background: #f59e0b;
      color: #0f172a;
      border-color: #fbbf24;
    }
    .hh-fl-transport-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .hh-fl-btn {
      background: rgba(255, 255, 255, 0.08);
      color: #f8fafc;
      border: 1px solid rgba(148, 163, 184, 0.28);
      border-radius: 8px;
      padding: 6px 12px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }
    .hh-fl-btn:hover {
      background: rgba(255, 255, 255, 0.16);
    }
    .hh-fl-btn-primary {
      background: #f59e0b;
      color: #0f172a;
      border-color: #fbbf24;
    }
    .hh-fl-btn-primary:hover {
      background: #fbbf24;
    }
    .hh-fl-btn.is-on {
      background: rgba(245, 158, 11, 0.22);
      border-color: rgba(251, 191, 36, 0.65);
      color: #fde68a;
    }
    .hh-fl-scrub {
      flex: 1 1 160px;
      min-width: 120px;
      accent-color: #f59e0b;
      cursor: pointer;
    }
    .hh-fl-time {
      font-size: 0.76rem;
      font-weight: 700;
      color: #cbd5e1;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .hh-fl-evidence-details {
      background: rgba(2, 6, 23, 0.65);
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 8px;
      padding: 6px 10px;
    }
    .hh-fl-evidence-details summary {
      cursor: pointer;
      font-size: 0.76rem;
      font-weight: 700;
      color: #fde68a;
      display: flex;
      align-items: center;
      gap: 7px;
      list-style: none;
    }
    .hh-fl-evidence-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
      margin-top: 8px;
    }
    .hh-fl-ev-card {
      background: #0f172a;
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 7px;
      padding: 6px;
      text-align: left;
      cursor: pointer;
      color: #e2e8f0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .hh-fl-ev-card:hover {
      border-color: #fbbf24;
    }
    .hh-fl-ev-card img {
      width: 100%;
      height: 50px;
      object-fit: cover;
      border-radius: 4px;
      display: block;
    }
    .hh-fl-ev-card strong {
      font-size: 0.71rem;
      color: #fef3c7;
      line-height: 1.25;
    }
    .hh-fl-ev-card span {
      font-size: 0.66rem;
      color: #94a3b8;
      line-height: 1.28;
    }
    .hh-fl-ev-lightbox {
      position: absolute;
      inset: 0;
      z-index: 30;
      background: rgba(2, 6, 23, 0.94);
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
      gap: 10px;
    }
    .hh-fl-ev-lightbox.is-open {
      display: flex;
    }
    .hh-fl-ev-lightbox img {
      max-width: min(92vw, 980px);
      max-height: 70vh;
      object-fit: contain;
      border-radius: 8px;
      border: 1px solid rgba(251, 191, 36, 0.35);
    }

    /* Cinema focus mode */
    .hh-fl-shell.is-cinema .hh-fl-header {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(180deg, rgba(2,6,23,0.88) 0%, transparent 100%);
      border-bottom-color: transparent;
    }
    .hh-fl-shell.is-cinema .hh-fl-controls {
      display: none;
    }

    /* TAB 2: INTERACTIVE FURNACE LAB */
    .hh-fl-lab-wrap {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      background: #060913;
      overflow-y: auto;
    }
    .hh-fl-station-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 18px;
      background: #0f172a;
      border-bottom: 1px solid rgba(148, 163, 184, 0.2);
      flex-wrap: wrap;
      flex-shrink: 0;
    }
    .hh-fl-station-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .hh-fl-st-btn {
      background: rgba(30, 41, 59, 0.9);
      color: #cbd5e1;
      border: 1px solid rgba(148, 163, 184, 0.28);
      border-radius: 999px;
      padding: 6px 13px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .hh-fl-st-btn.is-active {
      background: linear-gradient(135deg, #ea580c 0%, #d97706 100%);
      color: #ffffff;
      border-color: #fbbf24;
    }
    .hh-fl-canvas-stage {
      position: relative;
      flex: 1 1 auto;
      min-height: 310px;
      background: radial-gradient(circle at 45% 42%, #181312 0%, #05070e 78%);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      padding: 8px;
    }
    .hh-fl-canvas {
      width: 100%;
      height: 100%;
      max-width: 1120px;
      max-height: 540px;
      display: block;
      border-radius: 10px;
      border: 1px solid rgba(251, 191, 36, 0.16);
      touch-action: none;
    }
    .hh-fl-lab-deck {
      background: #0f172a;
      border-top: 1px solid rgba(148, 163, 184, 0.22);
      padding: 10px 18px 12px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .hh-fl-cue-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .hh-fl-cue-box {
      flex: 1 1 320px;
      font-size: 0.86rem;
      line-height: 1.42;
      color: #f1f5f9;
      background: rgba(30, 41, 59, 0.72);
      border-left: 3px solid #f59e0b;
      padding: 7px 12px;
      border-radius: 6px;
    }
    .hh-fl-readouts {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .hh-fl-pill {
      background: #020617;
      border: 1px solid rgba(148, 163, 184, 0.25);
      border-radius: 8px;
      padding: 5px 10px;
      min-width: 104px;
    }
    .hh-fl-pill-lbl {
      display: block;
      font-size: 0.64rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #94a3b8;
    }
    .hh-fl-pill-val {
      display: block;
      font-size: 0.85rem;
      font-weight: 800;
      color: #fbbf24;
      font-variant-numeric: tabular-nums;
    }
    .hh-fl-ctrl-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .hh-fl-slider-wrap {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(30, 41, 59, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.25);
      border-radius: 8px;
      padding: 5px 11px;
      font-size: 0.78rem;
      font-weight: 700;
      color: #e2e8f0;
    }
    .hh-fl-slider-wrap input[type="range"] {
      width: 130px;
      accent-color: #f59e0b;
      cursor: pointer;
    }
    .hh-fl-slag-card {
      display: none;
      align-items: center;
      gap: 10px;
      background: rgba(2, 6, 23, 0.85);
      border: 1px solid rgba(251, 191, 36, 0.35);
      border-radius: 8px;
      padding: 5px 10px;
      cursor: pointer;
      color: #f8fafc;
    }
    .hh-fl-slag-card.is-visible {
      display: inline-flex;
    }
    .hh-fl-slag-card img {
      width: 44px;
      height: 34px;
      object-fit: cover;
      border-radius: 4px;
    }
    .hh-fl-slag-card span {
      font-size: 0.73rem;
      line-height: 1.25;
      text-align: left;
    }

    @media (max-width: 768px) {
      .hh-fl-header {
        padding: 8px 10px;
        flex-wrap: wrap;
        gap: 8px;
      }
      .hh-fl-header-right {
        width: 100%;
        justify-content: space-between;
        gap: 6px;
      }
      .hh-fl-tabs {
        min-width: 0;
        flex: 1 1 auto;
      }
      .hh-fl-tab-btn {
        padding: 5px 8px;
        font-size: 0.72rem;
        flex: 1 1 0;
        justify-content: center;
      }
      .hh-fl-close {
        padding: 5px 9px;
        font-size: 0.72rem;
        flex-shrink: 0;
      }
      .hh-fl-evidence-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .hh-fl-controls, .hh-fl-lab-deck {
        padding: 8px 12px;
      }
      .hh-fl-subtitle-bar {
        padding: 8px 12px;
      }
      .hh-fl-sub-text {
        font-size: 0.88rem;
      }
      .hh-fl-canvas-stage {
        min-height: 250px;
      }
      .hh-fl-slider-wrap input[type="range"] {
        width: 96px;
      }
    }
  `;
  document.head.appendChild(style);
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

function pauseAllPageAudio() {
  try {
    stopActiveSourceTourAudio();
  } catch (_) {}
  if (window.speechSynthesis && window.speechSynthesis.speaking) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
  document.querySelectorAll('audio').forEach((el) => {
    if (!el.paused) {
      try {
        el.pause();
      } catch (_) {}
    }
  });
  for (const k of ['currentNarrativeAudio', '_activeStudioAudio', '__hrhCurrentAudio']) {
    const a = window[k];
    if (a && typeof a.pause === 'function') {
      try {
        a.pause();
      } catch (_) {}
    }
  }
}

class ForgeAmbientAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.fireGain = null;
    this.fireFilter = null;
    this.waterGain = null;
    this.enabled = false;
  }

  toggle() {
    if (this.enabled) {
      this.disable();
      return false;
    }
    this.enable();
    return true;
  }

  enable() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);

      // Filtered noise buffer for furnace draught & river weir
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.04 * white) / 1.04;
        data[i] = last * 2.5;
      }

      const fireSrc = this.ctx.createBufferSource();
      fireSrc.buffer = buf;
      fireSrc.loop = true;
      this.fireFilter = this.ctx.createBiquadFilter();
      this.fireFilter.type = 'lowpass';
      this.fireFilter.frequency.value = 260;
      this.fireGain = this.ctx.createGain();
      this.fireGain.gain.value = 0.0;
      fireSrc.connect(this.fireFilter);
      this.fireFilter.connect(this.fireGain);
      this.fireGain.connect(this.master);
      fireSrc.start();

      const waterSrc = this.ctx.createBufferSource();
      waterSrc.buffer = buf;
      waterSrc.loop = true;
      const waterFilter = this.ctx.createBiquadFilter();
      waterFilter.type = 'bandpass';
      waterFilter.frequency.value = 720;
      waterFilter.Q.value = 0.8;
      this.waterGain = this.ctx.createGain();
      this.waterGain.gain.value = 0.0;
      waterSrc.connect(waterFilter);
      waterFilter.connect(this.waterGain);
      this.waterGain.connect(this.master);
      waterSrc.start();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.enabled = true;
  }

  update(station, damperPct) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const fireLevel = station === 1 ? 0.18 + (damperPct / 100) * 0.45 : 0.14;
    const waterLevel = station >= 2 ? 0.22 : 0.04;
    this.fireFilter?.frequency.setTargetAtTime(170 + (damperPct / 100) * 320, now, 0.12);
    this.fireGain?.gain.setTargetAtTime(fireLevel, now, 0.12);
    this.waterGain?.gain.setTargetAtTime(waterLevel, now, 0.15);
  }

  playHammerImpact() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.28);
    g.gain.setValueAtTime(0.65, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playSnapCrack() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.14);
    g.gain.setValueAtTime(0.42, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  disable() {
    this.enabled = false;
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  destroy() {
    this.enabled = false;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

let activeModalCleanup = null;

export async function openFuntley1784Lab(options = {}) {
  if (typeof document === 'undefined') return;
  ensureStyles();
  pauseAllPageAudio();

  if (activeModalCleanup) {
    try {
      activeModalCleanup();
    } catch (_) {}
    activeModalCleanup = null;
  }

  let filmMeta = FALLBACK_FILM_DATA;
  try {
    const res = await fetch(getAssetUrl('/data/funtley_1784_film.json'), { cache: 'no-cache' });
    if (res.ok) {
      const json = await res.json();
      if (json && Array.isArray(json.chapters) && json.chapters.length > 0) {
        filmMeta = json;
      }
    }
  } catch (_) {}

  const initialTab = options.initialTab === 'lab' ? 'lab' : 'film';
  const durLabel = formatTime(filmMeta.durationSec || 36);

  const dialog = document.createElement('dialog');
  dialog.className = 'hh-funtley-modal no-print';
  dialog.setAttribute('aria-label', 'Inside Funtley Ironworks, 1784');

  dialog.innerHTML = `
    <div class="hh-fl-shell" id="hh-fl-shell">
      <header class="hh-fl-header">
        <div class="hh-fl-title-wrap">
          <div class="hh-fl-eyebrow">Historical Reconstruction • Funtley Ironworks, 1784</div>
          <h2 class="hh-fl-title">Henry Cort’s Puddling Furnace &amp; Grooved Rollers</h2>
        </div>
        <div class="hh-fl-header-right">
          <div class="hh-fl-tabs" role="tablist">
            <button type="button" class="hh-fl-tab-btn ${initialTab === 'film' ? 'is-active' : ''}" data-fl-tab="film" role="tab">
              <i class="fa-solid fa-film"></i> Watch the Film (${durLabel})
            </button>
            <button type="button" class="hh-fl-tab-btn ${initialTab === 'lab' ? 'is-active' : ''}" data-fl-tab="lab" role="tab">
              <i class="fa-solid fa-fire-flame-curved"></i> Control the Furnace
            </button>
          </div>
          <button type="button" class="hh-fl-close" id="hh-fl-close-btn" aria-label="Close Funtley lab">
            <i class="fa-solid fa-xmark"></i> <span>Close</span>
          </button>
        </div>
      </header>

      <div class="hh-fl-body">
        <!-- TAB 1: BBC-STYLE RECONSTRUCTION FILM -->
        <section class="hh-fl-panel ${initialTab === 'film' ? 'is-active' : ''}" id="hh-fl-panel-film">
          <div class="hh-fl-video-stage is-paused" id="hh-fl-video-stage">
            <video
              id="hh-fl-video"
              class="hh-fl-video"
              playsinline
              preload="metadata"
              poster="${getAssetUrl('/video/funtley_1784_poster.jpg')}"
              src="${getAssetUrl('/video/funtley_1784_ironworks.mp4')}"
            ></video>
            <div class="hh-fl-center-play">
              <div class="hh-fl-center-play-circle"><i class="fa-solid fa-play"></i></div>
            </div>
            <div class="hh-fl-pause-banner" id="hh-fl-pause-banner">
              <i class="fa-solid fa-circle-pause" style="color:#fbbf24;"></i>
              <span>Paused for Class Discussion — Press Space or Play to continue</span>
            </div>
          </div>

          <div class="hh-fl-subtitle-bar" id="hh-fl-sub-bar">
            <span class="hh-fl-chap-pill" id="hh-fl-sub-badge">${filmMeta.chapters[0].badge}</span>
            <div class="hh-fl-sub-text" id="hh-fl-sub-text">${filmMeta.chapters[0].subtitle}</div>
          </div>

          <div class="hh-fl-controls">
            <div class="hh-fl-chapters-row" id="hh-fl-chapters-row">
              ${filmMeta.chapters
                .map(
                  (c, idx) =>
                    `<button type="button" class="hh-fl-chap-btn ${idx === 0 ? 'is-active' : ''}" data-chap-idx="${idx}">${c.label}</button>`,
                )
                .join('')}
            </div>

            <div class="hh-fl-transport-row">
              <button type="button" class="hh-fl-btn hh-fl-btn-primary" id="hh-fl-play-btn">
                <i class="fa-solid fa-play"></i> Play Film
              </button>
              <input type="range" class="hh-fl-scrub" id="hh-fl-scrub" min="0" max="${filmMeta.durationSec || 36}" step="0.05" value="0" aria-label="Film timeline" />
              <span class="hh-fl-time" id="hh-fl-time">0:00 / ${durLabel}</span>
              <button type="button" class="hh-fl-btn" id="hh-fl-step-pause-btn" title="Automatically pause after each chapter for class discussion">
                <i class="fa-solid fa-pause"></i> Pause after each step
              </button>
              <button type="button" class="hh-fl-btn is-on" id="hh-fl-cc-btn" title="Toggle captions">
                <i class="fa-solid fa-closed-captioning"></i> Captions
              </button>
              <button type="button" class="hh-fl-btn" id="hh-fl-mute-btn" title="Mute or unmute film audio">
                <i class="fa-solid fa-volume-high"></i> Audio
              </button>
              <button type="button" class="hh-fl-btn" id="hh-fl-cinema-btn" title="Hide controls for whiteboard projection">
                <i class="fa-solid fa-expand"></i> Cinema
              </button>
            </div>

            <details class="hh-fl-evidence-details" open>
              <summary><i class="fa-solid fa-magnifying-glass"></i> Compare with Real Funtley Evidence — Link to Source C (Click any photo or plate to enlarge)</summary>
              <div class="hh-fl-evidence-grid">
                ${REAL_EVIDENCE_GALLERY.map(
                  (ev, idx) => `
                  <button type="button" class="hh-fl-ev-card" data-ev-idx="${idx}">
                    <img src="${ev.src}" alt="${ev.title}" loading="lazy" />
                    <strong>${ev.title}</strong>
                    <span>${ev.note}</span>
                  </button>
                `,
                ).join('')}
              </div>
            </details>
          </div>
        </section>

        <!-- TAB 2: INTERACTIVE WHITEBOARD CUTAWAY -->
        <section class="hh-fl-panel ${initialTab === 'lab' ? 'is-active' : ''}" id="hh-fl-panel-lab">
          <div class="hh-fl-lab-wrap">
            <div class="hh-fl-station-bar">
              <div class="hh-fl-station-pills">
                <button type="button" class="hh-fl-st-btn is-active" data-station="1">
                  <i class="fa-solid fa-fire"></i> 1. Puddling Furnace (Feb 1784)
                </button>
                <button type="button" class="hh-fl-st-btn" data-station="2">
                  <i class="fa-solid fa-hammer"></i> 2. Tilt Hammer Shingling (9 cwt)
                </button>
                <button type="button" class="hh-fl-st-btn" data-station="3">
                  <i class="fa-solid fa-gears"></i> 3. Grooved Rollers (Jan 1783) &amp; 1787 Navy Test
                </button>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <button type="button" class="hh-fl-btn" id="hh-fl-ambient-btn" title="Optional background forge & river sound">
                  <i class="fa-solid fa-volume-xmark"></i> Forge Sound: Off
                </button>
                <button type="button" class="hh-fl-btn" id="hh-fl-reset-btn">
                  <i class="fa-solid fa-rotate-left"></i> Reset
                </button>
              </div>
            </div>

            <div class="hh-fl-canvas-stage" id="hh-fl-canvas-stage">
              <canvas class="hh-fl-canvas" id="hh-fl-canvas"></canvas>
            </div>

            <div class="hh-fl-lab-deck">
              <div class="hh-fl-cue-row">
                <div class="hh-fl-cue-box" id="hh-fl-cue-box">
                  <strong>Step 1:</strong> Open Cort’s chimney damper above the flue to pull clean 1,500°C coal flame across the brick bridge wall without letting smoke touch the pig iron.
                </div>
                <div class="hh-fl-readouts" id="hh-fl-readouts">
                  <div class="hh-fl-pill">
                    <span class="hh-fl-pill-lbl" id="hh-fl-r1-lbl">Furnace Heat</span>
                    <span class="hh-fl-pill-val" id="hh-fl-r1-val">1,120°C</span>
                  </div>
                  <div class="hh-fl-pill">
                    <span class="hh-fl-pill-lbl" id="hh-fl-r2-lbl">Carbon Left</span>
                    <span class="hh-fl-pill-val" id="hh-fl-r2-val">4.2% (Brittle)</span>
                  </div>
                  <div class="hh-fl-pill">
                    <span class="hh-fl-pill-lbl" id="hh-fl-r3-lbl">Iron State</span>
                    <span class="hh-fl-pill-val" id="hh-fl-r3-val">Melting Pigs</span>
                  </div>
                </div>
              </div>

              <!-- Station 1 controls -->
              <div class="hh-fl-ctrl-row" id="hh-fl-ctrl-s1">
                <label class="hh-fl-slider-wrap">
                  <span>Chimney Damper:</span>
                  <input type="range" id="hh-fl-damper" min="10" max="100" value="72" />
                  <span id="hh-fl-damper-pct" style="color:#fbbf24;min-width:34px;">72%</span>
                </label>
                <button type="button" class="hh-fl-btn hh-fl-btn-primary" id="hh-fl-stir-btn">
                  <i class="fa-solid fa-fire-burner"></i> Hold to Stir with Rabble Bar
                </button>
                <button type="button" class="hh-fl-btn" id="hh-fl-wall-toggle">
                  <i class="fa-solid fa-triangle-exclamation"></i> What if coal touched the iron?
                </button>
                <button type="button" class="hh-fl-btn" id="hh-fl-next-s2" style="display:none;background:#10b981;color:#022c22;border-color:#34d399;">
                  <i class="fa-solid fa-arrow-right"></i> Move Glowing Ball to Tilt Hammer
                </button>
              </div>

              <!-- Station 2 controls -->
              <div class="hh-fl-ctrl-row" id="hh-fl-ctrl-s2" style="display:none;">
                <button type="button" class="hh-fl-btn hh-fl-btn-primary" id="hh-fl-hammer-btn">
                  <i class="fa-solid fa-hammer"></i> Strike with 9 cwt Tilt Hammer
                </button>
                <button type="button" class="hh-fl-btn" id="hh-fl-auto-hammer-btn">
                  <i class="fa-solid fa-water"></i> Run Waterwheel Auto-Shingle
                </button>
                <button type="button" class="hh-fl-slag-card is-visible" id="hh-fl-slag-evidence-btn" title="Inspect real Funtley slag wall photo">
                  <img src="/images/funtley/funtley_hampshire_slag_wall.jpg" alt="Real Funtley slag wall" />
                  <span><strong style="color:#fbbf24;display:block;">Real Funtley Slag Wall</strong>Click to compare waste rock</span>
                </button>
                <button type="button" class="hh-fl-btn" id="hh-fl-next-s3" style="display:none;background:#10b981;color:#022c22;border-color:#34d399;">
                  <i class="fa-solid fa-arrow-right"></i> Feed Block into 1783 Grooved Rollers
                </button>
              </div>

              <!-- Station 3 controls -->
              <div class="hh-fl-ctrl-row" id="hh-fl-ctrl-s3" style="display:none;">
                <button type="button" class="hh-fl-btn hh-fl-btn-primary" id="hh-fl-roll-btn">
                  <i class="fa-solid fa-arrows-left-right"></i> Roll Next Pass (Rough → Square → Naval Bar)
                </button>
                <button type="button" class="hh-fl-btn" id="hh-fl-loupe-btn">
                  <i class="fa-solid fa-magnifying-glass-plus"></i> 200× Grain View: Off
                </button>
                <button type="button" class="hh-fl-btn" id="hh-fl-metal-toggle">
                  <i class="fa-solid fa-scale-balanced"></i> Comparing: Cort’s Wrought Iron
                </button>
                <button type="button" class="hh-fl-btn" id="hh-fl-sledge-btn" style="background:#dc2626;color:#fff;border-color:#f87171;">
                  <i class="fa-solid fa-gavel"></i> 1787 Dockyard Sledgehammer Test
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Lightbox for Real Evidence -->
        <div class="hh-fl-ev-lightbox" id="hh-fl-lightbox">
          <img id="hh-fl-lb-img" src="" alt="" />
          <div style="text-align:center;max-width:740px;">
            <div id="hh-fl-lb-title" style="font-weight:800;font-size:1rem;color:#fbbf24;margin-bottom:4px;"></div>
            <div id="hh-fl-lb-note" style="font-size:0.86rem;color:#e2e8f0;line-height:1.45;"></div>
          </div>
          <button type="button" class="hh-fl-btn hh-fl-btn-primary" id="hh-fl-lb-close">
            <i class="fa-solid fa-arrow-left"></i> Back to Funtley Lab
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);
  dialog.showModal();

  // --- DOM refs ---
  const shell = dialog.querySelector('#hh-fl-shell');
  const closeBtn = dialog.querySelector('#hh-fl-close-btn');
  const tabBtns = [...dialog.querySelectorAll('[data-fl-tab]')];
  const panelFilm = dialog.querySelector('#hh-fl-panel-film');
  const panelLab = dialog.querySelector('#hh-fl-panel-lab');

  // Film refs
  const video = dialog.querySelector('#hh-fl-video');
  const videoStage = dialog.querySelector('#hh-fl-video-stage');
  const playBtn = dialog.querySelector('#hh-fl-play-btn');
  const scrub = dialog.querySelector('#hh-fl-scrub');
  const timeEl = dialog.querySelector('#hh-fl-time');
  const subBar = dialog.querySelector('#hh-fl-sub-bar');
  const subBadge = dialog.querySelector('#hh-fl-sub-badge');
  const subText = dialog.querySelector('#hh-fl-sub-text');
  const pauseBanner = dialog.querySelector('#hh-fl-pause-banner');
  const stepPauseBtn = dialog.querySelector('#hh-fl-step-pause-btn');
  const ccBtn = dialog.querySelector('#hh-fl-cc-btn');
  const muteBtn = dialog.querySelector('#hh-fl-mute-btn');
  const cinemaBtn = dialog.querySelector('#hh-fl-cinema-btn');
  const chapBtns = [...dialog.querySelectorAll('.hh-fl-chap-btn')];

  // Lightbox refs
  const lightbox = dialog.querySelector('#hh-fl-lightbox');
  const lbImg = dialog.querySelector('#hh-fl-lb-img');
  const lbTitle = dialog.querySelector('#hh-fl-lb-title');
  const lbNote = dialog.querySelector('#hh-fl-lb-note');
  const lbClose = dialog.querySelector('#hh-fl-lb-close');

  const openEvidenceLightbox = (src, title, note) => {
    if (!video.paused) video.pause();
    lbImg.src = src;
    lbImg.alt = title;
    lbTitle.textContent = title;
    lbNote.textContent = note;
    lightbox.classList.add('is-open');
  };

  dialog.querySelectorAll('[data-ev-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ev = REAL_EVIDENCE_GALLERY[Number(btn.dataset.evIdx)];
      if (ev) openEvidenceLightbox(ev.src, ev.title, ev.note);
    });
  });
  lbClose.addEventListener('click', () => lightbox.classList.remove('is-open'));

  // --- Film Player Logic ---
  let pausePerChapter = false;
  let lastChapIdx = 0;
  let pausedAtBoundary = -1;

  function updateFilmUI() {
    const dur = video.duration || filmMeta.durationSec || 36;
    const t = video.currentTime || 0;
    scrub.max = String(dur);
    scrub.value = String(t);
    timeEl.textContent = `${formatTime(t)} / ${formatTime(dur)}`;

    let activeIdx = 0;
    for (let i = 0; i < filmMeta.chapters.length; i++) {
      if (t >= filmMeta.chapters[i].startSec - 0.05) activeIdx = i;
    }
    const chap = filmMeta.chapters[activeIdx] || filmMeta.chapters[0];
    subBadge.textContent = chap.badge;
    subText.textContent = chap.subtitle;
    chapBtns.forEach((b, idx) => b.classList.toggle('is-active', idx === activeIdx));

    if (pausePerChapter && !video.paused && activeIdx > lastChapIdx && pausedAtBoundary !== activeIdx) {
      pausedAtBoundary = activeIdx;
      video.pause();
      pauseBanner.classList.add('is-visible');
    }
    lastChapIdx = activeIdx;
  }

  function toggleFilmPlay() {
    if (video.paused) {
      pauseAllPageAudio();
      pauseBanner.classList.remove('is-visible');
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  video.addEventListener('play', () => {
    videoStage.classList.remove('is-paused');
    pauseBanner.classList.remove('is-visible');
    playBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
  });
  video.addEventListener('pause', () => {
    videoStage.classList.add('is-paused');
    playBtn.innerHTML = '<i class="fa-solid fa-play"></i> Play Film';
  });
  video.addEventListener('ended', () => {
    videoStage.classList.add('is-paused');
    playBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Replay';
    pausedAtBoundary = -1;
  });
  video.addEventListener('timeupdate', updateFilmUI);
  video.addEventListener('loadedmetadata', updateFilmUI);

  playBtn.addEventListener('click', toggleFilmPlay);
  videoStage.addEventListener('click', () => {
    if (shell.classList.contains('is-cinema')) {
      shell.classList.remove('is-cinema');
      return;
    }
    toggleFilmPlay();
  });

  scrub.addEventListener('input', () => {
    pausedAtBoundary = -1;
    video.currentTime = Number(scrub.value);
    updateFilmUI();
  });

  chapBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.chapIdx);
      const chap = filmMeta.chapters[idx];
      if (!chap) return;
      pausedAtBoundary = idx;
      lastChapIdx = idx;
      video.currentTime = chap.startSec + 0.02;
      pauseBanner.classList.remove('is-visible');
      updateFilmUI();
      if (video.paused) video.play().catch(() => {});
    });
  });

  stepPauseBtn.addEventListener('click', () => {
    pausePerChapter = !pausePerChapter;
    stepPauseBtn.classList.toggle('is-on', pausePerChapter);
    if (!pausePerChapter) pauseBanner.classList.remove('is-visible');
  });

  ccBtn.addEventListener('click', () => {
    const next = !subBar.classList.contains('is-hidden');
    subBar.classList.toggle('is-hidden', next);
    ccBtn.classList.toggle('is-on', !next);
  });

  muteBtn.addEventListener('click', () => {
    video.muted = !video.muted;
    muteBtn.innerHTML = video.muted
      ? '<i class="fa-solid fa-volume-xmark"></i> Muted'
      : '<i class="fa-solid fa-volume-high"></i> Audio';
  });

  cinemaBtn.addEventListener('click', () => {
    shell.classList.toggle('is-cinema');
  });

  // --- TAB 2: 60 FPS PHOTOREALISTIC THERMAL & METALLURGY CUTAWAY ENGINE ---
  const canvas = dialog.querySelector('#hh-fl-canvas');
  const ctx = canvas.getContext('2d');
  const ambientAudio = new ForgeAmbientAudio();

  const labPlates = {};
  for (const [k, file] of [
    ['s1_closed', '/video/funtley_lab_s1_closed.jpg'],
    ['s1_start', '/video/funtley_lab_s1_start.jpg'],
    ['s1_molten', '/video/funtley_lab_s1_molten.jpg'],
    ['s1_candles', '/video/funtley_lab_s1_candles.jpg'],
    ['s1_ball', '/video/funtley_lab_s1_ball.jpg'],
    ['s1_broken', '/video/funtley_lab_s1_broken.jpg'],
    ['s2_start', '/video/funtley_lab_s2_start.jpg'],
    ['s2_strike', '/video/funtley_lab_s2_strike.jpg'],
    ['s3_start', '/video/funtley_lab_s3_start.jpg'],
    ['s3_rolled', '/video/funtley_lab_s3_rolled.jpg'],
  ]) {
    const img = new Image();
    img.src = getAssetUrl(file);
    labPlates[k] = img;
  }

  function createLabVideo(file) {
    const v = document.createElement('video');
    v.crossOrigin = 'anonymous';
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.src = getAssetUrl(file);
    return v;
  }
  const labVideos = {
    s2: createLabVideo('/video/funtley_lab_s2_hammer.mp4'),
    s3: createLabVideo('/video/funtley_lab_s3_rollers.mp4'),
  };
  let s2PlayUntil = -1;
  let s3TargetTime = 0;

  function isPlateReady(img) {
    return Boolean(img && img.complete && img.naturalWidth > 0);
  }

  function isVideoFrameReady(v) {
    return Boolean(v && v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0);
  }

  function drawCoverMedia(media, natW, natH, W, H, alpha = 1, dx = 0, dy = 0) {
    const scale = Math.max(W / natW, H / natH);
    const dw = natW * scale;
    const dh = natH * scale;
    const ox = (W - dw) * 0.5 + dx;
    const oy = (H - dh) * 0.5 + dy;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(media, ox, oy, dw, dh);
    ctx.restore();
    return { x: ox, y: oy, w: dw, h: dh };
  }

  function drawCoverPlate(img, W, H, alpha = 1, dx = 0, dy = 0) {
    return drawCoverMedia(img, img.naturalWidth, img.naturalHeight, W, H, alpha, dx, dy);
  }

  function drawGlassPill(text, x, y, border = 'rgba(251, 191, 36, 0.55)', fg = '#fef3c7') {
    const viewW = canvas.clientWidth || 800;
    const isNarrow = viewW < 540;
    ctx.save();
    ctx.font = isNarrow ? '700 9.5px Inter, sans-serif' : '700 11px Inter, sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + (isNarrow ? 12 : 16);
    const ph = isNarrow ? 18 : 22;
    const cx = Math.max(pw * 0.5 + 8, Math.min(viewW - pw * 0.5 - 8, x));
    ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cx - pw * 0.5, y - ph * 0.5, pw, ph, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, y + 0.5);
    ctx.restore();
  }

  const stBtns = [...dialog.querySelectorAll('[data-station]')];
  const ctrlS1 = dialog.querySelector('#hh-fl-ctrl-s1');
  const ctrlS2 = dialog.querySelector('#hh-fl-ctrl-s2');
  const ctrlS3 = dialog.querySelector('#hh-fl-ctrl-s3');
  const cueBox = dialog.querySelector('#hh-fl-cue-box');
  const r1Lbl = dialog.querySelector('#hh-fl-r1-lbl');
  const r1Val = dialog.querySelector('#hh-fl-r1-val');
  const r2Lbl = dialog.querySelector('#hh-fl-r2-lbl');
  const r2Val = dialog.querySelector('#hh-fl-r2-val');
  const r3Lbl = dialog.querySelector('#hh-fl-r3-lbl');
  const r3Val = dialog.querySelector('#hh-fl-r3-val');

  const damperInput = dialog.querySelector('#hh-fl-damper');
  const damperPctEl = dialog.querySelector('#hh-fl-damper-pct');
  const stirBtn = dialog.querySelector('#hh-fl-stir-btn');
  const wallToggleBtn = dialog.querySelector('#hh-fl-wall-toggle');
  const nextS2Btn = dialog.querySelector('#hh-fl-next-s2');
  const hammerBtn = dialog.querySelector('#hh-fl-hammer-btn');
  const autoHammerBtn = dialog.querySelector('#hh-fl-auto-hammer-btn');
  const slagEvBtn = dialog.querySelector('#hh-fl-slag-evidence-btn');
  const nextS3Btn = dialog.querySelector('#hh-fl-next-s3');
  const rollBtn = dialog.querySelector('#hh-fl-roll-btn');
  const loupeBtn = dialog.querySelector('#hh-fl-loupe-btn');
  const metalToggleBtn = dialog.querySelector('#hh-fl-metal-toggle');
  const sledgeBtn = dialog.querySelector('#hh-fl-sledge-btn');
  const ambientBtn = dialog.querySelector('#hh-fl-ambient-btn');
  const resetBtn = dialog.querySelector('#hh-fl-reset-btn');

  slagEvBtn.addEventListener('click', () => {
    openEvidenceLightbox(
      '/images/funtley/funtley_hampshire_slag_wall.jpg',
      'Funtley’s Real Iron Slag Boundary Wall',
      'After Cort’s puddling and shingling process squeezed out dark glassy waste slag, locals stacked the cooled blocks into this wall beside the River Meon.',
    );
  });

  const sim = {
    station: 1,
    t: 0,
    // Station 1
    damper: 72,
    stirring: false,
    dragRabbleX: 0,
    puddleProgress: 0, // 0..1 (carbon 4.2% -> 0.08%)
    wallBroken: false,
    // Station 2
    strikes: 0, // 0..5
    hammerAnim: 0, // 0..1 when falling
    autoHammer: false,
    wheelAngle: 0,
    // Station 3
    rollPass: 0, // 0..3 (0 = ready, 1=rough, 2=square, 3=round bar)
    rollAnim: 0,
    loupe: false,
    testWrought: true,
    sledgeAnim: 0,
    sledgeStruck: false,
    particles: [],
    candles: Array.from({ length: 14 }, (_, i) => ({
      x: 0.08 + i * 0.065,
      phase: Math.random() * 6.28,
      h: 0.6 + Math.random() * 0.6,
    })),
  };

  function spawnParticles(x, y, count, kind = 'spark') {
    for (let i = 0; i < count; i++) {
      const ang = kind === 'slag' ? (Math.random() < 0.5 ? -0.35 - Math.random() * 0.45 : Math.PI + 0.35 + Math.random() * 0.45) : -Math.PI * Math.random();
      const spd = kind === 'slag' ? 2.8 + Math.random() * 5.2 : 1.5 + Math.random() * 4.5;
      sim.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd + (Math.random() - 0.5) * 2.2,
        vy: Math.sin(ang) * spd - (kind === 'slag' ? 1.5 : 1.0),
        life: 1,
        decay: kind === 'slag' ? 0.014 + Math.random() * 0.012 : 0.024 + Math.random() * 0.025,
        size: kind === 'slag' ? 3.5 + Math.random() * 4.5 : 1.5 + Math.random() * 2.5,
        kind,
      });
    }
  }

  function resetLab() {
    sim.puddleProgress = 0;
    sim.wallBroken = false;
    sim.stirring = false;
    sim.strikes = 0;
    sim.hammerAnim = 0;
    sim.autoHammer = false;
    sim.rollPass = 0;
    sim.rollAnim = 0;
    sim.sledgeAnim = 0;
    sim.sledgeStruck = false;
    sim.particles = [];
    s2PlayUntil = -1;
    s3TargetTime = 0;
    try {
      labVideos.s2.pause();
      labVideos.s2.currentTime = 0;
      labVideos.s3.pause();
      labVideos.s3.currentTime = 0;
    } catch (_) {}
    wallToggleBtn.classList.remove('is-on');
    autoHammerBtn.classList.remove('is-on');
    nextS2Btn.style.display = 'none';
    nextS3Btn.style.display = 'none';
    syncLabDeckUI();
  }

  function setStation(num) {
    sim.station = num;
    stBtns.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.station) === num));
    ctrlS1.style.display = num === 1 ? 'flex' : 'none';
    ctrlS2.style.display = num === 2 ? 'flex' : 'none';
    ctrlS3.style.display = num === 3 ? 'flex' : 'none';
    try {
      if (num === 2) {
        if (labVideos.s2.readyState === 0) labVideos.s2.load();
      } else {
        labVideos.s2.pause();
      }
      if (num === 3) {
        if (labVideos.s3.readyState === 0) labVideos.s3.load();
      } else {
        labVideos.s3.pause();
      }
    } catch (_) {}
    syncLabDeckUI();
  }

  function syncLabDeckUI() {
    ambientAudio.update(sim.station, sim.damper);
    if (sim.station === 1) {
      const tempC = Math.round(920 + (sim.damper / 100) * 640);
      const carbon = (4.2 - sim.puddleProgress * 4.12).toFixed(2);
      const meltPt = Math.round(1150 + sim.puddleProgress * 388);
      r1Lbl.textContent = 'Hearth Heat';
      r1Val.textContent = `${tempC.toLocaleString()}°C`;
      r2Lbl.textContent = 'Carbon Left';
      r2Val.textContent = sim.wallBroken ? 'Sulphur Poisoned!' : `${carbon}% (Melts ${meltPt}°C)`;
      r3Lbl.textContent = 'Iron State';

      if (sim.wallBroken) {
        r3Val.textContent = 'Ruined & Brittle';
        cueBox.innerHTML =
          '<strong>Bridge Wall Removed:</strong> Dirty yellow coal sulphur mixes straight into the molten metal—just like old blast furnaces. Restore the brick wall so clean flames bounce over the top.';
      } else if (sim.damper < 40) {
        r3Val.textContent = 'Too Cool';
        cueBox.innerHTML =
          '<strong>Low Draught:</strong> The damper lid is nearly shut, starving the fire of air. Slide the chimney damper above 65% to pull fierce heat across the arched brick roof.';
      } else if (sim.puddleProgress < 0.25) {
        r3Val.textContent = 'Liquid Pig Iron';
        cueBox.innerHTML =
          '<strong>Ready to Puddle:</strong> Brittle cast-iron pigs melt at 1,150°C on the sand bed. <strong>Hold "Stir with Rabble Bar"</strong> (or drag across the bath) to burn away carbon.';
      } else if (sim.puddleProgress < 0.92) {
        r3Val.textContent = 'Blue Candles Boiling';
        cueBox.innerHTML =
          '<strong>Look at those Blue Flames:</strong> Carbon gas burns off as pale-blue <em>puddler’s candles</em>. Keep stirring—as carbon drops, the iron’s melting point climbs so high it thickens right inside the fire!';
      } else {
        r3Val.textContent = 'White-Hot Ball ("Loop")';
        cueBox.innerHTML =
          '<strong>"Coming to Nature":</strong> Pure wrought iron now melts at 1,538°C, so it has frozen into a dazzling white spongy ball inside the furnace! Move it to the tilt hammer.';
        nextS2Btn.style.display = 'inline-flex';
      }
    } else if (sim.station === 2) {
      const slagRemoved = Math.min(98, Math.round((sim.strikes / 5) * 98));
      r1Lbl.textContent = 'Waterwheel Drive';
      r1Val.textContent = 'River Meon';
      r2Lbl.textContent = 'Slag Squeezed Out';
      r2Val.textContent = `${slagRemoved}% (${sim.strikes}/5 Blows)`;
      r3Lbl.textContent = 'Iron Density';
      r3Val.textContent = sim.strikes >= 5 ? 'Solid Half-Bloom' : 'Porous Sponge';
      if (sim.strikes < 5) {
        cueBox.innerHTML =
          '<strong>Shingling (9 cwt Hammer):</strong> That white-hot spongy ball is still full of trapped liquid waste slag. Strike it 5 times with the River Meon tilt hammer to burst out the slag and weld it solid.';
      } else {
        cueBox.innerHTML =
          '<strong>Solid Half-Bloom Ready:</strong> Five heavy blows squeezed out the dark glassy slag—just like the lumps built into Funtley’s roadside wall. Now feed it into Cort’s 1783 grooved rollers.';
        nextS3Btn.style.display = 'inline-flex';
      }
    } else {
      const passNames = ['Hot Block Ready', 'Pass 1: Rough Oval', 'Pass 2: Square Bar', 'Pass 3: Royal Navy Bar'];
      r1Lbl.textContent = 'Roller Speed';
      r1Val.textContent = '15× Faster';
      r2Lbl.textContent = 'Rolling Pass';
      r2Val.textContent = passNames[sim.rollPass] || passNames[3];
      r3Lbl.textContent = '1787 Navy Test';
      if (!sim.sledgeStruck) {
        r3Val.textContent = sim.testWrought ? 'Cort’s Wrought Iron' : 'Ordinary Pig Iron';
      } else {
        r3Val.textContent = sim.testWrought ? 'Bent Cleanly (Passed!)' : 'Shattered in Two!';
      }
      cueBox.innerHTML =
        '<strong>Grooved Rollers (Jan 1783) &amp; 1787 Navy Test:</strong> Pass the iron through all 3 grooves (15× faster than hand hammers). Toggle the <strong>200× Grain View</strong> and strike with the Portsmouth sledgehammer to see why wrought iron bends instead of snapping.';
    }
  }

  stBtns.forEach((btn) => btn.addEventListener('click', () => setStation(Number(btn.dataset.station))));

  damperInput.addEventListener('input', () => {
    sim.damper = Number(damperInput.value);
    damperPctEl.textContent = `${sim.damper}%`;
    syncLabDeckUI();
  });

  const startStir = () => {
    sim.stirring = true;
  };
  const stopStir = () => {
    sim.stirring = false;
  };
  stirBtn.addEventListener('mousedown', startStir);
  stirBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startStir();
  });
  window.addEventListener('mouseup', stopStir);
  window.addEventListener('touchend', stopStir);

  canvas.addEventListener('pointerdown', (e) => {
    if (sim.station === 1) {
      sim.stirring = true;
      const rect = canvas.getBoundingClientRect();
      sim.dragRabbleX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (sim.station === 1 && sim.stirring) {
      const rect = canvas.getBoundingClientRect();
      sim.dragRabbleX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    }
  });
  window.addEventListener('pointerup', stopStir);

  wallToggleBtn.addEventListener('click', () => {
    sim.wallBroken = !sim.wallBroken;
    wallToggleBtn.classList.toggle('is-on', sim.wallBroken);
    syncLabDeckUI();
  });

  nextS2Btn.addEventListener('click', () => setStation(2));
  nextS3Btn.addEventListener('click', () => setStation(3));

  function getLogicalSize() {
    const rect = canvas.getBoundingClientRect();
    return {
      W: Math.max(320, rect.width || 640),
      H: Math.max(200, rect.height || 360),
    };
  }

  function triggerHammerStrike() {
    if (sim.hammerAnim > 0.05) return;
    sim.hammerAnim = 1;
    const v2 = labVideos.s2;
    if (isVideoFrameReady(v2)) {
      const segLen = Math.max(1.25, ((v2.duration || 8) - 0.5) / 5);
      const startAt = Math.min(Math.max(0, sim.strikes * segLen), Math.max(0, (v2.duration || 8) - 1.5));
      try {
        v2.currentTime = startAt;
        s2PlayUntil = Math.min(v2.duration || 8, startAt + segLen);
        v2.play().catch(() => {});
      } catch (_) {}
    }
    setTimeout(() => {
      if (sim.strikes < 5) sim.strikes++;
      ambientAudio.playHammerImpact();
      const { W, H } = getLogicalSize();
      spawnParticles(W * 0.52, H * 0.59, 36, 'slag');
      spawnParticles(W * 0.52, H * 0.59, 28, 'spark');
      syncLabDeckUI();
    }, 240);
  }
  hammerBtn.addEventListener('click', triggerHammerStrike);
  autoHammerBtn.addEventListener('click', () => {
    sim.autoHammer = !sim.autoHammer;
    autoHammerBtn.classList.toggle('is-on', sim.autoHammer);
  });

  rollBtn.addEventListener('click', () => {
    sim.rollPass = sim.rollPass >= 3 ? 1 : sim.rollPass + 1;
    sim.rollAnim = 1;
    sim.sledgeStruck = false;
    const v3 = labVideos.s3;
    if (isVideoFrameReady(v3)) {
      const dur = v3.duration || 8;
      const targets = [0, dur * 0.34, dur * 0.68, Math.max(0.5, dur - 0.12)];
      const prevStart = sim.rollPass === 1 ? 0 : targets[sim.rollPass - 1];
      s3TargetTime = targets[sim.rollPass] || dur - 0.12;
      try {
        v3.currentTime = Math.min(prevStart, s3TargetTime);
        v3.play().catch(() => {});
      } catch (_) {}
    }
    const { W, H } = getLogicalSize();
    spawnParticles(W * 0.48, H * 0.54, 22, 'spark');
    syncLabDeckUI();
  });

  loupeBtn.addEventListener('click', () => {
    sim.loupe = !sim.loupe;
    loupeBtn.classList.toggle('is-on', sim.loupe);
    loupeBtn.innerHTML = sim.loupe
      ? '<i class="fa-solid fa-magnifying-glass-plus"></i> 200× Grain View: On'
      : '<i class="fa-solid fa-magnifying-glass-plus"></i> 200× Grain View: Off';
  });

  metalToggleBtn.addEventListener('click', () => {
    sim.testWrought = !sim.testWrought;
    sim.sledgeStruck = false;
    sim.sledgeAnim = 0;
    metalToggleBtn.innerHTML = sim.testWrought
      ? '<i class="fa-solid fa-scale-balanced"></i> Comparing: Cort’s Wrought Iron'
      : '<i class="fa-solid fa-scale-balanced"></i> Comparing: Ordinary Pig Iron';
    syncLabDeckUI();
  });

  sledgeBtn.addEventListener('click', () => {
    sim.sledgeAnim = 1;
    setTimeout(() => {
      sim.sledgeStruck = true;
      const { W, H } = getLogicalSize();
      if (sim.testWrought) {
        ambientAudio.playHammerImpact();
        spawnParticles(W * 0.78, H * 0.74, 18, 'spark');
      } else {
        ambientAudio.playSnapCrack();
        spawnParticles(W * 0.78, H * 0.74, 30, 'spark');
      }
      syncLabDeckUI();
    }, 190);
  });

  ambientBtn.addEventListener('click', () => {
    const on = ambientAudio.toggle();
    ambientBtn.classList.toggle('is-on', on);
    ambientBtn.innerHTML = on
      ? '<i class="fa-solid fa-volume-high"></i> Forge Sound: On'
      : '<i class="fa-solid fa-volume-xmark"></i> Forge Sound: Off';
    if (on) ambientAudio.update(sim.station, sim.damper);
  });

  resetBtn.addEventListener('click', resetLab);

  // --- Procedural High-Craft Canvas Renderer ---
  function drawBrickWall(x, y, w, h, seedShift = 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = '#2d1c19';
    ctx.fillRect(x, y, w, h);

    const bh = 14;
    const bw = 30;
    const rows = Math.ceil(h / bh) + 1;
    const cols = Math.ceil(w / bw) + 2;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (bw * 0.5);
      for (let c = -1; c < cols; c++) {
        const bx = x + c * bw + offset;
        const by = y + r * bh;
        const hash = Math.sin((r + seedShift) * 12.9898 + c * 78.233) * 43758.5453;
        const n = hash - Math.floor(hash);
        const shade = Math.floor(n * 28);
        ctx.fillStyle = `rgb(${112 + shade}, ${52 + Math.floor(shade * 0.55)}, ${40 + Math.floor(shade * 0.4)})`;
        ctx.fillRect(bx + 1.2, by + 1.2, bw - 2.4, bh - 2.4);
      }
    }
    ctx.restore();
  }

  function drawStation1(W, H) {
    if (isPlateReady(labPlates.s1_start) && isPlateReady(labPlates.s1_molten)) {
      ctx.fillStyle = '#07090f';
      ctx.fillRect(0, 0, W, H);
      let box;

      if (sim.wallBroken && isPlateReady(labPlates.s1_broken)) {
        // Real photoreal plate where the brick fire-bridge wall is physically removed
        box = drawCoverPlate(labPlates.s1_broken, W, H, 1);
      } else if (sim.damper < 40 && isPlateReady(labPlates.s1_closed)) {
        // Real photoreal plate where the top chimney damper lid is shut flat, choking the fire
        const openMix = Math.max(0, (sim.damper - 10) / 30);
        box = drawCoverPlate(labPlates.s1_closed, W, H, 1);
        if (openMix > 0.02) {
          drawCoverPlate(labPlates.s1_start, W, H, openMix * 0.65);
        }
      } else {
        const p = sim.puddleProgress;
        box = drawCoverPlate(labPlates.s1_start, W, H, 1);
        const meltAlpha = Math.min(1, 0.25 + p * 2.4);
        if (meltAlpha > 0.01) {
          drawCoverPlate(labPlates.s1_molten, W, H, meltAlpha);
        }
        // Genuine photorealistic pale-blue CO "puddler's candles" & rabble rod plate
        if (p > 0.2 && isPlateReady(labPlates.s1_candles)) {
          const candlesAlpha = p < 0.72
            ? Math.min(1, (p - 0.2) / 0.22)
            : Math.max(0, 1 - (p - 0.72) / 0.2);
          if (candlesAlpha > 0.01) {
            drawCoverPlate(labPlates.s1_candles, W, H, candlesAlpha);
          }
        }
        // Genuine photorealistic blazing white-hot spongy ball ("Coming to Nature")
        if (p > 0.72 && isPlateReady(labPlates.s1_ball)) {
          const ballAlpha = Math.min(1, (p - 0.72) / 0.22);
          if (ballAlpha > 0.01) {
            drawCoverPlate(labPlates.s1_ball, W, H, ballAlpha);
          }
        }
      }

      // Subtle living flame breath inside the vaulted arch (no solid cartoon shapes!)
      if (!sim.wallBroken && sim.damper >= 40) {
        const draught = Math.max(0.2, sim.damper / 100);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const shimmer = 0.09 + Math.sin(sim.t * 6.5) * 0.035;
        const fg = ctx.createRadialGradient(
          box.x + box.w * 0.44,
          box.y + box.h * 0.42,
          box.w * 0.02,
          box.x + box.w * 0.46,
          box.y + box.h * 0.46,
          box.w * (0.14 + draught * 0.08),
        );
        fg.addColorStop(0, `rgba(255, 215, 130, ${shimmer * draught})`);
        fg.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = fg;
        ctx.fillRect(box.x, box.y, box.w, box.h);
        ctx.restore();
      }

      // Crisp frosted callout pills matching corrected furnace geometry
      drawGlassPill('1. Coal Grate', box.x + box.w * 0.17, box.y + box.h * 0.91);
      drawGlassPill(
        sim.wallBroken ? '2. Bridge Removed!' : '2. Brick Fire-Bridge',
        box.x + box.w * 0.34,
        box.y + box.h * 0.91,
        sim.wallBroken ? '#ef4444' : 'rgba(251,191,36,0.55)',
      );
      drawGlassPill('3. Concave Sand Hearth', box.x + box.w * 0.56, box.y + box.h * 0.91);
      drawGlassPill(`4. Top Chimney Damper: ${sim.damper}%`, box.x + box.w * 0.81, box.y + box.h * 0.12);
      return;
    }

    const fx = W * 0.08;
    const fy = H * 0.14;
    const fw = W * 0.84;
    const fh = H * 0.76;

    // Dark soot studio frame
    ctx.fillStyle = '#090b10';
    ctx.fillRect(0, 0, W, H);

    // Base foundation masonry
    drawBrickWall(fx, fy + fh * 0.72, fw * 0.84, fh * 0.24, 3);
    // Ash pit cavity under left grate
    ctx.fillStyle = '#0c0a0d';
    ctx.fillRect(fx + fw * 0.06, fy + fh * 0.67, fw * 0.19, fh * 0.23);

    // Left outer wall
    drawBrickWall(fx, fy + fh * 0.22, fw * 0.06, fh * 0.52, 7);

    // Arched reverberatory brick roof sweeping toward right chimney
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(fx, fy + fh * 0.22);
    ctx.quadraticCurveTo(fx + fw * 0.34, fy + fh * 0.08, fx + fw * 0.74, fy + fh * 0.31);
    ctx.lineTo(fx + fw * 0.74, fy + fh * 0.41);
    ctx.quadraticCurveTo(fx + fw * 0.34, fy + fh * 0.19, fx + fw * 0.06, fy + fh * 0.32);
    ctx.closePath();
    ctx.clip();
    drawBrickWall(fx, fy, fw * 0.8, fh * 0.5, 11);
    ctx.restore();

    // Right tall square brick chimney stack
    const chX = fx + fw * 0.73;
    const chW = fw * 0.16;
    drawBrickWall(chX, fy - fh * 0.06, chW * 0.26, fh * 0.96, 17);
    drawBrickWall(chX + chW * 0.74, fy - fh * 0.06, chW * 0.26, fh * 0.96, 23);
    ctx.fillStyle = '#151216';
    ctx.fillRect(chX + chW * 0.26, fy - fh * 0.06, chW * 0.48, fh * 0.7);
    // Chimney base throat
    drawBrickWall(fx + fw * 0.62, fy + fh * 0.56, fw * 0.17, fh * 0.2, 29);

    // Hinged iron damper plate at top of chimney + pull chain
    const openAngle = -0.04 - (sim.damper / 100) * 0.52;
    ctx.save();
    ctx.translate(chX + chW * 0.08, fy - fh * 0.06);
    ctx.rotate(openAngle);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-4, -8, chW * 0.95, 8);
    ctx.restore();
    // Hanging pull-chain
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(chX + chW * 0.95, fy - fh * 0.06);
    ctx.lineTo(chX + chW * 1.05, fy + fh * 0.48);
    ctx.stroke();
    ctx.setLineDash([]);

    // Left grate bars + burning coal firebox
    const grateY = fy + fh * 0.64;
    ctx.fillStyle = '#334155';
    ctx.fillRect(fx + fw * 0.06, grateY, fw * 0.19, 10);
    // Glowing coal bed
    const coalGlow = 0.55 + (sim.damper / 100) * 0.45;
    const cg = ctx.createRadialGradient(fx + fw * 0.15, grateY - 12, 8, fx + fw * 0.15, grateY - 10, fw * 0.14);
    cg.addColorStop(0, `rgba(255, 240, 180, ${coalGlow})`);
    cg.addColorStop(0.55, `rgba(249, 115, 22, ${coalGlow})`);
    cg.addColorStop(1, 'rgba(69, 10, 10, 0.9)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(fx + fw * 0.155, grateY - 10, fw * 0.095, 26, 0, Math.PI, 0);
    ctx.fill();

    // Solid Brick Fire-Bridge Wall (drops down if wallBroken is toggled!)
    const bridgeDrop = sim.wallBroken ? fh * 0.16 : 0;
    const brX = fx + fw * 0.25;
    const brW = fw * 0.055;
    const brTop = fy + fh * 0.42 + bridgeDrop;
    drawBrickWall(brX, brTop, brW, fy + fh * 0.72 - brTop, 41);

    // Concave Quartz-Sand Hearth Bed
    const hX = fx + fw * 0.305;
    const hW = fw * 0.32;
    const hY = fy + fh * 0.58;
    ctx.fillStyle = '#8b7961';
    ctx.fillRect(hX, hY, hW, fh * 0.15);
    ctx.fillStyle = '#c9b79c';
    ctx.beginPath();
    ctx.ellipse(hX + hW * 0.5, hY + 6, hW * 0.46, 26, 0, 0, Math.PI);
    ctx.fill();

    // Iron bath inside concave sand bed (transforms from dark orange liquid -> white-hot spongy ball!)
    const p = sim.puddleProgress;
    const bathGlow = ctx.createLinearGradient(hX, hY - 10, hX + hW, hY + 28);
    if (sim.wallBroken) {
      bathGlow.addColorStop(0, '#78350f');
      bathGlow.addColorStop(0.5, '#a16207');
      bathGlow.addColorStop(1, '#451a03');
    } else if (p < 0.85) {
      const r = 255;
      const g = Math.round(115 + p * 120);
      const b = Math.round(25 + p * 140);
      bathGlow.addColorStop(0, `rgb(${r},${g},${b})`);
      bathGlow.addColorStop(0.5, `rgb(255,${Math.min(255, g + 35)},${Math.min(255, b + 40)})`);
      bathGlow.addColorStop(1, `rgb(${r},${g},${b})`);
    } else {
      // Darker liquid slag bed around dazzling white spongy ball
      bathGlow.addColorStop(0, '#431407');
      bathGlow.addColorStop(0.5, '#7c2d12');
      bathGlow.addColorStop(1, '#431407');
    }
    ctx.fillStyle = bathGlow;
    ctx.beginPath();
    ctx.ellipse(hX + hW * 0.5, hY + 5, hW * 0.42, 18, 0, 0, Math.PI);
    ctx.fill();

    // "Coming to Nature" white-hot spongy ball ("loop")
    if (p > 0.35 && !sim.wallBroken) {
      const ballFactor = Math.min(1, (p - 0.35) / 0.65);
      const bx = hX + hW * 0.5 + Math.sin(sim.t * 2) * (sim.stirring ? 18 : 2);
      const by = hY + 4 - ballFactor * 8;
      const rad = 12 + ballFactor * 20;
      const bg = ctx.createRadialGradient(bx - 4, by - 4, 2, bx, by, rad * 1.4);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(0.45, `rgba(255, 248, 210, ${0.5 + ballFactor * 0.5})`);
      bg.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, rad * 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 252, 235, ${0.45 + ballFactor * 0.55})`;
      ctx.beginPath();
      ctx.arc(bx, by, rad * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }

    // Blue CO Gas Flames ("Puddler's Candles") while decarburizing
    if (!sim.wallBroken && sim.damper >= 40 && p > 0.06 && p < 0.94) {
      const candleAlpha = Math.sin(p * Math.PI) * 0.9;
      for (const c of sim.candles) {
        const cx = hX + hW * c.x;
        const flick = Math.sin(sim.t * 9 + c.phase) * 4;
        const ch = (14 + c.h * 14) * candleAlpha;
        ctx.fillStyle = `rgba(56, 189, 248, ${0.65 * candleAlpha})`;
        ctx.beginPath();
        ctx.moveTo(cx - 4, hY + 2);
        ctx.quadraticCurveTo(cx + flick, hY - ch, cx + 4, hY + 2);
        ctx.fill();
      }
    }

    // Volumetric Reverberating Flame Arch sweeping over fire-bridge
    const draught = Math.max(0.15, sim.damper / 100);
    ctx.save();
    for (let layer = 0; layer < 3; layer++) {
      const wob = Math.sin(sim.t * (6 + layer * 2) + layer) * 8;
      ctx.beginPath();
      ctx.moveTo(fx + fw * 0.14, grateY - 14);
      ctx.bezierCurveTo(
        fx + fw * 0.26,
        fy + fh * 0.25 + wob,
        fx + fw * (0.45 + draught * 0.22),
        fy + fh * (0.28 - layer * 0.02),
        fx + fw * (0.38 + draught * 0.4),
        fy + fh * 0.44 + wob * 0.5,
      );
      ctx.lineTo(fx + fw * (0.34 + draught * 0.38), fy + fh * 0.5 + wob * 0.3);
      ctx.bezierCurveTo(
        fx + fw * 0.42,
        fy + fh * 0.36,
        fx + fw * 0.27,
        fy + fh * 0.38,
        fx + fw * 0.18,
        grateY - 10,
      );
      ctx.closePath();
      ctx.fillStyle =
        layer === 0
          ? `rgba(249, 115, 22, ${0.32 * draught})`
          : layer === 1
            ? `rgba(251, 191, 36, ${0.36 * draught})`
            : `rgba(255, 247, 210, ${0.42 * draught})`;
      ctx.fill();
    }
    ctx.restore();

    // Sulphur smoke plumes (quarantined high in draught, OR sinking onto iron if fire-bridge broken!)
    for (let s = 0; s < 6; s++) {
      const prog = ((sim.t * 0.35 + s / 6) % 1);
      const sx = sim.wallBroken
        ? fx + fw * (0.16 + prog * 0.42)
        : fx + fw * (0.15 + prog * 0.65);
      const sy = sim.wallBroken
        ? hY - 6 + Math.sin(prog * 8) * 8
        : fy + fh * (0.45 - Math.sin(prog * Math.PI) * 0.18) - prog * (prog > 0.78 ? fh * 0.45 : 0);
      ctx.fillStyle = sim.wallBroken ? 'rgba(234, 179, 8, 0.32)' : 'rgba(148, 163, 184, 0.18)';
      ctx.beginPath();
      ctx.arc(sx, sy, 14 + prog * 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rabble iron stirring bar entering through working-door stopper-hole
    const rabOffset = sim.stirring
      ? (sim.dragRabbleX ? sim.dragRabbleX * 45 : Math.sin(sim.t * 7) * 42)
      : 0;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(hX + hW * 0.48 + rabOffset, hY + 6);
    ctx.lineTo(hX + hW * 0.56, fy + fh * 0.52);
    ctx.lineTo(W * 0.94, fy + fh * 0.55);
    ctx.stroke();

    // Clean Canvas Callouts
    ctx.font = '700 12px Inter, sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('1. PIT COAL GRATE', fx + fw * 0.05, fy + fh * 0.94);
    ctx.fillText(sim.wallBroken ? '2. WALL LOWERED!' : '2. BRICK FIRE-BRIDGE', fx + fw * 0.22, fy + fh * 0.94);
    ctx.fillText('3. CONCAVE SAND HEARTH', hX + hW * 0.16, fy + fh * 0.94);
    ctx.fillText('4. DAMPER FLUE', chX - 8, fy + fh * 0.94);
  }

  function drawStation2(W, H) {
    const v2 = labVideos.s2;
    if (isVideoFrameReady(v2)) {
      if (s2PlayUntil > 0 && v2.currentTime >= s2PlayUntil && !v2.paused) {
        v2.pause();
        s2PlayUntil = -1;
      }
      ctx.fillStyle = '#07090f';
      ctx.fillRect(0, 0, W, H);
      const strikeFlash = sim.hammerAnim > 0 ? Math.sin(sim.hammerAnim * Math.PI) : 0;
      const shakeX = strikeFlash > 0.35 ? (Math.random() - 0.5) * 5 : 0;
      const shakeY = strikeFlash > 0.35 ? (Math.random() - 0.5) * 5 : 0;
      const box = drawCoverMedia(v2, v2.videoWidth, v2.videoHeight, W, H, 1, shakeX, shakeY);
      const slagPct = Math.min(98, Math.round((sim.strikes / 5) * 98));
      drawGlassPill('River Meon Waterwheel & Cam', box.x + box.w * 0.34, box.y + box.h * 0.1, 'rgba(56,189,248,0.6)', '#bae6fd');
      drawGlassPill(`9 cwt Tilt Hammer • Slag Squeezed Out: ${slagPct}%`, box.x + box.w * 0.5, box.y + box.h * 0.91);
      return;
    }
    if (isPlateReady(labPlates.s2_start) && isPlateReady(labPlates.s2_strike)) {
      ctx.fillStyle = '#07090f';
      ctx.fillRect(0, 0, W, H);
      const strikeFlash = sim.hammerAnim > 0 ? Math.sin(sim.hammerAnim * Math.PI) : 0;
      const shakeX = strikeFlash > 0.3 ? (Math.random() - 0.5) * 6 : 0;
      const shakeY = strikeFlash > 0.3 ? (Math.random() - 0.5) * 6 : 0;
      const box = drawCoverPlate(labPlates.s2_start, W, H, 1, shakeX, shakeY);
      const showStrikeMix = strikeFlash > 0.2 ? Math.min(1, strikeFlash * 1.25) : sim.strikes >= 5 ? 0.88 : 0;
      if (showStrikeMix > 0.01) {
        drawCoverPlate(labPlates.s2_strike, W, H, showStrikeMix, shakeX, shakeY);
      }

      // Subtle incandescent pulse on anvil iron
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.22 + Math.sin(sim.t * 4) * 0.06;
      const ag = ctx.createRadialGradient(
        box.x + box.w * 0.51,
        box.y + box.h * 0.57,
        4,
        box.x + box.w * 0.51,
        box.y + box.h * 0.57,
        box.w * 0.14,
      );
      ag.addColorStop(0, `rgba(255, 240, 180, ${pulse})`);
      ag.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = ag;
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.restore();

      const slagPct = Math.min(98, Math.round((sim.strikes / 5) * 98));
      drawGlassPill('River Meon Waterwheel & Cam', box.x + box.w * 0.22, box.y + box.h * 0.1, 'rgba(56,189,248,0.6)', '#bae6fd');
      drawGlassPill(`9 cwt Tilt Hammer • Slag Squeezed Out: ${slagPct}%`, box.x + box.w * 0.52, box.y + box.h * 0.9);
      return;
    }

    ctx.fillStyle = '#090b10';
    ctx.fillRect(0, 0, W, H);

    // Brick workshop background wall
    drawBrickWall(W * 0.04, H * 0.08, W * 0.92, H * 0.76, 51);
    ctx.fillStyle = 'rgba(6, 9, 19, 0.68)';
    ctx.fillRect(W * 0.04, H * 0.08, W * 0.92, H * 0.76);

    // River Meon sluice water channel + animated timber breastshot waterwheel on left
    const wx = W * 0.21;
    const wy = H * 0.48;
    const wr = Math.min(W, H) * 0.24;
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(W * 0.04, H * 0.72, W * 0.34, H * 0.18);
    // Water rush
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const rx = W * 0.06 + ((sim.t * 95 + i * 58) % (W * 0.28));
      ctx.beginPath();
      ctx.moveTo(rx, H * 0.75 + i * 6);
      ctx.lineTo(rx + 26, H * 0.75 + i * 6);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(sim.wheelAngle);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, wr, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * wr, Math.sin(a) * wr);
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.fillRect(Math.cos(a) * (wr - 8) - 6, Math.sin(a) * (wr - 8) - 6, 12, 12);
    }
    // Cam collar lugs driving the oak hammer shaft
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Heavy iron anvil block
    const ax = W * 0.58;
    const ay = H * 0.7;
    ctx.fillStyle = '#334155';
    ctx.fillRect(ax - 70, ay, 140, H * 0.18);
    ctx.fillStyle = '#475569';
    ctx.fillRect(ax - 55, ay - 28, 110, 28);

    // Spongy loop flattening into solid rectangular bloom as strikes increase
    const sq = sim.strikes / 5;
    const bW = 76 + sq * 36;
    const bH = 56 - sq * 26;
    const bg = ctx.createRadialGradient(ax, ay - 28 - bH * 0.5, 4, ax, ay - 28 - bH * 0.5, bW);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.55, '#fbbf24');
    bg.addColorStop(1, '#ea580c');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(ax - bW * 0.5, ay - 28 - bH, bW, bH, 14 - sq * 10);
    ctx.fill();

    // Glassy black slag lumps accumulating on forge floor
    for (let i = 0; i < sim.strikes * 3; i++) {
      const sx = ax - 130 + ((i * 53) % 260);
      const sy = H * 0.85 + (i % 3) * 6;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(sx, sy, 5 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 9 cwt Oak-Helved Tilt Hammer pivoting from left cam post
    const liftAngle = sim.hammerAnim > 0 ? -Math.sin(sim.hammerAnim * Math.PI) * 0.34 : -0.26;
    ctx.save();
    ctx.translate(W * 0.34, H * 0.52);
    ctx.rotate(liftAngle);
    // Massive oak beam
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-10, -14, W * 0.27, 28);
    // Cast iron 9 cwt hammer head
    ctx.fillStyle = '#475569';
    ctx.fillRect(W * 0.21, -24, 54, 72);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(W * 0.21, 38, 54, 10);
    ctx.restore();

    ctx.font = '700 12px Inter, sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('RIVER MEON WATERWHEEL', W * 0.11, H * 0.94);
    ctx.fillText('9 CWT TILT HAMMER', W * 0.38, H * 0.94);
    ctx.fillText('SHINGLING ANVIL & SLAG FLOOR', W * 0.52, H * 0.94);
  }

  function drawStation3(W, H) {
    const v3 = labVideos.s3;
    const videoActive3 = isVideoFrameReady(v3);
    if (videoActive3 || (isPlateReady(labPlates.s3_start) && isPlateReady(labPlates.s3_rolled))) {
      if (videoActive3 && !v3.paused && v3.currentTime >= s3TargetTime - 0.04) {
        v3.pause();
      }
      ctx.fillStyle = '#07090f';
      ctx.fillRect(0, 0, W, H);
      let box;
      if (videoActive3) {
        box = drawCoverMedia(v3, v3.videoWidth, v3.videoHeight, W, H, 1);
      } else {
        const rollMix = sim.rollPass >= 2 ? 1 : sim.rollPass === 1 ? 0.45 : 0;
        box = drawCoverPlate(labPlates.s3_start, W, H, 1);
        if (rollMix > 0.01) {
          drawCoverPlate(labPlates.s3_rolled, W, H, rollMix);
        }
      }

      if (sim.rollAnim > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const sg = ctx.createRadialGradient(
          box.x + box.w * 0.44,
          box.y + box.h * 0.52,
          6,
          box.x + box.w * 0.44,
          box.y + box.h * 0.52,
          box.w * 0.16,
        );
        sg.addColorStop(0, `rgba(255, 235, 165, ${sim.rollAnim * 0.5})`);
        sg.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(box.x, box.y, box.w, box.h);
        ctx.restore();
      }

      // Frosted-glass bottom-right card for 1787 Portsmouth Sledgehammer Trial
      const isNarrowS3 = W < 540;
      const cardScale = Math.min(1, Math.max(0.56, W / 780));
      const baseCardW = 256;
      const baseCardH = 122;
      const cardW = baseCardW * cardScale;
      const cardH = baseCardH * cardScale;
      const cx = W - cardW - (isNarrowS3 ? 8 : 14);
      const cy = H - cardH - (isNarrowS3 ? 8 : 14);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(cardScale, cardScale);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(0, 0, baseCardW, baseCardH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '800 11px Inter, sans-serif';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('1787 PORTSMOUTH DOCKYARD TEST', 14, 20);

      const bx = baseCardW * 0.5;
      const by = 78;
      ctx.fillStyle = '#334155';
      ctx.fillRect(22, by + 12, baseCardW - 44, 10);

      if (!sim.sledgeStruck) {
        ctx.fillStyle = sim.testWrought ? '#f97316' : '#94a3b8';
        ctx.fillRect(bx - 70, by, 140, 12);
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(sim.testWrought ? 'Sample: Cort’s Wrought Iron' : 'Sample: Ordinary Pig Iron', 14, 40);
      } else if (sim.testWrought) {
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - 66, by + 5);
        ctx.quadraticCurveTo(bx, by - 28, bx + 66, by + 5);
        ctx.stroke();
        ctx.font = '800 11px Inter, sans-serif';
        ctx.fillStyle = '#34d399';
        ctx.fillText('BENDS COLD — NO CRACK! (PASSED)', 14, 40);
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.save();
        ctx.translate(bx - 36, by + 2);
        ctx.rotate(-0.22);
        ctx.fillRect(-36, -6, 68, 12);
        ctx.restore();
        ctx.save();
        ctx.translate(bx + 36, by + 2);
        ctx.rotate(0.24);
        ctx.fillRect(-32, -6, 68, 12);
        ctx.restore();
        ctx.font = '800 11px Inter, sans-serif';
        ctx.fillStyle = '#f87171';
        ctx.fillText('SHATTERED LIKE GLASS!', 14, 40);
      }

      if (sim.sledgeAnim > 0) {
        ctx.save();
        ctx.translate(bx + 26, by - 46);
        ctx.rotate(-0.9 + (1 - sim.sledgeAnim) * 1.1);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-4, 0, 8, 48);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-14, 42, 28, 13);
        ctx.restore();
      }
      ctx.restore();

      // 200x Grain View Magnifying Glass (Top-Right)
      if (sim.loupe) {
        const lr = Math.min(W, H) * (isNarrowS3 ? 0.135 : 0.175);
        const lx = W - lr - (isNarrowS3 ? 16 : 24);
        const ly = lr + (isNarrowS3 ? 10 : 20);
        ctx.save();
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.clip();
        if (sim.testWrought) {
          for (let i = 0; i < 30; i++) {
            const yy = ly - lr + (i / 30) * lr * 2;
            ctx.strokeStyle = i % 3 === 0 ? '#fbbf24' : '#cbd5e1';
            ctx.lineWidth = i % 3 === 0 ? 1.6 : 2.3;
            ctx.beginPath();
            ctx.moveTo(lx - lr, yy);
            ctx.bezierCurveTo(lx - lr * 0.3, yy + Math.sin(i) * 4, lx + lr * 0.3, yy - Math.sin(i) * 4, lx + lr, yy);
            ctx.stroke();
          }
        } else {
          for (let i = 0; i < 26; i++) {
            const rx = lx - lr * 0.7 + ((i * 37) % (lr * 1.4));
            const ry = ly - lr * 0.7 + ((i * 53) % (lr * 1.4));
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx + (i % 2 ? 1 : -1) * 24, ry + 12);
            ctx.stroke();
          }
        }
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = isNarrowS3 ? 2.5 : 3.5;
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.stroke();
        drawGlassPill(
          sim.testWrought ? '200× Wrought: Tough Fibres' : '200× Pig Iron: Brittle Flakes',
          lx,
          ly + lr + (isNarrowS3 ? 11 : 14),
          sim.testWrought ? '#34d399' : '#f87171',
        );
        ctx.restore();
      }

      drawGlassPill(
        isNarrowS3 ? 'Jan 1783 Grooved Rollers (15× Faster)' : 'Jan 1783 Collared & Grooved Rollers (15× Faster)',
        box.x + box.w * 0.32,
        box.y + box.h * 0.92,
      );
      return;
    }

    ctx.fillStyle = '#090b10';
    ctx.fillRect(0, 0, W, H);

    // Twin Collared & Grooved Rolling Stand (modeled after J. Pass 1826 / Cort 1783)
    const cx = W * 0.36;
    const cy = H * 0.44;
    const standW = W * 0.5;
    // Housing pillars
    ctx.fillStyle = '#334155';
    ctx.fillRect(cx - standW * 0.46, cy - 110, 26, 210);
    ctx.fillRect(cx + standW * 0.42, cy - 110, 26, 210);

    // Top and bottom grooved cylinders
    const grooveCount = 3;
    const cylW = standW * 0.82;
    const cylX = cx - cylW * 0.5;
    const rotPulse = Math.sin(sim.t * 8 + sim.rollAnim * 12) * 0.15;

    for (const [ry, dir] of [[cy - 34, 1], [cy + 34, -1]]) {
      const grad = ctx.createLinearGradient(0, ry - 26, 0, ry + 26);
      grad.addColorStop(0, '#1e293b');
      grad.addColorStop(0.4, `rgb(${95 + Math.round(rotPulse * 30)}, 105, 120)`);
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(cylX, ry - 24, cylW, 48);

      // Stepped grooves
      for (let g = 0; g < grooveCount; g++) {
        const gx = cylX + (g + 0.5) * (cylW / grooveCount);
        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.arc(gx, dir > 0 ? ry + 24 : ry - 24, 22 - g * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Hot bloom shooting through active groove
    const passIdx = Math.max(1, sim.rollPass);
    const activeGX = cylX + (passIdx - 0.5) * (cylW / grooveCount);
    const barThick = 24 - passIdx * 5;
    const barLen = 110 + passIdx * 65 + (1 - sim.rollAnim) * 40;
    const bg = ctx.createLinearGradient(activeGX, cy - barThick, activeGX, cy + barThick);
    bg.addColorStop(0, '#fbbf24');
    bg.addColorStop(0.5, '#ffffff');
    bg.addColorStop(1, '#ea580c');
    ctx.fillStyle = bg;
    ctx.fillRect(activeGX - 14, cy - barThick * 0.5, Math.min(W * 0.35, barLen), barThick);

    // 1787 Portsmouth Dockyard Sledgehammer Test Bench (Bottom-Right)
    const tx = W * 0.78;
    const ty = H * 0.72;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(tx - 120, ty, 240, 22);

    ctx.font = '800 12px Inter, sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('1787 PORTSMOUTH TRIAL', tx - 86, ty - 95);

    if (!sim.sledgeStruck) {
      ctx.fillStyle = sim.testWrought ? '#f97316' : '#94a3b8';
      ctx.fillRect(tx - 90, ty - 14, 180, 14);
    } else if (sim.testWrought) {
      // Wrought iron bends into tough curve without breaking!
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx - 85, ty - 8);
      ctx.quadraticCurveTo(tx, ty - 48, tx + 85, ty - 8);
      ctx.stroke();
      ctx.fillStyle = '#34d399';
      ctx.fillText('BENDS COLD — NO CRACK!', tx - 84, ty - 60);
    } else {
      // Ordinary brittle pig iron snaps cleanly in two!
      ctx.fillStyle = '#94a3b8';
      ctx.save();
      ctx.translate(tx - 48, ty - 12);
      ctx.rotate(-0.22);
      ctx.fillRect(-45, -7, 85, 14);
      ctx.restore();
      ctx.save();
      ctx.translate(tx + 48, ty - 12);
      ctx.rotate(0.24);
      ctx.fillRect(-40, -7, 85, 14);
      ctx.restore();
      ctx.fillStyle = '#f87171';
      ctx.fillText('SHATTERED LIKE GLASS!', tx - 80, ty - 60);
    }

    // Sledgehammer animation
    if (sim.sledgeAnim > 0) {
      ctx.save();
      ctx.translate(tx + 30, ty - 80);
      ctx.rotate(-0.9 + (1 - sim.sledgeAnim) * 1.1);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-6, 0, 10, 68);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-20, 58, 38, 18);
      ctx.restore();
    }

    // 200x Metallurgical Microscope Loupe Overlay
    if (sim.loupe) {
      const lx = W * 0.8;
      const ly = H * 0.28;
      const lr = Math.min(W, H) * 0.19;
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.clip();

      if (sim.testWrought) {
        // Silky stretched silicate glass threads (250,000/sq in)
        for (let i = 0; i < 34; i++) {
          const yy = ly - lr + (i / 34) * lr * 2;
          ctx.strokeStyle = i % 3 === 0 ? '#fbbf24' : '#cbd5e1';
          ctx.lineWidth = i % 3 === 0 ? 1.8 : 2.6;
          ctx.beginPath();
          ctx.moveTo(lx - lr, yy);
          ctx.bezierCurveTo(lx - lr * 0.3, yy + Math.sin(i) * 5, lx + lr * 0.3, yy - Math.sin(i) * 5, lx + lr, yy);
          ctx.stroke();
        }
      } else {
        // Jagged brittle carbon graphite flakes
        for (let i = 0; i < 28; i++) {
          const rx = lx - lr * 0.7 + ((i * 37) % (lr * 1.4));
          const ry = ly - lr * 0.7 + ((i * 53) % (lr * 1.4));
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + ((i % 2 ? 1 : -1) * 26), ry + 14);
          ctx.stroke();
        }
      }
      ctx.restore();

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '800 11px Inter, sans-serif';
      ctx.fillStyle = '#fef3c7';
      ctx.fillText(
        sim.testWrought ? '200× WROUGHT: TOUGH FIBRES' : '200× PIG IRON: BRITTLE FLAKES',
        lx - 86,
        ly + lr + 18,
      );
    }

    ctx.font = '700 12px Inter, sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('1783 GROOVED ROLLING MILL (15× FASTER)', W * 0.14, H * 0.94);
  }

  let rafId = 0;
  let lastAutoHammer = 0;

  function renderFrame() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.max(320, rect.width || 640);
    const H = Math.max(200, rect.height || 360);
    const targetW = Math.round(W * dpr);
    const targetH = Math.round(H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    sim.t += 0.016;
    sim.wheelAngle += 0.022;

    if (sim.station === 1 && sim.stirring && !sim.wallBroken && sim.damper >= 40) {
      const prev = sim.puddleProgress;
      sim.puddleProgress = Math.min(1, sim.puddleProgress + 0.0055);
      if (Math.random() < 0.35) {
        spawnParticles(W * 0.5, H * 0.58, 2, 'spark');
      }
      if (Math.floor(prev * 6) !== Math.floor(sim.puddleProgress * 6) || sim.puddleProgress === 1) {
        syncLabDeckUI();
      }
    }

    if (sim.hammerAnim > 0) sim.hammerAnim = Math.max(0, sim.hammerAnim - 0.045);
    if (sim.rollAnim > 0) sim.rollAnim = Math.max(0, sim.rollAnim - 0.03);
    if (sim.sledgeAnim > 0) sim.sledgeAnim = Math.max(0, sim.sledgeAnim - 0.055);

    if (sim.station === 2 && sim.autoHammer && sim.strikes < 5 && sim.t - lastAutoHammer > 0.95) {
      lastAutoHammer = sim.t;
      triggerHammerStrike();
    }

    if (sim.station === 1) drawStation1(W, H);
    else if (sim.station === 2) drawStation2(W, H);
    else drawStation3(W, H);

    // Update & render sparks / molten slag drops
    for (let i = sim.particles.length - 1; i >= 0; i--) {
      const pt = sim.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.18;
      pt.life -= pt.decay;
      if (pt.life <= 0) {
        sim.particles.splice(i, 1);
        continue;
      }
      ctx.fillStyle =
        pt.kind === 'slag'
          ? `rgba(234, 88, 12, ${pt.life})`
          : `rgba(254, 240, 138, ${pt.life})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * pt.life, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    rafId = requestAnimationFrame(renderFrame);
  }
  rafId = requestAnimationFrame(renderFrame);

  // Tab switching
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.flTab;
      tabBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      panelFilm.classList.toggle('is-active', target === 'film');
      panelLab.classList.toggle('is-active', target === 'lab');
      if (target === 'lab' && !video.paused) video.pause();
      if (target === 'film') ambientAudio.disable();
      syncLabDeckUI();
    });
  });

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (lightbox.classList.contains('is-open')) {
        e.preventDefault();
        lightbox.classList.remove('is-open');
        return;
      }
      if (shell.classList.contains('is-cinema')) {
        e.preventDefault();
        shell.classList.remove('is-cinema');
        return;
      }
      closeModal();
    } else if (e.code === 'Space' && panelFilm.classList.contains('is-active')) {
      e.preventDefault();
      toggleFilmPlay();
    }
  };

  function closeModal() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('mouseup', stopStir);
    window.removeEventListener('touchend', stopStir);
    window.removeEventListener('pointerup', stopStir);
    cancelAnimationFrame(rafId);
    ambientAudio.destroy();
    try {
      video.pause();
      labVideos.s2.pause();
      labVideos.s2.removeAttribute('src');
      labVideos.s2.load();
      labVideos.s3.pause();
      labVideos.s3.removeAttribute('src');
      labVideos.s3.load();
    } catch (_) {}
    if (dialog.open) dialog.close();
    dialog.remove();
    if (activeModalCleanup === closeModal) activeModalCleanup = null;
  }

  activeModalCleanup = closeModal;
  window.addEventListener('keydown', onKeyDown);
  closeBtn.addEventListener('click', closeModal);
  syncLabDeckUI();
}

if (typeof window !== 'undefined') {
  window.openFuntley1784Lab = openFuntley1784Lab;
}
