/**
 * Lazy-Loaded Research Lab: "Cross-Archive Multimodal Explorer"
 * ("Find Similar Across History" & Missing-Voices Audit)
 *
 * Dynamically imported ONLY when a pupil or teacher clicks
 * "Find Similar Across History" inside a lesson source drawer,
 * switches to Tab 3 in Research Labs, or opens a cross-archive deep link.
 * Uses native `<dialog closedby="any">` top-layer semantics with Safari light-dismiss fallback.
 */

import './cross_archive_modal.css';
import { getAssetUrl } from './engine/assets.js';
import { isUnitAllowedForSchool } from './engine/school_config.js';
import { isStaffModeActive } from './data/unit_resources_catalog.js';
import { isKs2PortalSession, hasOnlyKs2PinnedUnits } from './utils/ks2_mode.js';
import { shareResearchLabCase } from './engine/share_utils.js';
import {
  isLabFeedbackAllowed,
  renderLabFeedbackStripHtml,
  bindLabFeedbackContainer,
} from './engine/lab_feedback_widget.js';
import {
  derivePairSignals,
  getLensOptions,
  evaluateLens,
  buildTap2Chips,
} from './cross_archive_engine.js';
import { getPatternFeedbackCopy, getTap2ChipFeedback } from './cross_archive_copy.js';

const STORAGE_PREFIX = 'hh_xarch_explored_v1_';
const IWB_HOLD_STORAGE_KEY = 'hh_xarch_iwb_hold_v1';
const SOLEMN_UNITS = new Set([
  'the_shoah',
  'great_war_part2',
  'cme_new',
  'australia',
  'american_west',
  'spain_new_world',
'british_america',
]);

function readInitialIwbHold() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      return sessionStorage.getItem(IWB_HOLD_STORAGE_KEY) === '1';
    }
  } catch (_) {}
  return false;
}

function persistIwbHold(val) {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(IWB_HOLD_STORAGE_KEY, val ? '1' : '0');
    }
  } catch (_) {}
}

let indexCachePromise = null;
let enrichmentCachePromise = null;
const unitDataCache = new Map();
let dialogEl = null;
let zoomDialogEl = null;
let lightDismissBound = false;
let zoomLightDismissBound = false;
let activeRestoreContext = null;

function escHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatSourcePlainText(raw) {
  if (!raw) return '';
  const decoded = String(raw)
    .replace(/\r\n/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|tr|li|h[1-6])>/gi, '\n')
    .replace(/<\/(?:td|th)>/gi, ' | ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘');

  return decoded
    .split('\n')
    .map((line) => line.replace(/[ \t\f\v]+/g, ' ').replace(/\s*\|\s*$/, '').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function formatPerspectivePairText(pair) {
  if (!pair || typeof pair !== 'object') return '';
  const parts = [];
  for (const side of [pair.side_a, pair.side_b]) {
    if (!side) continue;
    const text = formatSourcePlainText(side.text || side.quote || side.content || '');
    if (!text) continue;
    const label = formatSourcePlainText(side.actor_badge || side.title || '');
    const date = formatSourcePlainText(side.date || '');
    const header = label ? `${label}${date ? ` (${date})` : ''}:\n` : '';
    parts.push(`${header}“${text}”`);
  }
  return parts.join('\n\n');
}

function isAllowedCrossArchiveSource(src, { ks2Mode = false } = {}) {
  if (!src || !src.uid || !src.u) return false;
  const isKs2Src = String(src.u).startsWith('ks2_') || String(src.ks || '').toUpperCase() === 'KS2';
  const isKs1Src = String(src.u).startsWith('ks1_') || String(src.ks || '').toUpperCase() === 'KS1';
  if (isKs1Src) return false;
  if (ks2Mode) {
    return isKs2Src && src.ks2_safe !== false && isUnitAllowedForSchool(src.u);
  }
  if (isKs2Src) return false;
  return isUnitAllowedForSchool(src.u);
}

export async function fetchCrossArchiveIndex() {
  if (!indexCachePromise) {
    indexCachePromise = fetch('/data/cross_archive_index.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading Cross-Archive Explorer index`);
        return res.json();
      })
      .then((raw) => {
        const allSources = Array.isArray(raw?.sources) ? raw.sources : [];
        const byUid = new Map();
        for (const s of allSources) {
          if (s && s.uid) byUid.set(s.uid, s);
        }
        const sources = allSources.filter((s) => isAllowedCrossArchiveSource(s, { ks2Mode: false }));
        const ks2Sources = allSources.filter((s) => isAllowedCrossArchiveSource(s, { ks2Mode: true }));
        return {
          raw,
          byUid,
          sources,
          ks2Sources,
          voiceTaxonomy: raw?.voice_taxonomy || {},
          units: raw?.units || {},
          lessonVoiceStats: raw?.lesson_voice_stats || {},
          meta: raw?.meta || {},
        };
      })
      .catch((err) => {
        indexCachePromise = null;
        throw err;
      });
  }
  return indexCachePromise;
}

async function fetchSemanticEnrichment() {
  if (!enrichmentCachePromise) {
    enrichmentCachePromise = fetch('/data/semantic_archive_enrichment.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((raw) => {
        const byUid = new Map();
        for (const item of raw?.items || []) {
          if (item && item.uid) byUid.set(item.uid, item);
        }
        return byUid;
      })
      .catch(() => {
        enrichmentCachePromise = null;
        return new Map();
      });
  }
  return enrichmentCachePromise;
}

export function getSourceExploredRecord(uid) {
  try {
    if (typeof localStorage === 'undefined' || !uid) return null;
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.pairs)) return parsed;
  } catch (_) {}
  return null;
}

export function isSourceExplored(uid) {
  return Boolean(getSourceExploredRecord(uid));
}

export function getExploredCrossArchiveCount() {
  try {
    if (typeof localStorage === 'undefined') return 0;
    const uniquePairs = new Set();
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(STORAGE_PREFIX)) continue;
      const anchorUid = key.slice(STORAGE_PREFIX.length);
      try {
        const parsed = JSON.parse(localStorage.getItem(key) || '{}');
        const pairs = Array.isArray(parsed?.pairs) ? parsed.pairs : [];
        if (pairs.length === 0) {
          uniquePairs.add(anchorUid);
        } else {
          for (const targetUid of pairs) {
            const ordered = [anchorUid, targetUid].sort().join('<>');
            uniquePairs.add(ordered);
          }
        }
      } catch (_) {}
    }
    return uniquePairs.size;
  } catch (_) {
    return 0;
  }
}

function recordExploredPair(anchorUid, targetUid, lensKey) {
  try {
    if (typeof localStorage === 'undefined' || !anchorUid || !targetUid) return;
    const key = `${STORAGE_PREFIX}${anchorUid}`;
    const existing = getSourceExploredRecord(anchorUid) || { pairs: [] };
    const pairsSet = new Set(Array.isArray(existing.pairs) ? existing.pairs : []);
    pairsSet.add(targetUid);
    localStorage.setItem(
      key,
      JSON.stringify({
        pairs: Array.from(pairsSet),
        lastPairUid: targetUid,
        lastLens: lensKey || '',
        updatedAt: Date.now(),
      }),
    );
  } catch (_) {}
}

async function loadUnitJson(unitId) {
  if (!unitId) return null;
  if (
    typeof window !== 'undefined' &&
    window.UNIT_DATA &&
    (window.currentUnitId === unitId || window.UNIT_DATA.id === unitId)
  ) {
    return window.UNIT_DATA;
  }
  if (unitDataCache.has(unitId)) return unitDataCache.get(unitId);
  try {
    const res = await fetch(`/data/${encodeURIComponent(unitId)}.json`);
    if (!res.ok) return null;
    const json = await res.json();
    unitDataCache.set(unitId, json);
    return json;
  } catch (_) {
    return null;
  }
}

