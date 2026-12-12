/**
 * scripts/render_second_british_empire_workbook.cjs
 *
 * CORE KS3 EDITION (16-PAGE / 4 A3 SHEETS) PUPIL WORKBOOK COMPILER
 * Unit: Year 8 — The Second British Empire (1783–1914)
 *
 * 16-Page Saddle-Stitch Architecture (Zero Blank Pages):
 *  - Page 1 (Front Cover): Full-Colour Dual-Perspective Cover pairing
 *    Walter Crane's Imperial Federation Map (1886, BPL M8682) with Rani Lakshmibai
 *    Leading Her Troops at Jhansi (Wellcome p3kph46d) + Outfit/JetBrains Mono masthead +
 *    uncluttered Pupil/Class/Teacher boxes + 5-Enquiry Directory + Centrefold & Write-Up rows.
 *  - Pages 2–7 (Enquiries 1–3 × 2 Facing Pages each):
 *      * Left Verso (pp. 2, 4, 6): Single-Page Lesson Notes & Key Words
 *        (`renderSinglePageLessonNotes` — pure #000000 monochrome, 5-Stage Roadmap [n.1]–[n.5],
 *        35mm Cues | Borderless 8.5mm Lines, Stage 1 Worked Example on p. 2 lines 1–3 only,
 *        + Tier-3 Key Words Checklist).
 *      * Right Recto (pp. 3, 5, 7): Content-Led Monochrome Task + Choose Your Best Evidence +
 *        Partner Check + In one sentence... + slim Extended Write-Up stem:
 *          - Enq 1 (p. 3): Chronological Causal Web + What If Check
 *          - Enq 2 (p. 5): 3-Phase Economic Reversal Matrix + 1775 Dacca Petition + Machines vs Laws
 *          - Enq 3 (p. 7): Wide-Margin Primary Source Comparison (Barrackpore vs Azamgarh 1857)
 *  - Pages 8–9 (SHEET 4 PHYSICAL STAPLED CENTREFOLD):
 *      * Contrasting Artworks & Guided Audio-Guide Gallery (1778 vs 1877):
 *        Spiridione Roma's The East Offering its Riches to Britannia (1778, BL Foster 245) vs
 *        Bellary Madras Presidency Relief Camp (1877 wood engraving, Wellcome L0057038)
 *        with Circle-3-Clues callouts, Audio Tour QR deep-links (?tour=...), and Look → Listen → Compare.
 *  - Pages 10–13 (Enquiries 4–5 × 2 Facing Pages each):
 *      * Left Verso (pp. 10, 12): Single-Page Lesson Notes & Key Words.
 *      * Right Recto (pp. 11, 13):
 *          - Enq 4 (p. 11): Pure Monochrome d3-geo Africa Partition Map + Kipling/Lobengula Paired Voices
 *          - Enq 5 (p. 13): Contrasting Claims & Omitted-Evidence Audit (Curzon 1901 vs Naoroji 1901)
 *  - Pages 14–15: Shared Extended Enquiry Write-Up Spread (26mm Margin, 8.5mm Lines, Teacher-Selected Enquiry 1–5).
 *  - Page 16: Shared v3 KS3 Editorial Outside Back Cover (`render_ks3_editorial_back_cover.cjs` — single-line title).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { loadCanonicalUnitLessons, applyCanonicalStageOverrides } = require('./components/canonical_stage_loader.cjs');
const { generateQrSvg, getCoverAutoFitScript } = require('./components/render_standard_cover.cjs');
const { renderVersoLessonQr } = require('./components/render_verso_lesson_qr.cjs');
const { getKs3CornellSpreadCss } = require('./components/render_ks3_cornell_spread.cjs');
const { getKs3ExtendedWritingRectoCss } = require('./components/render_ks3_extended_writing_recto.cjs');
const {
  getKs3EditorialBackCoverCss,
  getKs3BackCoverCustomizerScript,
  renderKs3EditorialBackCover,
} = require('./components/render_ks3_editorial_back_cover.cjs');
const { sliceWorkbookLessons } = require('./lib/slice_workbook_lessons.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const UNIT_ID = 'second_british_empire';
const TOTAL_PAGES = 16;
const HUB_BASE = 'https://historystep.co.uk';
const LESSON_BASE_PAGES = [2, 4, 6, 10, 12];

function getLessonBasePage(idx) {
  return LESSON_BASE_PAGES[idx];
}

const ENQUIRY1_WORKED_STAGE1_MODEL = [
  {
    cue: 'Example [1.1] Trade',
    note: 'Mercantilism → closed trade; colonial raw goods only in British ships',
  },
  {
    cue: 'Navigation Acts?',
    note: 'Forced sugar, cotton & timber via British ports → enriched merchants',
  },
  {
    cue: '1783 shift?',
    note: 'Lost 13 American colonies → pivoted East to India, Caribbean & sea lanes',
  },
];

function esc(s) {
  return String(s || '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|rarr|#\d+|pound);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relPath) {
  if (!relPath) return '';
  const clean = String(relPath).replace(/^\/+/, '');
  const candidates = [
    path.join(ROOT_DIR, 'public', clean),
    path.join(ROOT_DIR, clean),
    path.join(ROOT_DIR, 'public', 'images', 'ks3_sbe', path.basename(clean)),
    path.join(ROOT_DIR, 'public', 'images', path.basename(clean)),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      const ext = path.extname(cand).toLowerCase();
      let mime = 'image/jpeg';
      if (ext === '.png') mime = 'image/png';
      else if (ext === '.webp') mime = 'image/webp';
      else if (ext === '.svg') mime = 'image/svg+xml';
      return `data:${mime};base64,${fs.readFileSync(cand).toString('base64')}`;
    }
  }
  return '';
}

function getInlineSvg(relPath) {
  const clean = String(relPath).replace(/^\/+/, '');
  const abs = path.join(ROOT_DIR, 'public', clean);
  if (fs.existsSync(abs)) {
    return fs.readFileSync(abs, 'utf8').replace(/<\?xml[^>]*\?>\s*/i, '');
  }
  return '';
}

function renderFooterStrip(pageNum, quip, totalPages = TOTAL_PAGES) {
  const isEven = pageNum % 2 === 0;
  const left = isEven
    ? `<span class="footer-page-num">Page ${pageNum} of ${totalPages} &bull; HistoryStep</span>`
    : `<span class="footer-quip">${esc(quip)}</span>`;
  const right = isEven
    ? `<span class="footer-quip">${esc(quip)}</span>`
    : `<span class="footer-page-num">HistoryStep &bull; Page ${pageNum} of ${totalPages}</span>`;
  return `<div class="page-footer-strip">${left}${right}</div>`;
}

function renderRuledLines(count, withMargin = false) {
  const rows = Array.from({ length: count })
    .map(() => `<div class="wb-ruled-line ruled-line"></div>`)
    .join('');
  if (withMargin) {
    return `
      <div class="wb-ruled-stack" style="position: relative; border-top: none; margin-top: 0;">
        <div style="position: absolute; top: 0; bottom: 0; left: 26mm; width: 1.3px; background: #000000;"></div>
        ${rows}
      </div>`;
  }
  return `<div class="wb-ruled-stack">${rows}</div>`;
}

