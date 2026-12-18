/**
 * HistoryStep: Step Into — Flagship Gallery Showcase & Full-Viewport Player
 */

import './step_into_gallery.css';
import { STEP_INTO_CATALOG, getStepIntoById } from './data/step_into_catalog.js';
import { getAssetUrl } from './engine/assets.js';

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
  const place = getStepIntoById(placeId);
  if (!place) return null;

  const standIdx = Math.max(0, Number(options.standIdx) || 0);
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

  const featured = STEP_INTO_CATALOG[0];
  const standShortcuts = [
    { idx: 0, label: '1 · Cloth Hall' },
    { idx: 1, label: '2 · Ramparts' },
    { idx: 2, label: '3 · Essex Farm' },
    { idx: 3, label: '4 · Passchendaele' },
    { idx: 4, label: '5 · Tyne Cot' },
    { idx: 5, label: '6 · Menin Gate' },
  ];

  container.innerHTML = `
    <div id="content-area" class="hh-si-gallery-shell">
      <div class="hh-si-gallery-inner">
        <header class="hh-si-header">
          <span class="hh-si-kicker"><i class="fa-solid fa-location-dot"></i> Interactive Location Studies</span>
          <h1 class="hh-si-title">Step Into History</h1>
          <p class="hh-si-sub">
            Guided spatial field studies built for interactive whiteboards and independent revision — pairing real terrain elevation, historic maps, time-layer photography, and multi-perspective eyewitness voices.
          </p>
        </header>

        <article class="hh-si-featured-card">
          <div class="hh-si-featured-media">
            <img src="${escHtml(getAssetUrl(featured.heroImage))}" alt="${escHtml(featured.heroAlt)}" />
            <span class="hh-si-era-badge">${escHtml(featured.eraPill)}</span>
          </div>
          <div class="hh-si-featured-body">
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div>
                <h2 class="hh-si-card-heading">${escHtml(featured.title)}</h2>
                <p class="hh-si-card-sub">${escHtml(featured.subtitle)}</p>
              </div>
              <p class="hh-si-card-copy">${escHtml(featured.summary)}</p>
              <div class="hh-si-pill-row">
                <span class="hh-si-tag">${featured.standCount} Sites</span>
                <span class="hh-si-tag">${featured.audioClipCount} Studio Audio Clips</span>
                <span class="hh-si-tag">Copernicus DEM Relief</span>
                <span class="hh-si-tag">Projector Board Mode</span>
              </div>
              <div class="hh-si-pill-row">
                ${featured.examTags.map((t) => `<span class="hh-si-tag is-exam">${escHtml(t)}</span>`).join('')}
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px;">
              <div class="hh-si-actions">
                <button type="button" class="hh-si-launch-btn" data-si-launch="${escHtml(featured.id)}" data-stand-idx="0">
                  <i class="fa-solid fa-play"></i>
                  <span>Launch ${escHtml(featured.title)}</span>
                </button>
              </div>
              <div class="hh-si-site-jump-row" aria-label="Jump straight to a site">
                ${standShortcuts
                  .map(
                    (s) =>
                      `<button type="button" class="hh-si-jump-chip" data-si-launch="${escHtml(featured.id)}" data-stand-idx="${s.idx}">${escHtml(s.label)}</button>`,
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </article>

        <div class="hh-si-roadmap-strip">
          <span><strong style="color:#e2e8f0;">Classroom Keyboard Shortcuts:</strong> Spacebar (Play/Pause) · &larr; / &rarr; (Jump Steps) · B (Board Mode) · Esc (Return)</span>
          <span>Offline cartography &amp; commercially cleared archival media</span>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-si-launch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-si-launch') || 'ypres';
      const sIdx = Number(btn.getAttribute('data-stand-idx')) || 0;
      openStepIntoPlayer(pid, { standIdx: sIdx, backLabel: 'Back to Step Into' });
    });
  });

  if (options?.place) {
    await openStepIntoPlayer(options.place, {
      standIdx: Number(options.standIdx) || 0,
      backLabel: 'Back to Step Into',
    });
  }
}