function findSourceInUnitData(unitData, lessonIndex, letter) {
  if (!unitData || !Array.isArray(unitData.lessons)) return null;
  const lesson = unitData.lessons[Number(lessonIndex)];
  if (!lesson) return null;
  const upper = String(letter || '').toUpperCase();
  const sources = Array.isArray(lesson.sources) ? lesson.sources : [];
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

  let match = sources.find(
    (s) =>
      (s.letter && String(s.letter).toUpperCase() === upper) ||
      (s.title && new RegExp(`^Source\\s+${upper}\\b`, 'i').test(s.title)),
  );
  if (!match) {
    const idx = letters.indexOf(upper);
    if (idx >= 0 && sources[idx]) match = sources[idx];
  }
  if (!match) return null;
  const rawText =
    match.text ||
    match.content ||
    match.quote ||
    match.extract ||
    match.excerpt ||
    (match.perspective_pair ? formatPerspectivePairText(match.perspective_pair) : '');
  return {
    text: formatSourcePlainText(rawText),
    caption: formatSourcePlainText(
      match.caption || match.image_caption || match.context || match.perspective_pair?.framing_note || '',
    ),
    citation: formatSourcePlainText(match.citation || match.provenance || match.attribution || ''),
    image: match.image || match.src || match.source || match.image_url || match.obverse_image || '',
  };
}

function bindLightDismissFallback(dlg, stateFlagSetter) {
  const outside = (e, d) => {
    const r = d.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dlg.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e, dlg);
  });
  dlg.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e, dlg)) {
      if (stateFlagSetter) stateFlagSetter();
      dlg.close();
    }
    pressedOutside = false;
  });
}

function getOrCreateDialog() {
  if (dialogEl && document.body.contains(dialogEl)) return dialogEl;
  const dlg = document.createElement('dialog');
  dlg.id = 'hh-cross-archive-dialog';
  dlg.className = 'hh-xarch-dialog';
  dlg.setAttribute('closedby', 'any');
  dlg.setAttribute('aria-labelledby', 'hh-xarch-modal-title');
  document.body.appendChild(dlg);
  dialogEl = dlg;

  if (!lightDismissBound && !('closedBy' in HTMLDialogElement.prototype)) {
    lightDismissBound = true;
    bindLightDismissFallback(dlg);
  }

  dlg.addEventListener('close', () => {
    dlg.returnValue = '';
    const ctx = activeRestoreContext;
    activeRestoreContext = null;
    if (!ctx) return;

    if (ctx.prevTitle && typeof document !== 'undefined') {
      document.title = ctx.prevTitle;
    }

    const pushed = Boolean(window.__hhResearchLabPushedHistory);
    window.__hhResearchLabPushedHistory = false;

    if (!ctx.fromPopstate && !ctx.skipHistoryRestore && !ctx.fromLesson) {
      try {
        if (pushed && window.history?.back) {
          window.__hhSuppressPopstateOnce = true;
          window.history.back();
        } else if (window.history?.replaceState) {
          const cleanUrl = new URL(window.location.href);
          if (cleanUrl.searchParams.has('case')) {
            cleanUrl.searchParams.delete('case');
            window.history.replaceState(
              { ...(window.history.state || {}) },
              '',
              cleanUrl.pathname + cleanUrl.search + cleanUrl.hash,
            );
          }
        }
      } catch (_) {}
    }
  });

  return dlg;
}

function openNestedImageZoom(srcUrl, captionText) {
  if (!srcUrl || typeof document === 'undefined') return;
  const parentDlg = getOrCreateDialog();
  if (!zoomDialogEl || !parentDlg.contains(zoomDialogEl)) {
    zoomDialogEl = document.createElement('dialog');
    zoomDialogEl.className = 'hh-xarch-zoom-dialog';
    zoomDialogEl.setAttribute('closedby', 'any');
    zoomDialogEl.setAttribute('aria-label', 'Zoomed archival source image');
    parentDlg.appendChild(zoomDialogEl);
    if (!zoomLightDismissBound && !('closedBy' in HTMLDialogElement.prototype)) {
      zoomLightDismissBound = true;
      bindLightDismissFallback(zoomDialogEl);
    }
    zoomDialogEl.addEventListener('close', () => {
      zoomDialogEl.returnValue = '';
    });
  }
  zoomDialogEl.innerHTML = `
    <div class="hh-xarch-zoom-bar">
      <p class="hh-xarch-zoom-caption">${escHtml(captionText || 'Archival Source Plate')}</p>
      <button type="button" class="hh-xarch-close-btn" data-xarch-zoom-close aria-label="Close zoomed image">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
    </div>
    <div class="hh-xarch-zoom-stage">
      <img src="${escHtml(srcUrl)}" alt="${escHtml(captionText || 'Archival Source')}" />
    </div>
  `;
  const closeZoomBtn = zoomDialogEl.querySelector('[data-xarch-zoom-close]');
  if (closeZoomBtn) {
    closeZoomBtn.onclick = () => zoomDialogEl.close();
  }
  if (!zoomDialogEl.open) {
    zoomDialogEl.showModal();
  }
  if (closeZoomBtn) closeZoomBtn.focus();
}

export function closeCrossArchiveModal({ fromPopstate = false, skipHistoryRestore = false } = {}) {
  const dlg = dialogEl;
  if (!dlg || !dlg.open) return;
  if (activeRestoreContext) {
    if (fromPopstate) activeRestoreContext.fromPopstate = true;
    if (skipHistoryRestore) activeRestoreContext.skipHistoryRestore = true;
  }
  dlg.close();
}

if (typeof window !== 'undefined') {
  window.__hhCloseCrossArchiveModal = closeCrossArchiveModal;
}

function cleanSourceTitle(raw) {
  return String(raw || '')
    .replace(/^(?:Source|Reference\s+Map|Map|Diagram)\s+[A-G]\s*(?:\([^)]{2,40}\))?\s*[:\-–—]?\s*/i, '')
    .replace(/^\([^)]{2,40}\)\s*[:\-–—]\s*/, '')
    .trim();
}

const LONG_EXTRACT_CHARS = 380;

function isLongSourceText(text) {
  const s = String(text || '');
  return s.length > LONG_EXTRACT_CHARS || s.split('\n').length > 4;
}

function dedupeCaption(caption, titleClean) {
  const cap = String(caption || '').replace(/\s+/g, ' ').trim();
  const title = String(titleClean || '').replace(/\s+/g, ' ').trim();
  if (!cap || !title) return cap;
  const normCap = cap.toLowerCase();
  const normTitle = title.toLowerCase();
  if (normCap.startsWith(normTitle)) {
    const rest = cap.slice(title.length).replace(/^[\s.:–—-]+/, '').trim();
    if (rest) return rest;
  }
  return cap;
}

function resolveMatchList(pairs, indexData, ks2Mode = false) {
  if (!Array.isArray(pairs)) return [];
  const out = [];
  for (const item of pairs) {
    if (!Array.isArray(item) || !item[0]) continue;
    const target = indexData.byUid.get(item[0]);
    if (!target || !isAllowedCrossArchiveSource(target, { ks2Mode })) continue;
    out.push({ source: target, score: Number(item[1] || 0) });
  }
  return out;
}

function buildRelatedEnrichmentHtml(anchor, enrichmentMap, ks2Mode = false) {
  if (!enrichmentMap || enrichmentMap.size === 0 || !Array.isArray(anchor?.rm) || anchor.rm.length === 0) {
    return '';
  }
  const kindMeta = {
    gallery: { label: 'Gallery Story', icon: 'fa-palette', cls: 'is-gallery' },
    museum: { label: 'Museum Object', icon: 'fa-landmark', cls: 'is-museum' },
    whos_who: { label: "Who's Who Audio", icon: 'fa-headphones', cls: 'is-whoswho' },
  };
  const pills = [];
  for (const [uid] of anchor.rm) {
    const item = enrichmentMap.get(uid);
    if (!item) continue;
    if (ks2Mode && !item.ks2_safe) continue;
    if (item.u && !isUnitAllowedForSchool(item.u)) continue;
    const meta = kindMeta[item.kind] || { label: 'Archive', icon: 'fa-compass', cls: '' };
    pills.push(`
      <a class="hh-xarch-enrich-pill ${meta.cls}" href="${escHtml(item.href || '#')}">
        <i class="fa-solid ${meta.icon}" aria-hidden="true"></i>
        <span class="hh-xarch-enrich-text">
          <span class="hh-xarch-enrich-kind">${escHtml(meta.label)}</span>
          <span class="hh-xarch-enrich-title">${escHtml(item.t)}</span>
        </span>
      </a>
    `);
    if (pills.length >= 3) break;
  }
  if (!pills.length) return '';
  return `
    <div class="hh-xarch-enrich-strip" aria-label="Related in HistoryStep">
      <div class="hh-xarch-enrich-heading"><i class="fa-solid fa-sparkles" aria-hidden="true"></i> Related in HistoryStep</div>
      <div class="hh-xarch-enrich-grid">${pills.join('')}</div>
    </div>
  `;
}