function renderTransferFooter(r, cfg, synthesisLines = 5) {
  const writeUpQ = cfg.rightPage.question || cfg.enquiry || '';
  const mainAnsText = String(r.verdictPrompt || '').replace(
    /^(?:My Main Answer|My Core Argument\s*\([^)]*\)):\s*/i,
    '',
  );

  return `
    <div style="display: flex; flex-direction: column; gap: 3px; margin-top: 2px;">
      ${
        r.evidentialFilter
          ? `<div style="padding: 4px 0 1px 0; font-size: 8.5pt; line-height: 1.3;">
               <strong>${esc(r.evidentialFilter.split(':')[0])}:</strong> ${esc(r.evidentialFilter.split(':').slice(1).join(':').trim())}
             </div>`
          : ''
      }
      ${
        r.partnerCheck
          ? `<div style="border-left: 3px solid #000000; padding: 2px 8px; font-size: 8.5pt; font-weight: 700; line-height: 1.28;">
               ${esc(r.partnerCheck)}
             </div>`
          : ''
      }
      <div style="padding: 2px 0 0 0;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.9pt; font-weight: 900; line-height: 1.24; color: #000000; margin-bottom: 1px;">
          ${esc(mainAnsText)}
        </div>
        ${renderRuledLines(synthesisLines, false)}
      </div>
    </div>
    <div style="margin-top: auto; border: 1.2px solid #000000; background: #f8fafc; padding: 4px 7px; display: flex; align-items: baseline; gap: 7px;">
      <span style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; white-space: nowrap;">Extended Write-Up:</span>
      <span class="recto-task-stem" style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.1pt; font-weight: 900; line-height: 1.2; color: #000000;">${esc(writeUpQ)}</span>
    </div>`;
}

function buildLessonConfigs() {
  const rawLessons = loadCanonicalUnitLessons(UNIT_ID).slice(0, 5);
  const baseConfigs = rawLessons.map((lesson, idx) => {
    const num = idx + 1;
    const basePage = getLessonBasePage(idx);
    const cleanTitle = String(lesson.title || `Enquiry ${num}`).replace(/^Enquiry\s+\d+\s*:\s*/i, '');
    const stages = (lesson.workbook_stages || []).slice(0, 5).map((st, sIdx) => ({
      stage: sIdx + 1,
      dates: st.date || st.dates || '',
      title: st.title || `Stage ${sIdx + 1}`,
      paraRef: st.paraRef || st.para_ref || `[${num}.${sIdx + 1}]`,
      question: st.questionHeading || st.question || st.heading || '',
    }));

    const task0 = (lesson.tasks || [])[0] || {};
    return {
      id: lesson.id || `lesson_${num}`,
      lessonNum: num,
      basePage,
      title: cleanTitle,
      fullTitle: lesson.title || `Enquiry ${num}: ${cleanTitle}`,
      enquiry: lesson.enquiry || lesson.enquiryQuestion || lesson.enquiry_question || '',
      stages,
      vocab: (lesson.vocab || []).slice(0, 6),
      recto: lesson.workbook_recto || {},
      rightPage: {
        tariff: task0.tariff || task0.title || 'Enquiry Writing • KS3',
        question: task0.question || lesson.enquiry || '',
      },
    };
  });

  applyCanonicalStageOverrides(UNIT_ID, baseConfigs);
  return baseConfigs;
}

// ============================================================================
// SINGLE-PAGE LESSON NOTES VERSO (pp. 2, 4, 6, 10, 12) — PURE #000000
// ============================================================================
function renderSinglePageLessonNotes(cfg) {
  const pageNum = cfg.basePage;
  const n = cfg.lessonNum;
  const numPad = String(n).padStart(2, '0');
  const workedModel = n === 1 ? ENQUIRY1_WORKED_STAGE1_MODEL : [];

  const roadmapHtml = cfg.stages
    .map(
      (st) => `
      <div class="kc-roadmap-row">
        <span class="kc-rm-ref" style="width: 28px;">${esc(st.paraRef)}</span>
        <span class="kc-rm-date" style="width: 72px;">${esc(st.dates)}</span>
        <span class="kc-rm-q">${esc(st.question)}</span>
      </div>`,
    )
    .join('');

  const noteRowCount = 24;
  const noteRowsHtml = Array.from({ length: noteRowCount })
    .map((_, idx) => {
      const m = workedModel[idx];
      if (m) {
        return `
          <div class="cornell-row">
            <div class="cornell-cue-cell"><span class="kc-model-cue">${esc(m.cue)}</span></div>
            <div class="cornell-note-cell"><span class="kc-model-note">${esc(m.note)}</span></div>
          </div>`;
      }
      return `
        <div class="cornell-row">
          <div class="cornell-cue-cell"></div>
          <div class="cornell-note-cell"></div>
        </div>`;
    })
    .join('');

  const vocabGridHtml = cfg.vocab
    .slice(0, 6)
    .map(
      (v) => `
      <div class="kc-vocab-item">
        <span class="kc-vocab-box"></span>
        <span>${esc(v.term)}</span>
      </div>`,
    )
    .join('');

  return `
  <div class="page page-container verso-page" id="page-${pageNum}">
    <div class="page-body-full" style="justify-content: flex-start;">
      <div>
        <div class="kc-header-bar">
          <div style="flex: 1; min-width: 0;">
            <div class="kc-kicker-row">
              <span class="kc-badge">Enquiry ${numPad}</span>
              <span class="kc-kicker-meta">Key Stage 3 History &bull; The Second British Empire (1783–1914)</span>
            </div>
            <h2 class="kc-title">${esc(cfg.title)}</h2>
            <div class="kc-enquiry">${esc(cfg.enquiry)}</div>
          </div>
          ${renderVersoLessonQr({
            unitId: UNIT_ID,
            lessonId: cfg.id,
            hubUrl: `${HUB_BASE}/?unit=${UNIT_ID}&lesson=${n}`,
            label: 'Read &bull; Quiz',
            sizeMm: 14,
          })}
        </div>

        <div class="kc-roadmap-box">
          <div class="kc-roadmap-head">
            <span>5-Stage Lesson Roadmap &bull; Paragraphs [${n}.1]–[${n}.5]</span>
            <span>Jot [${n}.1]–[${n}.5], Dates &amp; Cues in Left Margin</span>
          </div>
          <div class="kc-roadmap-list">
            ${roadmapHtml}
          </div>
        </div>

        <div class="kc-col-legend">
          <div class="kc-col-cue-hdr">Key Dates &amp; Cues</div>
          <div class="kc-col-note-hdr">
            <span>Lesson Notes &bull; Key Evidence &amp; Causes</span>
            <span>Use Alongside Page ${pageNum + 1} &rarr;</span>
          </div>
        </div>
        <div class="kc-open-canvas">
          ${noteRowsHtml}
        </div>
      </div>

      <div style="margin-top: auto;">
        <div class="kc-vocab-bar" style="margin-top: 4px;">
          <div class="kc-vocab-head">
            <span>Key Words Checklist (Tick When Used in Notes)</span>
            <span>Test Meaning Without Looking</span>
          </div>
          <div class="kc-vocab-grid">
            ${vocabGridHtml}
          </div>
        </div>
        ${renderFooterStrip(pageNum, `Enquiry ${n} Lesson Notes • Keep open beside Page ${pageNum + 1}.`)}
      </div>
    </div>
  </div>`;
}

