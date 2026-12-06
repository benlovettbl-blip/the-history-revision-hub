/**
 * Dedicated "Research Labs" Global Hub Gallery
 *
 * Flagship disciplinary investigation studio showcasing:
 *  - Lab 1: Evidence Audit (AI fact-checking against primary sources)
 *  - Lab 2: The Historian's Cut (Why historians disagree using the same archive)
 */

import './research_labs_gallery.css';
import { isUnitAllowedForSchool } from './engine/school_config.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import { isKs2PortalSession, hasOnlyKs2PinnedUnits } from './utils/ks2_mode.js';
import { shareResearchLabCase } from './engine/share_utils.js';

const CAI_STORAGE_PREFIX = 'hh_cai_completed_v1_';
const HCUT_STORAGE_PREFIX = 'hh_hcut_completed_v1_';
let casesCachePromise = null;
let hcutCachePromise = null;

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCompletionRecord(caseId, prefix = CAI_STORAGE_PREFIX) {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(`${prefix}${caseId}`);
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
    casesCachePromise = fetch('/data/catch_the_ai_cases.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading Evidence Audit database`);
        return res.json();
      })
      .catch((err) => {
        casesCachePromise = null;
        throw err;
      });
  }
  return casesCachePromise;
}

async function fetchHistoriansCutDb() {
  if (!hcutCachePromise) {
    hcutCachePromise = fetch('/data/historians_cut_cases.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading Historian's Cut database`);
        return res.json();
      })
      .catch((err) => {
        hcutCachePromise = null;
        throw err;
      });
  }
  return hcutCachePromise;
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

  const [caiResult, hcutResult] = await Promise.allSettled([
    fetchCasesDb(),
    fetchHistoriansCutDb(),
  ]);

  if (caiResult.status === 'rejected' && hcutResult.status === 'rejected') {
    console.error('[ResearchLabs] Failed to load cases:', caiResult.reason, hcutResult.reason);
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

  const db = caiResult.status === 'fulfilled' ? caiResult.value : { cases: [] };
  const hcutDb = hcutResult.status === 'fulfilled' ? hcutResult.value : { cases: [] };

  const allCases = (Array.isArray(db?.cases) ? db.cases : []).filter((c) => {
    if (!c || !c.id) return false;
    return isUnitAllowedForSchool(c.unitId);
  });

  const allHcutCases = (Array.isArray(hcutDb?.cases) ? hcutDb.cases : []).filter((c) => {
    if (!c || !c.id) return false;
    return isUnitAllowedForSchool(c.unitId);
  });

  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null;
  const requestedLabRaw = String(options.lab || urlParams?.get('lab') || '').trim().toLowerCase();
  const requestedCaseId = String(
    options.caseId || options.case || urlParams?.get('case') || '',
  ).trim();

  const matchedHcut = requestedCaseId ? allHcutCases.find((c) => c.id === requestedCaseId) : null;
  const matchedAudit = requestedCaseId ? allCases.find((c) => c.id === requestedCaseId) : null;

  const initialLab = matchedHcut
    ? 'hcut'
    : matchedAudit
      ? 'audit'
      : requestedLabRaw === 'historians-cut' ||
          requestedLabRaw === 'historians_cut' ||
          requestedLabRaw === 'hcut'
        ? 'hcut'
        : 'audit';
  const filterState = {
    activeLab: initialLab,
    stage: String(options.stage || 'all').toUpperCase() === 'KS3'
      ? 'KS3'
      : String(options.stage || 'all').toUpperCase() === 'GCSE'
        ? 'GCSE'
        : 'ALL',
    unitId: options.unitId || 'ALL',
    query: '',
  };

  const renderView = () => {
    const isHcutTab = filterState.activeLab === 'hcut';
    const auditCompletedCount = allCases.filter((c) => Boolean(getCompletionRecord(c.id, CAI_STORAGE_PREFIX))).length;
    const hcutCompletedCount = allHcutCases.filter((c) => Boolean(getCompletionRecord(c.id, HCUT_STORAGE_PREFIX))).length;

    const activePool = isHcutTab ? allHcutCases : allCases;
    const ks3Count = activePool.filter((c) => String(c.keyStage || '').toUpperCase() === 'KS3').length;
    const gcseCount = activePool.filter((c) => String(c.keyStage || '').toUpperCase() === 'GCSE').length;

    // Build unique units list respecting stage filter
    const stagePool = activePool.filter((c) => {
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
      const hay = `${c.title || ''} ${c.unitLabel || ''} ${c.lessonLabel || ''} ${c.examLink || ''} ${c.viewA?.heading || ''} ${c.viewB?.heading || ''}`.toLowerCase();
      return hay.includes(q);
    });

    const cardsHtml = isHcutTab
      ? filtered.length
        ? filtered
            .map((c) => {
              const rec = getCompletionRecord(c.id, HCUT_STORAGE_PREFIX);
              const isSolemn = Boolean(c.isSolemn);
              const stageTag = String(c.keyStage || 'KS3').toUpperCase();
              const sourceCount = Array.isArray(c.sourceUids) ? c.sourceUids.length : 5;
              return `
                <article class="hh-rlab-card hh-rlab-hcut-card ${isSolemn ? 'is-solemn' : ''} ${rec ? 'is-completed' : ''}">
                  <div class="hh-rlab-card-top">
                    <div class="hh-rlab-card-badges">
                      <span class="hh-rlab-stage-pill ${stageTag === 'GCSE' ? 'is-gcse' : 'is-ks3'}">${escHtml(stageTag)}</span>
                      <span class="hh-rlab-unit-pill">${escHtml(c.unitLabel || c.unitId)}</span>
                    </div>
                    ${
                      rec
                        ? `<span class="hh-rlab-done-pill" title="Best recorded archive sort score">
                             <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                             ${rec.score}/${rec.total} Sorted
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

                  <div class="hh-rlab-hcut-vs">
                    <div class="hh-rlab-vs-side is-a">
                      <span class="hh-rlab-vs-tag">View A</span>
                      <strong>${escHtml(c.viewA?.heading || '')}</strong>
                    </div>
                    <div class="hh-rlab-vs-side is-b">
                      <span class="hh-rlab-vs-tag">View B</span>
                      <strong>${escHtml(c.viewB?.heading || '')}</strong>
                    </div>
                  </div>

                  ${c.examLink ? `<p class="hh-rlab-card-link">${escHtml(c.examLink)}</p>` : ''}

                  <div class="hh-rlab-card-footer">
                    <span class="hh-rlab-card-meta">
                      <i class="fa-solid fa-scissors" aria-hidden="true"></i>
                      2 Views · ${sourceCount} Sources
                    </span>
                    <div class="hh-rlab-card-actions">
                      <button
                        type="button"
                        class="hh-rlab-share-btn"
                        data-icon-only="1"
                        data-rlab-share-lab="historians-cut"
                        data-rlab-share-case="${escHtml(c.id)}"
                        data-rlab-share-title="${escHtml(c.title)}"
                        title="Copy direct link to this task"
                        aria-label="Copy direct link to ${escHtml(c.title)}"
                      >
                        <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
                      </button>
                      <button
                        type="button"
                        class="hh-rlab-launch-btn"
                        data-rlab-launch-hcut="${escHtml(c.id)}"
                        data-rlab-unit="${escHtml(c.unitId)}"
                      >
                        ${rec ? 'Re-open Cut' : "Launch Historian's Cut"}
                        <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')
        : `
          <div class="hh-rlab-empty">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <h3>No Historian's Cut cases match your filter</h3>
            <p>Try clearing your search or switching Key Stage.</p>
            <button type="button" class="hh-rlab-btn-secondary" data-rlab-clear-filters>
              Reset Filters
            </button>
          </div>
        `
      : filtered.length
        ? filtered
            .map((c) => {
              const rec = getCompletionRecord(c.id, CAI_STORAGE_PREFIX);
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
                      <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
                      ${claimCount} Claims · ${sourceCount} Sources
                    </span>
                    <div class="hh-rlab-card-actions">
                      <button
                        type="button"
                        class="hh-rlab-share-btn"
                        data-icon-only="1"
                        data-rlab-share-lab="evidence-audit"
                        data-rlab-share-case="${escHtml(c.id)}"
                        data-rlab-share-title="${escHtml(c.title)}"
                        title="Copy direct link to this task"
                        aria-label="Copy direct link to ${escHtml(c.title)}"
                      >
                        <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
                      </button>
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

    const heroTitle = isHcutTab ? "The Historian's Cut" : 'Evidence Audit';
    const heroSubtitle = isHcutTab
      ? `Reverse-engineer why two historians using the <strong>exact same archive</strong> still write different accounts. Sort what each historian puts front and centre, pinpoint the root of their disagreement, and test your verdict against counter-evidence.`
      : `Put AI-generated history on trial against primary sources. Cross-check every claim against real archival evidence — decide whether each claim is <strong>Supported</strong>, <strong>Contradicted</strong>, <strong>Overstated</strong>, or <strong>Beyond the Archive</strong>, and cite the exact sources that prove your verdict.`;
    const heroProgress = isHcutTab
      ? `${hcutCompletedCount} / ${allHcutCases.length} Investigations Completed`
      : `${auditCompletedCount} / ${allCases.length} Audits Completed`;

    const hcutIntroBanner = isHcutTab
      ? `
        <div class="hh-rlab-hcut-intro">
          <i class="fa-solid fa-scissors" aria-hidden="true"></i>
          <div>
            <strong>How The Historian's Cut works (3 steps):</strong>
            1. Assign each primary source to View A, View B, or Both &nbsp;·&nbsp;
            2. Spot why the two historians disagree (without falling for the "just biased" trap) &nbsp;·&nbsp;
            3. Pick your verdict and choose the strongest counter-evidence.
          </div>
        </div>
      `
      : '';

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
                ${heroProgress}
              </span>
            </div>
            <h1 id="hh-rlab-hero-title" class="hh-rlab-hero-title">
              ${heroTitle}
            </h1>
            <p class="hh-rlab-hero-sub">
              ${heroSubtitle}
            </p>
          </div>
        </header>

        <div class="hh-rlab-lab-tabs" role="tablist" aria-label="Choose a Research Lab">
          <button
            type="button"
            role="tab"
            class="hh-rlab-lab-tab ${!isHcutTab ? 'is-active' : ''}"
            aria-selected="${!isHcutTab}"
            data-rlab-tab="audit"
          >
            <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
            <span>Evidence Audit</span>
            <span class="hh-rlab-lab-badge">${allCases.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            class="hh-rlab-lab-tab ${isHcutTab ? 'is-active' : ''}"
            aria-selected="${isHcutTab}"
            data-rlab-tab="hcut"
          >
            <i class="fa-solid fa-scissors" aria-hidden="true"></i>
            <span>The Historian's Cut</span>
            <span class="hh-rlab-lab-badge is-pilot">Pilot · ${allHcutCases.length}</span>
          </button>
        </div>

        ${hcutIntroBanner}

        <div class="hh-rlab-controls" role="region" aria-label="Filter Research Labs">
          <div class="hh-rlab-stage-tabs" role="group" aria-label="Filter by Key Stage">
            <button type="button" class="hh-rlab-stage-tab ${filterState.stage === 'ALL' ? 'is-active' : ''}" data-rlab-stage="ALL">
              All Labs <span class="hh-rlab-count">${activePool.length}</span>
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
    container.querySelectorAll('[data-rlab-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLab = btn.dataset.rlabTab === 'hcut' ? 'hcut' : 'audit';
        if (nextLab !== filterState.activeLab) {
          filterState.activeLab = nextLab;
          filterState.unitId = 'ALL';
          filterState.stage = 'ALL';
          filterState.query = '';
          const labSlug = nextLab === 'hcut' ? 'historians-cut' : 'evidence-audit';
          if (typeof document !== 'undefined') {
            document.title =
              nextLab === 'hcut'
                ? "Research Labs — The Historian's Cut | The History Revision Hub"
                : 'Research Labs — Evidence Audit | The History Revision Hub';
          }
          if (typeof window !== 'undefined' && window.history?.replaceState) {
            try {
              const tabUrl = new URL('/', window.location.origin);
              tabUrl.searchParams.set('view', 'research-labs');
              tabUrl.searchParams.set('lab', labSlug);
              window.history.replaceState(
                { ...(window.history.state || {}), hhNav: true, view: 'research-labs', opts: { lab: labSlug } },
                '',
                tabUrl.pathname + tabUrl.search + tabUrl.hash,
              );
            } catch (_) {}
          }
          renderView();
        }
      });
    });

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

    container.querySelectorAll('[data-rlab-share-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        shareResearchLabCase({
          lab: btn.dataset.rlabShareLab || 'evidence-audit',
          caseId: btn.dataset.rlabShareCase || '',
          title: btn.dataset.rlabShareTitle || '',
          btnEl: btn,
        });
      });
    });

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

    container.querySelectorAll('[data-rlab-launch-hcut]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const caseId = btn.dataset.rlabLaunchHcut;
        const unitId = btn.dataset.rlabUnit || '';
        const { openHistoriansCutCase } = await import('./historians_cut_modal.js');
        await openHistoriansCutCase(caseId, { unitId });
        const dlg = document.getElementById('hh-historians-cut-dialog');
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

  if (requestedCaseId) {
    if (filterState.activeLab === 'hcut') {
      const { openHistoriansCutCase } = await import('./historians_cut_modal.js');
      await openHistoriansCutCase(requestedCaseId, {
        unitId: matchedHcut?.unitId || '',
        fromUrlBoot: true,
      });
      const dlg = document.getElementById('hh-historians-cut-dialog');
      if (dlg) {
        dlg.addEventListener('close', () => renderView(), { once: true });
      }
    } else {
      const { openCatchTheAiCase } = await import('./catch_the_ai_modal.js');
      await openCatchTheAiCase(requestedCaseId, {
        unitId: matchedAudit?.unitId || '',
        fromUrlBoot: true,
      });
      const dlg = document.getElementById('hh-catch-the-ai-dialog');
      if (dlg) {
        dlg.addEventListener('close', () => renderView(), { once: true });
      }
    }
  }
}
