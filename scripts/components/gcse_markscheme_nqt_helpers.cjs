/**
 * scripts/components/gcse_markscheme_nqt_helpers.cjs
 *
 * Shared NQT-friendly utilities for all 27 GCSE Teacher Copy / Workbook Mark Scheme generators:
 *  - Double-entity-safe HTML decoding/escaping (`cleanEsc`, `cleanStrip`)
 *  - 2-second scan-anchor bolding (`highlightScanAnchors`)
 *  - 5-Stage Verso Factual Crib rendering (`renderGcseStageCribTable`)
 *  - Page 1 Cover Prompt + At-a-Glance Anchor Map (`renderGcsePage1OverviewCard`)
 *  - Spaced paragraph WAGOLL cards (`formatSpacedModelHtml`)
 *  - Shared NQT print CSS + Page-1 auto-fit script (`buildGcseNqtPrintCss`, `GCSE_PAGE1_AUTOFIT_SCRIPT`)
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const _unitCache = new Map();
const _saCache = new Map();

function decodeHtmlEntities(s) {
  let out = String(s ?? '');
  if (!out) return '';
  for (let pass = 0; pass < 3; pass++) {
    const next = out
      .replace(/&nbsp;/gi, ' ')
      .replace(/&bull;/gi, '•')
      .replace(/&hellip;/gi, '…')
      .replace(/&times;/gi, '×')
      .replace(/&rsquo;/gi, '’')
      .replace(/&lsquo;/gi, '‘')
      .replace(/&rdquo;/gi, '”')
      .replace(/&ldquo;/gi, '“')
      .replace(/&ndash;/gi, '–')
      .replace(/&mdash;/gi, '—')
      .replace(/&larr;/gi, '←')
      .replace(/&rarr;/gi, '→')
      .replace(/&apos;|&#39;/gi, "'")
      .replace(/&quot;/gi, '"')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
      .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/&amp;/gi, '&');
    if (next === out) break;
    out = next;
  }
  return out;
}

function cleanEsc(s) {
  return decodeHtmlEntities(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanStrip(s) {
  return decodeHtmlEntities(String(s ?? '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function getUnitData(unitId) {
  if (_unitCache.has(unitId)) return _unitCache.get(unitId);
  const p = path.join(ROOT_DIR, 'data', `${unitId}.json`);
  const parsed = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : { lessons: [] };
  _unitCache.set(unitId, parsed);
  return parsed;
}

function getUnitStageAnswers(unitId) {
  if (_saCache.has(unitId)) return _saCache.get(unitId);
  const p = path.join(ROOT_DIR, 'public', 'data', 'stage_answers', `${unitId}.json`);
  const parsed = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : { lessons: {} };
  _saCache.set(unitId, parsed);
  return parsed;
}

function collectLessonTerms(lesson) {
  if (!lesson) return [];
  const raw = [
    ...((lesson.vocab || []).map((v) => (typeof v === 'string' ? v : v.term || v.word || ''))),
    ...((lesson.workbook_recto && lesson.workbook_recto.wordBank) || []),
    ...((lesson.tasks || []).flatMap((t) => t.key_terms || [])),
  ];
  return [...new Set(raw.map((t) => cleanStrip(t).replace(/\s*\([^)]*\)\s*/g, '').trim()))]
    .filter((t) => t.length >= 5)
    .sort((a, b) => b.length - a.length)
    .slice(0, 12);
}