// ============================================================================
// CONTENT-LED MONOCHROME TASKS (RECTO: pp. 3, 5, 7, 11, 13)
// ============================================================================
function renderThinkingLabBody(cfg) {
  const r = cfg.recto || {};
  const arch = r.archetype;

  // Enq 1 (p. 3): Chronological Causal Web
  if (arch === 'chronological_causal_web') {
    const bands = r.timeBands || [];
    return `
      <div style="padding: 2px 0 4px 0; margin-bottom: 4px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 3px; margin-bottom: 6px;">
          Step 1 &bull; Draw Causal Arrows Between Bands &amp; Label Each Arrow (funded, guarded, supplied, modernised)
        </div>
        <div style="display: flex; flex-direction: column; gap: 19mm; padding: 3px 0;">
          ${bands
            .map(
              (b) => `
            <div>
              <div style="font-size: 8.3pt; font-weight: 900; text-transform: uppercase; margin-bottom: 3px; letter-spacing: 0.25px;">${esc(b.period)}</div>
              <div style="display: grid; grid-template-columns: repeat(${(b.boxes || []).length}, 1fr); gap: 8px;">
                ${(b.boxes || [])
                  .map(
                    (bx) => `
                  <div style="border: 1.5px solid #000000; background: #ffffff; padding: 5px 7px; font-size: 8.4pt; font-weight: 800; text-align: center; min-height: 12mm; display: flex; align-items: center; justify-content: center; line-height: 1.24;">
                    ${esc(bx)}
                  </div>`,
                  )
                  .join('')}
              </div>
            </div>`,
            )
            .join('')}
        </div>
        <div style="font-size: 8.3pt; font-weight: 700; line-height: 1.3; margin-top: 7px; border-top: 0.9px dashed #64748b; padding-top: 4px;">
          Arrow Guide: Use the wide open white bands above to draw causal arrows between stages and write exact verbs (<em>funded, guarded, supplied, modernised</em>) showing how trade, battles, and dockyards built on one another.
        </div>
      </div>
      <div style="border-top: 1.4px solid #000000; padding: 5px 0 2px 0; margin-bottom: 4px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">
          Step 2 &bull; What If Check
        </div>
        <div style="font-size: 8.5pt; font-weight: 600; line-height: 1.3; margin-bottom: 1px;">${esc((r.counterfactualPrompt || '').replace(/^(?:Counterfactual Test|What If Check):\s*/i, ''))}</div>
        ${renderRuledLines(6, false)}
      </div>
      ${renderTransferFooter(r, cfg, 6)}`;
  }

  // Enq 2 (p. 5): 3-Phase Economic Reversal Matrix + 1775 Dacca Weavers' Petition + Machines vs Laws
  if (arch === 'regime_comparison_matrix') {
    const cols = r.columns || [];
    const rows = r.rows || [];
    return `
      <div style="padding: 2px 0 3px 0; margin-bottom: 4px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
          Step 1 &bull; Complete the 3-Phase Textile Reversal Matrix From Your Notes ([2.1]–[2.5])
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 8.3pt; line-height: 1.28;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.4px solid #000000;">
              <th style="padding: 3.5px 5px; text-align: left; width: 31mm; border-right: 1px solid #000000;">${esc(cols[0] || 'Measure')}</th>
              <th style="padding: 3.5px 5px; text-align: left; border-right: 1px solid #000000;">${esc(cols[1] || '')}</th>
              <th style="padding: 3.5px 5px; text-align: left; border-right: 1px solid #000000;">${esc(cols[2] || '')}</th>
              <th style="padding: 3.5px 5px; text-align: left;">${esc(cols[3] || '')}</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row, rIdx) => `
              <tr style="${rIdx < rows.length - 1 ? 'border-bottom: 1px solid #000000;' : ''}">
                <td style="padding: 4px 5px; font-weight: 900; border-right: 1px solid #000000; vertical-align: top;">${esc(row.label)}</td>
                <td style="padding: 4px 5px; border-right: 1px solid #000000; vertical-align: top; height: 22mm;">${row.c1 ? `<strong>Starter:</strong> ${esc(row.c1)}` : ''}</td>
                <td style="padding: 4px 5px; border-right: 1px solid #000000; vertical-align: top; height: 22mm;">${row.c2 ? esc(row.c2) : ''}</td>
                <td style="padding: 4px 5px; vertical-align: top; height: 22mm;">${row.c3 ? esc(row.c3) : ''}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="border-top: 1.4px solid #000000; padding: 5px 0 3px 0; margin-bottom: 4px;">
        <div style="font-size: 8.6pt; font-weight: 900; text-transform: uppercase; margin-bottom: 3px;">
          Step 2 &bull; ${esc(r.extractLabel || 'Primary Corroboration')}
        </div>
        <div style="border-left: 2.5px solid #000000; padding: 1px 0 1px 8px; font-family: 'Lora', Georgia, serif; font-size: 8.5pt; line-height: 1.38; color: #000000; margin-bottom: 2px;">
          ${esc(r.extract || '')}
        </div>
        <div style="font-size: 7.7pt; font-weight: 700; margin-bottom: 4px;">
          ${esc(r.extractAttribution || '')}
        </div>
        <div style="font-size: 8.5pt; font-weight: 800; line-height: 1.3; margin-bottom: 1px;">
          ${esc(r.question || '')}
        </div>
        ${renderRuledLines(5, false)}
      </div>
      ${renderTransferFooter(r, cfg, 5)}`;
  }

  // Enq 3 (p. 7): Wide-Margin Corroborating Source Comparison
  if (arch === 'primary_extract_margin_audit') {
    const ex = r.extracts || [];
    return `
      <div style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 4px;">
        ${ex
          .map((item, idx) => {
            const quoteText = (item.lines || []).join(' ');
            return `
          <div style="padding: 2px 0 3px 0;">
            <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
              Step ${idx + 1} &bull; ${esc(item.label || '')}
            </div>
            <div style="display: grid; grid-template-columns: 1.25fr 1fr; gap: 9px; align-items: start;">
              <div>
                <div style="border-left: 2.5px solid #000000; padding: 1px 0 1px 8px; font-family: 'Lora', Georgia, serif; font-size: 8.6pt; line-height: 1.4; color: #000000; margin-bottom: 3px;">
                  ${esc(quoteText)}
                </div>
                <div style="font-size: 7.6pt; font-weight: 700; color: #000000;">
                  ${esc(item.attribution || '')}
                </div>
              </div>
              <div>
                <div style="font-size: 8.4pt; font-weight: 800; line-height: 1.28; margin-bottom: 1px;">
                  ${esc(item.marginPrompt || '')}
                </div>
                ${renderRuledLines(4, false)}
              </div>
            </div>
          </div>`;
          })
          .join('')}
      </div>
      <div style="padding: 5px 0 2px 0; margin-bottom: 4px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px;">
          ${esc(r.corroborationHeading || 'Step 3 • Scale & Limits Check')}
        </div>
        <div style="font-size: 8.4pt; font-weight: 600; line-height: 1.28; margin-bottom: 1px;">
          ${esc(r.corroborationPrompt || '')}
        </div>
        ${renderRuledLines(4, false)}
      </div>
      ${renderTransferFooter(r, cfg, 5)}`;
  }

  // Enq 4 (p. 11): Pure Monochrome d3-geo Partition Map + Kipling vs Lobengula + 3-Row Sorting Matrix
  if (arch === 'd3_geo_significance_matrix') {
    const mapSvg = getInlineSvg(r.svg_url || '/images/second_british_empire/maps/sbe_enq4_africa_partition_mono.svg');
    const voices = r.pairedVoices || [];
    const sigRows = r.significanceRows || [];
    return `
      <div style="padding: 2px 0 3px 0; margin-bottom: 3px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">
          ${esc(r.mapTitle || 'Step 1 • Scramble for Africa & Resistance Map (1879–1914)')}
        </div>
        <div style="width: 100%; overflow: hidden;">
          <div style="width: 100%; max-height: 67mm; display: flex; justify-content: center;">
            ${mapSvg.replace('<svg ', '<svg style="width: 100%; height: 66mm; display: block;" ')}
          </div>
        </div>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 4px;">
        ${voices
          .map(
            (v) => `
          <div style="border: 1.3px solid #000000; border-top: 3px solid #000000; padding: 3.5px 6.5px;">
            <div style="font-size: 8.2pt; font-weight: 900; text-transform: uppercase;">${esc(v.label || '')}</div>
            <div style="font-size: 7.6pt; font-weight: 700; margin-bottom: 2px;">${esc(v.attribution || '')}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 8.3pt; line-height: 1.3; color: #000000;">${esc(v.quote || '')}</div>
          </div>`,
          )
          .join('')}
      </div>
      <div style="padding: 3px 0 2px 0; margin-bottom: 3px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
          Step 2 &bull; Sort How Technology, Rules &amp; Ideology Enabled Partition
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 8.3pt;">
          <tbody>
            ${sigRows
              .map(
                (sr, srIdx) => `
              <tr style="${srIdx < sigRows.length - 1 ? 'border-bottom: 1px solid #000000;' : ''}">
                <td style="padding: 3px 5px 3px 0; width: 58mm; font-weight: 900; border-right: 1px solid #000000; vertical-align: top;">
                  <div>${esc(sr.criterion)}</div>
                  <div style="font-weight: 600; font-size: 8.1pt; margin-top: 1px; line-height: 1.24;">${esc(sr.prompt)}</div>
                </td>
                <td style="padding: 1px 0 0 8px; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${renderTransferFooter(r, cfg, 4)}`;
  }

  // Enq 5 (p. 13): Contrasting Claims & Omitted-Evidence Audit (Curzon vs Naoroji)
  if (arch === 'historian_extract_audit') {
    const ex = r.extracts || [];
    const cols = r.auditColumns || ['Audit Lens', 'View A: Lord Curzon (1901)', 'View B: Dadabhai Naoroji (1901)'];
    return `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 3px;">
        ${ex
          .map(
            (item) => `
          <div style="border: 1.4px solid #000000; border-top: 3.5px solid #000000; padding: 4px 7px; display: flex; flex-direction: column;">
            <div style="font-size: 8.2pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1px;">${esc(item.label)}</div>
            <div style="font-size: 7.7pt; font-weight: 700; margin-bottom: 2px;">${esc(item.author)}</div>
            <div style="font-family: 'Lora', Georgia, serif; font-size: 8.3pt; line-height: 1.32; color: #000000;">${esc(item.quote)}</div>
          </div>`,
          )
          .join('')}
      </div>
      <div style="padding: 2px 0 3px 0; margin-bottom: 3px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
          Step 1 &bull; Claim, Tone &amp; Omitted-Evidence Audit (Complete Both Columns)
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 8.3pt;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #000000;">
              <th style="padding: 3px 5px; text-align: left; width: 35mm; border-right: 1px solid #000000;">${esc(cols[0])}</th>
              <th style="padding: 3px 5px; text-align: left; border-right: 1px solid #000000;">${esc(cols[1])}</th>
              <th style="padding: 3px 5px; text-align: left;">${esc(cols[2])}</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid #000000;">
              <td style="padding: 4px 5px; font-weight: 800; border-right: 1px solid #000000; vertical-align: top;">Main Claim &amp; Aim</td>
              <td style="padding: 1px 5px 2px 5px; border-right: 1px solid #000000; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
              <td style="padding: 1px 5px 2px 5px; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
            </tr>
            <tr style="border-bottom: 1px solid #000000;">
              <td style="padding: 4px 5px; font-weight: 800; border-right: 1px solid #000000; vertical-align: top;">Loaded Tone Words</td>
              <td style="padding: 1px 5px 2px 5px; border-right: 1px solid #000000; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
              <td style="padding: 1px 5px 2px 5px; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 5px; font-weight: 800; border-right: 1px solid #000000; vertical-align: top;">1851–1914 Evidence Left Out</td>
              <td style="padding: 1px 5px 2px 5px; border-right: 1px solid #000000; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
              <td style="padding: 1px 5px 2px 5px; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style="border-top: 1.4px solid #000000; padding: 5px 0 2px 0; margin-bottom: 3px;">
        <div style="font-size: 8.5pt; font-weight: 700; line-height: 1.28; margin-bottom: 1px;">
          ${esc(r.dualLensPrompt || '')}
        </div>
        ${renderRuledLines(4, false)}
      </div>
      ${renderTransferFooter(r, cfg, 5)}`;
  }

  return `<div><p>Unsupported archetype: ${esc(arch)}</p></div>`;
}

function renderThinkingTaskRectoPage(cfg) {
  const pageNum = cfg.basePage + 1;
  const r = cfg.recto || {};
  return `
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full" style="justify-content: flex-start;">
      <div class="wb-header-bar">
        <div style="flex: 1;">
          <div class="wb-kicker">Enquiry ${cfg.lessonNum} &bull; ${esc(r.kicker || 'History Task')}</div>
          <h2 class="wb-h1" style="font-size: 12.1pt;">${esc(r.title || cfg.title)}</h2>
          ${r.cornellBridge ? `<div style="font-size: 8.3pt; font-weight: 600; line-height: 1.28; margin-top: 2px;"><strong>From Your Notes (p. ${cfg.basePage}):</strong> ${esc(r.cornellBridge)}</div>` : ''}
        </div>
        <div class="wb-pill-box">Notes p. ${cfg.basePage} &rarr; Task p. ${pageNum}</div>
      </div>
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        ${renderThinkingLabBody(cfg)}
      </div>
      ${renderFooterStrip(pageNum, `Enquiry ${cfg.lessonNum}: Keep Page ${cfg.basePage} open beside this task.`)}
    </div>
  </div>`;
}

// ============================================================================
// PAGES 8–9: PRESERVED PHYSICAL STAPLED CENTREFOLD (SHEET 4)
// 1778 East India House Oil vs 1877 Bellary Engraving + R2 Audio Tours
// ============================================================================
function renderCentrefoldArtworksSpread() {
  const leftImg = getBase64Image('/images/ks3_sbe/sbe_l2_b2_east_offering_riches_britannia_1778.jpg');
  const rightImg = getBase64Image('/images/madras_famine_1877.jpg');

  const qrLeft = generateQrSvg(`${HUB_BASE}/?unit=${UNIT_ID}&lesson=1&tour=sbe_cf_east_riches_1778`, 64);
  const qrRight = generateQrSvg(`${HUB_BASE}/?unit=${UNIT_ID}&lesson=4&tour=sbe_cf_bellary_famine_1877`, 64);

  const page8 = `
  <div class="page page-container verso-page" id="page-8">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Left) &bull; Artwork A: 1778 &bull; Official Company Fantasy</div>
            <h2 class="wb-h1" style="font-size: 12.5pt;">Look &rarr; Listen &rarr; Annotate: The East Offering its Riches to Britannia</h2>
          </div>
          <div class="wb-pill-box">Centrefold Step 1 of 3</div>
        </div>

        <div style="display: grid; grid-template-columns: 112mm 1fr; gap: 8px; margin-bottom: 5px; align-items: stretch;">
          <div style="border: 1.6px solid #000000; padding: 3.5px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
            <img src="${leftImg}" alt="The East Offering its Riches to Britannia by Spiridione Roma (1778)" style="width: 100%; height: 82mm; object-fit: contain; display: block;">
            <div style="font-size: 7.2pt; font-weight: 700; line-height: 1.24; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
              <strong>Spiridione Roma</strong>, <em>The East Offering its Riches to Britannia</em> (1778) &bull; East India House Ceiling (BL Foster 245, PD)
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.3px solid #000000; padding: 6px 8px;">
              <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
                1. LOOK &bull; Circle &amp; Label 3 Clues On This Painting
              </div>
              <div style="font-size: 7.6pt; line-height: 1.36;">
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 1 (Top Left Rock):</strong> Pale Britannia seated high beside lion &amp; pearl strings.</div>
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 2 (Centre Low):</strong> Kneeling India lifting jewels; China offering porcelain &amp; tea.</div>
                <div><strong>&#9711; Clue 3 (Right &amp; Sea):</strong> Mercury, porters with bales &amp; East Indiaman ship behind.</div>
              </div>
            </div>

            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrLeft}</div>
              <div style="font-size: 7.5pt; line-height: 1.28;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.7pt;">2. LISTEN &bull; Audio Guide A</div>
                <div style="font-weight: 700;">Scan QR (Male Historian &bull; ~30s)</div>
                <div style="font-size: 7.2pt; color: #334155;">Opens <em>Imperial Fantasy (1778)</em>.</div>
              </div>
            </div>

            <div style="border: 1.1px solid #000000; padding: 5.5px 8px; font-size: 7.4pt; line-height: 1.32; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">Commissioned Context (1778):</div>
              <div>Hung above East India Company directors’ meetings—turning armed tax collection (<strong>1765 Diwani</strong>) into a flattering myth of “willing gifts”.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Step 2 Notes (Painting A &bull; 1778): What 3 visual tricks make Britannia look superior &amp; Asia seem eager to hand over wealth?</div>
          ${renderRuledLines(9, false)}
          <div style="font-size: 8.3pt; font-weight: 900; margin: 4px 0 2px 0;">Step 3A &bull; Hidden Silences: What realities of Bengal taxes &amp; Company power does Roma leave completely outside this frame?</div>
          ${renderRuledLines(10, false)}
        </div>
      </div>
      ${renderFooterStrip(8, 'Sheet 4 Physical Centrefold (Left) • Follow across the staple to Bellary Famine Camp (1877) on Page 9.')}
    </div>
  </div>`;

  const page9 = `
  <div class="page page-container recto-page" id="page-9">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Right) &bull; Artwork B: 1877 &bull; Lived Colonial Reality</div>
            <h2 class="wb-h1" style="font-size: 12.5pt;">Look &rarr; Listen &rarr; Compare: Famine Relief at Bellary, Madras (1877)</h2>
          </div>
          <div class="wb-pill-box">Centrefold Steps 2 &amp; 3</div>
        </div>

        <div style="display: grid; grid-template-columns: 112mm 1fr; gap: 8px; margin-bottom: 5px; align-items: stretch;">
          <div style="border: 1.6px solid #000000; padding: 3.5px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
            <img src="${rightImg}" alt="The Famine in India — Distribution of Relief to the Sufferers at Bellary, Madras Presidency (1877)" style="width: 100%; height: 79mm; object-fit: contain; display: block;">
            <div style="font-size: 7.2pt; font-weight: 700; line-height: 1.24; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
              <strong>Illustrated London News</strong> (Signed &lsquo;Johnson&rsquo;, 1877 wood engraving), <em>Relief at Bellary, Madras Presidency</em> (Wellcome L0057038, PD)
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.3px solid #000000; padding: 6px 8px;">
              <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
                1. LOOK &bull; Circle &amp; Label 3 Clues On This Engraving
              </div>
              <div style="font-size: 7.6pt; line-height: 1.36;">
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 1 (Raised Step):</strong> Two British pith-helmeted officials towering with list &amp; rations.</div>
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 2 (Centre Below):</strong> Starving father cupping hands beside grain sacks &amp; thin child.</div>
                <div><strong>&#9711; Clue 3 (Right Crowd):</strong> Waiting mothers &amp; slumped families by thatched camp huts.</div>
              </div>
            </div>

            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrRight}</div>
              <div style="font-size: 7.5pt; line-height: 1.28;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.7pt;">2. LISTEN &bull; Audio Guide B</div>
                <div style="font-weight: 700;">Scan QR (Female Historian &bull; ~30s)</div>
                <div style="font-size: 7.2pt; color: #334155;">Opens <em>Bellary Famine (1877)</em>.</div>
              </div>
            </div>

            <div style="border: 1.1px solid #000000; padding: 5.5px 8px; font-size: 7.4pt; line-height: 1.32; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">Archival Context (1877):</div>
              <div>Published during the <strong>1876–78 Great Famines</strong>, when Viceroy Lytton refused price caps or halting wheat exports while around 10 million died.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Step 2 Notes (Engraving B &bull; 1877): How do posture, height &amp; food distribution show unequal colonial power?</div>
          ${renderRuledLines(9, false)}
          <div style="font-size: 8.3pt; font-weight: 900; margin: 4px 0 1px 0;">Step 3B &bull; ACROSS-THE-STAPLE COMPARE (1778 vs 1877): How does Bellary dismantle Roma’s painting of willing prosperity?</div>
          <div style="font-size: 7.6pt; font-style: italic; margin-bottom: 1.5px;">Compare: Who sits/stands above? &bull; What passes between hands? &bull; Whose reality was concealed in 1778?</div>
          ${renderRuledLines(10, false)}
        </div>
      </div>
      ${renderFooterStrip(9, 'Sheet 4 Physical Centrefold (Right) • Carry this 1778 vs 1877 contrast into Enquiries 4–5 (pp. 10–13).')}
    </div>
  </div>`;

  return page8 + page9;
}

// ============================================================================
// PAGES 14–15: SHARED EXTENDED ENQUIRY WRITE-UP SPREAD
// ============================================================================
function renderSharedExtendedWriteUpSpread() {
  const neutralConnectives =
    'There is strong evidence that... because... &bull; Crucially, this enabled... &bull; However, a counter-argument is... &bull; Without this factor, ... &bull; Overall, the decisive driver was...';

  const p14 = `
  <div class="page page-container verso-page" id="page-14">
    <div class="page-body-full" style="justify-content: flex-start;">
      <div>
        <div class="kew-header">
          <div style="flex: 1; min-width: 0;">
            <div class="kew-kicker">Shared Extended Enquiry Write-Up &bull; Part 1 of 2 (Teacher-Selected Enquiry)</div>
            <h2 class="wb-h1" style="font-size: 12.8pt;">Extended Enquiry Response (Evidence &amp; Argument)</h2>
          </div>
          <div class="kew-pill">Extended Write-Up &bull; p. 14</div>
        </div>

        <div style="padding: 3px 0 4px 0; margin-bottom: 3px; display: grid; grid-template-columns: 1.4fr 1fr; gap: 10px; font-size: 8.4pt; font-weight: 800;">
          <div>SELECTED ENQUIRY (1–5): ___________________________</div>
          <div>DATE: _________________________</div>
        </div>

        <div style="padding: 2px 0 3px 0; margin-bottom: 5px;">
          <div style="font-size: 8.2pt; font-weight: 900; text-transform: uppercase;">Write-Up Question (Copy From Your Chosen Right Page or Whiteboard):</div>
          ${renderRuledLines(2, false)}
        </div>

        <div class="kew-connectives" style="margin-bottom: 5px;">
          <strong>Analytical Connectives:</strong> ${neutralConnectives}
        </div>

        <div class="kew-col-legend">
          <div class="kew-col-margin-hdr">Para / Plan</div>
          <div class="kew-col-body-hdr">Extended Response &bull; Clear Claim, Evidence From Notes &amp; Historical Judgement</div>
        </div>
        ${renderRuledLines(26, true)}
      </div>

      <div style="margin-top: auto;">
        ${renderFooterStrip(14, 'Extended Enquiry Write-Up (Part 1) • Continue your argument onto facing Page 15.')}
      </div>
    </div>
  </div>`;

  const p15 = `
  <div class="page page-container recto-page" id="page-15">
    <div class="page-body-full" style="justify-content: flex-start;">
      <div>
        <div class="kew-header">
          <div style="flex: 1; min-width: 0;">
            <div class="kew-kicker">Shared Extended Enquiry Write-Up &bull; Part 2 of 2 (Continued)</div>
            <h2 class="wb-h1" style="font-size: 12.8pt;">Extended Enquiry Response (Weighing Factors &amp; Verdict)</h2>
          </div>
          <div class="kew-pill">Continued &bull; p. 15</div>
        </div>

        <div class="kew-col-legend">
          <div class="kew-col-margin-hdr">Para / Plan</div>
          <div class="kew-col-body-hdr">Continued Response &bull; Weighing Explanations &amp; Final Verdict</div>
        </div>
        ${renderRuledLines(30, true)}
      </div>

      <div style="margin-top: auto;">
        <div class="kew-selfcheck" style="border-top: none; padding-top: 4px;">
          <span>Self-Check: &#9744; Answered Exact Question</span>
          <span>&#9744; Specific Dates &amp; Facts From Notes</span>
          <span>&#9744; Explained Causal Links</span>
          <span>&#9744; Checked Key-Word Spelling</span>
        </div>
        ${renderFooterStrip(15, 'Extended Enquiry Write-Up (Part 2) • Log feedback & reading checks on Back Cover (p. 16).')}
      </div>
    </div>
  </div>`;

  return p14 + p15;
}

// ============================================================================
// PAGE 16: SHARED V3 KS3 EDITORIAL OUTSIDE BACK COVER
// ============================================================================
function renderEditorialDirtBackCover(configs) {
  return renderKs3EditorialBackCover({
    unitId: UNIT_ID,
    pageNum: 16,
    totalPages: TOTAL_PAGES,
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • 1783–1914',
    unitTitle: 'The Second British Empire',
    enquiries: configs.map((cfg, idx) => ({
      lessonIndex: idx,
      lessonNum: cfg.lessonNum,
      spreadLabel: `pp. ${cfg.basePage}–${cfg.basePage + 1}`,
    })),
    anchorDates: [
      { date: '1765', event: 'Treaty of Allahabad grants Company the Bengal Diwani' },
      { date: '1805', event: 'Battle of Trafalgar confirms British naval supremacy' },
      { date: '1834', event: 'Bentinck records Bengal cotton-weavers’ collapse' },
      { date: '1857–58', event: 'Indian Rebellion & start of direct Crown Raj' },
      { date: '1884–85', event: 'Berlin Conference sets European partition rules' },
      { date: '1892–1901', event: 'Naoroji enters Parliament & publishes Drain Theory' },
    ],
  });
}

// ============================================================================
// MASTER COMPILER (16 PAGES = 4 FOLDED A3 SHEETS)
// ============================================================================
function compileWorkbookHtml() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${UNIT_ID}.json`), 'utf8'));
  const configs = buildLessonConfigs();

  const coverImg1 = getBase64Image('/images/ks3_sbe/sbe_l1_s0_imperial_federation_map_1886.jpg');
  const coverImg2 = getBase64Image('/images/ks3_sbe/sbe_l3_b3_rani_of_jhansi_siege_1858.jpg');
  const localFontsCss = fs
    .readFileSync(path.join(ROOT_DIR, 'public', 'fonts', 'editorial-fonts.css'), 'utf8')
    .replace(/url\(\/fonts\//g, 'url(../../fonts/');

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>Pupil Workbook: The Second British Empire (1783–1914) | HistoryStep</title>
  <style>
    ${localFontsCss}
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    svg g { opacity: 1 !important; }
    html, body { margin: 0; padding: 0; background: #e2e8f0; color: #000000; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    @media print {
      html, body { background: #ffffff; }
      .page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }
    .page {
      width: 210mm;
      height: 297mm;
      background: #ffffff;
      margin: 0 auto;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
      display: flex;
      flex-direction: column;
    }
    .verso-page { padding: 7mm 9mm 7mm 6mm; }
    .recto-page { padding: 7mm 6mm 7mm 9mm; }
    .page-body-full { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; }

    .wb-header-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      border-bottom: 2px solid #000000;
      padding-bottom: 4px;
      margin-bottom: 5px;
    }
    .wb-kicker {
      font-size: 7.3pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: #000000;
    }
    .wb-h1 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 13.4pt;
      font-weight: 900;
      line-height: 1.1;
      margin: 1px 0 0 0;
      color: #000000;
    }
    .wb-pill-box {
      border: 1.2px solid #000000;
      padding: 2.5px 7px;
      font-size: 7.1pt;
      font-weight: 800;
      text-transform: uppercase;
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* STRICT UNIFORM 8.5MM BRITISH EXERCISE-BOOK PITCH */
    .cornell-row {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      display: flex;
      border-bottom: 0.85px solid #000000;
    }
    .cornell-row:last-child { border-bottom: none; }
    .cornell-cue-cell {
      width: 35mm;
      flex-shrink: 0;
      border-right: 1.4px solid #000000;
      padding: 1px 4px 0 0;
    }
    .cornell-note-cell {
      flex: 1;
      padding: 2px 4px 0 7px;
      display: flex;
      align-items: center;
    }
    .wb-ruled-stack {
      display: flex;
      flex-direction: column;
      border-top: none;
      margin-top: 1px;
    }
    .wb-ruled-line {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      border-bottom: 0.7px solid #000000;
    }
    td .wb-ruled-line:last-child,
    .boxed-lines .wb-ruled-line:last-child {
      border-bottom: none;
    }
    .page-footer-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 0.9px solid #000000;
      padding-top: 2px;
      margin-top: 2px;
      font-size: 6.8pt;
      line-height: 1.15;
      color: #000000;
      flex-shrink: 0;
    }
    .footer-quip { font-style: italic; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .footer-page-num { font-weight: 800; white-space: nowrap; font-size: 7pt; }
    ${getKs3CornellSpreadCss()}
    ${getKs3ExtendedWritingRectoCss()}
    ${getKs3EditorialBackCoverCss()}
  </style>
</head>
<body>`;

  // ==========================================================================
  // PAGE 1: FULL-COLOUR DUAL-PERSPECTIVE FRONT COVER (CORE KS3 EDITION)
  // ==========================================================================
  const coverDirRows = configs
    .map((cfg) => {
      const endP = cfg.basePage + 1;
      return `
      <tr style="border-bottom: 0.9px solid #cbd5e1;">
        <td data-cover-enq-cell style="padding: 3.5px 7px; border-right: 1px solid #cbd5e1;">
          <div data-cover-enq-title style="font-size: 8.8pt; font-weight: 900; color: #0f284e; line-height: 1.15;">
            Enquiry ${cfg.lessonNum}: ${esc(cfg.title)}
          </div>
          <div data-cover-enq-q style="font-size: 7.8pt; font-weight: 600; color: #334155; line-height: 1.18; margin-top: 1px;">
            ${esc(cfg.enquiry)}
          </div>
        </td>
        <td data-cover-enq-pages class="spec-chk-item" style="text-align: center; font-size: 8.2pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1; white-space: nowrap; padding: 2px 6px;">pp. ${cfg.basePage}–${endP}</td>
        <td data-cover-enq-chk style="text-align: center; border-right: 1px solid #cbd5e1;"><div style="width: 13px; height: 13px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
        <td data-cover-enq-chk style="text-align: center;"><div style="width: 13px; height: 13px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
      </tr>`;
    })
    .join('');

  const centrefoldDirRow = `
      <tr style="border-bottom: 0.9px solid #cbd5e1; height: 24px;">
        <td style="padding: 3.5px 7px; border-right: 1px solid #cbd5e1; background: #fff7ed;">
          <div style="font-size: 8.4pt; font-weight: 900; color: #9a3412; line-height: 1.15;">
            Centrefold Art Gallery &amp; Audio Tours (1778 vs 1877 Bellary)
          </div>
        </td>
        <td class="spec-chk-item" style="text-align: center; font-size: 8.2pt; font-weight: 800; color: #9a3412; border-right: 1px solid #cbd5e1; background: #fff7ed; white-space: nowrap; padding: 2px 6px;">pp. 8–9</td>
        <td style="text-align: center; border-right: 1px solid #cbd5e1; background: #fff7ed;"><div style="width: 13px; height: 13px; border: 1.5px solid #9a3412; border-radius: 2px; margin: 0 auto;"></div></td>
        <td style="text-align: center; background: #fff7ed;"><div style="width: 13px; height: 13px; border: 1.5px solid #9a3412; border-radius: 2px; margin: 0 auto;"></div></td>
      </tr>`;

  const writeUpDirRow = `
      <tr style="height: 24px;">
        <td style="padding: 3.5px 7px; border-right: 1px solid #cbd5e1; background: #f8fafc;">
          <div style="font-size: 8.4pt; font-weight: 900; color: #0f284e; line-height: 1.15;">
            Shared Extended Enquiry Write-Up Pages (Teacher-Selected Essay)
          </div>
        </td>
        <td class="spec-chk-item" style="text-align: center; font-size: 8.2pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1; background: #f8fafc; white-space: nowrap; padding: 2px 6px;">pp. 14–15</td>
        <td style="text-align: center; border-right: 1px solid #cbd5e1; background: #f8fafc; font-size: 8pt; font-weight: 800; color: #64748b;">&mdash;</td>
        <td style="text-align: center; background: #f8fafc; font-size: 8pt; font-weight: 800; color: #64748b;">&mdash;</td>
      </tr>`;

  html += `
  <div class="page page-container recto-page" id="page-1" style="padding: 5mm 6mm 5mm 9mm;">
    <div class="page-body-full" style="gap: 4px;">

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <div data-department-name="The History Department" style="font-family: 'Outfit', 'Inter', sans-serif; font-size: 9.2pt; font-weight: 800; color: #0f284e; text-transform: uppercase; letter-spacing: 0.6px;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep
        </div>
        <div style="font-family: 'JetBrains Mono', monospace; font-size: 7.6pt; font-weight: 800; color: #0f284e;">
          KEY STAGE 3 &bull; ERA DEPTH STUDY (1783–1914)
        </div>
      </div>

      <div style="border: 1.5px solid #0f284e; border-radius: 3.5px; background: #ffffff; display: grid; grid-template-columns: 2.1fr 1fr 1.2fr; flex-shrink: 0; font-size: 7.8pt; overflow: hidden;">
        <div style="padding: 4px 8px 6px 8px; border-right: 1.3px solid #0f284e; min-height: 11mm;">
          <strong style="color: #0f284e; text-transform: uppercase; font-size: 7.2pt;">Pupil Name:</strong>
        </div>
        <div style="padding: 4px 8px 6px 8px; border-right: 1.3px solid #0f284e; min-height: 11mm;">
          <strong style="color: #0f284e; text-transform: uppercase; font-size: 7.2pt;">Class:</strong>
        </div>
        <div style="padding: 4px 8px 6px 8px; min-height: 11mm;">
          <strong style="color: #0f284e; text-transform: uppercase; font-size: 7.2pt;">Teacher:</strong>
        </div>
      </div>

      <div style="text-align: center; flex-shrink: 0;">
        <div style="display: inline-block; background: #0f284e; color: #ffffff; font-family: 'JetBrains Mono', monospace; font-size: 7.5pt; font-weight: 800; padding: 1.5px 11px; border-radius: 3px; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 1px;">
          Core KS3 Edition &bull; Pupil Workbook &bull; 1783–1914
        </div>
        <h1 style="font-family: 'Outfit', 'Playfair Display', Georgia, serif; font-size: 19pt; line-height: 1.06; color: #0f284e; margin: 1px 0; font-weight: 800; letter-spacing: -0.2px;">
          The Second British Empire
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.6pt; font-style: italic; font-weight: 600; color: #334155;">
          Naval Power, De-industrialisation, 1857, The Scramble for Africa &amp; Imperial Legacy
        </div>
      </div>

      <div style="border: 1.6px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 74mm 1fr; height: 92mm;">
          <div style="border-right: 1.5px solid #0f284e; padding: 4px 5px; background: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; gap: 3px;">
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #0f284e; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">1. Imperial View: Crane Map (1886)</div>
              <img src="${coverImg1}" alt="Walter Crane Imperial Federation Map 1886" style="width: 100%; height: 35.5mm; object-fit: cover; object-position: center center; display: block; margin-top: 2px; border: 1px solid #0f284e;">
            </div>
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #9a3412; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">2. Resistance: Jhansi Siege (c.1858)</div>
              <img src="${coverImg2}" alt="Rani Lakshmibai leading troops against British forces at Jhansi" style="width: 100%; height: 35.5mm; object-fit: cover; object-position: center 20%; display: block; margin-top: 2px; border: 1px solid #9a3412;">
            </div>
          </div>

          <div data-cover-hero-right style="padding: 6px 10px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; min-height: 0; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 4px; flex-shrink: 0;">
                <span style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">Era Depth Overview</span>
                <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px;">1783–1914</span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.4pt; font-weight: 900; color: #0f284e; margin: 0 0 4px 0; line-height: 1.12;">
                Workshop of the World, or Age of Extraction?
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.4pt; line-height: 1.35; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(unitData.synopsis)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.4pt; line-height: 1.35; color: #1e293b; margin: 0;">
                Across five enquiries and a centrefold art comparison (1778 vs 1877), weigh imperial pride against resistance, colonial rule, and lived human experience.
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.5px solid #b91c1c; background: #f8fafc; padding: 4px 7px; font-size: 7.7pt; line-height: 1.24; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Big Question:</strong> <em>${esc(unitData.enquiry)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.5pt; color: #ffffff; padding: 2px 8px; background: #0f284e;">
          <span><strong>Cover Art:</strong> Walter Crane Map (BPL M8682, PD) &bull; Indian Gouache of Rani Lakshmibai (Wellcome p3kph46d, PD)</span>
          <span style="font-family: 'JetBrains Mono', monospace; font-weight: 800; color: #bfdbfe;">CLEARED ARCHIVES</span>
        </div>
      </div>

      <div data-cover-checklist-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; border-bottom: 1.2px solid #0f284e;">
              <th style="padding: 3.5px 7px; text-align: left; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                5 Enquiries &bull; 1783–1914
              </th>
              <th style="padding: 3.5px 6px; width: 66px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Spread</th>
              <th style="padding: 3.5px 4px; width: 44px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3.5px 4px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>${coverDirRows}${centrefoldDirRow}${writeUpDirRow}</tbody>
        </table>
      </div>

      ${renderFooterStrip(1, 'HistoryStep • Independent Educational Publication (1783–1914)')}
    </div>
  </div>`;

  // ==========================================================================
  // ENQUIRIES 1–3 (PAGES 2–7): LEFT LESSON NOTES + RIGHT CONTENT-LED TASK
  // ==========================================================================
  for (let i = 0; i < 3; i++) {
    html += renderSinglePageLessonNotes(configs[i]);
    html += renderThinkingTaskRectoPage(configs[i]);
  }

  // ==========================================================================
  // PAGES 8–9: PHYSICAL STAPLED CENTREFOLD (SHEET 4 — 1778 vs 1877 + QR TOURS)
  // ==========================================================================
  html += renderCentrefoldArtworksSpread();

  // ==========================================================================
  // ENQUIRIES 4–5 (PAGES 10–13): LEFT LESSON NOTES + RIGHT CONTENT-LED TASK
  // ==========================================================================
  for (let i = 3; i < 5; i++) {
    html += renderSinglePageLessonNotes(configs[i]);
    html += renderThinkingTaskRectoPage(configs[i]);
  }

  // ==========================================================================
  // PAGES 14–15: SHARED EXTENDED ENQUIRY WRITE-UP SPREAD
  // PAGE 16: SHARED V3 EDITORIAL OUTSIDE BACK COVER
  // ==========================================================================
  html += renderSharedExtendedWriteUpSpread();
  html += renderEditorialDirtBackCover(configs);

  html += `
  <script>
    ${getCoverAutoFitScript()}
    ${getKs3BackCoverCustomizerScript()}
    document.addEventListener('DOMContentLoaded', function () {
      if (typeof autoFitCoverTypography === 'function') autoFitCoverTypography();
    });
  </script>
</body>
</html>`;

  return { html, unitData, configs };
}

async function compileSecondBritishEmpireWorkbook() {
  const { html, configs } = compileWorkbookHtml();

  const outPublic = path.join(ROOT_DIR, 'public', 'units', UNIT_ID, 'pupil_workbook.html');
  const outUnits = path.join(ROOT_DIR, 'units', UNIT_ID, 'pupil_workbook.html');
  fs.mkdirSync(path.dirname(outPublic), { recursive: true });
  fs.mkdirSync(path.dirname(outUnits), { recursive: true });
  fs.writeFileSync(outPublic, html, 'utf8');
  fs.writeFileSync(outUnits, html, 'utf8');
  console.log(`[OK] Wrote ${TOTAL_PAGES}-page HTML Workbook to ${outPublic} & ${outUnits}`);

  const pdfUnit = path.join(ROOT_DIR, 'public', 'units', UNIT_ID, 'pupil_workbook.pdf');
  const pdfRoot = path.join(ROOT_DIR, 'public', 'pdfs', `${UNIT_ID}_pupil_workbook.pdf`);
  const pdfSub = path.join(ROOT_DIR, 'public', 'pdfs', UNIT_ID, `${UNIT_ID}_pupil_workbook.pdf`);
  fs.mkdirSync(path.dirname(pdfUnit), { recursive: true });
  fs.mkdirSync(path.dirname(pdfRoot), { recursive: true });
  fs.mkdirSync(path.dirname(pdfSub), { recursive: true });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    protocolTimeout: 600000,
    args: ['--allow-file-access-from-files', '--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 1280, deviceScaleFactor: 2 });
  await page.goto('file:///' + outPublic.replace(/\\/g, '/'), {
    waitUntil: 'networkidle0',
    timeout: 120000,
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    if (typeof autoFitCoverTypography === 'function') autoFitCoverTypography();
  });

  const metrics = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.page')).map((el, i) => {
      const lines = Array.from(el.querySelectorAll('.cornell-row, .wb-ruled-line'));
      const heights = lines.map((l) => Math.round(l.getBoundingClientRect().height * 10) / 10);
      const footer = el.querySelector('.page-footer-strip');
      const prevEl = footer ? footer.previousElementSibling : null;
      let footerGap = 0;
      if (footer && prevEl) {
        footerGap = Math.max(0, Math.round(footer.getBoundingClientRect().top - prevEl.getBoundingClientRect().bottom));
      }
      const utilPct = Math.round(((el.clientHeight - footerGap) / el.clientHeight) * 100);
      return {
        page: i + 1,
        clientH: el.clientHeight,
        scrollH: el.scrollHeight,
        overflow: Math.max(0, el.scrollHeight - el.clientHeight),
        footerGap,
        utilPct,
        lineCount: lines.length,
        minLinePx: heights.length ? Math.min(...heights) : null,
        maxLinePx: heights.length ? Math.max(...heights) : null,
      };
    });
  });

  console.log(`\n--- ${TOTAL_PAGES}-Page DOM Overflow, Utilization & Line-Spacing Audit ---`);
  let hasOverflow = false;
  for (const m of metrics) {
    const status = m.overflow > 0 ? `OVERFLOW +${m.overflow}px` : 'OK (0px)';
    const lineInfo = m.lineCount ? ` | lines=${m.lineCount} (${m.minLinePx}px–${m.maxLinePx}px)` : '';
    console.log(`  Page ${String(m.page).padStart(2, ' ')}: ${status} | util=${m.utilPct}% (gap=${m.footerGap}px)${lineInfo}`);
    if (m.overflow > 0) hasOverflow = true;
  }

  if (hasOverflow) {
    await browser.close();
    throw new Error('DOM overflow detected in one or more pages! Aborting PDF export.');
  }

  if (process.env.SCREENSHOT_DIR) {
    fs.mkdirSync(process.env.SCREENSHOT_DIR, { recursive: true });
    const pageEls = await page.$$('.page');
    const wanted = process.env.SCREENSHOT_PAGES
      ? new Set(process.env.SCREENSHOT_PAGES.split(',').map((n) => parseInt(n.trim(), 10)))
      : null;
    for (let idx = 0; idx < pageEls.length; idx++) {
      const pNum = idx + 1;
      if (!wanted || wanted.has(pNum)) {
        await pageEls[idx].screenshot({
          path: path.join(process.env.SCREENSHOT_DIR, `page_${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }
    console.log(`[OK] Rendered PNG screenshots to: ${process.env.SCREENSHOT_DIR}`);
  }

  await page.pdf({
    path: pdfRoot,
    format: 'A4',
    printBackground: true,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
  });
  await browser.close();

  const pdfParse = require('pdf-parse');
  const parsed = await pdfParse(fs.readFileSync(pdfRoot));
  if (parsed.numpages !== TOTAL_PAGES) {
    throw new Error(`Expected ${TOTAL_PAGES} Skia PDF pages, got ${parsed.numpages}`);
  }

  fs.copyFileSync(pdfRoot, pdfUnit);
  fs.copyFileSync(pdfRoot, pdfSub);
  console.log(`\n[SUCCESS] Verified ${TOTAL_PAGES}-page Skia PDF compiled cleanly to: ${pdfRoot} (+ unit/sub mirrors)`);

  const sliceLessons = configs.map((c) => ({
    lessonId: c.id,
    lessonNum: c.lessonNum,
    startPage: c.basePage,
    endPage: c.basePage + 1,
    title: c.fullTitle,
  }));
  await sliceWorkbookLessons({
    masterPdfPath: pdfRoot,
    unitId: UNIT_ID,
    titlePrefix: 'The Second British Empire (1783–1914)',
    lessons: sliceLessons,
  });
}

if (require.main === module) {
  compileSecondBritishEmpireWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileSecondBritishEmpireWorkbook,
  compileWorkbookHtml,
};
