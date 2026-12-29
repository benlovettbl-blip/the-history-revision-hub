/**
 * Dedicated "Research Labs" Global Hub Gallery
 *
 * Flagship disciplinary investigation studio showcasing:
 *  - Lab 1: Evidence Audit (AI fact-checking against primary sources)
 *  - Lab 2: The Historian's Cut (Why historians disagree using the same archive)
 */

import './research_labs_gallery.css';
import { getAssetUrl } from './engine/assets.js';
import { isUnitAllowedForSchool, isEscapeRoomsEnabledForSchool } from './engine/school_config.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import { isKs2PortalSession, hasOnlyKs2PinnedUnits } from './utils/ks2_mode.js';
import { isKs1PortalSession, hasOnlyKs1PinnedUnits } from './utils/ks1_mode.js';
import { ESCAPE_ROOMS_CATALOG } from './data/escape_rooms_catalog.js';
import { copyEscapeRoomShareLink } from './escape_rooms_gallery.js';
import { shareResearchLabCase } from './engine/share_utils.js';
import {
  LAB_CHANGELOG_NOTES,
  NEXT_EXPERIMENT_PROPOSALS,
  fetchLabPublicStats,
  fetchLabStaffSummary,
  getSavedExperimentVote,
  isLabFeedbackAllowed,
  renderLabFeedbackStripHtml,
  bindLabFeedbackContainer,
  submitLabVote,
} from './engine/lab_feedback_widget.js';
import {
  RESEARCH_LAB_STAGES,
  RESEARCH_LAB_STAGE_MAP,
  RESEARCH_LABS_REGISTRY,
  RESEARCH_LABS_HUB_SEO,
  getResearchLabByTabId,
  getResearchLabCleanPath,
} from './data/research_labs_registry.js';
import { hasVerifiedStaffSession, getStaffSyncAuthHeader } from './engine/staff_auth.js';
import {
  CAUSAL_BRIDGE_PILOT_COURSES,
  CAUSAL_BRIDGE_ALL_GCSE_UNITS,
} from './engine/causal_bridge_engine.js';

const CAI_STORAGE_PREFIX = 'hh_cai_completed_v1_';
const HCUT_STORAGE_PREFIX = 'hh_hcut_completed_v1_';
const XARCH_STORAGE_PREFIX = 'hh_xarch_explored_v1_';
const CBRIDGE_STORAGE_PREFIX = 'hh_cbridge_completed_v1_';

function getCbridgeCompletedCountForUnit(unitId) {
  try {
    if (typeof localStorage === 'undefined' || !unitId) return 0;
    const prefix = `${CBRIDGE_STORAGE_PREFIX}${unitId}::`;
    let count = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix)) count += 1;
    }
    return count;
  } catch (_) {
    return 0;
  }
}
const XARCH_PAGE_SIZE = 24;
const SOLEMN_UNITS = new Set([
  'the_shoah',
  'great_war_part2',
  'cme_new',
  'australia',
  'american_west',
]);
let casesCachePromise = null;
let hcutCachePromise = null;
let xarchModulePromise = null;

function getXarchModule() {
  if (!xarchModulePromise) {
    xarchModulePromise = import('./cross_archive_modal.js');
  }
  return xarchModulePromise;
}

function getXarchExploredCountLocal() {
  try {
    if (typeof localStorage === 'undefined') return 0;
    const uniquePairs = new Set();
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(XARCH_STORAGE_PREFIX)) continue;
      const anchorUid = key.slice(XARCH_STORAGE_PREFIX.length);
      try {
        const parsed = JSON.parse(localStorage.getItem(key) || '{}');
        const pairs = Array.isArray(parsed?.pairs) ? parsed.pairs : [];
        if (pairs.length === 0) {
          uniquePairs.add(anchorUid);
        } else {
          for (const targetUid of pairs) {
            uniquePairs.add([anchorUid, targetUid].sort().join('<>'));
          }
        }
      } catch (_) {}
    }
    return uniquePairs.size;
  } catch (_) {
    return 0;
  }
}

function isXarchSourceExploredLocal(uid) {
  try {
    if (typeof localStorage === 'undefined' || !uid) return false;
    return Boolean(localStorage.getItem(`${XARCH_STORAGE_PREFIX}${uid}`));
  } catch (_) {
    return false;
  }
}

