/**
 * Dedicated "History Escape Rooms & Archival Labs" Branded Front-Cover Gallery
 * Clean, age-first showcase (KS2 / KS3 / GCSE) with verified archival covers,
 * zero prototype framing, 1-click Share Links, and direct bridges into full
 * HistoryStep revision units.
 */

import './arcade/escape_rooms_gallery.css';
import {
  isUnitAllowedForSchool,
  isEscapeRoomsEnabledForSchool,
} from './engine/school_config.js';
import {
  ESCAPE_ROOMS_CATALOG,
  getEscapeRoomCleanPath,
} from './data/escape_rooms_catalog.js';
import { getAssetUrl } from './engine/assets.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import { isKs2ActiveContext } from './utils/ks2_mode.js';
import { triggerShareOrCopy } from './engine/share_utils.js';

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildEscapeRoomShareUrl(item, unitIdOverride = '') {
  if (!item) return `${window.location.origin}/escape-rooms/`;
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://historystep.co.uk';
  const cleanPath = getEscapeRoomCleanPath(item);
  const query =
    unitIdOverride &&
    unitIdOverride !== item.defaultUnitId &&
    Array.isArray(item.featuredUnits) &&
    item.featuredUnits.includes(unitIdOverride)
      ? `?unit=${encodeURIComponent(unitIdOverride)}`
      : '';
  return `${origin}${cleanPath}${query}`;
}

export async function copyEscapeRoomShareLink(item, unitIdOverride = '', triggerBtn = null) {
  const url = buildEscapeRoomShareUrl(item, unitIdOverride);
  const title = item?.title
    ? `${item.title} — Escape Room | HistoryStep`
    : 'Escape Room | HistoryStep';
  return triggerShareOrCopy({
    title,
    text: '',
    url,
    btnEl: triggerBtn,
    copiedBtnLabel: 'Copied!',
    toastMsg: 'Escape Room link copied — ready for Google Classroom, Teams, or WhatsApp!',
  });
}

function getAgeBadgeText(item) {
  const stages = Array.isArray(item.keyStages) ? item.keyStages : [];
  if (stages.includes('KS2') && stages.includes('KS3')) return 'KS2–KS3 (Ages 9–14)';
  if (stages.includes('KS2')) return 'KS2 (Ages 7–11)';
  if (stages.includes('KS3') && stages.includes('GCSE')) return 'KS3 & GCSE (Ages 11–16)';
  if (stages.includes('GCSE')) return 'GCSE (Ages 14–16)';
  return stages.join(' • ') || 'All Ages';
}

