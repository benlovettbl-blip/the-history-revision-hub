/**
 * The History Revision Hub — Live Workbook Thinking Lab Engine ("Desmos Classroom for History")
 * 100% Aligned 1-to-1 with Next-Gen Pupil Workbook Recto Deep-Thinking Archetypes:
 *   1. causal_pie              — Live Class Causal Pie Chart + Automatic Outlier Debate Detector
 *   2. living_graph            — 28-Curve "Spaghetti-to-Consensus" Tension Overlay + Point-of-No-Return Heatmap
 *   3. historiography_spectrum — Dual-Historian Phrase Triage + 0–10 Judgement Bar & Mind-Changers
 *   4. weighing_pyramid        — 6-Driver Priority Pyramid Consensus Heatmap
 *   5. map_and_source          — Atlantic Route Matcher + Live Primary Source Clause Heat-Highlighter
 *   6. paradox_milestone_essay — Revolutionary Paradox & Milestone Essay Balance Bar
 *   7. myth_reality_capstone   — 3-Myth Factual Refutation Consensus + Capstone Verdict Bar
 *
 * Strictly Zero Logins, Zero PII, and Zero Free-Text (100% Callsign + Structured Judgements).
 */

import { getScopedChessEndpoint } from './engine/staff_auth.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import { MASTER_HISTORICAL_CALLSIGNS, getCallsignsForUnit } from './data/historical_callsigns.js';

const BASE_SYNC_URL =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'https://historyrevisionhub.co.uk/api/chess_sync'
    : '/api/chess_sync';

export const THINKING_LAB_CALLSIGNS = MASTER_HISTORICAL_CALLSIGNS;

const ARCHETYPE_BADGES = {
  causal_pie: { icon: '🥧', name: 'Causal Pie Lab', codePrefix: 'BENGAL' },
  map_and_source: { icon: '🔍', name: 'Map & Forensic Source Lab', codePrefix: 'ZONG' },
  historiography_spectrum: { icon: '⚖️', name: 'Clash of Historians Lab', codePrefix: 'MAROON' },
  living_graph: { icon: '📈', name: 'Living Tension Graph Lab', codePrefix: 'BOSTON' },
  paradox_milestone_essay: { icon: '🗽', name: 'Paradox & Essay Weighing Lab', codePrefix: 'YORK' },
  weighing_pyramid: { icon: '🔺', name: 'Priority Pyramid Lab', codePrefix: 'HAITI' },
  myth_reality_capstone: { icon: '🛡️', name: 'Myth-Buster Capstone Lab', codePrefix: 'FREEDOM' },
};

const PIE_COLORS = ['#f59e0b', '#38bdf8', '#10b981', '#a855f7'];

// Curated structured options for Map/Source & Myth Refutation so zero free-text is ever needed
const MAP_CARGO_OPTIONS = [
  'Guns, textiles, iron bars & copper (shipped south from Britain)',
  'Captive Africans forced across the Atlantic Middle Passage',
  'Enslaved-grown sugar, rum, tobacco & cotton shipped to Britain',
];

const MYTH_KILLER_PROOFS = [
  [
    '1807 only banned slave ships — 700,000 remained enslaved until Sam Sharpe’s 60,000-strong 1831 Baptist War forced Westminster’s hand',
    'King George III personally signed a binding royal proclamation abolishing every British Caribbean sugar plantation back in July 1776',
    'Rising wholesale sugar prices in London coffee houses convinced West Indian planters to free all enslaved people voluntarily in 1808',
  ],
  [
    '1834 forced formerly enslaved people into unpaid 40+ hour "Apprenticeship" & brutal treadmills exposed by James Williams until 1838',
    'Every Caribbean sugar plantation immediately closed its gates and began paying full equal daily wages to freed families on 2 August 1834',
    'The British Apprenticeship system only lasted for two brief weeks in Jamaica before ending peacefully across every West Indian colony',
  ],
  [
    'Zero £ went to enslaved families — Britain borrowed £20 million to compensate 46,000 slaveholders instead (paid off by taxpayers in 2015)',
    'Every emancipated family across the British Empire received forty acres of fertile crown farmland plus a £500 cash grant in August 1834',
    'Parliament refused to pay a single pound of taxpayer compensation to anyone involved in Caribbean slavery under the 1833 Abolition Act',
  ],
];

const PARADOX_EVIDENCE_CARDS = [
  '⛵ French fleet & Rochambeau’s troops trapped Cornwallis at Yorktown (1781)',
  '⚔️ Patriot victory at Saratoga (1777) proved Britain could be beaten & brought France in',
  '📜 3,000 Black Loyalists joined Britain because Patriots kept 500,000 Africans enslaved',
  '🌊 3,000-mile Atlantic supply line made permanent British military occupation impossible',
];

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatWbPageLabel(ref) {
  const s = String(ref || '').trim();
  if (!s) return 'p. 4';
  if (/^p{1,2}\.?\s+/i.test(s)) return s;
  if (/^\d+\s*[–-]\s*\d+$/.test(s)) return `pp. ${s}`;
  return `p. ${s}`;
}

function formatWbPageUpper(ref) {
  return formatWbPageLabel(ref).toUpperCase();
}

function getOrCreateDeviceId() {
  try {
    let id = localStorage.getItem('hh_tlab_pupil_id');
    if (!id) {
      id = 'tl_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      localStorage.setItem('hh_tlab_pupil_id', id);
    }
    return id;
  } catch {
    return 'tl_' + Math.random().toString(36).slice(2, 10);
  }
}

