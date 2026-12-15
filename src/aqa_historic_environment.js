/**
 * AQA GCSE History (8145) — Reusable 2-Mode Historic Environment Studio
 *
 * Powers Paper 2B Question 4 (16 Marks, 10% of GCSE) across any rotating exam-year site
 * (e.g. 2027 Spanish Armada, 2028 Kenilworth Castle, 2029 Burghley's Almshouses; Norman sites).
 *
 * Strictly zero hover auto-audio, zero drag-and-drop (1-tap mobile-safe 390px),
 * lazy-loaded ES module reading standalone JSON files at:
 *   /data/aqa_historic_environments/<site_id>.json
 */

import './aqa_historic_environment.css';
import { resolveAudioUrl, resolvePdfUrl } from './engine/assets.js';

const siteCache = new Map();
let activeAudioEl = null;

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatAudioTime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function stopGuideAudio() {
  if (activeAudioEl) {
    try {
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.ontimeupdate = null;
      activeAudioEl.onloadedmetadata = null;
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch (e) {}
    activeAudioEl = null;
  }
}

function playGuideVoice({ audioUrl, onEnd, onError }) {
  stopGuideAudio();
  if (!audioUrl) {
    if (typeof onError === 'function') onError('Audio clip is unavailable for this stop.');
    if (typeof onEnd === 'function') onEnd();
    return;
  }
  const audio = new Audio(resolveAudioUrl(audioUrl));
  activeAudioEl = audio;
  audio.onended = () => {
    activeAudioEl = null;
    if (typeof onEnd === 'function') onEnd();
  };
  audio.onerror = () => {
    activeAudioEl = null;
    if (typeof onError === 'function') onError('Audio could not be streamed offline. Read the card notes below.');
    if (typeof onEnd === 'function') onEnd();
  };
  audio.play().catch(() => {
    activeAudioEl = null;
    if (typeof onError === 'function') onError('Tap Play again to enable audio playback.');
    if (typeof onEnd === 'function') onEnd();
  });
}

async function fetchSiteJson(siteId) {
  if (!siteId) throw new Error('Missing AQA Historic Environment siteId');
  if (siteCache.has(siteId)) return siteCache.get(siteId);
  const res = await fetch(`/data/aqa_historic_environments/${encodeURIComponent(siteId)}.json`);
  if (!res.ok) {
    throw new Error(`Site file not found (${res.status}): ${siteId}.json`);
  }
  const data = await res.json();
  siteCache.set(siteId, data);
  return data;
}

function loadSavedSeals(siteId) {
  try {
    const raw = localStorage.getItem(`hh_aqa_he_seals_${siteId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveSeals(siteId, sealIds) {
  try {
    localStorage.setItem(`hh_aqa_he_seals_${siteId}`, JSON.stringify(Array.from(new Set(sealIds))));
  } catch (e) {}
}

function resolveInitialYear(unitId, sites) {
  if (!Array.isArray(sites) || sites.length === 0) return '';
  try {
    const params = new URLSearchParams(window.location.search);
    const urlYear = params.get('site');
    if (urlYear && sites.some((s) => String(s.year) === String(urlYear))) {
      return String(urlYear);
    }
    const stored = localStorage.getItem(`hh_aqa_he_year_${unitId || 'aqa'}`);
    if (stored && sites.some((s) => String(s.year) === String(stored))) {
      return String(stored);
    }
  } catch (e) {}
  return String(sites[0].year);
}

function persistSelectedYear(unitId, year) {
  try {
    localStorage.setItem(`hh_aqa_he_year_${unitId || 'aqa'}`, String(year));
    const url = new URL(window.location.href);
    url.searchParams.set('site', String(year));
    window.history.replaceState(window.history.state, '', url.toString());
  } catch (e) {}
}

/**
 * Mount the interactive 2-Mode AQA Historic Environment Studio inside `container`.
 *
 * @param {HTMLElement} container
 * @param {Object} config
 * @param {string} config.unitId - e.g. 'aqa_elizabethan_england'
 * @param {string} [config.paperLabel] - e.g. 'AQA Paper 2B • Question 4 (16 Marks)'
 * @param {Array<{year: string|number, siteId: string, label: string}>} config.sites
 */
export async function renderAqaHistoricEnvironmentStudio(container, config = {}) {
  if (!container) return;
  const unitId = config.unitId || 'aqa_elizabethan_england';
  const sites = Array.isArray(config.sites) ? config.sites : [];

  const studioState = {
    selectedYear: resolveInitialYear(unitId, sites),
    siteData: null,
    loadError: null,
    mode: 'tour', // 'tour' | 'challenge'
    phaseIdx: 0,
    activePinId: null,
    zoom: 1,
    isSpeaking: false,
    autoTourRunning: false,
    stopAudioNotice: '',
    // Master Museum Audio Guide state
    masterPlaying: false,
    masterCurrentTime: 0,
    masterDuration: 0,
    masterRate: 1,
    masterNotice: '',
    // Challenge state
    unlockedSeals: [],
    challengeIdx: 0,
    challengeStep: 'locate', // 'locate' | 'link' | 'complete'
    challengeFeedback: null,
    // Workbench tabs
    activeTab: 'lenses', // 'lenses' | 'linker' | 'sandbox'
    activeLensIdx: 0,
    showAllLenses: false,
    // Linker state
    selectedFeatureIdx: null,
    matchedIndices: [],
    linkerFeedback: null,
    // Sandbox state
    selectedStatementIdx: 0,
    sortPicks: {}, // cardIdx -> 'supports' | 'other'
    sandboxChecked: false,
    showWagoll: false,
  };

  function getActiveSiteMeta() {
    return sites.find((s) => String(s.year) === String(studioState.selectedYear)) || sites[0] || null;
  }

  function getActivePhaseAndHotspots() {
    const data = studioState.siteData;
    if (!data) return { phase: null, imageUrl: '', imageAlt: '', hotspots: [] };
    if (data.mode === 'battle' && Array.isArray(data.phases) && data.phases.length > 0) {
      const phase = data.phases[studioState.phaseIdx] || data.phases[0];
      return {
        phase,
        imageUrl: phase.imageUrl || data.visual?.imageUrl || '',
        imageAlt: phase.imageAlt || phase.label || data.siteName || 'Tactical map',
        hotspots: Array.isArray(phase.hotspots) ? phase.hotspots : data.hotspots || [],
      };
    }
    return {
      phase: null,
      imageUrl: data.visual?.imageUrl || '',
      imageAlt: data.visual?.imageAlt || data.siteName || 'Historic site plan',
      hotspots: Array.isArray(data.hotspots) ? data.hotspots : [],
    };
  }

  function getAllHotspotsFlat() {
    const data = studioState.siteData;
    if (!data) return [];
    if (data.mode === 'battle' && Array.isArray(data.phases)) {
      const seen = new Set();
      const out = [];
      data.phases.forEach((p, pIdx) => {
        (p.hotspots || []).forEach((h) => {
          if (!seen.has(h.id)) {
            seen.add(h.id);
            out.push({ ...h, _phaseIdx: pIdx });
          }
        });
      });
      return out;
    }
    return Array.isArray(data.hotspots) ? data.hotspots : [];
  }

  async function loadSelectedSite() {
    stopGuideAudio();
    studioState.isSpeaking = false;
    studioState.autoTourRunning = false;
    studioState.stopAudioNotice = '';
    studioState.masterPlaying = false;
    studioState.masterCurrentTime = 0;
    studioState.masterDuration = 0;
    studioState.masterNotice = '';
    studioState.loadError = null;
    studioState.siteData = null;
    render();

    const meta = getActiveSiteMeta();
    if (!meta || !meta.siteId) {
      studioState.loadError = 'No Historic Environment site is configured for this exam year yet.';
      render();
      return;
    }

    try {
      const data = await fetchSiteJson(meta.siteId);
      studioState.siteData = data;
      studioState.phaseIdx = 0;
      studioState.zoom = 1;
      const { hotspots } = getActivePhaseAndHotspots();
      studioState.activePinId = hotspots[0]?.id || null;
      studioState.unlockedSeals = loadSavedSeals(meta.siteId);
      studioState.challengeIdx = Math.min(
        studioState.unlockedSeals.length,
        Math.max(0, (data.inspector_missions || []).length - 1)
      );
      studioState.challengeStep =
        (data.inspector_missions || []).length > 0 &&
        studioState.unlockedSeals.length >= (data.inspector_missions || []).length
          ? 'complete'
          : 'locate';
      studioState.challengeFeedback = null;
      studioState.activeLensIdx = 0;
      studioState.showAllLenses = false;
      studioState.selectedFeatureIdx = null;
      studioState.matchedIndices = [];
      studioState.linkerFeedback = null;
      studioState.selectedStatementIdx = 0;
      studioState.sortPicks = {};
      studioState.sandboxChecked = false;
      studioState.showWagoll = false;
      render();
    } catch (err) {
      studioState.loadError = err.message || 'Unable to load Historic Environment site data.';
      render();
    }
  }

  function renderTourPane(hotspots) {
    const active = hotspots.find((h) => h.id === studioState.activePinId) || hotspots[0];
    if (!active) {
      return `<p style="color:#64748b;font-size:0.9rem;">Select a numbered pin on the site plan to inspect its physical evidence and wider AQA context.</p>`;
    }
    const idx = hotspots.findIndex((h) => h.id === active.id);
    const hasPrev = idx > 0;
    const hasNext = idx < hotspots.length - 1;

    return `
      <span class="aqa-he-stop-badge">
        <i class="fa-solid fa-headphones"></i>
        <span>Guided Stop ${idx + 1} of ${hotspots.length}</span>
      </span>
      <h3 class="aqa-he-stop-title">${esc(active.label)}</h3>

      <div class="aqa-he-split-box">
        <div class="aqa-he-card-feature">
          <div class="aqa-he-card-label">
            <i class="fa-solid fa-landmark"></i>
            <span>Physical Feature on Site</span>
          </div>
          <p class="aqa-he-card-body">${esc(active.physicalFeature)}</p>
        </div>

        <div class="aqa-he-card-context">
          <div class="aqa-he-card-label">
            <i class="fa-solid fa-diagram-project"></i>
            <span>Wider AQA Context Link (AO1 + AO2)</span>
          </div>
          <p class="aqa-he-card-body">${esc(active.widerContextLink)}</p>
        </div>
      </div>

      <div class="aqa-he-audio-controls">
        <button type="button" class="aqa-he-btn-primary" data-he-action="speak-stop">
          <i class="fa-solid ${studioState.isSpeaking ? 'fa-stop' : 'fa-volume-high'}"></i>
          <span>${studioState.isSpeaking ? 'Stop Guide' : 'Historian Guide'}</span>
        </button>
        <button type="button" class="aqa-he-btn-secondary" data-he-action="auto-tour">
          <i class="fa-solid ${studioState.autoTourRunning ? 'fa-pause' : 'fa-play'}"></i>
          <span>${studioState.autoTourRunning ? 'Pause Tour' : 'Play Full Tour'}</span>
        </button>
        <button type="button" class="aqa-he-btn-secondary" data-he-action="prev-stop" ${hasPrev ? '' : 'disabled style="opacity:0.45;cursor:not-allowed;"'}>
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        <button type="button" class="aqa-he-btn-secondary" data-he-action="next-stop" ${hasNext ? '' : 'disabled style="opacity:0.45;cursor:not-allowed;"'}>
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>
      ${
        studioState.stopAudioNotice
          ? `<div class="aqa-he-audio-notice">${esc(studioState.stopAudioNotice)}</div>`
          : ''
      }
    `;
  }

  function renderChallengePane() {
    const data = studioState.siteData;
    const missions = Array.isArray(data?.inspector_missions) ? data.inspector_missions : [];
    if (missions.length === 0) {
      return `<p style="color:#64748b;font-size:0.9rem;">Site Inspector Challenge missions are being prepared for this site.</p>`;
    }

    const sealsHtml = missions
      .map((m, i) => {
        const unlocked = studioState.unlockedSeals.includes(m.id);
        const isCurrent = studioState.challengeStep !== 'complete' && i === studioState.challengeIdx;
        const cls = unlocked ? 'is-unlocked' : isCurrent ? 'is-current' : '';
        return `<span class="aqa-he-seal-pill ${cls}"><i class="fa-solid ${unlocked ? 'fa-circle-check' : 'fa-lock'}"></i> Seal ${i + 1}</span>`;
      })
      .join('');

    if (studioState.challengeStep === 'complete') {
      const wagoll =
        data.essay_sandbox?.statements?.[0]?.modelJudgement ||
        'All 5 Curator Seals unlocked! You consistently linked physical site features directly to wider historical context without falling into the tour-guide trap.';
      return `
        <span class="aqa-he-stop-badge" style="background:#ecfdf5;border-color:#6ee7b7;color:#047857;">
          <i class="fa-solid fa-award"></i>
          <span>Master Site Inspector — 5/5 Curator Seals Unlocked</span>
        </span>
        <div class="aqa-he-seals-row">${sealsHtml}</div>
        <div class="aqa-he-wagoll-box" style="margin-top:4px;">
          <h4><i class="fa-solid fa-unlock-keyhole"></i> Unlocked Level 4 (16-Mark) Model Verdict</h4>
          <p>${esc(wagoll)}</p>
        </div>
        <div class="aqa-he-audio-controls">
          <button type="button" class="aqa-he-btn-secondary" data-he-action="reset-challenge">
            <i class="fa-solid fa-rotate-left"></i> Replay Inspector Challenge
          </button>
        </div>
      `;
    }

    const mission = missions[studioState.challengeIdx] || missions[0];
    const feedbackHtml = studioState.challengeFeedback
      ? `<div class="aqa-he-feedback-banner ${studioState.challengeFeedback.ok ? 'is-ok' : 'is-err'}">${esc(studioState.challengeFeedback.text)}</div>`
      : '';

    if (studioState.challengeStep === 'locate') {
      return `
        <span class="aqa-he-stop-badge" style="background:#fffbeb;border-color:#fcd34d;color:#92400e;">
          <i class="fa-solid fa-magnifying-glass-location"></i>
          <span>Curator Seal ${studioState.challengeIdx + 1} of ${missions.length} • Step 1: Locate</span>
        </span>
        <div class="aqa-he-seals-row">${sealsHtml}</div>
        ${feedbackHtml}
        <div class="aqa-he-challenge-clue">
          <strong>Inspector Clue:</strong> ${esc(mission.clue)}
        </div>
        <p style="margin:0;font-size:0.86rem;color:#475569;">
          Tap the matching numbered pin on the ${data.mode === 'battle' ? 'tactical map (switch battle phase if needed)' : 'site floorplan'} to log this piece of physical evidence.
        </p>
      `;
    }

    return `
      <span class="aqa-he-stop-badge" style="background:#f5f3ff;border-color:#c4b5fd;color:#5b21b6;">
        <i class="fa-solid fa-link"></i>
        <span>Curator Seal ${studioState.challengeIdx + 1} of ${missions.length} • Step 2: Beat the Tour-Guide Trap</span>
      </span>
      <div class="aqa-he-seals-row">${sealsHtml}</div>
      ${feedbackHtml}
      <p style="margin:0;font-size:0.9rem;font-weight:700;color:#0f172a;">
        ${esc(mission.contextPrompt || 'Which wider AQA historical argument does this physical feature prove?')}
      </p>
      <div class="aqa-he-option-list">
        ${(mission.contextOptions || [])
          .map(
            (opt, oIdx) => `
          <button type="button" class="aqa-he-option-btn" data-he-action="answer-seal" data-opt-idx="${oIdx}">
            ${esc(opt.text)}
          </button>
        `
          )
          .join('')}
      </div>
    `;
  }

  function renderWorkbench() {
    const data = studioState.siteData;
    if (!data) return '';

    let bodyHtml = '';
    if (studioState.activeTab === 'lenses') {
      const lenses = Array.isArray(data.five_lenses) ? data.five_lenses : [];
      const activeLens = lenses[studioState.activeLensIdx] || lenses[0];
      bodyHtml = `
        <div class="aqa-he-lens-stepper">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <strong style="font-size:0.88rem;color:#2e1065;">AQA 5 Core Criteria for Historic Environment Essays</strong>
            <button type="button" class="aqa-he-btn-secondary" style="padding:5px 10px;font-size:0.78rem;" data-he-action="toggle-all-lenses">
              ${studioState.showAllLenses ? 'Single-Card View' : 'Show All 5 Lenses'}
            </button>
          </div>
          ${
            studioState.showAllLenses
              ? lenses
                  .map(
                    (l) => `
                <div class="aqa-he-lens-card">
                  <h4>${esc(l.lens)}: ${esc(l.headline)}</h4>
                  <p>${esc(l.analysis)}</p>
                </div>
              `
                  )
                  .join('')
              : `
                <div class="aqa-he-lens-pills">
                  ${lenses
                    .map(
                      (l, i) => `
                    <button type="button" class="aqa-he-lens-pill ${i === studioState.activeLensIdx ? 'is-active' : ''}" data-he-action="pick-lens" data-lens-idx="${i}">
                      ${i + 1}. ${esc(l.lens)}
                    </button>
                  `
                    )
                    .join('')}
                </div>
                ${
                  activeLens
                    ? `
                  <div class="aqa-he-lens-card">
                    <h4>${esc(activeLens.lens)} — ${esc(activeLens.headline)}</h4>
                    <p>${esc(activeLens.analysis)}</p>
                  </div>
                `
                    : ''
                }
              `
          }
        </div>
      `;
    } else if (studioState.activeTab === 'linker') {
      const pairs = Array.isArray(data.feature_linker) ? data.feature_linker : [];
      // Deterministic permutation for right column so pairs never line up identically
      const rightOrder = pairs.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % pairs.length) - ((b * 7 + 3) % pairs.length));
      const allDone = pairs.length > 0 && studioState.matchedIndices.length >= pairs.length;
      bodyHtml = `
        <div>
          <p style="margin:0 0 10px 0;font-size:0.88rem;color:#334155;">
            <strong>Avoid the Tour-Guide Trap:</strong> Tap a physical feature on the left, then tap the wider historical argument it proves on the right (${studioState.matchedIndices.length}/${pairs.length} matched).
          </p>
          ${
            studioState.linkerFeedback
              ? `<div class="aqa-he-feedback-banner ${studioState.linkerFeedback.ok ? 'is-ok' : 'is-err'}">${esc(studioState.linkerFeedback.text)}</div>`
              : ''
          }
          <div class="aqa-he-linker-grid">
            <div class="aqa-he-linker-col">
              <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;color:#475569;">1. Concrete Site Feature</div>
              ${pairs
                .map((p, idx) => {
                  const matched = studioState.matchedIndices.includes(idx);
                  const selected = studioState.selectedFeatureIdx === idx;
                  return `
                    <button type="button" class="aqa-he-linker-card ${matched ? 'is-matched' : selected ? 'is-selected' : ''}" data-he-action="pick-linker-left" data-idx="${idx}" ${matched ? 'disabled' : ''}>
                      ${matched ? '<i class="fa-solid fa-check"></i> ' : ''}${esc(p.feature)}
                    </button>
                  `;
                })
                .join('')}
            </div>
            <div class="aqa-he-linker-col">
              <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;color:#5b21b6;">2. Wider AQA Argument</div>
              ${rightOrder
                .map((origIdx) => {
                  const p = pairs[origIdx];
                  const matched = studioState.matchedIndices.includes(origIdx);
                  return `
                    <button type="button" class="aqa-he-linker-card ${matched ? 'is-matched' : ''}" data-he-action="pick-linker-right" data-idx="${origIdx}" ${matched ? 'disabled' : ''}>
                      ${matched ? '<i class="fa-solid fa-check"></i> ' : ''}${esc(p.widerContext)}
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
          ${
            allDone
              ? `<div style="margin-top:12px;"><button type="button" class="aqa-he-btn-secondary" data-he-action="reset-linker"><i class="fa-solid fa-rotate-left"></i> Reset Linker Drill</button></div>`
              : ''
          }
        </div>
      `;
    } else if (studioState.activeTab === 'sandbox') {
      const statements = Array.isArray(data.essay_sandbox?.statements) ? data.essay_sandbox.statements : [];
      const stmt = statements[studioState.selectedStatementIdx] || statements[0];
      if (!stmt) {
        bodyHtml = `<p style="color:#64748b;">Essay statements are being prepared for this site.</p>`;
      } else {
        const cards = Array.isArray(stmt.cards) ? stmt.cards : [];
        let correctCount = 0;
        cards.forEach((c, idx) => {
          if (studioState.sortPicks[idx] === c.bucket) correctCount += 1;
        });
        bodyHtml = `
          <div>
            <label style="display:block;font-size:0.76rem;font-weight:800;text-transform:uppercase;color:#5b21b6;margin-bottom:5px;">
              Choose Likely AQA 16-Mark Q4 Statement
            </label>
            <select class="aqa-he-statement-select" data-he-action="change-statement">
              ${statements
                .map(
                  (s, i) => `
                <option value="${i}" ${i === studioState.selectedStatementIdx ? 'selected' : ''}>
                  ${esc(s.statement)}
                </option>
              `
                )
                .join('')}
            </select>

            <div class="aqa-he-sort-list">
              ${cards
                .map((c, idx) => {
                  const pick = studioState.sortPicks[idx];
                  const isRight = studioState.sandboxChecked && pick === c.bucket;
                  const isWrong = studioState.sandboxChecked && pick && pick !== c.bucket;
                  return `
                    <div class="aqa-he-sort-row" style="${isRight ? 'border-color:#10b981;background:#f0fdf4;' : isWrong ? 'border-color:#ef4444;background:#fef2f2;' : ''}">
                      <div style="font-size:0.9rem;line-height:1.45;color:#0f172a;">${esc(c.text)}</div>
                      <div class="aqa-he-sort-actions">
                        <button type="button" class="aqa-he-sort-pill ${pick === 'supports' ? 'is-picked' : ''}" data-he-action="sort-card" data-card-idx="${idx}" data-bucket="supports">
                          Supports Statement
                        </button>
                        <button type="button" class="aqa-he-sort-pill ${pick === 'other' ? 'is-picked' : ''}" data-he-action="sort-card" data-card-idx="${idx}" data-bucket="other">
                          Other Factor Shown by Site
                        </button>
                      </div>
                      ${
                        studioState.sandboxChecked
                          ? `<div style="font-size:0.8rem;color:#334155;"><strong>Examiner Note:</strong> ${esc(c.explanation || (c.bucket === 'supports' ? 'Directly supports the named factor in the statement.' : 'Provides a vital counter-factor shown by the site for Level 4 balance.'))}</div>`
                          : ''
                      }
                    </div>
                  `;
                })
                .join('')}
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
              <button type="button" class="aqa-he-btn-primary" data-he-action="check-sandbox">
                <i class="fa-solid fa-check-double"></i> Check My Essay Plan
              </button>
              <button type="button" class="aqa-he-btn-secondary" data-he-action="toggle-wagoll">
                <i class="fa-solid fa-book-open"></i> ${studioState.showWagoll ? 'Hide Level 4 Verdict' : 'Reveal Level 4 Model Judgement'}
              </button>
            </div>

            ${
              studioState.sandboxChecked
                ? `<div class="aqa-he-feedback-banner ${correctCount === cards.length ? 'is-ok' : 'is-err'}" style="margin-top:12px;">
                    Plan Score: ${correctCount} / ${cards.length} evidence cards sorted accurately into balanced paragraphs.
                  </div>`
                : ''
            }

            ${
              studioState.showWagoll
                ? `
                  <div class="aqa-he-wagoll-box">
                    <h4><i class="fa-solid fa-star"></i> Level 4 (16-Mark) Sustained Model Judgement</h4>
                    <p>${esc(stmt.modelJudgement)}</p>
                  </div>
                `
                : ''
            }

            ${
              data.trap_vs_upgrade
                ? `
                  <details class="aqa-he-trap-upgrade" open>
                    <summary>
                      <i class="fa-solid fa-scale-balanced"></i>
                      <span>Beat the Tour-Guide Trap: Level 2 vs Level 4 Paragraph Upgrade</span>
                    </summary>
                    <div class="aqa-he-trap-body">
                      <div class="aqa-he-trap-focus"><strong>Exam Focus:</strong> ${esc(data.trap_vs_upgrade.questionFocus)}</div>
                      <div class="aqa-he-trap-grid">
                        <div class="aqa-he-trap-card is-trap">
                          <h5><i class="fa-solid fa-triangle-exclamation"></i> ${esc(data.trap_vs_upgrade.level2Title || 'The Tour-Guide Trap (Level 2)')}</h5>
                          <p>${esc(data.trap_vs_upgrade.level2Paragraph)}</p>
                          <div class="aqa-he-trap-note"><strong>Why AQA caps this:</strong> ${esc(data.trap_vs_upgrade.level2WhyCapped)}</div>
                        </div>
                        <div class="aqa-he-trap-card is-upgrade">
                          <h5><i class="fa-solid fa-circle-check"></i> ${esc(data.trap_vs_upgrade.level4Title || 'Level 4 Analytical Upgrade (15–16/16)')}</h5>
                          <p>${esc(data.trap_vs_upgrade.level4Paragraph)}</p>
                          <div class="aqa-he-trap-note"><strong>Why this hits Level 4:</strong> ${esc(data.trap_vs_upgrade.level4WhyTopBand)}</div>
                        </div>
                      </div>
                    </div>
                  </details>
                `
                : ''
            }
          </div>
        `;
      }
    }

    return `
      <div class="aqa-he-workbench">
        <div class="aqa-he-tabs">
          <button type="button" class="aqa-he-tab-btn ${studioState.activeTab === 'lenses' ? 'is-active' : ''}" data-he-action="set-tab" data-tab="lenses">
            <i class="fa-solid fa-layer-group"></i> 5-Lens AQA Spec
          </button>
          <button type="button" class="aqa-he-tab-btn ${studioState.activeTab === 'linker' ? 'is-active' : ''}" data-he-action="set-tab" data-tab="linker">
            <i class="fa-solid fa-link"></i> Feature &rarr; Big Picture Drill
          </button>
          <button type="button" class="aqa-he-tab-btn ${studioState.activeTab === 'sandbox' ? 'is-active' : ''}" data-he-action="set-tab" data-tab="sandbox">
            <i class="fa-solid fa-pen-nib"></i> 16-Mark Q4 Sandbox
          </button>
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  function render() {
    const meta = getActiveSiteMeta();
    const data = studioState.siteData;
    const { phase, imageUrl, imageAlt, hotspots } = getActivePhaseAndHotspots();
    const rawPackPdfUrl = data?.packPdfUrl || (meta?.siteId ? `/pdfs/${unitId}/${meta.siteId}_pack.pdf` : '');
    const packPdfUrl = rawPackPdfUrl ? resolvePdfUrl(rawPackPdfUrl) : '';

    const yearPillsHtml = sites
      .map(
        (s) => `
      <button type="button" class="aqa-he-year-btn ${String(s.year) === String(studioState.selectedYear) ? 'is-active' : ''}" data-he-action="select-year" data-year="${esc(s.year)}">
        <span>${esc(s.year)}</span>
        <span style="opacity:0.82;font-weight:600;">${esc(s.shortLabel || s.label)}</span>
      </button>
    `
      )
      .join('');

    let mainBodyHtml = '';
    if (studioState.loadError) {
      mainBodyHtml = `
        <div style="padding:28px 22px;text-align:center;color:#475569;">
          <i class="fa-solid fa-compass-drafting" style="font-size:1.8rem;color:#7c3aed;margin-bottom:8px;"></i>
          <h4 style="margin:0 0 6px 0;color:#0f172a;">Site Module Loading Pending</h4>
          <p style="margin:0;font-size:0.9rem;">${esc(studioState.loadError)}</p>
        </div>
      `;
    } else if (!data) {
      mainBodyHtml = `
        <div style="padding:36px 22px;text-align:center;color:#64748b;">
          <i class="fa-solid fa-spinner fa-spin" style="font-size:1.5rem;color:#5b21b6;"></i>
          <p style="margin:10px 0 0 0;font-size:0.9rem;">Loading ${esc(meta?.label || 'Historic Environment')} Studio…</p>
        </div>
      `;
    } else {
      const phaseBarHtml =
        data.mode === 'battle' && Array.isArray(data.phases) && data.phases.length > 0
          ? `
            <div class="aqa-he-phase-bar">
              ${data.phases
                .map(
                  (p, i) => `
                <button type="button" class="aqa-he-phase-btn ${i === studioState.phaseIdx ? 'is-active' : ''}" data-he-action="select-phase" data-phase-idx="${i}">
                  ${esc(p.label)}
                </button>
              `
                )
                .join('')}
            </div>
          `
          : '';

      const pinsHtml = hotspots
        .map((h, i) => {
          const isActive = studioState.mode === 'tour' && h.id === studioState.activePinId;
          const isSealed =
            studioState.mode === 'challenge' &&
            (data.inspector_missions || []).some(
              (m) => m.targetHotspotId === h.id && studioState.unlockedSeals.includes(m.id)
            );
          return `
            <button
              type="button"
              class="aqa-he-pin ${isActive ? 'is-active' : ''} ${isSealed ? 'is-sealed' : ''}"
              style="left:${Number(h.xPct || 50)}%;top:${Number(h.yPct || 50)}%;"
              data-he-action="click-pin"
              data-pin-id="${esc(h.id)}"
              title="${esc(h.label)}"
              aria-label="Inspect ${esc(h.label)}"
            >${i + 1}</button>
          `;
        })
        .join('');

      mainBodyHtml = `
        <div class="aqa-he-mode-bar">
          <div class="aqa-he-mode-switch">
            <button type="button" class="aqa-he-mode-btn ${studioState.mode === 'tour' ? 'is-active' : ''}" data-he-action="set-mode" data-mode="tour">
              <i class="fa-solid fa-headphones"></i> Guided Audio Tour
            </button>
            <button type="button" class="aqa-he-mode-btn ${studioState.mode === 'challenge' ? 'is-active' : ''}" data-he-action="set-mode" data-mode="challenge">
              <i class="fa-solid fa-shield-halved"></i> Site Inspector Challenge (${studioState.unlockedSeals.length}/${(data.inspector_missions || []).length})
            </button>
          </div>
          ${
            packPdfUrl
              ? `<a class="aqa-he-pack-link" href="${esc(packPdfUrl)}" target="_blank" rel="noopener">
                  <i class="fa-solid fa-file-pdf"></i> 8-Page Site Booklet (PDF)
                </a>`
              : ''
          }
        </div>

        ${
          data.masterAudioGuide?.audioUrl
            ? `
              <div class="aqa-he-master-guide" aria-label="Full Museum Audio Guide">
                <div class="aqa-he-master-row">
                  <button type="button" class="aqa-he-master-play-btn ${studioState.masterPlaying ? 'is-playing' : ''}" data-he-action="toggle-master-guide" aria-label="${studioState.masterPlaying ? 'Pause Full Museum Audio Guide' : 'Play Full Museum Audio Guide'}">
                    <i class="fa-solid ${studioState.masterPlaying ? 'fa-pause' : 'fa-play'}"></i>
                  </button>
                  <div class="aqa-he-master-meta">
                    <div class="aqa-he-master-badges">
                      <span class="aqa-he-master-badge"><i class="fa-solid fa-headphones"></i> Full Museum Audio Guide</span>
                      <span class="aqa-he-master-spec-tag">All 7 AQA Spec Lenses · ${esc(data.masterAudioGuide.voiceLabel || 'British Historian')} · ${esc(data.masterAudioGuide.durationHint || '3–4 mins')}</span>
                    </div>
                    <div class="aqa-he-master-title">${esc(data.masterAudioGuide.title || `${data.siteName} — Complete Audio Guide`)}</div>
                    <div class="aqa-he-master-scrubber-row">
                      <input
                        id="aqa-he-master-progress"
                        class="aqa-he-master-range"
                        type="range"
                        min="0"
                        max="${studioState.masterDuration > 0 ? Math.ceil(studioState.masterDuration) : 100}"
                        value="${studioState.masterDuration > 0 ? Math.floor(studioState.masterCurrentTime) : 0}"
                        data-he-action="seek-master-guide"
                        aria-label="Audio guide timeline"
                      />
                      <span id="aqa-he-master-time" class="aqa-he-master-time">
                        ${formatAudioTime(studioState.masterCurrentTime)} / ${studioState.masterDuration > 0 ? formatAudioTime(studioState.masterDuration) : esc(data.masterAudioGuide.durationHint || '3–4m')}
                      </span>
                      <button type="button" class="aqa-he-speed-btn" data-he-action="cycle-master-rate" title="Cycle playback speed">
                        ${studioState.masterRate}×
                      </button>
                    </div>
                  </div>
                </div>
                ${
                  studioState.masterNotice
                    ? `<div class="aqa-he-audio-notice" style="margin-top:8px;">${esc(studioState.masterNotice)}</div>`
                    : ''
                }
                ${
                  data.masterAudioGuide.script
                    ? `
                      <details class="aqa-he-transcript-details">
                        <summary><i class="fa-solid fa-file-lines"></i> Read Full Audio Guide Transcript</summary>
                        <p class="aqa-he-transcript-text">${esc(data.masterAudioGuide.script)}</p>
                      </details>
                    `
                    : ''
                }
              </div>
            `
            : ''
        }

        <div class="aqa-he-workspace">
          <div class="aqa-he-viewport-col">
            ${phaseBarHtml}
            <div class="aqa-he-stage-wrap">
              <div class="aqa-he-canvas-inner" style="transform:scale(${studioState.zoom});">
                ${
                  imageUrl
                    ? `<img class="aqa-he-visual-img" src="${esc(imageUrl)}" alt="${esc(imageAlt)}" loading="lazy" />`
                    : `<div class="aqa-he-svg-fallback">
                        <i class="fa-solid fa-map-location-dot" style="font-size:2rem;margin-bottom:8px;"></i>
                        <strong>${esc(data.siteName)}</strong>
                        <span style="font-size:0.84rem;">Tap numbered pins to explore site evidence</span>
                      </div>`
                }
                ${pinsHtml}
              </div>
            </div>
            <div class="aqa-he-zoom-bar">
              <span>${phase ? esc(`${phase.label} (${phase.date || ''}) — ${phase.summary || ''}`) : esc(data.visual?.caption || 'Click any numbered pin to inspect evidence (audio plays only on tap)')}</span>
              <div class="aqa-he-zoom-btns">
                <button type="button" class="aqa-he-zoom-btn" data-he-action="zoom-out" aria-label="Zoom out">&minus;</button>
                <button type="button" class="aqa-he-zoom-btn" data-he-action="zoom-reset">100%</button>
                <button type="button" class="aqa-he-zoom-btn" data-he-action="zoom-in" aria-label="Zoom in">+</button>
              </div>
            </div>
          </div>

          <div class="aqa-he-detail-col">
            ${studioState.mode === 'tour' ? renderTourPane(hotspots) : renderChallengePane()}
          </div>
        </div>

        ${renderWorkbench()}
      `;
    }

    container.innerHTML = `
      <section class="aqa-he-studio" aria-label="AQA Historic Environment Studio">
        <div class="aqa-he-header">
          <div class="aqa-he-header-top">
            <div>
              <div class="aqa-he-eyebrow">
                <i class="fa-solid fa-monument"></i>
                <span>${esc(config.paperLabel || 'AQA GCSE 8145 • Paper 2B Question 4 (16 Marks · 10% of GCSE)')}</span>
              </div>
              <h2 class="aqa-he-title">${esc(data?.siteName || meta?.label || 'AQA Historic Environment Studio')}</h2>
              <p class="aqa-he-subtitle">${esc(data?.summary || 'Switch your exam year below to explore your specified site, link physical features to wider historical context, and practise 16-mark essays.')}</p>
            </div>
            ${sites.length > 0 ? `<div class="aqa-he-year-pills" role="tablist" aria-label="Exam Year Selector">${yearPillsHtml}</div>` : ''}
          </div>
        </div>
        ${mainBodyHtml}
      </section>
    `;

    bindEvents();
  }

  function updateMasterScrubberDom() {
    const range = container.querySelector('#aqa-he-master-progress');
    const timeEl = container.querySelector('#aqa-he-master-time');
    if (range && studioState.masterDuration > 0) {
      range.max = String(Math.ceil(studioState.masterDuration));
      range.value = String(Math.floor(studioState.masterCurrentTime));
    }
    if (timeEl) {
      const durText =
        studioState.masterDuration > 0
          ? formatAudioTime(studioState.masterDuration)
          : studioState.siteData?.masterAudioGuide?.durationHint || '3–4m';
      timeEl.textContent = `${formatAudioTime(studioState.masterCurrentTime)} / ${durText}`;
    }
  }

  function toggleMasterGuideAudio() {
    const guide = studioState.siteData?.masterAudioGuide;
    if (!guide?.audioUrl) return;

    // Pause if currently playing master track
    if (studioState.masterPlaying && activeAudioEl) {
      try {
        activeAudioEl.pause();
      } catch (e) {}
      studioState.masterPlaying = false;
      render();
      return;
    }

    // Resume if paused on same master audio instance
    if (!studioState.masterPlaying && activeAudioEl && activeAudioEl.dataset?.heRole === 'master') {
      activeAudioEl.playbackRate = studioState.masterRate || 1;
      studioState.masterPlaying = true;
      studioState.masterNotice = '';
      render();
      activeAudioEl.play().catch(() => {
        studioState.masterPlaying = false;
        studioState.masterNotice = 'Tap Play again to start the Museum Audio Guide.';
        render();
      });
      return;
    }

    // Fresh start — stop any active hotspot stop audio first (Single-Stream Invariant)
    stopGuideAudio();
    studioState.isSpeaking = false;
    studioState.autoTourRunning = false;
    studioState.stopAudioNotice = '';
    studioState.masterNotice = '';

    const audio = new Audio(resolveAudioUrl(guide.audioUrl));
    audio.dataset.heRole = 'master';
    audio.playbackRate = studioState.masterRate || 1;
    activeAudioEl = audio;

    audio.onloadedmetadata = () => {
      studioState.masterDuration = Number(audio.duration) || 0;
      if (studioState.masterCurrentTime > 0 && studioState.masterCurrentTime < studioState.masterDuration) {
        try {
          audio.currentTime = studioState.masterCurrentTime;
        } catch (e) {}
      }
      updateMasterScrubberDom();
    };
    audio.ontimeupdate = () => {
      studioState.masterCurrentTime = Number(audio.currentTime) || 0;
      if (!studioState.masterDuration && audio.duration) {
        studioState.masterDuration = Number(audio.duration) || 0;
      }
      updateMasterScrubberDom();
    };
    audio.onended = () => {
      studioState.masterPlaying = false;
      studioState.masterCurrentTime = 0;
      activeAudioEl = null;
      render();
    };
    audio.onerror = () => {
      studioState.masterPlaying = false;
      activeAudioEl = null;
      studioState.masterNotice = 'Audio guide could not be streamed offline — open the full transcript below.';
      render();
    };

    studioState.masterPlaying = true;
    render();
    audio.play().catch(() => {
      studioState.masterPlaying = false;
      activeAudioEl = null;
      studioState.masterNotice = 'Tap Play again to start the Museum Audio Guide.';
      render();
    });
  }

  function speakCurrentStop(chainAutoTour = false) {
    const { hotspots } = getActivePhaseAndHotspots();
    const active = hotspots.find((h) => h.id === studioState.activePinId) || hotspots[0];
    if (!active) return;

    // Single-Stream Invariant: stop Master Audio Guide before playing hotspot clip
    studioState.masterPlaying = false;
    studioState.stopAudioNotice = '';
    studioState.isSpeaking = true;
    render();

    playGuideVoice({
      audioUrl: active.audioUrl || '',
      onError: (msg) => {
        studioState.stopAudioNotice = msg;
        studioState.autoTourRunning = false;
      },
      onEnd: () => {
        studioState.isSpeaking = false;
        if (chainAutoTour && studioState.autoTourRunning) {
          const idx = hotspots.findIndex((h) => h.id === active.id);
          if (idx >= 0 && idx < hotspots.length - 1) {
            studioState.activePinId = hotspots[idx + 1].id;
            speakCurrentStop(true);
            return;
          }
          studioState.autoTourRunning = false;
        }
        render();
      },
    });
  }

  function bindEvents() {
    container.querySelectorAll('[data-he-action]').forEach((el) => {
      const action = el.getAttribute('data-he-action');
      const evtName = el.tagName === 'SELECT' ? 'change' : action === 'seek-master-guide' ? 'input' : 'click';
      el.addEventListener(evtName, () => {
        const data = studioState.siteData;
        const { hotspots } = getActivePhaseAndHotspots();

        if (action === 'toggle-master-guide') {
          toggleMasterGuideAudio();
          return;
        }
        if (action === 'seek-master-guide') {
          const nextSec = Number(el.value || 0);
          studioState.masterCurrentTime = nextSec;
          if (activeAudioEl && activeAudioEl.dataset?.heRole === 'master') {
            try {
              activeAudioEl.currentTime = nextSec;
            } catch (e) {}
          }
          updateMasterScrubberDom();
          return;
        }
        if (action === 'cycle-master-rate') {
          const rates = [0.9, 1, 1.25];
          const curIdx = rates.indexOf(studioState.masterRate);
          studioState.masterRate = rates[(curIdx + 1) % rates.length];
          if (activeAudioEl && activeAudioEl.dataset?.heRole === 'master') {
            activeAudioEl.playbackRate = studioState.masterRate;
          }
          render();
          return;
        }

        if (action === 'select-year') {
          const yr = el.getAttribute('data-year');
          if (yr && yr !== studioState.selectedYear) {
            studioState.selectedYear = yr;
            persistSelectedYear(unitId, yr);
            loadSelectedSite();
          }
          return;
        }

        if (action === 'set-mode') {
          stopGuideAudio();
          studioState.isSpeaking = false;
          studioState.autoTourRunning = false;
          studioState.masterPlaying = false;
          studioState.stopAudioNotice = '';
          studioState.mode = el.getAttribute('data-mode') || 'tour';
          render();
          return;
        }

        if (action === 'select-phase') {
          stopGuideAudio();
          studioState.isSpeaking = false;
          studioState.autoTourRunning = false;
          studioState.masterPlaying = false;
          studioState.stopAudioNotice = '';
          studioState.phaseIdx = Number(el.getAttribute('data-phase-idx') || 0);
          const next = getActivePhaseAndHotspots();
          studioState.activePinId = next.hotspots[0]?.id || null;
          render();
          return;
        }

        if (action === 'zoom-in') {
          studioState.zoom = Math.min(1.6, Number((studioState.zoom + 0.15).toFixed(2)));
          render();
          return;
        }
        if (action === 'zoom-out') {
          studioState.zoom = Math.max(0.85, Number((studioState.zoom - 0.15).toFixed(2)));
          render();
          return;
        }
        if (action === 'zoom-reset') {
          studioState.zoom = 1;
          render();
          return;
        }

        if (action === 'click-pin') {
          const pinId = el.getAttribute('data-pin-id');
          if (studioState.mode === 'tour') {
            stopGuideAudio();
            studioState.isSpeaking = false;
            studioState.autoTourRunning = false;
            studioState.masterPlaying = false;
            studioState.stopAudioNotice = '';
            studioState.activePinId = pinId;
            render();
            return;
          }
          // Site Inspector Challenge — Locate Step
          if (studioState.challengeStep === 'locate') {
            const missions = data?.inspector_missions || [];
            const mission = missions[studioState.challengeIdx];
            if (mission && mission.targetHotspotId === pinId) {
              studioState.challengeStep = 'link';
              studioState.challengeFeedback = {
                ok: true,
                text: 'Spot on! Physical evidence logged. Now link it to wider historical context to unlock the seal.',
              };
            } else {
              const allPins = getAllHotspotsFlat();
              const clicked = allPins.find((p) => p.id === pinId);
              studioState.challengeFeedback = {
                ok: false,
                text: `Not quite — that pin shows "${clicked?.label || 'another area'}". Re-read the Inspector Clue and try another pin.`,
              };
            }
            render();
          }
          return;
        }

        if (action === 'speak-stop') {
          if (studioState.isSpeaking) {
            stopGuideAudio();
            studioState.isSpeaking = false;
            studioState.autoTourRunning = false;
            render();
          } else {
            studioState.autoTourRunning = false;
            speakCurrentStop(false);
          }
          return;
        }

        if (action === 'auto-tour') {
          if (studioState.autoTourRunning) {
            stopGuideAudio();
            studioState.isSpeaking = false;
            studioState.autoTourRunning = false;
            render();
          } else {
            studioState.autoTourRunning = true;
            speakCurrentStop(true);
          }
          return;
        }

        if (action === 'prev-stop' || action === 'next-stop') {
          stopGuideAudio();
          studioState.isSpeaking = false;
          studioState.autoTourRunning = false;
          studioState.masterPlaying = false;
          studioState.stopAudioNotice = '';
          const idx = hotspots.findIndex((h) => h.id === studioState.activePinId);
          const nextIdx = action === 'next-stop' ? idx + 1 : idx - 1;
          if (nextIdx >= 0 && nextIdx < hotspots.length) {
            studioState.activePinId = hotspots[nextIdx].id;
            render();
          }
          return;
        }

        if (action === 'answer-seal') {
          const optIdx = Number(el.getAttribute('data-opt-idx') || 0);
          const missions = data?.inspector_missions || [];
          const mission = missions[studioState.challengeIdx];
          const chosen = mission?.contextOptions?.[optIdx];
          if (!chosen) return;
          if (Boolean(chosen.isCorrect ?? chosen.correct)) {
            const meta = getActiveSiteMeta();
            studioState.unlockedSeals = Array.from(new Set([...studioState.unlockedSeals, mission.id]));
            if (meta?.siteId) saveSeals(meta.siteId, studioState.unlockedSeals);
            const nextIdx = studioState.challengeIdx + 1;
            if (nextIdx >= missions.length) {
              studioState.challengeStep = 'complete';
              studioState.challengeFeedback = null;
            } else {
              studioState.challengeIdx = nextIdx;
              studioState.challengeStep = 'locate';
              studioState.challengeFeedback = {
                ok: true,
                text: `Curator Seal unlocked! Moving to Seal ${nextIdx + 1} of ${missions.length}.`,
              };
            }
          } else {
            studioState.challengeFeedback = {
              ok: false,
              text:
                chosen.feedback ||
                'Watch out for the Tour-Guide Trap — that only describes the site instead of explaining wider historical context. Try again!',
            };
          }
          render();
          return;
        }

        if (action === 'reset-challenge') {
          const meta = getActiveSiteMeta();
          studioState.unlockedSeals = [];
          if (meta?.siteId) saveSeals(meta.siteId, []);
          studioState.challengeIdx = 0;
          studioState.challengeStep = 'locate';
          studioState.challengeFeedback = null;
          render();
          return;
        }

        if (action === 'set-tab') {
          studioState.activeTab = el.getAttribute('data-tab') || 'lenses';
          render();
          return;
        }
        if (action === 'pick-lens') {
          studioState.activeLensIdx = Number(el.getAttribute('data-lens-idx') || 0);
          render();
          return;
        }
        if (action === 'toggle-all-lenses') {
          studioState.showAllLenses = !studioState.showAllLenses;
          render();
          return;
        }

        if (action === 'pick-linker-left') {
          studioState.selectedFeatureIdx = Number(el.getAttribute('data-idx'));
          studioState.linkerFeedback = null;
          render();
          return;
        }
        if (action === 'pick-linker-right') {
          const rightIdx = Number(el.getAttribute('data-idx'));
          if (studioState.selectedFeatureIdx === null) {
            studioState.linkerFeedback = {
              ok: false,
              text: 'First tap a Concrete Site Feature on the left, then tap its matching Wider AQA Argument on the right.',
            };
          } else if (studioState.selectedFeatureIdx === rightIdx) {
            studioState.matchedIndices = Array.from(new Set([...studioState.matchedIndices, rightIdx]));
            studioState.selectedFeatureIdx = null;
            studioState.linkerFeedback = {
              ok: true,
              text: 'Strong AO1 + AO2 link! Physical evidence paired with wider historical significance.',
            };
          } else {
            studioState.linkerFeedback = {
              ok: false,
              text: 'Not a match — check which wider historical argument is specifically proven by that physical detail.',
            };
          }
          render();
          return;
        }
        if (action === 'reset-linker') {
          studioState.selectedFeatureIdx = null;
          studioState.matchedIndices = [];
          studioState.linkerFeedback = null;
          render();
          return;
        }

        if (action === 'change-statement') {
          studioState.selectedStatementIdx = Number(el.value || 0);
          studioState.sortPicks = {};
          studioState.sandboxChecked = false;
          studioState.showWagoll = false;
          render();
          return;
        }
        if (action === 'sort-card') {
          const cIdx = Number(el.getAttribute('data-card-idx'));
          const bucket = el.getAttribute('data-bucket');
          studioState.sortPicks[cIdx] = bucket;
          studioState.sandboxChecked = false;
          render();
          return;
        }
        if (action === 'check-sandbox') {
          studioState.sandboxChecked = true;
          render();
          return;
        }
        if (action === 'toggle-wagoll') {
          studioState.showWagoll = !studioState.showWagoll;
          render();
          return;
        }
      });
    });
  }

  await loadSelectedSite();
}

export async function openAqaHistoricEnvironmentModal(config = {}) {
  const existing = document.getElementById('aqa-he-modal-backdrop');
  if (existing) existing.remove();

  const backdrop = document.createElement('div');
  backdrop.id = 'aqa-he-modal-backdrop';
  backdrop.className = 'aqa-he-modal-backdrop';
  backdrop.innerHTML = `
    <div class="aqa-he-modal-shell">
      <button type="button" class="aqa-he-modal-close" id="aqa-he-modal-close-btn">
        <i class="fa-solid fa-xmark"></i> Close Studio
      </button>
      <div id="aqa-he-modal-mount"></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const closeModal = () => {
    stopGuideAudio();
    backdrop.remove();
  };
  backdrop.querySelector('#aqa-he-modal-close-btn')?.addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  const mountEl = backdrop.querySelector('#aqa-he-modal-mount');
  await renderAqaHistoricEnvironmentStudio(mountEl, config);
}
