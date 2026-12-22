/**
 * HistoryStep: Step Into — Museum-Grade Flagship Showcase & Full-Viewport Player
 *
 * Landing page architecture:
 *  - Atmospheric obsidian-and-brass masthead with Key Stage filter switcher (global view)
 *  - Interactive "Time Lens & Living Map" Spotlight Stage:
 *      • Accessible native range scrubber across pixel-locked Then & Now plates
 *      • 1-click switch to the real offline cartographic map with clickable numbered pins
 *      • Clean curatorial briefing, numbered stop itinerary, shareable clean URL, & Teacher Note
 *  - Badge-free Exhibition Collection Deck aligned via CSS subgrid (when >1 journey in scope)
 *  - Hard KS1 / KS2 safeguarding fences preserved (100% isolated single-journey portals)
 */

import './step_into_gallery.css';
import { getStepIntoCatalog, getStepIntoById } from './data/step_into_catalog.js';
import { getAssetUrl } from './engine/assets.js';
import { SITE_ORIGIN } from './data/seo_routes.js';
import { isKs1PortalSession, hasOnlyKs1PinnedUnits } from './utils/ks1_mode.js';
import { isKs2PortalSession, hasOnlyKs2PinnedUnits } from './utils/ks2_mode.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';

let activePlayerInstance = null;
let activeOverlayEl = null;
let lastTriggerEl = null;
const placeDataCache = new Map();

const STAGE_FILTER_DEFS = [
  { id: 'all', label: 'All' },
  { id: 'ks1', label: 'KS1' },
  { id: 'ks2', label: 'KS2' },
  { id: 'ks3_gcse', label: 'KS3 & GCSE' },
];

function escHtml(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isKs1ScopedSession(options = {}) {
  if (typeof options.ks1Only === 'boolean') return options.ks1Only;
  return Boolean(!isStaffModeActive() && (isKs1PortalSession() || hasOnlyKs1PinnedUnits()));
}

function isKs2ScopedSession(options = {}) {
  if (typeof options.ks2Only === 'boolean') return options.ks2Only;
  if (isKs1ScopedSession(options)) return false;
  return Boolean(!isStaffModeActive() && (isKs2PortalSession() || hasOnlyKs2PinnedUnits()));
}

function buildPlaceShareUrl(place) {
  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const origin = isLocal ? window.location.origin : SITE_ORIGIN;
  const route = place?.route || `/step-into/${encodeURIComponent(place?.id || 'wartime_london')}/`;
  return new URL(route, origin).toString();
}

async function copyTextToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {}
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return Boolean(ok);
  } catch (_) {
    return false;
  }
}

function resolvePreviewPinPositions(pins = []) {
  if (!Array.isArray(pins) || !pins.length) return [];
  // Scale to the 2.25:1 map canvas coordinate space (225 x 100) so repulsion is isotropic
  const ASPECT = 2.25;
  const MIN_DIST = 17.5; // ~28px center-to-center at 360px map width -> zero overlap for 22px pins
  const pts = pins.map((pin) => ({
    ...pin,
    px: Number(pin.x) * ASPECT,
    py: Number(pin.y),
  }));

  for (let iter = 0; iter < 18; iter += 1) {
    let moved = false;
    for (let i = 0; i < pts.length; i += 1) {
      for (let j = i + 1; j < pts.length; j += 1) {
        let dx = pts[j].px - pts[i].px;
        let dy = pts[j].py - pts[i].py;
        let dist = Math.hypot(dx, dy);
        if (dist < MIN_DIST) {
          if (dist < 0.01) {
            dx = 1;
            dy = 0.4;
            dist = Math.hypot(dx, dy);
          }
          const push = (MIN_DIST - dist) * 0.52;
          const ux = dx / dist;
          const uy = dy / dist;
          pts[i].px -= ux * push;
          pts[i].py -= uy * push;
          pts[j].px += ux * push;
          pts[j].py += uy * push;
          moved = true;
        }
      }
    }
    for (const p of pts) {
      p.px = Math.max(6 * ASPECT, Math.min(94 * ASPECT, p.px));
      p.py = Math.max(9, Math.min(91, p.py));
    }
    if (!moved) break;
  }

  return pts.map((p) => ({
    ...p,
    x: Number((p.px / ASPECT).toFixed(2)),
    y: Number(p.py.toFixed(2)),
  }));
}

function buildRoutePolylinePoints(pins = []) {
  if (!Array.isArray(pins) || pins.length < 2) return '';
  return pins
    .map((p) => `${(Number(p.x) * 2.25).toFixed(2)},${Number(p.y).toFixed(2)}`)
    .join(' ');
}

function splitStopLabel(raw = '', fallbackNum = 1) {
  const str = String(raw || '').trim();
  const m = str.match(/^(\d+)\s*[·:\-.]\s*(.+)$/);
  if (m) return { num: m[1], name: m[2].trim() };
  return { num: String(fallbackNum), name: str || `Stop ${fallbackNum}` };
}

let activeStepIntoReturnUrl = null;
let activeStepIntoPopHandler = null;