async function tlabPost(payload) {
  const res = await fetch(getScopedChessEndpoint(BASE_SYNC_URL), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function tlabPoll(roomCode) {
  const base = getScopedChessEndpoint(BASE_SYNC_URL);
  const sep = base.includes('?') ? '&' : '?';
  const res = await fetch(
    `${base}${sep}action=tlab_poll&roomCode=${encodeURIComponent(roomCode)}`,
    { cache: 'no-store' },
  );
  return res.json();
}

function splitIntoClauses(extractText) {
  const clean = String(extractText || '').replace(/\s+/g, ' ').trim();
  const rawParts = clean
    .replace(/([.?!;…])\s+/g, '$1\u0000')
    .split('\u0000')
    .map((s) => s.trim())
    .filter(Boolean);
  return rawParts.length >= 2 ? rawParts.slice(0, 5) : [clean];
}

function normalizeSlicesTo100(arr) {
  const raw = (arr || [25, 25, 25, 25]).map((x) => Math.max(0, Number(x) || 0));
  const sum = raw.reduce((a, b) => a + b, 0);
  if (sum <= 0) return [25, 25, 25, 25];
  const scaled = raw.map((v) => Math.round((v / sum) * 100));
  const diff = 100 - scaled.reduce((a, b) => a + b, 0);
  scaled[0] = Math.max(0, scaled[0] + diff);
  return scaled;
}

function renderSvgPieChart(slices, size = 240, darkBg = true) {
  const norm = normalizeSlicesTo100(slices);
  const cx = 130;
  const cy = 130;
  const r = 104;
  let cumAngle = -Math.PI / 2;
  let paths = '';

  norm.forEach((pct, idx) => {
    if (pct <= 0) return;
    const sliceAngle = (pct / 100) * Math.PI * 2;
    if (pct >= 100) {
      paths += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${PIE_COLORS[idx % 4]}" stroke="${darkBg ? '#0f172a' : '#ffffff'}" stroke-width="2.5" />`;
    } else {
      const x1 = cx + r * Math.cos(cumAngle);
      const y1 = cy + r * Math.sin(cumAngle);
      const x2 = cx + r * Math.cos(cumAngle + sliceAngle);
      const y2 = cy + r * Math.sin(cumAngle + sliceAngle);
      const largeArc = sliceAngle > Math.PI ? 1 : 0;
      paths += `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${PIE_COLORS[idx % 4]}" stroke="${darkBg ? '#0f172a' : '#ffffff'}" stroke-width="2.5" />`;
    }
    if (pct >= 9) {
      const midA = cumAngle + sliceAngle / 2;
      const lx = cx + r * 0.62 * Math.cos(midA);
      const ly = cy + r * 0.62 * Math.sin(midA);
      paths += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="900" fill="#0f172a" paint-order="stroke" stroke="#ffffff" stroke-width="3">${['A', 'B', 'C', 'D'][idx]} ${pct}%</text>`;
    }
    cumAngle += sliceAngle;
  });

  return `<svg viewBox="0 0 260 260" style="width:${size}px;height:${size}px;display:block;margin:0 auto;">${paths}</svg>`;
}

// State
const tlState = {
  role: null, // 'host' | 'pupil' | null
  roomCode: '',
  hostToken: '',
  ctrl: null,
  pupils: [],
  pollTimer: null,
  showSpaghettiCurves: true,
  selectedPonrIdx: null,
  selectedPyramidIdx: null,
  timerRemaining: 0,
  timerInterval: null,
  // Pupil local working state
  pupilId: '',
  callsign: THINKING_LAB_CALLSIGNS[0],
  joinCode: '',
  joinError: '',
  draft: null,
  dirty: false,
};

function createDefaultDraftForArchetype(archetype) {
  return {
    slices: [25, 25, 25, 25],
    points: [3, 5, 7, 7, 9],
    ponrIdx: 4,
    score1: 5,
    phrase1Idx: 0,
    phrase2Idx: 0,
    ranks: [0, 1, 2, 3, 4, 5],
    legMatches: [0, 1, 2],
    clauseIndices: [1],
    proofChoices: [0, 0, 0],
    topFactorIdx: 0,
    archetype,
  };
}

function stopTlabPolling() {
  if (tlState.pollTimer) {
    clearInterval(tlState.pollTimer);
    tlState.pollTimer = null;
  }
}

function stopTlabTimer() {
  if (tlState.timerInterval) {
    clearInterval(tlState.timerInterval);
    tlState.timerInterval = null;
  }
  tlState.timerRemaining = 0;
}

function formatTimerClock(secs) {
  const s = Math.max(0, Math.floor(Number(secs) || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function getTlabRoot() {
  let el = document.getElementById('hh-live-tlab-overlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'hh-live-tlab-overlay';
    document.body.appendChild(el);
  }
  return el;
}

// ============================================================================
// TEACHER PROJECTOR OVERLAY RENDERERS PER ARCHETYPE
// ============================================================================
function renderOverlayVisualsForHost(ctrl, lockedPupils) {
  const r = ctrl.recto || {};
  const arch = ctrl.archetype;
  const isRevote = ctrl.phase === 'revote' || ctrl.phase === 'bridge';

  if (arch === 'causal_pie') {
    const factors = r.factors || [];
    const activeSlices = lockedPupils.map((p) =>
      normalizeSlicesTo100(isRevote && p.resp?.revSlices ? p.resp.revSlices : p.resp?.slices),
    );
    const avgSlices =
      activeSlices.length > 0
        ? normalizeSlicesTo100(
            [0, 1, 2, 3].map(
              (idx) =>
                activeSlices.reduce((s, arr) => s + (arr[idx] || 0), 0) / activeSlices.length,
            ),
          )
        : [25, 25, 25, 25];

    // Find boldest outlier advocate for each factor
    const advocates = factors.map((f, idx) => {
      let bestP = null;
      let bestVal = -1;
      lockedPupils.forEach((p) => {
        const sl = normalizeSlicesTo100(
          isRevote && p.resp?.revSlices ? p.resp.revSlices : p.resp?.slices,
        );
        if (sl[idx] > bestVal) {
          bestVal = sl[idx];
          bestP = p;
        }
      });
      return { factor: f, idx, bestP, bestVal, avg: avgSlices[idx] };
    });

    return `
      <div style="display: grid; grid-template-columns: 310px 1fr; gap: 22px; align-items: center; background: rgba(15,23,42,0.88); border: 1.5px solid #334155; border-radius: 16px; padding: 20px 24px;">
        <div style="text-align: center;">
          <div style="font-size: 0.72rem; font-weight: 900; color: #fbbf24; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 6px;">
            🥧 Class Consensus Pie (${lockedPupils.length} Historians)
          </div>
          ${renderSvgPieChart(avgSlices, 250, true)}
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px;">
          <div style="font-size: 0.8rem; font-weight: 900; color: #7dd3fc; text-transform: uppercase; letter-spacing: 0.05em;">
            🔥 Factor Breakdown &amp; Boldest Classroom Advocates (Invite to Debate!)
          </div>
          ${advocates
            .map(
              (adv) => `
            <div style="background: rgba(255,255,255,0.05); border-left: 5px solid ${PIE_COLORS[adv.idx]}; border-radius: 10px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; gap: 12px;">
              <div style="min-width: 0; flex: 1;">
                <div style="font-size: 0.96rem; font-weight: 900; color: #ffffff;">[${esc(adv.factor.code)}] ${esc(adv.factor.label)}</div>
                <div style="font-size: 0.76rem; color: #cbd5e1; margin-top: 2px;">
                  ${adv.bestP ? `Strongest Champion: <strong style="color:#fde047;">${esc(adv.bestP.callsign)} (${adv.bestVal}%)</strong>` : 'Awaiting first slice…'}
                </div>
              </div>
              <div style="font-family: monospace; font-size: 1.35rem; font-weight: 900; color: ${PIE_COLORS[adv.idx]}; flex-shrink: 0;">
                ${adv.avg}%
              </div>
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    `;
  }

  if (arch === 'living_graph') {
    const events = r.events || [];
    const curves = lockedPupils.map((p) => ({
      callsign: p.callsign,
      pts:
        (isRevote && Array.isArray(p.resp?.revPoints) ? p.resp.revPoints : p.resp?.points) || [
          3, 5, 6, 7, 9,
        ],
      ponr:
        (isRevote && typeof p.resp?.revPonrIdx === 'number'
          ? p.resp.revPonrIdx
          : p.resp?.ponrIdx) ?? 4,
    }));

    const meanPts = [0, 1, 2, 3, 4].map((idx) =>
      curves.length > 0
        ? +(curves.reduce((s, c) => s + (c.pts[idx] ?? 5), 0) / curves.length).toFixed(1)
        : 5,
    );

    const xAt = (i) => 95 + i * 170;
    const yAt = (val) => 252 - val * 19.5;

    const selPonr = tlState.selectedPonrIdx;
    const spaghettiPolylines = tlState.showSpaghettiCurves
      ? curves
          .map((c, idx) => {
            const ptsStr = [0, 1, 2, 3, 4].map((i) => `${xAt(i)},${yAt(c.pts[i] ?? 5)}`).join(' ');
            const hue = (idx * 67 + 195) % 360;
            const isHighlighted = selPonr !== null && c.ponr === selPonr;
            const isDimmed = selPonr !== null && c.ponr !== selPonr;
            const stroke = isHighlighted
              ? '#38bdf8'
              : `hsla(${hue}, 85%, 65%, ${isDimmed ? '0.12' : '0.45'})`;
            const width = isHighlighted ? '3.4' : '2.5';
            return `<polyline fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" points="${ptsStr}" />`;
          })
          .join('')
      : '';

    const meanPtsStr = [0, 1, 2, 3, 4].map((i) => `${xAt(i)},${yAt(meanPts[i])}`).join(' ');
    const spotlightCallsigns =
      selPonr !== null ? curves.filter((c) => c.ponr === selPonr).map((c) => c.callsign) : [];
    const spotlightEv = selPonr !== null ? events[selPonr] : null;

    return `
      <div style="background: rgba(15,23,42,0.92); border: 1.5px solid #334155; border-radius: 16px; padding: 16px 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 10px;">
          <div>
            <span style="font-size: 0.76rem; font-weight: 900; color: #fbbf24; text-transform: uppercase;">
              📈 28-Laptop Living Tension Overlay (${curves.length} Curves Plotted · Gold = Class Consensus · Click any ⭕ Pill to Spotlight)
            </span>
          </div>
          <button type="button" onclick="window.toggleTlabSpaghetti()" style="background: #1e293b; color: #7dd3fc; border: 1px solid #38bdf8; border-radius: 8px; padding: 5px 12px; font-size: 0.76rem; font-weight: 800; cursor: pointer;">
            ${tlState.showSpaghettiCurves ? '👁️ Hide Individual Lines' : '👁️ Show All Pupil Lines'}
          </button>
        </div>

        <svg viewBox="0 0 860 315" style="width: 100%; max-height: 335px; display: block; background: #090d16; border-radius: 12px; border: 1px solid #1e293b;">
          ${[0, 2, 4, 6, 8, 10]
            .map(
              (v) => `
            <line x1="70" y1="${yAt(v)}" x2="810" y2="${yAt(v)}" stroke="rgba(255,255,255,0.09)" stroke-width="1" />
            <text x="58" y="${yAt(v) + 4}" text-anchor="end" font-family="Inter, sans-serif" font-size="11" font-weight="800" fill="#94a3b8">${v}</text>
          `,
            )
            .join('')}
          ${events
            .slice(0, 5)
            .map((ev, i) => {
              const ponrVotes = curves.filter((c) => c.ponr === i).length;
              const isSelected = selPonr === i;
              return `
              <line x1="${xAt(i)}" y1="30" x2="${xAt(i)}" y2="256" stroke="${isSelected ? 'rgba(56,189,248,0.55)' : 'rgba(255,255,255,0.12)'}" stroke-dasharray="4 4" />
              <g onclick="window.tlabSelectPonr(${i})" style="cursor: pointer;">
                <rect x="${xAt(i) - 58}" y="6" width="116" height="20" rx="10" fill="${isSelected ? '#0284c7' : ponrVotes > 0 ? 'rgba(239,68,68,0.28)' : 'rgba(255,255,255,0.05)'}" stroke="${isSelected ? '#7dd3fc' : ponrVotes > 0 ? '#f87171' : '#334155'}" stroke-width="${isSelected ? '2' : '1'}" />
                <text x="${xAt(i)}" y="19.5" text-anchor="middle" font-family="Inter, sans-serif" font-size="10.5" font-weight="900" fill="${isSelected ? '#ffffff' : ponrVotes > 0 ? '#fca5a5' : '#94a3b8'}">${esc(ctrl?.recto?.ponrLabel || '⭕ No Return')}: ${ponrVotes}</text>
              </g>
              <text x="${xAt(i)}" y="276" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" font-weight="900" fill="#ffffff">${esc(ev.stage)}</text>
              <text x="${xAt(i)}" y="294" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="#cbd5e1">${esc(ev.label.slice(0, 32))}</text>
            `;
            })
            .join('')}

          ${spaghettiPolylines}

          ${
            curves.length > 0
              ? `
            <polyline fill="none" stroke="#fbbf24" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" points="${meanPtsStr}" />
            ${meanPts
              .map(
                (m, i) =>
                  `<circle cx="${xAt(i)}" cy="${yAt(m)}" r="7" fill="#fbbf24" stroke="#090d16" stroke-width="2.5" />
                   <text x="${xAt(i)}" y="${yAt(m) - 12}" text-anchor="middle" font-family="monospace" font-size="12" font-weight="900" fill="#fde047">${m}</text>`,
              )
              .join('')}
          `
              : ''
          }
        </svg>

        ${
          selPonr !== null && spotlightEv
            ? `<div style="margin-top: 10px; background: rgba(2,132,199,0.18); border: 1.5px solid #38bdf8; border-radius: 10px; padding: 9px 14px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
                 <div style="font-size: 0.84rem; color: #e0f2fe;">
                   <strong style="color: #7dd3fc;">🎙️ Debate Spotlight — ${esc(spotlightEv.stage)}:</strong>
                   ${
                     spotlightCallsigns.length > 0
                       ? spotlightCallsigns.map((n) => `<span style="display:inline-block;background:#0f172a;border:1px solid #38bdf8;color:#ffffff;border-radius:999px;padding:2px 9px;font-size:0.75rem;font-weight:800;margin:2px 4px 2px 0;">${esc(n)}</span>`).join('')
                       : '<span style="color:#94a3b8;font-style:italic;">No historians picked this stage as Point of No Return yet.</span>'
                   }
                 </div>
                 <button type="button" onclick="window.tlabSelectPonr(null)" style="background: rgba(255,255,255,0.1); color: #ffffff; border: 1px solid #475569; border-radius: 7px; padding: 4px 10px; font-size: 0.74rem; font-weight: 800; cursor: pointer;">Clear</button>
               </div>`
            : ''
        }
      </div>
    `;
  }

  if (arch === 'weighing_pyramid') {
    const cards = r.cards || [];
    const stats = cards
      .map((card, idx) => {
        let peakVotes = 0;
        let weightedPts = 0;
        const peakChampions = [];
        lockedPupils.forEach((p) => {
          const rk =
            (isRevote && Array.isArray(p.resp?.revRanks) ? p.resp.revRanks : p.resp?.ranks) || [];
          const pos = rk.indexOf(idx);
          if (pos === 0) {
            peakVotes++;
            weightedPts += 3;
            peakChampions.push(p.callsign);
          } else if (pos === 1 || pos === 2) {
            weightedPts += 2;
          } else if (pos >= 3) {
            weightedPts += 1;
          }
        });
        return { card, idx, peakVotes, weightedPts, peakChampions };
      })
      .sort((a, b) => b.peakVotes - a.peakVotes || b.weightedPts - a.weightedPts);

    const selPyr = tlState.selectedPyramidIdx !== null ? stats.find((s) => s.idx === tlState.selectedPyramidIdx) : null;

    return `
      <div style="background: rgba(15,23,42,0.9); border: 1.5px solid #334155; border-radius: 16px; padding: 20px;">
        <div style="font-size: 0.76rem; font-weight: 900; color: #fbbf24; text-transform: uppercase; margin-bottom: 12px; text-align: center;">
          🔺 Class Consensus Priority Pyramid — Click Any Tier to See Who Ranked It #1 Peak
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">
          ${
            stats[0]
              ? `<div onclick="window.tlabSelectPyramid(${stats[0].idx})" style="cursor: pointer; width: min(460px, 95%); background: linear-gradient(135deg, rgba(245,158,11,0.3) 0%, rgba(15,23,42,0.95) 100%); border: 2px solid ${tlState.selectedPyramidIdx === stats[0].idx ? '#38bdf8' : '#fbbf24'}; border-radius: 12px; padding: 12px 16px; text-align: center;">
                   <div style="font-size: 0.7rem; font-weight: 900; color: #fde047;">👑 #1 CONSENSUS PEAK (${stats[0].peakVotes} Peak Votes)</div>
                   <div style="font-size: 1.05rem; font-weight: 900; color: #ffffff; margin-top: 2px;">${esc(stats[0].card)}</div>
                 </div>`
              : ''
          }
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: min(680px, 100%);">
            ${stats
              .slice(1, 3)
              .map(
                (st) => `
              <div onclick="window.tlabSelectPyramid(${st.idx})" style="cursor: pointer; background: rgba(56,189,248,0.14); border: 1.5px solid ${tlState.selectedPyramidIdx === st.idx ? '#fbbf24' : '#38bdf8'}; border-radius: 10px; padding: 10px 12px; text-align: center;">
                <div style="font-size: 0.68rem; font-weight: 800; color: #7dd3fc;">MIDDLE TIER · ${st.peakVotes} Peak Votes</div>
                <div style="font-size: 0.9rem; font-weight: 800; color: #ffffff; margin-top: 2px;">${esc(st.card)}</div>
              </div>
            `,
              )
              .join('')}
          </div>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; width: 100%;">
            ${stats
              .slice(3, 6)
              .map(
                (st) => `
              <div onclick="window.tlabSelectPyramid(${st.idx})" style="cursor: pointer; background: rgba(255,255,255,0.05); border: 1px solid ${tlState.selectedPyramidIdx === st.idx ? '#fbbf24' : '#475569'}; border-radius: 10px; padding: 9px 10px; text-align: center;">
                <div style="font-size: 0.66rem; font-weight: 800; color: #94a3b8;">BASE TIER · ${st.peakVotes} Peak Votes</div>
                <div style="font-size: 0.82rem; font-weight: 700; color: #e2e8f0; margin-top: 2px;">${esc(st.card)}</div>
              </div>
            `,
              )
              .join('')}
          </div>
        </div>
        ${
          selPyr
            ? `<div style="margin-top: 12px; background: rgba(2,132,199,0.18); border: 1.5px solid #38bdf8; border-radius: 10px; padding: 9px 14px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
                 <div style="font-size: 0.84rem; color: #e0f2fe;">
                   <strong style="color: #7dd3fc;">🎙️ #1 Peak Champions for "${esc(selPyr.card)}":</strong>
                   ${
                     selPyr.peakChampions.length > 0
                       ? selPyr.peakChampions.map((n) => `<span style="display:inline-block;background:#0f172a;border:1px solid #38bdf8;color:#ffffff;border-radius:999px;padding:2px 9px;font-size:0.75rem;font-weight:800;margin:2px 4px 2px 0;">${esc(n)}</span>`).join('')
                       : '<span style="color:#94a3b8;font-style:italic;">Nobody ranked this #1 Peak yet.</span>'
                   }
                 </div>
                 <button type="button" onclick="window.tlabSelectPyramid(null)" style="background: rgba(255,255,255,0.1); color: #ffffff; border: 1px solid #475569; border-radius: 7px; padding: 4px 10px; font-size: 0.74rem; font-weight: 800; cursor: pointer;">Clear</button>
               </div>`
            : ''
        }
      </div>
    `;
  }

  if (arch === 'map_and_source') {
    const clauses = splitIntoClauses(r.sourceTask?.extract || '');
    const legAcc = [0, 1, 2].map((legIdx) => {
      const right = lockedPupils.filter((p) => p.resp?.legMatches?.[legIdx] === legIdx).length;
      return lockedPupils.length > 0 ? Math.round((right / lockedPupils.length) * 100) : 0;
    });

    const cargoOptions = Array.isArray(r.mapTask?.cargoOptions) && r.mapTask.cargoOptions.length > 0
      ? r.mapTask.cargoOptions
      : MAP_CARGO_OPTIONS;
    return `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
          ${['Leg 1: Britain → W. Africa', 'Leg 2: Middle Passage', 'Leg 3: Americas → Britain']
            .map(
              (lbl, idx) => `
            <div style="background: rgba(16,185,129,0.14); border: 1.5px solid #34d399; border-radius: 12px; padding: 10px 14px;">
              <div style="font-size: 0.72rem; font-weight: 900; color: #6ee7b7;">🗺️ ${lbl} (${legAcc[idx]}% Matched)</div>
              <div style="font-size: 0.84rem; font-weight: 700; color: #ffffff; margin-top: 3px;">${esc(cargoOptions[idx] || '')}</div>
            </div>
          `,
            )
            .join('')}
        </div>

        <div style="background: rgba(15,23,42,0.92); border: 1.5px solid #fbbf24; border-radius: 16px; padding: 18px 20px;">
          <div style="font-size: 0.74rem; font-weight: 900; color: #fbbf24; text-transform: uppercase; margin-bottom: 8px;">
            🔥 Live Primary Source Heatmap — Phrases Underlined by the Class (${esc(r.sourceTask?.badge || '')})
          </div>
          <div style="font-size: 1.05rem; line-height: 1.75; color: #f8fafc;">
            ${clauses
              .map((cl, idx) => {
                const hits = lockedPupils.filter((p) =>
                  (p.resp?.clauseIndices || []).includes(idx),
                ).length;
                const intensity =
                  lockedPupils.length > 0 ? Math.min(0.65, (hits / lockedPupils.length) * 0.85) : 0;
                return `<span style="background: rgba(245, 158, 11, ${intensity.toFixed(2)}); border-bottom: ${hits > 0 ? '2.5px solid #fbbf24' : '1px dotted #475569'}; padding: 2px 6px; border-radius: 5px; margin-right: 4px;">${esc(cl)} <strong style="font-family:monospace;font-size:0.78rem;color:#fde047;">[${hits}]</strong></span>`;
              })
              .join(' ')}
          </div>
        </div>
      </div>
    `;
  }

  // Spectrum-based archetypes: historiography_spectrum, paradox_milestone_essay, myth_reality_capstone
  const leftPole =
    arch === 'historiography_spectrum'
      ? r.leftPole
      : arch === 'paradox_milestone_essay'
        ? 'Patriot Resistance Inside America'
        : 'Granted from Above by Parliament';
  const rightPole =
    arch === 'historiography_spectrum'
      ? r.rightPole
      : arch === 'paradox_milestone_essay'
        ? 'French Naval Intervention After 1777'
        : 'Forced from Below (Sharpe & Campaigners)';

  const plotted = lockedPupils.map((p) => {
    const s1 = p.resp?.score1 ?? 5;
    const s2 = p.resp?.score2;
    const val = isRevote && typeof s2 === 'number' ? s2 : s1;
    const shifted = typeof s2 === 'number' && Math.abs(s2 - s1) >= 1;
    return { ...p, val, shifted };
  });
  const avgScore =
    plotted.length > 0
      ? (plotted.reduce((s, p) => s + p.val, 0) / plotted.length).toFixed(1)
      : '5.0';
  const shiftCount = plotted.filter((p) => p.shifted).length;

  return `
    <div style="background: rgba(15,23,42,0.92); border: 1.5px solid #334155; border-radius: 16px; padding: 20px 24px; display: flex; flex-direction: column; gap: 14px;">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px;">
        <span style="font-size: 0.98rem; font-weight: 900; color: #f59e0b;">0 · ${esc(leftPole)}</span>
        <span style="background: #030712; border: 1px solid #475569; border-radius: 999px; padding: 4px 14px; font-family: monospace; font-size: 0.88rem; color: #38bdf8;">
          Class Mean: <strong>${avgScore} / 10</strong> ${isRevote ? `· ↔ ${shiftCount} Shifted` : ''}
        </span>
        <span style="font-size: 0.98rem; font-weight: 900; color: #38bdf8; text-align: right;">10 · ${esc(rightPole)}</span>
      </div>

      <div style="position: relative; height: 78px; background: linear-gradient(90deg, rgba(245,158,11,0.26) 0%, rgba(30,41,59,0.9) 50%, rgba(56,189,248,0.26) 100%); border: 2px solid #475569; border-radius: 12px;">
        ${Array.from({ length: 11 })
          .map(
            (_, i) =>
              `<div style="position:absolute;left:${i * 10}%;bottom:4px;transform:translateX(-50%);font-family:monospace;font-size:0.7rem;color:#94a3b8;">${i}</div>`,
          )
          .join('')}
        ${plotted
          .map((p, idx) => {
            const pct = p.val * 10;
            const topPx = 10 + (idx % 2) * 24;
            return `<div title="${esc(p.callsign)} (${p.val}/10)" style="position:absolute;left:calc(${pct}% - 12px);top:${topPx}px;width:24px;height:24px;border-radius:50%;background:${p.shifted ? '#10b981' : '#38bdf8'};border:2px solid #ffffff;display:flex;align-items:center;justify-content:center;font-size:0.65rem;font-weight:900;color:#ffffff;">${p.shifted ? '↔' : p.val}</div>`;
          })
          .join('')}
      </div>

      ${
        arch === 'myth_reality_capstone' && Array.isArray(r.myths)
          ? `<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
               ${r.myths
                 .map(
                   (m, idx) => `
                 <div style="background: rgba(255,255,255,0.05); border: 1px solid #475569; border-radius: 10px; padding: 10px;">
                   <div style="font-size: 0.74rem; font-weight: 900; color: #fca5a5; margin-bottom: 4px;">${esc(m.myth)}</div>
                   <div style="font-size: 0.78rem; color: #6ee7b7; font-weight: 700;">✓ Proof: ${esc((Array.isArray(m.killerProofs) ? m.killerProofs[0] : null) || MYTH_KILLER_PROOFS[idx]?.[0] || '')}</div>
                 </div>
               `,
                 )
                 .join('')}
             </div>`
          : ''
      }
    </div>
  `;
}

function renderHostLabHtml() {
  const ctrl = tlState.ctrl;
  if (!ctrl) return '';
  const r = ctrl.recto || {};
  const meta = ARCHETYPE_BADGES[ctrl.archetype] || ARCHETYPE_BADGES.causal_pie;
  const pupils = tlState.pupils || [];
  const lockedPupils = pupils.filter((p) => p.resp?.locked);
  const phase = ctrl.phase || 'think';
  const joinUrl = `${window.location.origin}/?tlab=${ctrl.roomCode}`;

  const wbLabel = formatWbPageLabel(ctrl.wbPageNum);
  const wbUpper = formatWbPageUpper(ctrl.wbPageNum);

  const steps = [
    { id: 'think', label: '1. 💻 Solo / Pair Think' },
    { id: 'overlay', label: '2. 📊 Live Class Overlay' },
    { id: 'revote', label: '3. 🔄 Debate & Revise' },
    { id: 'bridge', label: `4. ✍️ Write in Workbook (${wbLabel})` },
  ];

  let mainStageHtml = '';
  if (phase === 'think') {
    mainStageHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1.15fr; gap: 20px; flex: 1; align-items: stretch;">
        <div style="background: linear-gradient(145deg, #111827 0%, #0f172a 100%); border: 2px solid #fbbf24; border-radius: 18px; padding: 22px 24px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="font-size: 0.74rem; font-weight: 900; color: #fbbf24; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px;">
              📡 STEP 1 · CLICK "JOIN CODE" ON WINDOWS LAPTOPS
            </div>
            <div id="tlab-display-code" style="background: #030712; border: 2.5px solid #38bdf8; border-radius: 14px; padding: 16px; text-align: center; font-family: 'JetBrains Mono', monospace; font-size: 3rem; font-weight: 900; letter-spacing: 0.08em; color: #ffffff; margin-bottom: 10px;">
              ${esc(ctrl.roomCode)}
            </div>
            <button type="button" onclick="window.copyTlabLink('${esc(joinUrl)}')" style="width: 100%; background: rgba(56,189,248,0.14); color: #7dd3fc; border: 1px solid #0284c7; border-radius: 9px; padding: 8px 12px; font-size: 0.8rem; font-weight: 800; cursor: pointer; margin-bottom: 14px;">
              📋 Copy Direct 1-Click Class Link
            </button>

            <div style="background: rgba(255,255,255,0.05); border-left: 4px solid #fbbf24; border-radius: 8px; padding: 12px 14px;">
              <div style="font-size: 0.72rem; font-weight: 900; color: #fde047; text-transform: uppercase;">Workbook (${wbLabel}) Thinking Prompt</div>
              <div style="font-size: 1rem; font-weight: 700; color: #ffffff; line-height: 1.4; margin-top: 4px;">
                ${esc(r.question || r.spectrumPrompt || r.title || '')}
              </div>
            </div>
          </div>

          <button id="btn-tlab-show-overlay" type="button" onclick="window.hostSetTlabPhase('overlay')" style="margin-top: 16px; background: linear-gradient(135deg, #16a34a 0%, #15803d 100%); color: #ffffff; border: 2px solid #4ade80; border-radius: 12px; padding: 14px; font-size: 1.05rem; font-weight: 900; cursor: pointer;">
            📊 Project Class Overlay (${lockedPupils.length} / ${pupils.length} Locked In) →
          </button>
        </div>

        <div style="background: rgba(15,23,42,0.84); border: 1.5px solid #334155; border-radius: 18px; padding: 20px; display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <h3 style="margin: 0; font-family: 'Playfair Display', Georgia, serif; font-size: 1.25rem; color: #ffffff;">
              🧠 Silent / Pair Thinking in Progress (Overlay Hidden Until Reveal)
            </h3>
            <span style="background: rgba(16,185,129,0.18); color: #6ee7b7; padding: 4px 10px; border-radius: 999px; font-size: 0.74rem; font-weight: 800;">
              🔒 ${lockedPupils.length} Ready
            </span>
          </div>
          <div style="font-size: 0.85rem; color: #94a3b8;">
            Individual responses stay hidden while pupils form their own historical judgement so nobody copies the board!
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px;">
            ${
              pupils.length > 0
                ? pupils
                    .map(
                      (p) => `
                  <span style="background: ${p.resp?.locked ? 'rgba(22,163,74,0.22)' : 'rgba(255,255,255,0.06)'}; border: 1.5px solid ${p.resp?.locked ? '#4ade80' : '#475569'}; color: #ffffff; border-radius: 999px; padding: 5px 12px; font-size: 0.8rem; font-weight: 800;">
                    ${p.resp?.locked ? '✓' : '⏳'} ${esc(p.callsign)}
                  </span>
                `,
                    )
                    .join('')
                : `<div style="color: #64748b; font-style: italic; padding: 20px 0;">Waiting for historians to join code ${esc(ctrl.roomCode)}…</div>`
            }
          </div>
        </div>
      </div>
    `;
  } else if (phase === 'bridge') {
    mainStageHtml = `
      <div style="display: flex; flex-direction: column; gap: 16px; flex: 1;">
        <div style="background: linear-gradient(135deg, #065f46 0%, #0f172a 100%); border: 2px solid #34d399; border-radius: 16px; padding: 20px 24px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 280px;">
            <div style="font-size: 0.75rem; font-weight: 900; color: #6ee7b7; text-transform: uppercase; letter-spacing: 0.08em;">
              ✍️ NOW PICK UP YOUR PEN · PUPIL WORKBOOK ${wbUpper}
            </div>
            <h2 style="margin: 4px 0 6px 0; font-family: 'Playfair Display', Georgia, serif; font-size: 1.5rem; color: #ffffff;">
              ${esc(r.verdictPrompt || r.question || '')}
            </h2>
            <div style="font-size: 0.9rem; color: #d1fae5; line-height: 1.45;">
              <strong>Analytical Connectives:</strong> ${esc(r.stems || r.sourceTask?.stems || '')}
            </div>
          </div>
          <div style="background: rgba(0,0,0,0.35); border: 1px solid #34d399; border-radius: 12px; padding: 12px 16px; text-align: center;">
            <div style="font-size: 0.72rem; font-weight: 800; color: #a7f3d0;">LAPTOP BLUEPRINT ACTIVE</div>
            <div style="font-size: 0.84rem; color: #ffffff; margin-top: 2px;">Each pupil’s laptop now shows<br/>their own locked-in diagram!</div>
          </div>
        </div>
        ${renderOverlayVisualsForHost(ctrl, lockedPupils)}
      </div>
    `;
  } else {
    mainStageHtml = `
      <div style="display: flex; flex-direction: column; gap: 14px; flex: 1;">
        ${renderOverlayVisualsForHost(ctrl, lockedPupils)}
        <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(15,23,42,0.85); border: 1px solid #334155; border-radius: 12px; padding: 12px 18px; flex-wrap: wrap; gap: 10px;">
          <div style="font-size: 0.88rem; color: #cbd5e1;">
            💡 <strong>Class Discussion Prompt:</strong> Invite two opposing Callsigns above to defend their evidence, then unlock <strong>Debate &amp; Revise</strong> before writing!
          </div>
          <div style="display: flex; gap: 10px;">
            ${
              phase === 'overlay'
                ? `<button id="btn-tlab-open-revote" type="button" onclick="window.hostSetTlabPhase('revote')" style="background: #0284c7; color: #ffffff; border: 1.5px solid #38bdf8; border-radius: 9px; padding: 10px 16px; font-size: 0.86rem; font-weight: 900; cursor: pointer;">
                     🔄 Open "Mind-Changer" Revision
                   </button>`
                : ''
            }
            <button id="btn-tlab-bridge-workbook" type="button" onclick="window.hostSetTlabPhase('bridge')" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #0f172a; border: none; border-radius: 9px; padding: 10px 18px; font-size: 0.88rem; font-weight: 900; cursor: pointer;">
              ✍️ Bridge to Workbook (${wbLabel}) →
            </button>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div style="position: fixed; inset: 0; z-index: 99996; background: radial-gradient(circle at top, #1e293b 0%, #090d16 72%); color: #f8fafc; padding: 16px 24px; display: flex; flex-direction: column; gap: 14px; overflow-y: auto; font-family: 'Outfit', system-ui, sans-serif; box-sizing: border-box;">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="background: rgba(251,191,36,0.18); color: #fbbf24; border: 1.5px solid #fbbf24; padding: 4px 10px; border-radius: 8px; font-size: 0.74rem; font-weight: 900;">
            ${meta.icon} ${esc(meta.name.toUpperCase())} · WORKBOOK ${wbUpper}
          </span>
          <div>
            <h1 style="margin: 0; font-family: 'Playfair Display', Georgia, serif; font-size: 1.25rem; color: #ffffff;">
              ${esc(r.title || ctrl.unitTitle)}
            </h1>
          </div>
        </div>

        <!-- 4-Step Desmos-Style Pedagogical Flow Bar -->
        <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
          ${steps
            .map(
              (st) => `
            <button type="button" onclick="window.hostSetTlabPhase('${st.id}')" style="background: ${phase === st.id ? '#fbbf24' : 'rgba(255,255,255,0.07)'}; color: ${phase === st.id ? '#0f172a' : '#cbd5e1'}; border: 1px solid ${phase === st.id ? '#fbbf24' : '#334155'}; border-radius: 8px; padding: 6px 11px; font-size: 0.76rem; font-weight: 900; cursor: pointer;">
              ${st.label}
            </button>
          `,
            )
            .join('')}
          ${
            phase === 'revote' || phase === 'bridge'
              ? (() => {
                  const revCount = lockedPupils.filter((p) => p.resp?.revised).length;
                  return revCount > 0
                    ? `<span style="background: rgba(16,185,129,0.2); border: 1px solid #34d399; color: #6ee7b7; border-radius: 8px; padding: 5px 10px; font-size: 0.75rem; font-weight: 900;">🔄 ${revCount} Revised</span>`
                    : '';
                })()
              : ''
          }
          <span style="display: inline-flex; align-items: center; gap: 4px; background: rgba(15,23,42,0.9); border: 1px solid #334155; border-radius: 8px; padding: 3px 6px;">
            ${
              tlState.timerRemaining > 0
                ? `<span id="tlab-timer-readout" style="font-family: monospace; font-size: 0.84rem; font-weight: 900; color: ${tlState.timerRemaining <= 10 ? '#f87171' : tlState.timerRemaining <= 30 ? '#fbbf24' : '#4ade80'}; padding: 0 5px;">⏱️ ${formatTimerClock(tlState.timerRemaining)}</span>
                   <button type="button" onclick="window.tlabStopTimer()" style="background: rgba(255,255,255,0.1); color: #e2e8f0; border: none; border-radius: 5px; padding: 2px 6px; font-size: 0.7rem; font-weight: 800; cursor: pointer;">Reset</button>`
                : `<span style="font-size: 0.7rem; color: #94a3b8; font-weight: 800; padding-left: 3px;">⏱️</span>
                   <button type="button" onclick="window.tlabStartTimer(120)" style="background: rgba(255,255,255,0.08); color: #e2e8f0; border: none; border-radius: 5px; padding: 3px 6px; font-size: 0.7rem; font-weight: 800; cursor: pointer;">2m</button>
                   <button type="button" onclick="window.tlabStartTimer(180)" style="background: rgba(255,255,255,0.08); color: #e2e8f0; border: none; border-radius: 5px; padding: 3px 6px; font-size: 0.7rem; font-weight: 800; cursor: pointer;">3m</button>
                   <button type="button" onclick="window.tlabStartTimer(300)" style="background: rgba(255,255,255,0.08); color: #e2e8f0; border: none; border-radius: 5px; padding: 3px 6px; font-size: 0.7rem; font-weight: 800; cursor: pointer;">5m</button>`
            }
          </span>
          <span style="background: #030712; border: 1.5px solid #38bdf8; color: #7dd3fc; font-family: monospace; font-size: 0.85rem; font-weight: 900; padding: 5px 10px; border-radius: 8px;">
            🟢 ${pupils.length} · ${esc(ctrl.roomCode)}
          </span>
          <button type="button" onclick="window.closeLiveThinkingLab()" style="background: rgba(255,255,255,0.1); color: #ffffff; border: 1px solid rgba(255,255,255,0.2); border-radius: 8px; padding: 6px 11px; font-size: 0.78rem; font-weight: 800; cursor: pointer;">
            ✕ Exit
          </button>
        </div>
      </div>

      ${mainStageHtml}
    </div>
  `;
}

// ============================================================================
// PUPIL LAPTOP INTERACTIVE THINKING CANVAS RENDERER
// ============================================================================
function renderPupilInteractiveBody(ctrl, draft, isBridge, isRevote) {
  const r = ctrl.recto || {};
  const arch = ctrl.archetype;

  if (arch === 'causal_pie') {
    const slices = normalizeSlicesTo100(draft.slices);
    return `
      <div style="display: flex; flex-direction: column; gap: 10px;">
        <div style="font-size: 0.9rem; font-weight: 800; color: #0f172a; line-height: 1.35;">${esc(r.question)}</div>
        ${renderSvgPieChart(slices, 175, false)}
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${(r.factors || [])
            .map(
              (f, idx) => `
            <div style="background: #f8fafc; border-left: 4px solid ${PIE_COLORS[idx]}; border-radius: 8px; padding: 7px 10px;">
              <div style="display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 800; color: #0f172a;">
                <span>[${esc(f.code)}] ${esc(f.label)}</span>
                <span style="font-family: monospace; font-weight: 900;">${slices[idx]}%</span>
              </div>
              <input type="range" min="0" max="100" value="${slices[idx]}" ${isBridge ? 'disabled' : ''} oninput="window.tlabAdjustPie(${idx}, this.value)" style="width: 100%; margin-top: 4px; cursor: pointer;" />
            </div>
          `,
            )
            .join('')}
        </div>
      </div>
    `;
  }

  if (arch === 'living_graph') {
    const pts = draft.points || [3, 5, 7, 7, 9];
    return `
      <div style="display: flex; flex-direction: column; gap: 10px;">
        <div style="font-size: 0.88rem; font-weight: 800; color: #0f172a;">
          ${r.stepHint ? `Set ${esc(r.stepHint)} for each Stage, then tap your ${esc(r.pinShortLabel || 'Turning Point')}:` : 'Set a Tension Score (0–10) for each Stage, then tap ⭕ on your "Point of No Return":'}
        </div>
        ${(r.events || [])
          .slice(0, 5)
          .map(
            (ev, idx) => `
          <div style="background: ${draft.ponrIdx === idx ? '#fef2f2' : '#f8fafc'}; border: 1.5px solid ${draft.ponrIdx === idx ? '#ef4444' : '#cbd5e1'}; border-radius: 9px; padding: 8px 10px;">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 4px;">
              <span style="font-size: 0.8rem; font-weight: 800; color: #0f172a;">${esc(ev.stage)}: ${esc(ev.label)}</span>
              <button type="button" ${isBridge ? 'disabled' : ''} onclick="window.tlabSetPonr(${idx})" style="background: ${draft.ponrIdx === idx ? '#dc2626' : '#ffffff'}; color: ${draft.ponrIdx === idx ? '#ffffff' : '#475569'}; border: 1px solid #cbd5e1; border-radius: 999px; padding: 2px 8px; font-size: 0.68rem; font-weight: 900; cursor: pointer;">
                ${draft.ponrIdx === idx ? esc(r.pinShortLabel || '⭕ Point of No Return') : r.pinShortLabel ? 'Pick Turning Point' : 'Set No Return'}
              </button>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <input type="range" min="0" max="10" value="${pts[idx]}" ${isBridge ? 'disabled' : ''} oninput="window.tlabSetGraphPt(${idx}, this.value)" style="flex: 1; cursor: pointer;" />
              <span style="font-family: monospace; font-weight: 900; font-size: 0.9rem; width: 28px; text-align: right;">${pts[idx]}</span>
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    `;
  }

  if (arch === 'weighing_pyramid') {
    const cards = r.cards || [];
    const ranks = draft.ranks || [0, 1, 2, 3, 4, 5];
    return `
      <div style="display: flex; flex-direction: column; gap: 7px;">
        <div style="font-size: 0.84rem; font-weight: 800; color: #0f172a;">
          Move your most decisive historical driver to <strong>#1 Peak</strong> using ▲ / ▼:
        </div>
        ${ranks
          .map((cardIdx, pos) => {
            const tierLabel = pos === 0 ? '👑 #1 PEAK' : pos <= 2 ? '🥈 MIDDLE' : '🧱 BASE';
            return `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; background: ${pos === 0 ? '#fffbeb' : '#f8fafc'}; border: 1.5px solid ${pos === 0 ? '#f59e0b' : '#cbd5e1'}; border-radius: 9px; padding: 7px 10px;">
              <div style="font-size: 0.8rem; font-weight: 800; color: #0f172a;">
                <span style="font-size: 0.66rem; color: #0284c7; font-weight: 900; margin-right: 5px;">${tierLabel}</span>
                ${esc(cards[cardIdx] || '')}
              </div>
              ${
                isBridge
                  ? ''
                  : `<div style="display: flex; gap: 4px; flex-shrink: 0;">
                       <button type="button" onclick="window.tlabMoveRank(${pos}, -1)" ${pos === 0 ? 'disabled' : ''} style="border:1px solid #cbd5e1;background:#fff;border-radius:5px;padding:2px 7px;cursor:pointer;">▲</button>
                       <button type="button" onclick="window.tlabMoveRank(${pos}, 1)" ${pos === ranks.length - 1 ? 'disabled' : ''} style="border:1px solid #cbd5e1;background:#fff;border-radius:5px;padding:2px 7px;cursor:pointer;">▼</button>
                     </div>`
              }
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  }

  if (arch === 'map_and_source') {
    const clauses = splitIntoClauses(r.sourceTask?.extract || '');
    const selected = draft.clauseIndices || [];
    const cargoOptions = Array.isArray(r.mapTask?.cargoOptions) && r.mapTask.cargoOptions.length > 0
      ? r.mapTask.cargoOptions
      : MAP_CARGO_OPTIONS;
    return `
      <div style="display: flex; flex-direction: column; gap: 10px;">
        <div style="font-size: 0.82rem; font-weight: 800; color: #0f172a;">1. Tap up to 2 dehumanising sentences in the 1783 <em>Zong</em> speech:</div>
        <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 10px; line-height: 1.6; font-size: 0.84rem;">
          ${clauses
            .map((cl, idx) => {
              const on = selected.includes(idx);
              return `<span onclick="${isBridge ? '' : `window.tlabToggleClause(${idx})`}" style="background: ${on ? '#fef08a' : 'transparent'}; border-bottom: ${on ? '2px solid #ca8a04' : '1px dashed #94a3b8'}; padding: 2px 4px; border-radius: 4px; cursor: pointer; margin-right: 3px;">${esc(cl)}</span>`;
            })
            .join(' ')}
        </div>
        <div style="font-size: 0.82rem; font-weight: 800; color: #0f172a;">2. Match Cargo to Each Atlantic Route Leg:</div>
        ${(r.mapTask?.boxes || [])
          .map(
            (bx, lIdx) => `
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 7px 9px;">
            <div style="font-size: 0.76rem; font-weight: 900; color: #0f172a; margin-bottom: 3px;">${esc(bx.leg)}</div>
            <select onchange="window.tlabSetLegCargo(${lIdx}, this.value)" ${isBridge ? 'disabled' : ''} style="width:100%;padding:5px;border-radius:6px;border:1px solid #94a3b8;font-size:0.78rem;font-weight:700;">
              ${cargoOptions.map(
                (opt, oIdx) =>
                  `<option value="${oIdx}" ${draft.legMatches?.[lIdx] === oIdx ? 'selected' : ''}>${esc(opt)}</option>`,
              ).join('')}
            </select>
          </div>
        `,
          )
          .join('')}
      </div>
    `;
  }

  // Spectrum archetypes (historiography_spectrum, paradox_milestone_essay, myth_reality_capstone)
  const leftPole =
    arch === 'historiography_spectrum'
      ? r.leftPole
      : arch === 'paradox_milestone_essay'
        ? 'Patriot Resistance Inside America'
        : 'Granted from Above by Parliament';
  const rightPole =
    arch === 'historiography_spectrum'
      ? r.rightPole
      : arch === 'paradox_milestone_essay'
        ? 'French Naval Intervention After 1777'
        : 'Forced from Below (Sharpe & Campaigners)';

  return `
    <div style="display: flex; flex-direction: column; gap: 10px;">
      ${
        arch === 'historiography_spectrum'
          ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:0.76rem;">
               <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px;"><strong>${esc(r.interp1?.label)}:</strong> ${esc(r.interp1?.extract)}</div>
               <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px;"><strong>${esc(r.interp2?.label)}:</strong> ${esc(r.interp2?.extract)}</div>
             </div>`
          : ''
      }
      <div style="background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 12px;">
        <div style="font-size: 0.85rem; font-weight: 800; color: #0f172a; margin-bottom: 8px;">
          ${esc(r.spectrumPrompt || r.question || '')}
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 0.74rem; font-weight: 800; margin-bottom: 6px;">
          <span style="color: #b45309;">0 · ${esc(leftPole)}</span>
          <span style="color: #0369a1; text-align: right;">10 · ${esc(rightPole)}</span>
        </div>
        <input type="range" min="0" max="10" value="${draft.score1 ?? 5}" ${isBridge ? 'disabled' : ''} oninput="window.tlabSetSpectrum(this.value)" style="width: 100%; cursor: pointer;" />
        <div style="text-align: center; font-family: monospace; font-weight: 900; font-size: 0.88rem; margin-top: 4px;">
          Your Judgement: ${draft.score1 ?? 5} / 10 ${isRevote ? '(Debate Revision)' : ''}
        </div>
      </div>
    </div>
  `;
}

function renderPupilLabHtml() {
  const ctrl = tlState.ctrl;
  const me = (tlState.pupils || []).find((p) => p.id === tlState.pupilId);

  if (!ctrl || !me) {
    return `
      <div style="position: fixed; inset: 0; z-index: 99996; background: rgba(9,13,22,0.84); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; font-family: 'Outfit', system-ui, sans-serif;">
        <div style="background: #ffffff; border-radius: 18px; max-width: 460px; width: 100%; padding: 22px 24px; border: 2px solid #0284c7; box-shadow: 0 24px 60px rgba(0,0,0,0.45);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <span style="background: #e0f2fe; color: #0369a1; font-size: 0.7rem; font-weight: 900; padding: 3px 9px; border-radius: 999px;">
              🧠 LIVE WORKBOOK THINKING LAB
            </span>
            <button type="button" onclick="window.closeLiveThinkingLab()" style="background:none;border:none;font-size:1.35rem;color:#64748b;cursor:pointer;">&times;</button>
          </div>
          <h2 style="margin: 0 0 6px 0; font-family: 'Playfair Display', Georgia, serif; font-size: 1.35rem; color: #0f172a;">
            Join Your Class Thinking Lab
          </h2>
          <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 10px;">
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:800;color:#0f172a;margin-bottom:4px;">1. Whiteboard Lab Code:</label>
              <input id="tlab-pupil-code-input" type="text" value="${esc(tlState.joinCode)}" oninput="window.tlabUpdateJoinField('code', this.value)" placeholder="e.g. BOSTON-42" maxlength="14" style="width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:2px solid #94a3b8;font-family:monospace;font-size:1.25rem;font-weight:900;text-transform:uppercase;text-align:center;" />
            </div>
            <div>
              <label style="display:block;font-size:0.74rem;font-weight:800;color:#0f172a;margin-bottom:4px;">2. Your Historian Callsign:</label>
              <select id="tlab-pupil-callsign-select" onchange="window.tlabUpdateJoinField('callsign', this.value)" style="width:100%;padding:9px;border-radius:9px;border:1.5px solid #cbd5e1;font-size:16px;font-weight:700;">
                ${THINKING_LAB_CALLSIGNS.map(
                  (cs) => `<option value="${esc(cs)}" ${tlState.callsign === cs ? 'selected' : ''}>${esc(cs)}</option>`,
                ).join('')}
              </select>
            </div>
            ${tlState.joinError ? `<div style="background:#fef2f2;color:#dc2626;border:1px solid #fecaca;border-radius:8px;padding:8px;font-size:0.78rem;font-weight:800;">⚠️ ${esc(tlState.joinError)}</div>` : ''}
            <button id="btn-tlab-pupil-join" type="button" onclick="window.submitTlabJoin()" style="background:linear-gradient(135deg,#0284c7 0%,#0369a1 100%);color:#ffffff;border:none;border-radius:11px;padding:12px;font-size:0.95rem;font-weight:900;cursor:pointer;">
              🧠 Enter Thinking Lab →
            </button>
          </div>
        </div>
      </div>
    `;
  }

  if (!tlState.draft || tlState.draft.archetype !== ctrl.archetype) {
    tlState.draft = createDefaultDraftForArchetype(ctrl.archetype);
  }
  const r = ctrl.recto || {};
  const isBridge = ctrl.phase === 'bridge';
  const isRevote = ctrl.phase === 'revote';
  const locked = Boolean(me.resp?.locked);

  const wbLabel = formatWbPageLabel(ctrl.wbPageNum);
  const wbUpper = formatWbPageUpper(ctrl.wbPageNum);

  return `
    <div style="position: fixed; inset: 0; z-index: 99996; background: rgba(9,13,22,0.82); backdrop-filter: blur(5px); display: flex; align-items: center; justify-content: center; padding: 12px; font-family: 'Outfit', system-ui, sans-serif;">
      <div style="background: #ffffff; border-radius: 18px; max-width: 580px; width: 100%; max-height: 93vh; overflow-y: auto; padding: 18px 20px; border: 2.5px solid ${isBridge ? '#10b981' : '#0284c7'}; box-shadow: 0 24px 60px rgba(0,0,0,0.45);">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 12px;">
          <div>
            <div style="font-size: 0.68rem; font-weight: 900; color: #64748b; font-family: monospace;">LAB ${esc(ctrl.roomCode)} · WORKBOOK ${wbUpper}</div>
            <div style="font-size: 0.9rem; font-weight: 900; color: #0f172a;">${esc(me.callsign)}</div>
          </div>
          <button type="button" onclick="window.closeLiveThinkingLab()" style="background:#f1f5f9;border:1px solid #cbd5e1;border-radius:7px;padding:4px 10px;font-size:0.74rem;font-weight:800;cursor:pointer;">Close</button>
        </div>

        ${
          isBridge
            ? `<div style="background: #ecfdf5; border: 1.5px solid #34d399; border-radius: 11px; padding: 11px 13px; margin-bottom: 12px;">
                 <div style="font-size: 0.74rem; font-weight: 900; color: #065f46; text-transform: uppercase;">✍️ Copy &amp; Write in Workbook (${wbLabel})</div>
                 <div style="font-size: 0.84rem; font-weight: 800; color: #0f172a; margin-top: 3px;">${esc(r.verdictPrompt || r.question || '')}</div>
                 <div style="font-size: 0.76rem; color: #047857; margin-top: 4px;"><strong>Connectives:</strong> ${esc(r.stems || r.sourceTask?.stems || '')}</div>
               </div>`
            : ''
        }

        ${renderPupilInteractiveBody(ctrl, tlState.draft, isBridge, isRevote)}

        ${
          !isBridge
            ? `<button id="btn-tlab-submit-resp" type="button" onclick="window.submitTlabResponse()" style="width: 100%; margin-top: 14px; background: linear-gradient(135deg, ${locked && !tlState.dirty ? '#10b981, #059669' : '#0284c7, #0369a1'}); color: #ffffff; border: none; border-radius: 11px; padding: 12px; font-size: 0.92rem; font-weight: 900; cursor: pointer;">
                 ${locked && !tlState.dirty ? '✓ Sent to Class Overlay! (Adjust & Tap to Update)' : isRevote ? '🔄 Send Revised Judgement to Whiteboard →' : '📡 Lock In & Send to Class Overlay →'}
               </button>`
            : ''
        }
      </div>
    </div>
  `;
}

function renderTlab() {
  const root = getTlabRoot();
  if (!tlState.role) {
    root.innerHTML = '';
    return;
  }
  root.innerHTML = tlState.role === 'host' ? renderHostLabHtml() : renderPupilLabHtml();
}

function startTlabPolling() {
  stopTlabPolling();
  tlState.pollTimer = setInterval(async () => {
    if (!tlState.roomCode || !tlState.role) return;
    try {
      const res = await tlabPoll(tlState.roomCode);
      if (res?.ok && res.ctrl) {
        const prevPhase = tlState.ctrl?.phase;
        tlState.ctrl = res.ctrl;
        tlState.pupils = res.pupils || [];
        const activeTag = document.activeElement?.tagName?.toLowerCase();
        // Never interrupt pupil while actively dragging a range slider or select
        if (tlState.role === 'host' || prevPhase !== res.ctrl.phase || (activeTag !== 'input' && activeTag !== 'select')) {
          renderTlab();
        }
      }
    } catch {}
  }, tlState.role === 'host' ? 1200 : 1500);
}

export function renderWorkbookThinkingLabBannerHTML(unitId, lessonIndex, lesson, wbPageNum, extraClass = '') {
  if (!lesson?.workbook_recto) return '';
  const meta = ARCHETYPE_BADGES[lesson.workbook_recto.archetype] || ARCHETYPE_BADGES.causal_pie;
  const staff = isStaffModeActive();
  const wbLabel = formatWbPageLabel(wbPageNum);
  const wbUpper = formatWbPageUpper(wbPageNum);
  const wbArg = JSON.stringify(wbPageNum || 4).replace(/"/g, '&quot;');

  return `
    <div class="hh-tlab-banner ${extraClass} no-print" style="margin: 0 0 12px 0; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); border: 1.5px solid #fbbf24; border-radius: 11px; padding: 12px 16px; color: #ffffff; display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap;">
      <div style="flex: 1; min-width: 230px;">
        <div style="font-size: 0.68rem; font-weight: 900; color: #fbbf24; text-transform: uppercase; letter-spacing: 0.07em;">
          ${meta.icon} LIVE CLASSROOM THINKING LAB · 1-TO-1 WITH WORKBOOK ${wbUpper}
        </div>
        <div style="font-size: 0.95rem; font-weight: 800; color: #ffffff; margin-top: 2px;">
          ${esc(lesson.workbook_recto.title)}
        </div>
        <div style="font-size: 0.76rem; color: #cbd5e1;">
          Think on laptops → Overlay all 28 judgements on the whiteboard → Debate &amp; write in your Pupil Workbook (${esc(wbLabel)}).
        </div>
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        ${
          staff
            ? `<button type="button" class="btn-launch-tlab-host" onclick="window.openLiveThinkingLabHost('${esc(unitId)}', ${lessonIndex}, ${wbArg})" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #0f172a; border: none; border-radius: 8px; padding: 9px 14px; font-size: 0.82rem; font-weight: 900; cursor: pointer;">
                 📡 Launch Class Lab
               </button>`
            : ''
        }
        <button type="button" onclick="window.openLiveThinkingLabPupil()" style="background: #0284c7; color: #ffffff; border: 1px solid #38bdf8; border-radius: 8px; padding: 9px 14px; font-size: 0.82rem; font-weight: 900; cursor: pointer;">
          🔑 Join Lab Code
        </button>
      </div>
    </div>
  `;
}

export function registerLiveThinkingLabGlobals() {
  if (typeof window === 'undefined' || window.__liveThinkingLabRegistered) return;
  window.__liveThinkingLabRegistered = true;

  window.openLiveThinkingLabHost = async function (unitId, lessonIndex = 0, wbPageRef = 4) {
    const unitData =
      window.currentUnitData ||
      window.appStore?.state?.activeUnitData ||
      (typeof window.getUnitData === 'function' ? window.getUnitData(unitId) : null);
    const lesson = unitData?.lessons?.[lessonIndex];
    const recto = lesson?.workbook_recto;
    if (!recto) return;

    const meta = ARCHETYPE_BADGES[recto.archetype] || ARCHETYPE_BADGES.causal_pie;
    const code = `${recto.codePrefix || meta.codePrefix}-${Math.floor(10 + Math.random() * 89)}`;
    const res = await tlabPost({
      action: 'tlab_create',
      roomCode: code,
      unitId: unitId || 'first_british_empire',
      unitTitle: unitData?.title || 'History Thinking Lab',
      lessonIndex,
      wbPageNum: wbPageRef,
      archetype: recto.archetype,
      recto,
    });
    if (!res?.ok || !res.ctrl) return;

    tlState.role = 'host';
    tlState.roomCode = res.ctrl.roomCode;
    tlState.hostToken = res.hostToken;
    tlState.ctrl = res.ctrl;
    tlState.pupils = [];
    renderTlab();
    startTlabPolling();
  };

  window.hostSetTlabPhase = async function (phase) {
    if (tlState.role !== 'host' || !tlState.roomCode) return;
    const res = await tlabPost({
      action: 'tlab_host',
      roomCode: tlState.roomCode,
      hostToken: tlState.hostToken,
      phase,
    });
    if (res?.ok && res.ctrl) {
      tlState.ctrl = res.ctrl;
      if (Array.isArray(res.pupils)) tlState.pupils = res.pupils;
      renderTlab();
    }
  };

  window.toggleTlabSpaghetti = function () {
    tlState.showSpaghettiCurves = !tlState.showSpaghettiCurves;
    renderTlab();
  };

  window.tlabSelectPonr = function (idx) {
    tlState.selectedPonrIdx = tlState.selectedPonrIdx === idx ? null : idx;
    renderTlab();
  };

  window.tlabSelectPyramid = function (idx) {
    tlState.selectedPyramidIdx = tlState.selectedPyramidIdx === idx ? null : idx;
    renderTlab();
  };

  window.tlabStartTimer = function (secs) {
    stopTlabTimer();
    tlState.timerRemaining = Math.max(10, Number(secs) || 120);
    renderTlab();
    tlState.timerInterval = setInterval(() => {
      tlState.timerRemaining = Math.max(0, tlState.timerRemaining - 1);
      const readout = document.getElementById('tlab-timer-readout');
      if (readout) {
        readout.textContent = tlState.timerRemaining > 0 ? `⏱️ ${formatTimerClock(tlState.timerRemaining)}` : '⏰ Time!';
        readout.style.color = tlState.timerRemaining <= 10 ? '#f87171' : tlState.timerRemaining <= 30 ? '#fbbf24' : '#4ade80';
      }
      if (tlState.timerRemaining <= 0) {
        clearInterval(tlState.timerInterval);
        tlState.timerInterval = null;
      }
    }, 1000);
  };

  window.tlabStopTimer = function () {
    stopTlabTimer();
    renderTlab();
  };

  window.copyTlabLink = function (url) {
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).catch(() => {});
    if (typeof window.showChessToast === 'function') {
      window.showChessToast('📋 Copied 1-Click Thinking Lab Link!', 'success');
    }
  };

  window.openLiveThinkingLabPupil = async function (prefillCode = '', autoJoin = false) {
    stopTlabPolling();
    tlState.role = 'pupil';
    tlState.roomCode = '';
    tlState.ctrl = null;
    tlState.pupils = [];
    tlState.pupilId = getOrCreateDeviceId();
    tlState.callsign =
      THINKING_LAB_CALLSIGNS[Math.floor(Math.random() * THINKING_LAB_CALLSIGNS.length)];
    tlState.joinCode = prefillCode ? String(prefillCode).trim().toUpperCase() : '';
    tlState.joinError = '';
    tlState.dirty = false;
    renderTlab();
    if (autoJoin && tlState.joinCode) {
      await window.submitTlabJoin();
    }
  };

  window.tlabUpdateJoinField = function (field, val) {
    if (field === 'code') tlState.joinCode = String(val || '').toUpperCase();
    if (field === 'callsign') tlState.callsign = val;
  };

  window.submitTlabJoin = async function () {
    const code = String(tlState.joinCode || '')
      .trim()
      .toUpperCase();
    if (!/^[A-Z]{4,8}-\d{2,3}$/.test(code)) {
      tlState.joinError = 'Enter the 6-letter Lab Code on the whiteboard (e.g. BOSTON-42).';
      renderTlab();
      return;
    }
    const res = await tlabPost({
      action: 'tlab_pupil',
      roomCode: code,
      pupilId: tlState.pupilId,
      callsign: tlState.callsign,
      resp: { locked: false },
    });
    if (!res?.ok || !res.ctrl) {
      tlState.joinError = res?.error || 'Lab not found — check the whiteboard code!';
      renderTlab();
      return;
    }
    tlState.roomCode = code;
    tlState.ctrl = res.ctrl;
    if (res.pupil?.callsign) tlState.callsign = res.pupil.callsign;
    tlState.draft = createDefaultDraftForArchetype(res.ctrl.archetype);
    const poll = await tlabPoll(code);
    tlState.pupils = poll?.pupils || [res.pupil];
    renderTlab();
    startTlabPolling();
  };

  // Interactive Draft Mutators
  window.tlabAdjustPie = function (idx, rawVal) {
    const d = tlState.draft;
    if (!d) return;
    const val = Math.max(0, Math.min(100, Number(rawVal) || 0));
    const others = [0, 1, 2, 3].filter((i) => i !== idx);
    const rem = 100 - val;
    const otherSum = others.reduce((s, i) => s + (d.slices[i] || 0), 0);
    d.slices[idx] = val;
    if (otherSum <= 0) {
      others.forEach((i) => (d.slices[i] = Math.floor(rem / 3)));
    } else {
      others.forEach((i) => (d.slices[i] = Math.round(((d.slices[i] || 0) / otherSum) * rem)));
    }
    d.slices = normalizeSlicesTo100(d.slices);
    tlState.dirty = true;
    renderTlab();
  };

  window.tlabSetGraphPt = function (idx, val) {
    if (!tlState.draft) return;
    tlState.draft.points[idx] = Math.max(0, Math.min(10, Number(val) || 0));
    tlState.dirty = true;
    renderTlab();
  };

  window.tlabSetPonr = function (idx) {
    if (!tlState.draft) return;
    tlState.draft.ponrIdx = idx;
    tlState.dirty = true;
    renderTlab();
  };

  window.tlabMoveRank = function (pos, delta) {
    if (!tlState.draft) return;
    const next = pos + delta;
    const arr = tlState.draft.ranks;
    if (next < 0 || next >= arr.length) return;
    [arr[pos], arr[next]] = [arr[next], arr[pos]];
    tlState.dirty = true;
    renderTlab();
  };

  window.tlabToggleClause = function (idx) {
    if (!tlState.draft) return;
    const cur = tlState.draft.clauseIndices || [];
    if (cur.includes(idx)) {
      tlState.draft.clauseIndices = cur.filter((x) => x !== idx);
    } else {
      tlState.draft.clauseIndices = [...cur.slice(-1), idx];
    }
    tlState.dirty = true;
    renderTlab();
  };

  window.tlabSetLegCargo = function (lIdx, val) {
    if (!tlState.draft) return;
    tlState.draft.legMatches[lIdx] = Number(val) || 0;
    tlState.dirty = true;
    renderTlab();
  };

  window.tlabSetSpectrum = function (val) {
    if (!tlState.draft) return;
    tlState.draft.score1 = Math.max(0, Math.min(10, Number(val) || 0));
    tlState.dirty = true;
    renderTlab();
  };

  window.submitTlabResponse = async function () {
    if (!tlState.roomCode || !tlState.ctrl || !tlState.draft) return;
    const d = tlState.draft;
    const isRevote = tlState.ctrl.phase === 'revote';
    const resp = {
      slices: d.slices,
      points: d.points,
      ponrIdx: d.ponrIdx,
      score1: d.score1,
      ranks: d.ranks,
      legMatches: d.legMatches,
      clauseIndices: d.clauseIndices,
      locked: true,
    };
    if (isRevote) {
      resp.revSlices = [...d.slices];
      resp.revPoints = [...d.points];
      resp.revPonrIdx = d.ponrIdx;
      resp.score2 = d.score1;
      resp.revRanks = [...d.ranks];
      resp.revised = true;
    }
    const res = await tlabPost({
      action: 'tlab_pupil',
      roomCode: tlState.roomCode,
      pupilId: tlState.pupilId,
      callsign: tlState.callsign,
      resp,
    });
    if (res?.ok && res.pupil) {
      tlState.dirty = false;
      const idx = (tlState.pupils || []).findIndex((p) => p.id === tlState.pupilId);
      if (idx >= 0) tlState.pupils[idx] = res.pupil;
      else tlState.pupils.push(res.pupil);
      renderTlab();
    }
  };

  window.closeLiveThinkingLab = function () {
    stopTlabPolling();
    stopTlabTimer();
    tlState.role = null;
    tlState.roomCode = '';
    tlState.ctrl = null;
    tlState.pupils = [];
    tlState.selectedPonrIdx = null;
    tlState.selectedPyramidIdx = null;
    renderTlab();
  };
}