function buildVoiceBadgeHtml(voiceKey, taxonomy, pulseVoice = false) {
  const info = taxonomy?.[voiceKey] || {
    label: voiceKey || 'Archive Source',
    short: voiceKey || 'Source',
    color: '#334155',
    bg: '#f1f5f9',
    icon: 'fa-layer-group',
  };
  return `
    <span class="hh-xarch-voice-pill ${pulseVoice ? 'is-pulse-clue' : ''}" data-xarch-pill="voice" style="background:${escHtml(info.bg)};color:${escHtml(info.color)};">
      <i class="fa-solid ${escHtml(info.icon)}" aria-hidden="true"></i>
      ${escHtml(info.label)}
    </span>
  `;
}

function getMediumIcon(med = '') {
  const m = String(med).toLowerCase();
  if (m.includes('map')) return 'fa-map';
  if (m.includes('photo') || m.includes('portrait') || m.includes('paint') || m.includes('watercolour')) {
    return 'fa-image';
  }
  if (m.includes('cartoon') || m.includes('poster')) return 'fa-bullhorn';
  if (m.includes('diary') || m.includes('letter') || m.includes('testimony') || m.includes('petition')) {
    return 'fa-pen-nib';
  }
  if (m.includes('decree') || m.includes('law')) return 'fa-gavel';
  return 'fa-file-lines';
}

function buildVoiceStatsBlockHtml(title, metaLabel, statsObj, taxonomy) {
  if (!statsObj || !statsObj.total) return '';
  const c = statsObj.counts || {};
  const total = Number(statsObj.total) || 1;
  const auth = (c.government_law || 0) + (c.official_elite || 0);
  const media = (c.propaganda_satire || 0) + (c.map_data || 0);
  const below = (c.ordinary_eyewitness || 0) + (c.dissent_resistance || 0);
  const authPct = Math.round((auth / total) * 100);
  const mediaPct = Math.round((media / total) * 100);
  const belowPct = Math.max(0, 100 - authPct - mediaPct);

  const taxItems = Object.entries(taxonomy || {})
    .map(([key, info]) => {
      const n = Number(c[key] || 0);
      return `
        <div class="hh-xarch-tax-item">
          <div class="hh-xarch-tax-top">
            <span class="hh-xarch-voice-pill" style="background:${escHtml(info.bg)};color:${escHtml(info.color)};">
              <i class="fa-solid ${escHtml(info.icon)}" aria-hidden="true"></i>
              ${escHtml(info.label)}
            </span>
            <span class="hh-xarch-tax-count">${n} / ${total}</span>
          </div>
          <p class="hh-xarch-tax-desc">${escHtml(info.desc || '')}</p>
        </div>
      `;
    })
    .join('');

  return `
    <div class="hh-xarch-voice-block">
      <div class="hh-xarch-voice-block-head">
        <span class="hh-xarch-voice-block-title">${escHtml(title)}</span>
        <span class="hh-xarch-voice-block-meta">${escHtml(metaLabel)} · ${total} Sources</span>
      </div>
      <div class="hh-xarch-stacked-bar" role="img" aria-label="Archive balance: ${authPct}% Authority, ${mediaPct}% Maps and Media, ${belowPct}% Ordinary and Resistance">
        <span class="hh-xarch-seg-auth" style="width:${authPct}%"></span>
        <span class="hh-xarch-seg-media" style="width:${mediaPct}%"></span>
        <span class="hh-xarch-seg-below" style="width:${belowPct}%"></span>
      </div>
      <div class="hh-xarch-bar-legend">
        <span class="hh-xarch-legend-item"><span class="hh-xarch-dot" style="background:#1e3a8a"></span>Authority &amp; Law: ${authPct}%</span>
        <span class="hh-xarch-legend-item"><span class="hh-xarch-dot" style="background:#0f766e"></span>Maps, Posters &amp; Objects: ${mediaPct}%</span>
        <span class="hh-xarch-legend-item"><span class="hh-xarch-dot" style="background:#047857"></span>Ordinary &amp; Resistance: ${belowPct}%</span>
      </div>
      ${statsObj.note ? `<p class="hh-xarch-voice-note">${escHtml(statsObj.note)}</p>` : ''}
      ${taxItems ? `<div class="hh-xarch-tax-grid" style="margin-top:10px;">${taxItems}</div>` : ''}
    </div>
  `;
}

function renderSourceCardHtml(src, { roleLabel, roleClass, score, hydrated, taxonomy, isAnchor, pulsePills = [], isExpanded = false }) {
  const imgPath = hydrated?.image || src.img || '';
  const imgUrl = imgPath ? getAssetUrl(imgPath, src.u) : '';
  const fullText = hydrated?.text || '';
  const canExpand = Boolean(fullText && isLongSourceText(fullText));
  const clamped = Boolean(canExpand && !isExpanded);
  const rawCaption = hydrated
    ? hydrated.caption || (!fullText ? src.sn || '' : '')
    : src.sn || '';
  const citationText = hydrated?.citation || '';
  const ksTag = String(src.ks || 'KS3').toUpperCase();
  const titleClean = cleanSourceTitle(src.t) || src.t;
  const captionText = dedupeCaption(rawCaption, titleClean);
  const sourceCode = isAnchor ? 'Source A' : 'Source B';
  const pulseSet = new Set(pulsePills);
  const dateDisplay = src.yd || src.era || 'Undated';
  const mediumDisplay = src.med || 'Archive Record';

  return `
    <article class="hh-xarch-source-card ${roleClass}">
      <div class="hh-xarch-card-top">
        <span class="hh-xarch-role-tag">${escHtml(sourceCode)} · ${escHtml(roleLabel)}</span>
        <div class="hh-xarch-card-top-meta">
          <span class="hh-xarch-ks-pill ${ksTag === 'GCSE' ? 'is-gcse' : 'is-ks3'}">${escHtml(ksTag)}</span>
          ${
            typeof score === 'number' && score > 0
              ? `<span class="hh-xarch-score-pill">${Math.round(score * 100)}% Match</span>`
              : ''
          }
        </div>
      </div>

      <!-- Pre-Tap Sourcing Cue: Provenance Pills elevated above Source Heading & Body -->
      <div class="hh-xarch-provenance-strip" aria-label="Source provenance cues">
        <span class="hh-xarch-prov-pill is-date ${pulseSet.has('date') ? 'is-pulse-clue' : ''}" data-xarch-pill="date" title="${escHtml(src.era || '')}">
          <i class="fa-regular fa-calendar" aria-hidden="true"></i>
          ${escHtml(dateDisplay)}
        </span>
        ${buildVoiceBadgeHtml(src.vc, taxonomy, pulseSet.has('voice'))}
        <span class="hh-xarch-prov-pill is-medium ${pulseSet.has('medium') ? 'is-pulse-clue' : ''}" data-xarch-pill="medium">
          <i class="fa-solid ${getMediumIcon(mediumDisplay)}" aria-hidden="true"></i>
          ${escHtml(mediumDisplay)}
        </span>
      </div>

      <p class="hh-xarch-unit-line" title="${escHtml(`${src.ut} — ${src.lt}`)}">
        <strong>${escHtml(src.ut)}</strong> · Lesson ${Number(src.li) + 1}, Source ${escHtml(src.ltr)}
      </p>

      <h3 class="hh-xarch-source-heading">${escHtml(titleClean)}</h3>

      ${
        imgUrl
          ? `<div class="hh-xarch-source-img-wrap">
               <img src="${escHtml(imgUrl)}" alt="${escHtml(titleClean)}" class="hh-xarch-source-img" data-xarch-zoom-src="${escHtml(imgUrl)}" data-xarch-zoom-caption="${escHtml(captionText || titleClean)}" loading="lazy" />
             </div>`
          : ''
      }

      ${
        fullText
          ? `<div class="hh-xarch-source-text-wrap">
               <div class="hh-xarch-source-text-box ${clamped ? 'is-clamped' : ''}">
                 <blockquote class="hh-xarch-source-text">${escHtml(fullText)}</blockquote>
               </div>
               ${
                 canExpand
                   ? `<button type="button" class="hh-xarch-expand-btn" data-xarch-toggle-text="${escHtml(src.uid)}" aria-expanded="${isExpanded ? 'true' : 'false'}">
                        <span>${isExpanded ? 'Show less' : 'Read full extract'}</span>
                        <i class="fa-solid ${isExpanded ? 'fa-chevron-up' : 'fa-chevron-down'}" aria-hidden="true"></i>
                      </button>`
                   : ''
               }
             </div>`
          : ''
      }

      ${captionText ? `<p class="hh-xarch-source-caption">${escHtml(captionText)}</p>` : ''}
      ${citationText ? `<p class="hh-xarch-source-citation">${escHtml(citationText)}</p>` : ''}

      <div class="hh-xarch-card-actions">
        ${
          !isAnchor
            ? `<button type="button" class="hh-xarch-mini-btn is-pivot" data-xarch-pivot="${escHtml(src.uid)}">
                 <i class="fa-solid fa-compass" aria-hidden="true"></i>
                 Explore From This Source
               </button>`
            : ''
        }
        <button type="button" class="hh-xarch-mini-btn" data-xarch-open-lesson="${escHtml(src.u)}" data-xarch-lesson-index="${Number(src.li)}">
          <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
          Open in Lesson
        </button>
      </div>
    </article>
  `;
}

