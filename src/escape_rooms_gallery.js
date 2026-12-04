/**
 * Dedicated "Escape Rooms & Missions" Branded Front-Cover Gallery
 * Commercial-ready showcase with verified archival front covers, official History Revision Hub
 * brand seal, multi-board GCSE/KS3/KS2 topic search & filters, and 1-click Share Links.
 */

import './arcade/escape_rooms_gallery.css';
import {
  isUnitAllowedForSchool,
  isGamesHubEnabledForSchool,
  isEscapeRoomsEnabledForSchool,
} from './engine/school_config.js';
import {
  ESCAPE_ROOMS_CATALOG,
  getEscapeRoomCleanPath,
} from './data/escape_rooms_catalog.js';
import { getAssetUrl } from './engine/assets.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import { isKs2ActiveContext } from './utils/ks2_mode.js';

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showShareToast(message) {
  if (typeof document === 'undefined') return;
  let toast = document.getElementById('er-share-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'er-share-toast';
    toast.className = 'er-share-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.innerHTML = message;
  toast.classList.add('is-visible');
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3000);
}

/**
 * Generates a clean, topic-ready share URL for any Escape Room / Mission and copies it to clipboard.
 * Uses /escape-rooms/<slug>/ so sharing works cleanly in Google Classroom, Teams, WhatsApp & X
 * with full archival front-cover OpenGraph previews.
 */
export function buildEscapeRoomShareUrl(item, unitIdOverride = '') {
  if (!item) return `${window.location.origin}/escape-rooms/`;
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://historyrevisionhub.co.uk';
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
  let copied = false;

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(url);
      copied = true;
    }
  } catch (_) {}

  if (!copied) {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      copied = document.execCommand('copy');
      ta.remove();
    } catch (_) {}
  }

  if (triggerBtn) {
    const prevHtml = triggerBtn.dataset.prevHtml || triggerBtn.innerHTML;
    triggerBtn.dataset.prevHtml = prevHtml;
    triggerBtn.classList.add('is-copied');
    triggerBtn.innerHTML = `<i class="fa-solid fa-check"></i> <span>Copied!</span>`;
    clearTimeout(triggerBtn._resetTimer);
    triggerBtn._resetTimer = setTimeout(() => {
      triggerBtn.classList.remove('is-copied');
      triggerBtn.innerHTML = prevHtml;
    }, 2000);
  }

  showShareToast(
    copied
      ? `🔗 <strong>Share link copied!</strong> Ready to paste into Google Classroom, Teams or homework: <span class="er-toast-url">${escHtml(url)}</span>`
      : `🔗 Share link: <span class="er-toast-url">${escHtml(url)}</span>`,
  );

  return url;
}