function highlightScanAnchors(rawText, extraTerms = [], maxAnchors = 3) {
  const clean = cleanStrip(rawText);
  if (!clean) return '';

  const spans = [];
  const overlaps = (s, e) => spans.some((x) => s < x.e && e > x.s);
  const addMatches = (re) => {
    let m;
    while ((m = re.exec(clean)) !== null) {
      if (spans.length >= maxAnchors) break;
      const s = m.index;
      const e = s + m[0].length;
      if (!overlaps(s, e)) spans.push({ s, e });
    }
  };

  const dateRe = /\b(?:c\.\s*\d{3,4}(?:\s*(?:BC|AD|BCE|CE))?|\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}|\d{3,4}\s*[–-]\s*\d{2,4}|\b(?:AD|BC|BCE|CE)\s+\d{1,4}|\b\d{1,4}\s+(?:BC|AD|BCE|CE)\b|1[0-9]\d{2}|20\d{2})\b/gi;
  const qtyRe = /(?:£[\d,]+(?:\.\d+)?(?:\s*(?:million|billion|m|bn))?|\b\d{1,3}(?:,\d{3})+\b|\b\d+(?:\.\d+)?%|\b\d+\s+(?:million|thousand|warships|troops|soldiers|tanks|treaties|acts|laws|seats|cities|states|days|years|ships|casualties|victims)\b)/gi;
  addMatches(dateRe);
  if (spans.length < maxAnchors) addMatches(qtyRe);

  if (spans.length < maxAnchors && Array.isArray(extraTerms)) {
    let termHits = 0;
    for (const term of extraTerms) {
      if (spans.length >= maxAnchors || termHits >= 2) break;
      const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escapedTerm}\\b`, 'i');
      const m = re.exec(clean);
      if (m) {
        const s = m.index;
        const e = s + m[0].length;
        if (!overlaps(s, e)) {
          spans.push({ s, e });
          termHits++;
        }
      }
    }
  }

  if (!spans.length) return cleanEsc(clean);
  spans.sort((a, b) => a.s - b.s);

  let out = '';
  let cursor = 0;
  for (const { s, e } of spans) {
    if (s > cursor) out += cleanEsc(clean.slice(cursor, s));
    out += `<strong>${cleanEsc(clean.slice(s, e))}</strong>`;
    cursor = e;
  }
  if (cursor < clean.length) out += cleanEsc(clean.slice(cursor));
  return out;
}

function normTitle(s) {
  return cleanStrip(s)
    .toLowerCase()
    .replace(/^(?:kt\s*\d+(?:\.\d+)?|key\s*topic\s*\d+(?:\.\d+)?|part\s*\d+(?:\.\d+)?|enquiry\s*\d+|lesson\s*\d+)\s*[:.\-–—]?\s*/i, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveLessonRecord(unitId, hint) {
  const unitData = getUnitData(unitId);
  const saData = getUnitStageAnswers(unitId);
  const lessons = unitData.lessons || [];
  const saMap = saData.lessons || {};

  let lesson = null;
  if (typeof hint === 'string') {
    lesson = lessons.find((l) => l.id === hint || l.slug === hint);
    if (!lesson) {
      const targetNorm = normTitle(hint);
      lesson = lessons.find((l) => normTitle(l.title) === targetNorm);
    }
  } else if (hint && typeof hint === 'object') {
    const idCand = hint.id || hint.lessonId || hint.slug;
    if (idCand) {
      lesson = lessons.find((l) => l.id === idCand || l.slug === idCand);
    }
    if (!lesson && typeof hint.lessonIndex === 'number' && lessons[hint.lessonIndex]) {
      lesson = lessons[hint.lessonIndex];
    }
    if (!lesson && typeof hint.lIdx === 'number' && lessons[hint.lIdx]) {
      lesson = lessons[hint.lIdx];
    }
    if (!lesson && (hint.code || hint.prefix)) {
      const rawCode = cleanStrip(hint.code || hint.prefix);
      const m = rawCode.match(/(\d+)\.(\d+)/);
      if (m) {
        const kt = Number(m[1]);
        const sub = Number(m[2]);
        lesson = lessons.find((l) => {
          const lp = cleanStrip(`${l.prefix || ''} ${l.key_topic || ''} ${l.title || ''}`);
          const lm = lp.match(/(?:KT|Key\s*Topic|Part)?\s*(\d+)\.(\d+)/i);
          if (lm && Number(lm[1]) === kt && Number(lm[2]) === sub) return true;
          if (l.id === `lesson_${kt}_${sub}`) return true;
          return false;
        });
      }
    }
    if (!lesson) {
      const tCand = hint.subTitle || hint.cleanTitle || hint.title;
      if (tCand) {
        const nTarget = normTitle(tCand);
        lesson = lessons.find((l) => {
          const nl = normTitle(l.title);
          return nl === nTarget || (nTarget.length >= 12 && (nl.includes(nTarget) || nTarget.includes(nl)));
        });
        if (!lesson) {
          const words = new Set(nTarget.split(' ').filter((w) => w.length >= 4));
          let bestScore = 0;
          for (const l of lessons) {
            const lw = normTitle(l.title).split(' ').filter((w) => w.length >= 4);
            const hits = lw.filter((w) => words.has(w)).length;
            const score = hits / Math.max(1, Math.min(words.size, lw.length));
            if (score > bestScore && score >= 0.5) {
              bestScore = score;
              lesson = l;
            }
          }
        }
      }
    }
    if (!lesson && typeof hint.num === 'number' && lessons[hint.num - 1]) {
      lesson = lessons[hint.num - 1];
    }
  }

  const stageCribArr = (lesson && saMap[lesson.id]) || [];
  const extraTerms = collectLessonTerms(lesson);
  return { lesson, stageCribArr, extraTerms };
}

function renderGcseStageCribTable(unitId, hint, startPage, accentHex = '#0f172a') {
  const { lesson, stageCribArr, extraTerms } = resolveLessonRecord(unitId, hint);
  if (!lesson || !stageCribArr.length) return '';

  const wbStages = lesson.workbook_stages || [];
  const isThematic = lesson.spine_mode === 'thematic';
  const rowsCount = Math.max(wbStages.length, stageCribArr.length);
  const rows = [];

  for (let idx = 0; idx < rowsCount; idx++) {
    const st = wbStages[idx] || {};
    const cribObj = stageCribArr[idx] || {};
    const bullets = (cribObj.passage || [])
      .map((p) => `<li>${highlightScanAnchors(p.bullet, extraTerms, 3)}</li>`)
      .join('');
    const badge = isThematic
      ? st.theme || st.date || st.dates || ''
      : st.date || st.dates || st.theme || '';
    const qText = cleanStrip(st.questionHeading || st.question || st.focusClue || st.title || cribObj.question || '');
    if (!bullets && !qText) continue;
    rows.push(`
      <tr>
        <td style="width: 82px; font-weight: 800; white-space: nowrap;">Stage ${idx + 1}${badge ? `<div style="font-size: 0.72rem; color: #475569; font-weight: 600; white-space: normal;">${cleanEsc(cleanStrip(badge))}</div>` : ''}</td>
        <td style="width: 32%; font-weight: 700;">${cleanEsc(qText)}</td>
        <td><ul style="margin: 0; padding-left: 15px;">${bullets}</ul></td>
      </tr>`);
  }

  if (!rows.length) return '';

  return `
    <div class="sub-q-block gcse-crib-block" style="margin-top: 4px; margin-bottom: 10px;">
      <div class="sub-q-head-wrap">
        <div class="sub-q-header" style="color: ${cleanEsc(accentHex)};">
          <span>${startPage ? `Page ${cleanEsc(startPage)} &bull; ` : ''}5-Stage Narrative Spine — Teacher Factual Crib</span>
          <span class="tariff-chip">1-to-1 Verso Notes Key</span>
        </div>
      </div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Stage</th>
            <th>Printed Stage Question</th>
            <th>Expected Pupil Shorthand Facts &amp; Mechanisms</th>
          </tr>
        </thead>
        <tbody>${rows.join('\n')}</tbody>
      </table>
    </div>`;
}

function renderGcsePage1OverviewCard(unitId, items = [], opts = {}) {
  const {
    coverLabel = 'Printed Cover Page 1',
    coverCredit = '',
    coverPrompt = '',
    yearBadge = 'GCSE Teacher Copy',
    accentHex = '#0f172a',
    howToUse = 'Each lesson starts cleanly on a new page matching the printed pupil workbook spread, pairing <strong>5-Stage Verso factual cribs</strong> with full exam mark-scheme ladders and Grade 9 WAGOLLs.',
  } = opts;

  const rowsHtml = items
    .map((it, idx) => {
      const { lesson, stageCribArr, extraTerms } = resolveLessonRecord(unitId, it.hint || it);
      const rawLead = stageCribArr[0]?.passage?.[0]?.bullet || (lesson?.narrative_blocks?.[0]?.text || '').split(/(?<=[.!?])\s+/)[0] || '';
      const anchorHtml = rawLead ? highlightScanAnchors(rawLead, extraTerms, 2) : cleanEsc(it.fallbackLead || '');
      const titleClean = cleanStrip(it.title || lesson?.title || `Lesson ${idx + 1}`).replace(/^(?:KT\s*\d+(?:\.\d+)?|Part\s*\d+(?:\.\d+)?)\s*[:\-–—]\s*/i, '');
      const spreadStr = cleanStrip(it.spread || `Enq ${idx + 1}`);
      return `
        <tr>
          <td style="width: 72px; font-weight: 800; white-space: nowrap;">${cleanEsc(spreadStr)}</td>
          <td style="width: 34%; font-weight: 700;">${cleanEsc(titleClean)}</td>
          <td>${anchorHtml}</td>
        </tr>`;
    })
    .join('\n');

  return `
    <div class="q-card gcse-overview-card" style="border-top: 3.5px solid ${cleanEsc(accentHex)};">
      <div class="page-pill-row">
        <span class="page-pill" style="background: ${cleanEsc(accentHex)};">Teacher Overview &amp; Booklet At-a-Glance Map</span>
        <span class="spec-pill">${cleanEsc(yearBadge)} &bull; ${items.length} Enquiries</span>
      </div>
      ${coverPrompt ? `<div class="clue-box" style="margin-bottom: 7px;"><strong>${cleanEsc(coverLabel)}${coverCredit ? ` (${cleanEsc(cleanStrip(coverCredit))})` : ''} — Class Discussion:</strong> <em>${cleanEsc(cleanStrip(coverPrompt))}</em></div>` : ''}
      <div class="overview-intro" style="color: #334155; margin-bottom: 7px;">
        <strong>How to Use This Teacher Copy:</strong> ${howToUse}
      </div>
      <table class="level-table" style="margin-top: 0;">
        <thead><tr><th>Pages</th><th>Enquiry Title</th><th>Core Anchor Fact (Stage 1 Lead)</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

function getModelParagraphLabels(mode, count) {
  if (mode === 'explain_why_12') {
    const labels = ['Paragraph 1 — Reason 1', 'Paragraph 2 — Reason 2', 'Paragraph 3 — Reason 3 (Own Knowledge)'];
    return Array.from({ length: count }, (_, i) => labels[i] || `Paragraph ${i + 1}`);
  }
  if (mode === 'evaluative_essay_16m') {
    const labels = ['Introduction — Line of Argument', 'Paragraph 1 — Stated Factor', 'Paragraph 2 — Competing Factor', 'Paragraph 3 — Further Criteria', 'Conclusion — Sustained Verdict'];
    return Array.from({ length: count }, (_, i) => labels[i] || `Paragraph ${i + 1}`);
  }
  if (mode === 'utility_8m') {
    const labels = ['Source A — Content, Provenance & Context', 'Source B — Content, Provenance & Context', 'Overall Judgement'];
    return Array.from({ length: count }, (_, i) => labels[i] || `Paragraph ${i + 1}`);
  }
  if (count === 2) return ['Paragraph 1 — Key Point & Evidence', 'Paragraph 2 — Deeper Analysis / Judgement'];
  if (count === 3) return ['Paragraph 1 — First Factor / Point', 'Paragraph 2 — Second Factor / Counter-Point', 'Paragraph 3 — Substantiated Verdict'];
  return Array.from({ length: count }, (_, i) => (i === 0 ? 'Paragraph 1 — Opening Argument' : i === count - 1 ? `Paragraph ${count} — Sustained Verdict` : `Paragraph ${i + 1} — Analytical Development`));
}

function sanitizeSafeInline(html) {
  let s = decodeHtmlEntities(String(html || '').trim());
  if (!s) return '';
  const tokens = [];
  const keepTag = (tag) => {
    const idx = tokens.length;
    tokens.push(tag);
    return `__SAFE_TAG_${idx}__`;
  };
  s = s.replace(/<\/?(strong|em|b|i)\s*>/gi, (m) => keepTag(m.toLowerCase()));
  s = s.replace(/<mark\b[^>]*class=["'][^"']*ocr-quote-green[^"']*["'][^>]*>/gi, () => keepTag('<mark class="ocr-quote-green">'));
  s = s.replace(/<\/mark\s*>/gi, () => keepTag('</mark>'));
  s = s.replace(/<span\b[^>]*class=["'][^"']*ocr-quote-green[^"']*["'][^>]*>/gi, () => keepTag('<span class="ocr-quote-green">'));
  s = s.replace(/<\/span\s*>/gi, () => keepTag('</span>'));
  s = s.replace(/<br\s*\/?>/gi, () => keepTag('<br>'));
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/\s+([.,;:!?])/g, '$1');
  s = cleanEsc(s);
  s = s.replace(/__SAFE_TAG_(\d+)__/g, (_, i) => tokens[Number(i)] || '');
  return s.replace(/(?:\s*<br>\s*){3,}/g, '<br><br>').trim();
}

function formatSpacedModelHtml(rawText, accentHex = '#0f172a', mode = 'short') {
  const raw = String(rawText || '').trim();
  if (!raw) return '';
  let paras = [];
  if (/<p\b/i.test(raw)) {
    const matches = [...raw.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => m[1]);
    paras = matches.length ? matches : raw.split(/(?:<br\s*\/?>\s*){2,}|\n\s*\n/i);
  } else {
    paras = raw.split(/(?:<br\s*\/?>\s*){2,}|\n\s*\n/i);
  }
  const cleanParas = paras.map(sanitizeSafeInline).filter(Boolean);
  if (!cleanParas.length) return '';
  if (cleanParas.length === 1) {
    return `<p class="wagoll-single-p">${cleanParas[0]}</p>`;
  }
  const strippedParas = cleanParas.map((p) => p.replace(/<[^>]+>/g, '').trim());
  const isSubPartList = strippedParas.every((p) => /^\(([a-z0-9]{1,3})\)\s/i.test(p));
  const labels = isSubPartList
    ? strippedParas.map((p) => {
        const m = p.match(/^\(([a-z0-9]{1,3})\)\s/i);
        return `Sub-Question (${m ? m[1].toLowerCase() : '?'}) — Model Answer`;
      })
    : getModelParagraphLabels(mode, cleanParas.length);
  return cleanParas
    .map(
      (p, idx) => `
      <div class="wagoll-para" style="border-left-color: ${cleanEsc(accentHex)};">
        <div class="wagoll-para-tag" style="color: ${cleanEsc(accentHex)};">${cleanEsc(labels[idx])}</div>
        <p>${p}</p>
      </div>`,
    )
    .join('\n');
}

function buildGcseNqtPrintCss(accentHex = '#0f172a') {
  return `
    /* Shared GCSE NQT Print & Spacing Enhancement */
    .gcse-p1-wrap { --p1-s: 1; }
    .gcse-p1-wrap .banner { padding: calc(15px * var(--p1-s)) calc(20px * var(--p1-s)); margin-bottom: calc(12px * var(--p1-s)); }
    .gcse-p1-wrap .banner h1 { font-size: calc(15.2pt * var(--p1-s)) !important; line-height: 1.22; }
    .gcse-p1-wrap .gcse-overview-card { padding: calc(11px * var(--p1-s)) calc(15px * var(--p1-s)); margin-bottom: calc(10px * var(--p1-s)); }
    .gcse-p1-wrap .overview-intro { font-size: calc(8.9pt * var(--p1-s)); line-height: 1.36; }
    .gcse-p1-wrap .clue-box { font-size: calc(8.6pt * var(--p1-s)); padding: calc(6px * var(--p1-s)) calc(10px * var(--p1-s)); }
    .gcse-p1-wrap .level-table { font-size: calc(8.6pt * var(--p1-s)); line-height: 1.30; }
    .gcse-p1-wrap .level-table th, .gcse-p1-wrap .level-table td { padding: calc(3.8px * var(--p1-s)) calc(6px * var(--p1-s)); }
    .sub-q-head-wrap { break-inside: avoid; page-break-inside: avoid; break-after: avoid; page-break-after: avoid; }
    .wagoll-para { background: #ffffff; border: 1px solid #e2e8f0; border-left: 3.5px solid ${cleanEsc(accentHex)}; border-radius: 5px; padding: 7px 10px; margin: 0 0 8px 0; break-inside: avoid; page-break-inside: avoid; }
    .wagoll-para:last-child { margin-bottom: 0; }
    .wagoll-para-tag { font-size: 0.69rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: ${cleanEsc(accentHex)}; margin-bottom: 3px; }
    .wagoll-para p, .wagoll-single-p { margin: 0; line-height: 1.48; }
    .model-box { font-size: 9.15pt !important; line-height: 1.45 !important; }
    .stem-line { font-size: 9.5pt !important; line-height: 1.36 !important; }
    .level-table { font-size: 8.95pt !important; line-height: 1.34 !important; }
    .level-table th, .level-table td { padding: 4.5px 7px !important; }
    @page { size: A4 portrait; margin: 10mm 11mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0 !important; background: #ffffff !important; max-width: none !important; }
      .q-card { box-shadow: none !important; }
      .q-card.lesson-card, .q-card.break-page { break-before: page; page-break-before: always; break-inside: auto !important; page-break-inside: auto !important; border: none !important; padding: 0 !important; margin: 0 !important; }
      .gcse-p1-wrap:not(:first-of-type) { break-before: page; page-break-before: always; }
      .sub-q-block { break-inside: auto; page-break-inside: auto; }
      .banner, .clue-box, .wagoll-para, .sub-q-head-wrap, tr, .level-table thead { break-inside: avoid; page-break-inside: avoid; }
      .sub-q-header, .stem-line, .sub-q-head-wrap { break-after: avoid; page-break-after: avoid; }
    }
  `;
}

const GCSE_PAGE1_AUTOFIT_SCRIPT = `
  <script>
    window.__autoFitGcsePage1 = function () {
      var wraps = document.querySelectorAll('.gcse-p1-wrap');
      if (!wraps || !wraps.length) return null;
      var results = [];
      for (var i = 0; i < wraps.length; i++) {
        var wrap = wraps[i];
        var chosen = 0.72;
        var maxH = Number(wrap.getAttribute('data-p1-max-h')) || 995;
        for (var s = 1.12; s >= 0.72; s -= 0.015) {
          wrap.style.setProperty('--p1-s', s.toFixed(3));
          if (wrap.getBoundingClientRect().height <= maxH) {
            chosen = s;
            break;
          }
        }
        wrap.style.setProperty('--p1-s', chosen.toFixed(3));
        results.push({ index: i, p1Scale: Number(chosen.toFixed(3)), p1Height: Math.round(wrap.getBoundingClientRect().height) });
      }
      return results.length === 1 ? results[0] : results;
    };
    window.addEventListener('beforeprint', window.__autoFitGcsePage1);
  </script>
`;

module.exports = {
  decodeHtmlEntities,
  cleanEsc,
  cleanStrip,
  getUnitData,
  getUnitStageAnswers,
  collectLessonTerms,
  highlightScanAnchors,
  resolveLessonRecord,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
};