export function renderEscapeRoomsGallery(options = {}) {
  const container = document.getElementById('main-content');
  if (!container) return;

  const isKs2Fenced = Boolean(
    !isStaffModeActive() &&
      (isKs2ActiveContext() ||
        document.body?.classList.contains('ks2-mode') ||
        document.body?.classList.contains('ks2-mode-active') ||
        new URLSearchParams(window.location.search).get('portal') === 'ks2'),
  );

  const visibleCatalog = (
    isKs2Fenced ? ESCAPE_ROOMS_CATALOG.filter((item) => item.isKs2Safe) : ESCAPE_ROOMS_CATALOG
  ).filter(
    (item) =>
      isUnitAllowedForSchool(item.defaultUnitId) ||
      (Array.isArray(item.featuredUnits) && item.featuredUnits.some((u) => isUnitAllowedForSchool(u))),
  );

  if (!isEscapeRoomsEnabledForSchool()) {
    container.innerHTML = `
      <div style="max-width:560px;margin:48px auto;padding:28px 24px;background:#ffffff;border:1.5px solid #e2e8f0;border-radius:16px;text-align:center;box-shadow:0 10px 28px rgba(15,23,42,0.06);">
        <div style="width:52px;height:52px;border-radius:14px;background:#fef3c7;color:#d97706;display:inline-flex;align-items:center;justify-content:center;font-size:1.35rem;margin-bottom:12px;">
          <i class="fa-solid fa-key"></i>
        </div>
        <h2 style="margin:0 0 8px 0;font-family:var(--font-display,'Outfit','Inter',sans-serif);font-size:1.35rem;color:#0f172a;">Escape Rooms Paused for Your School</h2>
        <p style="margin:0 0 18px 0;font-size:0.9rem;color:#475569;line-height:1.5;">
          Your school has turned off Escape Rooms &amp; Labs for now. Ask your History teacher or head back to your lessons.
        </p>
        <button type="button" onclick="window.switchView && window.switchView('dashboard')" style="padding:10px 18px;font-size:0.88rem;font-weight:700;background:#0f172a;color:#ffffff;border:none;border-radius:9px;cursor:pointer;">
          Back to Dashboard
        </button>
      </div>
    `;
    return;
  }

  let activeCategory = options.category || 'all'; // all | escape | lab | simulation
  let activeStage = isKs2Fenced ? 'KS2' : options.stage || 'all'; // all | KS2 | KS3 | GCSE
  let searchQuery = '';

  const counts = {
    all: visibleCatalog.length,
    escape: visibleCatalog.filter((x) => x.category === 'escape').length,
    lab: visibleCatalog.filter((x) => x.category === 'lab').length,
    simulation: visibleCatalog.filter((x) => x.category === 'simulation').length,
  };

  function getFilteredItems() {
    const q = searchQuery.trim().toLowerCase();
    return visibleCatalog.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (activeStage !== 'all' && !item.keyStages.includes(activeStage)) return false;
      if (q) {
        const hay = [
          item.title,
          item.shortTitle,
          item.subtitle,
          item.era,
          item.desc,
          item.curriculumFocus,
          ...(item.boardTags || []),
          ...(item.keywords || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderCards() {
    const gridEl = container.querySelector('#er-cover-grid');
    const countEl = container.querySelector('#er-results-count');
    if (!gridEl) return;

    const list = getFilteredItems();
    if (countEl) {
      countEl.textContent = `${list.length} of ${visibleCatalog.length} interactive ${visibleCatalog.length === 1 ? 'experience' : 'experiences'} ready to play`;
    }

    if (list.length === 0) {
      gridEl.innerHTML = `
        <div class="er-empty-state">
          <i class="fa-solid fa-compass"></i>
          <strong>No rooms match "${escHtml(searchQuery)}"</strong>
          <p>Try searching by topic or exam board — e.g. <em>Elizabeth</em>, <em>American West</em>, <em>1086 Domesday</em>, <em>Medicine</em>, <em>Weimar</em>, or <em>WW2</em>.</p>
          <button type="button" class="er-btn-secondary" id="er-clear-filters-btn">Show All Rooms</button>
        </div>
      `;
      gridEl.querySelector('#er-clear-filters-btn')?.addEventListener('click', () => {
        activeCategory = 'all';
        activeStage = isKs2Fenced ? 'KS2' : 'all';
        searchQuery = '';
        const inp = container.querySelector('#er-search-input');
        if (inp) inp.value = '';
        syncFilterPills();
        renderCards();
      });
      return;
    }

    gridEl.innerHTML = list
      .map(
        (item) => `
        <article class="er-cover-card" data-launch-id="${escHtml(item.id)}" style="--er-accent:${escHtml(item.accent)};">
          <div class="er-cover-art">
            <img
              src="${escHtml(getAssetUrl(item.coverImage))}"
              alt="${escHtml(item.coverAlt)}"
              style="object-position:${escHtml(item.coverPosition || 'center center')};"
              loading="lazy"
              decoding="async"
            />
            <div class="er-cover-vignette"></div>
            <div class="er-cover-top-bar">
              <span class="er-cover-brand">
                <i class="fa-solid ${item.category === 'lab' ? 'fa-landmark' : item.category === 'simulation' ? 'fa-scale-balanced' : 'fa-key'}"></i>
                <span>${escHtml(item.categoryLabel)}</span>
              </span>
              <span class="er-cover-era">${escHtml(getAgeBadgeText(item))} &bull; ${escHtml(item.playtime)}</span>
            </div>
            <div class="er-cover-title-lockup">
              <h3>${escHtml(item.title)}</h3>
              <p class="er-cover-sub">${escHtml(item.era)} &bull; ${escHtml(item.subtitle)}</p>
            </div>
          </div>

          <div class="er-cover-body">
            <div class="er-board-tags">
              ${item.boardTags
                .slice(0, 3)
                .map((tag) => `<span class="er-board-chip">${escHtml(tag)}</span>`)
                .join('')}
            </div>

            <p class="er-cover-desc">${escHtml(item.desc)}</p>

            <div class="er-cover-actions">
              <button type="button" class="er-btn-primary" data-play-id="${escHtml(item.id)}">
                <i class="fa-solid fa-play"></i> <span>Play Now</span>
              </button>
              <button type="button" class="er-btn-share" data-share-id="${escHtml(item.id)}" title="Copy direct link to share with pupils or colleagues">
                <i class="fa-solid fa-share-nodes"></i> <span>Share</span>
              </button>
            </div>
            <button type="button" class="er-btn-unit-link" data-unit-id="${escHtml(item.defaultUnitId)}">
              <i class="fa-solid fa-book-open"></i> <span>Explore Full Unit Lessons &rarr;</span>
            </button>
          </div>
        </article>
      `,
      )
      .join('');

    const launchMissionItem = (item) => {
      if (!item) return;
      window.saveUnitReturnOrigin?.({
        view: 'escape-rooms',
        unitId: null,
        shortLabel: 'Escape Rooms',
      });
      if (typeof window.switchView === 'function') {
        window.switchView('arcade', item.defaultUnitId, false, {
          game: item.id,
          lessonScope: 'all',
          fromGlobal: true,
        });
      }
    };

    gridEl.querySelectorAll('[data-play-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        launchMissionItem(visibleCatalog.find((x) => x.id === btn.dataset.playId));
      });
    });

    gridEl.querySelectorAll('[data-share-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = visibleCatalog.find((x) => x.id === btn.dataset.shareId);
        if (item) copyEscapeRoomShareLink(item, '', btn);
      });
    });

    gridEl.querySelectorAll('[data-unit-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetUnit = btn.dataset.unitId;
        if (targetUnit && typeof window.switchView === 'function') {
          window.switchView('lessons', targetUnit);
        }
      });
    });

    gridEl.querySelectorAll('.er-cover-card').forEach((card) => {
      card.addEventListener('click', () => {
        launchMissionItem(visibleCatalog.find((x) => x.id === card.dataset.launchId));
      });
    });
  }

  function syncFilterPills() {
    container.querySelectorAll('[data-er-cat]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.erCat === activeCategory);
    });
    container.querySelectorAll('[data-er-stage]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.erStage === activeStage);
    });
  }

  container.innerHTML = `
    <div class="er-shell">
      <header class="er-hero is-compact">
        <div class="er-hero-copy">
          <div class="er-brand-seal">
            <i class="fa-solid fa-key"></i>
            <span>HistoryStep &bull; Free History Escape Rooms &amp; Labs</span>
          </div>
          <h1>${isKs2Fenced ? 'Primary History Escape Rooms &amp; Archaeology Labs' : 'History Escape Rooms &amp; Archival Labs'}</h1>
          <p>
            ${
              isKs2Fenced
                ? 'Explore real wartime archives and hands-on archaeology digs — zero login, Easy Read support, and built for ages 7–11.'
                : 'Zero login &bull; Works on Chromebooks, tablets &amp; phones &bull; Built for KS2, KS3 &amp; GCSE with Easy Read, Studio audio hints, and instant revision takeaways.'
            }
          </p>
        </div>
        <div class="er-hero-actions">
          <button type="button" class="er-btn-secondary" id="er-open-games-hub-btn">
            <i class="fa-solid fa-puzzle-piece"></i> <span>Revision Games</span>
          </button>
        </div>
      </header>

      <section class="er-toolbar is-compact" aria-label="Filter Escape Rooms and Labs">
        <div class="er-filter-groups">
          ${
            !isKs2Fenced
              ? `
            <div class="er-pill-group" role="group" aria-label="Choose age group">
              <button type="button" class="er-filter-pill is-active" data-er-stage="all">All Ages (${counts.all})</button>
              <button type="button" class="er-filter-pill" data-er-stage="KS2">KS2 (Ages 7–11)</button>
              <button type="button" class="er-filter-pill" data-er-stage="KS3">KS3 (Ages 11–14)</button>
              <button type="button" class="er-filter-pill" data-er-stage="GCSE">GCSE (Ages 14–16)</button>
            </div>
          `
              : `
            <div class="er-pill-group" role="group" aria-label="Primary History formats">
              <button type="button" class="er-filter-pill is-active" data-er-cat="all">All KS2 (${counts.all})</button>
              ${counts.escape > 0 ? `<button type="button" class="er-filter-pill" data-er-cat="escape">Escape Rooms (${counts.escape})</button>` : ''}
              ${counts.lab > 0 ? `<button type="button" class="er-filter-pill" data-er-cat="lab">Archaeology Labs (${counts.lab})</button>` : ''}
            </div>
          `
          }

          <div class="er-search-wrap er-search-inline">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input
              type="search"
              id="er-search-input"
              class="er-search-input"
              placeholder="${isKs2Fenced ? 'Search WW2, Romans, Egypt, Bronze Age…' : 'Search topic or exam board…'}"
              aria-label="Search Escape Rooms by topic or exam board"
            />
          </div>
        </div>

        ${
          !isKs2Fenced && (counts.lab > 0 || counts.simulation > 0)
            ? `
          <div class="er-pill-group er-format-row" role="group" aria-label="Filter by format">
            <button type="button" class="er-filter-pill is-active" data-er-cat="all">All Formats</button>
            ${counts.escape > 0 ? `<button type="button" class="er-filter-pill" data-er-cat="escape">Escape Rooms (${counts.escape})</button>` : ''}
            ${counts.lab > 0 ? `<button type="button" class="er-filter-pill" data-er-cat="lab">Archaeology Labs (${counts.lab})</button>` : ''}
            ${counts.simulation > 0 ? `<button type="button" class="er-filter-pill" data-er-cat="simulation">Crisis Simulations (${counts.simulation})</button>` : ''}
          </div>
        `
            : ''
        }
      </section>

      <div class="er-results-bar">
        <span id="er-results-count"></span>
      </div>

      <div class="er-cover-grid" id="er-cover-grid"></div>
    </div>
  `;

  container.querySelector('#er-open-games-hub-btn')?.addEventListener('click', () => {
    if (typeof window.openGlobalGamesHub === 'function') {
      window.openGlobalGamesHub();
    } else if (typeof window.switchView === 'function') {
      window.switchView('arcade', isKs2Fenced ? 'ks2_ww2' : 'edexcel_medicine', false, {
        game: 'lobby',
        lessonScope: 'all',
      });
    }
  });

  container.querySelector('#er-search-input')?.addEventListener('input', (e) => {
    searchQuery = e.target.value || '';
    renderCards();
  });

  container.querySelectorAll('[data-er-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.erCat || 'all';
      syncFilterPills();
      renderCards();
    });
  });

  container.querySelectorAll('[data-er-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeStage = btn.dataset.erStage || 'all';
      syncFilterPills();
      renderCards();
    });
  });

  syncFilterPills();
  renderCards();
}