function cleanXarchTitle(raw) {
  return String(raw || '')
    .replace(/^(?:Source|Reference\s+Map|Map|Diagram)\s+[A-G]\s*[:\-–—]?\s*/i, '')
    .trim();
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderStageBadgeHtml(stageId, countLabel = '') {
  const st = RESEARCH_LAB_STAGE_MAP[stageId] || RESEARCH_LAB_STAGES[0];
  const suffix = countLabel ? ` · ${countLabel}` : '';
  return `<span class="hh-rlab-lab-badge ${escHtml(st.badgeClass)}" title="${escHtml(st.summary)}">Stage ${st.stepNum} · ${escHtml(st.label)}${escHtml(suffix)}</span>`;
}

function renderTabStageDotHtml(stageId) {
  const st = RESEARCH_LAB_STAGE_MAP[stageId] || RESEARCH_LAB_STAGES[0];
  return `<span class="hh-rlab-tab-dot ${escHtml(st.badgeClass)}" title="Stage ${st.stepNum} · ${escHtml(st.label)}: ${escHtml(st.summary)}" aria-hidden="true"></span>`;
}

function renderOverviewStagePillHtml(stageId) {
  const st = RESEARCH_LAB_STAGE_MAP[stageId] || RESEARCH_LAB_STAGES[0];
  return `<span class="hh-rlab-stage-chip ${escHtml(st.badgeClass)}" title="Stage ${st.stepNum} · ${escHtml(st.label)}: ${escHtml(st.summary)}"><span class="hh-rlab-chip-dot" aria-hidden="true"></span>${escHtml(st.shortLabel)}</span>`;
}

function renderReviewFlagHtml(reviewFlag, compact = false) {
  if (!reviewFlag) return '';
  const text = compact ? reviewFlag.shortLabel || reviewFlag.label : reviewFlag.label;
  return `<span class="hh-rlab-lab-badge ${escHtml(reviewFlag.cssClass || 'is-review')}">${escHtml(text)}</span>`;
}

function renderResearchLogDrawerHtml(labMeta, { compact = false } = {}) {
  if (!labMeta || !labMeta.researchLog) return '';
  const log = labMeta.researchLog;
  const stageObj = RESEARCH_LAB_STAGE_MAP[labMeta.stage] || RESEARCH_LAB_STAGES[0];
  const groundingHtml = (log.grounding || [])
    .map((item) => `<li>${escHtml(item)}</li>`)
    .join('');
  const evolutionHtml = (log.evolution || [])
    .map(
      (ev) => `
        <li>
          <span class="hh-rlab-evo-ver">${escHtml(ev.version)} · ${escHtml(ev.date)}</span>
          <span>${escHtml(ev.note)}</span>
        </li>
      `,
    )
    .join('');

  if (compact) {
    return `
      <details class="hh-rlab-card-research">
        <summary>
          <span><i class="fa-solid fa-book-open" aria-hidden="true"></i> Research &amp; Build Log</span>
          <span class="hh-rlab-research-hint">Why &amp; history</span>
        </summary>
        <div class="hh-rlab-card-research-body">
          <p class="hh-rlab-research-hypo"><strong>Why we built this:</strong> ${escHtml(log.hypothesis)}</p>
          ${
            groundingHtml
              ? `<div class="hh-rlab-research-block">
                   <strong>Research grounding</strong>
                   <ul>${groundingHtml}</ul>
                 </div>`
              : ''
          }
          ${
            evolutionHtml
              ? `<div class="hh-rlab-research-block">
                   <strong>Build history</strong>
                   <ul class="hh-rlab-evo-list">${evolutionHtml}</ul>
                 </div>`
              : ''
          }
        </div>
      </details>
    `;
  }

  return `
    <details class="hh-rlab-research-drawer">
      <summary>
        <span class="hh-rlab-notes-summary-left">
          <i class="fa-solid fa-microscope" aria-hidden="true"></i>
          <strong>Research &amp; Build Log: ${escHtml(labMeta.title)}</strong>
          ${renderStageBadgeHtml(labMeta.stage)}
        </span>
        <span class="hh-rlab-notes-hint">Read why &amp; version history</span>
      </summary>
      <div class="hh-rlab-research-drawer-body">
        <div class="hh-rlab-research-col">
          <h4>Why We Built This</h4>
          <p>${escHtml(log.hypothesis)}</p>
          <p class="hh-rlab-grad-rule"><strong>Graduation rule:</strong> ${escHtml(stageObj.graduationRule)}</p>
        </div>
        <div class="hh-rlab-research-col">
          <h4>Pedagogical &amp; Research Grounding</h4>
          <ul>${groundingHtml}</ul>
        </div>
        <div class="hh-rlab-research-col">
          <h4>Evolution Over Time</h4>
          <ul class="hh-rlab-evo-list">${evolutionHtml}</ul>
        </div>
      </div>
    </details>
  `;
}

function renderStaffTelemetryHtml(summaryData) {
  if (!summaryData || !summaryData.ok) {
    return '<p class="hh-rlab-staff-empty">Unable to load telemetry summary.</p>';
  }
  const byLabVerdict = summaryData.byLabVerdict || {};
  const byLabTags = summaryData.byLabTags || {};
  const byRole = summaryData.byRole || {};
  const byViewport = summaryData.byViewport || {};
  const topCases = Array.isArray(summaryData.topCases) ? summaryData.topCases : [];

  const verdictOrder = [
    ['works_well', 'Works well'],
    ['needs_tweaks', 'Needs tweaks'],
    ['unclear_what_to_do', 'Unclear'],
    ['not_right_for_class', 'Not right'],
  ];

  const labDisplayNames = {
    'lexicon-forge': 'Lexicon Forge (Spelling Game)',
    'evidence-audit': 'Evidence Audit',
    'historians-cut': "Historian's Cut",
    'cross-archive': 'Cross-Archive',
    'escape-rooms': 'Escape Rooms',
    'research-labs-hub': 'Research Labs Hub',
  };

  const labIds = Object.keys(byLabVerdict);
  const labRowsHtml =
    labIds.length > 0
      ? labIds
          .map((lid) => {
            const vMap = byLabVerdict[lid] || {};
            const total = Object.values(vMap).reduce((a, b) => a + Number(b || 0), 0);
            const verdictBadges = verdictOrder
              .map(([vk, vLabel]) => {
                const cnt = Number(vMap[vk] || 0);
                return cnt > 0 ? `<span class="hh-rlab-tele-pill">${escHtml(vLabel)}: ${cnt}</span>` : '';
              })
              .filter(Boolean)
              .join(' ');
            const extraLegacy = Object.entries(vMap)
              .filter(([k]) => !verdictOrder.some(([vk]) => vk === k))
              .map(([k, cnt]) => `<span class="hh-rlab-tele-pill">${escHtml(k)}: ${Number(cnt)}</span>`)
              .join(' ');
            const topTagList = Object.entries(byLabTags[lid] || {})
              .sort((a, b) => b[1] - a[1])
              .slice(0, 4)
              .map(([t, cnt]) => `${t.replace(/_/g, ' ')} (${cnt})`)
              .join(', ');
            return `
              <div class="hh-rlab-tele-card">
                <div class="hh-rlab-tele-head">
                  <strong>${escHtml(labDisplayNames[lid] || lid)}</strong>
                  <span>${total} signal${total === 1 ? '' : 's'}</span>
                </div>
                <div class="hh-rlab-tele-pills">${verdictBadges || extraLegacy || '<span class="hh-rlab-tele-muted">No verdicts yet</span>'}</div>
                ${topTagList ? `<p class="hh-rlab-tele-tags">Top tags: ${escHtml(topTagList)}</p>` : ''}
              </div>
            `;
          })
          .join('')
      : '<p class="hh-rlab-staff-empty">Zero tester signals logged in D1 yet.</p>';

  const formatBucket = (obj) =>
    Object.entries(obj)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `${k}: ${v}`)
      .join(' · ') || 'None yet';

  const topCasesHtml =
    topCases.length > 0
      ? `<ul class="hh-rlab-tele-cases">${topCases
          .slice(0, 10)
          .map(
            (c) =>
              `<li><code>${escHtml(c.labId)}</code> · <strong>${escHtml(c.caseId)}</strong> — ${escHtml(c.verdict)} (${Number(c.count)})</li>`,
          )
          .join('')}</ul>`
      : '<p class="hh-rlab-tele-muted">No case-level signals logged yet.</p>';

  return `
    <div class="hh-rlab-tele-meta-strip">
      <span><strong>Total signals:</strong> ${Number(summaryData.totalSignals || 0).toLocaleString()}</span>
      <span><strong>Roles:</strong> ${escHtml(formatBucket(byRole))}</span>
      <span><strong>Viewports:</strong> ${escHtml(formatBucket(byViewport))}</span>
    </div>
    <div class="hh-rlab-tele-grid">${labRowsHtml}</div>
    <div class="hh-rlab-tele-cases-wrap">
      <strong>Top Case Signals</strong>
      ${topCasesHtml}
    </div>
  `;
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

  // KS1 Safeguarding Fence (when Staff Mode is OFF)
  if (!isStaffModeActive() && (isKs1PortalSession() || hasOnlyKs1PinnedUnits())) {
    const { renderKs1SafeguardGate } = await import('./engine/ks1_study_views.js');
    renderKs1SafeguardGate(container, 'Research Labs');
    return;
  }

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

  const isKs2Fenced = Boolean(
    !isStaffModeActive() && (isKs2PortalSession() || hasOnlyKs2PinnedUnits()),
  );
  const escapeEnabled = isEscapeRoomsEnabledForSchool();
  const allowedPrototypes = escapeEnabled
    ? ESCAPE_ROOMS_CATALOG.filter(
        (item) =>
          (!isKs2Fenced || item.isKs2Safe) &&
          (isUnitAllowedForSchool(item.defaultUnitId) ||
            (Array.isArray(item.featuredUnits) && item.featuredUnits.some((u) => isUnitAllowedForSchool(u)))),
      )
    : [];
  const escapeRoomsList = allowedPrototypes.filter((item) => item.category === 'escape');

  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null;
  const requestedLabRaw = String(options.lab || urlParams?.get('lab') || '').trim().toLowerCase();
  const requestedCaseId = String(
    options.caseId || options.case || urlParams?.get('case') || '',
  ).trim();

  const matchedHcut = requestedCaseId ? allHcutCases.find((c) => c.id === requestedCaseId) : null;
  const matchedAudit = requestedCaseId ? allCases.find((c) => c.id === requestedCaseId) : null;
  const isCbridgeDeepLink =
    requestedLabRaw === 'causal-bridge' ||
    requestedLabRaw === 'causal_bridge' ||
    requestedLabRaw === 'cbridge' ||
    requestedLabRaw === 'causal-bridge-lab';
  const isXarchDeepLink =
    !isCbridgeDeepLink &&
    (requestedLabRaw === 'cross-archive' ||
      requestedLabRaw === 'cross_archive' ||
      requestedLabRaw === 'xarch' ||
      requestedLabRaw === 'cross-archive-explorer' ||
      (!matchedHcut && !matchedAudit && requestedCaseId.includes('::')));

  const initialLab = isKs2Fenced
    ? 'escape'
    : isCbridgeDeepLink
      ? 'cbridge'
      : isXarchDeepLink
        ? 'xarch'
      : matchedHcut
        ? 'hcut'
        : matchedAudit ||
            requestedLabRaw === 'evidence-audit' ||
            requestedLabRaw === 'evidence_audit' ||
            requestedLabRaw === 'audit'
          ? 'audit'
          : requestedLabRaw === 'historians-cut' ||
              requestedLabRaw === 'historians_cut' ||
              requestedLabRaw === 'hcut'
            ? 'hcut'
            : (requestedLabRaw === 'escape-rooms' ||
                  requestedLabRaw === 'escape_rooms' ||
                  requestedLabRaw === 'escape' ||
                  requestedLabRaw === 'missions') &&
                escapeRoomsList.length > 0
              ? 'escape'
              : 'overview';
  const filterState = {
    activeLab: initialLab,
    stage: String(options.stage || 'all').toUpperCase() === 'KS3'
      ? 'KS3'
      : String(options.stage || 'all').toUpperCase() === 'GCSE'
        ? 'GCSE'
        : 'ALL',
    unitId: options.unitId || 'ALL',
    theme: 'ALL',
    voice: 'ALL',
    query: '',
    cbridgeScope: 'pilot',
    xarchLimit: XARCH_PAGE_SIZE,
    xarchData: null,
    xarchLoading: false,
    xarchError: null,
  };

  let xarchFetchRequested = false;
  let liveLabStats = { totalSignals: 0, byLab: {}, votes: {} };
  let staffSummaryState = { loading: false, error: '', data: null };
  const feedbackAllowed = isLabFeedbackAllowed();

  const hydrateLiveLabStats = () => {
    const signalsBadge = container.querySelector('[data-rlab-signals-badge]');
    const signalsCountEl = container.querySelector('[data-rlab-signals-count]');
    const totalSignals = Number(liveLabStats?.totalSignals || 0);
    if (signalsBadge && signalsCountEl) {
      signalsBadge.hidden = totalSignals <= 0;
      if (totalSignals > 0) {
        signalsCountEl.textContent = `${totalSignals.toLocaleString()} tester signal${totalSignals === 1 ? '' : 's'} logged`;
      }
    }

    const ballotList = container.querySelector('[data-rlab-ballot-list]');
    if (!ballotList) return;
    const votes = liveLabStats?.votes || {};
    const totalVotes = NEXT_EXPERIMENT_PROPOSALS.reduce(
      (sum, p) => sum + Number(votes[p.id] || 0),
      0,
    );
    const savedVote = getSavedExperimentVote();
    ballotList.querySelectorAll('[data-rlab-ballot-card]').forEach((card) => {
      const pid = card.dataset.rlabBallotCard;
      const count = Number(votes[pid] || 0);
      const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
      const countEl = card.querySelector('[data-rlab-vote-count]');
      const fillEl = card.querySelector('[data-rlab-vote-fill]');
      const btnEl = card.querySelector('[data-rlab-vote-proposal]');
      if (countEl) {
        countEl.textContent =
          totalVotes > 0 ? `${count.toLocaleString()} (${pct}%)` : `${count.toLocaleString()} votes`;
      }
      if (fillEl) {
        fillEl.style.width = `${pct}%`;
      }
      const isPicked = savedVote === pid;
      card.classList.toggle('is-voted', isPicked);
      if (btnEl) {
        btnEl.setAttribute('aria-pressed', isPicked ? 'true' : 'false');
        btnEl.disabled = Boolean(savedVote);
        btnEl.innerHTML = isPicked
          ? '<i class="fa-solid fa-check" aria-hidden="true"></i><span>Voted</span>'
          : '<i class="fa-solid fa-thumbs-up" aria-hidden="true"></i><span>Vote Next</span>';
      }
    });
  };

  if (feedbackAllowed) {
    fetchLabPublicStats()
      .then((stats) => {
        if (stats) {
          liveLabStats = stats;
          hydrateLiveLabStats();
        }
      })
      .catch(() => {});
  }

  const ensureXarchLoaded = () => {
    if (filterState.xarchData || filterState.xarchLoading || xarchFetchRequested) return;
    xarchFetchRequested = true;
    filterState.xarchLoading = true;
    filterState.xarchError = null;
    getXarchModule()
      .then((mod) => mod.fetchCrossArchiveIndex())
      .then((data) => {
        filterState.xarchData = data;
        filterState.xarchLoading = false;
        filterState.xarchError = null;
        if (filterState.activeLab === 'xarch') renderView();
      })
      .catch((err) => {
        console.error('[ResearchLabs] Failed to load Cross-Archive index:', err);
        filterState.xarchLoading = false;
        filterState.xarchError = err?.message || 'Unable to load Cross-Archive index';
        xarchFetchRequested = false;
        if (filterState.activeLab === 'xarch') renderView();
      });
  };

  const renderView = () => {
    const isOverviewTab = filterState.activeLab === 'overview';
    const isHcutTab = filterState.activeLab === 'hcut';
    const isXarchTab = filterState.activeLab === 'xarch';
    const isEscapeTab = filterState.activeLab === 'escape';
    const isCbridgeTab = filterState.activeLab === 'cbridge';
    if (isXarchTab && !filterState.xarchData && !filterState.xarchLoading && !filterState.xarchError) {
      ensureXarchLoaded();
    }

    const cbridgePoolRaw =
      filterState.cbridgeScope === 'all' ? CAUSAL_BRIDGE_ALL_GCSE_UNITS : CAUSAL_BRIDGE_PILOT_COURSES;
    const cbridgePool = cbridgePoolRaw
      .filter((u) => isUnitAllowedForSchool(u.unitId))
      .map((u) => ({
        ...u,
        keyStage: 'GCSE',
        unitLabel: u.title,
      }));

    const auditCompletedCount = allCases.filter((c) => Boolean(getCompletionRecord(c.id, CAI_STORAGE_PREFIX))).length;
    const hcutCompletedCount = allHcutCases.filter((c) => Boolean(getCompletionRecord(c.id, HCUT_STORAGE_PREFIX))).length;
    const xarchExploredCount = getXarchExploredCountLocal();
    const xarchSources = filterState.xarchData?.sources || [];
    const xarchTax = filterState.xarchData?.voiceTaxonomy || {};
    const xarchUnitsMeta = filterState.xarchData?.units || {};

    const activePool = isXarchTab
      ? xarchSources
      : isHcutTab
        ? allHcutCases
        : isCbridgeTab
          ? cbridgePool
          : allCases;
    const ks3Count = activePool.filter((c) => String(c.keyStage || c.ks || '').toUpperCase() === 'KS3').length;
    const gcseCount = activePool.filter((c) => String(c.keyStage || c.ks || '').toUpperCase() === 'GCSE').length;

    // Build unique units list respecting stage filter
    const stagePool = activePool.filter((c) => {
      if (filterState.stage === 'ALL') return true;
      return String(c.keyStage || c.ks || '').toUpperCase() === filterState.stage;
    });

    const unitMap = new Map();
    for (const c of stagePool) {
      const uid = isXarchTab ? c.u : c.unitId;
      const uLabel = isXarchTab ? c.ut || c.u : c.unitLabel || c.unitId;
      if (!unitMap.has(uid)) {
        unitMap.set(uid, {
          unitId: uid,
          label: uLabel,
          count: 0,
        });
      }
      unitMap.get(uid).count += 1;
    }
    const unitOptions = Array.from(unitMap.values()).sort((a, b) => a.label.localeCompare(b.label));
    if (filterState.unitId !== 'ALL' && !unitMap.has(filterState.unitId)) {
      filterState.unitId = 'ALL';
    }

    // Theme & Voice dropdown options for Tab 3
    const themeMap = new Map();
    const voiceMap = new Map();
    if (isXarchTab) {
      for (const s of stagePool) {
        if (filterState.unitId !== 'ALL' && s.u !== filterState.unitId) continue;
        for (const t of s.th || []) {
          themeMap.set(t, (themeMap.get(t) || 0) + 1);
        }
        if (s.vc) {
          voiceMap.set(s.vc, (voiceMap.get(s.vc) || 0) + 1);
        }
      }
      if (filterState.theme !== 'ALL' && !themeMap.has(filterState.theme)) {
        filterState.theme = 'ALL';
      }
      if (filterState.voice !== 'ALL' && !voiceMap.has(filterState.voice)) {
        filterState.voice = 'ALL';
      }
    }
    const themeOptions = Array.from(themeMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    const voiceOptions = Array.from(voiceMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));

    const q = filterState.query.trim().toLowerCase();
    const filtered = stagePool.filter((c) => {
      if (isXarchTab) {
        if (filterState.unitId !== 'ALL' && c.u !== filterState.unitId) return false;
        if (filterState.theme !== 'ALL' && !(c.th || []).includes(filterState.theme)) return false;
        if (filterState.voice !== 'ALL' && c.vc !== filterState.voice) return false;
        if (!q) return true;
        const hay = `${c.t || ''} ${c.sn || ''} ${c.ut || ''} ${c.lt || ''} ${(c.th || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      if (filterState.unitId !== 'ALL' && c.unitId !== filterState.unitId) return false;
      if (!q) return true;
      const hay = `${c.title || ''} ${c.unitLabel || ''} ${c.lessonLabel || ''} ${c.examLink || ''} ${c.examTag || ''} ${c.pathway || ''} ${c.board || ''} ${c.viewA?.heading || ''} ${c.viewB?.heading || ''}`.toLowerCase();
      return hay.includes(q);
    });

    const visibleXarchSlice = isXarchTab ? filtered.slice(0, filterState.xarchLimit) : [];

    let xarchVoiceBarHtml = '';
    if (isXarchTab && filtered.length > 0) {
      let authCnt = 0;
      let mediaCnt = 0;
      let belowCnt = 0;
      for (const s of filtered) {
        if (s.vg === 'authority') authCnt++;
        else if (s.vg === 'from_below') belowCnt++;
        else mediaCnt++;
      }
      const tot = filtered.length || 1;
      const authPct = Math.round((authCnt / tot) * 100);
      const mediaPct = Math.round((mediaCnt / tot) * 100);
      const belowPct = Math.max(0, 100 - authPct - mediaPct);
      const unitNote =
        filterState.unitId !== 'ALL' && xarchUnitsMeta[filterState.unitId]?.note
          ? xarchUnitsMeta[filterState.unitId].note
          : `Showing ${filtered.length} sources: ${authPct}% from governments, laws, or elites; ${mediaPct}% maps, posters, or artefacts; and ${belowPct}% ordinary eyewitnesses or dissenters.`;
      xarchVoiceBarHtml = `
        <section class="hh-rlab-voice-bar-card" aria-label="Archive Voice Balance">
          <div class="hh-rlab-voice-bar-head">
            <span class="hh-rlab-voice-bar-title">
              <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
              Archive Voice Balance ("Who Spoke?")
            </span>
            <div class="hh-rlab-voice-bar-stats">
              <span><span class="hh-rlab-voice-dot" style="background:#1e3a8a;"></span>Authority &amp; Law: ${authPct}%</span>
              <span><span class="hh-rlab-voice-dot" style="background:#0f766e;"></span>Maps &amp; Media: ${mediaPct}%</span>
              <span><span class="hh-rlab-voice-dot" style="background:#047857;"></span>Ordinary &amp; Dissent: ${belowPct}%</span>
            </div>
          </div>
          <div class="hh-rlab-voice-bar" role="img" aria-label="${authPct}% Authority, ${mediaPct}% Maps and Media, ${belowPct}% Ordinary and Dissent">
            <span style="width:${authPct}%;background:#1e3a8a;"></span>
            <span style="width:${mediaPct}%;background:#0f766e;"></span>
            <span style="width:${belowPct}%;background:#047857;"></span>
          </div>
          <p class="hh-rlab-voice-bar-note">${escHtml(unitNote)}</p>
        </section>
      `;
    }

    const cardsHtml = isXarchTab
      ? filterState.xarchLoading
        ? `
          <div class="hh-rlab-loading">
            <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
            <h3>Loading Cross-Archive Explorer…</h3>
            <p>Preparing 2,056 primary sources across 37 KS3 &amp; GCSE courses.</p>
          </div>
        `
        : filterState.xarchError
          ? `
            <div class="hh-rlab-empty">
              <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
              <h3>Unable to load Cross-Archive Explorer</h3>
              <p>${escHtml(filterState.xarchError)}</p>
              <button type="button" class="hh-rlab-btn-primary" data-rlab-retry-xarch>
                Retry Loading Archive
              </button>
            </div>
          `
          : visibleXarchSlice.length
            ? visibleXarchSlice
                .map((s) => {
                  const isSolemn = SOLEMN_UNITS.has(s.u);
                  const explored = isXarchSourceExploredLocal(s.uid);
                  const stageTag = String(s.ks || 'KS3').toUpperCase();
                  const vInfo = xarchTax[s.vc] || {
                    short: s.vc || 'Source',
                    label: s.vc || 'Source',
                    color: '#334155',
                    bg: '#f1f5f9',
                    icon: 'fa-layer-group',
                  };
                  const imgUrl = s.img ? getAssetUrl(s.img, s.u) : '';
                  const xmCount = Array.isArray(s.xm) ? s.xm.length : 0;
                  const smCount = Array.isArray(s.sm) ? s.sm.length : 0;
                  const titleClean = cleanXarchTitle(s.t) || s.t;
                  const themesHtml = (s.th || [])
                    .slice(0, 2)
                    .map((t) => `<span class="hh-rlab-theme-pill">${escHtml(t)}</span>`)
                    .join('');
                  return `
                    <article class="hh-rlab-card is-xarch ${isSolemn ? 'is-solemn' : ''} ${explored ? 'is-completed' : ''}">
                      <div class="hh-rlab-card-top">
                        <div class="hh-rlab-card-badges">
                          <span class="hh-rlab-stage-pill ${stageTag === 'GCSE' ? 'is-gcse' : 'is-ks3'}">${escHtml(stageTag)}</span>
                          <span class="hh-rlab-voice-pill" style="background:${escHtml(vInfo.bg)};color:${escHtml(vInfo.color)};">
                            <i class="fa-solid ${escHtml(vInfo.icon)}" aria-hidden="true"></i>
                            ${escHtml(vInfo.short || vInfo.label)}
                          </span>
                        </div>
                        ${
                          explored
                            ? `<span class="hh-rlab-done-pill" title="Explored in Cross-Archive">
                                 <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                                 Explored
                               </span>`
                            : ''
                        }
                      </div>

                      <h3 class="hh-rlab-card-title">${escHtml(titleClean)}</h3>

                      <p class="hh-rlab-card-lesson">
                        <i class="fa-solid fa-book-open" aria-hidden="true"></i>
                        ${escHtml(s.ut)} · L${Number(s.li) + 1} Source ${escHtml(s.ltr)}
                      </p>

                      ${
                        imgUrl
                          ? `<div class="hh-rlab-xarch-thumb-wrap">
                               <img src="${escHtml(imgUrl)}" alt="" class="hh-rlab-xarch-thumb" loading="lazy" />
                             </div>`
                          : ''
                      }

                      ${s.sn ? `<p class="hh-rlab-xarch-snippet">${escHtml(s.sn)}</p>` : ''}

                      ${themesHtml ? `<div class="hh-rlab-theme-row">${themesHtml}</div>` : ''}

                      <div class="hh-rlab-card-footer">
                        <span class="hh-rlab-card-meta">
                          <i class="fa-solid fa-compass" aria-hidden="true"></i>
                          ${xmCount} Across · ${smCount} Same Unit
                        </span>
                        <div class="hh-rlab-card-actions">
                          <button
                            type="button"
                            class="hh-rlab-share-btn"
                            data-icon-only="1"
                            data-rlab-share-lab="cross-archive"
                            data-rlab-share-case="${escHtml(s.uid)}"
                            data-rlab-share-title="${escHtml(titleClean)}"
                            title="Copy direct link to this comparison"
                            aria-label="Copy direct link to ${escHtml(titleClean)}"
                          >
                            <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
                          </button>
                          <button
                            type="button"
                            class="hh-rlab-launch-btn"
                            data-rlab-launch-xarch="${escHtml(s.uid)}"
                            data-rlab-unit="${escHtml(s.u)}"
                          >
                            Compare Across History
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
                <h3>No Cross-Archive sources match your filter</h3>
                <p>Try clearing your search, theme, or voice filter.</p>
                <button type="button" class="hh-rlab-btn-secondary" data-rlab-clear-filters>
                  Reset Filters
                </button>
              </div>
            `
      : isCbridgeTab
        ? filtered.length
          ? filtered
              .map((u) => {
                const isSolemn = u.sensitivityTier === 'sensitive' || u.sensitivityTier === 'atrocity';
                const doneCount = getCbridgeCompletedCountForUnit(u.unitId);
                return `
                  <article class="hh-rlab-card ${isSolemn ? 'is-solemn' : ''} ${doneCount > 0 ? 'is-completed' : ''}">
                    <div class="hh-rlab-card-top">
                      <div class="hh-rlab-card-badges">
                        <span class="hh-rlab-stage-pill is-gcse">${escHtml(u.board || 'GCSE')}</span>
                        <span class="hh-rlab-unit-pill">${escHtml(u.pathway || u.examTag)}</span>
                      </div>
                      ${
                        doneCount > 0
                          ? `<span class="hh-rlab-done-pill">
                               <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                               ${doneCount} Era${doneCount === 1 ? '' : 's'} Done
                             </span>`
                          : isSolemn
                            ? `<span class="hh-rlab-unit-pill" title="Untimed & unranked Reflective Study Mode">Reflective Mode</span>`
                            : ''
                      }
                    </div>

                    <h3 class="hh-rlab-card-title">${escHtml(u.title)}</h3>
                    <p class="hh-rlab-card-lesson">
                      <i class="fa-solid fa-link" aria-hidden="true"></i>
                      ${escHtml(u.examTag)}
                    </p>
                    ${u.summary ? `<p class="hh-rlab-card-link">${escHtml(u.summary)}</p>` : ''}

                    <div class="hh-rlab-card-footer">
                      <span class="hh-rlab-card-meta">
                        <i class="fa-solid fa-layer-group" aria-hidden="true"></i>
                        4-Card Chains · 3 Rungs
                      </span>
                      <div class="hh-rlab-card-actions">
                        <button
                          type="button"
                          class="hh-rlab-share-btn"
                          data-icon-only="1"
                          data-rlab-share-lab="causal-bridge"
                          data-rlab-share-case="${escHtml(u.defaultRoundId)}"
                          data-rlab-share-title="${escHtml(u.title)}"
                          title="Copy direct link to this Causal Bridge round"
                          aria-label="Copy direct link to ${escHtml(u.title)}"
                        >
                          <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
                        </button>
                        <button
                          type="button"
                          class="hh-rlab-launch-btn"
                          data-rlab-launch-cbridge="${escHtml(u.defaultRoundId)}"
                          data-rlab-unit="${escHtml(u.unitId)}"
                        >
                          ${doneCount > 0 ? 'Continue Eras' : 'Launch Causal Bridge'}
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
              <h3>No GCSE courses match your filter</h3>
              <p>Try clearing your search or switching back to Pilot Pathways.</p>
              <button type="button" class="hh-rlab-btn-secondary" data-rlab-clear-filters>
                Reset Filters
              </button>
            </div>
          `
      : isHcutTab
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

    const activeLabMeta = isOverviewTab ? null : getResearchLabByTabId(filterState.activeLab);
    const activeStageObj = activeLabMeta
      ? RESEARCH_LAB_STAGE_MAP[activeLabMeta.stage] || RESEARCH_LAB_STAGES[0]
      : null;

    const heroTitle = isOverviewTab
      ? 'History Research Labs'
      : activeLabMeta?.title || 'Evidence Audit';
    const heroSubtitle = isOverviewTab
      ? `Try experimental history tools before they join the main Hub — free, instant, zero logins.`
      : activeLabMeta?.heroSubtitle || '';
    const visibleRegistryLabs = RESEARCH_LABS_REGISTRY.filter((lab) => {
      if (lab.tabId === 'escape') return escapeRoomsList.length > 0;
      return true;
    });
    const cbridgeCompletedTotal = CAUSAL_BRIDGE_ALL_GCSE_UNITS.reduce(
      (sum, u) => sum + getCbridgeCompletedCountForUnit(u.unitId),
      0,
    );
    const heroProgress = isOverviewTab
      ? ''
      : isXarchTab
        ? `${xarchExploredCount} Cross-Era Pair${xarchExploredCount === 1 ? '' : 's'} Explored`
        : isCbridgeTab
          ? `${cbridgeCompletedTotal} Era Chain${cbridgeCompletedTotal === 1 ? '' : 's'} Completed`
          : isHcutTab
            ? `${hcutCompletedCount} / ${allHcutCases.length} Investigations Completed`
            : isEscapeTab
              ? `${escapeRoomsList.length} Escape Room${escapeRoomsList.length === 1 ? '' : 's'} in Trial`
              : `${auditCompletedCount} / ${allCases.length} Audits Completed`;

    const quietScopeFooterHtml = isOverviewTab
      ? `
        <p class="hh-rlab-quiet-scope">
          <i class="fa-solid fa-compass" aria-hidden="true"></i>
          <span>Looking for <strong>Siege Defence</strong>, <strong>Flashcards</strong>, <strong>Quiz Vault</strong>, or <strong>Historian's Viva</strong>? Proven revision games and drills live in your course <strong>Lessons</strong> and <strong>Games</strong>.</span>
        </p>
      `
      : '';

    const testingCalloutHtml =
      !isOverviewTab && activeLabMeta?.testingQuestion
        ? `
          <div class="hh-rlab-testing-box is-banner" role="note">
            <span class="hh-rlab-testing-label">
              <i class="fa-solid fa-crosshairs" aria-hidden="true"></i>
              What we're testing right now
            </span>
            <p>${escHtml(activeLabMeta.testingQuestion)}</p>
          </div>
        `
        : '';

    const introBanner = isOverviewTab
      ? ''
      : isXarchTab
        ? `
        <div class="hh-rlab-xarch-intro">
          <div class="hh-rlab-xarch-intro-text">
            <i class="fa-solid fa-compass" aria-hidden="true"></i>
            <div>
              <strong>How Cross-Archive Explorer works:</strong>
              Pick any source below (or jump straight into a surprise pairing) to open a side-by-side comparison of its top 6 echoes across other eras, track change over time within the same course, and inspect the "Who Spoke?" voice balance.
            </div>
          </div>
          ${
            filtered.length > 0
              ? `<button type="button" class="hh-rlab-surprise-btn" data-rlab-xarch-surprise>
                   <i class="fa-solid fa-shuffle" aria-hidden="true"></i>
                   Surprise Me: Random Cross-Era Pair
                 </button>`
              : ''
          }
        </div>
        ${testingCalloutHtml}
      `
        : isCbridgeTab
          ? `
        <div class="hh-rlab-cbridge-intro">
          <i class="fa-solid fa-link" aria-hidden="true"></i>
          <div>
            <strong>How Causal Bridge Lab works (3 steps):</strong>
            1. Anchor &amp; sequence 4 milestones (capped for working memory) &nbsp;·&nbsp;
            2. Diagnose the true causal bridge against mere "After X, Y happened" sequence distractors &nbsp;·&nbsp;
            3. Break the 2-stimulus exam ceiling in Rung 3 (with BDA Comfort Spacing &amp; IWB Classroom Mode).
          </div>
        </div>
        <div class="hh-rlab-cbridge-scope-bar">
          <div class="hh-rlab-cbridge-scope-pills" role="group" aria-label="Course set">
            <button
              type="button"
              class="hh-rlab-stage-tab ${filterState.cbridgeScope === 'pilot' ? 'is-active' : ''}"
              data-rlab-cbridge-scope="pilot"
            >
              4 Pilot Pathways <span class="hh-rlab-count">${CAUSAL_BRIDGE_PILOT_COURSES.length}</span>
            </button>
            <button
              type="button"
              class="hh-rlab-stage-tab ${filterState.cbridgeScope === 'all' ? 'is-active' : ''}"
              data-rlab-cbridge-scope="all"
            >
              All GCSE Courses <span class="hh-rlab-count">${CAUSAL_BRIDGE_ALL_GCSE_UNITS.length}</span>
            </button>
          </div>
        </div>
        ${testingCalloutHtml}
      `
        : isHcutTab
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
        ${testingCalloutHtml}
      `
        : isEscapeTab
          ? `
        <div class="hh-rlab-escape-graduated" role="note" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;background:#ecfdf5;border:1.5px solid #10b981;border-radius:12px;padding:14px 16px;margin-bottom:14px;color:#064e3b;">
          <div>
            <strong><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Graduated from Research Labs!</strong>
            History Escape Rooms &amp; Archival Labs now have their own dedicated hub with Easy Read, hints, and full revision unit links.
          </div>
          <button type="button" class="hh-rlab-launch-btn" data-rlab-open-escape-hub="1">
            Open Escape Rooms Hub <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
        </div>
      `
        : testingCalloutHtml;

    const xarchPoolBadge = filterState.xarchData ? xarchSources.length.toLocaleString() : '2,056';
    const activeLabSlug = isOverviewTab ? 'research-labs-hub' : activeLabMeta?.labSlug || 'evidence-audit';
    const activeFeedbackProfile = isOverviewTab ? 'hub' : activeLabMeta?.feedbackProfile || 'analytical';
    const activeFeedbackSensitive = Boolean(activeLabMeta?.isSensitive);
    const activeFeedbackReviewNote = activeLabMeta?.reviewNote || '';
    const savedVote = getSavedExperimentVote();
    const totalSignals = Number(liveLabStats?.totalSignals || 0);
    const votesMap = liveLabStats?.votes || {};
    const totalBallotVotes = NEXT_EXPERIMENT_PROPOSALS.reduce(
      (sum, p) => sum + Number(votesMap[p.id] || 0),
      0,
    );

    const labNotesDrawerHtml = `
      <details class="hh-rlab-notes-drawer">
        <summary>
          <span class="hh-rlab-notes-summary-left">
            <i class="fa-solid fa-wrench" aria-hidden="true"></i>
            <strong>Lab Notes: Shaped by Testers</strong>
            <span class="hh-rlab-notes-pill">Recent Updates</span>
          </span>
          <span class="hh-rlab-notes-hint">View what changed</span>
        </summary>
        <div class="hh-rlab-notes-body">
          ${LAB_CHANGELOG_NOTES.map(
            (item) => `
              <div class="hh-rlab-note-item">
                <span class="hh-rlab-note-meta">${escHtml(item.date)} · ${escHtml(item.tag)}</span>
                <p>${escHtml(item.note)}</p>
              </div>
            `,
          ).join('')}
        </div>
      </details>
    `;

    const rdFooterHtml = feedbackAllowed
      ? `
        <section class="hh-rlab-rd-footer" aria-label="Open History R&amp;D Feedback and Experiment Ballot">
          ${renderLabFeedbackStripHtml({
            labId: activeLabSlug,
            caseId: '',
            title: isOverviewTab
              ? 'How is Research Labs working for you?'
              : `How is ${heroTitle} working for you?`,
            profile: activeFeedbackProfile,
            isSensitive: activeFeedbackSensitive,
            reviewNote: activeFeedbackReviewNote,
          })}

          <section id="hh-rlab-next-ballot" class="hh-rlab-ballot-section" aria-labelledby="hh-rlab-ballot-title">
            <div class="hh-rlab-ballot-head">
              <div>
                <span class="hh-rlab-fb-pill">Public R&amp;D Ballot · 1 Tap</span>
                <h2 id="hh-rlab-ballot-title" class="hh-rlab-ballot-title">Vote on the Next History Lab</h2>
                <p class="hh-rlab-ballot-sub">
                  Pick the prototype you want us to build and open for testing next. Anonymous counter only — zero login or personal data.
                </p>
              </div>
              <div class="hh-rlab-ballot-status" data-rlab-ballot-status role="status" aria-live="polite">
                ${savedVote ? 'Thanks — your anonymous vote is counted.' : ''}
              </div>
            </div>

            <div class="hh-rlab-ballot-grid" data-rlab-ballot-list>
              ${NEXT_EXPERIMENT_PROPOSALS.map((prop) => {
                const count = Number(votesMap[prop.id] || 0);
                const pct = totalBallotVotes > 0 ? Math.round((count / totalBallotVotes) * 100) : 0;
                const isPicked = savedVote === prop.id;
                return `
                  <article class="hh-rlab-ballot-card ${isPicked ? 'is-voted' : ''}" data-rlab-ballot-card="${escHtml(prop.id)}">
                    <div class="hh-rlab-ballot-card-top">
                      <span class="hh-rlab-ballot-icon" aria-hidden="true">
                        <i class="fa-solid ${escHtml(prop.icon)}"></i>
                      </span>
                      <span class="hh-rlab-ballot-stage">${escHtml(prop.badge)}</span>
                    </div>
                    <h3 class="hh-rlab-ballot-card-title">${escHtml(prop.title)}</h3>
                    <p class="hh-rlab-ballot-card-desc">${escHtml(prop.summary)}</p>
                    <div class="hh-rlab-ballot-meter-wrap">
                      <div class="hh-rlab-ballot-meter" aria-hidden="true">
                        <div class="hh-rlab-ballot-fill" data-rlab-vote-fill style="width:${pct}%"></div>
                      </div>
                      <span class="hh-rlab-ballot-count" data-rlab-vote-count>
                        ${totalBallotVotes > 0 ? `${count.toLocaleString()} (${pct}%)` : `${count.toLocaleString()} votes`}
                      </span>
                    </div>
                    <button
                      type="button"
                      class="hh-rlab-ballot-btn"
                      data-rlab-vote-proposal="${escHtml(prop.id)}"
                      aria-pressed="${isPicked ? 'true' : 'false'}"
                      ${savedVote ? 'disabled' : ''}
                    >
                      ${
                        isPicked
                          ? '<i class="fa-solid fa-check" aria-hidden="true"></i><span>Voted</span>'
                          : '<i class="fa-solid fa-thumbs-up" aria-hidden="true"></i><span>Vote Next</span>'
                      }
                    </button>
                  </article>
                `;
              }).join('')}
            </div>
          </section>
        </section>
      `
      : '';

    const loadMoreHtml =
      isXarchTab && filtered.length > visibleXarchSlice.length
        ? `
          <div class="hh-rlab-load-more-wrap">
            <span class="hh-rlab-load-more-info">Showing ${visibleXarchSlice.length} of ${filtered.length} matching sources</span>
            <button type="button" class="hh-rlab-btn-secondary" data-rlab-xarch-more>
              Load ${Math.min(XARCH_PAGE_SIZE, filtered.length - visibleXarchSlice.length)} More Sources
            </button>
          </div>
        `
        : '';

    const featuredAuditCase =
      allCases.find((c) => c.id === 'weimar_early_challenges_1919_23') || allCases[0] || null;
    const featuredHcutCase = allHcutCases[0] || null;
    const featuredEscapeItem =
      escapeRoomsList.find((r) => r.id === 'elizabeth_mary_escape') || escapeRoomsList[0] || null;

    const labStatByTab = {
      audit: `${allCases.length} AI trials`,
      xarch: `${xarchPoolBadge} sources`,
      escape: `${escapeRoomsList.length} rooms`,
      hcut: `${allHcutCases.length} pilot debates`,
      cbridge: `${CAUSAL_BRIDGE_ALL_GCSE_UNITS.length} GCSE courses`,
    };

    const renderOverviewPreviewHtml = (lab) => {
      if (lab.tabId === 'audit') {
        return `
          <div class="hh-rlab-preview is-audit" aria-hidden="true">
            <div class="hh-rlab-prev-doc">
              <div class="hh-rlab-prev-doc-head">
                <span class="hh-rlab-prev-tag">AI Draft · Claim 2</span>
                <span class="hh-rlab-prev-src-pill">Source B · 1923</span>
              </div>
              <p class="hh-rlab-prev-quote">“Weimar hyperinflation began in 1919 immediately after Versailles…”</p>
              <span class="hh-rlab-prev-stamp">Contradicted</span>
            </div>
          </div>
        `;
      }
      if (lab.tabId === 'xarch') {
        const img1050 = getAssetUrl('/images/anglo_saxon_norman/l01_b1_cotton_tiberius_plough_c1050.jpg');
        const img1945 = getAssetUrl('/images/aqa_cold_war/l01_b2_yalta_big_three_1945.jpg');
        return `
          <div class="hh-rlab-preview is-xarch" aria-hidden="true">
            <div class="hh-rlab-prev-pair">
              <div class="hh-rlab-prev-plate is-left">
                <img src="${escHtml(img1050)}" alt="" loading="lazy" />
                <span class="hh-rlab-prev-year">c. 1050</span>
              </div>
              <div class="hh-rlab-prev-bridge">
                <i class="fa-solid fa-arrows-left-right"></i>
                <span>895 yrs</span>
              </div>
              <div class="hh-rlab-prev-plate is-right">
                <img src="${escHtml(img1945)}" alt="" loading="lazy" />
                <span class="hh-rlab-prev-year">1945</span>
              </div>
            </div>
          </div>
        `;
      }
      if (lab.tabId === 'escape') {
        const escCover = featuredEscapeItem?.coverImage
          ? getAssetUrl(featuredEscapeItem.coverImage)
          : getAssetUrl('/images/eee/kt1/mary_escaping_lochleven_shirreff.jpg');
        return `
          <div class="hh-rlab-preview is-escape" aria-hidden="true">
            <img src="${escHtml(escCover)}" alt="" class="hh-rlab-prev-cover-img" style="object-position:center 22%;" loading="lazy" />
            <div class="hh-rlab-prev-scrim"></div>
            <div class="hh-rlab-prev-cipher-chip">
              <i class="fa-solid fa-key"></i>
              <span>1586 · Babington Cipher · 4 Files</span>
            </div>
          </div>
        `;
      }
      if (lab.tabId === 'hcut') {
        return `
          <div class="hh-rlab-preview is-hcut" aria-hidden="true">
            <div class="hh-rlab-prev-split">
              <div class="hh-rlab-prev-col is-a">
                <span class="hh-rlab-prev-col-lbl">View A</span>
                <span class="hh-rlab-prev-bar w-85"></span>
                <span class="hh-rlab-prev-bar w-65"></span>
                <span class="hh-rlab-prev-chip">Sources A, C</span>
              </div>
              <span class="hh-rlab-prev-cut-badge"><i class="fa-solid fa-scissors"></i></span>
              <div class="hh-rlab-prev-col is-b">
                <span class="hh-rlab-prev-col-lbl">View B</span>
                <span class="hh-rlab-prev-bar w-80"></span>
                <span class="hh-rlab-prev-bar w-55"></span>
                <span class="hh-rlab-prev-chip">Sources B, D</span>
              </div>
            </div>
          </div>
        `;
      }
      if (lab.tabId === 'cbridge') {
        return `
          <div class="hh-rlab-preview is-cbridge" aria-hidden="true">
            <div class="hh-rlab-prev-chain">
              <div class="hh-rlab-prev-node">
                <span class="hh-rlab-prev-node-yr">1945</span>
                <strong>Yalta</strong>
              </div>
              <span class="hh-rlab-prev-link"><i class="fa-solid fa-arrow-right"></i></span>
              <div class="hh-rlab-prev-node is-accent">
                <span class="hh-rlab-prev-node-yr">1947</span>
                <strong>Truman</strong>
              </div>
              <span class="hh-rlab-prev-link"><i class="fa-solid fa-arrow-right"></i></span>
              <div class="hh-rlab-prev-node">
                <span class="hh-rlab-prev-node-yr">1948</span>
                <strong>Berlin</strong>
              </div>
            </div>
          </div>
        `;
      }
      return '';
    };

    const buildOverviewActionsHtml = (lab) => {
      if (lab.tabId === 'cbridge') {
        return `
          <button type="button" class="hh-rlab-launch-btn" data-rlab-launch-cbridge="gcse_cold_war::kt1" data-rlab-unit="gcse_cold_war">
            Try Cold War KT1 <i class="fa-solid fa-play" aria-hidden="true"></i>
          </button>
          <button type="button" class="hh-rlab-btn-secondary" data-rlab-switch-tab="cbridge">
            Browse Pilots
          </button>
        `;
      }
      if (lab.tabId === 'audit') {
        return `
          ${
            featuredAuditCase
              ? `<button type="button" class="hh-rlab-launch-btn" data-rlab-launch="${escHtml(featuredAuditCase.id)}" data-rlab-unit="${escHtml(featuredAuditCase.unitId)}">
                   Try Weimar 1919–23 <i class="fa-solid fa-play" aria-hidden="true"></i>
                 </button>`
              : ''
          }
          <button type="button" class="hh-rlab-btn-secondary" data-rlab-switch-tab="audit">
            Browse ${allCases.length}
          </button>
        `;
      }
      if (lab.tabId === 'hcut') {
        return `
          ${
            featuredHcutCase
              ? `<button type="button" class="hh-rlab-launch-btn" data-rlab-launch-hcut="${escHtml(featuredHcutCase.id)}" data-rlab-unit="${escHtml(featuredHcutCase.unitId)}">
                   Try Featured Case <i class="fa-solid fa-play" aria-hidden="true"></i>
                 </button>`
              : ''
          }
          <button type="button" class="hh-rlab-btn-secondary" data-rlab-switch-tab="hcut">
            Browse ${allHcutCases.length}
          </button>
        `;
      }
      if (lab.tabId === 'xarch') {
        return `
          <button type="button" class="hh-rlab-launch-btn" data-rlab-switch-tab="xarch">
            Explore Archive <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
        `;
      }
      if (lab.tabId === 'escape') {
        return `
          <button type="button" class="hh-rlab-launch-btn" data-rlab-open-escape-hub="1">
            Open Escape Rooms <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
        `;
      }
      return '';
    };

    const overviewHtml = isOverviewTab
      ? `
        <div class="hh-rlab-overview-grid" aria-label="Research Labs Prototypes">
          ${visibleRegistryLabs
            .map((lab, idx) => {
              const statStr = labStatByTab[lab.tabId] || '';
              const isFlagship = idx < 2;
              return `
                <article class="hh-rlab-overview-card is-lab-${escHtml(lab.tabId)} ${isFlagship ? 'is-flagship' : ''} ${lab.reviewFlag ? 'is-review' : ''}">
                  ${renderOverviewPreviewHtml(lab)}
                  <div class="hh-rlab-overview-body">
                    <div class="hh-rlab-overview-meta-row">
                      <div class="hh-rlab-overview-badges">
                        ${renderOverviewStagePillHtml(lab.stage)}
                        ${renderReviewFlagHtml(lab.reviewFlag, true)}
                      </div>
                      ${statStr ? `<span class="hh-rlab-overview-stat">${escHtml(statStr)}</span>` : ''}
                    </div>
                    <h2 class="hh-rlab-overview-title">${escHtml(lab.title)}</h2>
                    <p class="hh-rlab-overview-desc">${escHtml(lab.overviewSummary)}</p>
                    <footer class="hh-rlab-overview-actions">
                      ${buildOverviewActionsHtml(lab)}
                    </footer>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `
      : '';

    const renderPrototypeCardsHtml = (items, labMeta) => {
      const fallbackStageId = labMeta?.stage || 'trial';
      const fallbackStageObj = RESEARCH_LAB_STAGE_MAP[fallbackStageId] || RESEARCH_LAB_STAGES[0];
      return items.length > 0
        ? `
          <div class="hh-rlab-proto-grid">
            ${items
              .map((item) => {
                const isUnderReview = Boolean(labMeta?.reviewFlag);
                const coverUrl = item.coverImage ? getAssetUrl(item.coverImage) : '';
                const tagsHtml = (item.boardTags || [])
                  .slice(0, 3)
                  .map((t) => `<span class="hh-rlab-theme-pill">${escHtml(t)}</span>`)
                  .join('');
                return `
                  <article class="hh-rlab-proto-card ${isUnderReview ? 'is-review' : ''}">
                    <div class="hh-rlab-proto-cover">
                      ${
                        coverUrl
                          ? `<img src="${escHtml(coverUrl)}" alt="${escHtml(item.coverAlt || item.title)}" style="object-position:${escHtml(item.coverPosition || 'center center')};" loading="lazy" />`
                          : ''
                      }
                      <div class="hh-rlab-proto-scrim" aria-hidden="true"></div>
                      <div class="hh-rlab-proto-cover-top">
                        <div class="hh-rlab-overview-badges">
                          <span class="hh-rlab-lab-badge ${escHtml(fallbackStageObj.badgeClass)}">
                            Stage ${fallbackStageObj.stepNum} · ${escHtml(fallbackStageObj.label)}
                          </span>
                          ${isUnderReview ? renderReviewFlagHtml(labMeta?.reviewFlag || { shortLabel: 'Ethics Review', cssClass: 'is-review' }, true) : ''}
                        </div>
                        <span class="hh-rlab-proto-era">${escHtml(item.era)} · ${escHtml(item.playtime)}</span>
                      </div>
                      <h3 class="hh-rlab-proto-title">${escHtml(item.title)}</h3>
                    </div>
                    <div class="hh-rlab-proto-body">
                      <p class="hh-rlab-proto-sub">${escHtml(item.subtitle)}</p>
                      <p class="hh-rlab-proto-desc">${escHtml(item.desc)}</p>
                      ${tagsHtml ? `<div class="hh-rlab-theme-row">${tagsHtml}</div>` : ''}
                      <div class="hh-rlab-card-footer">
                        <button
                          type="button"
                          class="hh-rlab-share-btn"
                          data-rlab-share-proto="${escHtml(item.id)}"
                          title="Copy direct share link"
                        >
                          <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
                          <span>Share</span>
                        </button>
                        <button
                          type="button"
                          class="hh-rlab-launch-btn"
                          data-rlab-launch-proto="${escHtml(item.id)}"
                          data-rlab-proto-unit="${escHtml(item.defaultUnitId)}"
                        >
                          ${isUnderReview ? 'Open & Review' : 'Launch Prototype'}
                          <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                        </button>
                      </div>
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>
        `
        : `<div class="hh-rlab-empty"><h3>No prototypes available</h3></div>`;
    };

    const tabsHtml =
      isKs2Fenced || isOverviewTab
        ? ''
        : `
          <nav class="hh-rlab-lab-tabs" role="tablist" aria-label="Switch Research Lab">
            <button
              type="button"
              role="tab"
              class="hh-rlab-lab-tab is-back-all"
              aria-selected="false"
              data-rlab-tab="overview"
            >
              <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
              <span>All Labs</span>
            </button>
            ${visibleRegistryLabs
              .map((lab) => {
                const isActive = filterState.activeLab === lab.tabId;
                return `
                  <button
                    type="button"
                    role="tab"
                    class="hh-rlab-lab-tab ${isActive ? 'is-active' : ''}"
                    aria-selected="${isActive}"
                    data-rlab-tab="${escHtml(lab.tabId)}"
                  >
                    ${renderTabStageDotHtml(lab.stage)}
                    <span>${escHtml(lab.tabLabel)}</span>
                  </button>
                `;
              })
              .join('')}
          </nav>
        `;

    const staffAuthed = hasVerifiedStaffSession();
    const staffTelemetrySectionHtml =
      isOverviewTab && staffAuthed
        ? `
          <section class="hh-rlab-staff-section" aria-label="Staff R&amp;D Telemetry">
            <details class="hh-rlab-staff-drawer" data-rlab-staff-drawer ${staffSummaryState.data ? 'open' : ''}>
              <summary>
                <span class="hh-rlab-notes-summary-left">
                  <i class="fa-solid fa-chart-simple" aria-hidden="true"></i>
                  <strong>Staff R&amp;D Telemetry · Live D1 Breakdown</strong>
                  <span class="hh-rlab-notes-pill">Verified Staff Only</span>
                </span>
                <span class="hh-rlab-notes-hint">Inspect verdicts &amp; tags</span>
              </summary>
              <div class="hh-rlab-staff-body">
                <div class="hh-rlab-staff-bar">
                  <span>Zero-PII aggregate counts from Cloudflare D1 (<code>hrh-lab-feedback-db</code>).</span>
                  <button
                    type="button"
                    class="hh-rlab-btn-secondary"
                    data-rlab-load-staff-telemetry
                    ${staffSummaryState.loading ? 'disabled' : ''}
                  >
                    <i class="fa-solid fa-rotate" aria-hidden="true"></i>
                    <span>${staffSummaryState.loading ? 'Loading…' : staffSummaryState.data ? 'Refresh Breakdown' : 'Load Live Breakdown'}</span>
                  </button>
                </div>
                ${
                  staffSummaryState.error
                    ? `<p class="hh-rlab-staff-error" role="alert">${escHtml(staffSummaryState.error)}</p>`
                    : staffSummaryState.data
                      ? renderStaffTelemetryHtml(staffSummaryState.data)
                      : '<p class="hh-rlab-tele-muted">Click "Load Live Breakdown" to inspect per-lab verdicts, tags, roles, and flagged cases.</p>'
                }
              </div>
            </details>
          </section>
        `
        : '';

    const activeTabResearchLogHtml =
      !isOverviewTab && activeLabMeta ? renderResearchLogDrawerHtml(activeLabMeta, { compact: false }) : '';

    const showCatalogFilters = !isOverviewTab && !isEscapeTab;

    const overviewHeroHtml = `
      <header class="hh-rlab-hero is-overview">
        <div class="hh-rlab-hero-workbench">
          <div class="hh-rlab-hero-copy">
            <span class="hh-rlab-kicker is-amber">
              <i class="fa-solid fa-flask-vial" aria-hidden="true"></i>
              Research Labs
            </span>
            <h1 id="hh-rlab-hero-title" class="hh-rlab-hero-title">
              ${heroTitle}
            </h1>
            <p class="hh-rlab-hero-sub">
              ${heroSubtitle}
            </p>
          </div>
          <div class="hh-rlab-hero-cta-group">
            ${
              featuredAuditCase
                ? `<button
                     type="button"
                     class="hh-rlab-hero-primary-btn"
                     data-rlab-launch="${escHtml(featuredAuditCase.id)}"
                     data-rlab-unit="${escHtml(featuredAuditCase.unitId)}"
                   >
                     <span>Try Evidence Audit</span>
                     <i class="fa-solid fa-play" aria-hidden="true"></i>
                   </button>`
                : ''
            }
            ${
              feedbackAllowed
                ? `<a href="#hh-rlab-next-ballot" class="hh-rlab-hero-ghost-btn" data-rlab-jump-ballot>
                     <span>Vote Next Lab</span>
                     <i class="fa-solid fa-arrow-down" aria-hidden="true"></i>
                   </a>`
                : ''
            }
          </div>
        </div>
      </header>
    `;

    const subLabHeroHtml = `
      <header class="hh-rlab-hero ${isXarchTab ? 'is-xarch' : ''}">
        <div class="hh-rlab-hero-inner">
          <div class="hh-rlab-kicker-row">
            <div class="hh-rlab-kicker-group">
              <span class="hh-rlab-kicker">
                <i class="fa-solid fa-flask-vial" aria-hidden="true"></i>
                Research Labs
              </span>
              ${activeStageObj ? renderStageBadgeHtml(activeLabMeta.stage) : ''}
              ${activeLabMeta?.reviewFlag ? renderReviewFlagHtml(activeLabMeta.reviewFlag, false) : ''}
              <span class="hh-rlab-signals-badge" data-rlab-signals-badge ${totalSignals > 0 ? '' : 'hidden'}>
                <i class="fa-solid fa-bolt" aria-hidden="true"></i>
                <span data-rlab-signals-count>${totalSignals.toLocaleString()} tester signal${totalSignals === 1 ? '' : 's'} logged</span>
              </span>
            </div>
            <div class="hh-rlab-hero-actions">
              ${
                heroProgress
                  ? `<span class="hh-rlab-progress-badge">
                       <i class="fa-solid fa-award" aria-hidden="true"></i>
                       ${heroProgress}
                     </span>`
                  : ''
              }
              <button
                type="button"
                class="hh-rlab-hero-share-btn"
                data-rlab-share-hub
                data-rlab-share-lab="${escHtml(activeLabSlug)}"
                data-rlab-share-title="${escHtml(heroTitle)}"
                title="Copy public link to this Research Lab"
              >
                <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
                <span>Share Lab</span>
              </button>
            </div>
          </div>
          <h1 id="hh-rlab-hero-title" class="hh-rlab-hero-title">
            ${heroTitle}
          </h1>
          <p class="hh-rlab-hero-sub">
            ${heroSubtitle}
          </p>
        </div>
      </header>
    `;

    container.innerHTML = `
      <section class="hh-rlab-page" aria-labelledby="hh-rlab-hero-title">
        ${tabsHtml}

        ${isOverviewTab ? overviewHeroHtml : subLabHeroHtml}

        ${introBanner}

        ${
          isOverviewTab
            ? `${overviewHtml}${labNotesDrawerHtml}`
            : isEscapeTab
              ? `${activeTabResearchLogHtml}${renderPrototypeCardsHtml(escapeRoomsList, activeLabMeta)}`
              : `${activeTabResearchLogHtml}${labNotesDrawerHtml}`
        }

        ${
          showCatalogFilters
            ? `<div class="hh-rlab-controls" role="region" aria-label="Filter Research Labs">
          <div class="hh-rlab-stage-tabs" role="group" aria-label="Filter by Key Stage">
            <button type="button" class="hh-rlab-stage-tab ${filterState.stage === 'ALL' ? 'is-active' : ''}" data-rlab-stage="ALL">
              ${isXarchTab ? 'All Sources' : isCbridgeTab ? 'GCSE Courses' : 'All Labs'} <span class="hh-rlab-count">${activePool.length}</span>
            </button>
            ${
              !isCbridgeTab
                ? `<button type="button" class="hh-rlab-stage-tab ${filterState.stage === 'KS3' ? 'is-active' : ''}" data-rlab-stage="KS3">
                     KS3 <span class="hh-rlab-count">${ks3Count}</span>
                   </button>
                   <button type="button" class="hh-rlab-stage-tab ${filterState.stage === 'GCSE' ? 'is-active' : ''}" data-rlab-stage="GCSE">
                     GCSE <span class="hh-rlab-count">${gcseCount}</span>
                   </button>`
                : ''
            }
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

            ${
              isXarchTab
                ? `<select class="hh-rlab-select" data-rlab-theme-select aria-label="Filter by Historical Theme">
                     <option value="ALL">All Themes (${themeOptions.length})</option>
                     ${themeOptions
                       .map(
                         ([themeName, cnt]) =>
                           `<option value="${escHtml(themeName)}" ${filterState.theme === themeName ? 'selected' : ''}>${escHtml(themeName)} (${cnt})</option>`,
                       )
                       .join('')}
                   </select>
                   <select class="hh-rlab-select" data-rlab-voice-select aria-label="Filter by Archive Voice">
                     <option value="ALL">All Voices (${voiceOptions.length})</option>
                     ${voiceOptions
                       .map(([vKey, cnt]) => {
                         const lbl = xarchTax[vKey]?.label || vKey;
                         return `<option value="${escHtml(vKey)}" ${filterState.voice === vKey ? 'selected' : ''}>${escHtml(lbl)} (${cnt})</option>`;
                       })
                       .join('')}
                   </select>`
                : ''
            }

            <div class="hh-rlab-search-wrap">
              <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <input
                type="search"
                class="hh-rlab-search"
                data-rlab-search
                value="${escHtml(filterState.query)}"
                placeholder="${isXarchTab ? 'Search source, theme, or unit…' : 'Search topic, enquiry, or unit…'}"
                aria-label="Search Research Lab cases"
              />
            </div>
          </div>
        </div>

        ${xarchVoiceBarHtml}

        <div class="hh-rlab-grid">
          ${cardsHtml}
        </div>

        ${loadMoreHtml}`
            : ''
        }

        ${rdFooterHtml}

        ${staffTelemetrySectionHtml}

        ${quietScopeFooterHtml}
      </section>
    `;

    // Bind events
    bindLabFeedbackContainer(container);

    const loadStaffTelemetryBtn = container.querySelector('[data-rlab-load-staff-telemetry]');
    if (loadStaffTelemetryBtn && staffAuthed) {
      loadStaffTelemetryBtn.addEventListener('click', async () => {
        if (staffSummaryState.loading) return;
        staffSummaryState = { ...staffSummaryState, loading: true, error: '' };
        renderView();
        try {
          const data = await fetchLabStaffSummary(getStaffSyncAuthHeader());
          staffSummaryState = { loading: false, error: '', data };
        } catch (err) {
          staffSummaryState = {
            loading: false,
            error: err?.message || 'Unable to load staff R&D telemetry right now.',
            data: staffSummaryState.data,
          };
        }
        renderView();
      });
    }

    const shareHubBtn = container.querySelector('[data-rlab-share-hub]');
    if (shareHubBtn) {
      shareHubBtn.addEventListener('click', () => {
        shareResearchLabCase({
          lab: shareHubBtn.dataset.rlabShareLab || 'evidence-audit',
          caseId: '',
          title: shareHubBtn.dataset.rlabShareTitle || '',
          btnEl: shareHubBtn,
        });
      });
    }

    const jumpBallotLink = container.querySelector('[data-rlab-jump-ballot]');
    if (jumpBallotLink) {
      jumpBallotLink.addEventListener('click', (e) => {
        const target = container.querySelector('#hh-rlab-next-ballot');
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    container.querySelectorAll('[data-rlab-vote-proposal]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const proposalId = btn.dataset.rlabVoteProposal;
        if (!proposalId || getSavedExperimentVote()) return;
        const statusEl = container.querySelector('[data-rlab-ballot-status]');
        container.querySelectorAll('[data-rlab-vote-proposal]').forEach((b) => {
          b.disabled = true;
        });
        if (statusEl) statusEl.textContent = 'Recording anonymous vote…';
        try {
          const res = await submitLabVote(proposalId);
          liveLabStats = {
            ...liveLabStats,
            votes: res.votes || liveLabStats.votes || {},
          };
          hydrateLiveLabStats();
          if (statusEl) statusEl.textContent = 'Thanks — your anonymous vote is counted.';
        } catch (err) {
          container.querySelectorAll('[data-rlab-vote-proposal]').forEach((b) => {
            b.disabled = false;
          });
          if (statusEl) {
            statusEl.textContent = err?.message || 'Unable to record vote right now.';
          }
        }
      });
    });
    const switchToLabTab = (rawTab) => {
      const nextLab =
        rawTab === 'overview' ||
        rawTab === 'hcut' ||
        rawTab === 'cbridge' ||
        rawTab === 'xarch' ||
        rawTab === 'escape'
          ? rawTab
          : 'audit';
      if (nextLab === filterState.activeLab) return;
      filterState.activeLab = nextLab;
      filterState.unitId = 'ALL';
      filterState.stage = 'ALL';
      filterState.theme = 'ALL';
      filterState.voice = 'ALL';
      filterState.query = '';
      filterState.xarchLimit = XARCH_PAGE_SIZE;
      const nextMeta = nextLab === 'overview' ? null : getResearchLabByTabId(nextLab);
      const labSlug = nextMeta ? nextMeta.labSlug : '';
      if (typeof document !== 'undefined') {
        document.title = nextMeta ? nextMeta.seoTitle : RESEARCH_LABS_HUB_SEO.seoTitle;
        const descEl = document.querySelector('meta[name="description"]');
        if (descEl) {
          descEl.setAttribute(
            'content',
            nextMeta ? nextMeta.metaDescription : RESEARCH_LABS_HUB_SEO.metaDescription,
          );
        }
        const canonicalEl = document.querySelector('link[rel="canonical"]');
        if (canonicalEl) {
          canonicalEl.setAttribute(
            'href',
            `https://historystep.co.uk${getResearchLabCleanPath(labSlug)}`,
          );
        }
      }
      if (typeof window !== 'undefined' && window.history?.replaceState) {
        try {
          const curParams = new URLSearchParams(window.location.search);
          const isLocked =
            curParams.get('locked') === 'true' ||
            curParams.get('mode') === 'pupil' ||
            curParams.get('safeguard') === 'true';
          const tabUrl = new URL(window.location.href);
          if (isLocked) {
            tabUrl.pathname = '/';
            tabUrl.searchParams.set('view', 'research-labs');
            if (labSlug) tabUrl.searchParams.set('lab', labSlug);
            else tabUrl.searchParams.delete('lab');
          } else {
            tabUrl.pathname = getResearchLabCleanPath(labSlug);
            tabUrl.search = '';
          }
          window.history.replaceState(
            { ...(window.history.state || {}), hhNav: true, view: 'research-labs', opts: { lab: labSlug } },
            '',
            tabUrl.pathname + tabUrl.search + tabUrl.hash,
          );
        } catch (_) {}
      }
      renderView();
    };

    container.querySelectorAll('[data-rlab-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchToLabTab(btn.dataset.rlabTab));
    });
    container.querySelectorAll('[data-rlab-open-escape-hub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof window.switchView === 'function') {
          window.switchView('escape-rooms', null, false);
        }
      });
    });

    container.querySelectorAll('[data-rlab-switch-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchToLabTab(btn.dataset.rlabSwitchTab);
        window.scrollTo?.({ top: 0, behavior: 'smooth' });
      });
    });

    container.querySelectorAll('[data-rlab-share-proto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const meta = ESCAPE_ROOMS_CATALOG.find((item) => item.id === btn.dataset.rlabShareProto);
        if (meta) copyEscapeRoomShareLink(meta, meta.defaultUnitId, btn);
      });
    });

    container.querySelectorAll('[data-rlab-launch-proto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const protoId = btn.dataset.rlabLaunchProto;
        const unitId = btn.dataset.rlabProtoUnit || '';
        if (protoId && typeof window.launchUnitArcade === 'function') {
          window.launchUnitArcade(unitId, 'all', protoId);
        } else if (protoId && typeof window.switchView === 'function') {
          window.switchView('arcade', unitId, false, { game: protoId, lessonScope: 'all', fromGlobal: true });
        }
      });
    });

    container.querySelectorAll('[data-rlab-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterState.stage = btn.dataset.rlabStage || 'ALL';
        filterState.xarchLimit = XARCH_PAGE_SIZE;
        renderView();
      });
    });

    const unitSelect = container.querySelector('[data-rlab-unit-select]');
    if (unitSelect) {
      unitSelect.addEventListener('change', () => {
        filterState.unitId = unitSelect.value || 'ALL';
        filterState.xarchLimit = XARCH_PAGE_SIZE;
        renderView();
      });
    }

    const themeSelect = container.querySelector('[data-rlab-theme-select]');
    if (themeSelect) {
      themeSelect.addEventListener('change', () => {
        filterState.theme = themeSelect.value || 'ALL';
        filterState.xarchLimit = XARCH_PAGE_SIZE;
        renderView();
      });
    }

    const voiceSelect = container.querySelector('[data-rlab-voice-select]');
    if (voiceSelect) {
      voiceSelect.addEventListener('change', () => {
        filterState.voice = voiceSelect.value || 'ALL';
        filterState.xarchLimit = XARCH_PAGE_SIZE;
        renderView();
      });
    }

    const searchInput = container.querySelector('[data-rlab-search]');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        filterState.query = e.target.value || '';
        filterState.xarchLimit = XARCH_PAGE_SIZE;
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
        filterState.theme = 'ALL';
        filterState.voice = 'ALL';
        filterState.query = '';
        filterState.xarchLimit = XARCH_PAGE_SIZE;
        renderView();
      });
    }

    const retryXarchBtn = container.querySelector('[data-rlab-retry-xarch]');
    if (retryXarchBtn) {
      retryXarchBtn.addEventListener('click', () => {
        filterState.xarchError = null;
        xarchFetchRequested = false;
        ensureXarchLoaded();
        renderView();
      });
    }

    const moreBtn = container.querySelector('[data-rlab-xarch-more]');
    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        filterState.xarchLimit += XARCH_PAGE_SIZE;
        renderView();
      });
    }

    const surpriseBtn = container.querySelector('[data-rlab-xarch-surprise]');
    if (surpriseBtn && filtered.length > 0) {
      surpriseBtn.addEventListener('click', async () => {
        const visualPreferred = filtered.filter((s) => s.img && Array.isArray(s.xm) && s.xm.length > 0);
        const pool = visualPreferred.length > 0 ? visualPreferred : filtered;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        if (!picked) return;
        const { openCrossArchiveExplorer } = await getXarchModule();
        await openCrossArchiveExplorer(picked.uid, { unitId: picked.u });
        const dlg = document.getElementById('hh-cross-archive-dialog');
        if (dlg) {
          dlg.addEventListener('close', () => renderView(), { once: true });
        }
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

    container.querySelectorAll('[data-rlab-cbridge-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterState.cbridgeScope = btn.dataset.rlabCbridgeScope === 'all' ? 'all' : 'pilot';
        filterState.unitId = 'ALL';
        renderView();
      });
    });

    container.querySelectorAll('[data-rlab-launch-cbridge]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const roundId = btn.dataset.rlabLaunchCbridge;
        const unitId = btn.dataset.rlabUnit || '';
        const { openCausalBridgeRound } = await import('./causal_bridge_modal.js');
        await openCausalBridgeRound(roundId, { unitId });
        const dlg = document.getElementById('hh-causal-bridge-dialog');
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

    container.querySelectorAll('[data-rlab-launch-xarch]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sourceUid = btn.dataset.rlabLaunchXarch;
        const unitId = btn.dataset.rlabUnit || '';
        const { openCrossArchiveExplorer } = await getXarchModule();
        await openCrossArchiveExplorer(sourceUid, { unitId });
        const dlg = document.getElementById('hh-cross-archive-dialog');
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
    if (filterState.activeLab === 'cbridge') {
      const { openCausalBridgeRound } = await import('./causal_bridge_modal.js');
      await openCausalBridgeRound(requestedCaseId, {
        unitId: requestedCaseId.split('::')[0] || '',
        fromUrlBoot: true,
      });
      const dlg = document.getElementById('hh-causal-bridge-dialog');
      if (dlg) {
        dlg.addEventListener('close', () => renderView(), { once: true });
      }
    } else if (filterState.activeLab === 'xarch') {
      const { openCrossArchiveExplorer } = await getXarchModule();
      await openCrossArchiveExplorer(requestedCaseId, {
        unitId: requestedCaseId.split('::')[0] || '',
        fromUrlBoot: true,
      });
      const dlg = document.getElementById('hh-cross-archive-dialog');
      if (dlg) {
        dlg.addEventListener('close', () => renderView(), { once: true });
      }
    } else if (filterState.activeLab === 'hcut') {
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
