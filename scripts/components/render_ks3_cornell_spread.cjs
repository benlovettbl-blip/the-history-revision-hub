/**
 * scripts/components/render_ks3_cornell_spread.cjs
 *
 * CANONICAL SHARED KS3 2-PAGE OPEN CORNELL NOTES COMPONENT (Gold Standard)
 *
 * Unifies the best of Western Front (pure #000000 monochrome, crisp All-5-at-Top
 * roadmap box, borderless open 8.5mm ruled lines) and First British Empire
 * (seamless 2-page flow onto facing Recto P+1, Stage 1 worked Cornell shorthand
 * on Enquiry 1 Page 2 Lines 1–3 ONLY, compact Tier-3 Vocabulary tick strip &
 * 2-minute Fold Check at the base of Page P+1).
 *
 * STRICTLY BANS spaced/interleaved mid-canvas stage bands inside Cornell pages.
 * All KS3 workbook compilers (WBK-02 through WBK-12, WBK-06) should import this
 * single component to guarantee zero layout drift across the curriculum.
 */

const { renderVersoLessonQr } = require('./render_verso_lesson_qr.cjs');

function esc(s) {
  return String(s || '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|rarr|#\d+);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Shared CSS rules for the canonical 2-page KS3 Open Cornell Spread.
 * Pure #000000 monochrome, single-layer mirrored padding, borderless 8.5mm lines.
 */
function getKs3CornellSpreadCss() {
  return `
    /* === SHARED KS3 OPEN CORNELL SPREAD (TOP-ROADMAP BORDERLESS #000000) === */
    .kc-header-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      border-bottom: 2px solid #000000;
      padding-bottom: 3.5px;
      margin-bottom: 4.5px;
      flex-shrink: 0;
    }
    .kc-kicker-row {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 2px;
    }
    .kc-badge {
      background: #000000;
      color: #ffffff;
      font-family: 'Inter', sans-serif;
      font-size: 6.7pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      padding: 1.5px 6px;
      border-radius: 2px;
      white-space: nowrap;
    }
    .kc-kicker-meta {
      font-family: 'Inter', sans-serif;
      font-size: 6.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      color: #000000;
    }
    .kc-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 13.4pt;
      font-weight: 900;
      line-height: 1.08;
      margin: 0;
      color: #000000;
    }
    .kc-enquiry {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 8.4pt;
      font-weight: 600;
      line-height: 1.2;
      margin-top: 2px;
      color: #000000;
    }
    .kc-cont-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      border-bottom: 1.8px solid #000000;
      padding-bottom: 3px;
      margin-bottom: 4px;
      flex-shrink: 0;
    }
    .kc-cont-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 9.4pt;
      font-weight: 900;
      color: #000000;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .kc-cont-ref {
      font-family: 'Inter', sans-serif;
      font-size: 6.9pt;
      font-weight: 800;
      color: #000000;
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* All-5-at-Top Narrative Roadmap Box (Western Front #000000 Monochrome) */
    .kc-roadmap-box {
      border: 1.4px solid #000000;
      border-radius: 3px;
      margin-bottom: 4px;
      background: #ffffff;
      overflow: hidden;
      flex-shrink: 0;
    }
    .kc-roadmap-head {
      background: #000000;
      color: #ffffff;
      padding: 2.5px 7px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Inter', sans-serif;
      font-size: 6.7pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.35px;
    }
    .kc-roadmap-list {
      padding: 2px 7px 2.5px 7px;
      display: flex;
      flex-direction: column;
    }
    .kc-roadmap-row {
      display: flex;
      align-items: baseline;
      gap: 6px;
      padding: 2.4px 0;
      border-bottom: 0.75px dotted #64748b;
      font-family: 'Inter', sans-serif;
      font-size: 7.75pt;
      line-height: 1.2;
      color: #000000;
    }
    .kc-roadmap-row:last-child {
      border-bottom: none;
    }
    .kc-rm-ref {
      font-weight: 900;
      color: #000000;
      min-width: 26px;
      width: auto;
      flex-shrink: 0;
      white-space: nowrap;
    }
    .kc-rm-date {
      font-weight: 800;
      font-size: 7.1pt;
      color: #000000;
      min-width: 74px;
      width: auto;
      max-width: 155px;
      flex-shrink: 0;
      white-space: nowrap;
      padding-right: 6px;
    }
    .kc-rm-q {
      font-weight: 700;
      color: #000000;
      flex: 1;
      min-width: 0;
    }

    /* Borderless Open Exercise-Book Cornell Canvas (Zero Vertical Outer Side Walls) */
    .kc-col-legend {
      display: flex;
      align-items: center;
      border-top: 1.2px solid #000000;
      border-bottom: 1.4px solid #000000;
      font-family: 'Inter', sans-serif;
      font-size: 6.7pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      color: #000000;
      background: #f8fafc;
      flex-shrink: 0;
    }
    .kc-col-cue-hdr {
      width: 35mm;
      flex-shrink: 0;
      border-right: 1.4px solid #000000;
      padding: 2.5px 4px 2.5px 2px;
    }
    .kc-col-note-hdr {
      flex: 1;
      padding: 2.5px 2px 2.5px 7px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .kc-open-canvas {
      display: flex;
      flex-direction: column;
      border-bottom: 1.2px solid #000000;
      flex-shrink: 0;
    }
    .kc-open-canvas .cornell-row {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      display: flex;
      border-bottom: 0.85px solid #000000;
    }
    .kc-open-canvas .cornell-row:last-child {
      border-bottom: none;
    }
    .kc-open-canvas .cornell-cue-cell {
      width: 35mm;
      flex-shrink: 0;
      border-right: 1.4px solid #000000;
      padding: 0 5px 0 2px;
      display: flex;
      align-items: center;
    }
    .kc-open-canvas .cornell-note-cell {
      flex: 1;
      padding: 0 4px 0 7px;
      display: flex;
      align-items: center;
    }
    .kc-model-cue {
      font-family: 'Inter', sans-serif;
      font-size: 6.8pt;
      font-weight: 800;
      font-style: italic;
      color: #334155;
      line-height: 1.1;
    }
    .kc-model-note {
      font-family: 'Lora', Georgia, serif;
      font-size: 7.9pt;
      font-weight: 600;
      font-style: italic;
      color: #334155;
      line-height: 1.1;
    }

    /* Compact Monochrome Tier-3 Vocabulary Tick Strip (Base of Recto P+1) */
    .kc-vocab-bar {
      border: 1.3px solid #000000;
      border-radius: 3px;
      margin-top: 7px;
      overflow: hidden;
      background: #ffffff;
      flex-shrink: 0;
    }
    .kc-vocab-head {
      background: #000000;
      color: #ffffff;
      padding: 3.5px 7px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Inter', sans-serif;
      font-size: 6.7pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.35px;
    }
    .kc-vocab-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4px 8px;
      padding: 5.5px 7px 5px 7px;
      font-family: 'Inter', sans-serif;
      font-size: 7.5pt;
      font-weight: 700;
      color: #000000;
    }
    .kc-vocab-item {
      display: flex;
      align-items: flex-start;
      gap: 4px;
      white-space: normal;
      overflow: visible;
      text-overflow: clip;
      min-width: 0;
      overflow-wrap: break-word;
    }
    .kc-vocab-box {
      display: inline-block;
      width: 8px;
      height: 8px;
      border: 1.1px solid #000000;
      flex-shrink: 0;
    }
    .kc-fold-tip {
      border-top: 0.75px dashed #64748b;
      padding: 4px 7px 4.5px 7px;
      font-family: 'Inter', sans-serif;
      font-size: 6.9pt;
      font-weight: 600;
      color: #000000;
      background: #f8fafc;
    }
  `;
}

/**
 * Renders the 2-Page Open Cornell Notes Spread (Verso P + Recto P+1).
 *
 * @param {Object} opts
 * @param {string} opts.unitId - Canonical unit_id (e.g. 'water_and_sanitation')
 * @param {string} opts.lessonId - Canonical lesson id (e.g. 'lesson_1')
 * @param {number} opts.lessonNum - 1-based enquiry number
 * @param {number} opts.startPage - Page number for Left Verso (P); Recto is P+1
 * @param {number} opts.totalPages - Total pages in booklet
 * @param {string} opts.title - Canonical lesson title
 * @param {string} opts.enquiry - Canonical Big Enquiry Question
 * @param {Array}  opts.stages - 5 canonical workbook stages ({ stage, paraRef, dates, question })
 * @param {Array}  opts.vocab - Up to 6 Tier-3 vocabulary items ({ term } or string)
 * @param {Array|null} opts.workedStage1Model - 3 rows [{ cue, note }] rendered ONLY on Enquiry 1 Page 2
 * @param {number} [opts.versoRows=26] - Fixed 8.5mm Cornell rows on Left Verso P
 * @param {number} [opts.rectoRows=28] - Fixed 8.5mm Cornell rows on Right Recto P+1
 * @param {string} [opts.unitLabel='KS3 HISTORY'] - Short monochrome kicker label
 * @param {string} [opts.nextSpreadLabel='Thinking Lab'] - Label for facing next spread
 * @param {Function} opts.renderFooterStrip - (pageNum, quip, totalPages) => html
 */
function renderKs3CornellSpread({
  unitId,
  lessonId,
  lessonNum,
  startPage,
  totalPages,
  title,
  enquiry,
  stages = [],
  vocab = [],
  workedStage1Model = null,
  versoRows = 26,
  rectoRows = 28,
  unitLabel = 'KS3 HISTORY &bull; OPEN CORNELL NOTES',
  nextSpreadLabel = 'Thinking Lab &amp; Judgement',
  rectoFooterQuip = null,
  renderFooterStrip,
}) {
  const versoPage = startPage;
  const rectoPage = startPage + 1;
  const cleanStages = stages.slice(0, 5);
  const stageCount = cleanStages.length || 5;

  const qrHtml = renderVersoLessonQr({
    unitId,
    lessonId,
    label: 'Read &bull; Quiz',
    sizeMm: 13,
  });

  // All 5 stage questions grouped together in ONE top box
  const roadmapRowsHtml = cleanStages
    .map((st, idx) => {
      const ref = st.paraRef || st.para_ref || `[${lessonNum}.${idx + 1}]`;
      const dateStr = st.dates || st.date || '';
      const qStr = st.question || st.questionHeading || st.heading || '';
      return `
        <div class="kc-roadmap-row">
          <span class="kc-rm-ref">${esc(ref)}</span>
          ${dateStr ? `<span class="kc-rm-date">${esc(dateStr)}</span>` : ''}
          <span class="kc-rm-q">${esc(qStr)}</span>
        </div>`;
    })
    .join('');

  // Left Verso uninterrupted borderless 8.5mm Cornell rows
  const showModel = lessonNum === 1 && Array.isArray(workedStage1Model) && workedStage1Model.length > 0;
  const versoRowsHtml = Array.from({ length: versoRows })
    .map((_, rIdx) => {
      const model = showModel && rIdx < workedStage1Model.length ? workedStage1Model[rIdx] : null;
      return `
        <div class="cornell-row ruled-line">
          <div class="cornell-cue-cell">${model ? `<span class="kc-model-cue">${esc(model.cue)}</span>` : ''}</div>
          <div class="cornell-note-cell">${model ? `<span class="kc-model-note">${esc(model.note)}</span>` : ''}</div>
        </div>`;
    })
    .join('');

  // Right Recto uninterrupted continuation 8.5mm Cornell rows
  const rectoRowsHtml = Array.from({ length: rectoRows })
    .map(
      () => `
        <div class="cornell-row ruled-line">
          <div class="cornell-cue-cell"></div>
          <div class="cornell-note-cell"></div>
        </div>`,
    )
    .join('');

  const vocabTerms = (vocab || [])
    .slice(0, 6)
    .map((v) => (typeof v === 'string' ? v : v && v.term ? v.term : ''))
    .filter(Boolean);

  const vocabGridHtml = vocabTerms
    .map(
      (term) => `
        <div class="kc-vocab-item">
          <span class="kc-vocab-box"></span>
          <span>${esc(term)}</span>
        </div>`,
    )
    .join('');

  const footerFn =
    typeof renderFooterStrip === 'function'
      ? renderFooterStrip
      : (p, q, t) => `<div class="page-footer-strip"><span class="footer-page-num">Page ${p} of ${t}</span><span class="footer-quip">${esc(q)}</span></div>`;

  const cueHdr = lessonNum === 1 ? 'Cues &amp; Dates (Fold)' : 'Cues &amp; Dates';
  const versoNoteHdr = lessonNum === 1 ? 'Lesson Notes &bull; Key Evidence &amp; Causes' : 'Lesson Notes';
  const rectoNoteHdr = 'Lesson Notes (Continued)';

  const versoHtml = `
  <!-- PAGE ${versoPage}: ENQUIRY ${lessonNum} OPEN CORNELL NOTES (PART 1 OF 2 — ALL ${stageCount} STAGES AT TOP) -->
  <div class="page page-container verso-page" id="page-${versoPage}" data-ks3-cornell-layout="top-roadmap-v2">
    <div class="page-body-full">
      <div>
        <div class="kc-header-bar">
          <div style="flex: 1; min-width: 0;">
            <div class="kc-kicker-row">
              <span class="kc-badge">Enquiry ${String(lessonNum).padStart(2, '0')} &bull; Start Here</span>
              <span class="kc-kicker-meta">${unitLabel}</span>
            </div>
            <h1 class="kc-title">${esc(title)}</h1>
            <div class="kc-enquiry">${esc(enquiry)}</div>
          </div>
          <div style="flex-shrink: 0;">${qrHtml}</div>
        </div>

        <div class="kc-roadmap-box" data-cornell-roadmap>
          <div class="kc-roadmap-head">
            <span>${stageCount}-Stage Narrative Roadmap &bull; Paragraphs [${lessonNum}.1]–[${lessonNum}.${stageCount}]</span>
            ${lessonNum === 1 ? `<span>Jot [${lessonNum}.1]–[${lessonNum}.${stageCount}], Dates &amp; Recall Cues in Left Margin</span>` : ''}
          </div>
          <div class="kc-roadmap-list">
            ${roadmapRowsHtml}
          </div>
        </div>

        <div class="kc-col-legend">
          <div class="kc-col-cue-hdr">${cueHdr}</div>
          <div class="kc-col-note-hdr">
            <span>${versoNoteHdr}</span>
            <span>Continues onto Page ${rectoPage} &#8594;</span>
          </div>
        </div>

        <div class="kc-open-canvas">
          ${versoRowsHtml}
        </div>
      </div>
      ${footerFn(versoPage, `Enquiry ${lessonNum} Open Cornell Notes (Page 1 of 2) • Notes flow directly onto Page ${rectoPage}.`, totalPages)}
    </div>
  </div>`;

  const rectoHtml = `
  <!-- PAGE ${rectoPage}: ENQUIRY ${lessonNum} OPEN CORNELL NOTES (PART 2 OF 2 — UNINTERRUPTED CANVAS + VOCAB) -->
  <div class="page page-container recto-page" id="page-${rectoPage}" data-ks3-cornell-layout="top-roadmap-v2-cont">
    <div class="page-body-full">
      <div>
        <div class="kc-cont-bar">
          <div style="display: flex; align-items: center; gap: 7px; min-width: 0;">
            <span class="kc-badge">Enquiry ${String(lessonNum).padStart(2, '0')} &bull; Notes Continued</span>
            <span class="kc-cont-title">${esc(title)}</span>
          </div>
          <span class="kc-cont-ref">&#8592; Roadmap on Facing p. ${versoPage}</span>
        </div>

        <div class="kc-col-legend">
          <div class="kc-col-cue-hdr">${cueHdr}</div>
          <div class="kc-col-note-hdr">
            <span>${rectoNoteHdr}</span>
            <span></span>
          </div>
        </div>

        <div class="kc-open-canvas">
          ${rectoRowsHtml}
        </div>

        <div class="kc-vocab-bar">
          <div class="kc-vocab-head">
            <span>Essential Tier-3 Vocabulary &bull; Tick Each Term Used in Your Notes</span>
            <span>${vocabTerms.length} Core Terms</span>
          </div>
          <div class="kc-vocab-grid">
            ${vocabGridHtml}
          </div>
          <div class="kc-fold-tip">
            <strong>Start of Next Lesson (2-Min Fold Check):</strong> Fold your 35mm left cue margin over your notes and quiz yourself or a partner before turning to Page ${rectoPage + 1} (${nextSpreadLabel}).
          </div>
        </div>
      </div>
      ${footerFn(rectoPage, rectoFooterQuip || `Enquiry ${lessonNum} Open Cornell Notes (Page 2 of 2) • Turn over to Page ${rectoPage + 1} for your Thinking Lab.`, totalPages)}
    </div>
  </div>`;

  return versoHtml + rectoHtml;
}

module.exports = {
  getKs3CornellSpreadCss,
  renderKs3CornellSpread,
};