export function closeStepIntoPlayer(options = {}) {
  if (activeStepIntoPopHandler && typeof window !== 'undefined') {
    window.removeEventListener('popstate', activeStepIntoPopHandler);
    activeStepIntoPopHandler = null;
  }
  if (activePlayerInstance) {
    try {
      activePlayerInstance.destroy();
    } catch (_) {}
    activePlayerInstance = null;
  }
  if (activeOverlayEl) {
    activeOverlayEl.remove();
    activeOverlayEl = null;
  }
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.remove('hh-si-overlay-open');
    document.body.style.overflow = '';
  }
  if (
    !options?.fromPopState &&
    activeStepIntoReturnUrl &&
    typeof window !== 'undefined' &&
    window.history &&
    typeof window.history.replaceState === 'function'
  ) {
    const returnUrl = activeStepIntoReturnUrl;
    activeStepIntoReturnUrl = null;
    try {
      if (window.location.href !== returnUrl) {
        window.history.replaceState(window.history.state || {}, '', returnUrl);
      }
    } catch (_) {}
  } else if (options?.fromPopState) {
    activeStepIntoReturnUrl = null;
  }
  if (lastTriggerEl && typeof lastTriggerEl.focus === 'function' && document.contains(lastTriggerEl)) {
    try {
      lastTriggerEl.focus({ preventScroll: true });
    } catch (_) {}
  }
  lastTriggerEl = null;
}

export async function openStepIntoPlayer(placeId = 'ypres', options = {}) {
  const ks1Only = isKs1ScopedSession(options);
  const ks2Only = ks1Only ? false : isKs2ScopedSession(options);
  const place = getStepIntoById(placeId, { ks1Only, ks2Only });
  if (!place) {
    if ((ks1Only || ks2Only) && typeof window !== 'undefined' && typeof window.switchView === 'function') {
      window.switchView('step-into', null, true, { ks1Only, ks2Only });
    }
    return null;
  }

  const standIdx = Math.max(0, Number(options.standIdx) || 0);
  const beatIdx = Math.max(0, Number(options.beatIdx) || 0);
  const backLabel = options.backLabel || 'Back';
  const triggerEl =
    options.triggerEl ||
    (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null);

  closeStepIntoPlayer();
  lastTriggerEl = triggerEl;

  if (typeof window !== 'undefined' && window.history && typeof window.history.replaceState === 'function') {
    try {
      const currentUrl = new URL(window.location.href);
      const isLocked =
        currentUrl.searchParams.get('locked') === 'true' ||
        currentUrl.searchParams.get('mode') === 'pupil' ||
        currentUrl.searchParams.get('safeguard') === 'true';
      const targetPath = place.route || `/step-into/${encodeURIComponent(place.id)}/`;
      if (!isLocked && currentUrl.pathname !== targetPath) {
        activeStepIntoReturnUrl = window.location.href;
        window.history.pushState(
          { ...(window.history.state || {}), stepIntoPlace: place.id },
          '',
          targetPath,
        );
        activeStepIntoPopHandler = () => {
          closeStepIntoPlayer({ fromPopState: true });
        };
        window.addEventListener('popstate', activeStepIntoPopHandler, { once: true });
      }
    } catch (_) {}
  }

  const overlay = document.createElement('div');
  overlay.className = 'hh-si-player-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', place.title);
  overlay.innerHTML = `
    <div class="hh-si-player-mount si-root">
      <div class="hh-si-player-loading">Loading ${escHtml(place.title)}...</div>
    </div>
  `;
  document.body.appendChild(overlay);
  document.body.classList.add('hh-si-overlay-open');
  document.body.style.overflow = 'hidden';
  activeOverlayEl = overlay;

  const mountEl = overlay.querySelector('.hh-si-player-mount');

  try {
    const [, { StepIntoEngine }, data] = await Promise.all([
      import('./engine/step_into_engine.css'),
      import('./engine/step_into_engine.js'),
      placeDataCache.has(place.id)
        ? Promise.resolve(placeDataCache.get(place.id))
        : fetch(place.dataUrl).then((r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
          }),
    ]);

    placeDataCache.set(place.id, data);
    if (activeOverlayEl !== overlay) return null;

    activePlayerInstance = new StepIntoEngine(mountEl, data, {
      initialStandIdx: standIdx,
      initialBeatIdx: beatIdx,
      backLabel,
      onExit: () => closeStepIntoPlayer(),
    });
    return activePlayerInstance;
  } catch (err) {
    if (activeOverlayEl === overlay && mountEl) {
      mountEl.innerHTML = `
        <div class="hh-si-player-loading" style="text-align:center;">
          <p style="margin:0 0 12px;color:#fca5a5;">Unable to load ${escHtml(place.title)} (${escHtml(err.message)}).</p>
          <button type="button" class="hh-si-launch-btn" data-hh-si-close="1">&larr; ${escHtml(backLabel)}</button>
        </div>
      `;
      mountEl.querySelector('[data-hh-si-close]')?.addEventListener('click', () => closeStepIntoPlayer());
    }
    return null;
  }
}