export function renderEscapeRoomsGallery(options = {}) {
  const container = document.getElementById('main-content');
  if (!container) return;

  const isKs2Fenced = Boolean(
    !isStaffModeActive() &&
      (isKs2ActiveContext() ||
        document.body?.classList.contains('ks2-mode') ||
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
        <h2 style="margin:0 0 8px 0;font-family:'Playfair Display',serif;font-size:1.35rem;color:#0f172a;">Escape Rooms Paused for Your School</h2>
        <p style="margin:0 0 18px 0;font-size:0.9rem;color:#475569;line-height:1.5;">
          Your school has turned off Escape Rooms &amp; Missions for now. Ask your History teacher or head back to your lessons.
        </p>
        <button type="button" onclick="window.switchView && window.switchView('dashboard')" style="padding:10px 18px;font-size:0.88rem;font-weight:700;background:#0f172a;color:#ffffff;border:none;border-radius:9px;cursor:pointer;">
          Back to Dashboard
        </button>
      </div>
    `;
    return;
  }

  let activeCategory = options.category || 'all'; // all | escape | simulation | lab
  let activeStage = isKs2Fenced ? 'KS2' : options.stage || 'all'; // all | GCSE | KS3 | KS2
  let searchQuery = '';

  const counts = {
    all: visibleCatalog.length,
    escape: visibleCatalog.filter((x) => x.category === 'escape').length,
    simulation: visibleCatalog.filter((x) => x.category === 'simulation').length,
    lab: visibleCatalog.filter((x) => x.category === 'lab').length,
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
      countEl.textContent = `Showing ${list.length} of ${visibleCatalog.length} ${visibleCatalog.length === 1 ? 'mission' : 'missions'}`;
    }

    if (list.length === 0) {
      gridEl.innerHTML = `
        <div class="er-empty-state">
          <i class="fa-solid fa-compass"></i>
          <strong>No missions match "${escHtml(searchQuery)}"</strong>
          <p>Try searching by exam board or topic — e.g. <em>Elizabeth</em>, <em>American West</em>, <em>Middle East</em>, <em>1086 Domesday</em>, or <em>WW2</em>.</p>
          <button type="button" class="er-btn-secondary" id="er-clear-filters-btn">Reset Filters</button>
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
                <i class="fa-solid fa-graduation-cap"></i>
                <span>The History Revision Hub</span>
              </span>
              <span class="er-cover-era">${escHtml(item.categoryLabel)} &bull; ${escHtml(item.era)}</span>
            </div>
            <div class="er-cover-title-lockup">
              <h3>${escHtml(item.title)}</h3>
              <p class="er-cover-sub">${escHtml(item.subtitle)}</p>
            </div>
          </div>

          <div class="er-cover-body">
            <div class="er-board-tags">
              ${item.boardTags
                .map((tag) => `<span class="er-board-chip">${escHtml(tag)}</span>`)
                .join('')}
            </div>

            <div class="er-curriculum-row">
              <span><i class="fa-solid fa-book-open"></i> <strong>Covers:</strong> ${escHtml(item.curriculumFocus)}</span>
            </div>

            <p class="er-cover-desc">${escHtml(item.desc)}</p>

            <div class="er-cover-meta-line">
              <span><i class="fa-regular fa-clock"></i> ${escHtml(item.playtime)}</span>
              <span><i class="fa-solid fa-shield-halved"></i> Zero Login Required</span>
            </div>

            <div class="er-cover-actions">
              <button type="button" class="er-btn-primary" data-play-id="${escHtml(item.id)}">
                <i class="fa-solid fa-play"></i> <span>Play Mission</span>
              </button>
              <button type="button" class="er-btn-share" data-share-id="${escHtml(item.id)}" title="Copy direct link to share with pupils or colleagues">
                <i class="fa-solid fa-share-nodes"></i> <span>Share Link</span>
              </button>
            </div>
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
      <header class="er-hero">
        <div class="er-hero-copy">
          <div class="er-brand-seal">
            <i class="fa-solid fa-graduation-cap"></i>
            <span>The History Revision Hub &bull; Official Collection</span>
          </div>
          <h1>${isKs2Fenced ? 'Primary History Escape Rooms &amp; Archaeology Labs' : 'History Escape Rooms &amp; Archival Missions'}</h1>
          <p>
            ${
              isKs2Fenced
                ? 'Step inside real wartime archives, decode Enigma ciphers, and pack an evacuee suitcase — ready to play straight away with zero logins.'
                : 'Museum-grade, curriculum-locked escape rooms &amp; archival documentary missions for GCSE (Edexcel &amp; AQA), KS3, and KS2. Project on your classroom board or paste a direct share link into Google Classroom or Teams.'
            }
          </p>
          <div class="er-hero-pills">
            <span><i class="fa-solid fa-key"></i> ${visibleCatalog.length} Flagship Missions</span>
            <span><i class="fa-solid fa-user-shield"></i> Zero Student Logins</span>
            <span><i class="fa-solid fa-link"></i> 1-Click Share Links</span>
          </div>
        </div>
        <div class="er-hero-actions">
          <button type="button" class="er-btn-secondary" id="er-open-games-hub-btn">
            <i class="fa-solid fa-gamepad"></i> <span>All Revision Games Hub</span>
          </button>
        </div>
      </header>

      <section class="er-toolbar" aria-label="Filter Escape Rooms and Missions">
        <div class="er-search-wrap">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input
            type="search"
            id="er-search-input"
            class="er-search-input"
            placeholder="${isKs2Fenced ? 'Search topics (e.g. WW2, Blitz, Bletchley, Rationing)…' : 'Search by topic or exam board (e.g. Elizabeth, AQA, American West, Middle East, 1086, WW2)…'}"
            aria-label="Search Escape Rooms by topic or exam board"
          />
        </div>

        <div class="er-filter-groups">
          <div class="er-pill-group" role="group" aria-label="Filter by mission format">
            <button type="button" class="er-filter-pill is-active" data-er-cat="all">All (${counts.all})</button>
            ${counts.escape > 0 ? `<button type="button" class="er-filter-pill" data-er-cat="escape">🔐 Escape Rooms (${counts.escape})</button>` : ''}
            ${counts.simulation > 0 ? `<button type="button" class="er-filter-pill" data-er-cat="simulation">🏛️ Crisis Simulations (${counts.simulation})</button>` : ''}
            ${counts.lab > 0 ? `<button type="button" class="er-filter-pill" data-er-cat="lab">🏺 Archaeology Labs (${counts.lab})</button>` : ''}
          </div>

          ${
            !isKs2Fenced
              ? `
            <div class="er-pill-group" role="group" aria-label="Filter by Key Stage">
              <button type="button" class="er-filter-pill is-active" data-er-stage="all">All Stages</button>
              <button type="button" class="er-filter-pill" data-er-stage="GCSE">GCSE</button>
              <button type="button" class="er-filter-pill" data-er-stage="KS3">KS3</button>
              <button type="button" class="er-filter-pill" data-er-stage="KS2">KS2</button>
            </div>
          `
              : ''
          }
        </div>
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
      window.switchView('arcade', 'edexcel_medicine', false, { game: 'lobby', lessonScope: 'all' });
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
