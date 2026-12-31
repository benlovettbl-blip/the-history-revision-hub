/**
 * Key Figure Exam Dossier ("Who's Who") Audio Companion Player
 * HistoryStep (historystep.co.uk)
 *
 * Powers BOTH:
 *  - Amazon Full-Colour Book QR deep-links: `?unit=<id>&whoswho=1` (Figures 1–8), `=2` (Figures 9–16), `=all`
 *  - Direct web app launch inside Key Individuals view ("Who's Who Audio (16)")
 *
 * Mobile-first (<dialog>, 390px zero horizontal overflow, >= 44px touch targets):
 *  - Play All 8 / Play All 16 continuous playlist
 *  - 0.85x / 1x / 1.15x speed toggle
 *  - "Hide Facts · Test Me" active-recall blur toggle with per-card reveal
 *  - Live sentence-sync captions driven by Whisper timings
 *  - R2 CDN audio resolution via getAssetUrl() + iOS playback unlock + Global Audio Collision Guard
 */

import { getAssetUrl } from './assets.js';
import {
  primeAudioElementForIos,
  tryConfigureIosPlaybackSession,
} from './ios_audio_unlock.js';

export const UNITS_WITH_WHOS_WHO_AUDIO = new Set([
  // Edexcel GCSE 1HI0 (17/17)
  'cme_new',
  'gcse_cold_war',
  'edexcel_medicine',
  'eee',
  'weimar_nazi_germany',
  'crime_punishment',
  'anglo_saxon_norman',
  'american_west',
  'usa',
  'henry_viii_ministers',
  'richard_and_john',
  'migrants_britain',
  'warfare_british_society',
  'russia_soviet_union',
  'maos_china',
  'spain_new_world',
  'british_america',
  // AQA GCSE 8145 (11/11)
  'aqa_germany',
  'aqa_health_people',
  'aqa_conflict_interwar',
  'aqa_elizabethan_england',
  'aqa_norman_england',
  'aqa_cold_war',
  'aqa_power_people',
  'aqa_america_opportunity',
  'aqa_conflict_ww1',
  'aqa_conflict_asia',
  'aqa_migration_empires',
]);

const STYLE_ID = 'hs-whos-who-player-styles';
const DIALOG_ID = 'hs-whos-who-dialog';
const SPEEDS = [0.85, 1, 1.15];
const KT_COLOURS = {
  1: '#0f766e',
  2: '#1d4ed8',
  3: '#9a3412',
  4: '#6d28d9',
};

const manifestCache = new Map();
let activeAudio = null;
let activeState = null;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtSec(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

function initialsOf(name) {
  const parts = String(name || '')
    .replace(/\([^)]*\)/g, '')
    .trim()
    .split(/\s+/)
    .filter((w) => w && !/^(the|of|de|von|al|ibn|king|queen|prince|sir|lord|pope|earl|duke|tsar|saint|st\.?)$/i.test(w));
  const picked = parts.length ? parts : String(name || '??').trim().split(/\s+/);
  return ((picked[0]?.[0] || '') + (picked[picked.length - 1]?.[0] || '')).toUpperCase().slice(0, 2) || 'HS';
}

