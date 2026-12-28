/**
 * HistoryStep — Global "The Library" (/library/) & KS2 "Reading Room" Hub
 *
 * Surfaces all 28 KS2 & KS3 Literary Companions (173 British-voiced read-aloud stories
 * + 28 printable Anthology PDFs) via the lightweight build-time /data/library_index.json.
 * Enforces a hard KS2 safeguarding fence in KS2 mode.
 */

import './library_hub.css';
import { getAssetUrl, resolvePdfUrl } from './engine/assets.js';
import { canAccessUnitPdfs, canAccessAnyFullPdfs, isStaffModeActive } from './data/unit_resources_catalog.js';
import { isKs2ActiveContext, isKs2PortalSession } from './utils/ks2_mode.js';
import { isKs1PortalSession, hasOnlyKs1PinnedUnits } from './utils/ks1_mode.js';
import { openReadingShareModal } from './guided_reading.js';

const PREFS_KEY = 'hh_library_prefs_v1';
const PALETTE_ACCENTS = {
  poster_crimson: '#9f1239',
  museum_gold: '#b45309',
  atlas_teal: '#0f766e',
  dispatch_cobalt: '#1e3a8a',
};

let cachedIndexPromise = null;

function loadLibraryIndex() {
  if (!cachedIndexPromise) {
    cachedIndexPromise = fetch(getAssetUrl('/data/library_index.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .catch((err) => {
        cachedIndexPromise = null;
        throw err;
      });
  }
  return cachedIndexPromise;
}

function loadPrefs() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      return {
        mode: raw.mode === 'timeline' ? 'timeline' : 'shelves',
        ks: raw.ks === 'KS2' || raw.ks === 'KS3' ? raw.ks : 'all',
      };
    }
  } catch (_) {}
  return { mode: 'shelves', ks: 'all' };
}

function savePrefs(prefs) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ mode: prefs.mode, ks: prefs.ks }),
      );
    }
  } catch (_) {}
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAbsoluteStoryUrl(cleanPath) {
  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '0.0.0.0');
  const origin = isLocalhost
    ? 'https://historystep.co.uk'
    : (typeof window !== 'undefined' && window.location.origin) || 'https://historystep.co.uk';
  return `${origin}${cleanPath}`;
}

