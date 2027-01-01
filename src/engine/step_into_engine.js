/**
 * HistoryStep: Step Into v2 — Calm Place-First Single-Canvas Engine
 *
 * One full-bleed 100dvh viewport weaving seamlessly between:
 *  - Regional context map (smooth GPU zoom)
 *  - Living Base Map (pan/zoom + animated gold travel path + sightline cone)
 *  - Double-buffered Place Photographs (matched Then & Now + focal camera glide)
 *  - Optional Copernicus DEM Elevation profile (when a cue requests view: "elevation")
 *  - Quiet clickable Corner Radar Stamp (desktop/board only, hidden on <= 768px)
 *
 * Zero innerHTML rebuilds after initial mount. Zero Sources/Voices/Exam clutter.
 * Zero window.speechSynthesis, zero external CDN/tracker calls.
 */

import { resolveAudioUrl as resolveCdnAudioUrl } from './assets.js';
import { tryConfigureIosPlaybackSession } from './ios_audio_unlock.js';
import { hasSvgScene, renderSvgScene, applySvgSceneStep } from './step_into_svg_scenes.js';

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (val) => String(val ?? '').replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);

function buildElevationSvg(profile) {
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
  const yBottom = 420;
  const maxElev = 60;
  const yTop = 140;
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
      const isHighlight = cfg.name === 'Ypres' || cfg.name === 'Passchendaele Crest';
      const lineY2 = cfg.pos === 'above' ? cfg.ty + 8 : cfg.ty - 14;
      return `
        <g>
          <line x1="${px}" y1="${py}" x2="${cfg.tx}" y2="${lineY2}" stroke="${isHighlight ? '#f5c85c' : '#64748b'}" stroke-width="1" stroke-dasharray="2 2"/>
          <circle cx="${px}" cy="${py}" r="${isHighlight ? 6 : 4.5}" fill="${isHighlight ? '#f5c85c' : '#f8fafc'}" stroke="#0b1220" stroke-width="2"/>
          <text x="${cfg.tx}" y="${cfg.ty}" text-anchor="${cfg.anchor}" fill="${isHighlight ? '#fde68a' : '#e2e8f0'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="700">${esc(p.landmark)} &middot; ${p.elevM}m</text>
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
    <svg viewBox="0 0 920 490" role="img" aria-label="Elevation profile from Yser Canal (18m) to Passchendaele Crest (54m)">
      <defs>
        <linearGradient id="siV2TerrainFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#64748b" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0.96"/>
        </linearGradient>
      </defs>
      <rect width="920" height="490" fill="#0b1220" rx="10"/>
      <rect x="0.5" y="0.5" width="919" height="489" fill="none" stroke="#1e293b" rx="10"/>
      <text x="36" y="34" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.4">WEST-TO-EAST ELEVATION SIGHTLINE &middot; 12.3 KM</text>
      <text x="36" y="60" fill="#f8fafc" font-family="Outfit, Inter, sans-serif" font-size="21" font-weight="700">Ypres Basin (21m) to Passchendaele Crest (54m)</text>
      <text x="884" y="60" text-anchor="end" fill="#94a3b8" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">${esc(profile?.source || 'Copernicus DEM (ESA) · Vertical scale 45×')}</text>
      <line x1="36" y1="76" x2="884" y2="76" stroke="#1e293b" stroke-width="1"/>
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
      <polygon points="${cx1},${cy1} ${yx},${yy - 44} ${yx},${yy}" fill="rgba(248, 113, 113, 0.1)"/>
      <line x1="${cx1}" y1="${cy1}" x2="${yx}" y2="${yy}" stroke="#f87171" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="488" y="214" text-anchor="middle" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="700" transform="rotate(-12.3 488 214)">Direct line of sight from Passchendaele Crest down into Ypres</text>
      <path d="${areaPath}" fill="url(#siV2TerrainFill)"/>
      <polyline points="${lineCoords}" fill="none" stroke="#f5c85c" stroke-width="2.6" stroke-linejoin="round"/>
      <line x1="${cx1}" y1="${yy}" x2="862" y2="${yy}" stroke="#475569" stroke-width="1" stroke-dasharray="3 3"/>
      <line x1="${cx1}" y1="${cy1}" x2="862" y2="${cy1}" stroke="#475569" stroke-width="1" stroke-dasharray="3 3"/>
      <line x1="862" y1="${cy1}" x2="862" y2="${yy}" stroke="#f87171" stroke-width="1.8"/>
      <text x="869" y="${Math.round((cy1 + yy) / 2) + 4}" fill="#fca5a5" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">+33m</text>
      ${waypointsHtml}
      ${kmTicks}
      <text x="36" y="468" fill="#64748b" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">WEST (YSER CANAL)</text>
      <text x="884" y="468" text-anchor="end" fill="#64748b" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">EAST (PASSCHENDAELE)</text>
    </svg>
  `;
}

function conePointsSvg(pxPct, pyPct, bearingDeg, aspect, len = 18, spreadRad = 0.34) {
  const ax = pxPct * aspect;
  const ay = pyPct;
  const rad = ((Number(bearingDeg) - 90) * Math.PI) / 180;
  const x1 = ax + Math.cos(rad - spreadRad) * len;
  const y1 = ay + Math.sin(rad - spreadRad) * len;
  const x2 = ax + Math.cos(rad + spreadRad) * len;
  const y2 = ay + Math.sin(rad + spreadRad) * len;
  return `${ax.toFixed(2)},${ay.toFixed(2)} ${x1.toFixed(2)},${y1.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)}`;
}

