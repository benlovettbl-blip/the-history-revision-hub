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
import { canAccessUnitPdfs, isStaffModeActive } from './data/unit_resources_catalog.js';
import { tryConfigureIosPlaybackSession } from './engine/ios_audio_unlock.js';

const siteCache = new Map();
let sharedHeAudioEl = null;
let heAudioToken = 0;
let activeAudioEl = null;

function getSharedHeAudioEl() {
  if (!sharedHeAudioEl && typeof Audio !== 'undefined') {
    sharedHeAudioEl = new Audio();
    sharedHeAudioEl.preload = 'auto';
  }
  return sharedHeAudioEl;
}

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderBoldSafeHtml(val) {
  return esc(val)
    .replace(/&lt;b&gt;/gi, '<strong>')
    .replace(/&lt;\/b&gt;/gi, '</strong>');
}

function loadRecallProgress(siteId) {
  try {
    const raw = sessionStorage.getItem(`hh_aqa_he_recall_${siteId}`);
    if (!raw) return { got: [], missed: [] };
    const p = JSON.parse(raw);
    return {
      got: Array.isArray(p?.got) ? p.got : [],
      missed: Array.isArray(p?.missed) ? p.missed : [],
    };
  } catch (e) {
    return { got: [], missed: [] };
  }
}

function saveRecallProgress(siteId, gotIds, missedIds) {
  try {
    sessionStorage.setItem(
      `hh_aqa_he_recall_${siteId}`,
      JSON.stringify({
        got: Array.from(new Set(gotIds)),
        missed: Array.from(new Set(missedIds)),
      })
    );
  } catch (e) {}
}

function openPlateLightbox(plate) {
  if (typeof document === 'undefined' || !plate?.imageUrl) return;
  document.getElementById('aqa-he-plate-lightbox')?.remove();
  const dlg = document.createElement('dialog');
  dlg.id = 'aqa-he-plate-lightbox';
  dlg.className = 'aqa-he-plate-dialog';
  dlg.setAttribute('aria-label', plate.title || 'Historical Plate');
  dlg.setAttribute('closedby', 'any');
  dlg.innerHTML = `
    <div class="aqa-he-plate-dialog-shell">
      <div class="aqa-he-plate-dialog-head">
        <div>
          <span class="aqa-he-plate-badge">${esc(plate.rightsBadge || 'Public Domain Archive')}</span>
          <h3>${esc(plate.title)}</h3>
        </div>
        <button type="button" class="aqa-he-plate-close" aria-label="Close plate viewer" autofocus>
          <i class="fa-solid fa-xmark" aria-hidden="true"></i> Close
        </button>
      </div>
      <div class="aqa-he-plate-dialog-imgwrap">
        <img src="${esc(plate.imageUrl)}" alt="${esc(plate.title)}" />
      </div>
      <div class="aqa-he-plate-dialog-body">
        <p class="aqa-he-plate-dialog-cap">${esc(plate.caption || '')}</p>
        ${plate.examHook ? `<div class="aqa-he-plate-dialog-hook"><strong>How to use in Q4 (16 marks):</strong> ${esc(plate.examHook)}</div>` : ''}
      </div>
    </div>
  `;
  const closeDlg = () => {
    try {
      if (dlg.open) dlg.close();
    } catch (e) {}
    dlg.remove();
  };
  dlg.addEventListener('close', () => dlg.remove());
  dlg.addEventListener('click', (ev) => {
    if (ev.target === dlg) closeDlg();
  });
  dlg.querySelector('.aqa-he-plate-close')?.addEventListener('click', closeDlg);
  document.body.appendChild(dlg);
  if (typeof dlg.showModal === 'function') dlg.showModal();
  else dlg.setAttribute('open', '');
}

