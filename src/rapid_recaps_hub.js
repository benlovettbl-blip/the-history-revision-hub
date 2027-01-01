/**
 * HistoryStep — Dedicated 1-Min Hide & Blurt Recaps Hub (/recaps/)
 * Surfaces all 43 GCSE & IGCSE audio recall decks + 2 AQA 2027 Historic Environment sites
 * with exam-board filter pills, live search, unified `My Teaching Units` quick launch,
 * shareable ?unit= links, and strict KS1/KS2 safeguarding + Staff-Passkey PDF gating.
 */

import './rapid_recaps_hub.css';
import { SEO_UNIT_ROUTES } from './data/seo_routes.js';
import {
  RAPID_MAP_UNITS,
  RAPID_MAP_COUNTS,
  RAPID_REVISION_PACK_PDFS,
  RAPID_REVISION_CARDS_PDFS,
} from './rapid_map_player.js';
import { canAccessUnitPdfs, isStaffModeActive } from './data/unit_resources_catalog.js';
import { isVerifiedPdf } from './verified_pdf_manifest.js';
import { resolvePdfUrl } from './engine/assets.js';
import { getUnifiedTeacherClasses } from './engine/teacher_roster_sync.js';
import { isKs1PortalSession, hasOnlyKs1PinnedUnits } from './utils/ks1_mode.js';
import { isKs2PortalSession, hasOnlyKs2PinnedUnits } from './utils/ks2_mode.js';
import { renderTeacherHubSubnav } from './ks3_pathway_planner.js';

const AQA_HE_EXTRA_DECKS = [
  {
    unitId: 'aqa_he_elizabeth_2027_spanish_armada',
    parentUnitId: 'aqa_elizabethan_england',
    boardKey: 'aqa',
    boardLabel: 'AQA 8145 · 2027 HE',
    title: 'Spanish Armada (2027 Historic Environment)',
    desc: 'Seven focused 60-second audio recall cards for the AQA 2027 Elizabethan England Historic Environment site study.',
    courseHref: '/aqa-gcse-elizabethan-england-c1568-1603/',
    isHeExtra: true,
  },
  {
    unitId: 'aqa_he_norman_2027_battle_of_hastings',
    parentUnitId: 'aqa_norman_england',
    boardKey: 'aqa',
    boardLabel: 'AQA 8145 · 2027 HE',
    title: 'Battle of Hastings (2027 Historic Environment)',
    desc: 'Seven focused 60-second audio recall cards for the AQA 2027 Norman England Historic Environment site study.',
    courseHref: '/aqa-gcse-norman-england-c1066-c1100/',
    isHeExtra: true,
  },
];

const BOARD_FILTERS = [
  { id: 'all', label: 'All Boards' },
  { id: 'edexcel', label: 'Edexcel 1HI0' },
  { id: 'aqa', label: 'AQA 8145' },
  { id: 'ocr', label: 'OCR J198' },
  { id: 'cie', label: 'Cambridge 0470' },
  { id: 'igcse_edexcel', label: 'Edexcel 4HI1' },
];

function esc(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function classifyBoard(route) {
  const uid = String(route.unitId || '');
  const board = String(route.examBoard || '');
  if (uid.startsWith('cie_')) return { key: 'cie', label: 'Cambridge 0470' };
  if (uid.startsWith('igcse_edexcel_')) return { key: 'igcse_edexcel', label: 'Edexcel 4HI1' };
  if (uid.startsWith('aqa_') || board.includes('AQA')) return { key: 'aqa', label: 'AQA 8145' };
  if (uid.startsWith('ocr_') || board.includes('OCR')) return { key: 'ocr', label: 'OCR J198' };
  return { key: 'edexcel', label: 'Edexcel 1HI0' };
}

function buildDecksCatalog() {
  const core = SEO_UNIT_ROUTES.filter((r) => RAPID_MAP_UNITS.has(r.unitId)).map((r) => {
    const b = classifyBoard(r);
    return {
      unitId: r.unitId,
      parentUnitId: r.unitId,
      boardKey: b.key,
      boardLabel: b.label,
      title: r.heading,
      desc: r.metaDescription || `60-second British studio audio recall deck covering ${r.heading}.`,
      courseHref: `/${r.slug}/`,
      cardCount: RAPID_MAP_COUNTS[r.unitId] || 12,
      isHeExtra: false,
    };
  });
  const extras = AQA_HE_EXTRA_DECKS.filter((x) => RAPID_MAP_UNITS.has(x.unitId)).map((x) => ({
    ...x,
    cardCount: RAPID_MAP_COUNTS[x.unitId] || 7,
  }));
  return [...core, ...extras];
}

function getShareUrl(unitId) {
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const isLocal = !host || host === 'localhost' || host === '127.0.0.1';
  const origin = isLocal ? window.location.origin : 'https://historystep.co.uk';
  return `${origin}/recaps/?unit=${encodeURIComponent(unitId)}`;
}

async function copyShareText(text, btnEl) {
  let ok = false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      ok = true;
    }
  } catch {
    ok = false;
  }
  if (!ok) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch {
      ok = false;
    }
  }
  if (btnEl) {
    const labelSpan = btnEl.querySelector('span');
    const orig = btnEl.dataset.origLabel || labelSpan?.textContent || 'Copy Link';
    btnEl.dataset.origLabel = orig;
    btnEl.classList.toggle('is-copied', ok);
    if (labelSpan) labelSpan.textContent = ok ? 'Copied!' : 'Copy Failed';
    clearTimeout(btnEl._t);
    btnEl._t = setTimeout(() => {
      btnEl.classList.remove('is-copied');
      if (labelSpan) labelSpan.textContent = orig;
    }, 2200);
  }
}

