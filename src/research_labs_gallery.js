/**
 * Dedicated "Research Labs" Global Hub Gallery
 *
 * Flagship disciplinary investigation studio showcasing "Catch the AI" primary-source
 * claim audits across KS3 and GCSE units, with Key Stage / unit / search filters,
 * live localStorage completion tracking, and extensible architecture for future labs.
 */

import './research_labs_gallery.css';
import { isUnitAllowedForSchool } from './engine/school_config.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import { isKs2PortalSession, hasOnlyKs2PinnedUnits } from './utils/ks2_mode.js';

const STORAGE_PREFIX = 'hh_cai_completed_v1_';
let casesCachePromise = null;

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCompletionRecord(caseId) {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${caseId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.score === 'number' && typeof parsed.total === 'number') {
      return parsed;
    }
  } catch (_) {}
  return null;
}

async function fetchCasesDb() {
  if (!casesCachePromise) {
    casesCachePromise = fetch('/data/catch_the_ai_cases.json').then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading Research Labs database`);
      return res.json();
    });
  }
  return casesCachePromise;
}

export async function renderResearchLabsGallery(options = {}) {
  const container = document.getElementById('main-content');
  if (!container) return;

  // KS2 Safeguarding Fence (when Staff Mode is OFF)
  if (!isStaffModeActive() && (isKs2PortalSession() || hasOnlyKs2PinnedUnits())) {
    if (typeof window.switchView === 'function') {
      window.switchView('dashboard', null, false);
      return;
    }
  }

  container.innerHTML = `
    <section class="hh-rlab-page">
      <div class="hh-rlab-loading">
        <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
        <span>Loading Research Labs archive…</span>
      </div>
    </section>
  `;

  let db;
  try {
    db = await fetchCasesDb();
  } catch (err) {
    console.error('[ResearchLabs] Failed to load cases:', err);
    container.innerHTML = `
      <section class="hh-rlab-page">
        <div class="hh-rlab-empty">
          <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
          <h3>Unable to load Research Labs</h3>
          <p>Please check your connection and try again.</p>
          <button type="button" class="hh-rlab-btn-primary" onclick="window.switchView && window.switchView('dashboard')">
            Return to Dashboard
          </button>
        </div>
      </section>
    `;
    return;
  }

  const allCases = (Array.isArray(db?.cases) ? db.cases : []).filter((c) => {
    if (!c || !c.id) return false;
    return isUnitAllowedForSchool(c.unitId);
  });

  const filterState = {
    stage: String(options.stage || 'all').toUpperCase() === 'KS3'
      ? 'KS3'
      : String(options.stage || 'all').toUpperCase() === 'GCSE'
        ? 'GCSE'
        : 'ALL',
    unitId: options.unitId || 'ALL',
    query: '',
  };

  const renderView = () => {
    const completedCount = allCases.filter((c) => Boolean(getCompletionRecord(c.id))).length;
    const ks3Count = allCases.filter((c) => String(c.keyStage || '').toUpperCase() === 'KS3').length;
    const gcseCount = allCases.filter((c) => String(c.keyStage || '').toUpperCase() === 'GCSE').length;

    // Build unique units list respecting stage filter
    const stagePool = allCases.filter((c) => {
      if (filterState.stage === 'ALL') return true;
      return String(c.keyStage || '').toUpperCase() === filterState.stage;
    });

    const unitMap = new Map();
    for (const c of stagePool) {
      if (!unitMap.has(c.unitId)) {
        unitMap.set(c.unitId, {
          unitId: c.unitId,
          label: c.unitLabel || c.unitId,
          count: 0,
        });
      }
      unitMap.get(c.unitId).count += 1;
    }
    const unitOptions = Array.from(unitMap.values()).sort((a, b) => a.label.localeCompare(b.label));
    if (filterState.unitId !== 'ALL' && !unitMap.has(filterState.unitId)) {
      filterState.unitId = 'ALL';
    }

    const q = filterState.query.trim().toLowerCase();
    const filtered = stagePool.filter((c) => {
      if (filterState.unitId !== 'ALL' && c.unitId !== filterState.unitId) return false;
      if (!q) return true;
      const hay = `${c.title || ''} ${c.unitLabel || ''} ${c.lessonLabel || ''} ${c.examLink || ''}`.toLowerCase();
      return hay.includes(q);
    });

    const cardsHtml = filtered.length
      ? filtered
          .map((c) => {
            const rec = getCompletionRecord(c.id);
            const isSolemn = Boolean(c.isSolemn);
            const stageTag = String(c.keyStage || 'KS3').toUpperCase();
            const claimCount = Array.isArray(c.sentences) ? c.sentences.length : 4;
            const sourceCount = Array.isArray(c.sourceUids) ? c.sourceUids.length : 5;
            return `
              <article class="hh-rlab-card ${isSolemn ? 'is-solemn' : ''} ${rec ? 'is-completed' : ''}">
                <div class="hh-rlab-card-top">
                  <div class="hh-rlab-card-badges">
                    <span class="hh-rlab-stage-pill ${stageTag === 'GCSE' ? 'is-gcse' : 'is-ks3'}">${escHtml(stageTag)}</span>
                    <span class="hh-rlab-unit-pill">${escHtml(c.unitLabel || c.unitId)}</span>
                  </div>
                  ${
                    rec
                      ? `<span class="hh-rlab-done-pill" title="Best recorded audit score">
                           <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                           ${rec.score}/${rec.total} Audited
                         </span>`
                      : ''
                  }
                </div>

                <h3 class="hh-rlab-card-title">${escHtml(c.title)}</h3>

                ${
                  c.lessonLabel
                    ? `<p class="hh-rlab-card-lesson">
                         <i class="fa-solid fa-book-open" aria-hidden="true"></i>
                         ${escHtml(c.lessonLabel)}
                       </p>`
                    : ''
                }

                ${
                  c.examLink
                    ? `<p class="hh-rlab-card-link">${escHtml(c.examLink)}</p>`
                    : ''
                }

                <div class="hh-rlab-card-footer">
                  <span class="hh-rlab-card-meta">
                    <i class="fa-solid ${isSolemn ? 'fa-scale-balanced' : 'fa-user-secret'}" aria-hidden="true"></i>
                    ${claimCount} Claims · ${sourceCount} Sources
                  </span>
                  <button
                    type="button"
                    class="hh-rlab-launch-btn"
                    data-rlab-launch="${escHtml(c.id)}"
                    data-rlab-unit="${escHtml(c.unitId)}"
                  >
                    ${rec ? 'Audit Again' : 'Launch Lab'}
                    <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                  </button>
                </div>
              </article>
            `;
          })
          .join('')
      : `
        <div class="hh-rlab-empty">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <h3>No Research Lab cases match your filter</h3>
          <p>Try clearing your search or switching Key Stage.</p>
          <button type="button" class="hh-rlab-btn-secondary" data-rlab-clear-filters>
            Reset Filters
          </button>
        </div>
      `;

    container.innerHTML = `
      <section class="hh-rlab-page" aria-labelledby="hh-rlab-hero-title">
        <header class="hh-rlab-hero">
          <div class="hh-rlab-hero-inner">
            <div class="hh-rlab-kicker-row">
              <span class="hh-rlab-kicker">
                <i class="fa-solid fa-flask-vial" aria-hidden="true"></i>
                Research Labs · Historical Investigation Studio
              </span>
              <span class="hh-rlab-progress-badge">
                <i class="fa-solid fa-award" aria-hidden="true"></i>
                ${completedCount} / ${allCases.length} Audits Completed
              </span>
            </div>
            <h1 id="hh-rlab-hero-title" class="hh-rlab-hero-title">
              Catch the AI: Primary Source Fact-Check Labs
            </h1>
            <p class="hh-rlab-hero-sub">
              Put AI-generated history on trial. Cross-check every claim against real archival evidence,
              catch <strong>Fact Slips</strong>, <strong>Too Sweeping</strong> generalisations, and
              <strong>Missing Voices</strong>, and cite the exact sources that prove your verdict.
            </p>
          </div>
        </header>

        <div class="hh-rlab-controls" role="region" aria-label="Filter Research Labs">
          <div class="hh-rlab-stage-tabs" role="group" aria-label="Filter by Key Stage">
            <button type="button" class="hh-rlab-stage-tab ${filterState.stage === 'ALL' ? 'is-active' : ''}" data-rlab-stage="ALL">
              All Labs <span class="hh-rlab-count">${allCases.length}</span>
            </button>
            <button type="button" class="hh-rlab-stage-tab ${filterState.stage === 'KS3' ? 'is-active' : ''}" data-rlab-stage="KS3">
              KS3 <span class="hh-rlab-count">${ks3Count}</span>
            </button>
            <button type="button" class="hh-rlab-stage-tab ${filterState.stage === 'GCSE' ? 'is-active' : ''}" data-rlab-stage="GCSE">
              GCSE <span class="hh-rlab-count">${gcseCount}</span>
            </button>
          </div>

          <div class="hh-rlab-filter-inputs">
            <select class="hh-rlab-select" data-rlab-unit-select aria-label="Filter by History Unit">
              <option value="ALL">All Units (${unitOptions.length})</option>
              ${unitOptions
                .map(
                  (u) =>
                    `<option value="${escHtml(u.unitId)}" ${filterState.unitId === u.unitId ? 'selected' : ''}>${escHtml(u.label)} (${u.count})</option>`,
                )
                .join('')}
            </select>

            <div class="hh-rlab-search-wrap">
              <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <input
                type="search"
                class="hh-rlab-search"
                data-rlab-search
                value="${escHtml(filterState.query)}"
                placeholder="Search topic, enquiry, or unit…"
                aria-label="Search Research Lab cases"
              />
            </div>
          </div>
        </div>

        <div class="hh-rlab-grid">
          ${cardsHtml}
        </div>
      </section>
    `;

    // Bind events
    container.querySelectorAll('[data-rlab-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterState.stage = btn.dataset.rlabStage || 'ALL';
        renderView();
      });
    });

    const unitSelect = container.querySelector('[data-rlab-unit-select]');
    if (unitSelect) {
      unitSelect.addEventListener('change', () => {
        filterState.unitId = unitSelect.value || 'ALL';
        renderView();
      });
    }

    const searchInput = container.querySelector('[data-rlab-search]');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        filterState.query = e.target.value || '';
        const pos = e.target.selectionStart ?? filterState.query.length;
        renderView();
        const nextInput = container.querySelector('[data-rlab-search]');
        if (nextInput) {
          nextInput.focus();
          try {
            nextInput.setSelectionRange(pos, pos);
          } catch (_) {}
        }
      });
    }

    const clearBtn = container.querySelector('[data-rlab-clear-filters]');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        filterState.stage = 'ALL';
        filterState.unitId = 'ALL';
        filterState.query = '';
        renderView();
      });
    }

    container.querySelectorAll('[data-rlab-launch]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const caseId = btn.dataset.rlabLaunch;
        const unitId = btn.dataset.rlabUnit || '';
        const { openCatchTheAiCase } = await import('./catch_the_ai_modal.js');
        await openCatchTheAiCase(caseId, { unitId });
        const dlg = document.getElementById('hh-catch-the-ai-dialog');
        if (dlg) {
          dlg.addEventListener(
            'close',
            () => {
              renderView();
            },
            { once: true },
          );
        }
      });
    });
  };

  renderView();
}