export async function renderLibraryView(options = {}) {
  const container =
    (typeof document !== 'undefined' && document.getElementById('main-content')) || null;
  if (!container) return;

  if (!isStaffModeActive() && (isKs1PortalSession() || hasOnlyKs1PinnedUnits())) {
    const { renderKs1SafeguardGate } = await import('./engine/ks1_study_views.js');
    renderKs1SafeguardGate(container, 'The Library');
    return;
  }

  const isKs2Locked = !isStaffModeActive() && (isKs2ActiveContext() || isKs2PortalSession());
  const saved = loadPrefs();

  const viewState = {
    mode:
      options.mode === 'timeline' || options.mode === 'shelves'
        ? options.mode
        : saved.mode,
    ks: isKs2Locked
      ? 'KS2'
      : options.ks === 'KS2' || options.ks === 'KS3' || options.ks === 'all'
        ? options.ks
        : saved.ks,
    era: typeof options.era === 'string' && options.era ? options.era : 'all',
    voice: typeof options.voice === 'string' && options.voice ? options.voice : 'all',
    query: typeof options.q === 'string' ? options.q : '',
  };

  container.innerHTML = `
    <div class="hh-library-shell${isKs2Locked ? ' is-ks2-room' : ''}">
      <div class="hh-lib-loading">
        <i class="fa-solid fa-book-open-reader fa-pulse" style="margin-right: 8px; color: #1e3a8a;"></i>
        Loading ${isKs2Locked ? 'Reading Room' : 'The Library'}…
      </div>
    </div>
  `;

  let data;
  try {
    data = await loadLibraryIndex();
  } catch (err) {
    container.innerHTML = `
      <div class="hh-library-shell">
        <div class="hh-lib-empty">
          <h3>Could not load The Library right now</h3>
          <p>Please check your connection and try again.</p>
          <button type="button" class="hh-lib-btn-primary" id="hh-lib-retry-btn">Try Again</button>
        </div>
      </div>
    `;
    container.querySelector('#hh-lib-retry-btn')?.addEventListener('click', () => {
      renderLibraryView(options);
    });
    return;
  }

  const eras = Array.isArray(data.eras) ? data.eras : [];
  const allUnits = (Array.isArray(data.units) ? data.units : []).filter((u) =>
    isKs2Locked ? u.ks === 'KS2' : true,
  );
  const allStories = (Array.isArray(data.stories) ? data.stories : []).filter((s) =>
    isKs2Locked ? s.ks === 'KS2' : true,
  );

  const unitMap = new Map(allUnits.map((u) => [u.id, u]));
  const eraMap = new Map(eras.map((e) => [e.id, e]));

  function matchesQuery(fields, q) {
    if (!q) return true;
    const hay = fields.join(' ').toLowerCase();
    return q
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every((tok) => hay.includes(tok));
  }

  function getFilteredUnits() {
    return allUnits.filter((u) => {
      if (viewState.ks !== 'all' && u.ks !== viewState.ks) return false;
      if (viewState.era !== 'all' && u.era !== viewState.era) return false;
      if (viewState.voice !== 'all' && !(u.v || []).includes(viewState.voice)) return false;
      if (viewState.query) {
        const unitStoryTitles = allStories
          .filter((s) => s.u === u.id)
          .map((s) => `${s.t} ${s.a} ${s.dl}`);
        return matchesQuery(
          [u.st, u.dates, u.hook, u.yr, u.ks, ...(u.vl || []), ...unitStoryTitles],
          viewState.query,
        );
      }
      return true;
    });
  }

  function getFilteredStories() {
    return allStories
      .filter((s) => {
        if (viewState.ks !== 'all' && s.ks !== viewState.ks) return false;
        if (viewState.era !== 'all' && s.era !== viewState.era) return false;
        if (viewState.voice !== 'all' && s.v !== viewState.voice) return false;
        if (viewState.query) {
          return matchesQuery([s.t, s.a, s.ut, s.p, s.dl, s.vl, s.yr], viewState.query);
        }
        return true;
      })
      .sort((a, b) => {
        if (a.sy !== b.sy) return a.sy - b.sy;
        return a.us - b.us || a.li - b.li;
      });
  }

  function hasActiveFilter() {
    return (
      Boolean(viewState.query.trim()) ||
      viewState.era !== 'all' ||
      viewState.voice !== 'all' ||
      (!isKs2Locked && viewState.ks !== 'all')
    );
  }

  function renderResultsMarkup() {
    if (viewState.mode === 'shelves') {
      const units = getFilteredUnits();
      if (!units.length) {
        return `
          <div class="hh-lib-empty">
            <h3 style="margin:0 0 6px 0;">No matching shelves found</h3>
            <p style="margin:0 0 12px 0;">Try clearing your search or choosing a different era or voice filter.</p>
            <button type="button" class="hh-lib-btn-primary" data-action="reset-filters">Reset Filters</button>
          </div>
        `;
      }
      const sectionsHtml = eras
        .map((era) => {
          const eraUnits = units.filter((u) => u.era === era.id);
          if (!eraUnits.length) return '';
          return `
            <section class="hh-lib-era-section">
              <div class="hh-lib-era-head">
                <h2>${esc(era.label)}</h2>
                <span class="hh-lib-era-range">${esc(era.range)} &middot; ${eraUnits.length} ${eraUnits.length === 1 ? 'shelf' : 'shelves'}</span>
              </div>
              <div class="hh-lib-shelf-grid">
                ${eraUnits
                  .map((u) => {
                    const accent = PALETTE_ACCENTS[u.pal] || '#1e3a8a';
                    return `
                      <article class="hh-lib-shelf-card">
                        <div class="hh-lib-shelf-media" data-action="open-unit-reading" data-unit="${esc(u.id)}" role="button" tabindex="0" aria-label="Open ${esc(u.st)} stories">
                          <img src="${esc(getAssetUrl(u.img))}" alt="${esc(u.st)}" loading="lazy" style="object-position: ${esc(u.pos || 'center 35%')};" />
                          <span class="hh-lib-ks-pill ${u.ks === 'KS2' ? 'is-ks2' : 'is-ks3'}">${esc(u.yr)}</span>
                          <span class="hh-lib-count-pill">${u.n} stories &middot; Audio</span>
                          <div class="hh-lib-accent-strip" style="background: ${accent};"></div>
                        </div>
                        <div class="hh-lib-shelf-body">
                          <div class="hh-lib-shelf-dates">${esc(u.dates)}</div>
                          <h3>${esc(u.st)}</h3>
                          <p class="hh-lib-shelf-hook">${esc(u.hook)}</p>
                          <div class="hh-lib-voices">
                            ${(u.vl || []).map((v) => `<span class="hh-lib-voice-tag">${esc(v)}</span>`).join('')}
                          </div>
                          <div class="hh-lib-actions">
                            <button type="button" class="hh-lib-btn-primary" data-action="open-unit-reading" data-unit="${esc(u.id)}">
                              <i class="fa-solid fa-book-open" aria-hidden="true"></i>
                              <span>${isKs2Locked ? 'Start Reading' : `Open Stories (${u.n})`}</span>
                            </button>
                            ${
                              canAccessUnitPdfs(u.id)
                                ? `<button type="button" class="hh-lib-btn-ghost" data-action="open-anthology-pdf" data-unit="${esc(u.id)}">
                              <i class="fa-solid fa-file-pdf" style="color: #dc2626;" aria-hidden="true"></i>
                              <span>Anthology PDF</span>
                            </button>`
                                : ''
                            }
                          </div>
                        </div>
                      </article>
                    `;
                  })
                  .join('')}
              </div>
            </section>
          `;
        })
        .join('');

      const filterBar = hasActiveFilter()
        ? `<div class="hh-lib-result-bar">
            <span>Showing <strong>${units.length}</strong> matching ${units.length === 1 ? 'shelf' : 'shelves'}</span>
            <button type="button" class="hh-lib-reset-btn" data-action="reset-filters">Reset filters</button>
          </div>`
        : '';
      return filterBar + sectionsHtml;
    }

    // Chronological Timeline mode
    const stories = getFilteredStories();
    if (!stories.length) {
      return `
        <div class="hh-lib-empty">
          <h3 style="margin:0 0 6px 0;">No matching stories found</h3>
          <p style="margin:0 0 12px 0;">Try clearing your search or choosing another era or voice filter.</p>
          <button type="button" class="hh-lib-btn-primary" data-action="reset-filters">Reset Filters</button>
        </div>
      `;
    }

    const eraLabel = viewState.era === 'all' ? 'All Eras' : (eraMap.get(viewState.era)?.label || viewState.era);
    const bar = `
      <div class="hh-lib-result-bar">
        <span>Showing <strong>${stories.length}</strong> voiced ${stories.length === 1 ? 'story' : 'stories'} (${esc(eraLabel)}${viewState.ks !== 'all' ? ` · ${esc(viewState.ks)}` : ''}) in chronological order</span>
        ${hasActiveFilter() ? '<button type="button" class="hh-lib-reset-btn" data-action="reset-filters">Reset filters</button>' : ''}
      </div>
    `;

    const spineHtml = stories
      .map((s) => {
        const voiceCls =
          s.v === 'eyewitness' ? 'is-eyewitness' : s.v === 'literature' ? 'is-literature' : 'is-story';
        return `
          <article class="hh-lib-tl-row">
            <div class="hh-lib-tl-date-col">
              <span class="hh-lib-tl-date-badge">${esc(s.dl || 'Archive')}</span>
              <span class="hh-lib-tl-dot" aria-hidden="true"></span>
            </div>
            <div class="hh-lib-tl-card">
              <div class="hh-lib-tl-thumb" data-action="open-story" data-unit="${esc(s.u)}" data-li="${s.li}" role="button" tabindex="0" aria-label="Read and listen to ${esc(s.t)}">
                <img src="${esc(getAssetUrl(s.img))}" alt="${esc(s.t)}" loading="lazy" />
              </div>
              <div class="hh-lib-tl-info">
                <div class="hh-lib-tl-kicker-row">
                  <span class="hh-lib-tl-voice ${voiceCls}">${esc(s.vl)}</span>
                  <span class="hh-lib-tl-ks${s.ks === 'KS2' ? ' is-ks2' : ''}">${esc(s.yr)}</span>
                  <span class="hh-lib-tl-time">~${s.m} min read aloud</span>
                </div>
                <h3>${esc(s.t)}</h3>
                <p class="hh-lib-tl-teaser">${esc(s.p)}</p>
                <div class="hh-lib-tl-meta-row">
                  <button type="button" class="hh-lib-anchor-link" data-action="open-lesson" data-unit="${esc(s.u)}" data-li="${s.li}">
                    Part of: <strong>${esc(s.ut)}</strong> &middot; Enquiry ${s.li + 1} &rarr;
                  </button>
                  <div class="hh-lib-tl-actions">
                    <button type="button" class="hh-lib-btn-primary" data-action="open-story" data-unit="${esc(s.u)}" data-li="${s.li}">
                      <i class="fa-solid fa-headphones" aria-hidden="true"></i>
                      <span>Read &amp; Listen</span>
                    </button>
                    <button type="button" class="hh-lib-btn-ghost" data-action="copy-story-link" data-cp="${esc(s.cp)}">
                      <i class="fa-solid fa-link" aria-hidden="true"></i>
                      <span>Copy Link</span>
                    </button>
                    <button type="button" class="hh-lib-btn-ghost" data-action="qr-story" data-unit="${esc(s.u)}" data-li="${s.li}" data-title="${esc(s.t)}" title="Phone QR & Homework Link">
                      <i class="fa-solid fa-qrcode" aria-hidden="true"></i>
                      <span>QR</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    return `${bar}<div class="hh-lib-tl-spine">${spineHtml}</div>`;
  }

  function renderShell() {
    container.innerHTML = `
      <div class="hh-library-shell${isKs2Locked ? ' is-ks2-room' : ''}">
        <header class="hh-lib-masthead">
          <div class="hh-lib-mh-top">
            <div>
              <div class="hh-lib-kicker">${isKs2Locked ? 'Key Stage 2 Reading Room • Ages 7–11' : 'Stories & Voices Through Time • KS2 & KS3'}</div>
              <h1>${isKs2Locked ? 'Reading Room' : 'The Library'}</h1>
              <p class="hh-lib-sub">
                ${
                  isKs2Locked
                    ? 'Explore true stories, classic myths, and real voices from Prehistory to World War II — all read aloud by British narrators.'
                    : canAccessAnyFullPdfs()
                      ? 'Every voiced read-aloud companion and printable Anthology PDF in one chronological reading room — grab a 5-minute story, print A4, or copy a zero-login homework link.'
                      : 'Every voiced read-aloud companion in one chronological reading room — explore true stories, classic literature, and eyewitness voices with British narration.'
                }
              </p>
            </div>
            <div class="hh-lib-view-toggle" role="group" aria-label="Library view mode">
              <button type="button" class="hh-lib-vt-btn${viewState.mode === 'shelves' ? ' is-active' : ''}" data-mode="shelves">
                <i class="fa-solid fa-layer-group" aria-hidden="true"></i>
                <span>${isKs2Locked ? 'Topic Shelves' : 'Unit Shelves'}</span>
              </button>
              <button type="button" class="hh-lib-vt-btn${viewState.mode === 'timeline' ? ' is-active' : ''}" data-mode="timeline">
                <i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i>
                <span>Chronological Timeline</span>
              </button>
            </div>
          </div>
          <div class="hh-lib-stats">
            <span class="hh-lib-stat-pill">${allUnits.length} ${isKs2Locked ? 'Topics' : 'Units'}</span>
            <span class="hh-lib-stat-pill">${allStories.length} Voiced Stories</span>
            ${canAccessAnyFullPdfs() ? `<span class="hh-lib-stat-pill">${allUnits.length} Printable Anthology PDFs</span>` : ''}
            <span class="hh-lib-stat-pill">Zero Login &middot; Free UK Audio</span>
          </div>
        </header>

        <div class="hh-lib-toolbar">
          <div class="hh-lib-search-wrap">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input
              type="search"
              id="hh-lib-search"
              class="hh-lib-search-input"
              placeholder="${isKs2Locked ? 'Search stories, people, or topics… (e.g. Nile, Boudica, Blitz)' : 'Search by story, person, year, or topic… (e.g. Hastings, Pepys, 1381, Nile)'}"
              value="${esc(viewState.query)}"
              aria-label="Search The Library"
            />
          </div>
          <div class="hh-lib-filters-row">
            ${
              isKs2Locked
                ? ''
                : `
                  <button type="button" class="hh-lib-chip${viewState.ks === 'all' ? ' is-active' : ''}" data-ks="all">All KS2–KS3</button>
                  <button type="button" class="hh-lib-chip${viewState.ks === 'KS2' ? ' is-active' : ''}" data-ks="KS2">KS2</button>
                  <button type="button" class="hh-lib-chip${viewState.ks === 'KS3' ? ' is-active' : ''}" data-ks="KS3">KS3</button>
                `
            }
            <select id="hh-lib-era-select" class="hh-lib-select" aria-label="Filter by era">
              <option value="all"${viewState.era === 'all' ? ' selected' : ''}>Era: All</option>
              ${eras
                .map(
                  (e) =>
                    `<option value="${esc(e.id)}"${viewState.era === e.id ? ' selected' : ''}>${esc(e.label)}</option>`,
                )
                .join('')}
            </select>
            <select id="hh-lib-voice-select" class="hh-lib-select" aria-label="Filter by voice">
              <option value="all"${viewState.voice === 'all' ? ' selected' : ''}>Voice: All</option>
              <option value="story"${viewState.voice === 'story' ? ' selected' : ''}>True Story</option>
              <option value="literature"${viewState.voice === 'literature' ? ' selected' : ''}>Literature &amp; Verse</option>
              <option value="eyewitness"${viewState.voice === 'eyewitness' ? ' selected' : ''}>Eyewitness</option>
            </select>
          </div>
        </div>

        <div id="hh-lib-results">${renderResultsMarkup()}</div>
      </div>
    `;

    const resultsEl = container.querySelector('#hh-lib-results');
    const searchEl = container.querySelector('#hh-lib-search');
    const eraSelect = container.querySelector('#hh-lib-era-select');
    const voiceSelect = container.querySelector('#hh-lib-voice-select');

    const updateResults = () => {
      if (resultsEl) resultsEl.innerHTML = renderResultsMarkup();
      bindResultActions();
    };

    const bindResultActions = () => {
      if (!resultsEl) return;
      resultsEl.querySelectorAll('[data-action="reset-filters"]').forEach((btn) => {
        btn.onclick = () => {
          viewState.query = '';
          viewState.era = 'all';
          viewState.voice = 'all';
          if (!isKs2Locked) viewState.ks = 'all';
          if (searchEl) searchEl.value = '';
          if (eraSelect) eraSelect.value = 'all';
          if (voiceSelect) voiceSelect.value = 'all';
          container.querySelectorAll('[data-ks]').forEach((c) => {
            c.classList.toggle('is-active', c.dataset.ks === viewState.ks);
          });
          if (!isKs2Locked) savePrefs({ mode: viewState.mode, ks: viewState.ks });
          updateResults();
        };
      });

      resultsEl.querySelectorAll('[data-action="open-unit-reading"]').forEach((el) => {
        const go = () => {
          const uid = el.dataset.unit;
          if (uid && typeof window.switchView === 'function') {
            window.switchView('reading', uid, false, { lessonIndex: 0 });
          }
        };
        el.onclick = go;
        el.onkeydown = (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            go();
          }
        };
      });

      resultsEl.querySelectorAll('[data-action="open-anthology-pdf"]').forEach((el) => {
        el.onclick = (ev) => {
          ev.stopPropagation();
          const u = unitMap.get(el.dataset.unit);
          if (!u) return;
          if (typeof window.openCurricularPillar === 'function') {
            window.openCurricularPillar(
              u.html,
              `${u.st} — Literary Companion Anthology`,
              u.pdf,
              'OPTIONAL ANTHOLOGY',
            );
          } else {
            window.open(resolvePdfUrl(u.pdf), '_blank', 'noopener,noreferrer');
          }
        };
      });

      resultsEl.querySelectorAll('[data-action="open-story"]').forEach((el) => {
        const go = () => {
          const uid = el.dataset.unit;
          const li = parseInt(el.dataset.li || '0', 10);
          if (uid && typeof window.switchView === 'function') {
            window.switchView('reading', uid, false, { lessonIndex: isNaN(li) ? 0 : li });
          }
        };
        el.onclick = go;
        el.onkeydown = (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            go();
          }
        };
      });

      resultsEl.querySelectorAll('[data-action="open-lesson"]').forEach((el) => {
        el.onclick = () => {
          const uid = el.dataset.unit;
          const li = parseInt(el.dataset.li || '0', 10);
          if (uid && typeof window.switchView === 'function') {
            window.switchView('lessons', uid, false, { lessonIndex: isNaN(li) ? 0 : li });
          }
        };
      });

      resultsEl.querySelectorAll('[data-action="copy-story-link"]').forEach((el) => {
        el.onclick = () => {
          const url = getAbsoluteStoryUrl(el.dataset.cp || '/library/');
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(url).then(() => {
              const span = el.querySelector('span');
              el.classList.add('is-copied');
              if (span) span.textContent = 'Copied!';
              setTimeout(() => {
                el.classList.remove('is-copied');
                if (span) span.textContent = 'Copy Link';
              }, 1800);
            }).catch(() => {});
          }
        };
      });

      resultsEl.querySelectorAll('[data-action="qr-story"]').forEach((el) => {
        el.onclick = () => {
          const uid = el.dataset.unit;
          const li = parseInt(el.dataset.li || '0', 10);
          const title = el.dataset.title || '';
          if (uid) openReadingShareModal(uid, isNaN(li) ? 0 : li, title);
        };
      });
    };

    container.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.onclick = () => {
        const nextMode = btn.dataset.mode === 'timeline' ? 'timeline' : 'shelves';
        if (viewState.mode === nextMode) return;
        viewState.mode = nextMode;
        if (!isKs2Locked) savePrefs({ mode: viewState.mode, ks: viewState.ks });
        container.querySelectorAll('[data-mode]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.mode === viewState.mode);
        });
        updateResults();
      };
    });

    container.querySelectorAll('[data-ks]').forEach((btn) => {
      btn.onclick = () => {
        if (isKs2Locked) return;
        const nextKs = btn.dataset.ks || 'all';
        viewState.ks = nextKs;
        savePrefs({ mode: viewState.mode, ks: viewState.ks });
        container.querySelectorAll('[data-ks]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.ks === viewState.ks);
        });
        updateResults();
      };
    });

    if (searchEl) {
      let debounce = null;
      searchEl.oninput = () => {
        if (debounce) clearTimeout(debounce);
        debounce = setTimeout(() => {
          viewState.query = searchEl.value || '';
          updateResults();
        }, 90);
      };
    }

    if (eraSelect) {
      eraSelect.onchange = () => {
        viewState.era = eraSelect.value || 'all';
        updateResults();
      };
    }

    if (voiceSelect) {
      voiceSelect.onchange = () => {
        viewState.voice = voiceSelect.value || 'all';
        updateResults();
      };
    }

    bindResultActions();
  }

  renderShell();
}