function buildSpotlightHtml(place, { isSingleFenced = false, ks1Only = false, stageMode = 'compare', splitPct = 52 } = {}) {
  const compare = place.comparePair || null;
  const mapPrev = place.mapPreview || null;
  const shortcuts = Array.isArray(place.standShortcuts) ? place.standShortcuts : [];
  const hasCompare = Boolean(compare?.thenSrc && compare?.nowSrc);
  const hasMap = Boolean(mapPrev?.src);
  const resolvedMode = stageMode === 'map' && hasMap ? 'map' : 'compare';
  const sliderId = `hh-si-split-range-${place.id}`;
  const clampedPct = Math.max(4, Math.min(96, Number(splitPct) || 52));
  const stopWord = ks1Only ? 'Stops' : 'Real Stops';
  const launchText = ks1Only ? `Start ${place.placeName} Story` : `Launch ${place.placeName}`;
  const resolvedPins = hasMap ? resolvePreviewPinPositions(mapPrev.pins) : [];
  const routePolyline = hasMap ? buildRoutePolylinePoints(resolvedPins) : '';

  const examLinks = Array.isArray(place.examTags) ? place.examTags : [];
  const primaryUnit = place.primaryUnitLink || null;

  const mapPinsHtml = hasMap
    ? resolvedPins
        .map(
          (pin) => `
            <button
              type="button"
              class="hh-si-map-pin ${mapPrev.theme === 'parchment' ? 'is-parchment' : ''}"
              style="left:${Number(pin.x)}%;top:${Number(pin.y)}%;"
              data-si-launch="${escHtml(place.id)}"
              data-stand-idx="${Number(pin.idx)}"
              data-si-stop-pin="${Number(pin.idx)}"
              data-pin-label="${escHtml(pin.label)}"
              aria-label="Jump to Stop ${Number(pin.num)}: ${escHtml(pin.label)}"
            >
              <span>${Number(pin.num)}</span>
            </button>
          `,
        )
        .join('')
    : '';

  const stopsHtml = shortcuts
    .map((s, i) => {
      const { num, name } = splitStopLabel(s.label, i + 1);
      return `
        <button
          type="button"
          class="hh-si-stop-btn"
          data-si-launch="${escHtml(place.id)}"
          data-stand-idx="${Number(s.idx)}"
          data-si-stop-chip="${Number(s.idx)}"
        >
          <span class="hh-si-stop-num" aria-hidden="true">${escHtml(num)}</span>
          <span class="hh-si-stop-name">${escHtml(name)}</span>
          <i class="fa-solid fa-arrow-right hh-si-stop-arrow" aria-hidden="true"></i>
        </button>
      `;
    })
    .join('');

  const defaultCaption =
    resolvedMode === 'map' && mapPrev?.caption
      ? mapPrev.caption
      : hasCompare
        ? `${compare.title} · Drag the lens to compare`
        : place.subtitle;

  return `
    <article
      class="hh-si-spotlight ${ks1Only ? 'is-ks1-warm' : ''}"
      ${isSingleFenced ? `data-si-card="${escHtml(place.id)}"` : ''}
      data-si-spotlight="${escHtml(place.id)}"
      aria-label="Featured location: ${escHtml(place.title)}"
    >
      <div class="hh-si-spotlight-media-col">
        <div
          class="hh-si-stage-viewport ${resolvedMode === 'map' ? 'is-map-mode' : 'is-compare-mode'}"
          data-si-viewport
          style="--si-split:${clampedPct}%;"
        >
          ${
            hasCompare
              ? `
                <div class="hh-si-compare-layer" data-si-compare-layer ${resolvedMode === 'map' ? 'inert' : ''}>
                  <img
                    class="hh-si-compare-img is-now"
                    src="${escHtml(getAssetUrl(compare.nowSrc))}"
                    alt="${escHtml(compare.nowAlt || place.heroAlt)}"
                    decoding="async"
                  />
                  <div class="hh-si-compare-then-wrap" data-si-then-wrap>
                    <img
                      class="hh-si-compare-img is-then"
                      src="${escHtml(getAssetUrl(compare.thenSrc))}"
                      alt="${escHtml(compare.thenAlt || place.heroAlt)}"
                      decoding="async"
                    />
                  </div>
                  <div class="hh-si-split-line" data-si-split-line aria-hidden="true">
                    <span class="hh-si-split-knob">
                      <i class="fa-solid fa-arrows-left-right" aria-hidden="true"></i>
                    </span>
                  </div>
                  <span class="hh-si-lens-pill is-then" aria-hidden="true">${escHtml(compare.thenLabel)}</span>
                  <span class="hh-si-lens-pill is-now" aria-hidden="true">${escHtml(compare.nowLabel)}</span>
                  <span class="hh-si-drag-hint" data-si-drag-hint aria-hidden="true">
                    <i class="fa-solid fa-arrows-left-right" aria-hidden="true"></i>
                    Drag across time
                  </span>
                  <label for="${escHtml(sliderId)}" class="hh-si-sr-only">
                    Compare ${escHtml(compare.thenLabel)} and ${escHtml(compare.nowLabel)} for ${escHtml(place.placeName)}
                  </label>
                  <input
                    id="${escHtml(sliderId)}"
                    type="range"
                    class="hh-si-split-range"
                    min="4"
                    max="96"
                    step="1"
                    value="${clampedPct}"
                    data-si-split-input
                    data-then-label="${escHtml(compare.thenLabel)}"
                    data-now-label="${escHtml(compare.nowLabel)}"
                    aria-valuetext="${clampedPct}% ${escHtml(compare.thenLabel)}, ${100 - clampedPct}% ${escHtml(compare.nowLabel)}"
                  />
                </div>
              `
              : `
                <img
                  class="hh-si-compare-img is-now"
                  src="${escHtml(getAssetUrl(place.heroImage))}"
                  alt="${escHtml(place.heroAlt)}"
                  decoding="async"
                />
              `
          }

          ${
            hasMap
              ? `
                <div class="hh-si-map-layer" data-si-map-layer ${resolvedMode !== 'map' ? 'inert' : ''}>
                  <div class="hh-si-map-kicker" aria-hidden="true">
                    <i class="fa-solid fa-compass" aria-hidden="true"></i>
                    <span>Interactive Route Map &middot; <span class="hh-si-verb-pointer">Click</span><span class="hh-si-verb-touch">Tap</span> any numbered stop to launch</span>
                  </div>
                  <div class="hh-si-map-canvas">
                    <img
                      class="hh-si-map-img"
                      src="${escHtml(getAssetUrl(mapPrev.src))}"
                      alt="${escHtml(mapPrev.alt)}"
                      loading="lazy"
                      decoding="async"
                    />
                    ${
                      routePolyline
                        ? `
                          <svg class="hh-si-map-route-svg" viewBox="0 0 225 100" preserveAspectRatio="none" aria-hidden="true">
                            <polyline
                              class="hh-si-map-route-line ${mapPrev.theme === 'parchment' ? 'is-parchment' : ''}"
                              points="${routePolyline}"
                            />
                          </svg>
                        `
                        : ''
                    }
                    ${mapPinsHtml}
                  </div>
                </div>
              `
              : ''
          }

          ${
            hasCompare && hasMap
              ? `
                <div class="hh-si-stage-mode-bar" role="group" aria-label="Preview mode">
                  <button
                    type="button"
                    class="hh-si-mode-btn ${resolvedMode === 'compare' ? 'is-active' : ''}"
                    data-si-stage-mode="compare"
                    aria-pressed="${resolvedMode === 'compare' ? 'true' : 'false'}"
                  >
                    <i class="fa-solid fa-layer-group" aria-hidden="true"></i>
                    <span>Then &amp; Now</span>
                  </button>
                  <button
                    type="button"
                    class="hh-si-mode-btn ${resolvedMode === 'map' ? 'is-active' : ''}"
                    data-si-stage-mode="map"
                    aria-pressed="${resolvedMode === 'map' ? 'true' : 'false'}"
                  >
                    <i class="fa-solid fa-map" aria-hidden="true"></i>
                    <span>Living Map</span>
                  </button>
                </div>
              `
              : ''
          }
        </div>

        <div class="hh-si-plate-caption">
          <span class="hh-si-plate-caption-text" data-si-plate-caption data-default-compare="${escHtml(
            hasCompare ? `${compare.title} · Drag the lens to compare` : place.subtitle,
          )}" data-default-map="${escHtml(mapPrev?.caption || place.subtitle)}">
            ${escHtml(defaultCaption)}
          </span>
          ${
            place.locationTag
              ? `<span class="hh-si-plate-loc"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escHtml(place.locationTag)}</span>`
              : ''
          }
        </div>
      </div>

      <div class="hh-si-spotlight-body">
        <div class="hh-si-spotlight-top">
          <div class="hh-si-eyebrow-row">
            <span class="hh-si-stage-chip is-${escHtml(place.stageGroup || 'ks2')}">${escHtml(place.stageBadge || 'Field Trip')}</span>
            <span class="hh-si-era-text">${escHtml(place.eraPill)}</span>
          </div>

          <hgroup class="hh-si-title-group">
            <h2 class="hh-si-card-heading">${escHtml(place.title)}</h2>
            <p class="hh-si-card-sub">${escHtml(place.subtitle)}</p>
          </hgroup>

          <p class="hh-si-card-copy">${escHtml(place.summary)}</p>

          <dl class="hh-si-fact-strip" aria-label="Field trip specifications">
            <div class="hh-si-fact-item">
              <dt>Stops</dt>
              <dd><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${Number(place.standCount || shortcuts.length)} ${escHtml(stopWord)}</dd>
            </div>
            <div class="hh-si-fact-item">
              <dt>Audio</dt>
              <dd><i class="fa-solid fa-headphones" aria-hidden="true"></i> ${Number(place.audioClipCount || 0)} Clips</dd>
            </div>
            ${
              place.voiceLabel
                ? `
                  <div class="hh-si-fact-item">
                    <dt>Voices</dt>
                    <dd>${escHtml(place.voiceLabel)}</dd>
                  </div>
                `
                : ''
            }
          </dl>

          ${
            examLinks.length
              ? `
                <div class="hh-si-curriculum-line">
                  <span class="hh-si-curriculum-label"><i class="fa-solid fa-book-open" aria-hidden="true"></i> Studied in</span>
                  <span class="hh-si-curriculum-tags">${examLinks.map((t) => escHtml(t)).join(' · ')}</span>
                  ${
                    primaryUnit?.unitId
                      ? `<button type="button" class="hh-si-unit-jump" data-si-open-unit="${escHtml(primaryUnit.unitId)}">Open Unit &rsaquo;</button>`
                      : ''
                  }
                </div>
              `
              : ''
          }

          ${
            place.teacherTip
              ? `
                <div class="hh-si-teacher-note">
                  <i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>
                  <p><strong>Teacher Note:</strong> ${escHtml(place.teacherTip)}</p>
                </div>
              `
              : ''
          }
        </div>

        <div class="hh-si-spotlight-bottom">
          <div class="hh-si-actions">
            <button type="button" class="hh-si-launch-btn" data-si-launch="${escHtml(place.id)}" data-stand-idx="0">
              <i class="fa-solid fa-play" aria-hidden="true"></i>
              <span>${escHtml(launchText)}</span>
            </button>
            <button type="button" class="hh-si-share-btn" data-si-share="${escHtml(place.id)}">
              <i class="fa-solid fa-link" aria-hidden="true"></i>
              <span>Copy Link</span>
            </button>
          </div>

          <div class="hh-si-itinerary">
            <div class="hh-si-itinerary-label">Jump straight to any stop</div>
            <div class="hh-si-stop-grid" role="group" aria-label="Jump straight to a stop in ${escHtml(place.placeName)}">
              ${stopsHtml}
            </div>
          </div>
        </div>
      </div>
    </article>
  `;
}

