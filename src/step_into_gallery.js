/**
 * HistoryStep: Step Into — Flagship Gallery Showcase & Full-Viewport Player
 */

import './step_into_gallery.css';
import { getStepIntoCatalog, getStepIntoById } from './data/step_into_catalog.js';
import { getAssetUrl } from './engine/assets.js';
import { isKs2PortalSession, hasOnlyKs2PinnedUnits } from './utils/ks2_mode.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';

let activePlayerInstance = null;
let activeOverlayEl = null;
const placeDataCache = new Map();

function escHtml(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isKs2ScopedSession(options = {}) {
  if (typeof options.ks2Only === 'boolean') return options.ks2Only;
  return Boolean(!isStaffModeActive() && (isKs2PortalSession() || hasOnlyKs2PinnedUnits()));
}

export function closeStepIntoPlayer() {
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
}

export async function openStepIntoPlayer(placeId = 'ypres', options = {}) {
  const ks2Only = isKs2ScopedSession(options);
  const place = getStepIntoById(placeId, { ks2Only });
  if (!place) {
    if (ks2Only && typeof window !== 'undefined' && typeof window.switchView === 'function') {
      window.switchView('step-into', null, true);
    }
    return null;
  }

  const standIdx = Math.max(0, Number(options.standIdx) || 0);
  const beatIdx = Math.max(0, Number(options.beatIdx) || 0);
  const backLabel = options.backLabel || 'Back';

  closeStepIntoPlayer();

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

export async function renderStepIntoView(options = {}) {
  const container = document.getElementById('main-content');
  if (!container) return;

  const ks2Only = isKs2ScopedSession(options);
  const catalog = getStepIntoCatalog({ ks2Only });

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

  const cardsHtml = catalog
    .map((place) => {
      const shortcuts = Array.isArray(place.standShortcuts) ? place.standShortcuts : [];
      const badges = Array.isArray(place.featureBadges) && place.featureBadges.length
        ? place.featureBadges
        : [`${place.standCount} Sites`, 'Interactive Map', 'Then & Now Views', 'Narrated Field Trip'];
      return `
        <article class="hh-si-featured-card" data-si-card="${escHtml(place.id)}">
          <div class="hh-si-featured-media">
            <img src="${escHtml(getAssetUrl(place.heroImage))}" alt="${escHtml(place.heroAlt)}" />
            <span class="hh-si-era-badge">${escHtml(place.eraPill)}</span>
          </div>
          <div class="hh-si-featured-body">
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div>
                <h2 class="hh-si-card-heading">${escHtml(place.title)}</h2>
                <p class="hh-si-card-sub">${escHtml(place.subtitle)}</p>
              </div>
              <p class="hh-si-card-copy">${escHtml(place.summary)}</p>
              <div class="hh-si-pill-row">
                ${badges.map((b) => `<span class="hh-si-tag">${escHtml(b)}</span>`).join('')}
              </div>
              <div class="hh-si-pill-row">
                ${(place.examTags || []).map((t) => `<span class="hh-si-tag is-exam">${escHtml(t)}</span>`).join('')}
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px;">
              <div class="hh-si-actions">
                <button type="button" class="hh-si-launch-btn" data-si-launch="${escHtml(place.id)}" data-stand-idx="0">
                  <i class="fa-solid fa-play"></i>
                  <span>Launch ${escHtml(place.title)}</span>
                </button>
              </div>
              <div class="hh-si-site-jump-row" aria-label="Jump straight to a site">
                ${shortcuts
                  .map(
                    (s) =>
                      `<button type="button" class="hh-si-jump-chip" data-si-launch="${escHtml(place.id)}" data-stand-idx="${s.idx}">${escHtml(s.label)}</button>`,
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  const subtitle = ks2Only
    ? 'Interactive field trips built for Year 3 to Year 6 — explore wartime London on a living map woven with real historic and modern photographs.'
    : 'Guided virtual field trips built for pupils who cannot visit in person — moving smoothly across a living map into matched historic and modern photographs.';

  container.innerHTML = `
    <div id="content-area" class="hh-si-gallery-shell">
      <div class="hh-si-gallery-inner">
        <header class="hh-si-header">
          <span class="hh-si-kicker"><i class="fa-solid fa-location-dot"></i> Interactive Location Studies</span>
          <h1 class="hh-si-title">Step Into History</h1>
          <p class="hh-si-sub">${escHtml(subtitle)}</p>
        </header>

        ${cardsHtml}

        <div class="hh-si-roadmap-strip">
          <span><strong style="color:#e2e8f0;">Keyboard Shortcuts:</strong> Spacebar (Play/Pause) · &larr; / &rarr; (Steps) · M (Map) · C (Captions) · Esc (Return)</span>
          <span>Offline cartography &amp; commercially cleared archival media</span>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-si-launch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-si-launch') || catalog[0]?.id || 'wartime_london';
      const sIdx = Number(btn.getAttribute('data-stand-idx')) || 0;
      openStepIntoPlayer(pid, { standIdx: sIdx, backLabel: 'Back to Step Into', ks2Only });
    });
  });

  if (options?.place) {
    await openStepIntoPlayer(options.place, {
      standIdx: Number(options.standIdx) || 0,
      backLabel: 'Back to Step Into',
      ks2Only,
    });
  }
}