function getActivePulsePills(state, indexData) {
  if (!state?.selectedLens || !state?.selectedEcho) return [];
  if (state.iwbHold && !state.verdictRevealed) return [];
  const signals = derivePairSignals({
    anchor: state.anchor,
    echo: state.selectedEcho,
    score: state.selectedScore,
    mode: state.mode,
    units: indexData.units,
  });
  const ev = evaluateLens({ lensKey: state.selectedLens, signals, mode: state.mode });
  return ev.tier === 'check' ? ev.pulsePills : [];
}

function buildCompareGridHtml({ anchor, echo, state, hydratedMap, indexData }) {
  const anchorHydrated = hydratedMap.get(anchor.uid) || null;
  const echoHydrated = echo ? hydratedMap.get(echo.uid) || null : null;
  const pulsePills = getActivePulsePills(state, indexData);
  const anchorUnitMeta = indexData.units?.[anchor.u];
  const echoRole =
    state.mode === 'over_time'
      ? anchorUnitMeta?.study_type === 'depth'
        ? 'Within-Era Echo'
        : 'Change-Over-Time Echo'
      : 'Cross-History Echo';

  return `
    ${renderSourceCardHtml(anchor, {
      roleLabel: 'Anchor',
      roleClass: 'is-anchor',
      score: null,
      hydrated: anchorHydrated,
      taxonomy: indexData.voiceTaxonomy,
      isAnchor: true,
      pulsePills,
      isExpanded: Boolean(state.expandedTexts?.has(anchor.uid)),
    })}
    ${
      echo
        ? renderSourceCardHtml(echo, {
            roleLabel: echoRole,
            roleClass: 'is-echo',
            score: state.selectedScore,
            hydrated: echoHydrated,
            taxonomy: indexData.voiceTaxonomy,
            isAnchor: false,
            pulsePills,
            isExpanded: Boolean(state.expandedTexts?.has(echo.uid)),
          })
        : `<div class="hh-xarch-empty-matches">Select a matched source on the right to compare side by side.</div>`
    }
  `;
}