function buildDeckCardsHtml(visiblePlaces, activePlaceId) {
  return visiblePlaces
    .map((place) => {
      const isActive = place.id === activePlaceId;
      return `
        <article class="hh-si-deck-card ${isActive ? 'is-active' : ''}" data-si-card="${escHtml(place.id)}">
          <div class="hh-si-deck-media">
            <img
              src="${escHtml(getAssetUrl(place.heroImage))}"
              alt="${escHtml(place.heroAlt)}"
              loading="lazy"
              decoding="async"
            />
          </div>

          <header class="hh-si-deck-head">
            <div class="hh-si-deck-meta">
              <span class="hh-si-stage-chip is-${escHtml(place.stageGroup || 'ks2')}">${escHtml(place.stageBadge || 'Field Trip')}</span>
              <span class="hh-si-deck-era">${escHtml(place.eraPill)}</span>
            </div>
            <h3 class="hh-si-deck-title">${escHtml(place.placeName)}</h3>
            <p class="hh-si-deck-sub">${escHtml(place.subtitle)}</p>
          </header>

          <div class="hh-si-deck-content">
            <p class="hh-si-deck-hook">${escHtml(place.shortHook || place.summary)}</p>
            <p class="hh-si-deck-specs">
              ${Number(place.standCount || 0)} Stops · ${Number(place.audioClipCount || 0)} Audio Clips${place.examTags?.[0] ? ` · ${escHtml(place.examTags[0])}` : ''}
            </p>
          </div>

          <footer class="hh-si-deck-footer">
            <button type="button" class="hh-si-deck-launch-btn" data-si-launch="${escHtml(place.id)}" data-stand-idx="0">
              <i class="fa-solid fa-play" aria-hidden="true"></i>
              <span>Launch</span>
            </button>
            <button
              type="button"
              class="hh-si-deck-preview-btn ${isActive ? 'is-active' : ''}"
              data-si-select="${escHtml(place.id)}"
              aria-pressed="${isActive ? 'true' : 'false'}"
            >
              <i class="fa-solid ${isActive ? 'fa-check' : 'fa-eye'}" aria-hidden="true"></i>
              <span>${isActive ? 'Previewing' : 'Preview'}</span>
            </button>
          </footer>
        </article>
      `;
    })
    .join('');
}

