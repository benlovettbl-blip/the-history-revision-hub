/**
 * HistoryStep: Step Into — v0.6 Zero-Slider Studio & Projector Engine
 *
 * Features:
 * - Full-Frame Era Dissolve + optional Side-by-Side comparison (zero curtain sliders)
 * - Stateful Pause / Resume across audio controls and Full-Screen Salient Map modal
 * - Persistent Right-Hand Salient Map in both Studio Mode & Board Mode Map Rail
 * - Zero window.speechSynthesis, zero external CDN/tracker calls
 */

import { resolveAudioUrl as resolveCdnAudioUrl } from './assets.js';

const ESC_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function esc(val) {
  return String(val ?? '').replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);
}

function buildSalientElevationSvg(profile, activeKm) {
  const pts = Array.isArray(profile?.points) && profile.points.length
    ? profile.points
    : [
        { km: 0, elevM: 18, landmark: 'Yser Canal', note: 'Lowland canal bank (18m)' },
        { km: 1.12, elevM: 21, landmark: 'Ypres', note: 'Town basin (21m)' },
        { km: 5.03, elevM: 24, landmark: 'Steenbeek', note: 'Low stream valley (24m)' },
        { km: 6.31, elevM: 33, landmark: 'Frezenberg', note: 'Intermediate spur (33m)' },
        { km: 10.16, elevM: 44, landmark: 'Tyne Cot', note: 'Western ridge slope (44m)' },
        { km: 12.33, elevM: 54, landmark: 'Passchendaele Crest', note: 'Commanding ridge line (54m)' },
      ];

  const xMin = 68;
  const xMax = 844;
  const yBottom = 420; // 0m
  const maxElev = 60;
  const yTop = 140; // 60m
  const maxKm = pts[pts.length - 1].km || 12.33;
  const mapX = (km) => +(xMin + (km / maxKm) * (xMax - xMin)).toFixed(1);
  const mapY = (m) => +(yBottom - (m / maxElev) * (yBottom - yTop)).toFixed(1);

  const lineCoords = pts.map((p) => `${mapX(p.km)},${mapY(p.elevM)}`).join(' ');
  const areaPath = `M ${mapX(pts[0].km)} ${yBottom} L ${pts.map((p) => `${mapX(p.km)} ${mapY(p.elevM)}`).join(' L ')} L ${mapX(pts[pts.length - 1].km)} ${yBottom} Z`;

  const crest = pts[pts.length - 1];
  const ypres = pts.find((p) => p.landmark === 'Ypres') || pts[1];
  const cx1 = mapX(crest.km);
  const cy1 = mapY(crest.elevM);
  const yx = mapX(ypres.km);
  const yy = mapY(ypres.elevM);

  // Key 6 landmarks shown interactively without label collision
  const landmarkConfigs = [
    { name: 'Yser Canal', tx: 76, ty: 222, anchor: 'start', pos: 'above' },
    { name: 'Ypres', tx: 146, ty: 382, anchor: 'middle', pos: 'below' },
    { name: 'Steenbeek', tx: 384, ty: 382, anchor: 'middle', pos: 'below' },
    { name: 'Frezenberg', tx: 492, ty: 332, anchor: 'middle', pos: 'below' },
    { name: 'Tyne Cot', tx: 698, ty: 294, anchor: 'middle', pos: 'below' },
    { name: 'Passchendaele Crest', tx: 844, ty: 120, anchor: 'end', pos: 'above' },
  ];

  const waypointsHtml = landmarkConfigs
    .map((cfg) => {
      const p = pts.find((pt) => pt.landmark === cfg.name);
      if (!p) return '';
      const px = mapX(p.km);
      const py = mapY(p.elevM);
      const isAct = Number(activeKm) === Number(p.km);
      const lineY2 = cfg.pos === 'above' ? cfg.ty + 8 : cfg.ty - 14;
      const lblY = cfg.ty;
      return `
        <g
          class="si-elev-point ${isAct ? 'is-active' : ''}"
          data-si-action="select-elev"
          data-elev-km="${p.km}"
          tabindex="0"
          role="button"
          aria-label="${esc(p.landmark)} (${p.elevM} metres)"
        >
          <line x1="${px}" y1="${py}" x2="${cfg.tx}" y2="${lineY2}" stroke="${isAct ? '#f5c85c' : '#64748b'}" stroke-width="1" stroke-dasharray="2 2"/>
          <circle cx="${px}" cy="${py}" r="18" fill="transparent"/>
          <circle class="si-elev-ring" cx="${px}" cy="${py}" r="10" fill="none" stroke="#f5c85c" stroke-width="1.6"/>
          <circle class="si-elev-dot" cx="${px}" cy="${py}" r="${isAct ? 6 : 4.6}" fill="${isAct ? '#f5c85c' : '#f8fafc'}" stroke="#0b1220" stroke-width="2"/>
          <text x="${cfg.tx}" y="${lblY}" text-anchor="${cfg.anchor}" fill="${isAct ? '#fde68a' : '#e2e8f0'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">${esc(p.landmark)} &middot; ${p.elevM}m</text>
        </g>
      `;
    })
    .join('');

  const kmTicks = [0, 2, 4, 6, 8, 10, 12]
    .map((km) => {
      const tx = mapX(km);
      return `
        <line x1="${tx}" y1="${yBottom}" x2="${tx}" y2="${yBottom + 6}" stroke="#475569" stroke-width="1.2"/>
        <text x="${tx}" y="${yBottom + 20}" text-anchor="middle" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">${km} km</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 920 490" role="img" aria-label="Modern topographic elevation profile from Yser Canal (18m) to Passchendaele Crest (54m) based on Copernicus DEM satellite data">
      <defs>
        <linearGradient id="siTerrainFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#475569" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0.95"/>
        </linearGradient>
      </defs>

      <rect width="920" height="490" fill="#0b1220" rx="8"/>
      <rect x="0.5" y="0.5" width="919" height="489" fill="none" stroke="#1e293b" rx="8"/>

      <text x="36" y="34" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.4">MODERN TOPOGRAPHIC PROFILE &middot; 12.3 KM WEST-TO-EAST TRANSECT</text>
      <text x="36" y="60" fill="#f8fafc" font-family="'Playfair Display', Georgia, serif" font-size="20" font-weight="700">Yser Canal (18m) to Passchendaele Crest (54m)</text>
      <text x="884" y="60" text-anchor="end" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">${esc(profile?.source || 'Copernicus DEM (ESA) · Vertical scale 45×')}</text>
      <line x1="36" y1="76" x2="884" y2="76" stroke="#1e293b" stroke-width="1"/>

      <!-- Elevation Gridlines -->
      <g stroke="#1e293b" stroke-width="1" stroke-dasharray="3 4">
        <line x1="${xMin}" y1="${mapY(15)}" x2="${xMax}" y2="${mapY(15)}"/>
        <line x1="${xMin}" y1="${mapY(30)}" x2="${xMax}" y2="${mapY(30)}"/>
        <line x1="${xMin}" y1="${mapY(45)}" x2="${xMax}" y2="${mapY(45)}"/>
        <line x1="${xMin}" y1="${mapY(60)}" x2="${xMax}" y2="${mapY(60)}"/>
      </g>
      <g fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600" text-anchor="end">
        <text x="58" y="${yBottom + 4}">0m</text>
        <text x="58" y="${mapY(15) + 4}">15m</text>
        <text x="58" y="${mapY(30) + 4}">30m</text>
        <text x="58" y="${mapY(45) + 4}">45m</text>
        <text x="58" y="${mapY(60) + 4}">60m</text>
      </g>
      <line x1="${xMin}" y1="${yTop - 6}" x2="${xMin}" y2="${yBottom}" stroke="#334155" stroke-width="1.2"/>
      <line x1="${xMin}" y1="${yBottom}" x2="${xMax}" y2="${yBottom}" stroke="#334155" stroke-width="1.2"/>

      <!-- Mathematical Line of Sight Wedge & Vector -->
      <polygon points="${cx1},${cy1} ${yx},${yy - 42} ${yx},${yy}" fill="rgba(248, 113, 113, 0.08)"/>
      <line x1="${cx1}" y1="${cy1}" x2="${yx}" y2="${yy}" stroke="#f87171" stroke-width="1.8" stroke-dasharray="6 4"/>
      <text x="488" y="216" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="700" transform="rotate(-12.3 488 216)">Direct line of sight from Passchendaele Crest into Ypres Basin</text>

      <!-- Real Copernicus DEM Terrain Curve -->
      <path d="${areaPath}" fill="url(#siTerrainFill)"/>
      <polyline points="${lineCoords}" fill="none" stroke="#f5c85c" stroke-width="2.4" stroke-linejoin="round"/>

      <!-- Elevation Delta Indicator (+33m above Ypres) -->
      <line x1="${cx1}" y1="${yy}" x2="862" y2="${yy}" stroke="#475569" stroke-width="1" stroke-dasharray="3 3"/>
      <line x1="${cx1}" y1="${cy1}" x2="862" y2="${cy1}" stroke="#475569" stroke-width="1" stroke-dasharray="3 3"/>
      <line x1="862" y1="${cy1}" x2="862" y2="${yy}" stroke="#f87171" stroke-width="1.5"/>
      <text x="869" y="${Math.round((cy1 + yy) / 2) + 4}" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">+33m</text>

      <!-- Clickable Landmark Waypoints -->
      ${waypointsHtml}

      <!-- Bottom KM Axis -->
      ${kmTicks}
      <text x="36" y="468" fill="#64748b" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">WEST (YSER CANAL)</text>
      <text x="884" y="468" text-anchor="end" fill="#64748b" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">EAST (PASSCHENDAELE)</text>
      <text x="460" y="468" text-anchor="middle" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="10">Click any white waypoint circle to inspect its satellite elevation</text>
    </svg>
  `;
}

function buildChainOfEvacuationSvg() {
  const stages = [
    {
      x: 36,
      num: '1',
      code: 'STAGE 1 · RAP',
      title: 'Regimental Aid Post',
      sub: '200m behind front line',
      bullets: ['1 Medical Officer + bearers', 'First field dressings applied', 'Return walking wounded'],
      active: false,
    },
    {
      x: 256,
      num: '2',
      code: 'STAGE 2 · YOU ARE HERE',
      title: 'Essex Farm Bunkers',
      sub: 'Yser Canal Bank (2 km N)',
      bullets: ['Concrete shelter from shells', 'Anti-tetanus &amp; morphine', 'Triage tags &amp; splints'],
      footNote: '6 bearers · up to 6 hrs in mud',
      active: true,
    },
    {
      x: 476,
      num: '3',
      code: 'STAGE 3 · CCS',
      title: 'Remy Siding CCS',
      sub: 'Poperinghe railhead (12 km)',
      bullets: ['3-stream surgical sorting', 'Resuscitation shock wards', 'Emergency operating tables'],
      active: false,
    },
    {
      x: 696,
      num: '4',
      code: 'STAGE 4 · BASE',
      title: 'Base Hospitals',
      sub: 'Boulogne &amp; Calais coast',
      bullets: ['Hospital train or canal barge', 'Specialist X-ray &amp; blood units', 'Long surgical recovery'],
      active: false,
    },
  ];

  const cardsHtml = stages
    .map((s) => {
      const cx = s.x + 93;
      const borderCol = s.active ? '#d4af37' : '#334155';
      const fillCol = s.active ? '#1a160c' : '#0f172a';
      const badgeBg = s.active ? '#d4af37' : '#1e293b';
      const badgeFg = s.active ? '#0b111e' : '#94a3b8';
      const lines = s.bullets
        .map(
          (b, bi) =>
            `<text x="${cx}" y="${266 + bi * 23}" text-anchor="middle" fill="#cbd5e1" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="500">${b}</text>`,
        )
        .join('');
      const foot = s.footNote
        ? `<rect x="${s.x + 12}" y="336" width="162" height="24" rx="5" fill="rgba(212, 175, 55, 0.14)" stroke="rgba(212, 175, 55, 0.35)"/>
           <text x="${cx}" y="352" text-anchor="middle" fill="#f5c85c" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">${s.footNote}</text>`
        : `<text x="${cx}" y="352" text-anchor="middle" fill="#64748b" font-family="Inter, system-ui, sans-serif" font-size="10.5">RAMC evacuation stage</text>`;
      return `
        <rect x="${s.x}" y="126" width="186" height="246" rx="10" fill="${fillCol}" stroke="${borderCol}" stroke-width="${s.active ? '2' : '1.2'}"/>
        <rect x="${s.x + 16}" y="138" width="154" height="20" rx="10" fill="${badgeBg}"/>
        <text x="${cx}" y="152" text-anchor="middle" fill="${badgeFg}" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800" letter-spacing="0.7">${s.code}</text>
        <text x="${cx}" y="182" text-anchor="middle" fill="#f8fafc" font-family="'Playfair Display', Georgia, serif" font-size="15.5" font-weight="700">${s.title}</text>
        <text x="${cx}" y="200" text-anchor="middle" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">${s.sub}</text>
        <circle cx="${cx}" cy="226" r="14" fill="${s.active ? '#f5c85c' : '#38bdf8'}"/>
        <text x="${cx}" y="231" text-anchor="middle" fill="#0b111e" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">${s.num}</text>
        <line x1="${s.x + 18}" y1="247" x2="${s.x + 168}" y2="247" stroke="#1e293b" stroke-width="1"/>
        ${lines}
        ${foot}
      `;
    })
    .join('');

  const links = [
    { x1: 222, x2: 256, label: 'Stretchers (Mud)' },
    { x1: 442, x2: 476, label: 'Ambulance Wagon' },
    { x1: 662, x2: 696, label: 'Hospital Train' },
  ]
    .map((lk) => {
      const mx = (lk.x1 + lk.x2) / 2;
      return `
        <line x1="${lk.x1}" y1="226" x2="${lk.x2 - 5}" y2="226" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3"/>
        <polygon points="${lk.x2 - 7},221 ${lk.x2},226 ${lk.x2 - 7},231" fill="#38bdf8"/>
        <rect x="${mx - 48}" y="102" width="96" height="19" rx="4" fill="#0f172a" stroke="#334155" stroke-width="1"/>
        <text x="${mx}" y="115" text-anchor="middle" fill="#7dd3fc" font-family="Inter, system-ui, sans-serif" font-size="9.5" font-weight="700">${lk.label}</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 920 490" role="img" aria-label="Modern educational schematic tracing the four-stage British Army Chain of Evacuation from Ypres trenches to base hospitals">
      <rect width="920" height="490" fill="#0b1220" rx="8"/>
      <rect x="0.5" y="0.5" width="919" height="489" fill="none" stroke="#1e293b" rx="8"/>

      <text x="36" y="34" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.4">MODERN SCHEMATIC &middot; BRITISH ARMY CHAIN OF EVACUATION (YPRES SECTOR)</text>
      <text x="36" y="60" fill="#f8fafc" font-family="'Playfair Display', Georgia, serif" font-size="20" font-weight="700">Moving Casualties From Frontline Trenches to Coastal Hospitals</text>
      <line x1="36" y1="76" x2="884" y2="76" stroke="#1e293b" stroke-width="1"/>

      ${links}
      ${cardsHtml}

      <rect x="36" y="396" width="848" height="58" rx="8" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
      <text x="460" y="421" text-anchor="middle" fill="#f8fafc" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="700">Medical Bottleneck: Between Stages 2 and 3, ambulances rolled along shelled cobbles under direct artillery observation.</text>
      <text x="460" y="439" text-anchor="middle" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="11">Reinforced bunkers and anti-tetanus serum at Essex Farm stabilised casualties before ambulance evacuation.</text>
    </svg>
  `;
}

function buildMiniMapOverlaySvg(stands, activeIdx, _prevIdx, aspect = 2.25, showCone = true, useYpresOffsets = true) {
  const getX = (s) => s?.orientation?.locatorX ?? s?.orientation?.mapX ?? 50;
  const getY = (s) => s?.orientation?.locatorY ?? s?.orientation?.mapY ?? 50;

  const TOWN_PCT_OFFSETS = useYpresOffsets
    ? {
        0: [-2.4, -1.4],
        1: [0.2, 6.0],
        5: [2.4, -4.2],
      }
    : {};

  const getVisualPct = (s, idx) => {
    const [dxPct, dyPct] = TOWN_PCT_OFFSETS[idx] || [0, 0];
    return [getX(s) + dxPct, getY(s) + dyPct];
  };

  const active = stands[activeIdx];
  const [axPct, ayPct] = getVisualPct(active, activeIdx);
  const ax = axPct * aspect;
  const ay = ayPct;
  const rawBearing = active?.orientation?.compassBearingDeg;
  const hasBearing = rawBearing !== null && rawBearing !== undefined && Number.isFinite(Number(rawBearing));
  const deg = hasBearing ? Number(rawBearing) : 0;

  const rad = ((deg - 90) * Math.PI) / 180;
  const r1 = rad - 0.34;
  const r2 = rad + 0.34;
  const len = 22;
  const x1 = ax + Math.cos(r1) * len;
  const y1 = ay + Math.sin(r1) * len;
  const x2 = ax + Math.cos(r2) * len;
  const y2 = ay + Math.sin(r2) * len;

  const nodeButtons = stands
    .map((s, idx) => {
      const [sxPct, syPct] = getVisualPct(s, idx);
      return `
        <button
          type="button"
          class="si-minimap-node ${idx === activeIdx ? 'is-active' : ''}"
          style="left:${sxPct}%;top:${syPct}%;"
          data-si-action="minimap-jump"
          data-stand-idx="${idx}"
          aria-label="Jump to Site ${s.order}: ${esc(s.shortTitle)}"
          title="Site ${s.order}: ${esc(s.shortTitle)}"
        >${s.order}</button>
      `;
    })
    .join('');

  const vw = +(aspect * 100).toFixed(2);
  const coneHtml = hasBearing
    ? `<polygon class="si-minimap-cone ${showCone ? 'is-visible' : ''}" points="${ax.toFixed(2)},${ay.toFixed(2)} ${x1.toFixed(2)},${y1.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)}" fill="rgba(245, 200, 92, 0.44)"/>`
    : '';

  return `
    <svg class="si-minimap-overlay" viewBox="0 0 ${vw} 100" preserveAspectRatio="none" aria-hidden="true">
      ${coneHtml}
    </svg>
    <span class="si-minimap-pulse" style="left:${axPct}%;top:${ayPct}%;" aria-hidden="true"></span>
    ${nodeButtons}
  `;
}

export class StepIntoEngine {
  constructor(rootEl, data, options = {}) {
    this.root = rootEl;
    this.data = data;
    this.stands = Array.isArray(data?.stands) ? data.stands : [];
    const maxStand = Math.max(0, this.stands.length - 1);
    const startStandIdx = Math.max(0, Math.min(maxStand, Number(options.initialStandIdx) || 0));
    this._onExit = typeof options.onExit === 'function' ? options.onExit : null;
    this._backLabel = options.backLabel || 'Back';
    this.state = {
      standIdx: startStandIdx,
      prevStandIdx: null,
      beatIdx: 0,
      activeTab: 'story', // 'story' | 'archive' | 'voices' | 'discuss'
      boardMode: false,
      boardShowMap: true,
      boardPopup: null,
      hidePins: false,
      activeEraIdx: 0,
      eraSideBySide: false,
      mapOverlayOn: true,
      mapZoom: 1,
      mapPanX: 0,
      mapPanY: 0,
      mapSightlineView: false,
      activePinId: null,
      activeElevKm: 12.33,
      altViewActive: false,
      autoTourRunning: false,
      pauseBetweenStands: false,
      hopOverlayTargetIdx: null,
      hopToastText: '',
      journeyComplete: false,
      mapExpanded: false,
      dialogMapLayer: 'topo',
      dialogMapZoom: 1,
      dialogMapPanX: 0,
      dialogMapPanY: 0,
      dialogOverlayOn: true,
      cutawayVisible: false,
      cutawayDismissedBeatKey: null,
      cutawayAutoClosedBeatKey: null,
      cutawayManualOpen: false,
      reflectionAnswers: {},
      audioPlayingKind: null,
      audioPausedKind: null,
      activeVoiceIdx: null,
      audioTimeLabel: 'Studio Audio Ready',
      audioProgressPct: 0,
    };
    this._audio = null;
    this._autoTimer = null;
    this._hopTimer = null;
    this._toastTimer = null;
    this._resumeAfterMapModal = null;
    this._resumeAfterBoardPopup = null;
    this._imgAspectCache = new Map();
    this._stageResizeObserver = null;
    this._dialogResizeObserver = null;
    this._drag = null;
    this._dialogDrag = null;
    this.bindGlobalKeys();
    this.render();
  }

  bindGlobalKeys() {
    this._onKeyDown = (e) => {
      if (e.target && e.target.closest('INPUT, TEXTAREA, SELECT')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        if (this.state.mapExpanded || this.state.boardPopup) return;
        e.preventDefault();
        this.stepNarration(e.key === 'ArrowRight' ? 1 : -1);
        return;
      }
      if (e.target && e.target.closest('BUTTON, A, [role="button"], [tabindex]')) return;
      if (e.key === 'b' || e.key === 'B') {
        if (this.state.boardMode && this.state.boardPopup) {
          this.closeBoardPopup();
        }
        this.state.boardMode = !this.state.boardMode;
        this.state.boardPopup = null;
        this.render();
      } else if (e.key === 'q' || e.key === 'Q') {
        if (this.state.boardMode) {
          this.openBoardPopup('discuss');
        }
      } else if (e.key === 'Escape') {
        if (this.state.boardMode && this.state.boardPopup) {
          this.closeBoardPopup();
        } else if (!this.state.mapExpanded && this._onExit) {
          e.preventDefault();
          const exitCb = this._onExit;
          this.destroy();
          exitCb();
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        this.toggleAutoTour();
      }
    };
    document.addEventListener('keydown', this._onKeyDown);
  }

  destroy() {
    this.stopAutoTour();
    this.stopAudio();
    if (this._toastTimer) {
      clearTimeout(this._toastTimer);
      this._toastTimer = null;
    }
    if (this._stageResizeObserver) {
      this._stageResizeObserver.disconnect();
      this._stageResizeObserver = null;
    }
    if (this._dialogResizeObserver) {
      this._dialogResizeObserver.disconnect();
      this._dialogResizeObserver = null;
    }
    if (this._onKeyDown) document.removeEventListener('keydown', this._onKeyDown);
  }

  formatSec(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  resolveAudioUrl(src) {
    return resolveCdnAudioUrl(src);
  }

  stopAudio() {
    if (this._audio) {
      this._audio.ontimeupdate = null;
      this._audio.onended = null;
      this._audio.onerror = null;
      this._audio.onloadedmetadata = null;
      try {
        this._audio.pause();
        this._audio.removeAttribute('src');
        this._audio.load();
      } catch (_) {}
      this._audio = null;
    }
    this.state.audioPlayingKind = null;
    this.state.audioPausedKind = null;
    this.state.activeVoiceIdx = null;
    this.state.audioProgressPct = 0;
    this.state.audioTimeLabel = 'Studio Audio Ready';
    this.syncCutawayInPlace();
    this.updateAudioUiInPlace();
  }

  pauseAudio() {
    if (this._autoTimer) {
      clearTimeout(this._autoTimer);
      this._autoTimer = null;
    }
    if (this._hopTimer) {
      clearTimeout(this._hopTimer);
      this._hopTimer = null;
    }
    const kind = this.state.audioPlayingKind;
    if (this._audio && kind) {
      try {
        this._audio.pause();
      } catch (_) {}
      const dur = Number.isFinite(this._audio.duration) && this._audio.duration > 0 ? this._audio.duration : 0;
      const cur = Number.isFinite(this._audio.currentTime) ? this._audio.currentTime : 0;
      this.state.audioPlayingKind = null;
      this.state.audioPausedKind = kind;
      this.state.audioTimeLabel = dur > 0
        ? `Paused · ${this.formatSec(cur)} / ${this.formatSec(dur)}`
        : 'Audio Paused';
      this.updateAudioUiInPlace();
      return;
    }
    this.state.audioPlayingKind = null;
    this.state.audioTimeLabel = 'Audio Paused';
    this.updateAudioUiInPlace();
  }

  resumeAudio() {
    const pausedKind = this.state.audioPausedKind;
    if (!this._audio || !pausedKind) return false;
    this.state.audioPlayingKind = pausedKind;
    this.state.audioPausedKind = null;
    const dur = Number.isFinite(this._audio.duration) && this._audio.duration > 0 ? this._audio.duration : 0;
    const cur = Number.isFinite(this._audio.currentTime) ? this._audio.currentTime : 0;
    if (pausedKind === 'beat') {
      this.state.audioTimeLabel = dur > 0
        ? `Playing · ${this.formatSec(cur)} / ${this.formatSec(dur)}`
        : 'Playing Studio Audio...';
    } else {
      this.state.audioTimeLabel = 'Playing Eyewitness Voice...';
    }
    this.updateAudioUiInPlace();
    const p = this._audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (!this._audio) return;
        this.stopAudio();
      });
    }
    return true;
  }

  updateAudioUiInPlace() {
    const capBar = this.root.querySelector('.si-live-caption-bar');
    const showCaption = this.state.audioPlayingKind === 'beat' || (this.state.audioPausedKind === 'beat' && Boolean(this._audio));
    if (capBar) {
      capBar.classList.toggle('is-visible', showCaption);
      capBar.classList.toggle('is-compact-story', !this.state.boardMode && this.state.activeTab === 'story');
    }

    const statusEl = this.root.querySelector('.si-beat-audio-status');
    if (statusEl) {
      statusEl.textContent = this.state.autoTourRunning && this.state.audioPlayingKind !== 'beat'
        ? 'Auto-Advance Active'
        : this.state.audioTimeLabel;
    }
    const tourBtn = this.root.querySelector('[data-si-action="toggle-auto-tour"]');
    if (tourBtn) {
      const pausedBeat = !this.state.autoTourRunning && this.state.audioPausedKind === 'beat' && Boolean(this._audio);
      tourBtn.classList.toggle('is-gold', this.state.autoTourRunning);
      tourBtn.classList.toggle('is-active', !this.state.autoTourRunning);
      tourBtn.innerHTML = this.state.autoTourRunning
        ? '<span>&#9208; Pause</span>'
        : pausedBeat
          ? '<span>&#9654; Resume</span>'
          : '<span>&#9654; Play</span>';
    }
    const fill = this.root.querySelector('.si-beat-progress-fill');
    if (fill) {
      const isFallbackAnim = this.state.autoTourRunning && !this._audio;
      fill.classList.toggle('is-animating', isFallbackAnim);
      if (!isFallbackAnim) {
        fill.style.width = `${Math.max(0, Math.min(100, this.state.audioProgressPct || 0))}%`;
      } else {
        fill.style.width = '';
      }
    }
    const beats = this.stands[this.state.standIdx]?.audio?.beats || [];
    const isFirstGlobal = this.state.standIdx === 0 && this.state.beatIdx <= 0;
    const isLastGlobal = this.state.standIdx === this.stands.length - 1 && this.state.beatIdx >= Math.max(0, beats.length - 1);
    const prevStepBtn = this.root.querySelector('[data-si-action="step-beat-prev"]');
    if (prevStepBtn) prevStepBtn.disabled = isFirstGlobal;
    const nextStepBtn = this.root.querySelector('[data-si-action="step-beat-next"]');
    if (nextStepBtn) nextStepBtn.disabled = isLastGlobal;
    this.root.querySelectorAll('.si-voice-btn[data-voice-idx]').forEach((btn) => {
      const vIdx = Number(btn.dataset.voiceIdx);
      const isPlaying = this.state.audioPlayingKind === 'voice' && this.state.activeVoiceIdx === vIdx;
      btn.classList.toggle('is-playing', isPlaying);
      btn.innerHTML = isPlaying ? '&#9209; Stop' : '&#9654; Listen';
    });
  }

  playAudioFile(src, { kind, voiceIdx = null, onEnded = null, onFail = null } = {}) {
    this.stopAudio();
    const audio = new Audio(this.resolveAudioUrl(src));
    audio.preload = 'auto';
    this._audio = audio;
    this.state.audioPlayingKind = kind;
    this.state.audioPausedKind = null;
    this.state.activeVoiceIdx = voiceIdx;
    this.state.audioProgressPct = 0;
    this.state.audioTimeLabel = kind === 'beat' ? 'Playing Studio Audio...' : 'Playing Eyewitness Voice...';
    if (kind === 'beat') this.syncCutawayInPlace();
    this.updateAudioUiInPlace();

    audio.ontimeupdate = () => {
      if (this._audio !== audio) return;
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
      if (dur > 0) {
        const pct = (audio.currentTime / dur) * 100;
        this.state.audioProgressPct = Math.round(pct);
        if (kind === 'beat' && this.state.audioPlayingKind === 'beat') {
          this.state.audioTimeLabel = `Playing · ${this.formatSec(audio.currentTime)} / ${this.formatSec(dur)}`;
          const stand = this.stands[this.state.standIdx];
          const beat = stand?.audio?.beats?.[this.state.beatIdx];
          const cw = beat?.cutaway;
          const beatKey = `${this.state.standIdx}:${this.state.beatIdx}`;
          if (cw) {
            const endPct = Number(cw.endPct) || 0;
            if (cw.mode === 'establishing_zoom' && this.state.cutawayVisible && (!endPct || pct < endPct)) {
              const holdPct = 16;
              const span = Math.max(1, (endPct || 47) - holdPct);
              const t = Math.max(0, Math.min(1, (pct - holdPct) / span));
              const eased = t * t * (3 - 2 * t);
              const scale = +(1 + eased * 1.35).toFixed(3);
              const zoomCanvas = this.root.querySelector('[data-si-zoom-canvas]');
              if (zoomCanvas) zoomCanvas.style.transform = `scale(${scale})`;
            }
            if (endPct && pct >= endPct && this.state.cutawayVisible) {
              this.state.cutawayAutoClosedBeatKey = beatKey;
              this.state.cutawayVisible = false;
              this.state.cutawayManualOpen = false;
              const cutEl = this.root.querySelector('[data-si-cutaway]');
              if (cutEl) {
                cutEl.classList.remove('is-visible');
                cutEl.setAttribute('aria-hidden', 'true');
              }
              const regBtn = this.root.querySelector('[data-si-action="toggle-regional-map"]');
              if (regBtn) regBtn.classList.remove('is-active');
              this.syncMapOverlayInPlace();
            } else if (
              !this.state.cutawayVisible &&
              this.state.cutawayDismissedBeatKey !== beatKey &&
              this.state.cutawayAutoClosedBeatKey !== beatKey &&
              pct >= (Number(cw.triggerPct) || 0) &&
              (!endPct || pct < endPct)
            ) {
              this.state.cutawayVisible = true;
              const cutEl = this.root.querySelector('[data-si-cutaway]');
              if (cutEl) {
                cutEl.classList.add('is-visible');
                cutEl.setAttribute('aria-hidden', 'false');
              }
              this.syncMapOverlayInPlace();
            }
          }
        }
        this.updateAudioUiInPlace();
      }
    };

    audio.onended = () => {
      if (this._audio !== audio) return;
      this._audio = null;
      if (typeof onEnded === 'function' && this.state.autoTourRunning && kind === 'beat') {
        onEnded();
        if (!this._audio && !this.state.autoTourRunning) {
          this.state.audioPlayingKind = null;
          this.state.audioPausedKind = null;
          this.state.audioProgressPct = 0;
          this.state.audioTimeLabel = 'Studio Audio Ready';
          this.updateAudioUiInPlace();
        }
        return;
      }
      this.state.audioPlayingKind = null;
      this.state.audioPausedKind = null;
      this.state.activeVoiceIdx = null;
      this.state.audioProgressPct = 0;
      this.state.audioTimeLabel = 'Studio Audio Ready';
      this.updateAudioUiInPlace();
      if (typeof onEnded === 'function') onEnded();
    };

    audio.onerror = () => {
      if (this._audio !== audio) return;
      this.stopAudio();
      if (typeof onFail === 'function') onFail();
    };

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (this._audio !== audio) return;
        this.stopAudio();
        if (typeof onFail === 'function') onFail();
      });
    }
  }

  playCurrentBeat() {
    const stand = this.stands[this.state.standIdx];
    const beats = stand?.audio?.beats || [];
    const beat = beats[this.state.beatIdx];
    if (beat?.cutaway?.onlyWhilePlaying) {
      this.state.cutawayAutoClosedBeatKey = null;
      this.state.cutawayDismissedBeatKey = null;
      this.state.cutawayManualOpen = false;
    }
    if (!beat?.audioSrc) {
      if (this.state.autoTourRunning) this.scheduleNextAutoStep();
      return;
    }

    this.playAudioFile(beat.audioSrc, {
      kind: 'beat',
      onEnded: () => {
        if (!this.state.autoTourRunning) return;
        this.advanceAfterAutoBeat();
      },
      onFail: () => {
        if (this.state.autoTourRunning) {
          this.scheduleNextAutoStep();
        }
      },
    });
  }

  advanceAfterAutoBeat() {
    if (!this.state.autoTourRunning) return;
    const stand = this.stands[this.state.standIdx];
    const beats = stand?.audio?.beats || [];
    if (this.state.beatIdx < beats.length - 1) {
      const prevSightline = this.state.mapSightlineView;
      const prevAltView = this.state.altViewActive;
      const prevSideBySide = this.state.eraSideBySide;
      this.state.beatIdx += 1;
      this.state.cutawayDismissedBeatKey = null;
      this.applyBeatCue();
      const lensSwitched =
        this.state.mapSightlineView !== prevSightline ||
        this.state.altViewActive !== prevAltView ||
        this.state.eraSideBySide !== prevSideBySide;
      if (lensSwitched) {
        this.render();
      } else {
        this.syncBeatHeaderAndPinInPlace();
      }
      this.playCurrentBeat();
      return;
    }

    if (this.state.standIdx >= this.stands.length - 1) {
      this.stopAutoTour();
      this.state.journeyComplete = true;
      this.render();
      return;
    }

    const nextIdx = this.state.standIdx + 1;
    if (this.state.pauseBetweenStands) {
      this.stopAutoTour();
      this.state.hopOverlayTargetIdx = nextIdx;
      this.render();
      return;
    }

    this.state.hopOverlayTargetIdx = null;
    this.goToStand(nextIdx, { keepAutoTour: true });
    const nextStand = this.stands[nextIdx];
    this.state.hopToastText = nextStand ? `Moving to Site ${nextStand.order}: ${nextStand.shortTitle}` : '';
    this.applyBeatCue();
    this.render();
    this.playCurrentBeat({ autoAdvance: true });
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.state.hopToastText = '';
      const t = this.root.querySelector('.si-hop-toast');
      if (t) t.remove();
    }, 2200);
  }

  syncBeatHeaderAndPinInPlace() {
    const stand = this.stands[this.state.standIdx];
    const beats = stand?.audio?.beats || [];
    const beat = beats[this.state.beatIdx];
    const cue = beat?.autoCue;
    const speakerLabel =
      beat?.speaker === 'coGuide'
        ? this.data.voiceCast?.coGuide?.label || 'Historian'
        : this.data.voiceCast?.guide?.label || 'Documentary Narrator';
    const spEl = this.root.querySelector('.si-beat-speaker');
    if (spEl) spEl.textContent = beat ? `${beat.label} · ${speakerLabel}` : 'Study Notes';
    const capEl = this.root.querySelector('.si-caption-text');
    if (capEl && beat) capEl.textContent = beat.text;
    this.root.querySelectorAll('.si-story-step').forEach((stepEl, i) => {
      stepEl.classList.toggle('is-active', i === this.state.beatIdx);
    });
    if (cue?.type === 'era') {
      const idx = this.resolveEraIdx(stand, cue.eraId);
      this.updateEraInPlace(idx);
    } else if (cue?.type === 'pin' || cue?.pinId) {
      this.updatePinInPlace(cue.pinId);
    }
    this.syncCutawayInPlace();
    const isFirstGlobal = this.state.standIdx === 0 && this.state.beatIdx <= 0;
    const isLastGlobal = this.state.standIdx === this.stands.length - 1 && this.state.beatIdx >= Math.max(0, beats.length - 1);
    const prevStepBtn = this.root.querySelector('[data-si-action="step-beat-prev"]');
    if (prevStepBtn) prevStepBtn.disabled = isFirstGlobal;
    const nextStepBtn = this.root.querySelector('[data-si-action="step-beat-next"]');
    if (nextStepBtn) nextStepBtn.disabled = isLastGlobal;
  }

  shouldShowCutaway(beat, beatKey) {
    const cw = beat?.cutaway || null;
    if (!cw) return false;
    if (this.state.cutawayDismissedBeatKey === beatKey || this.state.cutawayAutoClosedBeatKey === beatKey) {
      return false;
    }
    if (cw.onlyWhilePlaying) {
      const playingOrPaused =
        this.state.autoTourRunning ||
        this.state.audioPlayingKind === 'beat' ||
        (this.state.audioPausedKind === 'beat' && Boolean(this._audio)) ||
        this.state.cutawayManualOpen;
      return Boolean(playingOrPaused && Number(cw.triggerPct || 0) === 0);
    }
    return Boolean(Number(cw.triggerPct || 0) === 0);
  }

  getMapSyncState(stand = this.stands[this.state.standIdx]) {
    if (!stand) return { showCone: false, chipLabel: '' };
    const rawBearing = stand.orientation?.compassBearingDeg;
    const hasBearing = rawBearing !== null && rawBearing !== undefined && Number.isFinite(Number(rawBearing));
    const defaultLabel = stand.orientation?.compassLabel || stand.shortTitle || '';

    if (this.state.cutawayVisible) {
      const beat = stand.audio?.beats?.[this.state.beatIdx] || stand.audio?.beats?.[0];
      const cw = beat?.cutaway;
      if (cw?.mode === 'establishing_zoom') {
        const regLbl = this.data.mapConfig?.regionTabLabel;
        return {
          showCone: false,
          chipLabel: cw.mapChipLabel || (regLbl ? `Regional View · ${regLbl}` : 'Regional View · Belgium & France'),
        };
      }
      if (stand.id === 'stand_05_tyne_cot' && this.state.beatIdx === 1) {
        return { showCone: false, chipLabel: 'Tyne Cot · Captured Flandern I Bunkers' };
      }
      if (stand.id === 'stand_05_tyne_cot' && this.state.beatIdx === 2) {
        return { showCone: false, chipLabel: 'Contrast · Tyne Cot & Langemark (5 km WNW)' };
      }
      return {
        showCone: false,
        chipLabel: cw?.archivalChipLabel || `Archival Cutaway · ${this.data.placeName || 'Ypres'}`,
      };
    }
    if (stand.lens?.type === 'map_layers' && this.state.mapSightlineView) {
      return { showCone: false, chipLabel: 'West-to-East Transect · 12.3 km' };
    }
    if (stand.lens?.sightlineMode === 'chain_of_evacuation' && this.state.altViewActive) {
      return { showCone: false, chipLabel: 'Medical Schematic · 4 Evacuation Stages' };
    }
    if (stand.id === 'stand_03_underground_shelters' && (this.state.eraSideBySide || this.state.activeEraIdx > 0)) {
      return {
        showCone: false,
        chipLabel: this.state.activeEraIdx === 2 ? 'Indoor Morrison Shelter · 1941' : 'Back-Garden Anderson Shelter · 1940',
      };
    }
    if (stand.id === 'stand_04_passchendaele_mud' && (this.state.eraSideBySide || this.state.activeEraIdx > 0)) {
      return { showCone: false, chipLabel: '1917 Ypres Salient · Battlefield Archive' };
    }
    return { showCone: hasBearing, chipLabel: defaultLabel };
  }

  syncMapOverlayInPlace() {
    const stand = this.stands[this.state.standIdx];
    const { showCone, chipLabel } = this.getMapSyncState(stand);
    this.root.querySelectorAll('.si-minimap-cone').forEach((cone) => {
      cone.classList.toggle('is-visible', Boolean(showCone));
    });
    const chip = this.root.querySelector('.si-map-compass-chip');
    if (chip && chipLabel) chip.textContent = chipLabel;
  }

  syncCutawayInPlace() {
    const stand = this.stands[this.state.standIdx];
    const beat = stand?.audio?.beats?.[this.state.beatIdx];
    const beatKey = `${this.state.standIdx}:${this.state.beatIdx}`;
    const show = this.shouldShowCutaway(beat, beatKey);
    this.state.cutawayVisible = show;
    const cutEl = this.root.querySelector('[data-si-cutaway]');
    if (cutEl) {
      if (show || cutEl.dataset.beatKey !== beatKey) {
        cutEl.innerHTML = this.renderCutawayInnerHtml(beat);
        cutEl.dataset.beatKey = beatKey;
      }
      cutEl.classList.toggle('is-visible', show);
      cutEl.setAttribute('aria-hidden', String(!show));
    }
    const regBtn = this.root.querySelector('[data-si-action="toggle-regional-map"]');
    if (regBtn) regBtn.classList.toggle('is-active', Boolean(show && beat?.cutaway?.mode === 'establishing_zoom'));
    this.syncMapOverlayInPlace();
  }

  toggleRegionalMapCutaway() {
    const stand = this.stands[this.state.standIdx];
    const beat0 = stand?.audio?.beats?.[0];
    if (beat0?.cutaway?.mode !== 'establishing_zoom') return;
    const currentlyShowing = this.state.cutawayVisible && this.state.beatIdx === 0;
    if (currentlyShowing) {
      this.state.cutawayManualOpen = false;
      this.state.cutawayVisible = false;
      this.state.cutawayDismissedBeatKey = `${this.state.standIdx}:0`;
      const cutEl = this.root.querySelector('[data-si-cutaway]');
      if (cutEl) {
        cutEl.classList.remove('is-visible');
        cutEl.setAttribute('aria-hidden', 'true');
      }
      const regBtn = this.root.querySelector('[data-si-action="toggle-regional-map"]');
      if (regBtn) regBtn.classList.remove('is-active');
      this.syncMapOverlayInPlace();
      return;
    }
    this.state.cutawayManualOpen = true;
    this.state.cutawayDismissedBeatKey = null;
    this.state.cutawayAutoClosedBeatKey = null;
    this.state.cutawayVisible = true;
    const cutEl = this.root.querySelector('[data-si-cutaway]');
    if (cutEl) {
      cutEl.innerHTML = this.renderCutawayInnerHtml(beat0);
      cutEl.dataset.beatKey = `${this.state.standIdx}:0`;
      cutEl.classList.add('is-visible');
      cutEl.setAttribute('aria-hidden', 'false');
    }
    const regBtn = this.root.querySelector('[data-si-action="toggle-regional-map"]');
    if (regBtn) regBtn.classList.add('is-active');
    this.syncMapOverlayInPlace();
  }

  dismissCutaway() {
    const beatKey = `${this.state.standIdx}:${this.state.beatIdx}`;
    this.state.cutawayDismissedBeatKey = beatKey;
    this.state.cutawayManualOpen = false;
    this.state.cutawayVisible = false;
    const cutEl = this.root.querySelector('[data-si-cutaway]');
    if (cutEl) {
      cutEl.classList.remove('is-visible');
      cutEl.setAttribute('aria-hidden', 'true');
    }
    const regBtn = this.root.querySelector('[data-si-action="toggle-regional-map"]');
    if (regBtn) regBtn.classList.remove('is-active');
    this.syncMapOverlayInPlace();
  }

  renderCutawayInnerHtml(beat) {
    const cw = beat?.cutaway;
    if (!cw) return '';
    const headHtml = `
      <div class="si-cutaway-head">
        <span class="si-lens-badge">${esc(cw.badge || 'Archival Cutaway')}</span>
        <button type="button" class="si-era-btn" data-si-action="dismiss-cutaway">&times; Return</button>
      </div>
    `;
    const bodyHtml =
      cw.mode === 'establishing_zoom'
        ? `
          <div class="si-cutaway-zoom-stage">
            <div
              class="si-cutaway-zoom-canvas"
              data-si-zoom-canvas="1"
              style="transform-origin:${Number(cw.zoomOriginX ?? 51.26)}% ${Number(cw.zoomOriginY ?? 31.17)}%;transform:scale(1);"
            >
              <img src="${esc(cw.src)}" alt="${esc(cw.alt || cw.caption || '')}" />
              <span
                class="si-zoom-target-ring"
                style="left:${Number(cw.zoomOriginX ?? 51.26)}%;top:${Number(cw.zoomOriginY ?? 31.17)}%;"
                aria-hidden="true"
              ></span>
            </div>
          </div>
        `
        : cw.mode === 'compare'
        ? `
          <div class="si-cutaway-compare">
            <figure class="si-sbs-card">
              <div class="si-sbs-media"><img src="${esc(cw.leftSrc)}" alt="${esc(cw.leftLabel)}" /></div>
              <figcaption class="si-sbs-cap"><strong>${esc(cw.leftLabel)}</strong><span>${esc(cw.leftCredit || '')}</span></figcaption>
            </figure>
            <figure class="si-sbs-card">
              <div class="si-sbs-media"><img src="${esc(cw.rightSrc)}" alt="${esc(cw.rightLabel)}" /></div>
              <figcaption class="si-sbs-cap"><strong>${esc(cw.rightLabel)}</strong><span>${esc(cw.rightCredit || '')}</span></figcaption>
            </figure>
          </div>
        `
        : `
          <div class="si-cutaway-single">
            <img src="${esc(cw.src)}" alt="${esc(cw.alt || cw.caption || '')}" />
          </div>
        `;
    const capHtml = cw.caption
      ? `
        <div class="si-cutaway-cap">
          <span>${esc(cw.caption)}</span>
          ${cw.credit ? `<small>${esc(cw.credit)}</small>` : ''}
        </div>
      `
      : '';
    return `${headHtml}${bodyHtml}${capHtml}`;
  }

  selectBeat(idx) {
    const stand = this.stands[this.state.standIdx];
    const beats = stand?.audio?.beats || [];
    if (!beats.length) return;
    const targetIdx = Math.max(0, Math.min(beats.length - 1, Number(idx) || 0));
    const wasPlaying = this.state.autoTourRunning || this.state.audioPlayingKind === 'beat';
    const keepTour = this.state.autoTourRunning;
    const prevSightline = this.state.mapSightlineView;
    const prevAltView = this.state.altViewActive;
    const prevSideBySide = this.state.eraSideBySide;

    if (this._autoTimer) {
      clearTimeout(this._autoTimer);
      this._autoTimer = null;
    }
    if (this._hopTimer) {
      clearTimeout(this._hopTimer);
      this._hopTimer = null;
    }
    if (this._audio && (this.state.audioPlayingKind === 'beat' || this.state.audioPausedKind === 'beat')) {
      this.stopAudio();
    }

    this.state.beatIdx = targetIdx;
    this.state.cutawayDismissedBeatKey = null;
    this.state.cutawayAutoClosedBeatKey = null;
    this.state.cutawayManualOpen = false;
    this.applyBeatCue();
    const lensSwitched =
      this.state.mapSightlineView !== prevSightline ||
      this.state.altViewActive !== prevAltView ||
      this.state.eraSideBySide !== prevSideBySide;

    if (lensSwitched) {
      this.render();
    } else {
      this.syncBeatHeaderAndPinInPlace();
    }

    if (wasPlaying) {
      this.state.autoTourRunning = keepTour;
      this.playCurrentBeat();
    }
  }

  stepNarration(delta) {
    if (!this.stands.length) return;
    if (this.state.mapExpanded || this.state.boardPopup) return;
    const stand = this.stands[this.state.standIdx];
    const beats = stand?.audio?.beats || [];
    const wasPlaying = this.state.autoTourRunning || this.state.audioPlayingKind === 'beat';
    const keepTour = this.state.autoTourRunning;
    const nextBeat = this.state.beatIdx + delta;

    if (nextBeat >= 0 && nextBeat < beats.length) {
      this.selectBeat(nextBeat);
      return;
    }
    if (nextBeat >= beats.length && this.state.standIdx < this.stands.length - 1) {
      this.goToStand(this.state.standIdx + 1, { keepAutoTour: keepTour });
      if (wasPlaying) {
        this.state.autoTourRunning = keepTour;
        this.applyBeatCue();
        this.render();
        this.playCurrentBeat();
      }
      return;
    }
    if (nextBeat < 0 && this.state.standIdx > 0) {
      const prevStandIdx = this.state.standIdx - 1;
      const prevBeats = this.stands[prevStandIdx]?.audio?.beats || [];
      this.goToStand(prevStandIdx, { keepAutoTour: keepTour });
      this.state.beatIdx = Math.max(0, prevBeats.length - 1);
      this.applyBeatCue();
      this.render();
      if (wasPlaying) {
        this.state.autoTourRunning = keepTour;
        this.playCurrentBeat();
      }
    }
  }

  syncNarrationToViewIfPlaying(targetBeatIdx) {
    const isPlaying = this.state.autoTourRunning || this.state.audioPlayingKind === 'beat';
    if (!isPlaying) return false;
    const beats = this.stands[this.state.standIdx]?.audio?.beats || [];
    if (targetBeatIdx < 0 || targetBeatIdx >= beats.length) return false;
    if (targetBeatIdx === this.state.beatIdx) return false;
    this.selectBeat(targetBeatIdx);
    return true;
  }

  openBoardPopup(popupKey) {
    if (this.state.boardPopup === popupKey) {
      this.closeBoardPopup();
      return;
    }
    if (this.state.audioPlayingKind === 'voice' || this.state.audioPausedKind === 'voice') {
      this.stopAudio();
    }
    if (!this._resumeAfterBoardPopup) {
      if (this.state.autoTourRunning) {
        this._resumeAfterBoardPopup = 'tour';
        this.state.autoTourRunning = false;
        this.pauseAudio();
      } else if (this.state.audioPlayingKind === 'beat') {
        this._resumeAfterBoardPopup = 'beat';
        this.pauseAudio();
      }
    }
    this.state.boardPopup = popupKey;
    this.render();
  }

  closeBoardPopup() {
    if (this.state.audioPlayingKind === 'voice' || this.state.audioPausedKind === 'voice') {
      this.stopAudio();
    }
    this.state.boardPopup = null;
    this.render();
    const resume = this._resumeAfterBoardPopup;
    this._resumeAfterBoardPopup = null;
    if (resume === 'tour') {
      this.state.autoTourRunning = true;
      this.resumeAudio();
    } else if (resume === 'beat') {
      this.resumeAudio();
    }
  }

  toggleBeatAudio() {
    if (this.state.audioPlayingKind === 'beat') {
      this.state.autoTourRunning = false;
      this.pauseAudio();
      return;
    }
    if (this._audio && this.state.audioPausedKind === 'beat') {
      this.state.autoTourRunning = false;
      this.resumeAudio();
      return;
    }
    this.stopAutoTour();
    this.playCurrentBeat();
  }

  playVoiceExtract(vIdx) {
    if (this.state.audioPlayingKind === 'voice' && this.state.activeVoiceIdx === vIdx) {
      this.stopAudio();
      return;
    }
    this._resumeAfterBoardPopup = null;
    this.stopAutoTour();
    const stand = this.stands[this.state.standIdx];
    const voice = (stand?.voicesOnSpot || [])[vIdx];
    if (voice?.audioSrc) {
      this.playAudioFile(voice.audioSrc, { kind: 'voice', voiceIdx: vIdx });
    }
  }

  stopAutoTour() {
    this.state.autoTourRunning = false;
    this.state.hopOverlayTargetIdx = null;
    this._resumeAfterMapModal = null;
    this._resumeAfterBoardPopup = null;
    if (this._autoTimer) {
      clearTimeout(this._autoTimer);
      this._autoTimer = null;
    }
    if (this._hopTimer) {
      clearTimeout(this._hopTimer);
      this._hopTimer = null;
    }
    this.stopAudio();
  }

  toggleAutoTour() {
    if (this.state.autoTourRunning) {
      this.state.autoTourRunning = false;
      this.pauseAudio();
      return;
    }
    this.state.journeyComplete = false;
    this.state.autoTourRunning = true;
    if (this._audio && this.state.audioPausedKind === 'beat') {
      this.resumeAudio();
      return;
    }
    const prevSightline = this.state.mapSightlineView;
    const prevAltView = this.state.altViewActive;
    const prevSideBySide = this.state.eraSideBySide;
    this.applyBeatCue();
    const lensSwitched =
      this.state.mapSightlineView !== prevSightline ||
      this.state.altViewActive !== prevAltView ||
      this.state.eraSideBySide !== prevSideBySide;
    if (lensSwitched) {
      this.render();
    } else {
      this.syncBeatHeaderAndPinInPlace();
      this.updateAudioUiInPlace();
    }
    this.playCurrentBeat();
  }

  scheduleNextAutoStep() {
    if (!this.state.autoTourRunning) return;
    if (this._autoTimer) clearTimeout(this._autoTimer);
    this._autoTimer = setTimeout(() => {
      this.advanceAfterAutoBeat();
    }, 4800);
  }

  resolveEraIdx(stand, eraId) {
    const eras = stand?.lens?.eras || [];
    const idx = eras.findIndex((e) => e.id === eraId);
    return idx >= 0 ? idx : 0;
  }

  updateEraInPlace(eraIdx) {
    const stand = this.stands[this.state.standIdx];
    const eras = stand?.lens?.eras || [];
    if (!eras.length) return;
    const safeIdx = Math.max(0, Math.min(eras.length - 1, Number(eraIdx) || 0));
    this.state.activeEraIdx = safeIdx;
    this.state.eraSideBySide = false;
    const era = eras[safeIdx];

    this.root.querySelectorAll('.si-era-dissolve-img').forEach((img, i) => {
      img.classList.toggle('is-visible', i === safeIdx);
    });
    this.root.querySelectorAll('[data-si-action="set-era"]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.eraIdx) === safeIdx);
    });
    const sbsBtn = this.root.querySelector('[data-si-action="toggle-era-sidebyside"]');
    if (sbsBtn) sbsBtn.classList.remove('is-active');
    const badgeEl = this.root.querySelector('.si-stage-card .si-lens-badge');
    if (badgeEl) badgeEl.textContent = `Time Layers · ${era.label}`;
    const cornerBadge = this.root.querySelector('.si-era-corner-badge');
    if (cornerBadge) cornerBadge.textContent = era.label;
    const creditBadge = this.root.querySelector('.si-era-credit-badge');
    if (creditBadge) {
      creditBadge.textContent = era.credit || '';
      creditBadge.style.display = era.credit ? '' : 'none';
    }
    if (this.state.cutawayManualOpen) {
      this.state.cutawayManualOpen = false;
      this.syncCutawayInPlace();
    }
    this.syncMapOverlayInPlace();
    this.fitAspectBoxes();
  }

  applyBeatCue() {
    const stand = this.stands[this.state.standIdx];
    const beat = stand?.audio?.beats?.[this.state.beatIdx];
    const cue = beat?.autoCue;
    const beatKey = `${this.state.standIdx}:${this.state.beatIdx}`;
    this.state.cutawayVisible = this.shouldShowCutaway(beat, beatKey);
    if (!cue) return;
    if (cue.type === 'era') {
      this.state.activeEraIdx = this.resolveEraIdx(stand, cue.eraId);
      this.state.eraSideBySide = false;
    } else if (cue.type === 'mapMode') {
      this.state.mapSightlineView = cue.mode === 'sightline';
    } else if (cue.type === 'pin' && cue.pinId) {
      this.state.activePinId = cue.pinId;
      if (stand?.lens?.type === 'map_layers') this.state.mapSightlineView = false;
    } else if (cue.type === 'altView') {
      this.state.altViewActive = typeof cue.val === 'number' ? cue.val : Boolean(cue.val);
      if (cue.pinId) this.state.activePinId = cue.pinId;
    }
  }

  advanceBeatManual(delta) {
    const stand = this.stands[this.state.standIdx];
    const beats = stand?.audio?.beats || [];
    if (!beats.length) return;
    const nextIdx = Math.max(0, Math.min(beats.length - 1, this.state.beatIdx + delta));
    if (nextIdx === this.state.beatIdx) return;
    const prevSightline = this.state.mapSightlineView;
    const prevAltView = this.state.altViewActive;
    const prevSideBySide = this.state.eraSideBySide;
    this.state.beatIdx = nextIdx;
    this.state.cutawayDismissedBeatKey = null;
    this.state.cutawayAutoClosedBeatKey = null;
    this.state.cutawayManualOpen = false;
    const beat = beats[this.state.beatIdx];
    const cue = beat?.autoCue;

    if (cue) {
      if (cue.type === 'era') {
        this.state.activeEraIdx = this.resolveEraIdx(stand, cue.eraId);
        this.state.eraSideBySide = false;
      }
      if (cue.type === 'mapMode') this.state.mapSightlineView = cue.mode === 'sightline';
      if (cue.type === 'pin') this.state.activePinId = cue.pinId;
      if (cue.type === 'altView') {
        this.state.altViewActive = typeof cue.val === 'number' ? cue.val : Boolean(cue.val);
        if (cue.pinId) this.state.activePinId = cue.pinId;
      }
    }
    const beatKey = `${this.state.standIdx}:${this.state.beatIdx}`;
    this.state.cutawayVisible = this.shouldShowCutaway(beat, beatKey);

    const lensSwitched =
      this.state.mapSightlineView !== prevSightline ||
      this.state.altViewActive !== prevAltView ||
      this.state.eraSideBySide !== prevSideBySide;
    if (lensSwitched) {
      this.render();
      return;
    }

    const speakerLabel =
      beat?.speaker === 'coGuide'
        ? this.data.voiceCast?.coGuide?.label || 'Historian'
        : this.data.voiceCast?.guide?.label || 'Documentary Narrator';
    const spEl = this.root.querySelector('.si-beat-speaker');
    if (spEl) spEl.textContent = beat ? `${beat.label} · ${speakerLabel}` : 'Study Notes';
    const capEl = this.root.querySelector('.si-caption-text');
    if (capEl && beat) capEl.textContent = beat.text;
    const txEl = this.root.querySelector('.si-beat-text');
    if (txEl && beat) txEl.textContent = beat.text;
    this.root.querySelectorAll('.si-story-step').forEach((stepEl, i) => {
      stepEl.classList.toggle('is-active', i === this.state.beatIdx);
    });
    const prevBtn = this.root.querySelector('.si-stage-footer [data-si-action="prev-beat"]');
    if (prevBtn) prevBtn.disabled = beats.length <= 1 || this.state.beatIdx <= 0;
    const nextBtn = this.root.querySelector('.si-stage-footer [data-si-action="next-beat"]');
    if (nextBtn) {
      nextBtn.disabled = beats.length <= 1 || this.state.beatIdx >= beats.length - 1;
      nextBtn.textContent = `Next Beat (${this.state.beatIdx + 1}/${beats.length}) ›`;
    }

    if (cue?.type === 'era') {
      this.updateEraInPlace(this.state.activeEraIdx);
    } else if (cue?.type === 'pin' || cue?.pinId) {
      this.updatePinInPlace(cue.pinId);
    }
    this.syncCutawayInPlace();
    const isFirstGlobal = this.state.standIdx === 0 && this.state.beatIdx <= 0;
    const isLastGlobal = this.state.standIdx === this.stands.length - 1 && this.state.beatIdx >= Math.max(0, beats.length - 1);
    const prevStepBtn = this.root.querySelector('[data-si-action="step-beat-prev"]');
    if (prevStepBtn) prevStepBtn.disabled = isFirstGlobal;
    const nextStepBtn = this.root.querySelector('[data-si-action="step-beat-next"]');
    if (nextStepBtn) nextStepBtn.disabled = isLastGlobal;
  }

  updatePinInPlace(pinId) {
    if (this.state.mapSightlineView || this.state.altViewActive) return;
    const stand = this.stands[this.state.standIdx];
    const pins = stand?.lens?.pins || [];
    if (!pins.length) return;
    this.state.activePinId = pinId;
    const activePin = pins.find((p) => p.id === pinId) || pins[0];
    this.root.querySelectorAll('.si-stage-card .si-hotspot-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.pinId === activePin.id);
    });
    const callout = this.root.querySelector('.si-stage-card .si-pin-callout');
    if (callout && activePin) {
      callout.innerHTML = `<div><strong>${esc(activePin.label)}:</strong> ${esc(activePin.detail)}</div>`;
    }
  }

  selectElevInPlace(km) {
    const stand = this.stands[this.state.standIdx];
    const pts = stand?.lens?.elevationProfile?.points || [];
    if (!pts.length) return;
    this.state.activeElevKm = Number(km);
    const activePt = pts.find((p) => Number(p.km) === Number(km)) || pts[pts.length - 1];
    this.root.querySelectorAll('.si-elev-point').forEach((g) => {
      const match = Number(g.dataset.elevKm) === Number(activePt.km);
      g.classList.toggle('is-active', match);
      const dot = g.querySelector('.si-elev-dot');
      if (dot) {
        dot.setAttribute('fill', match ? '#f5c85c' : '#f8fafc');
        dot.setAttribute('r', match ? '6' : '4.6');
      }
      const txt = g.querySelector('text');
      if (txt) txt.setAttribute('fill', match ? '#fde68a' : '#e2e8f0');
    });
    const callout = this.root.querySelector('.si-stage-card .si-pin-callout');
    if (callout && activePt) {
      callout.innerHTML = `<div><strong>${esc(activePt.landmark)} (${activePt.elevM}m &middot; ${activePt.km} km E):</strong> ${esc(activePt.note)}</div>`;
    }
  }

  updateMapTransformInPlace() {
    const vp = this.root.querySelector('.si-map-viewport[data-si-map-viewport]');
    const canvas = vp?.querySelector('.si-map-canvas');
    if (!vp || !canvas) return;
    const z = this.state.mapZoom;
    if (z <= 1) {
      this.state.mapPanX = 0;
      this.state.mapPanY = 0;
    } else {
      const maxX = Math.round((vp.clientWidth * (z - 1)) / 2);
      const maxY = Math.round((vp.clientHeight * (z - 1)) / 2);
      this.state.mapPanX = Math.max(-maxX, Math.min(maxX, this.state.mapPanX));
      this.state.mapPanY = Math.max(-maxY, Math.min(maxY, this.state.mapPanY));
    }
    vp.classList.toggle('is-zoomed', z > 1);
    canvas.style.transform = `translate3d(${this.state.mapPanX}px, ${this.state.mapPanY}px, 0) scale(${z})`;
  }

  updateDialogMapTransformInPlace() {
    const wrap = this.root.querySelector('[data-si-dialog-fit]');
    const canvas = wrap?.querySelector('.si-dialog-map-canvas');
    if (!wrap || !canvas) return;
    const z = this.state.dialogMapZoom;
    if (z <= 1) {
      this.state.dialogMapPanX = 0;
      this.state.dialogMapPanY = 0;
    } else {
      const maxX = Math.round((wrap.clientWidth * (z - 1)) / 2);
      const maxY = Math.round((wrap.clientHeight * (z - 1)) / 2);
      this.state.dialogMapPanX = Math.max(-maxX, Math.min(maxX, this.state.dialogMapPanX));
      this.state.dialogMapPanY = Math.max(-maxY, Math.min(maxY, this.state.dialogMapPanY));
    }
    wrap.classList.toggle('is-zoomed', z > 1);
    canvas.style.transform = `translate3d(${this.state.dialogMapPanX}px, ${this.state.dialogMapPanY}px, 0) scale(${z})`;
  }

  fitFullScreenMap() {
    const stage = this.root.querySelector('.si-dialog-stage');
    const wrap = this.root.querySelector('[data-si-dialog-fit]');
    if (!stage || !wrap) return;
    const vw = Math.max(200, stage.clientWidth - 32);
    const vh = Math.max(160, stage.clientHeight - 20);
    const mapCfg = this.data.mapConfig || {};
    const isRegion = this.state.dialogMapLayer === 'region' && Boolean(mapCfg.regionImage);
    const isTopo = !isRegion && this.state.dialogMapLayer !== '1917' && Boolean(mapCfg.locatorImage);
    const ratio = isRegion
      ? Number(mapCfg.regionAspect) || 2.25
      : isTopo
        ? Number(mapCfg.locatorAspect) || 2.25
        : 16 / 11;
    wrap.style.aspectRatio = String(ratio);
    let w = vw;
    let h = w / ratio;
    if (h > vh) {
      h = vh;
      w = h * ratio;
    }
    wrap.style.width = `${Math.floor(w)}px`;
    wrap.style.height = `${Math.floor(h)}px`;
    this.updateDialogMapTransformInPlace();
  }

  stepDialogZoom(delta) {
    const cur = this.state.dialogMapLayer;
    const hasRegion = Boolean(this.data.mapConfig?.regionImage);
    if (delta < 0 && cur === 'topo' && this.state.dialogMapZoom <= 1.05 && hasRegion) {
      this.updateDialogLayerInPlace('region');
      return;
    }
    if (delta > 0 && cur === 'region') {
      const nextZ = +(this.state.dialogMapZoom + delta).toFixed(2);
      if (nextZ >= 1.35) {
        this.updateDialogLayerInPlace('topo');
        return;
      }
      this.state.dialogMapZoom = Math.max(1, nextZ);
      this.updateDialogMapTransformInPlace();
      return;
    }
    this.state.dialogMapZoom = Math.max(1, Math.min(3.0, +(this.state.dialogMapZoom + delta).toFixed(2)));
    this.updateDialogMapTransformInPlace();
  }

  updateTabInPlace(tabKey) {
    const stand = this.stands[this.state.standIdx];
    this.state.activeTab = tabKey || 'story';
    this.root.querySelectorAll('.si-tablist .si-tab-btn').forEach((btn) => {
      const t = btn.dataset.tab;
      const sel = t === 'sources'
        ? this.state.activeTab === 'sources' || this.state.activeTab === 'archive' || this.state.activeTab === 'voices'
        : t === this.state.activeTab;
      btn.setAttribute('aria-selected', String(sel));
    });
    const body = this.root.querySelector('.si-tab-body');
    if (body && stand) {
      body.innerHTML = this.renderTabBody(stand);
      body.scrollTop = 0;
      const cutLayer = this.root.querySelector('[data-si-cutaway]');
    if (cutLayer) {
      cutLayer.addEventListener('click', (e) => {
        if (e.target.closest('[data-si-action="dismiss-cutaway"]')) {
          this.dismissCutaway();
        }
      });
    }

    this.bindTabBodyEvents();
    }
    const capBar = this.root.querySelector('.si-live-caption-bar');
    if (capBar) {
      capBar.classList.toggle('is-compact-story', !this.state.boardMode && this.state.activeTab === 'story');
    }
    const nextFooter = this.root.querySelector('.si-deck-footer [data-si-action="set-tab"], .si-deck-footer [data-si-action="goto-stand"]');
    if (nextFooter && this.state.standIdx === this.stands.length - 1) {
      if (this.state.activeTab === 'discuss') {
        nextFooter.dataset.siAction = 'goto-stand';
        nextFooter.dataset.standIdx = '0';
        delete nextFooter.dataset.tab;
        nextFooter.innerHTML = '&#x21BA; Back to Site 1';
      } else {
        nextFooter.dataset.siAction = 'set-tab';
        nextFooter.dataset.tab = 'discuss';
        delete nextFooter.dataset.standIdx;
        nextFooter.innerHTML = 'Final Reflection &rarr;';
      }
    }
  }

  goToStand(idx, { keepAutoTour = false } = {}) {
    if (idx < 0 || idx >= this.stands.length) return;
    if (!keepAutoTour) {
      this.stopAutoTour();
      this.state.hopToastText = '';
      if (this._toastTimer) {
        clearTimeout(this._toastTimer);
        this._toastTimer = null;
      }
    }
    this.state.prevStandIdx = this.state.standIdx;
    this.state.standIdx = idx;
    this.state.beatIdx = 0;
    this.state.activeTab = 'story';
    this.state.boardPopup = null;
    this.state.activeEraIdx = 0;
    this.state.eraSideBySide = false;
    this.state.mapZoom = 1;
    this.state.mapPanX = 0;
    this.state.mapPanY = 0;
    this.state.dialogMapZoom = 1;
    this.state.dialogMapPanX = 0;
    this.state.dialogMapPanY = 0;
    this.state.mapSightlineView = false;
    this.state.activePinId = null;
    this.state.activeElevKm = 12.33;
    this.state.altViewActive = false;
    this.state.cutawayVisible = false;
    this.state.cutawayDismissedBeatKey = null;
    this.state.cutawayAutoClosedBeatKey = null;
    this.state.cutawayManualOpen = false;
    this.state.hopOverlayTargetIdx = null;
    this.state.journeyComplete = false;
    this.render();
  }

  fitAspectBoxes() {
    const viewport = this.root.querySelector('.si-stage-viewport');
    if (!viewport) return;
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    if (!vw || !vh) return;

    viewport.querySelectorAll('[data-si-fit-box]').forEach((box) => {
      const img = box.querySelector('img');
      if (!img) return;
      const applyDims = (ratio) => {
        if (!ratio) return;
        let w = vw;
        let h = w / ratio;
        if (h > vh) {
          h = vh;
          w = h * ratio;
        }
        box.style.width = `${Math.floor(w)}px`;
        box.style.height = `${Math.floor(h)}px`;
      };
      const srcKey = img.getAttribute('src') || '';
      if (img.complete && img.naturalWidth > 0) {
        const r = img.naturalWidth / img.naturalHeight;
        if (srcKey) this._imgAspectCache.set(srcKey, r);
        applyDims(r);
      } else {
        if (srcKey && this._imgAspectCache.has(srcKey)) {
          applyDims(this._imgAspectCache.get(srcKey));
        }
        img.addEventListener(
          'load',
          () => {
            if (img.naturalWidth > 0) {
              const r = img.naturalWidth / img.naturalHeight;
              if (srcKey) this._imgAspectCache.set(srcKey, r);
              applyDims(r);
            }
          },
          { once: true },
        );
      }
    });

    viewport.querySelectorAll('[data-si-fit-16x11]').forEach((box) => {
      const ratio = 16 / 11;
      let w = vw;
      let h = w / ratio;
      if (h > vh) {
        h = vh;
        w = h * ratio;
      }
      box.style.width = `${Math.floor(w)}px`;
      box.style.height = `${Math.floor(h)}px`;
    });

    viewport.querySelectorAll('[data-si-fit-era]').forEach((box) => {
      const imgs = Array.from(box.querySelectorAll('.si-era-dissolve-img'));
      if (!imgs.length) return;
      const applyDims = (ratio) => {
        const r = ratio || 16 / 11;
        let w = vw;
        let h = w / r;
        if (h > vh) {
          h = vh;
          w = h * r;
        }
        box.style.width = `${Math.floor(w)}px`;
        box.style.height = `${Math.floor(h)}px`;
      };
      imgs.forEach((imgEl) => {
        const k = imgEl.getAttribute('src') || '';
        if (imgEl.complete && imgEl.naturalWidth > 0 && k) {
          this._imgAspectCache.set(k, imgEl.naturalWidth / imgEl.naturalHeight);
        } else if (k) {
          imgEl.addEventListener(
            'load',
            () => {
              if (imgEl.naturalWidth > 0) {
                this._imgAspectCache.set(k, imgEl.naturalWidth / imgEl.naturalHeight);
                if (imgEl.classList.contains('is-visible')) {
                  this.fitAspectBoxes();
                }
              }
            },
            { once: true },
          );
        }
      });
      const activeImg = box.querySelector('.si-era-dissolve-img.is-visible') || imgs[0];
      const srcKey = activeImg?.getAttribute('src') || '';
      const ratio =
        activeImg && activeImg.complete && activeImg.naturalWidth > 0
          ? activeImg.naturalWidth / activeImg.naturalHeight
          : (srcKey && this._imgAspectCache.get(srcKey)) || 16 / 11;
      applyDims(ratio);
    });
  }

  renderLens(stand) {
    const lens = stand.lens || {};

    if (lens.type === 'then_now') {
      const eras = Array.isArray(lens.eras) ? lens.eras : [];
      const safeEraIdx = Math.min(this.state.activeEraIdx, Math.max(0, eras.length - 1));
      const activeEra = eras[safeEraIdx] || eras[0] || {};
      const sbsPair = eras.length >= 2 ? [eras[1], eras[0]] : [eras[0], eras[0]];

      const eraBtns = eras
        .map(
          (era, i) => `
            <button type="button" class="si-era-btn ${!this.state.eraSideBySide && i === safeEraIdx ? 'is-active' : ''}" data-si-action="set-era" data-era-idx="${i}">
              ${esc(era.label)}
            </button>
          `,
        )
        .join('');
      const sbsBtn =
        eras.length >= 2
          ? `<button type="button" class="si-era-btn ${this.state.eraSideBySide ? 'is-active' : ''}" data-si-action="toggle-era-sidebyside">Side-by-Side</button>`
          : '';
      const hasEstablishingMap = stand.audio?.beats?.[0]?.cutaway?.mode === 'establishing_zoom';
      const regMapBtn = hasEstablishingMap
        ? `<button type="button" class="si-era-btn ${this.state.cutawayVisible && this.state.beatIdx === 0 ? 'is-active' : ''}" data-si-action="toggle-regional-map">Regional Map</button>`
        : '';

      const stageHtml = this.state.eraSideBySide
        ? `
          <div class="si-era-sidebyside">
            ${sbsPair
              .map(
                (era) => `
                  <figure class="si-sbs-card">
                    <div class="si-sbs-media">
                      <img src="${esc(era.src)}" alt="${esc(era.alt)}" />
                    </div>
                    <figcaption class="si-sbs-cap">
                      <strong>${esc(era.label)}</strong>
                      <span>${esc(era.credit || '')}</span>
                    </figcaption>
                  </figure>
                `,
              )
              .join('')}
          </div>
        `
        : `
          <div class="si-era-dissolve-stage" data-si-fit-era="1">
            ${eras
              .map(
                (era, i) => `
                  <img
                    class="si-era-dissolve-img ${i === safeEraIdx ? 'is-visible' : ''}"
                    src="${esc(era.src)}"
                    alt="${esc(era.alt)}"
                  />
                `,
              )
              .join('')}
            <span class="si-era-corner-badge">${esc(activeEra.label)}</span>
            ${activeEra.credit ? `<span class="si-era-credit-badge">${esc(activeEra.credit)}</span>` : ''}
          </div>
        `;

      return {
        badge: this.state.eraSideBySide ? 'Side-by-Side Comparison' : `Time Layers · ${esc(activeEra.label)}`,
        togglesHtml: `${eraBtns}${sbsBtn}${regMapBtn}`,
        stageHtml,
        footerStripHtml: '',
      };
    }

    if (lens.type === 'map_layers') {
      const pins = lens.pins || [];
      const activePin = pins.find((p) => p.id === this.state.activePinId) || pins[0] || null;
      const pinToggleBtn = `<button type="button" class="si-era-btn ${this.state.hidePins && !this.state.mapSightlineView ? 'is-active' : ''}" data-si-action="toggle-pins" ${this.state.mapSightlineView ? 'disabled title="Pins appear on the 1917 Contour Map"' : ''}>${this.state.hidePins ? 'Show Pins' : 'Hide Pins'}</button>`;
      const togglesHtml = `
        <button type="button" class="si-era-btn ${!this.state.mapSightlineView ? 'is-active' : ''}" data-si-action="map-mode" data-mode="map">
          1917 Contour Map
        </button>
        <button type="button" class="si-era-btn ${this.state.mapSightlineView ? 'is-active' : ''}" data-si-action="map-mode" data-mode="sightline">
          Elevation Profile
        </button>
        ${pinToggleBtn}
      `;

      if (this.state.mapSightlineView) {
        const elevProfile = lens.elevationProfile || {};
        const elevPts = elevProfile.points || [];
        const activeElev = elevPts.find((p) => Number(p.km) === Number(this.state.activeElevKm)) || elevPts[elevPts.length - 1];
        return {
          badge: 'Elevation Profile · Copernicus DEM',
          togglesHtml,
          stageHtml: `<div class="si-svg-stage">${buildSalientElevationSvg(elevProfile, activeElev?.km ?? 12.33)}</div>`,
          footerStripHtml: activeElev
            ? `<div class="si-pin-callout"><div><strong>${esc(activeElev.landmark)} (${activeElev.elevM}m &middot; ${activeElev.km} km E):</strong> ${esc(activeElev.note)}</div></div>`
            : `<div class="si-pin-callout"><div><strong>Elevation Profile:</strong> Real Copernicus DEM height from Yser Canal (18m) up to Passchendaele Crest (54m).</div></div>`,
        };
      }

      const op = this.state.mapOverlayOn ? '0.78' : '0';
      const pinsHtml = pins
        .map(
          (pin, idx) => `
            <button
              type="button"
              class="si-hotspot-btn ${activePin && pin.id === activePin.id ? 'is-active' : ''}"
              style="left:${pin.x}%;top:${pin.y}%;"
              data-si-action="select-pin"
              data-pin-id="${esc(pin.id)}"
              aria-label="${esc(pin.label)}"
            >${idx + 1}</button>
          `,
        )
        .join('');

      const legendHtml = (this.data.mapConfig?.legend || [])
        .map(
          (item) => `
            <span class="si-legend-item">
              <span class="${item.kind === 'fill' ? 'si-swatch-box' : 'si-swatch-line'}" style="background:${esc(item.color)};"></span>
              <span>${esc(item.label)}</span>
            </span>
          `,
        )
        .join('');

      return {
        badge: '1917 War Office Trench Map',
        togglesHtml,
        stageHtml: `
          <div class="si-map-viewport ${this.state.mapZoom > 1 ? 'is-zoomed' : ''}" data-si-map-viewport="1" data-si-fit-16x11="1">
            <div class="si-map-canvas" style="transform: translate3d(${this.state.mapPanX}px, ${this.state.mapPanY}px, 0) scale(${this.state.mapZoom});">
              <img class="si-map-base-img" src="${esc(lens.mapImage)}" alt="${esc(lens.mapAlt)}" draggable="false" />
              <svg class="si-map-overlay-svg" viewBox="0 0 100 100" preserveAspectRatio="none" style="opacity:${op};" aria-hidden="true">
                <path d="M 16 4 L 23 36 L 32 70" fill="none" stroke="#38bdf8" stroke-width="0.9" stroke-dasharray="1.8 1"/>
                <ellipse cx="72" cy="40" rx="8" ry="18" fill="rgba(180, 123, 68, 0.24)" stroke="#f5c85c" stroke-width="0.7" stroke-dasharray="1.5 1"/>
              </svg>
              ${pinsHtml}
            </div>
          </div>
        `,
        footerStripHtml: `
          <div class="si-map-legend-bar">
            <div class="si-legend-items">${legendHtml}</div>
            <div class="si-controls-group">
              <button type="button" class="si-era-btn ${this.state.mapOverlayOn ? 'is-active' : ''}" data-si-action="toggle-map-overlay" aria-pressed="${this.state.mapOverlayOn}">Canal &amp; Ridges</button>
              <button type="button" class="si-era-btn" data-si-action="map-zoom" data-delta="0.35">+</button>
              <button type="button" class="si-era-btn" data-si-action="map-zoom" data-delta="-0.35">&minus;</button>
              <button type="button" class="si-era-btn" data-si-action="map-reset">Reset</button>
            </div>
          </div>
          ${activePin ? `<div class="si-pin-callout"><div><strong>${esc(activePin.label)}:</strong> ${esc(activePin.detail)}</div></div>` : ''}
        `,
      };
    }

    // forensic_plate
    const hasSightlineToggle = lens.sightlineMode === 'chain_of_evacuation';
    const pins = lens.pins || [];
    const pinToggleBtn = pins.length
      ? `<button type="button" class="si-era-btn ${this.state.hidePins && !(hasSightlineToggle && this.state.altViewActive) ? 'is-active' : ''}" data-si-action="toggle-pins" ${hasSightlineToggle && this.state.altViewActive ? 'disabled title="Pins appear on the Canal Bunkers photograph"' : ''}>${this.state.hidePins ? 'Show Pins' : 'Hide Pins'}</button>`
      : '';

    const togglesHtml = hasSightlineToggle
      ? `
          <button type="button" class="si-era-btn ${!this.state.altViewActive ? 'is-active' : ''}" data-si-action="alt-view" data-val="0">
            Canal Bunkers Today
          </button>
          <button type="button" class="si-era-btn ${this.state.altViewActive ? 'is-active' : ''}" data-si-action="alt-view" data-val="1">
            Chain of Evacuation
          </button>
          ${pinToggleBtn}
        `
      : pinToggleBtn;

    if (hasSightlineToggle && this.state.altViewActive) {
      return {
        badge: 'Chain of Evacuation · 4 Stages',
        togglesHtml,
        stageHtml: `<div class="si-svg-stage">${buildChainOfEvacuationSvg()}</div>`,
        footerStripHtml: `<div class="si-pin-callout"><div><strong>Chain of Evacuation:</strong> Frontline RAP &rarr; Essex Farm ADS (Stage 2) &rarr; Remy Siding CCS &rarr; Base Hospital.</div></div>`,
      };
    }

    const activePin = pins.find((p) => p.id === this.state.activePinId) || pins[0] || null;
    const pinsHtml = pins
      .map(
        (pin, idx) => `
          <button
            type="button"
            class="si-hotspot-btn ${activePin && pin.id === activePin.id ? 'is-active' : ''}"
            style="left:${pin.x}%;top:${pin.y}%;"
            data-si-action="select-pin"
            data-pin-id="${esc(pin.id)}"
            aria-label="${esc(pin.label)}"
          >${idx + 1}</button>
        `,
      )
      .join('');

    return {
      badge: stand.tone === 'solemn' ? 'Solemn Memorial Plate' : 'Forensic Evidence Plate',
      togglesHtml,
      stageHtml: `
        <div class="si-plate-frame">
          <div class="si-plate-inner" data-si-fit-box="1">
            <img class="si-plate-img" src="${esc(lens.image)}" alt="${esc(lens.alt)}" />
            ${pinsHtml}
          </div>
        </div>
      `,
      footerStripHtml: activePin ? `<div class="si-pin-callout"><div><strong>${esc(activePin.label)}:</strong> ${esc(activePin.detail)}</div></div>` : '',
    };
  }

  renderVoicesHtml(stand) {
    return (stand.voicesOnSpot || [])
      .map((v, vIdx) => {
        const pLow = String(v.perspective || '').toLowerCase();
        const pCls = pLow.includes('german') ? 'is-german' : pLow.includes('civic') ? 'is-civic' : '';
        const isPlaying = this.state.audioPlayingKind === 'voice' && this.state.activeVoiceIdx === vIdx;
        const voiceBtn = v.audioSrc
          ? `<button type="button" class="si-voice-btn ${isPlaying ? 'is-playing' : ''}" data-si-action="play-voice" data-voice-idx="${vIdx}">${isPlaying ? '&#9209; Stop' : '&#9654; Listen'}</button>`
          : `<span style="font-size:0.68rem;color:#94a3b8;">Studio Audio Unavailable</span>`;
        return `
          <div class="si-quote-card">
            <div class="si-quote-top">
              <span class="si-persp-pill ${pCls}">${esc(v.perspective)}</span>
              ${voiceBtn}
            </div>
            <div class="si-quote-speaker">${esc(v.speakerName)} &middot; <span style="font-weight:500;color:#cbd5e1;">${esc(v.role)}</span></div>
            <p class="si-quote-text">&ldquo;${esc(v.quote)}&rdquo;</p>
            <p class="si-quote-credit">${esc(v.sourceCredit)}</p>
          </div>
        `;
      })
      .join('');
  }

  renderTabBody(stand) {
    if (this.state.activeTab === 'sources' || this.state.activeTab === 'archive' || this.state.activeTab === 'voices') {
      const archive = stand.archiveSource || stand.guidesBagProp;
      const archiveHtml = archive
        ? `
          <div class="si-note-card">
            <strong>Archival Source: ${esc(archive.title)}</strong>
            <img class="si-prop-img" src="${esc(archive.image)}" alt="${esc(archive.title)}" style="margin:8px 0;" />
            <p style="margin:0 0 6px;">${esc(archive.caption)}</p>
            <p style="margin:0;font-size:0.72rem;color:#94a3b8;">Source: ${esc(archive.credit)}</p>
          </div>
        `
        : '';
      return `${archiveHtml}${this.renderVoicesHtml(stand)}`;
    }

    if (this.state.activeTab === 'discuss') {
      const reflectionHtml =
        this.state.standIdx === this.stands.length - 1 && this.data.closingReflection
          ? `
            <div class="si-note-card">
              <strong>${esc(this.data.closingReflection.title)}</strong>
              <p style="margin:4px 0 0;">${esc(this.data.closingReflection.prompt)}</p>
            </div>
          `
          : '';

      return `
        <div class="si-note-card" style="border-color:rgba(212,175,55,0.45);">
          <strong style="color:#f5c85c;">Class Discussion Prompt</strong>
          <p style="margin:4px 0 0;font-size:0.9rem;color:#ffffff;font-weight:600;">${esc(stand.provocationPrompt)}</p>
        </div>
        ${
          stand.examLink
            ? `
              <div class="si-note-card">
                <strong>Curriculum &amp; Exam Alignment</strong>
                <div class="si-exam-tags">
                  ${(stand.examLink.boardTags || []).map((t) => `<span class="si-exam-tag">${esc(t)}</span>`).join('')}
                </div>
                <p style="margin:0;">${esc(stand.examLink.summary)}</p>
              </div>
            `
            : ''
        }
        ${reflectionHtml}
      `;
    }

    // Default: 'story' — ONE calm 1 -> 2 -> 3 path linking directly to left visual cues
    const beats = stand?.audio?.beats || [];
    const safeBeatIdx = Math.min(this.state.beatIdx, Math.max(0, beats.length - 1));
    const stepsHtml = beats
      .map((beat, i) => {
        const cleanTitle = String(beat.label || '').replace(/^\d+\.\s*/, '');
        return `
          <button
            type="button"
            class="si-story-step ${i === safeBeatIdx ? 'is-active' : ''}"
            data-si-action="select-beat"
            data-beat-idx="${i}"
          >
            <span class="si-step-num">${i + 1}</span>
            <div class="si-step-copy">
              <strong>${esc(cleanTitle)}</strong>
              <p>${esc(beat.text)}</p>
            </div>
          </button>
        `;
      })
      .join('');

    return `
      <div class="si-story-steps" aria-label="Site Story Steps">
        ${stepsHtml}
      </div>
      ${
        stand.deeperBody
          ? `
            <details class="si-deeper-details">
              <summary>${esc(stand.deeperTitle)}</summary>
              <p>${esc(stand.deeperBody)}</p>
            </details>
          `
          : ''
      }
    `;
  }

  render() {
    const stand = this.stands[this.state.standIdx];
    const beats = stand?.audio?.beats || [];
    const safeBeatIdx = Math.min(this.state.beatIdx, Math.max(0, beats.length - 1));
    const currentBeat = beats[safeBeatIdx] || null;
    const speakerLabel =
      currentBeat?.speaker === 'coGuide'
        ? this.data.voiceCast?.coGuide?.label || 'Historian'
        : this.data.voiceCast?.guide?.label || 'Narrator';

    const lensView = this.renderLens(stand);
    const hasPrev = this.state.standIdx > 0;
    const hasNext = this.state.standIdx < this.stands.length - 1;
    const isFirstGlobalBeat = this.state.standIdx === 0 && safeBeatIdx <= 0;
    const isLastGlobalBeat = !hasNext && safeBeatIdx >= Math.max(0, beats.length - 1);
    const hopTarget = this.state.hopOverlayTargetIdx !== null ? this.stands[this.state.hopOverlayTargetIdx] : null;

    const standPillsHtml = this.stands
      .map(
        (s, idx) => `
          <button
            type="button"
            class="si-stand-pill ${idx === this.state.standIdx ? 'is-active' : ''}"
            data-si-action="goto-stand"
            data-stand-idx="${idx}"
            title="Site ${s.order}: ${esc(s.title)}"
          >
            <span class="si-stand-pill-num">${s.order}</span>
            <span>${esc(s.shortTitle)}</span>
          </button>
        `,
      )
      .join('');

    const archiveSource = stand.archiveSource || stand.guidesBagProp;
    const boardPopupHtml =
      this.state.boardMode && this.state.boardPopup === 'archive' && archiveSource
        ? `
          <div class="si-board-scrim" data-si-backdrop="close-board-popup">
            <div class="si-board-overlay" role="dialog" aria-label="Archival Source">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
                <strong style="color:#f5c85c;">Archival Source: ${esc(archiveSource.title)}</strong>
                <button type="button" class="si-era-btn" data-si-action="close-board-popup">Close</button>
              </div>
              <img class="si-prop-img" src="${esc(archiveSource.image)}" alt="${esc(archiveSource.title)}" />
              <p style="margin:0;font-size:0.85rem;color:#e2e8f0;">${esc(archiveSource.caption)}</p>
            </div>
          </div>
        `
        : this.state.boardMode && this.state.boardPopup === 'voices'
          ? `
            <div class="si-board-scrim" data-si-backdrop="close-board-popup">
              <div class="si-board-overlay" role="dialog" aria-label="Eyewitness Voices">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
                  <strong style="color:#f5c85c;">Eyewitness Voices &mdash; Site ${stand.order}: ${esc(stand.shortTitle)}</strong>
                  <button type="button" class="si-era-btn" data-si-action="close-board-popup">Close</button>
                </div>
                <div class="si-board-voices-list">
                  ${this.renderVoicesHtml(stand)}
                </div>
              </div>
            </div>
          `
          : this.state.boardMode && this.state.boardPopup === 'discuss'
          ? `
            <div class="si-board-scrim" data-si-backdrop="close-board-popup">
              <div class="si-board-overlay" role="dialog" aria-label="Class Discussion Prompt">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
                  <strong style="color:#f5c85c;">Class Discussion &mdash; Site ${stand.order}: ${esc(stand.shortTitle)}</strong>
                  <button type="button" class="si-era-btn" data-si-action="close-board-popup">Close (Q)</button>
                </div>
                <p style="margin:10px 0 0;font-family:var(--si-font-display);font-size:1.18rem;line-height:1.4;color:#ffffff;">
                  ${esc(stand.provocationPrompt)}
                </p>
              </div>
            </div>
          `
          : '';

    const railSitesHtml = this.stands
      .map(
        (s, idx) => `
          <button
            type="button"
            class="si-rail-site-btn ${idx === this.state.standIdx ? 'is-active' : idx < this.state.standIdx ? 'is-visited' : ''}"
            data-si-action="goto-stand"
            data-stand-idx="${idx}"
          >
            <span class="si-rail-site-num">${s.order}</span>
            <span>${esc(s.shortTitle)}</span>
          </button>
        `,
      )
      .join('');

    const locatorImg = this.data.mapConfig?.locatorImage || this.data.mapConfig?.tileImage;
    const locatorScale = this.data.mapConfig?.locatorScaleLabel || this.data.mapConfig?.scaleLabel || '2 km';
    const locatorAspect = Number(this.data.mapConfig?.locatorAspect) || 2.25;
    const mapSync = this.getMapSyncState(stand);

    this.root.classList.toggle('is-board-mode', this.state.boardMode);
    this.root.classList.toggle('has-board-map', Boolean(this.state.boardMode && this.state.boardShowMap));
    this.root.innerHTML = `
      <div class="si-studio-shell">
        <header class="si-topbar">
          <div class="si-brand-cluster">
            ${this._onExit ? `<button type="button" class="si-btn si-exit-btn" data-si-action="exit-step-into">&larr; ${esc(this._backLabel)}</button>` : ''}
            <h1 class="si-title">Step Into: ${esc(this.data.placeName)}</h1>
            <span class="si-era-pill">${esc(this.data.eraPill)}</span>
          </div>

          <nav class="si-stands-nav" aria-label="${esc(this.data.mapConfig?.sitePluralLabel || 'Ypres Salient Sites')}">
            ${standPillsHtml}
          </nav>

          <div class="si-topbar-actions">
            <button
              type="button"
              class="si-btn ${this.state.autoTourRunning ? 'is-gold' : 'is-active'}"
              data-si-action="toggle-auto-tour"
            >
              <span>${this.state.autoTourRunning ? '&#9208; Pause' : this.state.audioPausedKind === 'beat' && this._audio ? '&#9654; Resume' : '&#9654; Play'}</span>
            </button>
            <button
              type="button"
              class="si-btn si-board-toggle-top ${this.state.boardMode ? 'is-gold' : ''}"
              data-si-action="toggle-board-mode"
              aria-pressed="${this.state.boardMode}"
            >
              <span>${this.state.boardMode ? 'Exit Board' : 'Board Mode (B)'}</span>
            </button>
          </div>
        </header>

        <main class="si-workspace">
          <section class="si-stage-card ${stand.tone === 'solemn' ? 'is-solemn' : ''} ${this.state.hidePins ? 'is-pins-hidden' : ''}" aria-label="Interactive Location Lens">
            <div class="si-stage-topbar">
              <span class="si-lens-badge">${lensView.badge}</span>
              <div class="si-stage-toggles">${lensView.togglesHtml}</div>
            </div>

            <div class="si-stage-viewport">
              ${lensView.stageHtml}
              <div class="si-cutaway-layer ${this.state.cutawayVisible ? 'is-visible' : ''}" data-si-cutaway="1" aria-hidden="${!this.state.cutawayVisible}">
                ${this.renderCutawayInnerHtml(currentBeat)}
              </div>
              ${this.state.hopToastText ? `<div class="si-hop-toast" role="status">${esc(this.state.hopToastText)}</div>` : ''}
              ${
                hopTarget
                  ? `
                    <div class="si-hop-banner" role="status">
                      <span class="si-era-pill">${esc(this.data.mapConfig?.nextSiteBadge || 'Next Site Across the Ypres Salient')}</span>
                      <h2 class="si-stand-heading" style="margin:0;">Site ${hopTarget.order} &mdash; ${esc(hopTarget.title)}</h2>
                      <p class="si-wall-label" style="max-width:52ch;">${esc(hopTarget.orientation.walkBridgeFromPrev || hopTarget.orientation.sightlineLabel)}</p>
                      ${
                        !this.state.autoTourRunning
                          ? `<button type="button" class="si-btn is-gold" data-si-action="continue-to-stand" data-stand-idx="${this.state.hopOverlayTargetIdx}">Continue to Site ${hopTarget.order} &rarr;</button>`
                          : ''
                      }
                    </div>
                  `
                  : this.state.journeyComplete
                    ? `
                      <div class="si-hop-banner si-complete-banner" role="status">
                        <span class="si-era-pill">Journey Complete &middot; Sites 1&ndash;${this.stands.length}</span>
                        <h2 class="si-stand-heading" style="margin:0;">${esc(this.data.placeId === 'ypres' ? 'From 1914 Channel Ports to the Menin Gate' : `From ${this.stands[0]?.shortTitle || 'Site 1'} to ${this.stands[this.stands.length - 1]?.shortTitle || 'Final Site'}`)}</h2>
                        <p class="si-wall-label" style="max-width:54ch;">${esc(this.data.completionSummary || 'You have traced the 33-metre Ypres Salient arc: medieval city ruin, ridge encirclement, Stage 2 canal bunkers, shattered Flanders clay, Tyne Cot, and nightly remembrance.')}</p>
                        <div class="si-controls-group" style="justify-content:center;margin-top:4px;">
                          <button type="button" class="si-btn is-gold" data-si-action="complete-open-discuss">Final Reflection &rarr;</button>
                          <button type="button" class="si-btn is-active" data-si-action="complete-replay">&#x21BA; Replay from Site 1</button>
                          <button type="button" class="si-btn" data-si-action="complete-dismiss">Stay on Site 6</button>
                        </div>
                      </div>
                    `
                    : ''
              }
            </div>

            ${lensView.footerStripHtml || ''}

            <div class="si-live-caption-bar ${this.state.audioPlayingKind === 'beat' || (this.state.audioPausedKind === 'beat' && this._audio) ? 'is-visible' : ''} ${!this.state.boardMode && this.state.activeTab === 'story' ? 'is-compact-story' : ''}" aria-live="polite">
              <div class="si-beat-meta">
                <span class="si-beat-speaker">${currentBeat ? `${esc(currentBeat.label)} · ${esc(speakerLabel)}` : 'Study Notes'}</span>
                <span class="si-beat-meta-right">
                  <span class="si-beat-audio-status" style="font-size:0.68rem;color:#94a3b8;">${esc(this.state.audioTimeLabel)}</span>
                  <button type="button" class="si-era-btn si-audio-step-btn" data-si-action="step-beat-prev" title="Previous step (Left Arrow)" aria-label="Previous narration step" ${isFirstGlobalBeat ? 'disabled' : ''}>&lsaquo;</button>
                  <button type="button" class="si-era-btn si-audio-step-btn" data-si-action="step-beat-next" title="Next step (Right Arrow)" aria-label="Next narration step" ${isLastGlobalBeat ? 'disabled' : ''}>&rsaquo;</button>
                  <button type="button" class="si-era-btn" data-si-action="stop-audio" style="min-height:22px;padding:1px 7px;font-size:0.66rem;">&#9209; Stop</button>
                </span>
              </div>
              <div class="si-beat-progress-track"><div class="si-beat-progress-fill ${this.state.autoTourRunning && !this._audio ? 'is-animating' : ''}" style="width:${this.state.audioProgressPct || 0}%;"></div></div>
              ${currentBeat ? `<p class="si-caption-text">${esc(currentBeat.text)}</p>` : ''}
            </div>
          </section>

          <aside class="si-right-col" aria-label="Location Map and Investigation Panel">
            <section class="si-minimap-card" aria-label="${esc(this.data.mapConfig?.railTitle || 'Live Salient Map')}">
              <div class="si-minimap-frame" style="aspect-ratio:${locatorAspect};">
                <button type="button" class="si-minimap-btn" data-si-action="open-map-modal" aria-label="Expand full location map">
                  <img class="si-minimap-tile" src="${esc(locatorImg)}" alt="${esc(this.data.mapConfig?.locatorAlt || `Live map showing Site ${stand.order}`)}" />
                  <span class="si-map-compass-chip">${esc(mapSync.chipLabel)}</span>
                  <span class="si-scale-tag">${esc(locatorScale)}</span>
                  <span class="si-expand-chip">&#x2922; Expand</span>
                </button>
                ${buildMiniMapOverlaySvg(this.stands, this.state.standIdx, this.state.prevStandIdx, locatorAspect, mapSync.showCone, this.data.placeId === 'ypres')}
              </div>
            </section>

            <section class="si-study-deck" aria-label="Site Investigation Panel">
              <div class="si-deck-header">
                <div class="si-stand-kicker">Site ${stand.order} of ${this.stands.length} &middot; ${esc(stand.orientation.coordsLabel)}</div>
                <h2 class="si-stand-heading">${esc(stand.title)}</h2>
              </div>

              <div class="si-tablist" role="tablist" aria-label="Site Material">
                <button type="button" role="tab" class="si-tab-btn" aria-selected="${this.state.activeTab === 'story'}" data-si-action="set-tab" data-tab="story">Story</button>
                <button type="button" role="tab" class="si-tab-btn" aria-selected="${this.state.activeTab === 'sources' || this.state.activeTab === 'archive' || this.state.activeTab === 'voices'}" data-si-action="set-tab" data-tab="sources">Sources &amp; Voices (${(stand.voicesOnSpot || []).length + (archiveSource ? 1 : 0)})</button>
                <button type="button" role="tab" class="si-tab-btn" aria-selected="${this.state.activeTab === 'discuss'}" data-si-action="set-tab" data-tab="discuss">Discuss</button>
              </div>

              <div class="si-tab-body" role="tabpanel">
                ${this.renderTabBody(stand)}
              </div>

              <div class="si-deck-footer">
                <button type="button" class="si-btn" data-si-action="prev-stand" ${hasPrev ? '' : 'disabled'}>&lsaquo; Previous</button>
                ${
                  hasNext
                    ? `<button type="button" class="si-btn is-gold" data-si-action="next-stand">Next: ${esc(this.stands[this.state.standIdx + 1].shortTitle)} &rarr;</button>`
                    : this.state.activeTab === 'discuss'
                      ? `<button type="button" class="si-btn is-gold" data-si-action="goto-stand" data-stand-idx="0">&#x21BA; Back to Site 1</button>`
                      : `<button type="button" class="si-btn is-gold" data-si-action="set-tab" data-tab="discuss">Final Reflection &rarr;</button>`
                }
              </div>
            </section>
          </aside>

          <aside class="si-board-map-rail" aria-label="${esc(this.data.mapConfig?.railTitle || 'Live Salient Location Map')}">
            <div class="si-rail-head">
              <span class="si-compass-badge">${esc(this.data.mapConfig?.railTitle || 'Live Salient Map')}</span>
            </div>
            <div class="si-minimap-frame is-board-rail" style="aspect-ratio:${locatorAspect};">
              <button type="button" class="si-minimap-btn" data-si-action="open-map-modal" aria-label="Expand full location map">
                <img class="si-minimap-tile" src="${esc(locatorImg)}" alt="${esc(this.data.mapConfig?.locatorAlt || `Live map showing Site ${stand.order}`)}" />
                <span class="si-scale-tag">${esc(locatorScale)}</span>
                <span class="si-expand-chip">&#x2922; Expand</span>
              </button>
              ${buildMiniMapOverlaySvg(this.stands, this.state.standIdx, this.state.prevStandIdx, locatorAspect, mapSync.showCone, this.data.placeId === 'ypres')}
            </div>
            <div class="si-rail-active-meta">
              <strong>Site ${stand.order}/6 &middot; ${esc(stand.shortTitle)}</strong>
              <span>${esc(stand.orientation.compassLabel)} &mdash; ${esc(stand.orientation.sightlineLabel)}</span>
            </div>
            <div class="si-rail-sites-list" role="navigation" aria-label="Salient Route Sites">
              ${railSitesHtml}
            </div>
          </aside>
        </main>

        <div class="si-board-dock" aria-label="Classroom Board Controls">
          <div class="si-controls-group">
            <button type="button" class="si-btn" data-si-action="prev-stand" ${hasPrev ? '' : 'disabled'}>&lsaquo; Prev</button>
            <span style="font-size:0.84rem;font-weight:700;padding:0 4px;">Site ${stand.order}/${this.stands.length}: ${esc(stand.shortTitle)}</span>
            <button type="button" class="si-btn is-gold" data-si-action="next-stand" ${hasNext ? '' : 'disabled'}>Next &rsaquo;</button>
          </div>
          <div class="si-controls-group">
            <button type="button" class="si-btn ${this.state.boardShowMap ? 'is-active' : ''}" data-si-action="toggle-board-map" aria-pressed="${this.state.boardShowMap}">Map Rail</button>
            ${!this.state.boardShowMap ? `<button type="button" class="si-btn" data-si-action="open-map-modal">&#x2922; ${esc(this.data.mapConfig?.shortMapLabel || 'Salient Map')}</button>` : ''}
            <button type="button" class="si-btn ${this.state.boardPopup === 'archive' ? 'is-active' : ''}" data-si-action="board-popup" data-popup="archive">Archive</button>
            <button type="button" class="si-btn ${this.state.boardPopup === 'voices' ? 'is-active' : ''}" data-si-action="board-popup" data-popup="voices">Voices (${(stand.voicesOnSpot || []).length})</button>
            <button type="button" class="si-btn ${this.state.boardPopup === 'discuss' ? 'is-active' : ''}" data-si-action="board-popup" data-popup="discuss">Discuss (Q)</button>
            <button type="button" class="si-btn" data-si-action="toggle-board-mode">Exit Board</button>
          </div>
        </div>
        ${boardPopupHtml}

        <dialog class="si-map-dialog" closedby="any" aria-label="${esc(this.data.mapConfig?.mapTitle || 'Full Ypres Salient Map')}">
          ${this.renderMapDialogInnerHtml()}
        </dialog>
      </div>
    `;

    this.bindEvents();
    this.fitAspectBoxes();
    const stageViewport = this.root.querySelector('.si-stage-viewport');
    if (stageViewport && typeof ResizeObserver !== 'undefined') {
      if (this._stageResizeObserver) this._stageResizeObserver.disconnect();
      this._stageResizeObserver = new ResizeObserver(() => this.fitAspectBoxes());
      this._stageResizeObserver.observe(stageViewport);
    }
    const dlg = this.root.querySelector('.si-map-dialog');
    if (dlg && typeof ResizeObserver !== 'undefined') {
      if (this._dialogResizeObserver) this._dialogResizeObserver.disconnect();
      this._dialogResizeObserver = new ResizeObserver(() => {
        if (this.state.mapExpanded) this.fitFullScreenMap();
      });
      this._dialogResizeObserver.observe(dlg);
    }
    if (this.state.mapExpanded) {
      if (dlg && !dlg.open) {
        dlg.showModal();
        requestAnimationFrame(() => this.fitFullScreenMap());
      }
    }
  }

  renderMapDialogInnerHtml() {
    const mapCfg = this.data.mapConfig || {};
    const hasRegion = Boolean(mapCfg.regionImage);
    const hasTopo = Boolean(mapCfg.locatorImage);
    const isRegion = this.state.dialogMapLayer === 'region' && hasRegion;
    const isTopo = !isRegion && this.state.dialogMapLayer !== '1917' && hasTopo;
    const ratio = isRegion
      ? Number(mapCfg.regionAspect) || 2.25
      : isTopo
        ? Number(mapCfg.locatorAspect) || 2.25
        : 16 / 11;
    const imgSrc = isRegion ? mapCfg.regionImage : isTopo ? mapCfg.locatorImage : mapCfg.tileImage;
    const imgAlt = isRegion ? mapCfg.regionAlt : isTopo ? mapCfg.locatorAlt : mapCfg.tileAlt;
    const legendItems = (isRegion ? mapCfg.regionLegend : isTopo ? mapCfg.locatorLegend : mapCfg.legend) || [];

    const legendItemsHtml = legendItems
      .map(
        (item) => `
          <span class="si-legend-item">
            <span class="${item.kind === 'fill' ? 'si-swatch-box' : 'si-swatch-line'}" style="background:${esc(item.color)};"></span>
            <span>${esc(item.label)}</span>
          </span>
        `,
      )
      .join('');

    const hasHistoric = mapCfg.historicTabLabel !== null && Boolean(mapCfg.tileImage) && mapCfg.tileImage !== mapCfg.locatorImage;
    const regionLabel = mapCfg.regionTabLabel || 'Belgium & France';
    const topoLabel = mapCfg.topoTabLabel || 'Ypres Topographic';
    const historicLabel = mapCfg.historicTabLabel || '1917 War Office Sheet';
    const layerSwitchHtml = hasTopo
      ? `
        <div class="si-dialog-layer-switch" role="group" aria-label="Full-screen map layer">
          ${hasRegion ? `<button type="button" class="si-era-btn ${isRegion ? 'is-active' : ''}" data-si-action="set-dialog-layer" data-layer="region">${esc(regionLabel)}</button>` : ''}
          <button type="button" class="si-era-btn ${isTopo ? 'is-active' : ''}" data-si-action="set-dialog-layer" data-layer="topo">${esc(topoLabel)}</button>
          ${hasHistoric ? `<button type="button" class="si-era-btn ${!isRegion && !isTopo ? 'is-active' : ''}" data-si-action="set-dialog-layer" data-layer="1917">${esc(historicLabel)}</button>` : ''}
        </div>
      `
      : '';

    const getPinX = (s) => (isTopo ? (s.orientation.locatorX ?? s.orientation.mapX) : s.orientation.mapX);
    const getPinY = (s) => (isTopo ? (s.orientation.locatorY ?? s.orientation.mapY) : s.orientation.mapY);

    const overlay1917Html =
      !isRegion && !isTopo && this.data.placeId === 'ypres'
        ? `
          <svg class="si-map-overlay-svg" data-si-dialog-overlay="1" viewBox="0 0 100 100" preserveAspectRatio="none" style="opacity:${this.state.dialogOverlayOn ? '0.78' : '0'};" aria-hidden="true">
            <path d="M 16 4 L 23 36 L 32 70" fill="none" stroke="#38bdf8" stroke-width="0.9" stroke-dasharray="1.8 1"/>
            <ellipse cx="72" cy="40" rx="8" ry="18" fill="rgba(180, 123, 68, 0.24)" stroke="#f5c85c" stroke-width="0.7" stroke-dasharray="1.5 1"/>
          </svg>
        `
        : '';

    const anchorX = Number(mapCfg.regionAnchorX ?? mapCfg.regionYpresX ?? 51.26);
    const anchorY = Number(mapCfg.regionAnchorY ?? mapCfg.regionYpresY ?? 31.17);
    const anchorLabel = mapCfg.regionAnchorLabel || 'Ypres Salient · Zoom In →';

    const pinsHtml = isRegion
      ? `
        <button
          type="button"
          class="si-dialog-pin is-active"
          style="left:${anchorX}%;top:${anchorY}%;transform:translate(16px, 14px);"
          data-si-action="set-dialog-layer"
          data-layer="topo"
        >
          <span class="si-dialog-pin-num">&#x21B3;</span>
          <span>${esc(anchorLabel)}</span>
        </button>
      `
      : this.stands
          .map((s, idx) => {
            const px = getPinX(s);
            const py = getPinY(s);
            const offsetMap =
              this.data.placeId === 'ypres'
                ? isTopo
                  ? {
                      0: 'transform:translate(-100%, -100%) translate(-4px, -6px);',
                      1: 'transform:translate(-35%, 10px);',
                      5: 'transform:translate(10px, -110%);',
                    }
                  : {
                      0: 'transform:translate(-100%, -50%) translateX(-6px);',
                      1: 'transform:translate(-50%, 10px);',
                      5: 'transform:translate(8px, -110%);',
                    }
                : {};
            const extraTransform = offsetMap[idx] || '';
            return `
              <button
                type="button"
                class="si-dialog-pin ${idx === this.state.standIdx ? 'is-active' : ''}"
                style="left:${px}%;top:${py}%;${extraTransform}"
                data-si-action="jump-from-modal"
                data-stand-idx="${idx}"
              >
                <span class="si-dialog-pin-num">${s.order}</span>
                <span>${esc(s.shortTitle)}</span>
              </button>
            `;
          })
          .join('');

    const headTitle = isRegion
      ? esc(mapCfg.regionHeadTitle || 'Western Front Context — Belgium, France & the Channel Ports')
      : isTopo
        ? esc(mapCfg.topoHeadTitle || 'Ypres Salient Topographic Locator — Copernicus DEM (ESA)')
        : esc(mapCfg.historicHeadTitle || 'Ypres Salient Map — Authentic 1917 War Office Sheet');

    const headSub = isRegion
      ? `Click ${esc(this.data.placeName || 'location')} or pinch/zoom in to inspect the terrain &middot; Drag to pan when zoomed`
      : hasRegion
        ? `Click any site pin (1&ndash;${this.stands.length}) to jump &middot; Pinch, scroll, or &minus; at 1&times; to zoom out to ${esc(regionLabel)}`
        : `Click any site pin (1&ndash;${this.stands.length}) to jump &middot; Drag to pan when zoomed`;

    const footNote = isRegion
      ? esc(mapCfg.regionFootNote || 'HistoryStep Cartography · Natural Earth boundaries with 1914–18 Western Front trace and Channel evacuation rail corridor.')
      : isTopo
        ? esc(mapCfg.topoFootNote || 'HistoryStep Cartography · Elevation relief from Copernicus DEM (ESA GLO-90); waterways & historic roads shown in true spatial alignment.')
        : esc(mapCfg.frontlineGuardrail);

    return `
      <div class="si-dialog-head">
        <div>
          <strong style="color:#f5c85c;font-size:0.95rem;">${headTitle}</strong>
          <div style="font-size:0.74rem;color:#94a3b8;">${headSub}</div>
        </div>
        <div class="si-controls-group">
          ${layerSwitchHtml}
          ${!isRegion && !isTopo ? `<button type="button" class="si-era-btn ${this.state.dialogOverlayOn ? 'is-active' : ''}" data-si-action="toggle-dialog-overlay" aria-pressed="${this.state.dialogOverlayOn}">Canal &amp; Ridges</button>` : ''}
          <button type="button" class="si-era-btn" data-si-action="dialog-zoom" data-delta="0.4">+</button>
          <button type="button" class="si-era-btn" data-si-action="dialog-zoom" data-delta="-0.4">&minus;</button>
          <button type="button" class="si-era-btn" data-si-action="dialog-reset">Reset</button>
          <button type="button" class="si-btn" data-si-action="close-map-modal">Close (Esc)</button>
        </div>
      </div>
      <div class="si-dialog-stage">
        <div class="si-dialog-map-wrap ${this.state.dialogMapZoom > 1 ? 'is-zoomed' : ''}" data-si-dialog-fit="1" style="aspect-ratio:${ratio};">
          <div class="si-dialog-map-canvas" style="transform: translate3d(${this.state.dialogMapPanX}px, ${this.state.dialogMapPanY}px, 0) scale(${this.state.dialogMapZoom});">
            <img src="${esc(imgSrc)}" alt="${esc(imgAlt)}" draggable="false" />
            ${overlay1917Html}
            ${pinsHtml}
          </div>
        </div>
      </div>
      <div class="si-dialog-foot">
        <div class="si-legend-items" style="font-size:0.74rem;">${legendItemsHtml}</div>
        <p class="si-guardrail-note">${footNote}</p>
      </div>
    `;
  }

  updateDialogLayerInPlace(layer) {
    const allowed = layer === 'region' || layer === '1917' ? layer : 'topo';
    if (allowed === 'region' && !this.data.mapConfig?.regionImage) return;
    if (this.state.dialogMapLayer === allowed) return;
    this.state.dialogMapLayer = allowed;
    this.state.dialogMapZoom = 1;
    this.state.dialogMapPanX = 0;
    this.state.dialogMapPanY = 0;
    const dlg = this.root.querySelector('.si-map-dialog');
    if (!dlg) return;
    dlg.innerHTML = this.renderMapDialogInnerHtml();
    this.bindDialogActionEvents(dlg);
    requestAnimationFrame(() => this.fitFullScreenMap());
  }

  bindPinchPanSurface(container, canvasSelector, {
    getZoom,
    setZoom,
    getPan,
    setPan,
    applyTransform,
    minZoom = 1,
    maxZoom = 3.0,
    onPinchThreshold = null,
  }) {
    if (!container) return;
    const activePtrs = new Map();
    let dragStart = null;
    let pinchStart = null;

    const getCanvas = () => container.querySelector(canvasSelector);

    container.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try {
        container.setPointerCapture(e.pointerId);
      } catch (_) {}

      const canvas = getCanvas();
      if (activePtrs.size === 2) {
        dragStart = null;
        const pts = Array.from(activePtrs.values());
        pinchStart = {
          dist: Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
          midX: (pts[0].x + pts[1].x) / 2,
          midY: (pts[0].y + pts[1].y) / 2,
          zoom: getZoom(),
          ...getPan(),
        };
        if (canvas) canvas.classList.add('is-dragging');
      } else if (activePtrs.size === 1 && getZoom() > 1) {
        const pan = getPan();
        dragStart = { startX: e.clientX - pan.x, startY: e.clientY - pan.y };
        if (canvas) canvas.classList.add('is-dragging');
      }
    });

    container.addEventListener('pointermove', (e) => {
      if (!activePtrs.has(e.pointerId)) return;
      activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePtrs.size === 2 && pinchStart) {
        const pts = Array.from(activePtrs.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        const rawZoom = pinchStart.zoom * (dist / pinchStart.dist);
        if (typeof onPinchThreshold === 'function' && onPinchThreshold(rawZoom)) {
          activePtrs.clear();
          pinchStart = null;
          dragStart = null;
          return;
        }
        setZoom(Math.max(minZoom, Math.min(maxZoom, +rawZoom.toFixed(3))));
        setPan(
          Math.round(pinchStart.x + (midX - pinchStart.midX)),
          Math.round(pinchStart.y + (midY - pinchStart.midY)),
        );
        applyTransform();
      } else if (activePtrs.size === 1 && dragStart) {
        setPan(Math.round(e.clientX - dragStart.startX), Math.round(e.clientY - dragStart.startY));
        applyTransform();
      }
    });

    const endPtr = (e) => {
      activePtrs.delete(e.pointerId);
      if (activePtrs.size < 2) pinchStart = null;
      if (activePtrs.size === 0) {
        dragStart = null;
        if (getZoom() < 1) {
          setZoom(1);
          setPan(0, 0);
          applyTransform();
        }
        const canvas = getCanvas();
        if (canvas) canvas.classList.remove('is-dragging');
      } else if (activePtrs.size === 1 && getZoom() > 1) {
        const remaining = Array.from(activePtrs.values())[0];
        const pan = getPan();
        dragStart = { startX: remaining.x - pan.x, startY: remaining.y - pan.y };
      }
    };
    container.addEventListener('pointerup', endPtr);
    container.addEventListener('pointercancel', endPtr);
  }

  bindDialogActionEvents(dlg) {
    if (!dlg) return;
    dlg.querySelectorAll('[data-si-action]').forEach((el) => {
      el.addEventListener('click', () => {
        const curAction = el.dataset.siAction;
        if (curAction === 'set-dialog-layer') {
          this.updateDialogLayerInPlace(el.dataset.layer);
        } else if (curAction === 'close-map-modal') {
          this.state.mapExpanded = false;
          if (dlg.open) dlg.close();
        } else if (curAction === 'jump-from-modal') {
          const targetIdx = Number(el.dataset.standIdx);
          if (targetIdx === this.state.standIdx) {
            this.state.mapExpanded = false;
            if (dlg.open) dlg.close();
          } else {
            this._resumeAfterMapModal = null;
            this.state.mapExpanded = false;
            if (dlg.open) dlg.close();
            this.goToStand(targetIdx);
          }
        } else if (curAction === 'toggle-dialog-overlay') {
          this.state.dialogOverlayOn = !this.state.dialogOverlayOn;
          el.classList.toggle('is-active', this.state.dialogOverlayOn);
          el.setAttribute('aria-pressed', String(this.state.dialogOverlayOn));
          const svg = dlg.querySelector('[data-si-dialog-overlay]');
          if (svg) svg.style.opacity = this.state.dialogOverlayOn ? '0.78' : '0';
        } else if (curAction === 'dialog-zoom') {
          this.stepDialogZoom(Number(el.dataset.delta) || 0);
        } else if (curAction === 'dialog-reset') {
          this.state.dialogMapZoom = 1;
          this.state.dialogMapPanX = 0;
          this.state.dialogMapPanY = 0;
          this.updateDialogMapTransformInPlace();
        }
      });
    });

    const dialogWrap = dlg.querySelector('[data-si-dialog-fit]');
    if (dialogWrap) {
      dialogWrap.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          this.stepDialogZoom(e.deltaY < 0 ? 0.25 : -0.25);
        },
        { passive: false },
      );
      this.bindPinchPanSurface(dialogWrap, '.si-dialog-map-canvas', {
        getZoom: () => this.state.dialogMapZoom,
        setZoom: (z) => {
          this.state.dialogMapZoom = z;
        },
        getPan: () => ({ x: this.state.dialogMapPanX, y: this.state.dialogMapPanY }),
        setPan: (x, y) => {
          this.state.dialogMapPanX = x;
          this.state.dialogMapPanY = y;
        },
        applyTransform: () => this.updateDialogMapTransformInPlace(),
        minZoom: 0.8,
        maxZoom: 3.0,
        onPinchThreshold: (rawZoom) => {
          const cur = this.state.dialogMapLayer;
          if (cur === 'topo' && rawZoom < 0.88 && this.data.mapConfig?.regionImage) {
            this.updateDialogLayerInPlace('region');
            return true;
          }
          if (cur === 'region' && rawZoom > 1.45) {
            this.updateDialogLayerInPlace('topo');
            return true;
          }
          return false;
        },
      });
    }
  }

  bindTabBodyEvents() {
    this.root.querySelectorAll('.si-tab-body [data-si-action="select-beat"]').forEach((el) => {
      el.addEventListener('click', () => {
        this.selectBeat(Number(el.dataset.beatIdx));
      });
    });
    this.root.querySelectorAll('.si-tab-body [data-si-action="play-voice"]').forEach((el) => {
      el.addEventListener('click', () => {
        this.playVoiceExtract(Number(el.dataset.voiceIdx));
      });
    });
  }

  bindEvents() {
    const dlg = this.root.querySelector('.si-map-dialog');
    if (dlg) {
      dlg.addEventListener('close', () => {
        this.state.mapExpanded = false;
        const resume = this._resumeAfterMapModal;
        this._resumeAfterMapModal = null;
        if (resume === 'tour') {
          this.state.autoTourRunning = true;
          this.resumeAudio();
        } else if (resume === 'beat' || resume === 'voice') {
          this.resumeAudio();
        }
      });
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) {
          dlg.close();
        }
      });
    }

    const boardScrim = this.root.querySelector('[data-si-backdrop="close-board-popup"]');
    if (boardScrim) {
      boardScrim.addEventListener('click', (e) => {
        if (e.target === boardScrim) this.closeBoardPopup();
      });
    }
    const overlayCard = this.root.querySelector('.si-board-overlay');
    if (overlayCard) {
      overlayCard.addEventListener('click', (e) => e.stopPropagation());
    }

    const cutLayer = this.root.querySelector('[data-si-cutaway]');
    if (cutLayer) {
      cutLayer.addEventListener('click', (e) => {
        if (e.target.closest('[data-si-action="dismiss-cutaway"]')) {
          this.dismissCutaway();
        }
      });
    }

    this.bindTabBodyEvents();
    this.bindDialogActionEvents(dlg);

    this.root.querySelectorAll('[data-si-action]').forEach((el) => {
      if (el.closest('.si-tab-body') || el.closest('.si-map-dialog')) return;
      const action = el.dataset.siAction;
      if (action === 'toggle-pause-stands') {
        el.addEventListener('change', (e) => {
          this.state.pauseBetweenStands = Boolean(e.target.checked);
        });
        return;
      }

      if (action === 'select-elev') {
        const trigger = () => {
          this.selectElevInPlace(el.dataset.elevKm);
        };
        el.addEventListener('click', trigger);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            trigger();
          }
        });
        return;
      }

      if (action === 'minimap-jump') {
        const jump = (e) => {
          e.stopPropagation();
          this.goToStand(Number(el.dataset.standIdx));
        };
        el.addEventListener('click', jump);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            jump(e);
          }
        });
        return;
      }

      el.addEventListener('click', () => {
        const curAction = el.dataset.siAction;
        if (curAction === 'exit-step-into') {
          if (this._onExit) {
            const exitCb = this._onExit;
            this.destroy();
            exitCb();
          }
        } else if (curAction === 'toggle-auto-tour') {
          this.toggleAutoTour();
        } else if (curAction === 'stop-audio') {
          this.stopAutoTour();
        } else if (curAction === 'toggle-board-map') {
          this.state.boardShowMap = !this.state.boardShowMap;
          this.render();
        } else if (curAction === 'continue-to-stand') {
          this.state.hopOverlayTargetIdx = null;
          this.goToStand(Number(el.dataset.standIdx), { keepAutoTour: true });
          this.state.autoTourRunning = true;
          this.applyBeatCue();
          this.render();
          this.playCurrentBeat({ autoAdvance: true });
        } else if (curAction === 'play-voice') {
          this.playVoiceExtract(Number(el.dataset.voiceIdx));
        } else if (curAction === 'complete-open-discuss') {
          this.state.journeyComplete = false;
          if (this.state.boardMode) {
            this.state.boardPopup = 'discuss';
          } else {
            this.state.activeTab = 'discuss';
          }
          this.render();
        } else if (curAction === 'complete-replay') {
          this.state.journeyComplete = false;
          this.goToStand(0, { keepAutoTour: true });
          this.state.autoTourRunning = true;
          this.applyBeatCue();
          this.render();
          this.playCurrentBeat({ autoAdvance: true });
        } else if (curAction === 'complete-dismiss') {
          this.state.journeyComplete = false;
          this.render();
        } else if (curAction === 'toggle-beat-audio') {
          this.toggleBeatAudio();
        } else if (curAction === 'toggle-board-mode') {
          if (this.state.boardMode && this.state.boardPopup) {
            this.closeBoardPopup();
          }
          this.state.boardMode = !this.state.boardMode;
          this.state.boardPopup = null;
          this.render();
        } else if (curAction === 'board-popup') {
          this.openBoardPopup(el.dataset.popup);
        } else if (curAction === 'close-board-popup') {
          this.closeBoardPopup();
        } else if (curAction === 'open-map-modal') {
          if (this.state.autoTourRunning) {
            this._resumeAfterMapModal = 'tour';
            this.state.autoTourRunning = false;
            this.pauseAudio();
          } else if (this.state.audioPlayingKind === 'beat') {
            this._resumeAfterMapModal = 'beat';
            this.pauseAudio();
          } else if (this.state.audioPlayingKind === 'voice') {
            this._resumeAfterMapModal = 'voice';
            this.pauseAudio();
          } else {
            this._resumeAfterMapModal = null;
          }
          this.state.mapExpanded = true;
          if (dlg && !dlg.open) {
            dlg.showModal();
            requestAnimationFrame(() => this.fitFullScreenMap());
          }
        } else if (curAction === 'close-map-modal') {
          this.state.mapExpanded = false;
          if (dlg && dlg.open) dlg.close();
        } else if (curAction === 'jump-from-modal') {
          const targetIdx = Number(el.dataset.standIdx);
          if (targetIdx === this.state.standIdx) {
            this.state.mapExpanded = false;
            if (dlg && dlg.open) dlg.close();
          } else {
            this._resumeAfterMapModal = null;
            this.state.mapExpanded = false;
            if (dlg && dlg.open) dlg.close();
            this.goToStand(targetIdx);
          }
        } else if (curAction === 'set-tab') {
          this.updateTabInPlace(el.dataset.tab || 'story');
        } else if (curAction === 'toggle-pins') {
          this.state.hidePins = !this.state.hidePins;
          const card = this.root.querySelector('.si-stage-card');
          if (card) card.classList.toggle('is-pins-hidden', this.state.hidePins);
          el.classList.toggle('is-active', this.state.hidePins);
          el.textContent = this.state.hidePins ? 'Show Pins' : 'Hide Pins';
        } else if (curAction === 'goto-stand') {
          this.goToStand(Number(el.dataset.standIdx));
        } else if (curAction === 'prev-stand') {
          this.goToStand(this.state.standIdx - 1);
        } else if (curAction === 'next-stand') {
          this.goToStand(this.state.standIdx + 1);
        } else if (curAction === 'prev-beat') {
          this.stopAutoTour();
          this.advanceBeatManual(-1);
        } else if (curAction === 'next-beat') {
          this.stopAutoTour();
          this.advanceBeatManual(1);
        } else if (curAction === 'step-beat-prev') {
          this.stepNarration(-1);
        } else if (curAction === 'step-beat-next') {
          this.stepNarration(1);
        } else if (curAction === 'set-era') {
          const idx = Number(el.dataset.eraIdx) || 0;
          const standId = this.stands[this.state.standIdx]?.id;
          if (standId === 'stand_01_cloth_hall') {
            if (idx === 1 && this.syncNarrationToViewIfPlaying(1)) return;
            if (idx === 0 && this.state.beatIdx === 1 && this.syncNarrationToViewIfPlaying(2)) return;
          } else if (standId === 'stand_04_passchendaele_mud' || standId === 'stand_03_underground_shelters') {
            if ((idx === 0 || idx === 1 || idx === 2) && this.syncNarrationToViewIfPlaying(idx)) return;
          }
          if (this.state.eraSideBySide) {
            this.state.cutawayManualOpen = false;
            this.state.eraSideBySide = false;
            this.state.activeEraIdx = idx;
            this.render();
          } else {
            this.updateEraInPlace(idx);
          }
        } else if (curAction === 'toggle-era-sidebyside') {
          this.state.cutawayManualOpen = false;
          this.state.eraSideBySide = !this.state.eraSideBySide;
          this.render();
        } else if (curAction === 'toggle-regional-map') {
          this.toggleRegionalMapCutaway();
        } else if (curAction === 'toggle-map-overlay') {
          this.state.mapOverlayOn = !this.state.mapOverlayOn;
          el.classList.toggle('is-active', this.state.mapOverlayOn);
          el.setAttribute('aria-pressed', String(this.state.mapOverlayOn));
          const svg = this.root.querySelector('.si-stage-card .si-map-overlay-svg');
          if (svg) svg.style.opacity = this.state.mapOverlayOn ? '0.78' : '0';
        } else if (curAction === 'toggle-dialog-overlay') {
          this.state.dialogOverlayOn = !this.state.dialogOverlayOn;
          el.classList.toggle('is-active', this.state.dialogOverlayOn);
          el.setAttribute('aria-pressed', String(this.state.dialogOverlayOn));
          const svg = this.root.querySelector('[data-si-dialog-overlay]');
          if (svg) svg.style.opacity = this.state.dialogOverlayOn ? '0.78' : '0';
        } else if (curAction === 'map-mode') {
          const mode = el.dataset.mode;
          if (mode === 'sightline' && this.syncNarrationToViewIfPlaying(2)) return;
          if (mode === 'map' && this.state.beatIdx === 2 && this.syncNarrationToViewIfPlaying(0)) return;
          this.state.mapSightlineView = mode === 'sightline';
          this.render();
        } else if (curAction === 'map-zoom') {
          const delta = Number(el.dataset.delta) || 0;
          this.state.mapZoom = Math.max(1, Math.min(2.6, +(this.state.mapZoom + delta).toFixed(2)));
          this.updateMapTransformInPlace();
        } else if (curAction === 'map-reset') {
          this.state.mapZoom = 1;
          this.state.mapPanX = 0;
          this.state.mapPanY = 0;
          this.updateMapTransformInPlace();
        } else if (curAction === 'dialog-zoom') {
          const delta = Number(el.dataset.delta) || 0;
          this.state.dialogMapZoom = Math.max(1, Math.min(3.0, +(this.state.dialogMapZoom + delta).toFixed(2)));
          this.updateDialogMapTransformInPlace();
        } else if (curAction === 'dialog-reset') {
          this.state.dialogMapZoom = 1;
          this.state.dialogMapPanX = 0;
          this.state.dialogMapPanY = 0;
          this.updateDialogMapTransformInPlace();
        } else if (curAction === 'select-pin') {
          this.updatePinInPlace(el.dataset.pinId);
        } else if (curAction === 'alt-view') {
          const val = el.dataset.val === '1';
          if (val && this.syncNarrationToViewIfPlaying(2)) return;
          if (!val && this.state.beatIdx === 2 && this.syncNarrationToViewIfPlaying(0)) return;
          this.state.altViewActive = val;
          this.render();
        }
      });
    });

    const mapViewport = this.root.querySelector('[data-si-map-viewport]');
    if (mapViewport) {
      this.bindPinchPanSurface(mapViewport, '.si-map-canvas', {
        getZoom: () => this.state.mapZoom,
        setZoom: (z) => {
          this.state.mapZoom = z;
        },
        getPan: () => ({ x: this.state.mapPanX, y: this.state.mapPanY }),
        setPan: (x, y) => {
          this.state.mapPanX = x;
          this.state.mapPanY = y;
        },
        applyTransform: () => this.updateMapTransformInPlace(),
        minZoom: 1,
        maxZoom: 2.6,
      });
    }
  }
}