function renderLabCardHtml({ anchor, echo, state, indexData }) {
  if (!echo) return '';
  const signals = derivePairSignals({
    anchor,
    echo,
    score: state.selectedScore,
    mode: state.mode,
    units: indexData.units,
  });
  const lensOptions = getLensOptions(signals, state.mode);
  const hasLens = Boolean(state.selectedLens);
  const waitingForIwbReveal = Boolean(hasLens && state.iwbHold && !state.verdictRevealed);
  const showVerdict = Boolean(hasLens && (!state.iwbHold || state.verdictRevealed));

  const evaluation = showVerdict
    ? evaluateLens({ lensKey: state.selectedLens, signals, mode: state.mode })
    : null;
  const feedbackCopy = evaluation
    ? getPatternFeedbackCopy({
        patternId: evaluation.patternId,
        signals,
        taxonomy: indexData.voiceTaxonomy,
        keyStage: anchor.ks,
      })
    : null;

  const isCheckNeedsDecision = Boolean(evaluation && evaluation.tier === 'check' && !state.heldGround);
  const showTap2Drawer = Boolean(evaluation && (evaluation.tier !== 'check' || state.heldGround));
  const showLensGrid = !showVerdict || isCheckNeedsDecision || waitingForIwbReveal;

  const chosenLensObj = lensOptions.find((l) => l.key === state.selectedLens);

  let tap1Html = '';
  if (waitingForIwbReveal && chosenLensObj) {
    tap1Html = `
      <div class="hh-xarch-iwb-hold-card">
        <div class="hh-xarch-iwb-hold-info">
          <span class="hh-xarch-step-badge">Tap 1 · Class Claim Selected</span>
          <strong>${escHtml(chosenLensObj.title)}</strong>
          <p>Ask pupils to justify this claim aloud using the Date, Voice, and Medium pills above before revealing the check.</p>
        </div>
        <button type="button" class="hh-xarch-btn hh-xarch-btn-primary" data-xarch-reveal-verdict>
          <i class="fa-solid fa-eye" aria-hidden="true"></i>
          Reveal Evidence Check
        </button>
      </div>
    `;
  } else if (showVerdict && evaluation && feedbackCopy) {
    const tierClass =
      evaluation.tier === 'strongest'
        ? 'is-strongest'
        : evaluation.tier === 'defensible'
          ? 'is-defensible'
          : 'is-check';
    const tierIcon =
      evaluation.tier === 'strongest'
        ? 'fa-circle-check'
        : evaluation.tier === 'defensible'
          ? 'fa-scale-balanced'
          : 'fa-magnifying-glass-chart';

    tap1Html = `
      <div class="hh-xarch-feedback-box ${tierClass}">
        <div class="hh-xarch-feedback-top">
          <div class="hh-xarch-feedback-head">
            <i class="fa-solid ${tierIcon}" aria-hidden="true"></i>
            <span>${escHtml(feedbackCopy.headline)}</span>
          </div>
          ${
            !showLensGrid
              ? `<button type="button" class="hh-xarch-change-claim-btn" data-xarch-reset-claim>
                   <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
                   Change Claim
                 </button>`
              : ''
          }
        </div>
        <p>${escHtml(feedbackCopy.explanation)}</p>
        ${
          isCheckNeedsDecision
            ? `<div class="hh-xarch-trap-actions">
                 <button type="button" class="hh-xarch-btn hh-xarch-btn-primary" data-xarch-reset-claim>
                   <i class="fa-solid fa-arrow-up" aria-hidden="true"></i>
                   Try a stronger lens
                 </button>
                 <button type="button" class="hh-xarch-btn hh-xarch-btn-ghost" data-xarch-hold-ground>
                   Hold my ground &rarr;
                 </button>
               </div>`
            : ''
        }
      </div>
    `;
  }

  let tap2Html = '';
  if (showTap2Drawer && evaluation && feedbackCopy) {
    const chips = buildTap2Chips({ lensKey: state.selectedLens, evaluation, signals });
    const pickedChip = state.selectedCatch
      ? chips.find((c) => c.id === state.selectedCatch) || null
      : null;
    const chipFeedback = pickedChip ? getTap2ChipFeedback(pickedChip, signals) : null;
    const discussPrompt =
      chipFeedback?.rank === 'distractor' && chipFeedback.discussion
        ? chipFeedback.discussion
        : feedbackCopy.discussion;

    tap2Html = `
      <div class="hh-xarch-tap2-drawer" role="region" aria-label="Step 2: Spot the Catch">
        <div class="hh-xarch-tap2-head">
          <span class="hh-xarch-step-badge is-tap2">Tap 2 · Spot the Catch</span>
          <p>Every pairing leaves something out. What’s the biggest catch here?</p>
        </div>
        <div class="hh-xarch-chip-row" role="group" aria-label="Evidence complications">
          ${chips
            .map((ch) => {
              const info = getTap2ChipFeedback(ch, signals);
              const isSelected = state.selectedCatch === ch.id;
              const rankClass = isSelected
                ? ch.rank === 'best'
                  ? 'is-chip-best'
                  : ch.rank === 'defensible'
                    ? 'is-chip-defensible'
                    : 'is-chip-distractor'
                : '';
              return `
                <button
                  type="button"
                  class="hh-xarch-catch-chip ${rankClass}"
                  data-xarch-catch="${escHtml(ch.id)}"
                  aria-pressed="${isSelected ? 'true' : 'false'}"
                >
                  ${escHtml(info.label)}
                </button>
              `;
            })
            .join('')}
        </div>
        ${
          chipFeedback
            ? `<div class="hh-xarch-tap2-result ${chipFeedback.rank === 'distractor' ? 'is-distractor' : 'is-confirmed'}">
                 <div class="hh-xarch-tap2-msg">
                   <strong class="hh-xarch-strategy-tag">${escHtml(chipFeedback.tag)}:</strong>
                   ${escHtml(chipFeedback.message)}
                 </div>
                 <div class="hh-xarch-discuss-box">
                   <strong>Class Discussion:</strong> ${escHtml(discussPrompt)}
                 </div>
               </div>`
            : ''
        }
      </div>
    `;
  }

  return `
    <section class="hh-xarch-lab-card" aria-label="Claim and Complicate Evidence Lab">
      <div class="hh-xarch-lab-head">
        <div>
          <h2>
            <i class="fa-solid fa-arrows-left-right" aria-hidden="true"></i>
            ${showTap2Drawer ? 'Claim &amp; Complicate Check' : 'Tap 1 · Choose Your Main Claim'}
          </h2>
          ${
            showLensGrid
              ? `<p>Check the <strong>Date</strong>, <strong>Voice</strong>, and <strong>Medium</strong> pills above, then test which historical claim fits best:</p>`
              : chosenLensObj
                ? `<p>Your claim: <strong>${escHtml(chosenLensObj.title)}</strong></p>`
                : ''
          }
        </div>
      </div>
      ${
        showLensGrid
          ? `<div class="hh-xarch-lens-grid" role="group" aria-label="Connection lenses">
               ${lensOptions
                 .map(
                   (opt) => `
                     <button
                       type="button"
                       class="hh-xarch-lens-btn"
                       data-xarch-lens="${escHtml(opt.key)}"
                       aria-pressed="${state.selectedLens === opt.key ? 'true' : 'false'}"
                     >
                       <span class="hh-xarch-lens-title">${escHtml(opt.title)}</span>
                       <span class="hh-xarch-lens-desc">${escHtml(opt.desc)}</span>
                     </button>
                   `,
                 )
                 .join('')}
             </div>`
          : ''
      }
      ${tap1Html}
      ${tap2Html}
    </section>
  `;
}