function formatAudioTime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function stopGuideAudio() {
  heAudioToken += 1;
  if (activeAudioEl) {
    try {
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.ontimeupdate = null;
      activeAudioEl.onloadedmetadata = null;
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
      delete activeAudioEl.dataset.heRole;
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
  tryConfigureIosPlaybackSession();
  const audio = getSharedHeAudioEl();
  if (!audio) {
    if (typeof onError === 'function') onError('Audio clip is unavailable for this stop.');
    if (typeof onEnd === 'function') onEnd();
    return;
  }
  const token = ++heAudioToken;
  delete audio.dataset.heRole;
  audio.playbackRate = 1;
  activeAudioEl = audio;
  audio.onended = () => {
    if (heAudioToken !== token) return;
    activeAudioEl = null;
    if (typeof onEnd === 'function') onEnd();
  };
  audio.onerror = () => {
    if (heAudioToken !== token) return;
    activeAudioEl = null;
    if (typeof onError === 'function') onError('Audio could not be streamed offline. Read the card notes below.');
    if (typeof onEnd === 'function') onEnd();
  };
  audio.src = resolveAudioUrl(audioUrl);
  audio.play().catch((err) => {
    if (heAudioToken !== token) return;
    if (err && err.name === 'AbortError') return;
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

function hasExplicitOrSavedYear(unitId, sites) {
  if (!Array.isArray(sites) || sites.length === 0) return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const urlYear = params.get('site');
    if (urlYear && sites.some((s) => String(s.year) === String(urlYear))) return true;
    const stored = localStorage.getItem(`hh_aqa_he_year_${unitId || 'aqa'}`);
    if (stored && sites.some((s) => String(s.year) === String(stored))) return true;
  } catch (e) {}
  return false;
}

function isTeacherStudioMode() {
  if (typeof document !== 'undefined' && document.body?.classList.contains('staff-mode-active')) {
    return true;
  }
  return isStaffModeActive();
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

  const initialParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null;
  const isSiteQrLanding = Boolean(initialParams?.get('site')) && !initialParams?.get('blurt');
  let hasHandledInitialSiteQr = false;

  const studioState = {
    selectedYear: resolveInitialYear(unitId, sites),
    cohortLocked: hasExplicitOrSavedYear(unitId, sites),
    yearPickerOpen: false,
    siteData: null,
    loadError: null,
    mode: 'tour', // 'tour' | 'quiz' | 'context' | 'exam'
    phaseIdx: 0,
    activePinId: null,
    showOverviewMap: false,
    manualZoom: null,
    autoZoom: false,
    showAllLessonYears: false,
    isSpeaking: false,
    autoTourRunning: false,
    stopAudioNotice: '',
    // Master Museum Audio Guide state (on-demand sticky bar; auto-open on direct ?site= QR landing)
    masterOpen: isSiteQrLanding,
    masterPlaying: false,
    masterCurrentTime: 0,
    masterDuration: 0,
    masterRate: 1,
    masterNotice: '',
    showMasterTranscript: false,
    // Challenge state
    unlockedSeals: [],
    challengeIdx: 0,
    challengeStep: 'locate', // 'locate' | 'link' | 'complete'
    challengeFeedback: null,
    // 60-Q Book Flash-Recall sub-mode inside Site Quiz
    quizSubMode: 'inspector', // 'inspector' | 'recall'
    recallSetIdx: 0, // 0..5 or -1 for Missed Review
    recallCardIdx: 0,
    recallRevealed: false,
    recallGotIds: [],
    recallMissedIds: [],
    // Context (7 Criteria, Linker & Archival Plates) state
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
    sandboxIncomplete: false,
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
        quizImageUrl: phase.quizImageUrl || phase.imageUrl || data.visual?.imageUrl || '',
        imageAlt: phase.imageAlt || phase.label || data.siteName || 'Tactical map',
        hotspots: Array.isArray(phase.hotspots) ? phase.hotspots : data.hotspots || [],
      };
    }
    return {
      phase: null,
      imageUrl: data.visual?.imageUrl || '',
      quizImageUrl: data.visual?.quizImageUrl || data.visual?.imageUrl || '',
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
    studioState.masterOpen = isSiteQrLanding && !hasHandledInitialSiteQr;
    studioState.masterPlaying = false;
    studioState.masterCurrentTime = 0;
    studioState.masterDuration = 0;
    studioState.masterNotice = '';
    studioState.showMasterTranscript = false;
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
      studioState.showOverviewMap = false;
      const { hotspots } = getActivePhaseAndHotspots();
      studioState.activePinId = hotspots[0]?.id || null;
      studioState.unlockedSeals = loadSavedSeals(meta.siteId);
      const recallProg = loadRecallProgress(meta.siteId);
      studioState.recallGotIds = recallProg.got;
      studioState.recallMissedIds = recallProg.missed;
      studioState.recallSetIdx = 0;
      studioState.recallCardIdx = 0;
      studioState.recallRevealed = false;
      studioState.quizSubMode = 'inspector';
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
      if (isSiteQrLanding && !hasHandledInitialSiteQr) {
        hasHandledInitialSiteQr = true;
        const reducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const scrollStudioIntoView = () => {
          const studioEl = container.querySelector('.aqa-he-studio');
          if (studioEl && typeof studioEl.scrollIntoView === 'function') {
            studioEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
          }
        };
        requestAnimationFrame(() => setTimeout(scrollStudioIntoView, 140));
      }
    } catch (err) {
      studioState.loadError = err.message || 'Unable to load Historic Environment site data.';
      render();
    }
  }

  function getFlattenedTourSequence() {
    const data = studioState.siteData;
    if (!data) return [];
    if (data.mode === 'battle' && Array.isArray(data.phases)) {
      const seq = [];
      data.phases.forEach((p, pIdx) => {
        (p.hotspots || []).forEach((h) => {
          seq.push({ phaseIdx: pIdx, phaseLabel: p.label, hotspot: h });
        });
      });
      return seq;
    }
    return (Array.isArray(data.hotspots) ? data.hotspots : []).map((h) => ({
      phaseIdx: 0,
      phaseLabel: '',
      hotspot: h,
    }));
  }

  function computeCameraTransform(hotspots) {
    const data = studioState.siteData;
    if (!data || studioState.mode !== 'tour') {
      return 'scale(1) translate(0%, 0%)';
    }
    const active = hotspots.find((h) => h.id === studioState.activePinId) || hotspots[0];
    const targetScale =
      studioState.manualZoom !== null
        ? studioState.manualZoom
        : studioState.autoZoom
          ? data.mode === 'battle'
            ? 1.22
            : 1.65
          : 1;
    if (!active || targetScale <= 1) {
      return `scale(${targetScale}) translate(0%, 0%)`;
    }
    const maxShift = (50 * (targetScale - 1)) / targetScale;
    const dx = Math.max(-maxShift, Math.min(maxShift, 50 - Number(active.xPct || 50)));
    const dy = Math.max(-maxShift, Math.min(maxShift, 50 - Number(active.yPct || 50)));
    return `scale(${targetScale}) translate(${dx.toFixed(2)}%, ${dy.toFixed(2)}%)`;
  }

  function detectSourceExamYear(drawerEl) {
    const txt = (drawerEl.textContent || '').toLowerCase();
    const id = (drawerEl.id || '').toLowerCase();
    if (unitId === 'aqa_elizabethan_england') {
      if (/\b2027\b|medina sidonia|spanish armada|gravelines/.test(txt)) return '2027';
      if (/\b2028\b|kenilworth|laneham|robert dudley/.test(txt)) return '2028';
      if (/\b2029\b|burghley|almshouse|stamford|1597 statutes|1598/.test(txt)) return '2029';
    } else if (unitId === 'aqa_norman_england') {
      if (/\b2027\b|battle abbey|senlac|carmen de hastingae|hastings/.test(txt)) return '2027';
      if (/\b2028\b|white tower|st john|gundulf/.test(txt)) return '2028';
      if (/\b2029\b|castle acre|warenne|cluniac|river nar/.test(txt)) return '2029';
    }
    if (id.includes('2027')) return '2027';
    if (id.includes('2028')) return '2028';
    if (id.includes('2029')) return '2029';
    return null;
  }

  function syncLessonExamYearScope() {
    if (typeof document === 'undefined') return;
    const yr = String(studioState.selectedYear || '2027');
    const showAll = Boolean(studioState.showAllLessonYears);
    const data = studioState.siteData;

    const stageEls = document.querySelectorAll('.standard-narrative-container[data-narrative-block-idx]');
    stageEls.forEach((el) => {
      const idx = Number(el.getAttribute('data-narrative-block-idx'));
      // Stage 0 (5 lenses) & Stage 4 (Q4 Exam Mastery) stay visible; Stages 1,2,3 map to 2027,2028,2029
      const stageYear = idx === 1 ? '2027' : idx === 2 ? '2028' : idx === 3 ? '2029' : null;
      const shouldHideStage = Boolean(stageYear && !showAll && stageYear !== yr);
      el.style.display = shouldHideStage ? 'none' : '';
      // Keep sticky header S1–S5 rail honest so hidden exam-year stages never show as dead links
      document
        .querySelectorAll(`.hh-stage-link[data-target-id="stage-banner-${idx + 1}"]`)
        .forEach((pill) => {
          pill.style.display = shouldHideStage ? 'none' : '';
        });

      // Replace 2027-only Stage 5 map plate when studying 2028/2029
      if (idx === 4 && data?.visual?.imageUrl) {
        const imgs = el.querySelectorAll('.narrative-visual-row img');
        imgs.forEach((img) => {
          if (!img.dataset.heOrigSrc) {
            img.dataset.heOrigSrc = img.getAttribute('src') || '';
            img.dataset.heOrigDataSrc = img.getAttribute('data-src') || '';
            img.dataset.heOrigAlt = img.getAttribute('alt') || '';
          }
          const origSrc = img.dataset.heOrigSrc || '';
          const is2027Plate = /armada_phase|hastings_phase/i.test(origSrc);
          if (is2027Plate && !showAll && yr !== '2027') {
            img.setAttribute('src', data.visual.imageUrl);
            if (img.hasAttribute('data-src')) img.setAttribute('data-src', data.visual.imageUrl);
            if (data.visual.imageAlt) img.setAttribute('alt', data.visual.imageAlt);
            const figCap = img.closest('.narrative-visual-row')?.querySelector('.visual-caption, figcaption');
            if (figCap) {
              if (!figCap.dataset.heOrigCap) figCap.dataset.heOrigCap = figCap.textContent || '';
              if (data.visual.caption) figCap.textContent = data.visual.caption;
            }
          } else if (img.dataset.heOrigSrc) {
            img.setAttribute('src', img.dataset.heOrigSrc);
            if (img.dataset.heOrigDataSrc) img.setAttribute('data-src', img.dataset.heOrigDataSrc);
            if (img.dataset.heOrigAlt) img.setAttribute('alt', img.dataset.heOrigAlt);
            const figCap = img.closest('.narrative-visual-row')?.querySelector('.visual-caption, figcaption');
            if (figCap && figCap.dataset.heOrigCap) figCap.textContent = figCap.dataset.heOrigCap;
          }
        });
      }
    });

    document.querySelectorAll('details.cme-source-drawer').forEach((drawer) => {
      const sYr = detectSourceExamYear(drawer);
      if (sYr && !showAll && sYr !== yr) {
        drawer.style.display = 'none';
      } else {
        drawer.style.display = '';
      }
    });

    const meta = getActiveSiteMeta();
    const rawPackPdfUrl = data?.packPdfUrl || (meta?.siteId ? `/pdfs/${unitId}/${meta.siteId}_pack.pdf` : '');
    const allowUnitPdfs = canAccessUnitPdfs(unitId);
    const livePdfHref = allowUnitPdfs && rawPackPdfUrl ? resolvePdfUrl(rawPackPdfUrl) : '';
    document.querySelectorAll('[data-aqa-he-wb-link]').forEach((a) => {
      if (!allowUnitPdfs) {
        a.style.display = 'none';
        return;
      }
      a.style.display = '';
      if (livePdfHref) {
        a.setAttribute('href', livePdfHref);
        a.setAttribute('title', `Open printable 8-page AQA ${yr} Historic Environment Pack (pp. 1–8)`);
        const kind = a.getAttribute('data-aqa-he-wb-link');
        if (kind === 'menu') {
          const sp = a.querySelector('span');
          if (sp) sp.textContent = `AQA ${yr} Site Pack (8p PDF)`;
        } else {
          a.textContent = `AQA ${yr} Pack (8p)`;
        }
      }
    });

    // Focus Lesson 13 headings & active sidebar item onto the locked exam year (hiding 2028/2029 clutter)
    const focusedSiteName = data?.siteName || meta?.label || '';
    const focusedShortLabel = meta?.shortLabel || focusedSiteName;
    if (focusedSiteName) {
      const multiSiteRx = /Kenilworth|Burghley|White Tower|Castle Acre|Studio Hub/i;
      document.querySelectorAll('#lesson-view h1, .lesson-header h1, .lesson-hero-title').forEach((h) => {
        if (h.closest('.aqa-he-studio')) return;
        if (!h.dataset.heOrigText && multiSiteRx.test(h.textContent || '')) {
          h.dataset.heOrigText = h.textContent;
        }
        if (h.dataset.heOrigText) {
          h.textContent = showAll
            ? h.dataset.heOrigText
            : `Historic Environment (${yr}): ${focusedSiteName}`;
        }
      });
      document
        .querySelectorAll('[data-lesson-id="lesson_13"], .sidebar-lesson-link.active, .sidebar-lesson-item.active')
        .forEach((navEl) => {
          const labelTarget = navEl.querySelector('.lesson-nav-title, .sidebar-lesson-title, span:last-child') || navEl;
          if (!labelTarget.dataset.heOrigText && multiSiteRx.test(labelTarget.textContent || '')) {
            labelTarget.dataset.heOrigText = labelTarget.textContent;
          }
          if (labelTarget.dataset.heOrigText) {
            labelTarget.textContent = showAll
              ? labelTarget.dataset.heOrigText
              : `KT 4.1: ${yr} Historic Environment — ${focusedShortLabel}`;
          }
        });
    }
  }

  function syncStickyOffset() {
    if (typeof document === 'undefined') return;
    const studioEl = container.querySelector('.aqa-he-studio');
    if (!studioEl) return;
    if (container.closest('.aqa-he-modal-shell')) {
      studioEl.style.setProperty('--aqa-he-sticky-top', '0px');
      return;
    }
    const hdr = document.querySelector('.sticky-lesson-header');
    if (!hdr) {
      studioEl.style.setProperty('--aqa-he-sticky-top', '0px');
      return;
    }
    const st = window.getComputedStyle(hdr);
    const rect = hdr.getBoundingClientRect();
    const isTopBar =
      (st.position === 'sticky' || st.position === 'fixed') &&
      rect.height > 0 &&
      st.display !== 'none' &&
      st.visibility !== 'hidden';
    studioEl.style.setProperty('--aqa-he-sticky-top', isTopBar ? `${Math.ceil(rect.height)}px` : '0px');
  }

  function renderMasterAudioStickyBar(data) {
    const guide = data?.masterAudioGuide;
    if (!guide?.audioUrl) return '';
    if (!studioState.masterOpen && !studioState.masterPlaying) return '';
    return `
      <div class="aqa-he-master-sticky-wrap">
        <div class="aqa-he-master-guide" aria-label="Full Site Audio Guide">
          <div class="aqa-he-master-row">
            <button
              type="button"
              class="aqa-he-master-play-btn ${studioState.masterPlaying ? 'is-playing' : ''}"
              data-he-action="toggle-master-guide"
              aria-label="${studioState.masterPlaying ? 'Pause Full Audio Guide' : 'Play Full Audio Guide'}"
            >
              <i class="fa-solid ${studioState.masterPlaying ? 'fa-pause' : 'fa-play'}" aria-hidden="true"></i>
              <span class="aqa-he-master-play-long">${studioState.masterPlaying ? 'Pause Audio Guide' : 'Play Full Audio Guide'}</span>
              <span class="aqa-he-master-play-short">${studioState.masterPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <div class="aqa-he-master-scrubber-row">
              <span class="aqa-he-master-inline-label" title="${esc(guide.title || `${data.siteName} — Full Audio Guide`)}">
                7 AQA Criteria &middot; ${esc(guide.voiceLabel || 'British Historian')}
              </span>
              <input
                id="aqa-he-master-progress"
                class="aqa-he-master-range"
                type="range"
                min="0"
                max="${studioState.masterDuration > 0 ? Math.ceil(studioState.masterDuration) : 100}"
                value="${studioState.masterDuration > 0 ? Math.floor(studioState.masterCurrentTime) : 0}"
                data-he-action="seek-master-guide"
                aria-label="Full Audio Guide timeline"
              />
              <span id="aqa-he-master-time" class="aqa-he-master-time">
                ${formatAudioTime(studioState.masterCurrentTime)} / ${studioState.masterDuration > 0 ? formatAudioTime(studioState.masterDuration) : esc(guide.durationHint || '3–4m')}
              </span>
              <button type="button" class="aqa-he-speed-btn" data-he-action="cycle-master-rate" title="Cycle playback speed" aria-label="Playback speed ${studioState.masterRate}x">
                ${studioState.masterRate}×
              </button>
              ${
                guide.script
                  ? `<button type="button" class="aqa-he-transcript-btn ${studioState.showMasterTranscript ? 'is-active' : ''}" data-he-action="toggle-master-transcript" aria-expanded="${studioState.showMasterTranscript ? 'true' : 'false'}" aria-label="Toggle Full Transcript" title="Toggle Full Transcript">
                      <i class="fa-solid fa-file-lines" aria-hidden="true"></i>
                      <span>Transcript</span>
                    </button>`
                  : ''
              }
              <button type="button" class="aqa-he-master-close-btn" data-he-action="close-master-guide" aria-label="Close Full Audio Guide" title="Close Audio Guide">
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            </div>
          </div>
          ${studioState.masterNotice ? `<div class="aqa-he-audio-notice">${esc(studioState.masterNotice)}</div>` : ''}
          ${
            guide.script && studioState.showMasterTranscript
              ? `<p class="aqa-he-transcript-text">${esc(guide.script)}</p>`
              : ''
          }
        </div>
      </div>
    `;
  }

  function renderCinemaTourSection(phase, imageUrl, imageAlt, hotspots) {
    const data = studioState.siteData;
    const seq = getFlattenedTourSequence();
    const active = hotspots.find((h) => h.id === studioState.activePinId) || hotspots[0];
    if (!active) {
      return `<p style="padding:20px;color:#64748b;font-size:0.9rem;">Guided stops are being prepared for this site.</p>`;
    }

    const activeIdx = seq.findIndex(
      (item) => item.phaseIdx === studioState.phaseIdx && item.hotspot.id === active.id
    );
    const activeStopNum = activeIdx >= 0 ? activeIdx + 1 : 1;
    const totalTourStops = seq.length || hotspots.length;
    const hasPrev = activeStopNum > 1;
    const hasNext = activeStopNum < totalTourStops;
    const activePhaseLabel = seq[activeIdx]?.phaseLabel || phase?.label || '';

    const featureImgUrl = active.closeupImage || imageUrl;
    const displayImgUrl = studioState.showOverviewMap ? imageUrl : featureImgUrl;
    const displayCaption = studioState.showOverviewMap
      ? data.visual?.caption || phase?.summary || active.closeupCaption || ''
      : active.closeupCaption || data.visual?.caption || '';
    const isDiagramOrMap = /\.(svg|webp|png)$/i.test(String(displayImgUrl || ''));
    const isPortraitPlate = /l12_elizabeth_tilbury_speech/i.test(String(displayImgUrl || ''));
    const useContain = studioState.showOverviewMap || isDiagramOrMap || isPortraitPlate;
    const isLightDrawing = (/\.png$/i.test(String(displayImgUrl || '')) || isPortraitPlate) && !studioState.showOverviewMap;
    const useKenBurns = studioState.autoTourRunning && !studioState.showOverviewMap && !useContain;

    const progressBarsHtml = seq
      .map((item, i) => {
        const cls = i === activeStopNum - 1 ? 'is-active' : i < activeStopNum - 1 ? 'is-done' : '';
        return `
          <button
            type="button"
            class="aqa-he-cinema-seg ${cls}"
            data-he-action="jump-chapter"
            data-phase-idx="${item.phaseIdx}"
            data-pin-id="${esc(item.hotspot.id)}"
            title="Stop ${i + 1}: ${esc(item.hotspot.label)}"
            aria-label="Jump to Stop ${i + 1}: ${esc(item.hotspot.label)}"
          ></button>
        `;
      })
      .join('');

    const chaptersHtml = seq
      .map((item, i) => {
        const isAct = i === activeStopNum - 1;
        const shortName = String(item.hotspot.label || '').replace(/\s*\([^)]*\)\s*$/, '');
        return `
          <button
            type="button"
            class="aqa-he-chapter-pill ${isAct ? 'is-active' : ''}"
            data-he-action="jump-chapter"
            data-phase-idx="${item.phaseIdx}"
            data-pin-id="${esc(item.hotspot.id)}"
          >
            <span class="aqa-he-chapter-num">${i + 1}</span>
            <span>${esc(shortName)}</span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="aqa-he-cinema-shell">
        <div class="aqa-he-cinema-stage">
          <div class="aqa-he-cinema-top">
            <span class="aqa-he-cinema-counter">
              <span class="aqa-he-cinema-dot ${studioState.autoTourRunning ? 'is-live' : ''}"></span>
              <span>Stop ${activeStopNum} of ${totalTourStops}${activePhaseLabel ? ` &middot; ${esc(activePhaseLabel)}` : ''}</span>
            </span>
            ${
              imageUrl
                ? `<div class="aqa-he-cinema-top-actions">
                    <button type="button" class="aqa-he-cinema-map-btn ${studioState.showOverviewMap ? 'is-active' : ''}" data-he-action="toggle-overview-map">
                      <i class="fa-solid ${studioState.showOverviewMap ? 'fa-camera' : 'fa-map'}"></i>
                      <span>${studioState.showOverviewMap ? 'Back to Photo' : 'Overview Map'}</span>
                    </button>
                    ${
                      studioState.showOverviewMap &&
                      (data.siteId === 'aqa_he_elizabeth_2027_spanish_armada' ||
                        data.siteId === 'aqa_he_norman_2027_battle_of_hastings')
                        ? `<a
                            class="aqa-he-cinema-map-btn aqa-he-cinema-atlas-link"
                            href="/atlas.html?u=${data.siteId === 'aqa_he_norman_2027_battle_of_hastings' ? 'hastings' : 'armada'}&amp;m=p${studioState.phaseIdx + 1}"
                            target="_blank"
                            rel="noopener"
                            title="Open zoomable full-screen Colour Atlas"
                          >
                            <i class="fa-solid fa-up-right-and-down-left-from-center" aria-hidden="true"></i>
                            <span>Full Screen</span>
                          </a>`
                        : ''
                    }
                  </div>`
                : ''
            }
          </div>
          <div class="aqa-he-cinema-media">
            ${
              displayImgUrl
                ? `<img
                    class="aqa-he-cinema-img ${useContain ? 'is-contain' : ''} ${isLightDrawing ? 'is-light-bg' : ''} ${useKenBurns ? 'is-ken-burns' : ''}"
                    src="${esc(displayImgUrl)}"
                    alt="${esc(studioState.showOverviewMap ? imageAlt : active.label)}"
                  />`
                : `<div class="aqa-he-svg-fallback">
                    <i class="fa-solid fa-camera" style="font-size:2rem;margin-bottom:8px;"></i>
                    <strong>${esc(active.label)}</strong>
                  </div>`
            }
          </div>

          <div class="aqa-he-cinema-footer">
            <div class="aqa-he-cinema-text">
              <h3 class="aqa-he-cinema-title">${activeStopNum}. ${esc(active.label)}</h3>
              ${displayCaption ? `<p class="aqa-he-cinema-caption">${esc(displayCaption)}</p>` : ''}
            </div>
            <div class="aqa-he-cinema-progress" role="group" aria-label="Tour Stops">
              ${progressBarsHtml}
            </div>
            <div class="aqa-he-cinema-controls">
              <button type="button" class="aqa-he-cinema-play-btn ${studioState.autoTourRunning ? 'is-playing' : ''}" data-he-action="auto-tour">
                <i class="fa-solid ${studioState.autoTourRunning ? 'fa-pause' : 'fa-play'}"></i>
                <span>${studioState.autoTourRunning ? 'Pause Tour' : 'Play Guided Tour'}</span>
              </button>
              <div class="aqa-he-cinema-step-btns">
                <button type="button" class="aqa-he-cinema-step-btn" data-he-action="prev-stop" ${hasPrev ? '' : 'disabled'}>
                  <i class="fa-solid fa-chevron-left"></i> Prev
                </button>
                <button type="button" class="aqa-he-cinema-step-btn" data-he-action="next-stop" ${hasNext ? '' : 'disabled'}>
                  Next <i class="fa-solid fa-chevron-right"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        ${studioState.stopAudioNotice ? `<div class="aqa-he-audio-notice" style="margin:12px 18px 0;">${esc(studioState.stopAudioNotice)}</div>` : ''}

        <div class="aqa-he-takeaways-grid">
          <div class="aqa-he-takeaway-card is-feature">
            <div class="aqa-he-card-label">
              <i class="fa-solid fa-landmark"></i>
              <span>What You Are Looking At</span>
            </div>
            <p class="aqa-he-card-body">${esc(active.physicalFeature)}</p>
          </div>
          <div class="aqa-he-takeaway-card is-context">
            <div class="aqa-he-card-label">
              <i class="fa-solid fa-diagram-project"></i>
              <span>Why It Scores Marks (AQA Context)</span>
            </div>
            <p class="aqa-he-card-body">${esc(active.widerContextLink)}</p>
          </div>
        </div>

        <div class="aqa-he-chapters-wrap">
          <div class="aqa-he-chapters-label">Tour Chapters (Click any stop to view photo &amp; listen):</div>
          <div class="aqa-he-chapter-strip" role="tablist" aria-label="Tour Chapters">
            ${chaptersHtml}
          </div>
        </div>
      </div>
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

  function renderContextView() {
    const data = studioState.siteData;
    if (!data) return '';
    const lenses = Array.isArray(data.five_lenses) ? data.five_lenses : [];
    const activeLens = lenses[studioState.activeLensIdx] || lenses[0];
    const pairs = Array.isArray(data.feature_linker) ? data.feature_linker : [];
    // Deterministic permutation for right column so pairs never line up identically
    const rightOrder = pairs.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % pairs.length) - ((b * 7 + 3) % pairs.length));
    const allDone = pairs.length > 0 && studioState.matchedIndices.length >= pairs.length;
    // Align pill numbers with AQA's 7 Criteria (where Structure & Design combine Criteria 3 & 4, and Timeline = Criterion 7)
    let criterionCursor = 1;
    const numberedLenses = lenses.map((l) => {
      const isCombined34 = /structure.*design/i.test(String(l.lens || ''));
      const numLabel = isCombined34 ? `${criterionCursor} & ${criterionCursor + 1}` : `${criterionCursor}`;
      criterionCursor += isCombined34 ? 2 : 1;
      return { ...l, _numLabel: numLabel };
    });
    const numberedActiveLens = numberedLenses[studioState.activeLensIdx] || numberedLenses[0] || null;

    return `
      <div class="aqa-he-workbench">
        <div class="aqa-he-lens-stepper">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <strong style="font-size:0.9rem;color:#2e1065;">1. All 7 AQA Criteria for Historic Environment Essays</strong>
            <button type="button" class="aqa-he-btn-secondary" style="padding:6px 11px;font-size:0.78rem;min-height:36px;" data-he-action="toggle-all-lenses">
              ${studioState.showAllLenses ? 'One at a Time' : 'Show All 7 Criteria'}
            </button>
          </div>
          ${
            studioState.showAllLenses
              ? numberedLenses
                  .map(
                    (l) => `
                <div class="aqa-he-lens-card">
                  <h4>${esc(l._numLabel)}. ${esc(l.lens)}: ${esc(l.headline)}</h4>
                  <p>${esc(l.analysis)}</p>
                </div>
              `
                  )
                  .join('')
              : `
                <div class="aqa-he-lens-pills">
                  ${numberedLenses
                    .map(
                      (l, i) => `
                    <button type="button" class="aqa-he-lens-pill ${i === studioState.activeLensIdx ? 'is-active' : ''}" data-he-action="pick-lens" data-lens-idx="${i}">
                      ${esc(l._numLabel)}. ${esc(l.lens)}
                    </button>
                  `
                    )
                    .join('')}
                </div>
                ${
                  numberedActiveLens
                    ? `
                  <div class="aqa-he-lens-card">
                    <h4>Criterion ${esc(numberedActiveLens._numLabel)}: ${esc(numberedActiveLens.lens)} — ${esc(numberedActiveLens.headline)}</h4>
                    <p>${esc(numberedActiveLens.analysis)}</p>
                  </div>
                `
                    : ''
                }
              `
          }
          ${
            Array.isArray(data.keyEventsStrip) && data.keyEventsStrip.length > 0
              ? `
            <div class="aqa-he-events-wrap">
              <div class="aqa-he-events-label"><i class="fa-solid fa-timeline"></i> Criterion 7: Wider Period Connections</div>
              <div class="aqa-he-events-grid">
                ${data.keyEventsStrip
                  .map(
                    (ev) => `
                  <div class="aqa-he-event-card">
                    <div class="aqa-he-event-date">${esc(ev.date)}</div>
                    <div class="aqa-he-event-text">${esc(ev.event)}</div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : ''
          }
        </div>

        <div class="aqa-he-linker-section">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <strong style="font-size:0.9rem;color:#2e1065;">2. Feature &rarr; Big Picture Drill (${studioState.matchedIndices.length}/${pairs.length} matched)</strong>
            ${
              studioState.matchedIndices.length > 0
                ? `<button type="button" class="aqa-he-btn-secondary" style="padding:5px 10px;font-size:0.78rem;" data-he-action="reset-linker"><i class="fa-solid fa-rotate-left"></i> Reset Drill</button>`
                : ''
            }
          </div>
          <p style="margin:0 0 10px 0;font-size:0.86rem;color:#334155;">
            <strong>Avoid the Tour-Guide Trap:</strong> Tap a physical feature on the left, then tap the wider historical argument it proves on the right.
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
              ? `<div class="aqa-he-feedback-banner is-ok" style="margin:12px 0 0 0;">All ${pairs.length} pairs matched! Ready for the 16-Mark Q4 Lab.</div>`
              : ''
          }
        </div>
        ${
          Array.isArray(data.source_plates) && data.source_plates.length > 0
            ? `
          <div class="aqa-he-plates-section">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <strong style="font-size:0.9rem;color:#2e1065;">3. Contemporary Sources &amp; Archival Plates (${data.source_plates.length})</strong>
              <span style="font-size:0.74rem;font-weight:700;color:#64748b;">Tap any plate to zoom full screen</span>
            </div>
            <p style="margin:0 0 11px 0;font-size:0.84rem;color:#334155;">
              Genuine Public Domain paintings, engravings, and charts matching your 2027 edition — use these physical details as concrete AO1 evidence.
            </p>
            <div class="aqa-he-plates-grid">
              ${data.source_plates
                .map(
                  (pl, idx) => `
                <article class="aqa-he-plate-card">
                  <button type="button" class="aqa-he-plate-thumb-btn" data-he-action="open-plate" data-plate-idx="${idx}" aria-label="Zoom ${esc(pl.title)}">
                    <img src="${esc(pl.imageUrl)}" alt="${esc(pl.title)}" loading="lazy" />
                    <span class="aqa-he-plate-zoom-tag"><i class="fa-solid fa-magnifying-glass-plus" aria-hidden="true"></i> Zoom</span>
                  </button>
                  <div class="aqa-he-plate-meta">
                    <div class="aqa-he-plate-title">${esc(pl.title)}</div>
                    <p class="aqa-he-plate-cap">${esc(pl.caption)}</p>
                    ${pl.examHook ? `<div class="aqa-he-plate-hook"><strong>Q4 Hook:</strong> ${esc(pl.examHook)}</div>` : ''}
                  </div>
                </article>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  function renderRapidRecallQuizView() {
    const data = studioState.siteData;
    const sets = Array.isArray(data?.rapid_recall_quiz) ? data.rapid_recall_quiz : [];
    if (sets.length === 0) {
      return `<div class="aqa-he-workbench"><p style="color:#64748b;">Rapid-recall book questions are available for 2027 editions.</p></div>`;
    }
    const allQs = sets.flatMap((s) => (s.questions || []).map((q) => ({ ...q, setTitle: s.title, badge: s.badge })));
    const isMissedMode = studioState.recallSetIdx === -1;
    const activeSet = isMissedMode ? null : sets[studioState.recallSetIdx] || sets[0];
    const deck = isMissedMode
      ? allQs.filter((q) => studioState.recallMissedIds.includes(q.id))
      : activeSet?.questions || [];
    const safeIdx = deck.length > 0 ? Math.min(Math.max(0, studioState.recallCardIdx), deck.length - 1) : 0;
    const curQ = deck[safeIdx] || null;
    const totalGot = studioState.recallGotIds.length;
    const totalMissed = studioState.recallMissedIds.length;
    const setGotCount = deck.filter((q) => studioState.recallGotIds.includes(q.id)).length;
    const curStatus = curQ
      ? studioState.recallGotIds.includes(curQ.id)
        ? 'got'
        : studioState.recallMissedIds.includes(curQ.id)
          ? 'missed'
          : ''
      : '';

    return `
      <div class="aqa-he-workbench aqa-he-recall-wrap">
        <div class="aqa-he-recall-top">
          <div>
            <strong style="font-size:0.94rem;color:#2e1065;">60-Question Book Flash-Recall (${totalGot}/${allQs.length} locked in)</strong>
            <p style="margin:2px 0 0 0;font-size:0.82rem;color:#475569;">Matches the 6 Rapid-Recall Quiz Sets in your 2027 book — say the bolded keyword aloud before revealing.</p>
          </div>
          <button type="button" class="aqa-he-btn-secondary" style="padding:6px 10px;font-size:0.76rem;min-height:36px;" data-he-action="reset-recall-set">
            <i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Reset ${isMissedMode ? 'All' : 'Set'}
          </button>
        </div>

        <div class="aqa-he-recall-sets" role="tablist" aria-label="Recall Question Sets">
          ${sets
            .map((s, idx) => {
              const sGot = (s.questions || []).filter((q) => studioState.recallGotIds.includes(q.id)).length;
              return `
              <button type="button" class="aqa-he-lens-pill ${!isMissedMode && idx === studioState.recallSetIdx ? 'is-active' : ''}" data-he-action="pick-recall-set" data-set-idx="${idx}">
                ${esc(s.badge)} (${sGot}/${(s.questions || []).length})
              </button>`;
            })
            .join('')}
          <button type="button" class="aqa-he-lens-pill ${isMissedMode ? 'is-active' : ''}" data-he-action="pick-recall-set" data-set-idx="-1">
            <i class="fa-solid fa-rotate" aria-hidden="true"></i> Missed (${totalMissed})
          </button>
        </div>

        ${
          !curQ
            ? `<div class="aqa-he-feedback-banner is-ok" style="margin-top:10px;">
                ${isMissedMode ? 'Zero missed questions right now — pick any Set above to test yourself!' : 'No questions in this set.'}
              </div>`
            : `
          <div class="aqa-he-recall-card ${curStatus ? `is-${curStatus}` : ''}">
            <div class="aqa-he-recall-card-meta">
              <span class="aqa-he-recall-pill">${esc(isMissedMode ? curQ.badge : activeSet.badge)} &middot; Q${safeIdx + 1} of ${deck.length}</span>
              <span class="aqa-he-recall-score">${isMissedMode ? `${totalMissed} to review` : `Set score: ${setGotCount}/${deck.length}`}</span>
            </div>
            <div class="aqa-he-recall-set-sub">${esc(isMissedMode ? curQ.setTitle : activeSet.title)}</div>
            <h4 class="aqa-he-recall-q">${esc(curQ.q)}</h4>

            ${
              studioState.recallRevealed
                ? `
              <div class="aqa-he-recall-ans">
                <div class="aqa-he-recall-ans-lbl"><i class="fa-solid fa-key" aria-hidden="true"></i> Mark-Bearing Keyword</div>
                <p>${renderBoldSafeHtml(curQ.aHtml)}</p>
              </div>
              <div class="aqa-he-recall-grade-row">
                <button type="button" class="aqa-he-recall-btn is-got ${curStatus === 'got' ? 'is-picked' : ''}" data-he-action="grade-recall" data-grade="got" data-qid="${esc(curQ.id)}">
                  <i class="fa-solid fa-check" aria-hidden="true"></i> Got It
                </button>
                <button type="button" class="aqa-he-recall-btn is-missed ${curStatus === 'missed' ? 'is-picked' : ''}" data-he-action="grade-recall" data-grade="missed" data-qid="${esc(curQ.id)}">
                  <i class="fa-solid fa-rotate" aria-hidden="true"></i> Review Again
                </button>
              </div>
            `
                : `
              <button type="button" class="aqa-he-recall-reveal-btn" data-he-action="reveal-recall">
                <i class="fa-solid fa-eye" aria-hidden="true"></i> Reveal Bolded Answer
              </button>
            `
            }

            <div class="aqa-he-recall-nav">
              <button type="button" class="aqa-he-btn-secondary" data-he-action="step-recall" data-delta="-1" ${safeIdx <= 0 ? 'disabled' : ''}>
                <i class="fa-solid fa-chevron-left" aria-hidden="true"></i> Prev
              </button>
              <span style="font-size:0.78rem;font-weight:700;color:#64748b;">Card ${safeIdx + 1} / ${deck.length}</span>
              <button type="button" class="aqa-he-btn-secondary" data-he-action="step-recall" data-delta="1" ${safeIdx >= deck.length - 1 ? 'disabled' : ''}>
                Next <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        `
        }
      </div>
    `;
  }

  function renderExamView() {
    const data = studioState.siteData;
    if (!data) return '';
    const statements = Array.isArray(data.essay_sandbox?.statements) ? data.essay_sandbox.statements : [];
    const stmt = statements[studioState.selectedStatementIdx] || statements[0];
    if (!stmt) {
      return `<div class="aqa-he-workbench"><p style="color:#64748b;">Essay statements are being prepared for this site.</p></div>`;
    }
    const cards = Array.isArray(stmt.cards) ? stmt.cards : [];
    const shuffledCards = cards
      .map((c, origIdx) => ({ c, origIdx }))
      .sort((a, b) => ((a.origIdx * 5 + 3) % Math.max(1, cards.length)) - ((b.origIdx * 5 + 3) % Math.max(1, cards.length)));
    let correctCount = 0;
    let pickedCount = 0;
    cards.forEach((c, idx) => {
      if (studioState.sortPicks[idx]) pickedCount += 1;
      if (studioState.sortPicks[idx] === c.bucket) correctCount += 1;
    });

    return `
      <div class="aqa-he-workbench">
        <div class="aqa-he-statement-head">
          <span class="aqa-he-statement-label">16-Mark Q4 Statement</span>
          <div class="aqa-he-statement-pills" role="tablist" aria-label="Choose Q4 Statement">
            ${statements
              .map(
                (s, i) => `
              <button
                type="button"
                class="aqa-he-stmt-pill ${i === studioState.selectedStatementIdx ? 'is-active' : ''}"
                data-he-action="change-statement"
                data-stmt-idx="${i}"
              >Angle ${i + 1}</button>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="aqa-he-statement-prompt">${esc(stmt.statement)}</div>

        <div class="aqa-he-sort-list">
          ${shuffledCards
            .map(({ c, origIdx: idx }) => {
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
          studioState.sandboxIncomplete && !studioState.sandboxChecked
            ? `<div class="aqa-he-feedback-banner is-warn" style="margin-top:12px;">
                Please sort all ${cards.length} evidence cards before checking your essay plan (${pickedCount}/${cards.length} sorted).
              </div>`
            : studioState.sandboxChecked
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
                      <h5><i class="fa-solid fa-circle-check"></i> ${esc(data.trap_vs_upgrade.level4Title || 'Level 4 Paragraph Style (1 of 3–4 Essay Paragraphs)')}</h5>
                      <p>${esc(data.trap_vs_upgrade.level4Paragraph)}</p>
                      <div class="aqa-he-trap-note"><strong>Why this builds toward Level 4 (combine with rival factors + verdict for 13–16/16):</strong> ${esc(data.trap_vs_upgrade.level4WhyTopBand)}</div>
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

  function render() {
    const meta = getActiveSiteMeta();
    const data = studioState.siteData;
    const { phase, imageUrl, quizImageUrl, imageAlt, hotspots } = getActivePhaseAndHotspots();
    const rawPackPdfUrl = data?.packPdfUrl || (meta?.siteId ? `/pdfs/${unitId}/${meta.siteId}_pack.pdf` : '');
    const packPdfUrl = rawPackPdfUrl ? resolvePdfUrl(rawPackPdfUrl) : '';

    const mobileSiteShortName = (s) => {
      const id = String(s.siteId || '');
      if (id.includes('spanish_armada')) return 'Armada';
      if (id.includes('kenilworth')) return 'Kenilworth';
      if (id.includes('burghley')) return 'Burghley';
      if (id.includes('hastings')) return 'Hastings';
      if (id.includes('white_tower')) return 'White Tower';
      if (id.includes('castle_acre')) return 'Castle Acre';
      return s.shortLabel || s.label;
    };

    const yearPillsHtml = sites
      .map(
        (s) => `
      <button type="button" class="aqa-he-year-btn ${String(s.year) === String(studioState.selectedYear) ? 'is-active' : ''}" data-he-action="select-year" data-year="${esc(s.year)}">
        <span class="aqa-he-year-num">${esc(s.year)}</span>
        <span class="aqa-he-year-name">${esc(s.shortLabel || s.label)}</span>
        <span class="aqa-he-year-name-short">${esc(mobileSiteShortName(s))}</span>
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
      const hasMasterAudio = Boolean(data.masterAudioGuide?.audioUrl);
      const hasSiteBlurtAudio = Boolean(
        typeof window !== 'undefined' &&
          typeof window.hasRapidMapUnit === 'function' &&
          data.siteId &&
          window.hasRapidMapUnit(data.siteId)
      );
      const modeBarHtml = `
        <div class="aqa-he-mode-bar">
          <div class="aqa-he-mode-switch" role="tablist" aria-label="Studio Mode">
            <button type="button" class="aqa-he-mode-btn ${studioState.mode === 'tour' ? 'is-active' : ''}" data-he-action="set-mode" data-mode="tour">
              <i class="fa-solid fa-film" aria-hidden="true"></i> <span>Site Tour</span>
            </button>
            <button type="button" class="aqa-he-mode-btn ${studioState.mode === 'quiz' ? 'is-active' : ''}" data-he-action="set-mode" data-mode="quiz">
              <i class="fa-solid fa-shield-halved" aria-hidden="true"></i> <span>Site Quiz (${studioState.unlockedSeals.length}/${(data.inspector_missions || []).length})</span>
            </button>
            <button type="button" class="aqa-he-mode-btn ${studioState.mode === 'context' ? 'is-active' : ''}" data-he-action="set-mode" data-mode="context">
              <i class="fa-solid fa-layer-group" aria-hidden="true"></i> <span>7 Criteria &amp; Linker</span>
            </button>
            <button type="button" class="aqa-he-mode-btn ${studioState.mode === 'exam' ? 'is-active' : ''}" data-he-action="set-mode" data-mode="exam">
              <i class="fa-solid fa-pen-nib" aria-hidden="true"></i> <span>16-Mark Q4 Lab</span>
            </button>
          </div>
          <div class="aqa-he-utility-pair">
            ${
              hasSiteBlurtAudio
                ? `<button
                    type="button"
                    class="aqa-he-utility-btn aqa-he-blurt-btn"
                    data-he-action="open-site-blurt"
                    title="Open all 7 per-criterion 1-Min Blurt Audio recaps"
                  >
                    <i class="fa-solid fa-bolt" aria-hidden="true"></i>
                    <span>1-Min Blurt (7)</span>
                  </button>`
                : ''
            }
            ${
              hasMasterAudio
                ? `<button
                    type="button"
                    class="aqa-he-utility-btn ${studioState.masterPlaying ? 'is-playing' : studioState.masterOpen ? 'is-open' : ''}"
                    data-he-action="toggle-master-guide"
                    aria-pressed="${studioState.masterPlaying ? 'true' : 'false'}"
                    title="Stream the full 3–4 minute British Historian Audio Guide"
                  >
                    <i class="fa-solid ${studioState.masterPlaying ? 'fa-pause' : 'fa-headphones'}" aria-hidden="true"></i>
                    <span>${studioState.masterPlaying ? 'Pause Audio' : 'Full Audio Guide'}</span>
                  </button>`
                : ''
            }
            ${
              packPdfUrl && canAccessUnitPdfs(unitId)
                ? `<a class="aqa-he-pack-link" href="${esc(packPdfUrl)}" target="_blank" rel="noopener" title="Open printable 8-page PDF Study & Exam Booklet">
                    <i class="fa-solid fa-file-pdf" aria-hidden="true"></i> <span>8-Page PDF</span>
                  </a>`
                : ''
            }
          </div>
        </div>
      `;

      let viewHtml = '';
      if (studioState.mode === 'tour') {
        viewHtml = renderCinemaTourSection(phase, imageUrl, imageAlt, hotspots);
      } else if (studioState.mode === 'quiz') {
        const hasRecallSets = Array.isArray(data.rapid_recall_quiz) && data.rapid_recall_quiz.length > 0;
        const totalRecallQs = hasRecallSets
          ? data.rapid_recall_quiz.reduce((s, sec) => s + (sec.questions || []).length, 0)
          : 0;
        const quizSubBarHtml = hasRecallSets
          ? `
            <div class="aqa-he-quiz-subbar" role="tablist" aria-label="Quiz Mode">
              <button type="button" class="aqa-he-quiz-subbtn ${studioState.quizSubMode === 'inspector' ? 'is-active' : ''}" data-he-action="set-quiz-submode" data-submode="inspector">
                <i class="fa-solid fa-map-pin" aria-hidden="true"></i> Map Inspector (${studioState.unlockedSeals.length}/${(data.inspector_missions || []).length})
              </button>
              <button type="button" class="aqa-he-quiz-subbtn ${studioState.quizSubMode === 'recall' ? 'is-active' : ''}" data-he-action="set-quiz-submode" data-submode="recall">
                <i class="fa-solid fa-bolt" aria-hidden="true"></i> ${totalRecallQs}-Q Book Recall (${studioState.recallGotIds.length}/${totalRecallQs})
              </button>
            </div>
          `
          : '';

        if (hasRecallSets && studioState.quizSubMode === 'recall') {
          viewHtml = `${quizSubBarHtml}${renderRapidRecallQuizView()}`;
        } else {
        const phaseBarHtml =
          data.mode === 'battle' && Array.isArray(data.phases) && data.phases.length > 0
            ? `
              <div class="aqa-he-phase-bar">
                ${data.phases
                  .map((p, i) => {
                    const shortPhaseLabel = String(p.label || '')
                      .replace(/\s*\([^)]*\)\s*$/, '')
                      .replace(/^Phase\s+(\d+)\s*:\s*/i, '$1. ')
                      .trim();
                    return `
                  <button type="button" class="aqa-he-phase-btn ${i === studioState.phaseIdx ? 'is-active' : ''}" data-he-action="select-phase" data-phase-idx="${i}" title="${esc(p.label)}">
                    ${esc(shortPhaseLabel || p.label)}
                  </button>
                `;
                  })
                  .join('')}
              </div>
            `
            : '';

        const pinsHtml = hotspots
          .map((h, i) => {
            const isSealed = (data.inspector_missions || []).some(
              (m) => m.targetHotspotId === h.id && studioState.unlockedSeals.includes(m.id)
            );
            return `
              <button
                type="button"
                class="aqa-he-pin ${isSealed ? 'is-sealed' : ''}"
                style="left:${Number(h.xPct || 50)}%;top:${Number(h.yPct || 50)}%;"
                data-he-action="click-pin"
                data-pin-id="${esc(h.id)}"
                title="Pin ${i + 1}"
                aria-label="Select site pin ${i + 1}"
              >${i + 1}</button>
            `;
          })
          .join('');

        viewHtml = `
          ${quizSubBarHtml}
          <div class="aqa-he-workspace">
            <div class="aqa-he-viewport-col">
              ${phaseBarHtml}
              <div class="aqa-he-stage-wrap">
                <div class="aqa-he-canvas-inner">
                  ${
                    quizImageUrl || imageUrl
                      ? `<img class="aqa-he-visual-img" src="${esc(quizImageUrl || imageUrl)}" alt="${esc(imageAlt)}" loading="lazy" />`
                      : `<div class="aqa-he-svg-fallback">
                          <i class="fa-solid fa-map-location-dot" style="font-size:2rem;margin-bottom:8px;"></i>
                          <strong>${esc(data.siteName)}</strong>
                        </div>`
                  }
                  ${pinsHtml}
                </div>
              </div>
            </div>
            <div class="aqa-he-detail-col">
              ${renderChallengePane()}
            </div>
          </div>
        `;
        }
      } else if (studioState.mode === 'context') {
        viewHtml = renderContextView();
      } else {
        viewHtml = renderExamView();
      }

      const teacherMode = isTeacherStudioMode();
      const showAllToggleBtn = teacherMode || studioState.showAllLessonYears || !studioState.cohortLocked;
      const audioInviteHtml =
        hasMasterAudio && !studioState.masterOpen && !studioState.masterPlaying
          ? `<div class="aqa-he-audio-invite-bar" role="region" aria-label="Full Site Audio Guide">
               <div class="aqa-he-audio-invite-copy">
                 <span class="aqa-he-audio-invite-icon" aria-hidden="true"><i class="fa-solid fa-headphones"></i></span>
                 <div>
                   <strong>Prefer to listen? Stream the Full Site Audio Guide (${esc(data.masterAudioGuide?.durationHint || '3–4 min')})</strong>
                   <span>All 7 AQA Historic Environment criteria narrated by our British Historian.</span>
                 </div>
               </div>
               <button type="button" class="aqa-he-audio-invite-btn" data-he-action="toggle-master-guide">
                 <i class="fa-solid fa-play" aria-hidden="true"></i>
                 <span>Play Audio Guide</span>
               </button>
             </div>`
          : '';

      mainBodyHtml = `
        ${modeBarHtml}
        ${audioInviteHtml}
        ${renderMasterAudioStickyBar(data)}
        ${viewHtml}
        <div class="aqa-he-scope-strip">
          <span>
            <i class="fa-solid fa-filter"></i>
            ${
              studioState.showAllLessonYears
                ? 'Showing all 3 rotating exam years (2027, 2028 & 2029) in lesson notes & sources below.'
                : `Lesson notes & primary sources below are focused on <strong>${esc(studioState.selectedYear)} (${esc(meta?.shortLabel || data.siteName)})</strong>.`
            }
          </span>
          ${
            showAllToggleBtn
              ? `<button type="button" class="aqa-he-scope-btn" data-he-action="toggle-all-lesson-years">
                  ${studioState.showAllLessonYears ? `Focus on ${esc(studioState.selectedYear)} Only` : 'Show All 3 Exam Years'}
                </button>`
              : ''
          }
        </div>
      `;
    }

    const teacherModeHeader = isTeacherStudioMode();
    const useCompactCohortLock =
      !teacherModeHeader && sites.length > 1 && studioState.cohortLocked && !studioState.yearPickerOpen;

    let yearSwitcherHtml = '';
    if (sites.length > 0) {
      if (useCompactCohortLock) {
        yearSwitcherHtml = `
          <button
            type="button"
            class="aqa-he-cohort-chip"
            data-he-action="toggle-year-picker"
            aria-expanded="false"
            title="Switch AQA exam year (2027, 2028 or 2029)"
          >
            <i class="fa-solid fa-calendar-check" aria-hidden="true"></i>
            <span>${esc(studioState.selectedYear)} Exam</span>
            <span class="aqa-he-cohort-sep" aria-hidden="true">&middot;</span>
            <span class="aqa-he-cohort-change">Change <i class="fa-solid fa-chevron-down" aria-hidden="true"></i></span>
          </button>
        `;
      } else {
        const promptRowHtml = !teacherModeHeader
          ? `<div class="aqa-he-cohort-prompt">
              <span>${studioState.cohortLocked ? 'Switch exam summer:' : 'Which exam summer are you sitting?'}</span>
              ${
                studioState.cohortLocked
                  ? `<button type="button" class="aqa-he-cohort-close" data-he-action="toggle-year-picker" aria-label="Keep ${esc(studioState.selectedYear)}">Keep ${esc(studioState.selectedYear)} &times;</button>`
                  : ''
              }
            </div>`
          : '';
        yearSwitcherHtml = `
          <div class="aqa-he-year-picker-wrap">
            ${promptRowHtml}
            <div class="aqa-he-year-pills" role="tablist" aria-label="Exam Year Selector">${yearPillsHtml}</div>
          </div>
        `;
      }
    }

    container.innerHTML = `
      <section class="aqa-he-studio" aria-label="AQA Historic Environment Studio">
        <div class="aqa-he-header ${useCompactCohortLock ? 'is-cohort-locked' : ''}">
          <div class="aqa-he-header-top">
            <div>
              <div class="aqa-he-eyebrow">
                <i class="fa-solid fa-monument"></i>
                <span>${esc(config.paperLabel || 'AQA GCSE 8145 • Paper 2B Question 4 (16 Marks · 10% of GCSE)')}</span>
              </div>
              <h2 class="aqa-he-title">${esc(data?.siteName || meta?.label || 'AQA Historic Environment Studio')}</h2>
              <p class="aqa-he-subtitle">${esc(data?.summary || 'Switch your exam year below to explore your specified site, link physical features to wider historical context, and practise 16-mark essays.')}</p>
            </div>
            ${yearSwitcherHtml}
          </div>
        </div>
        ${mainBodyHtml}
      </section>
    `;

    bindEvents();
    syncStickyOffset();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        syncStickyOffset();
        syncLessonExamYearScope();
      });
    } else {
      syncLessonExamYearScope();
    }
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
      studioState.masterOpen = true;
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
    studioState.masterOpen = true;

    tryConfigureIosPlaybackSession();
    const audio = getSharedHeAudioEl();
    if (!audio) {
      studioState.masterPlaying = false;
      studioState.masterNotice = 'Audio guide is unavailable on this device.';
      render();
      return;
    }
    const token = ++heAudioToken;
    audio.dataset.heRole = 'master';
    audio.playbackRate = studioState.masterRate || 1;
    activeAudioEl = audio;

    audio.onloadedmetadata = () => {
      if (heAudioToken !== token) return;
      studioState.masterDuration = Number(audio.duration) || 0;
      if (studioState.masterCurrentTime > 0 && studioState.masterCurrentTime < studioState.masterDuration) {
        try {
          audio.currentTime = studioState.masterCurrentTime;
        } catch (e) {}
      }
      updateMasterScrubberDom();
    };
    audio.ontimeupdate = () => {
      if (heAudioToken !== token) return;
      studioState.masterCurrentTime = Number(audio.currentTime) || 0;
      if (!studioState.masterDuration && audio.duration) {
        studioState.masterDuration = Number(audio.duration) || 0;
      }
      updateMasterScrubberDom();
    };
    audio.onended = () => {
      if (heAudioToken !== token) return;
      studioState.masterPlaying = false;
      studioState.masterCurrentTime = 0;
      delete audio.dataset.heRole;
      activeAudioEl = null;
      render();
    };
    audio.onerror = () => {
      if (heAudioToken !== token) return;
      studioState.masterPlaying = false;
      delete audio.dataset.heRole;
      activeAudioEl = null;
      studioState.masterNotice = 'Audio guide could not be streamed offline — open the full transcript below.';
      render();
    };

    audio.src = resolveAudioUrl(guide.audioUrl);
    studioState.masterPlaying = true;
    render();
    audio.play().catch((err) => {
      if (heAudioToken !== token) return;
      if (err && err.name === 'AbortError') return;
      studioState.masterPlaying = false;
      delete audio.dataset.heRole;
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
          const seq = getFlattenedTourSequence();
          const curIdx = seq.findIndex(
            (item) => item.phaseIdx === studioState.phaseIdx && item.hotspot.id === active.id
          );
          if (curIdx >= 0 && curIdx < seq.length - 1) {
            const nextStop = seq[curIdx + 1];
            studioState.phaseIdx = nextStop.phaseIdx;
            studioState.activePinId = nextStop.hotspot.id;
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

        if (action === 'toggle-overview-map') {
          studioState.showOverviewMap = !studioState.showOverviewMap;
          render();
          return;
        }
        if (action === 'jump-chapter') {
          const pinId = el.getAttribute('data-pin-id');
          const pIdx = Number(el.getAttribute('data-phase-idx') || 0);
          studioState.phaseIdx = pIdx;
          studioState.activePinId = pinId;
          studioState.showOverviewMap = false;
          studioState.autoTourRunning = true;
          speakCurrentStop(true);
          return;
        }
        if (action === 'toggle-all-lesson-years') {
          studioState.showAllLessonYears = !studioState.showAllLessonYears;
          render();
          return;
        }
        if (action === 'open-site-blurt') {
          stopGuideAudio();
          const targetSiteId = studioState.siteData?.siteId || getActiveSiteMeta()?.siteId;
          if (targetSiteId && typeof window.openRapidMapModal === 'function') {
            window.openRapidMapModal(targetSiteId, 'criterion_1', { autoplay: false, autoNext: true });
          }
          return;
        }
        if (action === 'toggle-master-guide') {
          toggleMasterGuideAudio();
          return;
        }
        if (action === 'close-master-guide') {
          stopGuideAudio();
          studioState.masterOpen = false;
          studioState.masterPlaying = false;
          studioState.masterCurrentTime = 0;
          studioState.masterNotice = '';
          studioState.showMasterTranscript = false;
          render();
          return;
        }
        if (action === 'toggle-master-transcript') {
          studioState.showMasterTranscript = !studioState.showMasterTranscript;
          render();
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

        if (action === 'toggle-year-picker') {
          studioState.yearPickerOpen = !studioState.yearPickerOpen;
          render();
          return;
        }

        if (action === 'select-year') {
          const yr = el.getAttribute('data-year');
          if (yr) {
            studioState.cohortLocked = true;
            studioState.yearPickerOpen = false;
            if (yr !== String(studioState.selectedYear)) {
              studioState.selectedYear = yr;
              persistSelectedYear(unitId, yr);
              loadSelectedSite();
            } else {
              persistSelectedYear(unitId, yr);
              render();
            }
          }
          return;
        }

        if (action === 'set-mode') {
          if (studioState.isSpeaking || studioState.autoTourRunning) {
            stopGuideAudio();
            studioState.isSpeaking = false;
            studioState.autoTourRunning = false;
          }
          studioState.stopAudioNotice = '';
          studioState.mode = el.getAttribute('data-mode') || 'tour';
          render();
          return;
        }

        if (action === 'select-phase') {
          if (studioState.isSpeaking || studioState.autoTourRunning) {
            stopGuideAudio();
            studioState.isSpeaking = false;
            studioState.autoTourRunning = false;
          }
          studioState.stopAudioNotice = '';
          studioState.phaseIdx = Number(el.getAttribute('data-phase-idx') || 0);
          const next = getActivePhaseAndHotspots();
          studioState.activePinId = next.hotspots[0]?.id || null;
          render();
          return;
        }

        if (action === 'zoom-in') {
          const cur = studioState.manualZoom !== null ? studioState.manualZoom : studioState.autoZoom ? 1.65 : 1;
          studioState.manualZoom = Math.min(2.2, Number((cur + 0.25).toFixed(2)));
          render();
          return;
        }
        if (action === 'zoom-out') {
          const cur = studioState.manualZoom !== null ? studioState.manualZoom : studioState.autoZoom ? 1.65 : 1;
          studioState.manualZoom = Math.max(1, Number((cur - 0.25).toFixed(2)));
          render();
          return;
        }
        if (action === 'zoom-reset') {
          studioState.manualZoom = 1;
          studioState.autoZoom = false;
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
            studioState.showOverviewMap = false;
            studioState.autoTourRunning = true;
            speakCurrentStop(true);
          }
          return;
        }

        if (action === 'prev-stop' || action === 'next-stop') {
          const wasPlaying = studioState.autoTourRunning;
          stopGuideAudio();
          studioState.isSpeaking = false;
          studioState.masterPlaying = false;
          studioState.stopAudioNotice = '';
          studioState.showOverviewMap = false;
          const seq = getFlattenedTourSequence();
          const curIdx = seq.findIndex(
            (item) => item.phaseIdx === studioState.phaseIdx && item.hotspot.id === studioState.activePinId
          );
          const nextIdx = action === 'next-stop' ? curIdx + 1 : curIdx - 1;
          if (curIdx >= 0 && nextIdx >= 0 && nextIdx < seq.length) {
            studioState.phaseIdx = seq[nextIdx].phaseIdx;
            studioState.activePinId = seq[nextIdx].hotspot.id;
            if (wasPlaying) {
              studioState.autoTourRunning = true;
              speakCurrentStop(true);
            } else {
              studioState.autoTourRunning = false;
              render();
            }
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

        if (action === 'open-plate') {
          const idx = Number(el.getAttribute('data-plate-idx') || 0);
          const pl = (data?.source_plates || [])[idx];
          if (pl) openPlateLightbox(pl);
          return;
        }

        if (action === 'set-quiz-submode') {
          studioState.quizSubMode = el.getAttribute('data-submode') || 'inspector';
          render();
          return;
        }

        if (action === 'pick-recall-set') {
          studioState.recallSetIdx = Number(el.getAttribute('data-set-idx') || 0);
          studioState.recallCardIdx = 0;
          studioState.recallRevealed = false;
          render();
          return;
        }

        if (action === 'reveal-recall') {
          studioState.recallRevealed = true;
          render();
          return;
        }

        if (action === 'grade-recall') {
          const grade = el.getAttribute('data-grade');
          const qid = el.getAttribute('data-qid');
          const meta = getActiveSiteMeta();
          if (qid) {
            if (grade === 'got') {
              studioState.recallGotIds = Array.from(new Set([...studioState.recallGotIds, qid]));
              studioState.recallMissedIds = studioState.recallMissedIds.filter((id) => id !== qid);
            } else {
              studioState.recallMissedIds = Array.from(new Set([...studioState.recallMissedIds, qid]));
              studioState.recallGotIds = studioState.recallGotIds.filter((id) => id !== qid);
            }
            if (meta?.siteId) saveRecallProgress(meta.siteId, studioState.recallGotIds, studioState.recallMissedIds);
            // Auto-advance smoothly to next card in deck
            const sets = Array.isArray(data?.rapid_recall_quiz) ? data.rapid_recall_quiz : [];
            const deckLen =
              studioState.recallSetIdx === -1
                ? studioState.recallMissedIds.length
                : (sets[studioState.recallSetIdx]?.questions || []).length;
            if (studioState.recallCardIdx + 1 < deckLen) {
              studioState.recallCardIdx += 1;
            }
            studioState.recallRevealed = false;
          }
          render();
          return;
        }

        if (action === 'step-recall') {
          const delta = Number(el.getAttribute('data-delta') || 0);
          const sets = Array.isArray(data?.rapid_recall_quiz) ? data.rapid_recall_quiz : [];
          const deckLen =
            studioState.recallSetIdx === -1
              ? studioState.recallMissedIds.length
              : (sets[studioState.recallSetIdx]?.questions || []).length;
          studioState.recallCardIdx = Math.max(0, Math.min(Math.max(0, deckLen - 1), studioState.recallCardIdx + delta));
          studioState.recallRevealed = false;
          render();
          return;
        }

        if (action === 'reset-recall-set') {
          const meta = getActiveSiteMeta();
          const sets = Array.isArray(data?.rapid_recall_quiz) ? data.rapid_recall_quiz : [];
          if (studioState.recallSetIdx === -1) {
            studioState.recallGotIds = [];
            studioState.recallMissedIds = [];
          } else {
            const setIds = new Set((sets[studioState.recallSetIdx]?.questions || []).map((q) => q.id));
            studioState.recallGotIds = studioState.recallGotIds.filter((id) => !setIds.has(id));
            studioState.recallMissedIds = studioState.recallMissedIds.filter((id) => !setIds.has(id));
          }
          studioState.recallCardIdx = 0;
          studioState.recallRevealed = false;
          if (meta?.siteId) saveRecallProgress(meta.siteId, studioState.recallGotIds, studioState.recallMissedIds);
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
          const nextIdx = el.hasAttribute('data-stmt-idx')
            ? Number(el.getAttribute('data-stmt-idx') || 0)
            : Number(el.value || 0);
          studioState.selectedStatementIdx = nextIdx;
          studioState.sortPicks = {};
          studioState.sandboxChecked = false;
          studioState.sandboxIncomplete = false;
          studioState.showWagoll = false;
          render();
          return;
        }
        if (action === 'sort-card') {
          const cIdx = Number(el.getAttribute('data-card-idx'));
          const bucket = el.getAttribute('data-bucket');
          studioState.sortPicks[cIdx] = bucket;
          studioState.sandboxChecked = false;
          studioState.sandboxIncomplete = false;
          render();
          return;
        }
        if (action === 'check-sandbox') {
          const stmts = Array.isArray(data?.essay_sandbox?.statements) ? data.essay_sandbox.statements : [];
          const curStmt = stmts[studioState.selectedStatementIdx] || stmts[0];
          const totalCards = Array.isArray(curStmt?.cards) ? curStmt.cards.length : 0;
          const pickedTotal = Object.values(studioState.sortPicks).filter(Boolean).length;
          if (totalCards > 0 && pickedTotal < totalCards) {
            studioState.sandboxChecked = false;
            studioState.sandboxIncomplete = true;
          } else {
            studioState.sandboxIncomplete = false;
            studioState.sandboxChecked = true;
          }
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

  const dialog = document.createElement('dialog');
  dialog.id = 'aqa-he-modal-backdrop';
  dialog.className = 'aqa-he-modal-backdrop';
  dialog.setAttribute('aria-label', 'AQA Historic Environment Interactive Studio');
  dialog.setAttribute('closedby', 'any');
  dialog.innerHTML = `
    <div class="aqa-he-modal-shell">
      <button type="button" class="aqa-he-modal-close" id="aqa-he-modal-close-btn" autofocus>
        <i class="fa-solid fa-xmark" aria-hidden="true"></i> Close Studio
      </button>
      <div id="aqa-he-modal-mount"></div>
    </div>
  `;
  document.body.appendChild(dialog);

  const cleanup = () => {
    stopGuideAudio();
    dialog.remove();
  };
  dialog.addEventListener('close', cleanup);
  dialog.querySelector('#aqa-he-modal-close-btn')?.addEventListener('click', () => {
    if (dialog.open) dialog.close();
    else cleanup();
  });

  // Safari fallback for closedby="any" light dismiss (pointerdown + pointerup outside shell)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const shell = dialog.querySelector('.aqa-he-modal-shell');
    const isOutsideShell = (e) => {
      if (!shell) return false;
      const r = shell.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutsideShell(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutsideShell(e) && dialog.open) dialog.close();
      pressedOutside = false;
    });
  }

  if (typeof dialog.showModal === 'function') {
    dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }

  const mountEl = dialog.querySelector('#aqa-he-modal-mount');
  await renderAqaHistoricEnvironmentStudio(mountEl, config);
}