function stopOtherAudio() {
  if (typeof window === 'undefined') return;
  try {
    if (window.speechSynthesis?.speaking) window.speechSynthesis.cancel();
  } catch (_) {}
  try {
    document.querySelectorAll('audio').forEach((el) => {
      if (el !== activeAudio && !el.paused) el.pause();
    });
  } catch (_) {}
  for (const k of ['currentNarrativeAudio', '_activeStudioAudio', '__hrhCurrentAudio', '__hrhActiveTourAudio']) {
    const a = window[k];
    if (a && a !== activeAudio && typeof a.pause === 'function') {
      try {
        a.pause();
      } catch (_) {}
    }
  }
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #${DIALOG_ID} {
      border: 0;
      padding: 0;
      margin: auto;
      width: min(940px, 100vw);
      max-width: 100vw;
      height: min(92vh, 920px);
      max-height: 100dvh;
      border-radius: 16px;
      background: #f8fafc;
      color: #0f172a;
      box-shadow: 0 24px 64px rgba(2, 6, 23, 0.45);
      overflow: hidden;
      display: none;
      flex-direction: column;
      font-family: inherit;
    }
    #${DIALOG_ID}[open] { display: flex; }
    #${DIALOG_ID}::backdrop { background: rgba(7, 11, 20, 0.72); backdrop-filter: blur(4px); }
    @media (max-width: 640px) {
      #${DIALOG_ID} {
        width: 100vw;
        height: 100dvh;
        border-radius: 0;
      }
    }
    .hww-hdr {
      background: linear-gradient(135deg, #0b1628 0%, #162a4a 100%);
      color: #f8fafc;
      padding: 14px 16px 12px;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 2px solid #d97706;
    }
    .hww-eyebrow {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #fbbf24;
      margin-bottom: 2px;
    }
    .hww-title {
      font-size: 18px;
      font-weight: 800;
      line-height: 1.2;
      margin: 0;
      color: #ffffff;
    }
    .hww-close {
      min-width: 44px;
      min-height: 44px;
      border-radius: 10px;
      border: 1px solid rgba(255,255,255,0.28);
      background: rgba(255,255,255,0.1);
      color: #fff;
      font-size: 18px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .hww-close:hover { background: rgba(255,255,255,0.2); }
    .hww-toolbar {
      background: #ffffff;
      border-bottom: 1px solid #e2e8f0;
      padding: 10px 14px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .hww-tabs, .hww-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .hww-tab, .hww-btn {
      min-height: 40px;
      padding: 0 12px;
      border-radius: 10px;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      color: #0f172a;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }
    .hww-tab.active {
      background: #0f172a;
      border-color: #0f172a;
      color: #ffffff;
    }
    .hww-btn-primary {
      background: #b45309;
      border-color: #92400e;
      color: #ffffff;
    }
    .hww-btn-primary:hover { background: #92400e; }
    .hww-btn.active {
      background: #fef3c7;
      border-color: #d97706;
      color: #78350f;
    }
    .hww-scroll {
      flex: 1 1 auto;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 14px;
      -webkit-overflow-scrolling: touch;
    }
    .hww-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr));
      gap: 12px;
    }
    .hww-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-top: 4px solid var(--ww-accent, #0f766e);
      border-radius: 12px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .hww-card.playing {
      border-color: #d97706;
      box-shadow: 0 0 0 2px rgba(217, 119, 6, 0.25), 0 6px 18px rgba(15, 23, 42, 0.1);
    }
    .hww-card-top {
      display: grid;
      grid-template-columns: 74px minmax(0, 1fr);
      gap: 12px;
      align-items: start;
    }
    .hww-img {
      width: 74px;
      height: 88px;
      border-radius: 8px;
      object-fit: cover;
      object-position: center 18%;
      border: 1px solid #cbd5e1;
      background: #e2e8f0;
      display: block;
    }
    .hww-monogram {
      width: 74px;
      height: 88px;
      border-radius: 8px;
      background: linear-gradient(135deg, #0f172a, #1e3a5f);
      color: #fbbf24;
      font-weight: 800;
      font-size: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #334155;
    }
    .hww-num {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--ww-accent, #0f766e);
      margin-bottom: 2px;
    }
    .hww-name {
      font-size: 16px;
      font-weight: 800;
      line-height: 1.22;
      color: #0f172a;
      margin: 0 0 3px;
    }
    .hww-meta {
      font-size: 12px;
      font-weight: 600;
      color: #475569;
      line-height: 1.3;
    }
    .hww-facts-wrap {
      position: relative;
      border-radius: 8px;
      padding: 6px 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
    }
    .hww-facts {
      margin: 0;
      padding-left: 16px;
      font-size: 13px;
      line-height: 1.45;
      color: #1e293b;
    }
    .hww-facts li { margin-bottom: 3px; }
    .hww-facts-wrap.hidden-facts .hww-facts {
      filter: blur(6px);
      user-select: none;
      opacity: 0.45;
    }
    .hww-reveal-btn {
      display: none;
      position: absolute;
      inset: 0;
      margin: auto;
      width: fit-content;
      height: fit-content;
      min-height: 36px;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid #b45309;
      background: #fffbeb;
      color: #78350f;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 2px 8px rgba(0,0,0,0.12);
    }
    .hww-facts-wrap.hidden-facts .hww-reveal-btn { display: inline-flex; align-items: center; gap: 5px; }
    .hww-contrast {
      background: #fffbeb;
      border-left: 3px solid #d97706;
      border-radius: 6px;
      padding: 7px 10px;
      font-size: 12.5px;
      line-height: 1.42;
      color: #78350f;
    }
    .hww-card-foot {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .hww-play {
      min-height: 44px;
      padding: 0 14px;
      border-radius: 10px;
      border: 0;
      background: #0f172a;
      color: #ffffff;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }
    .hww-card.playing .hww-play { background: #b45309; }
    .hww-dur {
      font-size: 12px;
      font-weight: 700;
      color: #64748b;
      text-align: right;
    }
    .hww-caption-bar {
      background: #0b1628;
      color: #f8fafc;
      padding: 10px 14px;
      border-top: 2px solid #d97706;
      display: none;
      flex-direction: column;
      gap: 6px;
    }
    .hww-caption-bar.visible { display: flex; }
    .hww-cap-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 12px;
      color: #fbbf24;
      font-weight: 700;
    }
    .hww-cap-text {
      font-size: 14px;
      line-height: 1.4;
      color: #ffffff;
      min-height: 20px;
    }
    .hww-prog-track {
      width: 100%;
      height: 6px;
      border-radius: 999px;
      background: rgba(255,255,255,0.2);
      overflow: hidden;
      cursor: pointer;
    }
    .hww-prog-fill {
      height: 100%;
      width: 0%;
      background: #fbbf24;
      transition: width 0.12s linear;
    }
    .hww-empty {
      text-align: center;
      padding: 36px 20px;
      color: #475569;
      font-size: 14px;
    }
  `;
  document.head.appendChild(style);
}

async function fetchManifest(unitId) {
  if (manifestCache.has(unitId)) return manifestCache.get(unitId);
  const res = await fetch(getAssetUrl(`/data/whos_who_audio/${encodeURIComponent(unitId)}.json`));
  if (!res.ok) throw new Error(`No Who's Who audio manifest for ${unitId} (${res.status})`);
  const json = await res.json();
  manifestCache.set(unitId, json);
  return json;
}

function getVisibleFigures(manifest, activeSet) {
  const all = manifest?.figures || [];
  if (activeSet === '1') return all.slice(0, 8);
  if (activeSet === '2') return all.slice(8, 16);
  return all;
}

function pickCaption(figure, currentTime) {
  const timings = Array.isArray(figure?.timings) ? figure.timings : [];
  if (!timings.length) return '';
  for (let i = 0; i < timings.length; i++) {
    const t = timings[i];
    const start = Number(t.start ?? t.startTime ?? 0);
    const end = Number(t.end ?? t.endTime ?? (i + 1 < timings.length ? timings[i + 1].start : 999));
    if (currentTime >= start && currentTime <= end) {
      return String(t.text || t.sentence || '').trim();
    }
  }
  return '';
}

function teardownAudio() {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch (_) {}
    if (typeof window !== 'undefined' && window.__hrhCurrentAudio === activeAudio) {
      window.__hrhCurrentAudio = null;
    }
    activeAudio = null;
  }
}

export async function openWhosWhoAudioPlayer(unitId, initialSet = '1') {
  const cleanUnit = String(unitId || '').trim();
  if (!cleanUnit) return;
  injectStyles();

  let dialog = document.getElementById(DIALOG_ID);
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = DIALOG_ID;
    document.body.appendChild(dialog);
  }

  dialog.innerHTML = `<div class="hww-hdr"><div><div class="hww-eyebrow">Key Figure Audio Dossiers</div><h2 class="hww-title">Loading…</h2></div><button type="button" class="hww-close" aria-label="Close">×</button></div><div class="hww-empty">Loading portraits &amp; audio…</div>`;
  dialog.querySelector('.hww-close')?.addEventListener('click', () => {
    teardownAudio();
    dialog.close();
  });
  if (!dialog.open) dialog.showModal();

  let manifest;
  try {
    manifest = await fetchManifest(cleanUnit);
  } catch (err) {
    dialog.querySelector('.hww-empty').textContent = `Could not load Who’s Who audio for this unit yet.`;
    return;
  }

  const normalizedSet = initialSet === '2' || initialSet === 'all' ? initialSet : '1';
  activeState = {
    unitId: cleanUnit,
    manifest,
    activeSet: normalizedSet,
    speedIdx: 1,
    testMe: false,
    revealedSlugs: new Set(),
    playingSlug: null,
    playQueue: [],
    isPlaying: false,
  };

  dialog.oncancel = (e) => {
    e.preventDefault();
    teardownAudio();
    activeState.playingSlug = null;
    activeState.playQueue = [];
    activeState.isPlaying = false;
    dialog.close();
  };

  const render = () => {
    const st = activeState;
    const figs = getVisibleFigures(st.manifest, st.activeSet);
    const totalSec = figs.reduce((sum, f) => sum + (Number(f.durationSec) || 0), 0);
    const setLabel = st.activeSet === 'all' ? 'All 16' : st.activeSet === '2' ? '8 (9–16)' : '8 (1–8)';
    const curFig = st.playingSlug ? st.manifest.figures.find((f) => f.slug === st.playingSlug) : null;

    dialog.innerHTML = `
      <div class="hww-hdr">
        <div style="min-width:0;">
          <div class="hww-eyebrow">${esc(st.manifest.board || 'GCSE')} · Who’s Who Audio Dossiers</div>
          <h2 class="hww-title">${esc(st.manifest.title || st.unitId)}</h2>
        </div>
        <button type="button" class="hww-close" data-hww-close aria-label="Close Who’s Who Audio">×</button>
      </div>
      <div class="hww-toolbar">
        <div class="hww-tabs" role="tablist" aria-label="Figure sets">
          <button type="button" class="hww-tab ${st.activeSet === '1' ? 'active' : ''}" data-hww-set="1">${esc(st.manifest.setLabels?.[0] || 'Figures 1–8')}</button>
          <button type="button" class="hww-tab ${st.activeSet === '2' ? 'active' : ''}" data-hww-set="2">${esc(st.manifest.setLabels?.[1] || 'Figures 9–16')}</button>
          <button type="button" class="hww-tab ${st.activeSet === 'all' ? 'active' : ''}" data-hww-set="all">All 16</button>
        </div>
        <div class="hww-actions">
          <button type="button" class="hww-btn hww-btn-primary" data-hww-playall>
            <i class="fa-solid ${st.playQueue.length && st.isPlaying ? 'fa-stop' : 'fa-play'}"></i>
            ${st.playQueue.length && st.isPlaying ? 'Stop Playlist' : `Play All ${setLabel} (${fmtSec(totalSec)})`}
          </button>
          <button type="button" class="hww-btn" data-hww-speed title="Change playback speed">${SPEEDS[st.speedIdx]}×</button>
          <button type="button" class="hww-btn ${st.testMe ? 'active' : ''}" data-hww-testme>
            <i class="fa-solid ${st.testMe ? 'fa-eye' : 'fa-eye-slash'}"></i>
            ${st.testMe ? 'Show Facts' : 'Hide Facts · Test Me'}
          </button>
        </div>
      </div>
      <div class="hww-scroll">
        <div class="hww-grid">
          ${figs
            .map((f) => {
              const accent = KT_COLOURS[f.ktNum] || '#0f766e';
              const isCardPlaying = st.playingSlug === f.slug && st.isPlaying;
              const isHidden = st.testMe && !st.revealedSlugs.has(f.slug);
              const mediaHtml = f.image
                ? `<img class="hww-img" src="${esc(getAssetUrl(f.image))}" alt="${esc(f.name)}" loading="lazy" onerror="this.outerHTML='<div class=&quot;hww-monogram&quot;>${esc(initialsOf(f.name))}</div>'">`
                : `<div class="hww-monogram" aria-hidden="true">${esc(initialsOf(f.name))}</div>`;
              return `
                <article class="hww-card ${isCardPlaying ? 'playing' : ''}" data-hww-card="${esc(f.slug)}" style="--ww-accent:${accent};">
                  <div class="hww-card-top">
                    ${mediaHtml}
                    <div style="min-width:0;">
                      <div class="hww-num">Figure ${esc(f.num)}</div>
                      <h3 class="hww-name">${esc(f.name)}</h3>
                      <div class="hww-meta">${esc(f.role)} · ${esc(f.dates)}</div>
                    </div>
                  </div>
                  <div class="hww-facts-wrap ${isHidden ? 'hidden-facts' : ''}">
                    <ul class="hww-facts">${(f.facts || []).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
                    <button type="button" class="hww-reveal-btn" data-hww-reveal="${esc(f.slug)}"><i class="fa-solid fa-eye"></i> Reveal to check</button>
                  </div>
                  <div class="hww-contrast"><strong>Don’t mix up:</strong> ${esc(f.dontMixUp)}</div>
                  <div class="hww-card-foot">
                    <button type="button" class="hww-play" data-hww-play="${esc(f.slug)}">
                      <i class="fa-solid ${isCardPlaying ? 'fa-pause' : 'fa-play'}"></i>
                      ${isCardPlaying ? 'Pause' : 'Listen'} (${fmtSec(f.durationSec)})
                    </button>
                    <div class="hww-dur">${esc(f.voiceLabel || 'Studio Historian')}</div>
                  </div>
                </article>`;
            })
            .join('')}
        </div>
      </div>
      <div class="hww-caption-bar ${curFig ? 'visible' : ''}" data-hww-capbar>
        <div class="hww-cap-top">
          <span data-hww-captitle>${curFig ? `Now Playing: ${esc(curFig.num)}. ${esc(curFig.name)}` : ''}</span>
          <span data-hww-captime>0:00 / ${curFig ? fmtSec(curFig.durationSec) : '0:00'}</span>
        </div>
        <div class="hww-prog-track" data-hww-seek><div class="hww-prog-fill" data-hww-fill></div></div>
        <div class="hww-cap-text" data-hww-captext></div>
      </div>
    `;

    dialog.querySelector('[data-hww-close]')?.addEventListener('click', () => {
      teardownAudio();
      st.isPlaying = false;
      st.playQueue = [];
      dialog.close();
    });
    dialog.querySelectorAll('[data-hww-set]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.activeSet = btn.dataset.hwwSet;
        render();
      });
    });
    dialog.querySelector('[data-hww-speed]')?.addEventListener('click', () => {
      st.speedIdx = (st.speedIdx + 1) % SPEEDS.length;
      if (activeAudio) activeAudio.playbackRate = SPEEDS[st.speedIdx];
      render();
    });
    dialog.querySelector('[data-hww-testme]')?.addEventListener('click', () => {
      st.testMe = !st.testMe;
      if (!st.testMe) st.revealedSlugs.clear();
      render();
    });
    dialog.querySelectorAll('[data-hww-reveal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.revealedSlugs.add(btn.dataset.hwwReveal);
        render();
      });
    });
    dialog.querySelectorAll('[data-hww-play]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slug = btn.dataset.hwwPlay;
        st.playQueue = [];
        if (st.playingSlug === slug && activeAudio && !activeAudio.paused) {
          activeAudio.pause();
          st.isPlaying = false;
          render();
          return;
        }
        if (st.playingSlug === slug && activeAudio && activeAudio.paused && activeAudio.currentTime > 0) {
          stopOtherAudio();
          activeAudio.play().catch(() => {});
          st.isPlaying = true;
          render();
          return;
        }
        playFigure(slug);
      });
    });
    dialog.querySelector('[data-hww-playall]')?.addEventListener('click', () => {
      if (st.playQueue.length && st.isPlaying) {
        teardownAudio();
        st.playQueue = [];
        st.isPlaying = false;
        st.playingSlug = null;
        render();
        return;
      }
      const list = getVisibleFigures(st.manifest, st.activeSet).map((f) => f.slug);
      if (!list.length) return;
      st.playQueue = list.slice(1);
      playFigure(list[0]);
    });
    dialog.querySelector('[data-hww-seek]')?.addEventListener('click', (e) => {
      if (!activeAudio || !activeAudio.duration) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      activeAudio.currentTime = frac * activeAudio.duration;
    });
  };

  const playFigure = (slug) => {
    const st = activeState;
    const fig = st.manifest.figures.find((f) => f.slug === slug);
    if (!fig) return;
    stopOtherAudio();
    teardownAudio();
    tryConfigureIosPlaybackSession();

    const audio = new Audio(getAssetUrl(fig.audioUrl));
    audio.playbackRate = SPEEDS[st.speedIdx];
    primeAudioElementForIos(audio);
    activeAudio = audio;
    window.__hrhCurrentAudio = audio;
    st.playingSlug = slug;
    st.isPlaying = true;
    render();

    const cardEl = dialog.querySelector(`[data-hww-card="${slug}"]`);
    if (cardEl) cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    audio.addEventListener('timeupdate', () => {
      const fill = dialog.querySelector('[data-hww-fill]');
      const tm = dialog.querySelector('[data-hww-captime]');
      const cap = dialog.querySelector('[data-hww-captext]');
      const dur = audio.duration || fig.durationSec || 1;
      if (fill) fill.style.width = `${Math.min(100, (audio.currentTime / dur) * 100)}%`;
      if (tm) tm.textContent = `${fmtSec(audio.currentTime)} / ${fmtSec(dur)}`;
      if (cap) {
        const line = pickCaption(fig, audio.currentTime);
        if (line) cap.textContent = line;
      }
    });
    audio.addEventListener('ended', () => {
      if (st.playQueue.length > 0) {
        const nextSlug = st.playQueue.shift();
        playFigure(nextSlug);
      } else {
        st.isPlaying = false;
        render();
      }
    });
    audio.addEventListener('error', () => {
      st.isPlaying = false;
      render();
    });
    audio.play().catch(() => {
      st.isPlaying = false;
      render();
    });
  };

  render();
}