function renderModal({ indexData, state, hydratedMap }) {
  const dlg = getOrCreateDialog();
  const prevLeftScroll = dlg.querySelector('.hh-xarch-left-pane')?.scrollTop ?? 0;
  const prevMatchesScroll = dlg.querySelector('.hh-xarch-matches-pane')?.scrollTop ?? 0;

  const anchor = state.anchor;
  const isSolemn = SOLEMN_UNITS.has(anchor.u) || (state.selectedEcho && SOLEMN_UNITS.has(state.selectedEcho.u));
  dlg.classList.toggle('is-solemn', isSolemn);

  const ks2Mode = Boolean(state.ks2Mode);
  const crossMatches = resolveMatchList(anchor.xm, indexData, ks2Mode);
  const sameUnitMatches = resolveMatchList(anchor.sm, indexData, ks2Mode);
  const activeMatches = state.mode === 'over_time' ? sameUnitMatches : crossMatches;

  if (
    !state.selectedEcho ||
    !activeMatches.some((m) => m.source.uid === state.selectedEcho.uid)
  ) {
    state.selectedEcho = activeMatches[0]?.source || null;
    state.selectedScore = activeMatches[0]?.score || 0;
  } else {
    const foundMatch = activeMatches.find((m) => m.source.uid === state.selectedEcho.uid);
    state.selectedScore = foundMatch?.score || 0;
  }

  const echo = state.selectedEcho;
  const exploredTotal = getExploredCrossArchiveCount();
  const anchorTitleClean = cleanSourceTitle(anchor.t) || anchor.t;
  const anchorUnitMeta = indexData.units?.[anchor.u];
  const tab2Label = anchorUnitMeta?.study_type === 'depth' ? 'Within This Era' : 'Change Over Time';

  const compareLeftHtml =
    state.mode === 'voices'
      ? `
        <section class="hh-xarch-voices-card" aria-label="Who Spoke Archive Audit">
          <div>
            <h2>Who Spoke in This Archive?</h2>
            <p class="hh-xarch-voice-note">
              Every historical shelf is shaped by who left records behind. Compare the balance of voices in this exact lesson against the whole unit — and against your matched comparison unit.
            </p>
          </div>
          ${buildVoiceStatsBlockHtml(
            `This Lesson (Lesson ${Number(anchor.li) + 1})`,
            anchor.lt,
            indexData.lessonVoiceStats[`${anchor.u}::${anchor.li}`],
            indexData.voiceTaxonomy,
          )}
          ${buildVoiceStatsBlockHtml(
            `Whole Course Archive: ${anchor.ut}`,
            anchor.ks,
            indexData.units[anchor.u],
            indexData.voiceTaxonomy,
          )}
          ${
            echo && echo.u !== anchor.u && indexData.units[echo.u]
              ? buildVoiceStatsBlockHtml(
                  `Matched Course Archive: ${echo.ut}`,
                  echo.ks,
                  indexData.units[echo.u],
                  indexData.voiceTaxonomy,
                )
              : ''
          }
        </section>
      `
      : `
        <div class="hh-xarch-compare-grid">
          ${buildCompareGridHtml({ anchor, echo, state, hydratedMap, indexData })}
        </div>

        ${renderLabCardHtml({ anchor, echo, state, indexData })}
        ${buildRelatedEnrichmentHtml(anchor, state.enrichmentMap, ks2Mode)}
      `;

  const xarchFeedbackHtml = isLabFeedbackAllowed()
    ? `
      <details class="hh-rlab-fb-mini-details">
        <summary>Report a glitch or rate Cross-Archive Explorer</summary>
        ${renderLabFeedbackStripHtml({
          labId: 'cross-archive',
          caseId: anchor.uid,
          title: 'Rate Cross-Archive Explorer',
          compact: true,
          profile: 'analytical',
          isSensitive: isSolemn,
        })}
      </details>
    `
    : '';

  const matchesListHtml = activeMatches.length
    ? activeMatches
        .map(({ source: m, score }) => {
          const isSelected = echo && m.uid === echo.uid;
          const mImgUrl = m.img ? getAssetUrl(m.img, m.u) : '';
          const vInfo = indexData.voiceTaxonomy?.[m.vc] || {
            short: m.vc,
            color: '#334155',
            bg: '#f1f5f9',
            icon: 'fa-layer-group',
          };
          const ksTag = String(m.ks || 'KS3').toUpperCase();
          return `
            <button
              type="button"
              class="hh-xarch-match-card ${isSelected ? 'is-selected' : ''}"
              data-xarch-select-match="${escHtml(m.uid)}"
              aria-pressed="${isSelected ? 'true' : 'false'}"
            >
              ${
                mImgUrl
                  ? `<img src="${escHtml(mImgUrl)}" alt="" class="hh-xarch-match-thumb" loading="lazy" />`
                  : ''
              }
              <div class="hh-xarch-match-body">
                <div class="hh-xarch-match-top">
                  <span class="hh-xarch-score-pill">${Math.round(score * 100)}% Match</span>
                  ${m.yd ? `<span class="hh-xarch-match-date-pill">${escHtml(m.yd)}</span>` : ''}
                  <span class="hh-xarch-ks-pill ${ksTag === 'GCSE' ? 'is-gcse' : ksTag === 'KS2' ? 'is-ks2' : 'is-ks3'}">${escHtml(ksTag)}</span>
                  <span class="hh-xarch-voice-pill" style="background:${escHtml(vInfo.bg)};color:${escHtml(vInfo.color)};">
                    <i class="fa-solid ${escHtml(vInfo.icon)}" aria-hidden="true"></i>
                    ${escHtml(vInfo.short || vInfo.label)}
                  </span>
                </div>
                <p class="hh-xarch-match-title">${escHtml(cleanSourceTitle(m.t) || m.t)}</p>
                <p class="hh-xarch-match-unit">${escHtml(m.ut)} · Lesson ${Number(m.li) + 1} · Source ${escHtml(m.ltr)}</p>
                <p class="hh-xarch-match-snippet">${escHtml(m.sn || '')}</p>
              </div>
            </button>
          `;
        })
        .join('')
    : `<div class="hh-xarch-empty-matches">No ${state.mode === 'over_time' ? 'same-unit change-over-time' : 'cross-era'} matches are available under your current course settings.</div>`;

  dlg.innerHTML = `
    <header class="hh-xarch-header">
      <div class="hh-xarch-header-main">
        <div class="hh-xarch-kicker-row">
          <span class="hh-xarch-badge">
            <i class="fa-solid fa-compass" aria-hidden="true"></i>
            Research Lab · Cross-Archive Explorer
          </span>
          <span class="hh-xarch-meta-pill">${escHtml(anchor.ut)}</span>
          <span class="hh-xarch-meta-pill">Lesson ${Number(anchor.li) + 1} · Source ${escHtml(anchor.ltr)}</span>
        </div>
        <h1 id="hh-xarch-modal-title" class="hh-xarch-title">${escHtml(anchorTitleClean)}</h1>
      </div>
      <div class="hh-xarch-header-actions">
        ${
          state.historyStack.length > 0
            ? `<button type="button" class="hh-xarch-header-btn" data-xarch-back title="Return to previous anchor source">
                 <i class="fa-solid fa-rotate-left" aria-hidden="true"></i>
                 <span>Previous Source</span>
               </button>`
            : ''
        }
        <button type="button" class="hh-xarch-header-btn" data-xarch-random title="Jump to a random cross-era source">
          <i class="fa-solid fa-shuffle" aria-hidden="true"></i>
          <span>Random Pair</span>
        </button>
        <button type="button" class="hh-xarch-header-btn" data-xarch-share title="Copy direct link to this Cross-Archive comparison" aria-label="Share direct link to this Cross-Archive comparison">
          <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
          <span>Share</span>
        </button>
        <button type="button" class="hh-xarch-close-btn" data-xarch-close aria-label="Close Cross-Archive Explorer">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
    </header>

    <div class="hh-xarch-toolbar">
      <div class="hh-xarch-mode-group" role="tablist" aria-label="Cross-Archive exploration mode">
        <button type="button" role="tab" class="hh-xarch-mode-btn ${state.mode === 'across' ? 'is-active' : ''}" aria-selected="${state.mode === 'across'}" data-xarch-mode="across">
          <i class="fa-solid fa-compass" aria-hidden="true"></i>
          Across History
          <span class="hh-xarch-mode-count">${crossMatches.length}</span>
        </button>
        <button type="button" role="tab" class="hh-xarch-mode-btn ${state.mode === 'over_time' ? 'is-active' : ''}" aria-selected="${state.mode === 'over_time'}" data-xarch-mode="over_time">
          <i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i>
          ${escHtml(tab2Label)}
          <span class="hh-xarch-mode-count">${sameUnitMatches.length}</span>
        </button>
        <button type="button" role="tab" class="hh-xarch-mode-btn ${state.mode === 'voices' ? 'is-active' : ''}" aria-selected="${state.mode === 'voices'}" data-xarch-mode="voices">
          <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>
          Missing Voices
        </button>
      </div>

      <div class="hh-xarch-toolbar-right">
        <button
          type="button"
          class="hh-xarch-iwb-toggle ${state.iwbHold ? 'is-active' : ''}"
          data-xarch-iwb-toggle
          aria-pressed="${state.iwbHold ? 'true' : 'false'}"
          title="Whiteboard Hold Verdict: hold the automated check until pupils argue aloud"
        >
          <i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>
          <span>IWB Hold Verdict: ${state.iwbHold ? 'ON' : 'OFF'}</span>
        </button>
        <span class="hh-xarch-progress-pill" title="Pairs compared in this browser">
          <i class="fa-solid fa-award" aria-hidden="true"></i>
          ${exploredTotal} Pair${exploredTotal === 1 ? '' : 's'} Explored
        </span>
        <button type="button" class="hh-xarch-btn hh-xarch-btn-ghost" data-xarch-open-lesson="${escHtml(anchor.u)}" data-xarch-lesson-index="${Number(anchor.li)}">
          <i class="fa-solid fa-book-open" aria-hidden="true"></i>
          Open Anchor Lesson
        </button>
      </div>
    </div>

    <div class="hh-xarch-mobile-tabs" role="tablist" aria-label="Explorer panels">
      <button type="button" role="tab" class="hh-xarch-mobile-tab ${state.mobilePane === 'compare' ? 'active' : ''}" aria-selected="${state.mobilePane === 'compare'}" data-xarch-mobile-tab="compare">
        1. ${state.mode === 'voices' ? 'Voice Balance' : 'Side-by-Side Compare'}
      </button>
      <button type="button" role="tab" class="hh-xarch-mobile-tab ${state.mobilePane === 'matches' ? 'active' : ''}" aria-selected="${state.mobilePane === 'matches'}" data-xarch-mobile-tab="matches">
        2. Matches (${activeMatches.length})
      </button>
    </div>

    <div class="hh-xarch-workspace" data-mobile-pane="${escHtml(state.mobilePane)}">
      <section class="hh-xarch-pane hh-xarch-left-pane" aria-label="Side-by-Side Source Comparison">
        ${compareLeftHtml}
        ${xarchFeedbackHtml}
      </section>

      <aside class="hh-xarch-pane hh-xarch-matches-pane" aria-label="Matched Historical Sources">
        <div class="hh-xarch-pane-head">
          <h2 class="hh-xarch-pane-title">
            <i class="fa-solid fa-layer-group" aria-hidden="true"></i>
            ${state.mode === 'over_time' ? `${escHtml(tab2Label)} (Era Archive)` : 'Similar Across History'}
          </h2>
          <span class="hh-xarch-pane-sub">${activeMatches.length} ranked matches</span>
        </div>
        <div class="hh-xarch-match-list">
          ${matchesListHtml}
        </div>
      </aside>
    </div>
  `;

  bindLabFeedbackContainer(dlg);
  dlg.onclick = (e) => {
    if (e.target.closest('[data-xarch-close]')) {
      dlg.close();
      return;
    }

    const shareBtn = e.target.closest('[data-xarch-share]');
    if (shareBtn) {
      shareResearchLabCase({
        lab: 'cross-archive',
        caseId: anchor.uid,
        title: anchorTitleClean,
        btnEl: shareBtn,
      });
      return;
    }

    const modeBtn = e.target.closest('[data-xarch-mode]');
    if (modeBtn) {
      const nextMode = modeBtn.dataset.xarchMode || 'across';
      if (nextMode !== state.mode) {
        state.mode = nextMode;
        state.selectedLens = '';
        state.verdictRevealed = false;
        state.heldGround = false;
        state.selectedCatch = '';
        if (nextMode === 'voices') state.mobilePane = 'compare';
        renderModal({ indexData, state, hydratedMap });
        hydrateVisiblePair({ state, hydratedMap, indexData });
      }
      return;
    }

    if (e.target.closest('[data-xarch-iwb-toggle]')) {
      state.iwbHold = !state.iwbHold;
      persistIwbHold(state.iwbHold);
      if (!state.iwbHold && state.selectedLens) {
        state.verdictRevealed = true;
      }
      renderModal({ indexData, state, hydratedMap });
      return;
    }

    const mobileTab = e.target.closest('[data-xarch-mobile-tab]');
    if (mobileTab) {
      state.mobilePane = mobileTab.dataset.xarchMobileTab || 'compare';
      renderModal({ indexData, state, hydratedMap });
      const activePane = dlg.querySelector(
        state.mobilePane === 'matches' ? '.hh-xarch-matches-pane' : '.hh-xarch-left-pane',
      );
      if (activePane) activePane.scrollTop = 0;
      return;
    }

    const matchBtn = e.target.closest('[data-xarch-select-match]');
    if (matchBtn) {
      const nextUid = matchBtn.dataset.xarchSelectMatch;
      const picked = activeMatches.find((m) => m.source.uid === nextUid);
      if (picked) {
        state.selectedEcho = picked.source;
        state.selectedScore = picked.score;
        state.selectedLens = '';
        state.verdictRevealed = false;
        state.heldGround = false;
        state.selectedCatch = '';
        state.mobilePane = 'compare';
        if (state.mode === 'voices') state.mode = 'across';
        renderModal({ indexData, state, hydratedMap });
        hydrateVisiblePair({ state, hydratedMap, indexData });
      }
      return;
    }

    const lensBtn = e.target.closest('[data-xarch-lens]');
    if (lensBtn && echo) {
      const key = lensBtn.dataset.xarchLens;
      state.selectedLens = key;
      state.verdictRevealed = !state.iwbHold;
      state.heldGround = false;
      state.selectedCatch = '';
      renderModal({ indexData, state, hydratedMap });
      const targetEl = dlg.querySelector('.hh-xarch-tap2-drawer') || dlg.querySelector('.hh-xarch-feedback-box') || dlg.querySelector('.hh-xarch-iwb-hold-card');
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    if (e.target.closest('[data-xarch-reveal-verdict]')) {
      state.verdictRevealed = true;
      renderModal({ indexData, state, hydratedMap });
      const targetEl = dlg.querySelector('.hh-xarch-feedback-box');
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    if (e.target.closest('[data-xarch-reset-claim]')) {
      state.selectedLens = '';
      state.verdictRevealed = false;
      state.heldGround = false;
      state.selectedCatch = '';
      renderModal({ indexData, state, hydratedMap });
      const lab = dlg.querySelector('.hh-xarch-lab-card');
      if (lab) lab.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    if (e.target.closest('[data-xarch-hold-ground]')) {
      state.heldGround = true;
      renderModal({ indexData, state, hydratedMap });
      const tap2 = dlg.querySelector('.hh-xarch-tap2-drawer');
      if (tap2) tap2.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    const catchBtn = e.target.closest('[data-xarch-catch]');
    if (catchBtn && echo) {
      state.selectedCatch = catchBtn.dataset.xarchCatch || '';
      recordExploredPair(anchor.uid, echo.uid, state.selectedLens);
      renderModal({ indexData, state, hydratedMap });
      const resBox = dlg.querySelector('.hh-xarch-tap2-result');
      if (resBox) resBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    const pivotBtn = e.target.closest('[data-xarch-pivot]');
    if (pivotBtn) {
      const targetUid = pivotBtn.dataset.xarchPivot;
      const nextAnchor = indexData.byUid.get(targetUid);
      if (nextAnchor) {
        state.historyStack.push(anchor.uid);
        state.anchor = nextAnchor;
        state.selectedEcho = null;
        state.selectedScore = 0;
        state.selectedLens = '';
        state.verdictRevealed = false;
        state.heldGround = false;
        state.selectedCatch = '';
        state.mode = 'across';
        state.mobilePane = 'compare';
        syncModalUrlAndTitle(nextAnchor, state.fromLesson, true);
        renderModal({ indexData, state, hydratedMap });
        hydrateVisiblePair({ state, hydratedMap, indexData });
      }
      return;
    }

    if (e.target.closest('[data-xarch-back]') && state.historyStack.length > 0) {
      const prevUid = state.historyStack.pop();
      const prevAnchor = indexData.byUid.get(prevUid);
      if (prevAnchor) {
        state.anchor = prevAnchor;
        state.selectedEcho = null;
        state.selectedScore = 0;
        state.selectedLens = '';
        state.verdictRevealed = false;
        state.heldGround = false;
        state.selectedCatch = '';
        state.mobilePane = 'compare';
        syncModalUrlAndTitle(prevAnchor, state.fromLesson, true);
        renderModal({ indexData, state, hydratedMap });
        hydrateVisiblePair({ state, hydratedMap, indexData });
      }
      return;
    }

    if (e.target.closest('[data-xarch-random]')) {
      const sourcePool = state.ks2Mode ? (indexData.ks2Sources || []) : indexData.sources;
      const pool = sourcePool.filter((s) => s.uid !== anchor.uid && Array.isArray(s.xm) && s.xm.length > 0);
      if (pool.length > 0) {
        const picked = pool[Math.floor(Math.random() * pool.length)];
        state.historyStack.push(anchor.uid);
        state.anchor = picked;
        state.selectedEcho = null;
        state.selectedScore = 0;
        state.selectedLens = '';
        state.verdictRevealed = false;
        state.heldGround = false;
        state.selectedCatch = '';
        state.mode = 'across';
        state.mobilePane = 'compare';
        syncModalUrlAndTitle(picked, state.fromLesson, true);
        renderModal({ indexData, state, hydratedMap });
        hydrateVisiblePair({ state, hydratedMap, indexData });
      }
      return;
    }

    const lessonBtn = e.target.closest('[data-xarch-open-lesson]');
    if (lessonBtn) {
      const targetUnit = lessonBtn.dataset.xarchOpenLesson;
      const targetLi = Number(lessonBtn.dataset.xarchLessonIndex || 0);
      if (targetUnit && typeof window.switchView === 'function') {
        closeCrossArchiveModal({ skipHistoryRestore: true });
        window.switchView('lessons', targetUnit, false, { lessonIndex: targetLi });
      }
      return;
    }

    const toggleTextBtn = e.target.closest('[data-xarch-toggle-text]');
    if (toggleTextBtn) {
      const uid = toggleTextBtn.dataset.xarchToggleText;
      if (uid) {
        if (!state.expandedTexts) state.expandedTexts = new Set();
        if (state.expandedTexts.has(uid)) {
          state.expandedTexts.delete(uid);
        } else {
          state.expandedTexts.add(uid);
        }
        const grid = dlg.querySelector('.hh-xarch-compare-grid');
        if (grid) {
          grid.innerHTML = buildCompareGridHtml({
            anchor: state.anchor,
            echo: state.selectedEcho,
            state,
            hydratedMap,
            indexData,
          });
          const nextBtn = grid.querySelector(`[data-xarch-toggle-text="${CSS.escape(uid)}"]`);
          if (nextBtn) nextBtn.focus({ preventScroll: true });
        }
      }
      return;
    }

    const zoomImg = e.target.closest('[data-xarch-zoom-src]');
    if (zoomImg) {
      openNestedImageZoom(
        zoomImg.dataset.xarchZoomSrc,
        zoomImg.dataset.xarchZoomCaption || '',
      );
    }
  };

  const nextLeft = dlg.querySelector('.hh-xarch-left-pane');
  if (nextLeft && prevLeftScroll > 0) nextLeft.scrollTop = prevLeftScroll;
  const nextMatches = dlg.querySelector('.hh-xarch-matches-pane');
  if (nextMatches && prevMatchesScroll > 0) nextMatches.scrollTop = prevMatchesScroll;
}

function syncModalUrlAndTitle(anchor, fromLesson, replaceOnly = false) {
  if (!anchor) return;
  const titleClean = cleanSourceTitle(anchor.t) || anchor.t;
  if (typeof document !== 'undefined') {
    document.title = `${titleClean} — Cross-Archive Explorer | HistoryStep`;
  }
  if (fromLesson || typeof window === 'undefined' || !window.history) return;
  try {
    const nextUrl = new URL('/', window.location.origin);
    nextUrl.searchParams.set('view', 'research-labs');
    nextUrl.searchParams.set('lab', 'cross-archive');
    nextUrl.searchParams.set('case', anchor.uid);
    const currentUrl = new URL(window.location.href);
    const alreadySame =
      currentUrl.searchParams.get('view') === 'research-labs' &&
      currentUrl.searchParams.get('case') === anchor.uid;
    const historyState = {
      ...(window.history.state || {}),
      hhNav: true,
      hhModal: true,
      view: 'research-labs',
      opts: { lab: 'cross-archive', caseId: anchor.uid },
    };
    const nextHref = nextUrl.pathname + nextUrl.search + nextUrl.hash;
    if (replaceOnly) {
      window.history.replaceState(historyState, '', nextHref);
    } else if (!alreadySame && typeof window.history.pushState === 'function') {
      window.history.pushState(historyState, '', nextHref);
      window.__hhResearchLabPushedHistory = true;
    }
  } catch (_) {}
}

async function hydrateSourceEntry(src, hydratedMap) {
  if (!src || hydratedMap.has(src.uid)) return false;
  const unitData = await loadUnitJson(src.u);
  const found = findSourceInUnitData(unitData, src.li, src.ltr);
  if (found) {
    hydratedMap.set(src.uid, found);
    return true;
  }
  hydratedMap.set(src.uid, { text: '', caption: src.sn || '', citation: '', image: src.img || '' });
  return false;
}

async function hydrateVisiblePair({ state, hydratedMap, indexData }) {
  const expectedAnchorUid = state.anchor?.uid;
  const expectedEchoUid = state.selectedEcho?.uid;
  const targets = [state.anchor, state.selectedEcho].filter(Boolean);
  const results = await Promise.all(targets.map((s) => hydrateSourceEntry(s, hydratedMap)));
  if (
    results.some(Boolean) &&
    dialogEl?.open &&
    state.mode !== 'voices' &&
    state.anchor?.uid === expectedAnchorUid &&
    state.selectedEcho?.uid === expectedEchoUid
  ) {
    const grid = dialogEl.querySelector('.hh-xarch-compare-grid');
    if (grid) {
      grid.innerHTML = buildCompareGridHtml({
        anchor: state.anchor,
        echo: state.selectedEcho,
        state,
        hydratedMap,
        indexData,
      });
    }
  }
}

export async function openCrossArchiveExplorer(
  sourceUid = '',
  { unitId = '', fromLesson = false, fromUrlBoot = false, replaceHistory = false } = {},
) {
  const resolvedUnitId = String(
    unitId || (sourceUid && String(sourceUid).includes('::') ? String(sourceUid).split('::')[0] : ''),
  )
    .trim()
    .toLowerCase();
  const isExplicitNonKs2Lesson = Boolean(
    fromLesson && resolvedUnitId && !resolvedUnitId.startsWith('ks2_') && resolvedUnitId !== 'ks2_ww2',
  );
  const isKs2Lesson = Boolean(resolvedUnitId.startsWith('ks2_'));
  let hasExplicitKs2UrlParam = false;
  try {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const stageParam = String(params.get('stage') || params.get('portal') || '').toLowerCase();
      hasExplicitKs2UrlParam = stageParam === 'ks2';
    }
  } catch (_) {}

  const ks2Mode = Boolean(
    isKs2Lesson ||
      (!isStaffModeActive() &&
        (hasExplicitKs2UrlParam ||
          (!isExplicitNonKs2Lesson && (isKs2PortalSession() || hasOnlyKs2PinnedUnits())))),
  );

  // If a KS2 portal user tries to deep-link a non-KS2 unit (with Staff Mode OFF), block it safely.
  if (
    !isStaffModeActive() &&
    !isKs2Lesson &&
    !isExplicitNonKs2Lesson &&
    (hasExplicitKs2UrlParam || isKs2PortalSession() || hasOnlyKs2PinnedUnits()) &&
    resolvedUnitId
  ) {
    return;
  }

  const dlg = getOrCreateDialog();
  if (!activeRestoreContext) {
    activeRestoreContext = {
      prevTitle: typeof document !== 'undefined' ? document.title : '',
      fromPopstate: false,
      skipHistoryRestore: false,
      fromLesson: Boolean(fromLesson),
    };
  }

  dlg.classList.remove('is-solemn');
  dlg.innerHTML = `
    <div class="hh-xarch-loading">
      <i class="fa-solid fa-spinner fa-spin" style="font-size:1.5rem;margin-bottom:10px;display:block;color:#0369a1;"></i>
      Loading Cross-Archive Explorer…
    </div>
  `;
  if (!dlg.open) {
    dlg.showModal();
  }

  try {
    const [indexData, enrichmentMap] = await Promise.all([
      fetchCrossArchiveIndex(),
      fetchSemanticEnrichment(),
    ]);
    const pool = ks2Mode ? (indexData.ks2Sources || []) : indexData.sources;
    const requested = String(sourceUid || '').trim();
    const reqCand = requested ? indexData.byUid.get(requested) : null;
    const anchor =
      (reqCand && isAllowedCrossArchiveSource(reqCand, { ks2Mode }) ? reqCand : null) ||
      (unitId && pool.find((s) => s.u === unitId)) ||
      pool[0];

    if (!anchor) {
      dlg.innerHTML = `
        <div class="hh-xarch-error">
          <p><strong>No Cross-Archive sources are available for your current course configuration.</strong></p>
          <button type="button" class="hh-xarch-btn hh-xarch-btn-primary" data-xarch-close>Close</button>
        </div>
      `;
      const btn = dlg.querySelector('[data-xarch-close]');
      if (btn) btn.onclick = () => dlg.close();
      return;
    }

    syncModalUrlAndTitle(anchor, fromLesson, fromUrlBoot || replaceHistory);

    const hydratedMap = new Map();
    const state = {
      anchor,
      ks2Mode,
      enrichmentMap,
      selectedEcho: null,
      selectedScore: 0,
      selectedLens: '',
      verdictRevealed: false,
      heldGround: false,
      selectedCatch: '',
      iwbHold: readInitialIwbHold(),
      mode: 'across',
      mobilePane: 'compare',
      historyStack: [],
      expandedTexts: new Set(),
      fromLesson: Boolean(fromLesson),
    };

    renderModal({ indexData, state, hydratedMap });
    hydrateVisiblePair({ state, hydratedMap, indexData });

    const closeBtn = dlg.querySelector('[data-xarch-close]');
    if (closeBtn) closeBtn.focus();
  } catch (err) {
    console.error('[CrossArchive] Failed to open explorer:', err);
    dlg.innerHTML = `
      <div class="hh-xarch-error">
        <p><strong>Unable to load Cross-Archive Explorer.</strong> Please try again.</p>
        <button type="button" class="hh-xarch-btn hh-xarch-btn-primary" onclick="this.closest('dialog').close()">Close</button>
      </div>
    `;
  }
}