function buildPolylinePath(pts, aspect) {
  if (!Array.isArray(pts) || pts.length < 2) return '';
  return pts
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${(x * aspect).toFixed(2)} ${Number(y).toFixed(2)}`)
    .join(' ');
}

function buildSmoothCurvePath(pts, aspect) {
  if (!Array.isArray(pts) || pts.length < 2) return '';
  if (pts.length === 2) return buildPolylinePath(pts, aspect);
  const scaled = pts.map(([x, y]) => [x * aspect, Number(y)]);
  let d = `M ${scaled[0][0].toFixed(2)} ${scaled[0][1].toFixed(2)}`;
  for (let i = 1; i < scaled.length - 1; i++) {
    const mx = (scaled[i][0] + scaled[i + 1][0]) / 2;
    const my = (scaled[i][1] + scaled[i + 1][1]) / 2;
    d += ` Q ${scaled[i][0].toFixed(2)} ${scaled[i][1].toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)}`;
  }
  const last = scaled[scaled.length - 1];
  d += ` L ${last[0].toFixed(2)} ${last[1].toFixed(2)}`;
  return d;
}

function computeClampedPanZoomTransform(xPct = 50, yPct = 50, scale = 1, maxScale = 2.6) {
  const z = Math.max(1, Math.min(maxScale, Number(scale) || 1));
  if (z <= 1.005) return 'scale(1) translate3d(0%, 0%, 0)';
  const fx = Number(xPct ?? 50);
  const fy = Number(yPct ?? 50);
  const maxShift = ((z - 1) / (2 * z)) * 100;
  const tx = Math.max(-maxShift, Math.min(maxShift, 50 - fx));
  const ty = Math.max(-maxShift, Math.min(maxShift, 50 - fy));
  return `scale(${z.toFixed(3)}) translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0)`;
}

const STEP_INTO_CC_STORAGE_KEY = 'hh_step_into_cc';

function loadSavedStepIntoCc() {
  try {
    const saved = window.localStorage.getItem(STEP_INTO_CC_STORAGE_KEY);
    if (saved === '0') return false;
    if (saved === '1') return true;
  } catch (_) {}
  return true;
}

function saveStepIntoCc(val) {
  try {
    window.localStorage.setItem(STEP_INTO_CC_STORAGE_KEY, val ? '1' : '0');
  } catch (_) {}
}

export class StepIntoEngine {
  constructor(rootEl, data, options = {}) {
    this.root = rootEl;
    this.data = data || {};
    this.stands = Array.isArray(this.data.stands) ? this.data.stands : [];
    const maxStand = Math.max(0, this.stands.length - 1);
    const startIdx = Math.max(0, Math.min(maxStand, Number(options.initialStandIdx) || 0));

    this._onExit = typeof options.onExit === 'function' ? options.onExit : null;
    this._backLabel = options.backLabel || 'Back';
    this._isKs1 = this.data?.stageProfile === 'ks1';
    this._mapAspect = Number(this.data.mapConfig?.locatorAspect) || 2.25;
    this._regionAspect = Number(this.data.mapConfig?.regionAspect) || 2.25;

    this.state = {
      standIdx: startIdx,
      prevStandIdx: null,
      beatIdx: 0,
      cueIdx: 0,
      activeView: 'map', // 'region' | 'map' | 'photo' | 'elevation'
      userBrowsingMap: false,
      lastNonMapView: 'photo',
      activePhotoId: null,
      activeSlot: 'a',
      ccEnabled: loadSavedStepIntoCc(),
      playing: false,
      paused: false,
      beatProgressPct: 0,
      completeVisible: false,
      carpetTalkVisible: false,
      teacherDrawerOpen: false,
      pauseAtStops: false,
      wipeActive: false,
      wipePct: 50,
      wipePair: null,
      activeCalloutId: null,
      currentTravelLabel: '',
      activeSvgSceneId: null,
      activeSvgStep: 0,
      activeEraStamp: '',
      activeCaptionKey: '',
      currentMapStyle: 'wartime',
      autoWipeActive: false,
      eyewitnessActive: false,
    };

    this._hasDiscussionPrompts = !this._isKs1 && this.stands.some((s) => !s.isIntro && Boolean(s.discussionPrompt));
    this._wipeDragging = false;
    this._wipeRafId = null;
    this._wipeDelayTimer = null;
    this._autoWipePausedByUser = false;
    this._lastEyewitnessKey = '';

    this._audio = null;
    this._audioEl = null;
    this._audioRunId = 0;
    this._rafId = null;
    this._firedCues = new Set();
    this._preloadedUrls = new Set();
    this._timers = new Set();
    this._els = {};
    this._resizeObserver = null;
    this._lastEraKey = '';
    this._lastCaptionText = '';
    this._activePhotoNaturalAspect = 16 / 10;
    this._photoReqId = 0;
    this._photoCleanupTimer = null;

    this.mountDom();
    this.bindEvents();
    this.fitAspectFrames();

    // Load initial stand calmly (show its opening visual cue or first photo)
    const startBeatIdx = Math.max(0, Number(options.initialBeatIdx) || 0);
    this.preloadStandPhotos(startIdx);
    this.preloadStandPhotos(startIdx + 1);
    this.preloadStandPhotos(startIdx + 2);
    this.enterStand(startIdx, { beatIdx: startBeatIdx, fromUserJump: false, autoPlay: false });
  }

  _later(fn, ms) {
    const id = setTimeout(() => {
      this._timers.delete(id);
      fn();
    }, ms);
    this._timers.add(id);
    return id;
  }

  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers.clear();
    if (this._photoCleanupTimer) {
      clearTimeout(this._photoCleanupTimer);
      this._photoCleanupTimer = null;
    }
    this._stopAutoWipeAnim();
  }

  getStandPhotos(stand) {
    if (Array.isArray(stand?.photos) && stand.photos.length) return stand.photos;
    // Graceful fallback if legacy v1 lens data is ever passed
    const lens = stand?.lens;
    if (lens?.type === 'then_now' && Array.isArray(lens.eras)) {
      return lens.eras.map((e) => ({
        id: e.id,
        label: e.label,
        src: e.src,
        alt: e.alt,
        credit: e.credit || '',
        inEraSwitch: true,
      }));
    }
    if (lens?.image) {
      return [{ id: 'main', label: stand.shortTitle, src: lens.image, alt: lens.alt, credit: lens.credit || '' }];
    }
    return [];
  }

  _cueTimeSec(cue, dur = 10) {
    if (cue && cue.atSec !== undefined && cue.atSec !== null && cue.atSec !== '') {
      const n = Number(cue.atSec);
      if (Number.isFinite(n)) return Math.max(0, n);
    }
    const safeDur = Number.isFinite(Number(dur)) && Number(dur) > 0 ? Number(dur) : 10;
    return ((Number(cue?.atPct) || 0) / 100) * safeDur;
  }

  getBeatCues(stand, beat) {
    if (Array.isArray(beat?.visualCues) && beat.visualCues.length) {
      const hasAtSec = beat.visualCues.some(
        (c) => c && c.atSec !== undefined && c.atSec !== null && c.atSec !== '' && Number.isFinite(Number(c.atSec)),
      );
      if (hasAtSec) {
        const estDur = Number(beat?.durationSec) > 0 ? Number(beat.durationSec) : 12;
        return [...beat.visualCues].sort((a, b) => this._cueTimeSec(a, estDur) - this._cueTimeSec(b, estDur));
      }
      return [...beat.visualCues].sort((a, b) => (Number(a.atPct) || 0) - (Number(b.atPct) || 0));
    }
    const photos = this.getStandPhotos(stand);
    if (photos.length) {
      return [{ atPct: 0, view: 'photo', photoId: photos[0].id }];
    }
    return [{ atPct: 0, view: 'map' }];
  }

  getStandCoords(stand) {
    const x = Number(stand?.orientation?.locatorX ?? stand?.orientation?.mapX ?? 50);
    const y = Number(stand?.orientation?.locatorY ?? stand?.orientation?.mapY ?? 50);
    return [x, y];
  }

  getLegPathPoints(fromIdx, toIdx) {
    const paths = this.data.mapConfig?.routePaths;
    const a = this.stands[fromIdx];
    const b = this.stands[toIdx];
    if (paths) {
      const candidates = [
        [`${fromIdx}-${toIdx}`, false],
        [`${toIdx}-${fromIdx}`, true],
      ];
      if (a && b && a.order !== undefined && b.order !== undefined) {
        candidates.push([`${a.order}-${b.order}`, false], [`${b.order}-${a.order}`, true]);
      }
      for (const [k, rev] of candidates) {
        if (Array.isArray(paths[k]) && paths[k].length >= 2) {
          return rev ? [...paths[k]].reverse() : paths[k];
        }
      }
    }
    if (!a || !b) return [];
    const [x1, y1] = this.getStandCoords(a);
    const [x2, y2] = this.getStandCoords(b);
    return [[x1, y1], [x2, y2]];
  }

  mountDom() {
    const mapCfg = this.data.mapConfig || {};
    const locatorImg = mapCfg.locatorImage || mapCfg.tileImage || '';
    const regionImg = mapCfg.regionImage || locatorImg;
    const anchorX = Number(mapCfg.regionAnchorX ?? mapCfg.regionYpresX ?? 50);
    const anchorY = Number(mapCfg.regionAnchorY ?? mapCfg.regionYpresY ?? 35);
    const vw = +(this._mapAspect * 100).toFixed(2);
    const rVw = +(this._regionAspect * 100).toFixed(2);

    // Full journey dotted path across real sites (skip intro stand)
    const fullRoutePathsHtml = [];
    for (let i = 0; i < this.stands.length - 1; i++) {
      if (this.stands[i]?.isIntro || this.stands[i + 1]?.isIntro) continue;
      const pts = this.getLegPathPoints(i, i + 1);
      if (pts.length >= 2) {
        fullRoutePathsHtml.push(`<path class="si-route-base" d="${buildSmoothCurvePath(pts, this._mapAspect)}"/>`);
      }
    }

    // Extra landmark callouts (e.g., Langemark, Poperinghe)
    const callouts = mapCfg.extraCallouts || {};
    const calloutsHtml = Object.entries(callouts)
      .map(
        ([cid, cfg]) => `
          <div class="si-map-callout" data-callout-id="${esc(cid)}" style="left:${Number(cfg.x)}%;top:${Number(cfg.y)}%;">
            ${esc(cfg.label)}
          </div>
        `,
      )
      .join('');

    // Interactive site markers (1-N, skip intro stand)
    const siteLabelWord = this._isKs1 ? 'Stop' : 'Site';
    const markersHtml = this.stands
      .map((s, idx) => {
        if (s.isIntro) return '';
        const [x, y] = this.getStandCoords(s);
        const offX = Number(s.orientation?.labelOffsetX || 0);
        const offY = Number(s.orientation?.labelOffsetY || 0);
        const transform = offX || offY
          ? `transform:translate(-50%, -50%) translate(${offX}px, ${offY}px);`
          : '';
        return `
          <button
            type="button"
            class="si-map-pin"
            data-si-action="map-jump"
            data-stand-idx="${idx}"
            style="left:${x}%;top:${y}%;${transform}"
            aria-label="Go to ${siteLabelWord} ${s.order}: ${esc(s.shortTitle)}"
          >
            <span class="si-map-pin-num">${s.order}</span>
            <span class="si-map-pin-label">${esc(s.shortTitle)}</span>
          </button>
        `;
      })
      .join('');

    // Quiet radar dots (non-interactive tiny dots, skip intro stand)
    const radarDotsHtml = this.stands
      .map((s, idx) => {
        if (s.isIntro) return '';
        const [x, y] = this.getStandCoords(s);
        return `<span class="si-radar-dim-dot" data-radar-dot="${idx}" style="left:${x}%;top:${y}%;" aria-hidden="true"></span>`;
      })
      .join('');

    // Elevation SVG (built once if any stand uses view: "elevation")
    const elevStand = this.stands.find((s) => s.elevationProfile || s.lens?.elevationProfile);
    const elevProfile = elevStand?.elevationProfile || elevStand?.lens?.elevationProfile || null;

    const modernLocatorImg = mapCfg.modernLocatorImage || '';
    const mapLayers = Array.isArray(mapCfg.mapLayers) ? mapCfg.mapLayers : [];
    const extraMapLayersHtml = mapLayers
      .filter((layer) => layer && layer.id && layer.src)
      .map(
        (layer) =>
          `<img class="si-map-img si-map-img-overlay" data-map-layer="${esc(layer.id)}" data-hide-pins="${layer.hidePins ? 'true' : 'false'}" src="${esc(layer.src)}" alt="${esc(layer.alt || '')}" aria-hidden="true" draggable="false" />`,
      )
      .join('');
    const siteCount = this.stands.filter((s) => !s.isIntro).length || this.stands.length;
    const scrubCols = Math.max(1, this.stands.length);
    const scrubHtml = this.stands
      .map(
        (s, idx) => `
          <div
            class="si-scrub-seg${s.isIntro ? ' is-intro' : ''}"
            role="button"
            tabindex="0"
            data-si-action="scrub-jump"
            data-stand-idx="${idx}"
            aria-label="${s.isIntro ? 'Jump to Start' : `Jump to ${siteLabelWord} ${s.order}: ${esc(s.shortTitle)}`}"
            title="${s.isIntro ? (this._isKs1 ? 'Start' : 'Overview') : `${s.order}. ${esc(s.shortTitle)}`}"
          >
            <div class="si-scrub-fill" data-scrub-fill="${idx}"></div>
          </div>
        `,
      )
      .join('');

    this.root.classList.toggle('si-profile-ks1', this._isKs1);
    const teacherGuide = this._isKs1 && this.data?.teacherGuide ? this.data.teacherGuide : null;
    const teacherUnitHref = teacherGuide?.unitId
      ? `/?unit=${encodeURIComponent(teacherGuide.unitId)}&view=lessons&portal=ks1`
      : '';
    const teacherDrawerHtml = teacherGuide
      ? `
        <aside class="si-teacher-drawer" data-el="teacherDrawer" aria-label="For Teachers" aria-hidden="true">
          <div class="si-teacher-drawer-head">
            <div>
              <div class="si-teacher-kicker">For Teachers &middot; Years 1–2</div>
              <h3 class="si-teacher-title">${esc(teacherGuide.unitTitle || this.data.placeName || 'Carpet Guide')}</h3>
            </div>
            <button type="button" class="si-teacher-close" data-si-action="toggle-teacher" aria-label="Close teacher notes">&times;</button>
          </div>
          ${teacherGuide.durationNote ? `<p class="si-teacher-meta">${esc(teacherGuide.durationNote)}</p>` : ''}
          ${
            Array.isArray(teacherGuide.prompts) && teacherGuide.prompts.length
              ? `<ol class="si-teacher-prompts">
                  ${teacherGuide.prompts
                    .map(
                      (pr) => `<li><strong>${esc(pr.stop || '')}:</strong> ${esc(pr.question || '')}</li>`,
                    )
                    .join('')}
                </ol>`
              : ''
          }
          ${teacherGuide.reassurance ? `<p class="si-teacher-reassurance"><strong>Gentle reassurance:</strong> &ldquo;${esc(teacherGuide.reassurance)}&rdquo;</p>` : ''}
          ${
            teacherUnitHref
              ? `<a class="si-teacher-unit-link" href="${esc(teacherUnitHref)}">Open full KS1 lesson pack &rarr;</a>`
              : ''
          }
        </aside>
      `
      : '';

    this.root.innerHTML = `
      <div class="si-shell">
        <div class="si-stage">
          <!-- Layer 1: Regional Context Map -->
          <div class="si-layer si-layer-region" data-layer="region">
            <div class="si-region-fit" data-si-fit="region">
              <div class="si-region-canvas" data-el="regionCanvas" style="transform-origin:${anchorX}% ${anchorY}%;transform:scale(1);">
                <img class="si-region-img" src="${esc(regionImg)}" alt="${esc(mapCfg.regionAlt || 'Regional location map')}" draggable="false" />
                <svg class="si-region-svg" viewBox="0 0 ${rVw} 100" preserveAspectRatio="none" aria-hidden="true">
                  <path class="si-route-active" data-el="regionRoute" d="" />
                </svg>
                <span class="si-region-ring" data-el="regionBaseRing" style="left:${anchorX}%;top:${anchorY}%;" aria-hidden="true"></span>
                <span class="si-region-ring si-region-target-ring" data-el="regionTargetRing" style="left:${anchorX}%;top:${anchorY}%;" aria-hidden="true"></span>
                <div class="si-region-callout" data-el="regionCallout"></div>
              </div>
            </div>
          </div>

          <!-- Layer 2: Living Base Map (supports pixel-locked Modern <-> Wartime dissolve) -->
          <div class="si-layer si-layer-map" data-layer="map">
            <div class="si-map-travel-pill" data-el="travelPill" role="status"></div>
            <div class="si-map-fit" data-si-fit="map">
              <div class="si-map-canvas" data-el="mapCanvas">
                <img class="si-map-img" src="${esc(locatorImg)}" alt="${esc(mapCfg.locatorAlt || `${this.data.placeName} base map`)}" draggable="false" />
                ${modernLocatorImg ? `<img class="si-map-img si-map-img-modern" data-el="modernMapImg" src="${esc(modernLocatorImg)}" alt="" aria-hidden="true" draggable="false" />` : ''}
                ${extraMapLayersHtml}
                <svg class="si-map-svg" viewBox="0 0 ${vw} 100" preserveAspectRatio="none" aria-hidden="true">
                  ${fullRoutePathsHtml.join('')}
                  <path class="si-route-active" data-el="activeRoute" d="" />
                  <polygon class="si-sightline-cone" data-el="sightlineCone" points="" />
                </svg>
                <span class="si-map-marker-pulse" data-el="mapPulse" style="left:50%;top:50%;" aria-hidden="true"></span>
                ${calloutsHtml}
                ${markersHtml}
              </div>
            </div>
          </div>

          <!-- Layer 3: Double-Buffered Place Photograph Stage -->
          <div class="si-layer si-layer-photo" data-layer="photo">
            <div class="si-photo-buf" data-slot="a">
              <img class="si-photo-backdrop" alt="" aria-hidden="true" draggable="false" />
              <div class="si-photo-frame">
                <img class="si-photo-img" alt="" draggable="false" />
              </div>
            </div>
            <div class="si-photo-buf" data-slot="b">
              <img class="si-photo-backdrop" alt="" aria-hidden="true" draggable="false" />
              <div class="si-photo-frame">
                <img class="si-photo-img" alt="" draggable="false" />
              </div>
            </div>
            <div class="si-photo-callouts-box" data-el="photoCalloutsBox" aria-hidden="true"></div>
            <div class="si-wipe-stage" data-el="wipeStage" aria-hidden="true">
              <img class="si-photo-backdrop" data-el="wipeBackdrop" alt="" aria-hidden="true" draggable="false" />
              <div class="si-wipe-box" data-el="wipeBox">
                <img class="si-wipe-img si-wipe-after" data-el="wipeAfterImg" alt="" draggable="false" />
                <img class="si-wipe-img si-wipe-before" data-el="wipeBeforeImg" alt="" draggable="false" />
                <span class="si-wipe-tag si-wipe-tag-left" data-el="wipeLabelLeft"></span>
                <span class="si-wipe-tag si-wipe-tag-right" data-el="wipeLabelRight"></span>
                <div class="si-wipe-divider" data-el="wipeDivider">
                  <div class="si-wipe-knob" role="slider" tabindex="0" data-el="wipeHandle"
                       aria-label="Slide to compare historical and modern views"
                       aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">&#8596;</div>
                </div>
              </div>
            </div>
            <div class="si-photo-scrim" aria-hidden="true"></div>
            <div class="si-eyewitness-overlay" data-el="eyewitnessOverlay" aria-live="polite">
              <div class="si-eyewitness-card">
                <span class="si-eyewitness-mark" aria-hidden="true">&ldquo;</span>
                <p class="si-eyewitness-quote" data-el="eyewitnessQuote"></p>
                <span class="si-eyewitness-attrib" data-el="eyewitnessAttrib"></span>
              </div>
            </div>
            <div class="si-photo-location-pill" data-el="photoLocationPill" role="status" aria-live="polite"></div>
          </div>

          <!-- Layer 3b: Side-by-Side Split Archival Comparison (v3.0) -->
          <div class="si-layer si-layer-split" data-layer="split">
            <div class="si-split-grid" data-el="splitGrid"></div>
          </div>

          <!-- Layer 4: Elevation Sightline SVG (only if defined) -->
          <div class="si-layer si-layer-elevation" data-layer="elevation">
            <div class="si-elev-wrap">${elevProfile ? buildElevationSvg(elevProfile) : ''}</div>
          </div>

          <!-- Layer 4b: Generalised Documentary Animated SVG Stage (v3.0) -->
          <div class="si-layer si-layer-svg" data-layer="svg">
            <div class="si-svg-wrap" data-el="svgWrap"></div>
          </div>
        </div>

        <div class="si-photo-credit" data-el="credit"></div>

        <!-- Layer 5: Whisper-Quiet Corner Radar Stamp (Desktop/Board only) -->
        <button type="button" class="si-radar-stamp" data-si-action="toggle-map" data-el="radarStamp" aria-label="Open full map">
          <img class="si-radar-img" data-el="radarImg" src="${esc(locatorImg)}" alt="" aria-hidden="true" draggable="false" />
          <svg class="si-radar-svg" viewBox="0 0 ${vw} 100" preserveAspectRatio="none" aria-hidden="true">
            <polygon class="si-sightline-cone is-visible" data-el="radarCone" points="" />
          </svg>
          ${radarDotsHtml}
          <span class="si-radar-pulse" data-el="radarPulse" aria-hidden="true"></span>
          <span class="si-radar-active-dot" data-el="radarActiveDot" aria-hidden="true"></span>
        </button>

        <!-- Top Floating Chrome (3 calm items) -->
        <header class="si-topbar">
          <div class="si-topbar-left">
            ${this._onExit ? `<button type="button" class="si-ctrl-btn si-exit-btn" data-si-action="exit" aria-label="${esc(this._backLabel)}">&larr;<span class="si-exit-label"> ${esc(this._backLabel)}</span></button>` : ''}
            <div class="si-breadcrumb">
              <span class="si-place-name"><span class="si-place-prefix">Step Into: </span>${esc(this.data.placeName || '')}</span>
              <span class="si-site-sub" data-el="siteSub">Site 1 of ${siteCount}</span>
            </div>
            <span class="si-era-stamp" data-el="eraStamp" aria-live="polite"></span>
          </div>
          <div class="si-topbar-right">
            ${teacherGuide ? `<button type="button" class="si-ctrl-btn si-teacher-btn" data-si-action="toggle-teacher" data-el="teacherBtn" aria-expanded="false">Teachers</button>` : ''}
            ${this._hasDiscussionPrompts ? `<button type="button" class="si-ctrl-btn si-pause-stops-btn" data-si-action="toggle-pause-stops" data-el="pauseStopsBtn" aria-pressed="false" title="Pause after each stop for Class Discussion">Pause at Stops</button>` : ''}
            <button type="button" class="si-ctrl-btn" data-si-action="toggle-map" data-el="mapBtn" aria-pressed="false">Map</button>
            <button type="button" class="si-ctrl-btn is-active" data-si-action="toggle-cc" data-el="ccBtn" aria-pressed="true">CC</button>
          </div>
        </header>
        ${teacherDrawerHtml}

        <!-- Bottom Floating Dock (Captioned subtitles + transport + conditional Era toggle + journey scrubber) -->
        <footer class="si-dock">
          ${
            this._isKs1 || this._hasDiscussionPrompts
              ? `<div class="si-carpet-talk-card${this._isKs1 ? '' : ' si-discussion-card'}" data-el="carpetTalk" role="region" aria-label="${this._isKs1 ? 'Look and Talk prompt' : 'Class Discussion prompt'}">
                  <div class="si-carpet-talk-text">
                    <span class="si-carpet-talk-kicker">${this._isKs1 ? 'Look &amp; Talk' : 'Class Discussion'}</span>
                    <p class="si-carpet-talk-prompt" data-el="carpetTalkPrompt"></p>
                  </div>
                  <button type="button" class="si-carpet-next-btn" data-si-action="carpet-next" data-el="carpetTalkBtn">${this._isKs1 ? 'Next Stop &rsaquo;' : 'Next Site &rsaquo;'}</button>
                </div>`
              : ''
          }
          <div class="si-captions" data-el="captions" aria-live="polite"></div>
          <div class="si-dock-row">
            <div class="si-transport-pill">
              <button type="button" class="si-icon-btn" data-si-action="prev-step" data-el="prevBtn" aria-label="Previous step">&lsaquo;</button>
              <button type="button" class="si-play-btn" data-si-action="toggle-play" data-el="playBtn">&#9654; Play</button>
              <button type="button" class="si-icon-btn" data-si-action="next-step" data-el="nextBtn" aria-label="Next step">&rsaquo;</button>
            </div>
            <div class="si-era-switch is-hidden" data-el="eraSwitch" role="group" aria-label="Switch time view"></div>
          </div>
          <div class="si-scrubber" style="grid-template-columns:repeat(${scrubCols}, minmax(0, 1fr));">
            ${scrubHtml}
          </div>
        </footer>

        <!-- Calm Completion Overlay -->
        <div class="si-complete-overlay" data-el="completeOverlay" role="dialog" aria-modal="false" aria-label="Field trip complete">
          <div class="si-complete-card">
            <span class="si-complete-kicker">${this._isKs1 ? `Trip Complete &middot; ${siteCount} Stops` : `Journey Complete &middot; ${siteCount} Places`}</span>
            <h2 class="si-complete-title">${esc(this.data.placeName || 'Step Into')}</h2>
            <p class="si-complete-copy">${esc(this.data.completionSummary || this.data.themeSentence || '')}</p>
            <div class="si-complete-actions">
              <button type="button" class="si-play-btn" data-si-action="replay">&#x21BA; Replay from ${siteLabelWord} 1</button>
              <button type="button" class="si-ctrl-btn" data-si-action="complete-map">Explore Map</button>
              ${this._onExit ? `<button type="button" class="si-ctrl-btn" data-si-action="exit">&larr; ${esc(this._backLabel)}</button>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;

    // Cache element references once
    this._els = {
      regionLayer: this.root.querySelector('[data-layer="region"]'),
      regionCanvas: this.root.querySelector('[data-el="regionCanvas"]'),
      regionRoute: this.root.querySelector('[data-el="regionRoute"]'),
      regionBaseRing: this.root.querySelector('[data-el="regionBaseRing"]'),
      regionTargetRing: this.root.querySelector('[data-el="regionTargetRing"]'),
      regionCallout: this.root.querySelector('[data-el="regionCallout"]'),
      mapLayer: this.root.querySelector('[data-layer="map"]'),
      mapCanvas: this.root.querySelector('[data-el="mapCanvas"]'),
      activeRoute: this.root.querySelector('[data-el="activeRoute"]'),
      sightlineCone: this.root.querySelector('[data-el="sightlineCone"]'),
      mapPulse: this.root.querySelector('[data-el="mapPulse"]'),
      travelPill: this.root.querySelector('[data-el="travelPill"]'),
      photoLayer: this.root.querySelector('[data-layer="photo"]'),
      slotA: this.root.querySelector('.si-photo-buf[data-slot="a"]'),
      slotB: this.root.querySelector('.si-photo-buf[data-slot="b"]'),
      photoCalloutsBox: this.root.querySelector('[data-el="photoCalloutsBox"]'),
      splitLayer: this.root.querySelector('[data-layer="split"]'),
      splitGrid: this.root.querySelector('[data-el="splitGrid"]'),
      elevLayer: this.root.querySelector('[data-layer="elevation"]'),
      svgLayer: this.root.querySelector('[data-layer="svg"]'),
      svgWrap: this.root.querySelector('[data-el="svgWrap"]'),
      eraStamp: this.root.querySelector('[data-el="eraStamp"]'),
      credit: this.root.querySelector('[data-el="credit"]'),
      photoLocationPill: this.root.querySelector('[data-el="photoLocationPill"]'),
      radarStamp: this.root.querySelector('[data-el="radarStamp"]'),
      radarImg: this.root.querySelector('[data-el="radarImg"]'),
      radarCone: this.root.querySelector('[data-el="radarCone"]'),
      radarPulse: this.root.querySelector('[data-el="radarPulse"]'),
      radarActiveDot: this.root.querySelector('[data-el="radarActiveDot"]'),
      siteSub: this.root.querySelector('[data-el="siteSub"]'),
      mapBtn: this.root.querySelector('[data-el="mapBtn"]'),
      ccBtn: this.root.querySelector('[data-el="ccBtn"]'),
      captions: this.root.querySelector('[data-el="captions"]'),
      prevBtn: this.root.querySelector('[data-el="prevBtn"]'),
      playBtn: this.root.querySelector('[data-el="playBtn"]'),
      nextBtn: this.root.querySelector('[data-el="nextBtn"]'),
      eraSwitch: this.root.querySelector('[data-el="eraSwitch"]'),
      completeOverlay: this.root.querySelector('[data-el="completeOverlay"]'),
      carpetTalk: this.root.querySelector('[data-el="carpetTalk"]'),
      carpetTalkPrompt: this.root.querySelector('[data-el="carpetTalkPrompt"]'),
      carpetTalkBtn: this.root.querySelector('[data-el="carpetTalkBtn"]'),
      teacherBtn: this.root.querySelector('[data-el="teacherBtn"]'),
      teacherDrawer: this.root.querySelector('[data-el="teacherDrawer"]'),
      pauseStopsBtn: this.root.querySelector('[data-el="pauseStopsBtn"]'),
      wipeStage: this.root.querySelector('[data-el="wipeStage"]'),
      wipeBackdrop: this.root.querySelector('[data-el="wipeBackdrop"]'),
      wipeBox: this.root.querySelector('[data-el="wipeBox"]'),
      wipeAfterImg: this.root.querySelector('[data-el="wipeAfterImg"]'),
      wipeBeforeImg: this.root.querySelector('[data-el="wipeBeforeImg"]'),
      eyewitnessOverlay: this.root.querySelector('[data-el="eyewitnessOverlay"]'),
      eyewitnessQuote: this.root.querySelector('[data-el="eyewitnessQuote"]'),
      eyewitnessAttrib: this.root.querySelector('[data-el="eyewitnessAttrib"]'),
      wipeLabelLeft: this.root.querySelector('[data-el="wipeLabelLeft"]'),
      wipeLabelRight: this.root.querySelector('[data-el="wipeLabelRight"]'),
      wipeDivider: this.root.querySelector('[data-el="wipeDivider"]'),
      wipeHandle: this.root.querySelector('[data-el="wipeHandle"]'),
    };
  }

  fitAspectFrames() {
    const stage = this.root.querySelector('.si-stage');
    if (!stage) return;
    const sw = stage.clientWidth || window.innerWidth;
    const sh = stage.clientHeight || window.innerHeight;
    const isMobile = sw <= 768;

    const fitOne = (el, aspect, padX, padY) => {
      if (!el) return;
      const aw = Math.max(180, sw - padX);
      const ah = Math.max(120, sh - padY);
      let w = aw;
      let h = w / aspect;
      if (h > ah) {
        h = ah;
        w = h * aspect;
      }
      el.style.width = `${Math.floor(w)}px`;
      el.style.height = `${Math.floor(h)}px`;
    };

    fitOne(this.root.querySelector('[data-si-fit="region"]'), this._regionAspect, isMobile ? 20 : 48, isMobile ? 185 : 168);
    fitOne(this.root.querySelector('[data-si-fit="map"]'), this._mapAspect, isMobile ? 20 : 48, isMobile ? 196 : 176);
    if (this.state.wipeActive) this.fitWipeBox();
    this.fitCalloutBox();
  }

  fitCalloutBox() {
    const box = this._els.photoCalloutsBox;
    const stage = this.root.querySelector('.si-stage');
    if (!box || !stage) return;
    const activeBuf = this._els[`slot${this.state.activeSlot.toUpperCase()}`];
    const isCover = Boolean(activeBuf?.classList.contains('is-cover'));
    const fgImg = activeBuf?.querySelector('.si-photo-img');
    const sw = stage.clientWidth || window.innerWidth;
    const sh = stage.clientHeight || window.innerHeight;
    if (isCover) {
      box.style.width = `${Math.floor(sw)}px`;
      box.style.height = `${Math.floor(sh)}px`;
      return;
    }
    const nw = fgImg?.naturalWidth || 0;
    const nh = fgImg?.naturalHeight || 0;
    const aspect = nw > 0 && nh > 0 ? nw / nh : this._activePhotoNaturalAspect || 16 / 10;
    if (nw > 0 && nh > 0) this._activePhotoNaturalAspect = aspect;
    let w = sw;
    let h = w / aspect;
    if (h > sh) {
      h = sh;
      w = h * aspect;
    }
    box.style.width = `${Math.floor(w)}px`;
    box.style.height = `${Math.floor(h)}px`;
  }

  renderPhotoCallouts(callouts, highlights = null) {
    const box = this._els.photoCalloutsBox;
    if (!box) return;
    const hasLegacy = Array.isArray(callouts) && callouts.length > 0;
    const hasSketches = Array.isArray(highlights) && highlights.length > 0;
    if (!hasLegacy && !hasSketches) {
      box.innerHTML = '';
      box.classList.remove('is-visible', 'is-drawn', 'is-settled');
      return;
    }
    const toneSet = new Set(['gold', 'red', 'sky']);
    let html = '';

    if (hasSketches) {
      const shapes = [];
      const labels = [];
      for (const h of highlights) {
        if (!h) continue;
        const tone = toneSet.has(String(h.tone || '').toLowerCase()) ? String(h.tone).toLowerCase() : 'gold';
        const shape = String(h.shape || 'polygon').toLowerCase();
        let geomHtml = '';
        let cx = 50;
        let cy = 50;
        if (shape === 'polygon' && h.points) {
          geomHtml = `<polygon class="si-sketch-shape is-tone-${tone}" pathLength="100" points="${esc(String(h.points))}" />`;
          const pts = String(h.points).trim().split(/\s+/).map((pair) => pair.split(',').map(Number)).filter((p) => p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]));
          if (pts.length) {
            cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
            cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
          }
        } else if (shape === 'path' && h.d) {
          geomHtml = `<path class="si-sketch-shape si-sketch-open is-tone-${tone}" pathLength="100" d="${esc(String(h.d))}" />`;
          if (Array.isArray(h.anchor) && h.anchor.length === 2) {
            cx = Number(h.anchor[0]);
            cy = Number(h.anchor[1]);
          }
        } else if (shape === 'rect') {
          const rx = Number(h.x ?? 0);
          const ry = Number(h.y ?? 0);
          const rw = Number(h.w ?? 10);
          const rh = Number(h.h ?? 10);
          geomHtml = `<rect class="si-sketch-shape is-tone-${tone}" pathLength="100" x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="1.2" />`;
          cx = rx + rw / 2;
          cy = ry + rh / 2;
        } else if (shape === 'ellipse') {
          const ecx = Number(h.cx ?? 50);
          const ecy = Number(h.cy ?? 50);
          const erx = Number(h.rx ?? 6);
          const ery = Number(h.ry ?? 6);
          geomHtml = `<ellipse class="si-sketch-shape is-tone-${tone}" pathLength="100" cx="${ecx}" cy="${ecy}" rx="${erx}" ry="${ery}" />`;
          cx = ecx;
          cy = ecy;
        }
        if (!geomHtml) continue;
        shapes.push(geomHtml);
        if (h.label) {
          const lx = Array.isArray(h.labelPos) ? Number(h.labelPos[0]) : cx;
          const ly = Array.isArray(h.labelPos) ? Number(h.labelPos[1]) : Math.max(8, cy - 10);
          const ax = Array.isArray(h.anchor) ? Number(h.anchor[0]) : cx;
          const ay = Array.isArray(h.anchor) ? Number(h.anchor[1]) : cy;
          shapes.push(`<line class="si-sketch-leader is-tone-${tone}" x1="${ax}" y1="${ay}" x2="${lx}" y2="${ly}" />`);
          labels.push(`<span class="si-sketch-label is-tone-${tone}" style="left:${lx}%;top:${ly}%;">${esc(h.label)}</span>`);
        }
      }
      html += `<svg class="si-sketch-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${shapes.join('')}</svg>${labels.join('')}`;
    }

    if (hasLegacy) {
      html += callouts
        .filter((c) => c && Number.isFinite(Number(c.x)) && Number.isFinite(Number(c.y)))
        .map((c) => {
          const x = Number(c.x);
          const y = Number(c.y);
          const tone = toneSet.has(String(c.tone || '').toLowerCase()) ? String(c.tone).toLowerCase() : 'gold';
          const hasBox = c.box && Number(c.box.w) > 0 && Number(c.box.h) > 0;
          const alignCls = x > 68 ? ' is-align-left' : x < 24 ? ' is-align-right' : '';
          const boxHtml = hasBox
            ? `<span class="si-photo-callout-rect is-tone-${tone}" style="left:${Number(c.box.x ?? x)}%;top:${Number(c.box.y ?? y)}%;width:${Number(c.box.w)}%;height:${Number(c.box.h)}%;"></span>`
            : '';
          const labelHtml = c.label ? `<span class="si-photo-callout-label">${esc(c.label)}</span>` : '';
          return `${boxHtml}<span class="si-photo-callout is-tone-${tone}${alignCls}" style="left:${x}%;top:${y}%;"><span class="si-photo-callout-dot"></span>${labelHtml}</span>`;
        })
        .join('');
    }

    box.classList.remove('is-drawn', 'is-settled');
    box.innerHTML = html;
    this.fitCalloutBox();
    void box.offsetWidth;
    box.classList.add('is-visible');
    if (hasSketches) {
      requestAnimationFrame(() => {
        box.classList.add('is-drawn');
      });
      if (highlights.some((h) => h && h.brief !== false)) {
        this._later(() => {
          if (box.classList.contains('is-visible') && box.querySelector('.si-sketch-svg')) {
            box.classList.add('is-settled');
          }
        }, 2100);
      }
    }
  }

  setEraStamp(stampText) {
    const next = String(stampText || '').trim();
    if (this.state.activeEraStamp === next) return;
    this.state.activeEraStamp = next;
    const el = this._els.eraStamp;
    if (!el) return;
    el.textContent = next;
    el.classList.toggle('is-visible', Boolean(next));
  }

  showSvgScene({ sceneId, step = 1, credit = '' } = {}) {
    if (!this._els.svgWrap || !sceneId || !hasSvgScene(sceneId)) {
      this.showMapLayer({ focus: { x: 50, y: 52, zoom: 1 } });
      return;
    }
    this.renderPhotoCallouts(null);
    if (this.state.activeSvgSceneId !== sceneId) {
      const rendered = renderSvgScene(sceneId, this.data);
      if (!rendered) {
        this.showMapLayer({ focus: { x: 50, y: 52, zoom: 1 } });
        return;
      }
      this._els.svgWrap.innerHTML = rendered.html;
      this.state.activeSvgSceneId = sceneId;
      this._activeSvgCredit = rendered.credit || '';
    }
    this.state.activeSvgStep = Number.isFinite(Number(step)) ? Number(step) : 1;
    applySvgSceneStep(this._els.svgWrap, this.state.activeSvgStep);
    const creditText = String(credit || this._activeSvgCredit || '').trim();
    if (this._els.credit) this._els.credit.textContent = creditText;
    this.updatePhotoLocationPill(null);
    this.setActiveLayer('svg');
    this.updateEraButtons();
  }

  showSplitView(stand, { leftPhotoId, rightPhotoId, leftLabel, rightLabel, photoIds } = {}) {
    if (!this._els.splitGrid) return;
    this.renderPhotoCallouts(null);
    const photos = this.getStandPhotos(stand);
    const resolvedIds = [
      leftPhotoId || (Array.isArray(photoIds) ? photoIds[0] : null),
      rightPhotoId || (Array.isArray(photoIds) ? photoIds[1] : null),
    ];
    const panels = resolvedIds
      .map((pid, idx) => {
        const photo = photos.find((p) => p.id === pid) || photos[idx];
        if (!photo) return null;
        const customLbl = idx === 0 ? leftLabel : rightLabel;
        const badge = customLbl || photo.eraLabel || photo.label || '';
        return { photo, badge };
      })
      .filter(Boolean);
    if (!panels.length) {
      this.showMapLayer({ focus: { x: 50, y: 52, zoom: 1 } });
      return;
    }
    this._els.splitGrid.innerHTML = panels
      .map(
        ({ photo, badge }) => `
          <figure class="si-split-panel">
            <img class="si-split-img" src="${esc(photo.src)}" alt="${esc(photo.alt || photo.label || '')}" draggable="false" />
            ${badge ? `<figcaption class="si-split-badge">${esc(badge)}</figcaption>` : ''}
          </figure>
        `,
      )
      .join('');
    const credits = [...new Set(panels.map((p) => p.photo.credit).filter(Boolean))];
    if (this._els.credit) this._els.credit.textContent = credits.join(' / ');
    this.updatePhotoLocationPill(null);
    this.setActiveLayer('split');
    this.updateEraButtons();
  }

  preloadStandPhotos(standIdx) {
    const stand = this.stands[standIdx];
    if (!stand) return;
    const photos = this.getStandPhotos(stand);
    const preloadUrl = (src) => {
      if (!src || this._preloadedUrls.has(src)) return;
      this._preloadedUrls.add(src);
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    };
    const mapCfg = this.data.mapConfig || {};
    for (const key of ['regionImage', 'locatorImage', 'modernLocatorImage']) {
      if (mapCfg[key]) preloadUrl(mapCfg[key]);
    }
    for (const layer of mapCfg.mapLayers || []) {
      if (layer?.src) preloadUrl(layer.src);
    }
    for (const p of photos) preloadUrl(p?.src);
    for (const beat of stand.audio?.beats || []) {
      for (const cue of beat?.visualCues || []) {
        if (cue?.view === 'split') {
          const ids = [
            cue.leftPhotoId,
            cue.rightPhotoId,
            ...(Array.isArray(cue.photoIds) ? cue.photoIds : []),
          ].filter(Boolean);
          for (const id of ids) {
            const match = photos.find((p) => p.id === id);
            if (match?.src) preloadUrl(match.src);
          }
        } else if (cue?.view === 'wipe') {
          for (const id of [cue.beforePhotoId, cue.afterPhotoId].filter(Boolean)) {
            const match = photos.find((p) => p.id === id);
            if (match?.src) preloadUrl(match.src);
          }
        }
      }
    }
  }

  bindEvents() {
    this.root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-si-action]');
      if (!btn) return;
      const act = btn.dataset.siAction;
      if (act === 'exit') {
        if (this._onExit) {
          const cb = this._onExit;
          this.destroy();
          cb();
        }
      } else if (act === 'toggle-teacher') {
        this.toggleTeacherDrawer();
      } else if (act === 'toggle-pause-stops') {
        this.state.pauseAtStops = !this.state.pauseAtStops;
        if (this._els.pauseStopsBtn) {
          this._els.pauseStopsBtn.classList.toggle('is-active', this.state.pauseAtStops);
          this._els.pauseStopsBtn.setAttribute('aria-pressed', String(this.state.pauseAtStops));
        }
      } else if (act === 'toggle-wipe') {
        if (this.state.wipeActive) {
          this.exitWipeMode();
          this.updateEraButtons();
        } else {
          this.enterWipeMode();
        }
      } else if (act === 'carpet-next') {
        this.hideCarpetTalk();
        if (this.state.standIdx < this.stands.length - 1) {
          this.enterStand(this.state.standIdx + 1, { beatIdx: 0, fromUserJump: true, autoPlay: true });
        } else {
          this.state.completeVisible = true;
          this._els.completeOverlay?.classList.add('is-visible');
        }
      } else if (act === 'toggle-map') {
        this.toggleMapExplore();
      } else if (act === 'toggle-cc') {
        this.state.ccEnabled = !this.state.ccEnabled;
        saveStepIntoCc(this.state.ccEnabled);
        this.updateCaptionsAndControls();
      } else if (act === 'toggle-play') {
        this.togglePlay();
      } else if (act === 'prev-step') {
        this.stepBeat(-1);
      } else if (act === 'next-step') {
        this.stepBeat(1);
      } else if (act === 'map-jump' || act === 'scrub-jump') {
        const target = Number(btn.dataset.standIdx);
        if (Number.isFinite(target)) {
          const wasPlaying = this.state.playing;
          this.state.userBrowsingMap = false;
          this.hideComplete();
          this.hideCarpetTalk();
          this.enterStand(target, { beatIdx: 0, fromUserJump: true, autoPlay: wasPlaying });
        }
      } else if (act === 'set-era') {
        const photoId = btn.dataset.photoId;
        if (photoId) {
          this.exitWipeMode();
          this.state.userBrowsingMap = false;
          const stand = this.stands[this.state.standIdx];
          const targetPhoto = this.getStandPhotos(stand).find((p) => p.id === photoId);
          const fadeDurSec = targetPhoto?.alignedFadeSec || null;
          if (fadeDurSec) {
            const curBuf = this._els[`slot${this.state.activeSlot.toUpperCase()}`];
            const curFg = curBuf?.querySelector('.si-photo-img');
            if (curFg && curFg.style.transform && curFg.style.transform !== 'scale(1) translate3d(0%, 0%, 0)') {
              curFg.style.transition = 'none';
              curFg.style.transform = 'scale(1) translate3d(0%, 0%, 0)';
              void curFg.offsetWidth;
            }
          }
          this.showPhoto(stand, photoId, { camera: null, fadeDurSec });
          this.updateEraButtons();
        }
      } else if (act === 'replay') {
        this.hideComplete();
        this.hideCarpetTalk();
        this.enterStand(0, { beatIdx: 0, fromUserJump: true, autoPlay: true });
      } else if (act === 'complete-map') {
        this.hideComplete();
        this.state.userBrowsingMap = true;
        this.showMapLayer({ focus: { x: 50, y: 50, zoom: 1 }, routeFromPrev: false, travelLabel: '' });
        this.updateCaptionsAndControls();
      }
    });

    // Interactive Slide wipe pointer + keyboard events
    const wipeBox = this._els.wipeBox;
    if (wipeBox) {
      const updateFromClientX = (clientX) => {
        const rect = wipeBox.getBoundingClientRect();
        if (rect.width <= 0) return;
        this.setWipePct(((clientX - rect.left) / rect.width) * 100);
      };
      wipeBox.addEventListener('pointerdown', (e) => {
        if (!this.state.wipeActive) return;
        this._stopAutoWipeAnim();
        this._autoWipePausedByUser = true;
        this._wipeDragging = true;
        try {
          wipeBox.setPointerCapture(e.pointerId);
        } catch (_) {}
        updateFromClientX(e.clientX);
      });
      wipeBox.addEventListener('pointermove', (e) => {
        if (!this._wipeDragging || !this.state.wipeActive) return;
        updateFromClientX(e.clientX);
      });
      const endDrag = (e) => {
        if (!this._wipeDragging) return;
        this._wipeDragging = false;
        try {
          wipeBox.releasePointerCapture(e.pointerId);
        } catch (_) {}
      };
      wipeBox.addEventListener('pointerup', endDrag);
      wipeBox.addEventListener('pointercancel', endDrag);
    }

    const wipeHandle = this._els.wipeHandle;
    if (wipeHandle) {
      wipeHandle.addEventListener('keydown', (e) => {
        if (!this.state.wipeActive) return;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          e.stopPropagation();
          this.setWipePct((this.state.wipePct ?? 50) - 5);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          e.stopPropagation();
          this.setWipePct((this.state.wipePct ?? 50) + 5);
        } else if (e.key === 'Home') {
          e.preventDefault();
          e.stopPropagation();
          this.setWipePct(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          e.stopPropagation();
          this.setWipePct(100);
        }
      });
    }

    this.root.addEventListener('keydown', (e) => {
      const seg = e.target.closest('[data-si-action="scrub-jump"]');
      if (seg && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        seg.click();
      }
    });

    this._onKeyDown = (e) => {
      if (e.target && e.target.closest('INPUT, TEXTAREA, SELECT')) return;
      if (e.key === ' ') {
        if (e.target && e.target.closest('BUTTON, [role="button"]')) return;
        e.preventDefault();
        this.togglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.stepBeat(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.stepBeat(-1);
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        this.toggleMapExplore();
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        this.state.ccEnabled = !this.state.ccEnabled;
        saveStepIntoCc(this.state.ccEnabled);
        this.updateCaptionsAndControls();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (this.state.wipeActive) {
          this.exitWipeMode();
          this.updateEraButtons();
        } else if (this.state.teacherDrawerOpen) {
          this.toggleTeacherDrawer(false);
        } else if (this.state.completeVisible) {
          this.hideComplete();
        } else if (this.state.userBrowsingMap) {
          this.toggleMapExplore();
        } else if (this._onExit) {
          const cb = this._onExit;
          this.destroy();
          cb();
        }
      }
    };
    document.addEventListener('keydown', this._onKeyDown);

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this.fitAspectFrames());
      const stage = this.root.querySelector('.si-stage');
      if (stage) this._resizeObserver.observe(stage);
    }
  }

  destroy() {
    this._clearTimers();
    this.stopAudio();
    this.hideCarpetTalk();
    this.exitWipeMode();
    this._audioEl = null;
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._onKeyDown) {
      document.removeEventListener('keydown', this._onKeyDown);
      this._onKeyDown = null;
    }
    this.root.classList.remove('si-profile-ks1');
  }

  toggleTeacherDrawer(forceState = null) {
    const next = typeof forceState === 'boolean' ? forceState : !this.state.teacherDrawerOpen;
    this.state.teacherDrawerOpen = next;
    this._els.teacherDrawer?.classList.toggle('is-open', next);
    this._els.teacherDrawer?.setAttribute('aria-hidden', String(!next));
    if (this._els.teacherBtn) {
      this._els.teacherBtn.classList.toggle('is-active', next);
      this._els.teacherBtn.setAttribute('aria-expanded', String(next));
    }
  }

  showCarpetTalk(stand) {
    const promptText = this._isKs1 ? stand?.carpetPrompt : stand?.discussionPrompt;
    if (!this._els.carpetTalk || !promptText) return;
    this.state.carpetTalkVisible = true;
    if (this._els.carpetTalkPrompt) {
      this._els.carpetTalkPrompt.textContent = promptText;
    }
    const isLast = this.state.standIdx >= this.stands.length - 1;
    if (this._els.carpetTalkBtn) {
      this._els.carpetTalkBtn.innerHTML = isLast
        ? this._isKs1
          ? 'Finish Trip &#9733;'
          : 'Finish Journey &rsaquo;'
        : this._isKs1
          ? 'Next Stop &rsaquo;'
          : 'Next Site &rsaquo;';
    }
    this._els.carpetTalk.classList.add('is-visible');
  }

  hideCarpetTalk() {
    this.state.carpetTalkVisible = false;
    this._els.carpetTalk?.classList.remove('is-visible');
  }

  getAlignedWipePair(stand) {
    if (!stand || stand.isIntro) return null;
    const aligned = this.getStandPhotos(stand).filter((p) => {
      if (!p.inEraSwitch || !(Number(p.alignedFadeSec) > 0)) return false;
      if (this._isKs1) return true;
      return p.provenanceTier !== 'comparison' && p.provenanceTier !== 'nearby';
    });
    if (aligned.length < 2) return null;
    return [aligned[0], aligned[aligned.length - 1]];
  }

  fitWipeBox() {
    const box = this._els.wipeBox;
    const stage = this.root.querySelector('.si-stage');
    const afterImg = this._els.wipeAfterImg;
    if (!box || !stage) return;
    const sw = stage.clientWidth || window.innerWidth;
    const sh = stage.clientHeight || window.innerHeight;
    const isMobile = sw <= 768;
    const padX = isMobile ? 16 : 36;
    const padY = isMobile ? 148 : 156;
    const nw = afterImg?.naturalWidth || 0;
    const nh = afterImg?.naturalHeight || 0;
    const aspect = nw > 0 && nh > 0 ? nw / nh : 16 / 10;
    const aw = Math.max(180, sw - padX);
    const ah = Math.max(120, sh - padY);
    let w = aw;
    let h = w / aspect;
    if (h > ah) {
      h = ah;
      w = h * aspect;
    }
    box.style.width = `${Math.floor(w)}px`;
    box.style.height = `${Math.floor(h)}px`;
  }

  setWipePct(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    this.state.wipePct = clamped;
    if (this._els.wipeBeforeImg) {
      this._els.wipeBeforeImg.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`;
    }
    if (this._els.wipeDivider) {
      this._els.wipeDivider.style.left = `${clamped.toFixed(2)}%`;
    }
    if (this._els.wipeHandle) {
      this._els.wipeHandle.setAttribute('aria-valuenow', String(Math.round(clamped)));
    }
  }

  enterWipeMode() {
    const stand = this.stands[this.state.standIdx];
    const pair = this.getAlignedWipePair(stand);
    if (!pair || !this._els.wipeStage) return;
    const [before, after] = pair;

    if (this.state.playing || this.state.paused) {
      this.stopAudio();
      this.state.playing = false;
      this.state.paused = false;
    }
    this.hideCarpetTalk();
    this.exitWipeMode();
    this.renderPhotoCallouts(null);
    this.state.userBrowsingMap = false;
    this.state.wipeActive = true;
    this.state.wipePair = pair;
    this.root.classList.add('is-wiping');

    if (this._els.wipeBackdrop) this._els.wipeBackdrop.src = after.src;
    if (this._els.wipeAfterImg) {
      this._els.wipeAfterImg.alt = after.alt || after.label || '';
      this._els.wipeAfterImg.src = after.src;
    }
    if (this._els.wipeBeforeImg) {
      this._els.wipeBeforeImg.alt = before.alt || before.label || '';
      this._els.wipeBeforeImg.src = before.src;
    }
    if (this._els.wipeLabelLeft) {
      this._els.wipeLabelLeft.style.display = '';
      this._els.wipeLabelLeft.textContent = before.eraLabel || before.label || 'Then';
    }
    if (this._els.wipeLabelRight) {
      this._els.wipeLabelRight.style.display = '';
      this._els.wipeLabelRight.textContent = after.eraLabel || after.label || 'Today';
    }

    const credits = [before.credit, after.credit].filter(Boolean);
    const uniqueCredits = [...new Set(credits)];
    if (this._els.credit) {
      this._els.credit.textContent = uniqueCredits.join(' / ');
    }
    this.updatePhotoLocationPill(null);

    this.setActiveLayer('photo');
    this.renderPhotoCallouts(null);
    this._els.wipeStage.classList.add('is-active');
    this._els.wipeStage.setAttribute('aria-hidden', 'false');
    this._els.radarStamp?.classList.remove('is-visible');
    this._els.credit?.classList.toggle('is-visible', Boolean(uniqueCredits.length));

    this.setWipePct(50);
    this.fitWipeBox();
    const onLoad = () => {
      if (this.state.wipeActive) this.fitWipeBox();
    };
    if (this._els.wipeAfterImg && !this._els.wipeAfterImg.complete) {
      this._els.wipeAfterImg.addEventListener('load', onLoad, { once: true });
    }
    this.updateCaptionsAndControls();
  }

  _stopAutoWipeAnim() {
    if (this._wipeDelayTimer) {
      clearTimeout(this._wipeDelayTimer);
      this._wipeDelayTimer = null;
    }
    if (this._wipeRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._wipeRafId);
    }
    this._wipeRafId = null;
  }

  _waitImgDecoded(img) {
    if (!img) return Promise.resolve();
    if (typeof img.decode === 'function') return img.decode().catch(() => {});
    if (img.complete && img.naturalWidth > 0) return Promise.resolve();
    return new Promise((res) => {
      img.addEventListener('load', res, { once: true });
      img.addEventListener('error', res, { once: true });
    });
  }

  showAutoWipe(
    stand,
    {
      beforePhotoId,
      afterPhotoId,
      beforeLabel = '',
      afterLabel = '',
      fromPct = 88,
      toPct = 12,
      sweepSec = 3.8,
      startDelayMs = 450,
      hideLabels = false,
    } = {},
  ) {
    const photos = this.getStandPhotos(stand);
    const before = photos.find((p) => p.id === beforePhotoId);
    const after = photos.find((p) => p.id === afterPhotoId);
    if (!before || !after || !this._els.wipeStage) {
      this.showPhoto(stand, afterPhotoId || beforePhotoId);
      return;
    }

    this._stopAutoWipeAnim();
    this._autoWipePausedByUser = false;
    this.renderPhotoCallouts(null);
    this.state.userBrowsingMap = false;
    this.state.wipeActive = true;
    this.state.autoWipeActive = true;
    this.state.wipePair = [before, after];
    this.state.activePhotoId = after.id;
    this.root.classList.add('is-wiping');

    const reqId = ++this._photoReqId;
    const decodeOffscreen = (src) => {
      const tmp = new Image();
      tmp.decoding = 'async';
      tmp.src = src;
      return this._waitImgDecoded(tmp);
    };

    Promise.all([
      decodeOffscreen(before.src),
      decodeOffscreen(after.src),
    ]).then(() => {
      if (reqId !== this._photoReqId || !this.state.wipeActive) return;
      if (this._els.wipeBackdrop) this._els.wipeBackdrop.src = after.src;
      if (this._els.wipeAfterImg) {
        this._els.wipeAfterImg.alt = after.alt || after.label || '';
        this._els.wipeAfterImg.src = after.src;
      }
      if (this._els.wipeBeforeImg) {
        this._els.wipeBeforeImg.alt = before.alt || before.label || '';
        this._els.wipeBeforeImg.src = before.src;
      }
      if (this._els.wipeLabelLeft) {
        this._els.wipeLabelLeft.style.display = hideLabels ? 'none' : '';
        this._els.wipeLabelLeft.textContent = beforeLabel || before.eraLabel || before.label || 'Then';
      }
      if (this._els.wipeLabelRight) {
        this._els.wipeLabelRight.style.display = hideLabels ? 'none' : '';
        this._els.wipeLabelRight.textContent = afterLabel || after.eraLabel || after.label || 'Today';
      }

      const uniqueCredits = [...new Set([before.credit, after.credit].filter(Boolean))];
      if (this._els.credit) this._els.credit.textContent = uniqueCredits.join(' / ');
      this.updatePhotoLocationPill(null);
      this.setWipePct(fromPct);
      this.setActiveLayer('photo');
      this._els.wipeStage.classList.add('is-active');
      this._els.wipeStage.setAttribute('aria-hidden', 'false');
      this._els.radarStamp?.classList.remove('is-visible');
      this._els.credit?.classList.toggle('is-visible', Boolean(uniqueCredits.length));
      if (this._els.wipeAfterImg && !this._els.wipeAfterImg.complete) {
        this._els.wipeAfterImg.addEventListener('load', () => {
          if (this.state.wipeActive) this.fitWipeBox();
        }, { once: true });
      }
      this.fitWipeBox();
      this.updateEraButtons();

      const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const startMs = Math.max(0, Number(startDelayMs) || 0);
      const durMs = Math.max(600, (Number(sweepSec) || 3.8) * 1000);
      this._wipeDelayTimer = setTimeout(() => {
        this._wipeDelayTimer = null;
        if (reqId !== this._photoReqId || !this.state.wipeActive || this._autoWipePausedByUser) return;
        const t0 = performance.now();
        const tick = (now) => {
          if (reqId !== this._photoReqId || !this.state.wipeActive || this._autoWipePausedByUser) {
            this._wipeRafId = null;
            return;
          }
          const raw = Math.min(1, (now - t0) / durMs);
          const val = Number(fromPct) + (Number(toPct) - Number(fromPct)) * easeInOutCubic(raw);
          this.setWipePct(val);
          if (raw < 1) {
            this._wipeRafId = requestAnimationFrame(tick);
          } else {
            this._wipeRafId = null;
          }
        };
        this._wipeRafId = requestAnimationFrame(tick);
      }, startMs);
    });
  }

  exitWipeMode() {
    this._stopAutoWipeAnim();
    if (!this.state.wipeActive && !this._els.wipeStage?.classList.contains('is-active')) return;
    this.state.wipeActive = false;
    this.state.autoWipeActive = false;
    this.state.wipePair = null;
    this._wipeDragging = false;
    this._autoWipePausedByUser = false;
    this.root.classList.remove('is-wiping');
    this._els.wipeStage?.classList.remove('is-active');
    this._els.wipeStage?.setAttribute('aria-hidden', 'true');
    const stand = this.stands[this.state.standIdx];
    const activePhoto = this.getStandPhotos(stand).find((p) => p.id === this.state.activePhotoId);
    if (activePhoto) {
      if (this._els.credit) this._els.credit.textContent = activePhoto.credit || '';
      this.updatePhotoLocationPill(activePhoto);
    }
  }

  setActiveLayer(viewName) {
    this.state.activeView = viewName;
    if (viewName !== 'map') this.state.lastNonMapView = viewName;
    this._els.regionLayer?.classList.toggle('is-active', viewName === 'region');
    this._els.mapLayer?.classList.toggle('is-active', viewName === 'map');
    this._els.photoLayer?.classList.toggle('is-active', viewName === 'photo');
    this._els.splitLayer?.classList.toggle('is-active', viewName === 'split');
    this._els.elevLayer?.classList.toggle('is-active', viewName === 'elevation');
    this._els.svgLayer?.classList.toggle('is-active', viewName === 'svg');

    if (viewName !== 'photo') {
      this._els.photoCalloutsBox?.classList.remove('is-visible');
    }

    const curStand = this.stands[this.state.standIdx];
    const curBeat = curStand?.audio?.beats?.[this.state.beatIdx];
    const showRadar =
      !this._isKs1 &&
      !this.state.wipeActive &&
      !curStand?.isIntro &&
      (viewName === 'photo' || viewName === 'split' || viewName === 'elevation') &&
      !curBeat?.hideRadar;
    this._els.radarStamp?.classList.toggle('is-visible', showRadar);
    const showCreditLayer = viewName === 'photo' || viewName === 'split' || viewName === 'svg';
    this._els.credit?.classList.toggle('is-visible', showCreditLayer && Boolean(this._els.credit.textContent));
    this._els.photoLocationPill?.classList.toggle('is-visible', viewName === 'photo' && Boolean(this._els.photoLocationPill.innerHTML));

    if (this._els.mapBtn) {
      const onMap = viewName === 'map';
      this._els.mapBtn.classList.toggle('is-active', onMap);
      this._els.mapBtn.setAttribute('aria-pressed', String(onMap));
      this._els.mapBtn.textContent = onMap ? 'Photo' : 'Map';
    }
  }

  showRegionLayer({ fromScale = 1, zoomTo = 1.9, durSec = 6.5, anchorX = null, anchorY = null, targetPin = null, routeFrom = null, isInitialJump = false } = {}) {
    const alreadyRegion = this.state.activeView === 'region';
    this.setActiveLayer('region');
    const c = this._els.regionCanvas;
    if (!c) return;
    const mapCfg = this.data.mapConfig || {};
    const ax = anchorX ?? Number(mapCfg.regionAnchorX ?? mapCfg.regionYpresX ?? 50);
    const ay = anchorY ?? Number(mapCfg.regionAnchorY ?? mapCfg.regionYpresY ?? 35);
    c.style.transformOrigin = `${ax}% ${ay}%`;
    if (!alreadyRegion || isInitialJump) {
      c.style.transition = 'none';
      c.style.transform = `scale(${Number(fromScale) || 1})`;
      void c.offsetWidth;
    }

    const routeEl = this._els.regionRoute;
    const targetRing = this._els.regionTargetRing;
    const callout = this._els.regionCallout;
    if (targetPin && Number.isFinite(Number(targetPin.x)) && Number.isFinite(Number(targetPin.y))) {
      const tx = Number(targetPin.x);
      const ty = Number(targetPin.y);
      if (targetRing) {
        targetRing.style.left = `${tx}%`;
        targetRing.style.top = `${ty}%`;
        targetRing.classList.add('is-visible');
      }
      if (callout) {
        callout.textContent = targetPin.label || '';
        callout.style.left = `${tx}%`;
        callout.style.top = `${ty}%`;
        callout.classList.toggle('is-visible', Boolean(targetPin.label));
      }
      if (routeEl && Array.isArray(routeFrom) && routeFrom.length === 2) {
        const fx = Number(routeFrom[0]);
        const fy = Number(routeFrom[1]);
        const midX = (fx + tx) / 2 - 2.2;
        const midY = (fy + ty) / 2;
        routeEl.setAttribute('d', buildSmoothCurvePath([[fx, fy], [midX, midY], [tx, ty]], this._regionAspect));
        try {
          const len = routeEl.getTotalLength();
          routeEl.style.transition = 'none';
          routeEl.style.strokeDasharray = `${len}`;
          routeEl.style.strokeDashoffset = `${len}`;
          routeEl.style.opacity = '1';
          void routeEl.getBoundingClientRect();
          requestAnimationFrame(() => {
            routeEl.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(0.22, 1, 0.36, 1)';
            routeEl.style.strokeDashoffset = '0';
          });
        } catch (_) {
          routeEl.style.opacity = '1';
        }
      } else if (routeEl) {
        routeEl.style.opacity = '0';
      }
    } else {
      targetRing?.classList.remove('is-visible');
      callout?.classList.remove('is-visible');
      if (routeEl) routeEl.style.opacity = '0';
    }

    void c.offsetWidth;
    requestAnimationFrame(() => {
      c.style.transition = `transform ${Math.max(1.2, durSec)}s cubic-bezier(0.22, 1, 0.36, 1)`;
      c.style.transform = `scale(${zoomTo})`;
    });
  }

  computeMapTransform(focus) {
    const z = Number(focus?.zoom) || 1;
    return computeClampedPanZoomTransform(focus?.x ?? 50, focus?.y ?? 50, z, 2.6);
  }

  computePhotoTransform(xPct = 50, yPct = 50, scale = 1) {
    return computeClampedPanZoomTransform(xPct, yPct, scale, 2.4);
  }

  showMapLayer({ focus = null, routeFromPrev = false, highlightCalloutId = null, travelLabel = '', mapStyle = 'wartime', hidePins = false } = {}) {
    this.setActiveLayer('map');
    this.state.currentMapStyle = mapStyle;
    this.syncRadarImage(mapStyle);
    const stand = this.stands[this.state.standIdx];
    const [ax, ay] = this.getStandCoords(stand);
    const isIntroStand = Boolean(stand?.isIntro);
    const isModern = mapStyle === 'modern';

    if (this._els.mapCanvas) {
      this._els.mapCanvas.classList.toggle('is-modern-mode', isModern);
      let activeOverlayHidePins = false;
      this._els.mapCanvas.querySelectorAll('[data-map-layer]').forEach((layerEl) => {
        const isMatch = layerEl.dataset.mapLayer === mapStyle;
        layerEl.classList.toggle('is-active', isMatch);
        if (isMatch && layerEl.dataset.hidePins === 'true') activeOverlayHidePins = true;
      });
      const effectiveHidePins = Boolean(hidePins || activeOverlayHidePins);
      this._els.mapCanvas.classList.toggle('is-pins-hidden', effectiveHidePins);
      this._effectiveHidePins = effectiveHidePins;
    }

    const effectiveHidePins = Boolean(this._effectiveHidePins ?? hidePins);

    // Update marker states
    this.root.querySelectorAll('.si-map-pin').forEach((pin) => {
      const idx = Number(pin.dataset.standIdx);
      pin.classList.toggle('is-active', !isIntroStand && idx === this.state.standIdx);
      pin.classList.toggle('is-visited', !isIntroStand && idx < this.state.standIdx);
    });

    if (this._els.mapPulse) {
      const hidePulse = Boolean(isIntroStand || effectiveHidePins || isModern);
      this._els.mapPulse.classList.toggle('is-hidden', hidePulse);
      this._els.mapPulse.style.left = `${ax}%`;
      this._els.mapPulse.style.top = `${ay}%`;
    }

    // Compass cone at active stop (suppressed in KS1 calm map mode)
    const bearing = isIntroStand || this._isKs1 ? null : stand?.orientation?.compassBearingDeg;
    const hasBearing = !isModern && !effectiveHidePins && bearing !== null && bearing !== undefined && Number.isFinite(Number(bearing));
    if (this._els.sightlineCone) {
      if (hasBearing) {
        this._els.sightlineCone.setAttribute('points', conePointsSvg(ax, ay, bearing, this._mapAspect, 16, 0.34));
        this._els.sightlineCone.classList.add('is-visible');
      } else {
        this._els.sightlineCone.classList.remove('is-visible');
      }
    }

    // Highlight optional extra callout (e.g., Langemark, Poperinghe)
    this.state.activeCalloutId = highlightCalloutId || null;
    this.root.querySelectorAll('.si-map-callout').forEach((el) => {
      el.classList.toggle('is-visible', Boolean(highlightCalloutId && el.dataset.calloutId === highlightCalloutId));
    });

    // Animate gold route trail from previous non-intro stop
    const routeEl = this._els.activeRoute;
    if (routeEl) {
      const prevIdx = this.state.prevStandIdx;
      const prevStand = prevIdx !== null ? this.stands[prevIdx] : null;
      const shouldDraw = !isIntroStand && !isModern && !hidePins && routeFromPrev && prevStand && !prevStand.isIntro && prevIdx !== this.state.standIdx;
      if (shouldDraw) {
        const pts = this.getLegPathPoints(prevIdx, this.state.standIdx);
        routeEl.setAttribute('d', buildSmoothCurvePath(pts, this._mapAspect));
        try {
          const len = routeEl.getTotalLength();
          routeEl.style.transition = 'none';
          routeEl.style.strokeDasharray = `${len}`;
          routeEl.style.strokeDashoffset = `${len}`;
          routeEl.style.opacity = '1';
          void routeEl.getBoundingClientRect();
          requestAnimationFrame(() => {
            routeEl.style.transition = 'stroke-dashoffset 1.35s cubic-bezier(0.22, 1, 0.36, 1)';
            routeEl.style.strokeDashoffset = '0';
          });
        } catch (_) {
          routeEl.style.opacity = '1';
        }
      } else {
        routeEl.style.opacity = '0';
      }
    }

    // Smooth GPU pan/zoom on map canvas
    const targetFocus = focus || (isIntroStand ? { x: 50, y: 52, zoom: 1.0 } : { x: ax, y: ay, zoom: 1.0 });
    if (this._els.mapCanvas) {
      this._els.mapCanvas.style.transform = this.computeMapTransform(targetFocus);
    }

    // Travel label pill
    const pillText = travelLabel || (routeFromPrev && stand?.orientation?.walkBridgeFromPrev
      ? `${this._isKs1 ? 'Stop' : 'Site'} ${stand.order} · ${stand.shortTitle} — ${stand.orientation.walkBridgeFromPrev}`
      : '');
    if (this._els.travelPill) {
      this._els.travelPill.textContent = pillText;
      this._els.travelPill.classList.toggle('is-visible', Boolean(pillText));
    }
    this.updateEraButtons();
  }

  showPhoto(stand, photoId, { camera = null, durSec = 8, fadeDurSec = null, transition = null, callouts = null, highlights = null } = {}) {
    const photos = this.getStandPhotos(stand);
    const photo = photos.find((p) => p.id === photoId) || photos[0];
    if (!photo) {
      this.showMapLayer({ focus: { x: 50, y: 52, zoom: 1 } });
      return;
    }

    const hasOverlays = Boolean(
      (Array.isArray(highlights) && highlights.length > 0) ||
      (Array.isArray(callouts) && callouts.length > 0),
    );
    const effectiveCamera = hasOverlays ? { from: [50, 50, 1], to: [50, 50, 1] } : camera;

    const computedFadeSec =
      transition === 'cut'
        ? 0.08
        : transition === 'fast'
          ? 0.32
          : Number(fadeDurSec) > 0
            ? Number(fadeDurSec)
            : 0.75;

    this.state.activePhotoId = photo.id;
    const activeBuf = this._els[`slot${this.state.activeSlot.toUpperCase()}`];
    const isSame = activeBuf?.dataset.photoSrc === photo.src && activeBuf.classList.contains('is-active');
    const activeFg = activeBuf?.querySelector('.si-photo-img');
    const activeTransform = activeFg?.style.transform || '';
    const isAtIdentity =
      !activeTransform ||
      /^scale\(1(?:\.0+)?\)\s+translate3d\(0(?:\.0+)?%,\s*0(?:\.0+)?%,\s*0(?:px)?\)$/.test(activeTransform.trim());
    const canReuseSame = isSame && (!hasOverlays || isAtIdentity);

    const hasCamMove =
      effectiveCamera &&
      Array.isArray(effectiveCamera.from) &&
      Array.isArray(effectiveCamera.to) &&
      (effectiveCamera.from[0] !== effectiveCamera.to[0] ||
        effectiveCamera.from[1] !== effectiveCamera.to[1] ||
        effectiveCamera.from[2] !== effectiveCamera.to[2]);

    // 1. Same photo across consecutive beats (or returning from map to same photo): glide continuously or stay locked
    if (canReuseSame && activeBuf) {
      if (!hasOverlays) {
        if (activeFg && effectiveCamera && Array.isArray(effectiveCamera.to)) {
          const [tx, ty, ts] = effectiveCamera.to;
          const targetTransform = this.computePhotoTransform(tx, ty, ts);
          if (hasCamMove || activeFg.style.transform !== targetTransform) {
            activeFg.style.transformOrigin = '50% 50%';
            activeFg.style.transition = `transform ${Math.max(0.6, Number(effectiveCamera.durSec) || durSec)}s ease-in-out`;
            activeFg.style.transform = targetTransform;
          }
        }
      } else if (activeFg) {
        activeFg.style.transition = 'none';
        activeFg.style.transform = 'scale(1) translate3d(0%, 0%, 0)';
      }
      if (this._els.credit) {
        this._els.credit.textContent = photo.credit || '';
      }
      this.updatePhotoLocationPill(photo);
      this.setActiveLayer('photo');
      this.renderPhotoCallouts(callouts, highlights);
      this.updateEraButtons();
      return;
    }

    // Never leave old highlights lingering while an incoming photo decodes
    if (!hasOverlays) {
      this.renderPhotoCallouts(null);
    }

    // 2. Different photo (or zoomed photo needing a locked scale(1) frame for overlays): decode off-screen first
    const swapFadeSec = isSame && hasOverlays && !isAtIdentity ? 0.35 : computedFadeSec;
    const reqId = ++this._photoReqId;
    if (this._photoCleanupTimer) {
      clearTimeout(this._photoCleanupTimer);
      this._photoCleanupTimer = null;
    }
    const nextSlotKey = this.state.activeSlot === 'a' ? 'b' : 'a';
    const nextBuf = nextSlotKey === 'a' ? this._els.slotA : this._els.slotB;
    const prevBuf = nextSlotKey === 'a' ? this._els.slotB : this._els.slotA;
    if (!nextBuf) return;

    // Rapid-cut safety: strip any stale underlay before mutating src so fast 2.5s cuts never stick
    nextBuf.classList.add('is-instant');
    nextBuf.classList.remove('is-active', 'is-underlay', 'is-was-eyewitness');
    nextBuf.style.removeProperty('--si-photo-fade-dur');
    if (prevBuf && !prevBuf.classList.contains('is-active')) {
      prevBuf.classList.remove('is-underlay', 'is-was-eyewitness');
    }
    void nextBuf.offsetWidth;

    const bgImg = nextBuf.querySelector('.si-photo-backdrop');
    const fgImg = nextBuf.querySelector('.si-photo-img');
    nextBuf.dataset.photoSrc = photo.src;
    nextBuf.classList.toggle('is-cover', photo.fit === 'cover');
    if (bgImg) bgImg.src = photo.src;
    if (fgImg) {
      fgImg.alt = photo.alt || photo.label || stand.title || '';
      fgImg.style.transition = 'none';
      fgImg.style.transformOrigin = '50% 50%';
      const hasCamFrom = effectiveCamera && Array.isArray(effectiveCamera.from);
      fgImg.style.transform = hasCamFrom
        ? this.computePhotoTransform(effectiveCamera.from[0], effectiveCamera.from[1], effectiveCamera.from[2])
        : 'scale(1) translate3d(0%, 0%, 0)';
      fgImg.src = photo.src;
      void fgImg.offsetWidth;
    }

    const readyPromise = Promise.all([this._waitImgDecoded(fgImg), this._waitImgDecoded(bgImg)]);

    readyPromise.then(() => {
      if (reqId !== this._photoReqId) return;
      if (fgImg && fgImg.naturalWidth > 0 && fgImg.naturalHeight > 0) {
        this._activePhotoNaturalAspect = fgImg.naturalWidth / fgImg.naturalHeight;
      }

      const photoLayerEl = this._els.photoLayer;
      const photoLayerOp = photoLayerEl ? parseFloat(getComputedStyle(photoLayerEl).opacity || '0') : 0;
      const photoLayerHidden = this.state.activeView !== 'photo' && photoLayerOp < 0.05;

      if (photoLayerHidden) {
        // Case A: Coming from Map/Region/Elevation/SVG/Split while photo layer is fully hidden — swap buffers instantly off-screen
        if (prevBuf) {
          prevBuf.classList.add('is-instant');
          prevBuf.classList.remove('is-active', 'is-underlay', 'is-was-eyewitness');
        }
        nextBuf.classList.add('is-instant', 'is-active');
        void nextBuf.offsetWidth;
        nextBuf.classList.remove('is-instant');
        if (prevBuf) prevBuf.classList.remove('is-instant');
      } else {
        // Case B: Photo -> Photo cross-dissolve / fast cut (hold outgoing solid underneath so there is zero dark dip)
        if (prevBuf && prevBuf.classList.contains('is-active')) {
          prevBuf.classList.toggle('is-was-eyewitness', Boolean(this.state.eyewitnessActive));
          prevBuf.classList.add('is-underlay');
          prevBuf.classList.remove('is-active', 'is-instant');
        } else if (prevBuf) {
          prevBuf.classList.add('is-instant');
          prevBuf.classList.remove('is-active', 'is-underlay', 'is-was-eyewitness');
          void prevBuf.offsetWidth;
          prevBuf.classList.remove('is-instant');
        }
        nextBuf.style.setProperty('--si-photo-fade-dur', `${swapFadeSec}s`);
        nextBuf.classList.remove('is-instant');
        void nextBuf.offsetWidth;
        nextBuf.classList.add('is-active');

        this._photoCleanupTimer = setTimeout(() => {
          this._photoCleanupTimer = null;
          if (reqId !== this._photoReqId || !prevBuf) return;
          prevBuf.classList.add('is-instant');
          prevBuf.classList.remove('is-underlay', 'is-was-eyewitness');
          void prevBuf.offsetWidth;
          prevBuf.classList.remove('is-instant');
        }, Math.round(swapFadeSec * 1000) + 140);
      }

      this.state.activeSlot = nextSlotKey;
      if (this._els.credit) {
        this._els.credit.textContent = photo.credit || '';
      }
      this.updatePhotoLocationPill(photo);
      this.setActiveLayer('photo');
      this.renderPhotoCallouts(callouts, highlights);
      this.updateEraButtons();

      if (fgImg && hasCamMove) {
        const [tx, ty, ts] = effectiveCamera.to;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (reqId !== this._photoReqId) return;
            fgImg.style.transition = `transform ${Math.max(0.6, Number(effectiveCamera.durSec) || durSec)}s ease-in-out`;
            fgImg.style.transform = this.computePhotoTransform(tx, ty, ts);
          });
        });
      }
    });
  }

  updatePhotoLocationPill(photo) {
    const el = this._els.photoLocationPill;
    if (!el) return;
    if (photo && photo.locationNote) {
      const isComparison = photo.provenanceTier === 'comparison';
      const tagLabel = isComparison ? 'Archival Comparison' : 'Location';
      const tagCls = isComparison ? 'is-comparison' : 'is-nearby';
      el.innerHTML = `<span class="si-photo-loc-tag ${tagCls}">${esc(tagLabel)}</span><span class="si-photo-loc-text">${esc(photo.locationNote)}</span>`;
      el.classList.toggle('is-comparison', isComparison);
      el.classList.toggle('is-nearby', !isComparison);
      el.classList.toggle('is-visible', this.state.activeView === 'photo');
    } else {
      el.innerHTML = '';
      el.classList.remove('is-visible', 'is-comparison', 'is-nearby');
    }
  }

  syncRadarImage(mapStyle = null) {
    const img = this._els.radarImg;
    if (!img) return;
    const style = mapStyle || this.state.currentMapStyle || 'wartime';
    const layer = this.data.mapConfig?.mapLayers?.find((l) => l && l.id === style && l.src);
    const fallback = this.data.mapConfig?.locatorImage || this.data.mapConfig?.tileImage || '';
    const targetSrc = layer?.src || fallback;
    if (!targetSrc) return;
    if (img.getAttribute('src') !== targetSrc) {
      img.setAttribute('src', targetSrc);
    }
  }

  updateRadarStamp() {
    const stand = this.stands[this.state.standIdx];
    if (!stand) return;
    const openMapCue = stand.audio?.beats?.[0]?.visualCues?.find((c) => c && c.view === 'map' && c.mapStyle);
    if (openMapCue?.mapStyle) {
      this.state.currentMapStyle = openMapCue.mapStyle;
      this.syncRadarImage(openMapCue.mapStyle);
    } else {
      this.syncRadarImage();
    }
    const [ax, ay] = this.getStandCoords(stand);
    if (this._els.radarPulse) {
      this._els.radarPulse.style.left = `${ax}%`;
      this._els.radarPulse.style.top = `${ay}%`;
    }
    if (this._els.radarActiveDot) {
      this._els.radarActiveDot.style.left = `${ax}%`;
      this._els.radarActiveDot.style.top = `${ay}%`;
    }
    const bearing = stand.orientation?.compassBearingDeg;
    const hasBearing = bearing !== null && bearing !== undefined && Number.isFinite(Number(bearing));
    if (this._els.radarCone) {
      if (hasBearing) {
        this._els.radarCone.setAttribute('points', conePointsSvg(ax, ay, bearing, this._mapAspect, 28, 0.36));
        this._els.radarCone.classList.add('is-visible');
      } else {
        this._els.radarCone.classList.remove('is-visible');
      }
    }
    this.root.querySelectorAll('[data-radar-dot]').forEach((dot) => {
      dot.style.opacity = Number(dot.dataset.radarDot) === this.state.standIdx ? '0' : '0.6';
    });
  }

  updateEraButtons() {
    const stand = this.stands[this.state.standIdx];
    const curBeat = stand?.audio?.beats?.[this.state.beatIdx];
    const eraPhotos = this.getStandPhotos(stand).filter((p) => {
      if (!p.inEraSwitch) return false;
      if (this._isKs1) return true;
      return p.provenanceTier !== 'comparison' && p.provenanceTier !== 'nearby';
    });
    const wrap = this._els.eraSwitch;
    if (!wrap) return;
    if (
      this.state.activeView === 'map' ||
      this.state.activeView === 'region' ||
      this.state.activeView === 'svg' ||
      this.state.activeView === 'split' ||
      stand?.isIntro ||
      curBeat?.hideRadar ||
      eraPhotos.length < 2
    ) {
      wrap.classList.add('is-hidden');
      this._lastEraKey = '';
      wrap.innerHTML = '';
      return;
    }
    wrap.classList.remove('is-hidden');
    const wipePair = this.data?.disableWipeButton ? null : this.getAlignedWipePair(stand);
    const key = `${stand.id}:${eraPhotos.map((p) => p.id).join(',')}:${wipePair ? 'wipe' : 'no'}`;
    if (this._lastEraKey !== key) {
      this._lastEraKey = key;
      const eraHtml = eraPhotos
        .map(
          (p) =>
            `<button type="button" class="si-era-seg" data-si-action="set-era" data-photo-id="${esc(p.id)}">${esc(p.eraLabel || p.label)}</button>`,
        )
        .join('');
      const wipeHtml = wipePair
        ? `<span class="si-era-divider" aria-hidden="true"></span><button type="button" class="si-era-seg si-wipe-btn" data-si-action="toggle-wipe" aria-pressed="false">&#8644; Slide</button>`
        : '';
      wrap.innerHTML = eraHtml + wipeHtml;
    }
    wrap.querySelectorAll('.si-era-seg:not(.si-wipe-btn)').forEach((btn) => {
      btn.classList.toggle('is-active', !this.state.wipeActive && btn.dataset.photoId === this.state.activePhotoId);
    });
    const wipeBtn = wrap.querySelector('.si-wipe-btn');
    if (wipeBtn) {
      wipeBtn.classList.toggle('is-active', Boolean(this.state.wipeActive));
      wipeBtn.setAttribute('aria-pressed', String(Boolean(this.state.wipeActive)));
    }
  }

  _resolveCaptionText(beat, timeSec = null) {
    if (Array.isArray(beat?.captionChunks) && beat.captionChunks.length) {
      let targetSec = timeSec;
      if (targetSec === null || !Number.isFinite(Number(targetSec))) {
        const stand = this.stands[this.state.standIdx];
        const cues = this.getBeatCues(stand, beat);
        const curCue = cues[this.state.cueIdx || 0];
        targetSec = this._cueTimeSec(curCue, Number(beat?.durationSec) || 12);
      }
      const chunks = beat.captionChunks;
      const exact = chunks.find((c) => targetSec >= Number(c.startSec) && targetSec <= Number(c.endSec));
      if (exact?.text) return exact.text;
      let latest = chunks[0];
      for (const c of chunks) {
        if (targetSec >= Number(c.startSec)) latest = c;
      }
      return latest?.text || beat?.caption || beat?.text || '';
    }
    return beat?.caption || beat?.text || '';
  }

  _syncCaptionText(beat, timeSec = null) {
    const isEyewitnessFull =
      beat && (beat.eyewitnessStyle === 'full_screen' || (beat.speakerRole === 'eyewitness' && beat.eyewitnessAttribution));
    this.state.eyewitnessActive = Boolean(isEyewitnessFull);
    this._els.photoLayer?.classList.toggle('is-eyewitness-active', Boolean(isEyewitnessFull));
    this._els.eyewitnessOverlay?.classList.toggle('is-visible', Boolean(isEyewitnessFull));

    if (isEyewitnessFull && this._els.eyewitnessQuote) {
      const fullQuote = String(beat.eyewitnessQuote || beat.text || '').trim();
      const chunks = Array.isArray(beat.captionChunks) && beat.captionChunks.length ? beat.captionChunks : null;
      const attrib = String(beat.eyewitnessAttribution || beat.speakerBadge || '').trim();
      const beatKey = `${beat.audioSrc || fullQuote}::${attrib}`;
      if (this._lastEyewitnessKey !== beatKey) {
        this._lastEyewitnessKey = beatKey;
        if (chunks) {
          this._els.eyewitnessQuote.innerHTML = chunks
            .map((c, idx) => `<span class="si-ew-chunk" data-ew-idx="${idx}">${esc(c.text)}</span>`)
            .join(' ');
        } else {
          this._els.eyewitnessQuote.textContent = fullQuote;
        }
        if (this._els.eyewitnessAttrib) {
          this._els.eyewitnessAttrib.textContent = attrib ? `— ${attrib}` : '';
        }
      }
      if (chunks) {
        const isLiveTime = timeSec !== null && Number.isFinite(Number(timeSec));
        const t = isLiveTime ? Number(timeSec) : Infinity;
        this._els.eyewitnessQuote.querySelectorAll('.si-ew-chunk').forEach((span, idx) => {
          const ch = chunks[idx];
          const lit = !isLiveTime || idx === 0 || t + 0.12 >= Number(ch?.startSec || 0);
          span.classList.toggle('is-lit', lit);
        });
      }
      if (this._els.captions) this._els.captions.classList.add('is-hidden');
      return;
    }

    this._lastEyewitnessKey = '';
    if (!this._els.captions) return;
    const text = this._resolveCaptionText(beat, timeSec);
    const badgeKey = beat?.speakerBadge || '';
    const cacheKey = `${badgeKey}::${text}`;
    if (this._lastCaptionText === cacheKey) return;
    this._lastCaptionText = cacheKey;
    const speakerBadge = badgeKey ? `<span class="si-speaker-badge">${esc(badgeKey)}</span>` : '';
    if (this._isKs1) {
      const formatted = esc(text).replace(/\*\*([^*]+)\*\*/g, '<strong class="si-ks1-star">$1</strong>');
      this._els.captions.innerHTML = speakerBadge + formatted;
    } else if (speakerBadge) {
      this._els.captions.innerHTML = speakerBadge + esc(text);
    } else {
      this._els.captions.textContent = text;
    }
    this._els.captions.classList.toggle('is-hidden', !this.state.ccEnabled || !text);
  }

  updateCaptionsAndControls() {
    const stand = this.stands[this.state.standIdx];
    const beats = stand?.audio?.beats || [];
    const beat = beats[this.state.beatIdx];
    const siteCount = this.stands.filter((s) => !s.isIntro).length || this.stands.length;

    if (this._els.siteSub && stand) {
      this._els.siteSub.textContent = beat?.breadcrumbSub
        ? beat.breadcrumbSub
        : stand.isIntro
          ? stand.breadcrumbSub || (this._isKs1 ? 'Start · Finding London' : 'Overview · Before We Begin')
          : `${this._isKs1 ? 'Stop' : 'Site'} ${stand.order} of ${siteCount} · ${stand.shortTitle}`;
    }

    this._els.radarStamp?.classList.toggle(
      'is-visible',
      !this._isKs1 &&
        !this.state.wipeActive &&
        !stand?.isIntro &&
        (this.state.activeView === 'photo' ||
          this.state.activeView === 'split' ||
          this.state.activeView === 'elevation') &&
        !beat?.hideRadar,
    );

    if (this._els.captions) {
      const audioTime =
        this._audio && Number.isFinite(this._audio.currentTime) && this.state.playing ? this._audio.currentTime : null;
      this._syncCaptionText(beat, audioTime);
      const hasText = Boolean(this._resolveCaptionText(beat, audioTime));
      this._els.captions.classList.toggle('is-hidden', Boolean(this.state.eyewitnessActive) || !this.state.ccEnabled || !hasText);
    }

    if (this._els.ccBtn) {
      this._els.ccBtn.classList.toggle('is-active', this.state.ccEnabled);
      this._els.ccBtn.setAttribute('aria-pressed', String(this.state.ccEnabled));
    }

    if (this._els.playBtn) {
      this._els.playBtn.innerHTML = this.state.playing
        ? '&#9208; Pause'
        : this.state.paused
          ? '&#9654; Resume'
          : '&#9654; Play';
    }

    const curCues = this.getBeatCues(stand, beat);
    const canPrevCue = !this.state.playing && curCues.length > 1 && (this.state.cueIdx || 0) > 0;
    const canNextCue = !this.state.playing && curCues.length > 1 && (this.state.cueIdx || 0) < curCues.length - 1;
    const isFirstGlobal = this.state.standIdx === 0 && this.state.beatIdx <= 0 && !canPrevCue;
    const isLastGlobal =
      this.state.standIdx === this.stands.length - 1 &&
      this.state.beatIdx >= Math.max(0, beats.length - 1) &&
      !canNextCue;
    if (this._els.prevBtn) this._els.prevBtn.disabled = isFirstGlobal;
    if (this._els.nextBtn) this._els.nextBtn.disabled = isLastGlobal;

    // 6-segment scrubber fill
    const nBeats = Math.max(1, beats.length);
    const standPct = ((this.state.beatIdx + (this.state.beatProgressPct || 0) / 100) / nBeats) * 100;
    this.stands.forEach((_, idx) => {
      const seg = this.root.querySelector(`.si-scrub-seg[data-stand-idx="${idx}"]`);
      const fill = this.root.querySelector(`[data-scrub-fill="${idx}"]`);
      if (seg) seg.classList.toggle('is-done', idx < this.state.standIdx);
      if (fill) {
        fill.style.width = idx < this.state.standIdx ? '100%' : idx === this.state.standIdx ? `${Math.min(100, standPct).toFixed(1)}%` : '0%';
      }
    });

    this.updateEraButtons();
    this.updateRadarStamp();
  }

  executeCue(stand, cue, { beatDurSec = 10, isInitialJump = false, beat = null } = {}) {
    if (!cue) return;
    const activeBeat = beat || stand?.audio?.beats?.[this.state.beatIdx] || null;
    if (cue.view !== 'wipe' && this.state.autoWipeActive) {
      this.exitWipeMode();
    }
    this.setEraStamp(cue.eraStamp !== undefined ? cue.eraStamp : activeBeat?.eraStamp || '');
    if (cue.view === 'region') {
      this.renderPhotoCallouts(null);
      this.showRegionLayer({
        fromScale: isInitialJump ? 1 : (cue.fromScale ?? 1),
        zoomTo: isInitialJump ? (cue.targetPin ? (cue.zoomTo || 1.35) : 1) : (cue.zoomTo || 1.9),
        durSec: cue.durSec || Math.max(3, beatDurSec * 0.55),
        anchorX: cue.anchorX ?? null,
        anchorY: cue.anchorY ?? null,
        targetPin: cue.targetPin || null,
        routeFrom: cue.routeFrom || null,
        isInitialJump,
      });
    } else if (cue.view === 'map') {
      this.renderPhotoCallouts(null);
      this.showMapLayer({
        focus: cue.mapFocus || null,
        routeFromPrev: Boolean(cue.routeFromPrev),
        highlightCalloutId: cue.highlightCalloutId || null,
        travelLabel: cue.travelLabel || '',
        mapStyle: cue.mapStyle || 'wartime',
        hidePins: Boolean(cue.hidePins),
      });
    } else if (cue.view === 'elevation') {
      this.renderPhotoCallouts(null);
      this.setActiveLayer('elevation');
    } else if (cue.view === 'svg') {
      this.showSvgScene({
        sceneId: cue.sceneId,
        step: cue.step ?? 1,
        credit: cue.credit || '',
      });
    } else if (cue.view === 'split') {
      this.showSplitView(stand, {
        leftPhotoId: cue.leftPhotoId || null,
        rightPhotoId: cue.rightPhotoId || null,
        leftLabel: cue.leftLabel || '',
        rightLabel: cue.rightLabel || '',
        photoIds: cue.photoIds || null,
      });
    } else if (cue.view === 'wipe') {
      this.showAutoWipe(stand, {
        beforePhotoId: cue.beforePhotoId || null,
        afterPhotoId: cue.afterPhotoId || null,
        beforeLabel: cue.beforeLabel || '',
        afterLabel: cue.afterLabel || '',
        fromPct: cue.fromPct ?? 88,
        toPct: cue.toPct ?? 12,
        sweepSec: cue.sweepSec ?? Math.max(2.6, Math.min(4.8, beatDurSec * 0.72)),
        startDelayMs: cue.startDelayMs ?? 350,
        hideLabels: Boolean(cue.hideLabels),
      });
    } else if (cue.view === 'photo') {
      this.showPhoto(stand, cue.photoId, {
        camera: isInitialJump && !cue.camera ? null : cue.camera || null,
        durSec: cue.durSec || Math.max(2.5, beatDurSec * 0.8),
        fadeDurSec: cue.fadeDurSec || null,
        transition: cue.transition || null,
        callouts: cue.callouts || null,
        highlights: cue.highlights || null,
      });
    }
  }

  enterStand(standIdx, { beatIdx = 0, fromUserJump = false, autoPlay = false } = {}) {
    const safeIdx = Math.max(0, Math.min(this.stands.length - 1, Number(standIdx) || 0));
    const stand = this.stands[safeIdx];
    if (!stand) return;

    this._clearTimers();
    this.stopAudio();
    this.hideCarpetTalk();
    this.exitWipeMode();

    if (safeIdx !== this.state.standIdx) {
      this.state.prevStandIdx = this.state.standIdx;
    }
    this.state.standIdx = safeIdx;
    const beats = stand.audio?.beats || [];
    this.state.beatIdx = Math.max(0, Math.min(Math.max(0, beats.length - 1), beatIdx));
    this.state.cueIdx = 0;
    this.state.beatProgressPct = 0;
    this.state.userBrowsingMap = false;
    this.state.lastNonMapView = stand.isIntro ? 'region' : 'photo';
    this.state.activePhotoId = this.getStandPhotos(stand)[0]?.id || null;
    this._firedCues.clear();

    this.preloadStandPhotos(safeIdx);
    this.preloadStandPhotos(safeIdx + 1);
    this.preloadStandPhotos(safeIdx + 2);

    const beat = beats[this.state.beatIdx];
    const cues = this.getBeatCues(stand, beat);

    // On initial static load (paused), land directly on the beat's photo unless it's an intro overview stand or targeted regional epilogue
    if (!autoPlay && !fromUserJump && !stand.isIntro && !cues[0]?.targetPin && (cues[0]?.view === 'region' || cues[0]?.view === 'map')) {
      const firstPhoto = this.getStandPhotos(stand)[0];
      if (firstPhoto) {
        this.showPhoto(stand, firstPhoto.id, { camera: null });
      } else {
        this.executeCue(stand, cues[0], { isInitialJump: true });
      }
    } else if (!autoPlay && fromUserJump && !stand.isIntro && cues[0]?.view === 'map') {
      // Smooth animated route glide on the Base Map, then settle into the site's photo
      this._firedCues.add(0);
      this.executeCue(stand, cues[0], { beatDurSec: 12, isInitialJump: true });
      const settleCue = cues.find((c) => c.view === 'photo') || {
        view: 'photo',
        photoId: this.getStandPhotos(stand)[0]?.id,
      };
      if (settleCue.photoId) {
        this._later(() => {
          if (this.state.standIdx === safeIdx && !this.state.userBrowsingMap && !this.state.playing) {
            this.showPhoto(stand, settleCue.photoId, { camera: null });
          }
        }, 1200);
      }
    } else {
      this._firedCues.add(0);
      this.executeCue(stand, cues[0], { beatDurSec: 12, isInitialJump: !autoPlay });
    }

    this.updateCaptionsAndControls();

    if (autoPlay) {
      this.state.playing = true;
      this.state.paused = false;
      this.playCurrentBeat();
    } else {
      this.state.playing = false;
      this.state.paused = false;
    }
    this.updateCaptionsAndControls();
  }

  enterBeat(beatIdx, { autoPlay = false } = {}) {
    const stand = this.stands[this.state.standIdx];
    const beats = stand?.audio?.beats || [];
    if (!beats.length) return;
    const safeBeat = Math.max(0, Math.min(beats.length - 1, beatIdx));
    this._clearTimers();
    this.stopAudio();
    this.hideCarpetTalk();
    this.exitWipeMode();
    this.state.beatIdx = safeBeat;
    this.state.cueIdx = 0;
    this.state.beatProgressPct = 0;
    this.state.userBrowsingMap = false;
    this.state.lastNonMapView = stand.isIntro ? 'region' : 'photo';
    this._firedCues.clear();

    const beat = beats[safeBeat];
    const cues = this.getBeatCues(stand, beat);
    this._firedCues.add(0);
    this.executeCue(stand, cues[0], { beatDurSec: 12, isInitialJump: !autoPlay });

    if (autoPlay) {
      this.state.playing = true;
      this.state.paused = false;
      this.playCurrentBeat();
    }
    this.updateCaptionsAndControls();
  }

  toggleMapExplore() {
    this.exitWipeMode();
    const stand = this.stands[this.state.standIdx];
    if (this.state.activeView === 'map') {
      this.state.userBrowsingMap = false;
      if (stand?.isIntro) {
        this.showRegionLayer({ zoomTo: 1.0, durSec: 0.6 });
      } else if (this.state.lastNonMapView === 'elevation') {
        this.setActiveLayer('elevation');
      } else if (this.state.lastNonMapView === 'svg' && this.state.activeSvgSceneId) {
        this.setActiveLayer('svg');
      } else if (this.state.lastNonMapView === 'split') {
        this.setActiveLayer('split');
      } else {
        this.showPhoto(stand, this.state.activePhotoId, { camera: null });
      }
      this.updateCaptionsAndControls();
      return;
    }
    this.state.userBrowsingMap = true;
    const siteCount = this.stands.filter((s) => !s.isIntro).length || this.stands.length;
    this.showMapLayer({
      focus: { x: 50, y: 52, zoom: 1 },
      routeFromPrev: false,
      mapStyle: 'wartime',
      hidePins: false,
      travelLabel: this._isKs1
        ? `${this.data.placeName} — Tap any stop (1–${siteCount})`
        : `${this.data.placeName} — Click any site (1–${siteCount}) to jump`,
    });
    if (this._els.mapPulse && stand && !stand.isIntro) {
      const [ax, ay] = this.getStandCoords(stand);
      this._els.mapPulse.classList.remove('is-hidden');
      this._els.mapPulse.style.left = `${ax}%`;
      this._els.mapPulse.style.top = `${ay}%`;
    }
  }

  _getAudioEl() {
    if (!this._audioEl && typeof Audio !== 'undefined') {
      this._audioEl = new Audio();
      this._audioEl.preload = 'auto';
    }
    return this._audioEl;
  }

  _stopSyncLoop() {
    if (this._rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._rafId);
    }
    this._rafId = null;
  }

  _startSyncLoop(audio, stand, beat, cues, runId) {
    this._stopSyncLoop();
    if (typeof requestAnimationFrame !== 'function') return;
    const loop = () => {
      if (this._audioRunId !== runId || this._audio !== audio || !this.state.playing) {
        this._rafId = null;
        return;
      }
      this._tickAudioSync(audio, stand, beat, cues, runId);
      this._rafId = requestAnimationFrame(loop);
    };
    this._rafId = requestAnimationFrame(loop);
  }

  _tickAudioSync(audio, stand, beat, cues, runId) {
    if (this._audioRunId !== runId || this._audio !== audio || !this.state.playing) return;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    if (dur <= 0) return;
    const curTime = audio.currentTime || 0;
    const pct = (curTime / dur) * 100;
    this.state.beatProgressPct = pct;

    // Fire declarative mid-beat visual cues at 60fps precision (supports exact atSec or legacy atPct)
    if (!this.state.userBrowsingMap) {
      for (let i = 1; i < cues.length; i++) {
        if (!this._firedCues.has(i) && curTime >= this._cueTimeSec(cues[i], dur)) {
          this._firedCues.add(i);
          this.state.cueIdx = i;
          const nextSec = i + 1 < cues.length ? this._cueTimeSec(cues[i + 1], dur) : dur;
          const spanSec = Math.max(1.5, nextSec - this._cueTimeSec(cues[i], dur));
          this.executeCue(stand, cues[i], { beatDurSec: spanSec, beat });
        }
      }
    }

    // Update active scrubber bar width + short-chunk captions without thrashing full DOM
    const beats = stand?.audio?.beats || [];
    const nBeats = Math.max(1, beats.length);
    const standPct = ((this.state.beatIdx + pct / 100) / nBeats) * 100;
    const fill = this.root.querySelector(`[data-scrub-fill="${this.state.standIdx}"]`);
    if (fill) fill.style.width = `${Math.min(100, standPct).toFixed(2)}%`;
    this._syncCaptionText(beat, curTime);
  }

  stopAudio() {
    this._stopSyncLoop();
    this._audioRunId += 1;
    if (this._audioEl) {
      this._audioEl.ontimeupdate = null;
      this._audioEl.onended = null;
      this._audioEl.onerror = null;
      try {
        this._audioEl.pause();
      } catch (_) {}
    }
    this._audio = null;
  }

  togglePlay() {
    this.hideComplete();
    this.hideCarpetTalk();
    this.exitWipeMode();
    if (this.state.playing) {
      this._stopSyncLoop();
      this.state.playing = false;
      this.state.paused = Boolean(this._audio);
      if (this._audio) {
        try {
          this._audio.pause();
        } catch (_) {}
      }
      this.updateCaptionsAndControls();
      return;
    }

    if (this.state.paused && this._audio) {
      this.state.playing = true;
      this.state.paused = false;
      this.state.userBrowsingMap = false;
      const stand = this.stands[this.state.standIdx];
      const beat = stand?.audio?.beats?.[this.state.beatIdx];
      const cues = this.getBeatCues(stand, beat);
      const p = this._audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => this.fallbackAdvance());
      this._startSyncLoop(this._audio, stand, beat, cues, this._audioRunId);
      this.updateCaptionsAndControls();
      return;
    }

    // Fresh start from current beat
    this.state.playing = true;
    this.state.paused = false;
    this.state.userBrowsingMap = false;
    this._firedCues.clear();
    const stand = this.stands[this.state.standIdx];
    const beat = stand?.audio?.beats?.[this.state.beatIdx];
    const cues = this.getBeatCues(stand, beat);
    this._firedCues.add(0);
    this.state.cueIdx = 0;
    this.executeCue(stand, cues[0], { beatDurSec: 12, beat });
    this.playCurrentBeat();
    this.updateCaptionsAndControls();
  }

  playCurrentBeat() {
    this.stopAudio();
    const stand = this.stands[this.state.standIdx];
    const beat = stand?.audio?.beats?.[this.state.beatIdx];
    if (!beat?.audioSrc) {
      this.fallbackAdvance();
      return;
    }

    const cues = this.getBeatCues(stand, beat);
    tryConfigureIosPlaybackSession();
    const audio = this._getAudioEl();
    if (!audio) {
      this.fallbackAdvance();
      return;
    }
    const runId = ++this._audioRunId;
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
    audio.preload = 'auto';
    this._audio = audio;

    // Background-tab safety net alongside 60fps rAF loop
    audio.ontimeupdate = () => {
      this._tickAudioSync(audio, stand, beat, cues, runId);
    };

    audio.onended = () => {
      if (this._audioRunId !== runId || this._audio !== audio) return;
      this._stopSyncLoop();
      this._audio = null;
      if (!this.state.playing) return;
      this.advanceAuto();
    };

    audio.onerror = () => {
      if (this._audioRunId !== runId || this._audio !== audio) return;
      this._stopSyncLoop();
      this._audio = null;
      if (this.state.playing) this.fallbackAdvance();
    };

    audio.src = resolveCdnAudioUrl(beat.audioSrc);
    const p = audio.play();
    this._startSyncLoop(audio, stand, beat, cues, runId);
    if (p && typeof p.catch === 'function') {
      p.catch((err) => {
        if (this._audioRunId !== runId || this._audio !== audio) return;
        if (err && err.name === 'AbortError') return;
        this._stopSyncLoop();
        this.state.playing = false;
        this.state.paused = true;
        this.updateCaptionsAndControls();
      });
    }
  }

  fallbackAdvance() {
    this._later(() => {
      if (this.state.playing) this.advanceAuto();
    }, 5200);
  }

  advanceAuto() {
    const stand = this.stands[this.state.standIdx];
    const beats = stand?.audio?.beats || [];
    if (this.state.beatIdx < beats.length - 1) {
      this.enterBeat(this.state.beatIdx + 1, { autoPlay: true });
      return;
    }
    if (this._isKs1 && !stand?.isIntro && stand?.carpetPrompt) {
      this.state.playing = false;
      this.state.paused = false;
      this.state.beatProgressPct = 100;
      this.updateCaptionsAndControls();
      this.showCarpetTalk(stand);
      return;
    }
    if (!this._isKs1 && this.state.pauseAtStops && !stand?.isIntro && stand?.discussionPrompt) {
      this.state.playing = false;
      this.state.paused = false;
      this.state.beatProgressPct = 100;
      this.updateCaptionsAndControls();
      this.showCarpetTalk(stand);
      return;
    }
    if (this.state.standIdx < this.stands.length - 1) {
      this.enterStand(this.state.standIdx + 1, { beatIdx: 0, fromUserJump: false, autoPlay: true });
      return;
    }
    // End of journey: calm solemn hold before showing completion card
    this.state.playing = false;
    this.state.paused = false;
    this.state.beatProgressPct = 100;
    this.updateCaptionsAndControls();
    const holdMs = stand?.tone === 'solemn' ? 3000 : 800;
    this._later(() => {
      this.state.completeVisible = true;
      this._els.completeOverlay?.classList.add('is-visible');
    }, holdMs);
  }

  hideComplete() {
    this.state.completeVisible = false;
    this._els.completeOverlay?.classList.remove('is-visible');
  }

  stepBeat(delta) {
    this.hideComplete();
    this.hideCarpetTalk();
    this.exitWipeMode();
    const wasPlaying = this.state.playing;
    const stand = this.stands[this.state.standIdx];
    const beats = stand?.audio?.beats || [];
    const curBeat = beats[this.state.beatIdx];
    const curCues = this.getBeatCues(stand, curBeat);

    // When paused (whiteboard stepping), step through mid-beat visual cues first
    if (!wasPlaying && curCues.length > 1) {
      const nextCueIdx = (this.state.cueIdx || 0) + delta;
      if (nextCueIdx >= 0 && nextCueIdx < curCues.length) {
        this.state.cueIdx = nextCueIdx;
        this.executeCue(stand, curCues[nextCueIdx], { beatDurSec: 8, isInitialJump: false });
        this.updateCaptionsAndControls();
        return;
      }
    }

    const target = this.state.beatIdx + delta;
    if (target >= 0 && target < beats.length) {
      this.enterBeat(target, { autoPlay: wasPlaying });
    } else if (target >= beats.length && this.state.standIdx < this.stands.length - 1) {
      this.enterStand(this.state.standIdx + 1, { beatIdx: 0, fromUserJump: true, autoPlay: wasPlaying });
    } else if (target < 0 && this.state.standIdx > 0) {
      const prevIdx = this.state.standIdx - 1;
      const prevLen = (this.stands[prevIdx]?.audio?.beats || []).length;
      this.enterStand(prevIdx, { beatIdx: Math.max(0, prevLen - 1), fromUserJump: true, autoPlay: wasPlaying });
    }
  }
}