export function renderRapidRecapsHub(options = {}) {
  const container =
    typeof document !== 'undefined' ? document.getElementById('main-content') : null;
  if (!container) return;

  // Hard KS1 / KS2 Safeguarding Fence (public pupil portals never see GCSE recall decks)
  if (!isStaffModeActive()) {
    const isKs1 = isKs1PortalSession() || hasOnlyKs1PinnedUnits();
    const isKs2 = !isKs1 && (isKs2PortalSession() || hasOnlyKs2PinnedUnits());
    if (isKs1 || isKs2) {
      container.innerHTML = `
        <div style="max-width:560px;margin:48px auto;padding:28px 24px;background:#ffffff;border:1.5px solid #fcd34d;border-radius:16px;text-align:center;box-shadow:0 10px 28px rgba(15,23,42,0.06);">
          <div style="width:52px;height:52px;border-radius:14px;background:#fffbeb;color:#b45309;display:inline-flex;align-items:center;justify-content:center;font-size:1.35rem;margin-bottom:12px;">
            <i class="fa-solid fa-shield-heart" aria-hidden="true"></i>
          </div>
          <h1 style="margin:0 0 8px;font-family:var(--font-display,'Outfit','Inter',sans-serif);font-size:1.35rem;color:#0f172a;">GCSE 1-Min Recaps Are for Older Years</h1>
          <p style="margin:0 0 18px;font-size:0.9rem;color:#475569;line-height:1.55;">
            Head back to your ${isKs1 ? 'Key Stage 1 stories and picture quizzes' : 'Key Stage 2 topics and Reading Room'}.
          </p>
          <a href="/" style="display:inline-flex;align-items:center;gap:7px;padding:10px 18px;border-radius:9px;background:#0f172a;color:#ffffff;font-weight:700;text-decoration:none;">
            <i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Back to My Topics
          </a>
        </div>
      `;
      return;
    }
  }

  const decks = buildDecksCatalog();
  const deckById = new Map(decks.map((d) => [d.unitId, d]));
  const totalCoreCards = decks.filter((d) => !d.isHeExtra).reduce((a, d) => a + d.cardCount, 0);
  const totalCoreUnits = decks.filter((d) => !d.isHeExtra).length;
  const totalHeExtras = decks.filter((d) => d.isHeExtra).length;

  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : new URLSearchParams();
  const rawBoard = String(options.board || urlParams.get('board') || 'all').trim().toLowerCase();
  const highlightedUnit = String(options.unit || urlParams.get('unit') || '').trim();
  const autoPlay = urlParams.get('play') === '1' || options.play === true;

  let activeBoard = BOARD_FILTERS.some((f) => f.id === rawBoard) ? rawBoard : 'all';
  let searchQuery = '';

  // Build My Teaching Units strip from unified roster
  const groupedMy = new Map();
  for (const cls of getUnifiedTeacherClasses()) {
    if (!cls.unitId || !deckById.has(cls.unitId)) continue;
    if (!groupedMy.has(cls.unitId)) {
      groupedMy.set(cls.unitId, { deck: deckById.get(cls.unitId), codes: [] });
    }
    const g = groupedMy.get(cls.unitId);
    if (cls.classCode && !g.codes.includes(cls.classCode)) g.codes.push(cls.classCode);
  }
  const myDecks = Array.from(groupedMy.values());

  const myStripHtml = myDecks.length
    ? `
      <section class="recaps-my-units" aria-label="Your teaching units quick launch">
        <div class="recaps-my-units-head">
          <span class="recaps-my-units-title">
            <i class="fa-solid fa-star" aria-hidden="true"></i>
            <span>Your Teaching Units &mdash; 1-Click Hide &amp; Blurt</span>
          </span>
          <span class="recaps-my-units-note">Pulled locally from your pinned classes &amp; roster.</span>
        </div>
        <div class="recaps-my-units-list">
          ${myDecks
            .map(({ deck, codes }) => {
              const allowPdf = canAccessUnitPdfs(deck.parentUnitId);
              const packUrl = RAPID_REVISION_PACK_PDFS[deck.unitId];
              const packLink =
                allowPdf && packUrl && isVerifiedPdf(packUrl)
                  ? `<a class="recaps-btn recaps-btn-xs" href="${esc(resolvePdfUrl(packUrl))}" target="_blank" rel="noopener">Pack PDF</a>`
                  : '';
              return `
                <div class="recaps-my-chip">
                  ${codes.length ? `<span class="recaps-my-codes">${esc(codes.slice(0, 3).join(', '))}</span>` : ''}
                  <span class="recaps-my-name">${esc(deck.title.replace(/\s*\([^)]*\)\s*/g, ' ').trim())}</span>
                  <button type="button" class="recaps-btn recaps-btn-xs recaps-btn-primary" data-recap-launch="${esc(deck.unitId)}">
                    <i class="fa-solid fa-play" aria-hidden="true"></i> Start (${deck.cardCount})
                  </button>
                  ${packLink}
                </div>`;
            })
            .join('')}
        </div>
      </section>`
    : '';

  const boardPillsHtml = BOARD_FILTERS.map((f) => {
    const count =
      f.id === 'all' ? decks.length : decks.filter((d) => d.boardKey === f.id).length;
    return `
      <button type="button" class="recaps-pill" data-recaps-board="${esc(f.id)}" aria-pressed="${activeBoard === f.id ? 'true' : 'false'}">
        <span>${esc(f.label)}</span>
        <span class="recaps-pill-count">${count}</span>
      </button>`;
  }).join('');

  container.innerHTML = `
    <article class="recaps-hub-wrap" aria-labelledby="recaps-hub-heading">
      ${renderTeacherHubSubnav('recaps')}

      <header class="recaps-hero">
        <div class="recaps-eyebrow">
          <i class="fa-solid fa-headphones" aria-hidden="true"></i>
          <span>Free GCSE &amp; IGCSE Audio Active Recall &bull; Zero Student Logins</span>
        </div>
        <h1 id="recaps-hub-heading" class="recaps-title">1-Min Hide &amp; Blurt Recaps Hub</h1>
        <p class="recaps-lead">
          <strong>${totalCoreCards.toLocaleString()} sixty-second British studio audio recall cards</strong> across
          <strong>${totalCoreUnits} GCSE &amp; IGCSE courses</strong>${totalHeExtras ? ` plus <strong>${totalHeExtras} AQA 2027 Historic Environment</strong> decks` : ''}.
          Pick any exam board or unit below to launch full-screen Hide &amp; Blurt straight away — or share a direct link to any topic.
        </p>
      </header>

      ${myStripHtml}

      <section class="recaps-filter-card" aria-label="Filter 1-minute recap decks">
        <search>
          <div class="recaps-filter-row">
            <div class="recaps-pills" role="group" aria-label="Filter by exam board">
              ${boardPillsHtml}
            </div>
            <div class="recaps-search-field">
              <label for="recaps-search-input">Search unit or topic</label>
              <input
                type="search"
                id="recaps-search-input"
                name="recaps_search"
                placeholder="e.g. Weimar, Armada"
                autocorrect="off"
                autocapitalize="none"
                spellcheck="false"
              />
            </div>
          </div>
        </search>
        <div id="recaps-results-count" class="recaps-count-line"></div>
      </section>

      <section id="recaps-grid" class="recaps-grid" aria-label="Available 1-Min Hide and Blurt decks"></section>
    </article>
  `;

  const gridEl = container.querySelector('#recaps-grid');
  const countEl = container.querySelector('#recaps-results-count');
  const searchEl = container.querySelector('#recaps-search-input');

  const renderCards = () => {
    const q = searchQuery.trim().toLowerCase();
    const matches = decks.filter((d) => {
      if (activeBoard !== 'all' && d.boardKey !== activeBoard) return false;
      if (!q) return true;
      const hay = `${d.title} ${d.unitId} ${d.boardLabel} ${d.desc}`.toLowerCase();
      return q
        .split(/\s+/)
        .filter(Boolean)
        .every((tok) => hay.includes(tok));
    });

    if (countEl) {
      const cardSum = matches.reduce((a, d) => a + d.cardCount, 0);
      countEl.textContent =
        matches.length === decks.length
          ? `Showing all ${matches.length} decks (${cardSum.toLocaleString()} sixty-second recall cards)`
          : `Showing ${matches.length} of ${decks.length} decks (${cardSum.toLocaleString()} cards)`;
    }

    if (!gridEl) return;
    if (!matches.length) {
      gridEl.innerHTML = `<div class="recaps-empty">No decks match “${esc(searchQuery)}”. Try “Germany”, “Cold War”, “Medicine”, or reset to All Boards.</div>`;
      return;
    }

    gridEl.innerHTML = matches
      .map((d) => {
        const isHi = Boolean(highlightedUnit && d.unitId === highlightedUnit);
        const allowPdf = canAccessUnitPdfs(d.parentUnitId);
        const packPdf = RAPID_REVISION_PACK_PDFS[d.unitId];
        const cardsPdf = RAPID_REVISION_CARDS_PDFS[d.unitId];
        const pdfPills = [];
        if (allowPdf && packPdf && isVerifiedPdf(packPdf)) {
          pdfPills.push(
            `<a class="recaps-btn recaps-btn-xs" href="${esc(resolvePdfUrl(packPdf))}" target="_blank" rel="noopener">Pack PDF</a>`,
          );
        }
        if (allowPdf && cardsPdf && isVerifiedPdf(cardsPdf)) {
          pdfPills.push(
            `<a class="recaps-btn recaps-btn-xs" href="${esc(resolvePdfUrl(cardsPdf))}" target="_blank" rel="noopener">A5 Cards</a>`,
          );
        }

        return `
          <article class="recaps-card${isHi ? ' is-highlighted' : ''}" data-recap-unit="${esc(d.unitId)}">
            <div class="recaps-card-head">
              <span class="recaps-board-badge">${esc(d.boardLabel)}</span>
              <span class="recaps-card-count">${d.cardCount} cards</span>
            </div>
            <h2 class="recaps-card-title">${esc(d.title)}</h2>
            <p class="recaps-card-desc">${esc(d.desc)}</p>
            <div class="recaps-card-actions">
              <button type="button" class="recaps-btn recaps-btn-primary" data-recap-launch="${esc(d.unitId)}">
                <i class="fa-solid fa-play" aria-hidden="true"></i> Start Hide &amp; Blurt
              </button>
              <a
                href="${esc(d.courseHref)}"
                class="recaps-btn"
                data-recap-open-unit="${esc(d.parentUnitId)}"
              >
                Course
              </a>
              <button type="button" class="recaps-btn" data-recap-copy="${esc(d.unitId)}" aria-label="Copy share link for ${esc(d.title)}">
                <i class="fa-solid fa-link" aria-hidden="true"></i> <span>Copy Link</span>
              </button>
              ${pdfPills.join('')}
            </div>
          </article>`;
      })
      .join('');
  };

  // Delegated click handler across My Units strip & Deck Grid
  container.addEventListener('click', (e) => {
    const launchBtn = e.target.closest('[data-recap-launch]');
    if (launchBtn) {
      const uid = launchBtn.getAttribute('data-recap-launch');
      if (uid && typeof window.openRapidMapModal === 'function') {
        window.openRapidMapModal(uid, null, { autoNext: true });
      }
      return;
    }
    const copyBtn = e.target.closest('[data-recap-copy]');
    if (copyBtn) {
      const uid = copyBtn.getAttribute('data-recap-copy');
      if (uid) copyShareText(getShareUrl(uid), copyBtn);
      return;
    }
    const openLink = e.target.closest('[data-recap-open-unit]');
    if (openLink && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      const uid = openLink.getAttribute('data-recap-open-unit');
      if (uid && typeof window.switchView === 'function') {
        e.preventDefault();
        window.switchView('lessons', uid);
      }
    }
  });

  container.querySelectorAll('[data-recaps-board]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeBoard = btn.getAttribute('data-recaps-board') || 'all';
      container.querySelectorAll('[data-recaps-board]').forEach((b) => {
        b.setAttribute('aria-pressed', b.getAttribute('data-recaps-board') === activeBoard ? 'true' : 'false');
      });
      renderCards();
    });
  });

  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      renderCards();
    });
  }

  renderCards();

  if (highlightedUnit && deckById.has(highlightedUnit)) {
    const targetCard = gridEl?.querySelector(`[data-recap-unit="${CSS.escape(highlightedUnit)}"]`);
    if (targetCard) {
      setTimeout(() => targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    }
    if (autoPlay && typeof window.openRapidMapModal === 'function') {
      setTimeout(() => window.openRapidMapModal(highlightedUnit, null, { autoNext: true }), 140);
    }
  }
}