export async function renderStepIntoView(options = {}) {
  const container = document.getElementById('main-content');
  if (!container) return;

  const ks1Only = isKs1ScopedSession(options);
  const ks2Only = ks1Only ? false : isKs2ScopedSession(options);
  const catalog = getStepIntoCatalog({ ks1Only, ks2Only });
  const isSingleFenced = catalog.length <= 1;

  if (typeof window.updateBreadcrumbs === 'function') {
    window.updateBreadcrumbs([
      { label: 'Dashboard', view: 'dashboard' },
      { label: 'Step Into' },
    ]);
  }
  if (typeof window.updateHeaderBackBtn === 'function') {
    window.updateHeaderBackBtn('step-into');
  }
  if (typeof document !== 'undefined') {
    document.title = 'Step Into — Interactive Historical Locations | HistoryStep';
  }

  const totalStops = catalog.reduce((sum, item) => sum + (Number(item.standCount) || 0), 0);
  const totalClips = catalog.reduce((sum, item) => sum + (Number(item.audioClipCount) || 0), 0);

  const requestedPreviewId = String(options.preview || options.place || '').trim().toLowerCase();
  const defaultPlace =
    catalog.find((p) => p.id === requestedPreviewId) ||
    catalog.find((p) => p.id === 'wartime_london') ||
    catalog[0];

  const uiState = {
    stageFilter: 'all',
    activeId: defaultPlace?.id || '',
    stageMode: 'compare',
    splitPct: 52,
  };

  const subtitle = ks1Only
    ? 'A friendly interactive London journey for Year 1 and Year 2 — slide between 1666 and Today with Sam our storyteller.'
    : ks2Only
      ? 'Interactive virtual field trips for Year 3 to Year 6 — glide across a living wartime map into matched historic and modern photographs.'
      : 'Guided virtual field trips built for pupils who cannot visit in person — gliding across living maps into pixel-locked historic and modern photographs.';

  const kickerText = ks1Only
    ? 'Years 1–2 · Interactive Story Trip'
    : ks2Only
      ? 'Years 3–6 · Virtual Field Trip'
      : 'Interactive Location Studies';

  const headingText = ks1Only ? 'Step Into 1666 London' : 'Step Into History';

  const filterBarHtml = !isSingleFenced
    ? `
      <div class="hh-si-filter-switch" role="group" aria-label="Filter locations by Key Stage">
        ${STAGE_FILTER_DEFS.map((f) => {
          const count =
            f.id === 'all'
              ? catalog.length
              : catalog.filter((p) => p.stageGroup === f.id).length;
          if (f.id !== 'all' && count === 0) return '';
          return `
            <button
              type="button"
              class="hh-si-filter-btn ${f.id === uiState.stageFilter ? 'is-active' : ''}"
              data-si-filter="${escHtml(f.id)}"
              aria-pressed="${f.id === uiState.stageFilter ? 'true' : 'false'}"
            >
              <span>${escHtml(f.label)}</span>
              <span class="hh-si-filter-count">${count}</span>
            </button>
          `;
        }).join('')}
      </div>
    `
    : '';

  const pillarsHtml = !ks1Only
    ? `
      <section class="hh-si-pillars" aria-label="Inside every Step Into field trip">
        <div class="hh-si-pillar">
          <span class="hh-si-pillar-icon" aria-hidden="true"><i class="fa-solid fa-map"></i></span>
          <div>
            <h3>Living Offline Maps</h3>
            <p>Custom relief, blackout, and historic street maps gliding smoothly from regional context down to street level.</p>
          </div>
        </div>
        <div class="hh-si-pillar">
          <span class="hh-si-pillar-icon" aria-hidden="true"><i class="fa-solid fa-layer-group"></i></span>
          <div>
            <h3>Pixel-Locked Then &amp; Now</h3>
            <p>Archival photographs and engravings matched to the exact modern vantage point so change is visible at a glance.</p>
          </div>
        </div>
        <div class="hh-si-pillar">
          <span class="hh-si-pillar-icon" aria-hidden="true"><i class="fa-solid fa-headphones"></i></span>
          <div>
            <h3>Narrated Field Trips</h3>
            <p>British documentary narration, synchronised captions, and classroom prompts built in — zero logins or external trackers.</p>
          </div>
        </div>
      </section>
    `
    : '';

  const footerStripHtml = !ks1Only
    ? `
      <footer class="hh-si-roadmap-strip">
        <span class="hh-si-shortcuts-line">
          <strong>Player Controls:</strong>
          <kbd>Space</kbd> Play / Pause ·
          <kbd>&larr;</kbd> <kbd>&rarr;</kbd> Steps ·
          <kbd>M</kbd> Map ·
          <kbd>C</kbd> Captions ·
          <kbd>Esc</kbd> Return
        </span>
        <span>Offline cartography &amp; 100% commercially cleared archival media</span>
      </footer>
    `
    : `
      <footer class="hh-si-roadmap-strip is-ks1">
        <span>Tap any stop or slide the picture between 1666 and Today — built for classroom boards and tablets.</span>
        <span>100% commercially cleared museum images &amp; studio audio</span>
      </footer>
    `;

  container.innerHTML = `
    <div id="content-area" class="hh-si-gallery-shell ${ks1Only ? 'is-ks1-shell' : ''}">
      <svg class="hh-si-topo-backdrop" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <g fill="none" stroke="currentColor" stroke-width="1">
          <path d="M-40 250 C 160 190, 290 295, 510 210 C 710 132, 910 245, 1240 160" />
          <path d="M-40 205 C 180 140, 320 245, 535 160 C 740 80, 940 195, 1240 112" />
          <path d="M-40 158 C 205 95, 355 198, 560 110 C 765 32, 965 142, 1240 62" />
          <path d="M-40 110 C 230 50, 390 145, 595 62 C 795 -12, 990 90, 1240 18" />
        </g>
      </svg>

      <div class="hh-si-gallery-inner">
        <header class="hh-si-header">
          <div class="hh-si-header-main">
            <span class="hh-si-kicker">
              <i class="fa-solid fa-compass" aria-hidden="true"></i>
              ${escHtml(kickerText)}
            </span>
            <h1 class="hh-si-title">${escHtml(headingText)}</h1>
            <p class="hh-si-sub">${escHtml(subtitle)}</p>
          </div>

          <div class="hh-si-header-aside">
            ${filterBarHtml}
            ${
              !isSingleFenced
                ? `
                  <div class="hh-si-masthead-metrics" aria-label="Collection summary">
                    <span><strong>${catalog.length}</strong> Locations</span>
                    <span aria-hidden="true">&middot;</span>
                    <span><strong>${totalStops}</strong> Real Stops</span>
                    <span aria-hidden="true">&middot;</span>
                    <span><strong>${totalClips}</strong> Narrated Clips</span>
                  </div>
                `
                : ''
            }
          </div>
        </header>

        <div data-si-spotlight-host></div>

        ${
          !isSingleFenced
            ? `
              <section class="hh-si-deck-section" aria-labelledby="hh-si-deck-heading">
                <div class="hh-si-deck-header">
                  <div>
                    <h2 id="hh-si-deck-heading" class="hh-si-section-heading">Explore Locations</h2>
                    <p class="hh-si-section-sub">Preview any location&rsquo;s Then &amp; Now lens above, or launch straight into full screen.</p>
                  </div>
                  <span class="hh-si-deck-count" data-si-deck-count></span>
                </div>
                <div class="hh-si-deck-grid" data-si-deck-grid></div>
              </section>
            `
            : ''
        }

        ${pillarsHtml}
        ${footerStripHtml}

        <div class="hh-si-sr-only" role="status" aria-live="polite" data-si-live-region></div>
      </div>
    </div>
  `;

  const spotlightHost = container.querySelector('[data-si-spotlight-host]');
  const deckGrid = container.querySelector('[data-si-deck-grid]');
  const deckCountEl = container.querySelector('[data-si-deck-count]');
  const liveRegion = container.querySelector('[data-si-live-region]');

  const announce = (msg) => {
    if (!liveRegion) return;
    liveRegion.textContent = '';
    setTimeout(() => {
      if (liveRegion) liveRegion.textContent = msg;
    }, 30);
  };

  const getFilteredPlaces = () => {
    if (isSingleFenced || uiState.stageFilter === 'all') return catalog;
    return catalog.filter((p) => p.stageGroup === uiState.stageFilter);
  };

  const bindSpotlightInteractions = (place) => {
    if (!spotlightHost || !place) return;

    const viewport = spotlightHost.querySelector('[data-si-viewport]');
    const rangeInput = spotlightHost.querySelector('[data-si-split-input]');
    const dragHint = spotlightHost.querySelector('[data-si-drag-hint]');
    const captionEl = spotlightHost.querySelector('[data-si-plate-caption]');

    if (viewport && rangeInput) {
      const syncSplit = (markInteracted = false) => {
        const val = Math.max(4, Math.min(96, Number(rangeInput.value) || 52));
        uiState.splitPct = val;
        viewport.style.setProperty('--si-split', `${val}%`);
        const thenLbl = rangeInput.getAttribute('data-then-label') || 'Then';
        const nowLbl = rangeInput.getAttribute('data-now-label') || 'Now';
        rangeInput.setAttribute('aria-valuetext', `${val}% ${thenLbl}, ${100 - val}% ${nowLbl}`);
        if (markInteracted && dragHint) {
          dragHint.classList.add('is-hidden');
        }
      };
      syncSplit(false);
      rangeInput.addEventListener('input', () => syncSplit(true));
      rangeInput.addEventListener('pointerdown', () => dragHint?.classList.add('is-hidden'));
    }

    // Mode switch: Then & Now <-> Living Map
    spotlightHost.querySelectorAll('[data-si-stage-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-si-stage-mode') === 'map' ? 'map' : 'compare';
        uiState.stageMode = mode;
        viewport?.classList.toggle('is-map-mode', mode === 'map');
        viewport?.classList.toggle('is-compare-mode', mode === 'compare');

        const compareLayer = spotlightHost.querySelector('[data-si-compare-layer]');
        const mapLayer = spotlightHost.querySelector('[data-si-map-layer]');
        if (compareLayer) compareLayer.inert = mode === 'map';
        if (mapLayer) mapLayer.inert = mode !== 'map';

        spotlightHost.querySelectorAll('[data-si-stage-mode]').forEach((b) => {
          const isMatch = b.getAttribute('data-si-stage-mode') === mode;
          b.classList.toggle('is-active', isMatch);
          b.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });

        if (captionEl) {
          captionEl.textContent =
            mode === 'map'
              ? captionEl.getAttribute('data-default-map') || ''
              : captionEl.getAttribute('data-default-compare') || '';
        }
      });
    });

    // Cross-highlight map pins <-> itinerary stop chips
    const setHoveredStop = (stopIdx) => {
      spotlightHost.querySelectorAll('[data-si-stop-pin]').forEach((el) => {
        el.classList.toggle('is-highlighted', stopIdx !== null && Number(el.getAttribute('data-si-stop-pin')) === stopIdx);
      });
      spotlightHost.querySelectorAll('[data-si-stop-chip]').forEach((el) => {
        el.classList.toggle('is-highlighted', stopIdx !== null && Number(el.getAttribute('data-si-stop-chip')) === stopIdx);
      });
      if (captionEl && uiState.stageMode === 'map') {
        if (stopIdx === null) {
          captionEl.textContent = captionEl.getAttribute('data-default-map') || '';
        } else {
          const pinEl = spotlightHost.querySelector(`[data-si-stop-pin="${stopIdx}"]`);
          const lbl = pinEl?.getAttribute('data-pin-label') || '';
          const actionVerb =
            typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches ? 'Tap' : 'Click';
          if (lbl) captionEl.textContent = `Stop ${stopIdx} · ${lbl} — ${actionVerb} to launch directly at this stop`;
        }
      }
    };

    spotlightHost.querySelectorAll('[data-si-stop-pin], [data-si-stop-chip]').forEach((el) => {
      const idx = Number(el.getAttribute('data-si-stop-pin') || el.getAttribute('data-si-stop-chip'));
      el.addEventListener('mouseenter', () => setHoveredStop(idx));
      el.addEventListener('focus', () => setHoveredStop(idx));
      el.addEventListener('mouseleave', () => setHoveredStop(null));
      el.addEventListener('blur', () => setHoveredStop(null));
    });

    // Launch actions
    spotlightHost.querySelectorAll('[data-si-launch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-si-launch') || place.id;
        const sIdx = Number(btn.getAttribute('data-stand-idx')) || 0;
        openStepIntoPlayer(pid, {
          standIdx: sIdx,
          backLabel: 'Back to Step Into',
          ks1Only,
          ks2Only,
          triggerEl: btn,
        });
      });
    });

    // Share clean link
    const shareBtn = spotlightHost.querySelector('[data-si-share]');
    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        const shareUrl = buildPlaceShareUrl(place);
        const copied = await copyTextToClipboard(shareUrl);
        const span = shareBtn.querySelector('span');
        const icon = shareBtn.querySelector('i');
        if (copied && span) {
          span.textContent = 'Link Copied';
          if (icon) icon.className = 'fa-solid fa-check';
          shareBtn.classList.add('is-copied');
          announce(`Copied share link for ${place.title}`);
          setTimeout(() => {
            if (span) span.textContent = 'Copy Link';
            if (icon) icon.className = 'fa-solid fa-link';
            shareBtn.classList.remove('is-copied');
          }, 2200);
        }
      });
    }

    // Open linked curriculum unit
    const unitBtn = spotlightHost.querySelector('[data-si-open-unit]');
    if (unitBtn) {
      unitBtn.addEventListener('click', () => {
        const uid = unitBtn.getAttribute('data-si-open-unit');
        if (uid && typeof window.switchView === 'function') {
          window.switchView('unit', uid);
        }
      });
    }
  };

  const renderDynamicSections = ({ scrollToSpotlight = false } = {}) => {
    const visiblePlaces = getFilteredPlaces();
    if (!visiblePlaces.some((p) => p.id === uiState.activeId)) {
      uiState.activeId = visiblePlaces[0]?.id || catalog[0]?.id || '';
      uiState.stageMode = 'compare';
      uiState.splitPct = 52;
    }

    const activePlace = catalog.find((p) => p.id === uiState.activeId) || visiblePlaces[0] || catalog[0];
    if (spotlightHost && activePlace) {
      spotlightHost.innerHTML = buildSpotlightHtml(activePlace, {
        isSingleFenced,
        ks1Only,
        stageMode: uiState.stageMode,
        splitPct: uiState.splitPct,
      });
      bindSpotlightInteractions(activePlace);
    }

    if (deckGrid && !isSingleFenced) {
      deckGrid.innerHTML = buildDeckCardsHtml(visiblePlaces, uiState.activeId);
      if (deckCountEl) {
        deckCountEl.textContent =
          visiblePlaces.length === catalog.length
            ? `${visiblePlaces.length} locations available`
            : `Showing ${visiblePlaces.length} of ${catalog.length} locations`;
      }

      deckGrid.querySelectorAll('[data-si-launch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pid = btn.getAttribute('data-si-launch') || uiState.activeId;
          const sIdx = Number(btn.getAttribute('data-stand-idx')) || 0;
          openStepIntoPlayer(pid, {
            standIdx: sIdx,
            backLabel: 'Back to Step Into',
            ks1Only,
            ks2Only,
            triggerEl: btn,
          });
        });
      });

      deckGrid.querySelectorAll('[data-si-select]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pid = btn.getAttribute('data-si-select');
          if (!pid) return;
          const nextPlace = catalog.find((p) => p.id === pid);
          uiState.activeId = pid;
          uiState.stageMode = 'compare';
          uiState.splitPct = 52;
          renderDynamicSections({ scrollToSpotlight: true });
          if (nextPlace) announce(`Now previewing ${nextPlace.title}`);
        });
      });
    }

    if (scrollToSpotlight && spotlightHost) {
      const rect = spotlightHost.getBoundingClientRect();
      if (rect.top < 16 || rect.top > window.innerHeight * 0.45) {
        const reduced =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        spotlightHost.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    }
  };

  // Key Stage filter pill bindings
  container.querySelectorAll('[data-si-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const filterId = btn.getAttribute('data-si-filter') || 'all';
      uiState.stageFilter = filterId;
      container.querySelectorAll('[data-si-filter]').forEach((b) => {
        const active = b.getAttribute('data-si-filter') === filterId;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderDynamicSections();
      const count = getFilteredPlaces().length;
      announce(`Showing ${count} ${count === 1 ? 'location' : 'locations'}`);
    });
  });

  renderDynamicSections();

  if (options?.place) {
    await openStepIntoPlayer(options.place, {
      standIdx: Number(options.standIdx) || 0,
      backLabel: 'Back to Step Into',
      ks1Only,
      ks2Only,
    });
  }
}
