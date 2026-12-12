/**
 * scripts/render_medieval_world_connected_workbook.cjs
 *
 * CORE KS3 EDITION PUPIL WORKBOOK (TIER 1 #2)
 * Unit: The Medieval World Connected: Baghdad, Silk Roads, Crusades & Mali (c. 900–1500)
 *
 * 16-Page Core KS3 Architecture:
 *  - Page 1 (Front Cover): Year-Neutral Full-Colour Dual-Perspective Archival Diptych
 *    pairing Arab Indian Ocean Dhow (al-Hariri Maqamat, 1237, BnF PD) with
 *    Mansa Musa on the Catalan Atlas (c. 1375, BnF PD) +
 *    Outfit 800 & JetBrains Mono masthead + Pupil/Class/Teacher compartments +
 *    Lora flush-top overview blurb + 6-Enquiry Directory + White-Label Department Target.
 *  - Pages 2–13 (6 Enquiries × 2 Facing Pages Each):
 *      * Left Verso (pp. 2, 4, 6, 8, 10, 12): Single-Page Lesson Notes & Key Words
 *        (pure #000000 monochrome, 5-Stage Roadmap [n.1]–[n.5],
 *        35mm Cues | Borderless 8.5mm Lines, Example [1.1] on p. 2 lines 1–3 only,
 *        + Tier-3 Key Words Checklist).
 *      * Right Recto (pp. 3, 5, 7, 9, 11, 13): Content-Led Monochrome Task + Partner Check +
 *        My Main Answer + Compact Extended Write-Up Prompt:
 *          - Enq 1 (p. 3):  3-City Comparison Matrix (Baghdad, Cairo, Córdoba)
 *          - Enq 2 (p. 5):  Concentric Shockwave Ripple Audit + Frankopan vs Hansen Contrast
 *          - Enq 3 (p. 7):  Causal Timeline Web (Wide Open Arrow Space) & What If Check
 *          - Enq 4 (p. 9):  Historians’ Debate Audit (Runciman vs Cobb) & Factor Weighting Bar
 *          - Enq 5 (p. 11): Primary Extract Margin Audit (Al-Umari + Ibn Battuta & Catalan Atlas)
 *          - Enq 6 (p. 13): Integrated d3-geo Afro-Eurasia Map + Significance Matrix
 *  - Pages 14–15: Shared Extended Enquiry Write-Up Spread (26mm Margin, 8.5mm Lines).
 *  - Page 16: Shared v3 KS3 Editorial Outside Back Cover (`render_ks3_editorial_back_cover.cjs`).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { loadCanonicalUnitLessons, applyCanonicalStageOverrides } = require('./components/canonical_stage_loader.cjs');
const { getCoverAutoFitScript } = require('./components/render_standard_cover.cjs');
const { renderVersoLessonQr } = require('./components/render_verso_lesson_qr.cjs');
const { getKs3CornellSpreadCss } = require('./components/render_ks3_cornell_spread.cjs');
const {
  getKs3ExtendedWritingRectoCss,
} = require('./components/render_ks3_extended_writing_recto.cjs');
const {
  getKs3EditorialBackCoverCss,
  getKs3BackCoverCustomizerScript,
  renderKs3EditorialBackCover,
} = require('./components/render_ks3_editorial_back_cover.cjs');
const { sliceWorkbookLessons } = require('./lib/slice_workbook_lessons.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const UNIT_ID = 'medieval_world_connected';
const TOTAL_PAGES = 16;
const HUB_BASE = 'https://historystep.co.uk';

function getLessonBasePage(idx) {
  return 2 + idx * 2;
}

const ENQUIRY1_WORKED_STAGE1_MODEL = [
  {
    cue: 'Example [1.1] Baghdad',
    note: 'After 900 governors kept tax silver; Buyids took army power 945',
  },
  {
    cue: 'Did learning collapse?',
    note: 'No — 100+ paper booksellers; mosques & rulers still paid scholars',
  },
  {
    cue: 'Key shared link?',
    note: 'Shared Arabic tongue + cheap rag paper outlasted single rule',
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
    path.join(ROOT_DIR, 'public', 'images', UNIT_ID, path.basename(clean)),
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
    <div style="display: flex; flex-direction: column; gap: 4px; margin-top: 2px;">
      ${
        r.evidentialFilter
          ? `<div style="padding: 6px 0 1px 0; font-size: 8.5pt; line-height: 1.32;">
               <strong>${esc(r.evidentialFilter.split(':')[0])}:</strong> ${esc(r.evidentialFilter.split(':').slice(1).join(':').trim())}
             </div>`
          : ''
      }
      ${
        r.partnerCheck
          ? `<div style="border-left: 3px solid #000000; padding: 2px 8px; font-size: 8.5pt; font-weight: 700; line-height: 1.3;">
               ${esc(r.partnerCheck)}
             </div>`
          : ''
      }
      <div style="padding: 3px 0 0 0;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; font-weight: 900; line-height: 1.26; color: #000000; margin-bottom: 1px;">
          ${esc(mainAnsText)}
        </div>
        ${renderRuledLines(synthesisLines, false)}
      </div>
    </div>
    <div style="margin-top: auto; border: 1.2px solid #000000; background: #f8fafc; padding: 4px 7px; display: flex; align-items: baseline; gap: 7px;">
      <span style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px; white-space: nowrap;">Extended Write-Up:</span>
      <span class="recto-task-stem" style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 900; line-height: 1.22; color: #000000;">${esc(writeUpQ)}</span>
    </div>`;
}

function buildLessonConfigs() {
  const rawLessons = loadCanonicalUnitLessons(UNIT_ID).slice(0, 6);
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
// SINGLE-PAGE LESSON NOTES VERSO (pp. 2, 4, 6, 8, 10, 12) — PURE #000000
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
              <span class="kc-kicker-meta">Key Stage 3 History &bull; The Medieval World Connected (c. 900–1500)</span>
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
// CONTENT-LED 8-FAMILY MONOCHROME TASKS (RECTO: pp. 3, 5, 7, 9, 11, 13)
// ============================================================================
function renderThinkingLabBody(cfg) {
  const r = cfg.recto || {};
  const arch = r.archetype;

  // Enq 1: regime_comparison_matrix (3-City Comparison Matrix)
  if (arch === 'regime_comparison_matrix') {
    const cols = r.columns || ['Dimension', 'Abbasid Baghdad', 'Fatimid Cairo (969+)', 'Umayyad Córdoba (929–1031)'];
    const rows = r.rows || [];
    return `
      <div style="padding: 2px 0 4px 0; margin-bottom: 3px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.2px solid #000000; padding-bottom: 3px; margin-bottom: 4px;">
          Step 1 &bull; Complete the 3-City Matrix From Your Notes ([1.1], [1.2], [1.3–1.5])
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 8.4pt; line-height: 1.3;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.4px solid #000000;">
              <th style="padding: 3.5px 5px; text-align: left; width: 28mm; border-right: 1px solid #000000;">${esc(cols[0])}</th>
              <th style="padding: 3.5px 5px; text-align: left; border-right: 1px solid #000000;">${esc(cols[1])}</th>
              <th style="padding: 3.5px 5px; text-align: left; border-right: 1px solid #000000;">${esc(cols[2])}</th>
              <th style="padding: 3.5px 5px; text-align: left;">${esc(cols[3])}</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row, rIdx) => `
              <tr style="${rIdx < rows.length - 1 ? 'border-bottom: 1px solid #000000;' : ''}">
                <td style="padding: 4px 5px; font-weight: 900; border-right: 1px solid #000000; vertical-align: top;">${esc(row.label)}</td>
                <td style="padding: 4px 5px; border-right: 1px solid #000000; vertical-align: top; height: 24mm;">${row.c1 ? `<strong>Example:</strong> ${esc(row.c1)}` : ''}</td>
                <td style="padding: 4px 5px; border-right: 1px solid #000000; vertical-align: top; height: 24mm;">${row.c2 ? `<strong>Example:</strong> ${esc(row.c2)}` : ''}</td>
                <td style="padding: 4px 5px; vertical-align: top; height: 24mm;">${row.c3 ? `<strong>Example:</strong> ${esc(row.c3)}` : ''}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="border-top: 1.4px solid #000000; padding: 5px 0 2px 0; margin-bottom: 4px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">
          Step 2 &bull; Test the Claim: &ldquo;Political Rivalry Ended Learning and Trade Across Islamic Cities.&rdquo;
        </div>
        <div style="font-size: 8.5pt; font-weight: 600; line-height: 1.32; margin-bottom: 2px;">
          Tick one verdict &amp; justify with 1 sharp difference (power, libraries, or faiths) + 1 shared link connecting all three cities:
          <div style="margin-top: 2px;"><strong>&#9744; Mostly True &nbsp;&nbsp; &#9744; Partly True &nbsp;&nbsp; &#9744; Misleading</strong></div>
        </div>
        ${renderRuledLines(5, false)}
      </div>
      ${renderTransferFooter(r, cfg, 6)}`;
  }

  // Enq 2: consequence_shockwave_audit
  if (arch === 'consequence_shockwave_audit') {
    const rings = r.rings || [];
    const pairs = r.intendedVsUnintended || [];
    return `
      <div style="padding: 2px 0 4px 0; margin-bottom: 4px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 5px;">
          Step 1 &bull; Concentric Shockwave Ripples (Log Relays, Sea Links &amp; Unintended Shocks From [2.1]–[2.5])
        </div>
        <div style="display: grid; grid-template-columns: 58mm 1fr; gap: 8px; align-items: center;">
          <div>
            <svg viewBox="0 0 210 210" style="width: 56mm; height: auto; display: block; margin: 0 auto;">
              <circle cx="105" cy="105" r="98" fill="#ffffff" stroke="#000000" stroke-width="1.3" stroke-dasharray="4 3"/>
              <circle cx="105" cy="105" r="65" fill="#f8fafc" stroke="#000000" stroke-width="1.5"/>
              <circle cx="105" cy="105" r="32" fill="#000000"/>
              <text x="105" y="102" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.4" font-weight="900" fill="#ffffff">c. 900–1350</text>
              <text x="105" y="113" text-anchor="middle" font-family="Inter, sans-serif" font-size="6.1" font-weight="700" fill="#ffffff">AFRO-EURASIA</text>
              <text x="105" y="61" text-anchor="middle" font-family="Inter, sans-serif" font-size="5.4" font-weight="900" fill="#000000">RING 1: RELAYS &amp; SEAS</text>
              <text x="105" y="27" text-anchor="middle" font-family="Inter, sans-serif" font-size="6.1" font-weight="900" fill="#000000">RING 2: IDEAS &amp; ENVOYS</text>
              <text x="105" y="188" text-anchor="middle" font-family="Inter, sans-serif" font-size="6.2" font-weight="800" fill="#000000">RING 3: 1258 &amp; 1340s</text>
            </svg>
          </div>
          <div style="display: flex; flex-direction: column; gap: 4.5px;">
            ${rings
              .map(
                (rg) => `
              <div style="padding: 2px 0;">
                <div style="font-size: 8.4pt; font-weight: 900;">${esc(rg.ring)}</div>
                <div style="font-size: 7.9pt; font-weight: 600; margin-bottom: 1px;">${esc(rg.prompt)}</div>
                ${renderRuledLines(2, false)}
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
      <div style="padding: 6px 0 4px 0; margin-bottom: 4px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
          Step 2 &bull; Historians’ Contrast: Should We Keep the Name &ldquo;Silk Road&rdquo;? (Compare Both Views From Notes)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          ${pairs
            .map(
              (pr, pIdx) => `
            <div style="${pIdx === 0 ? 'border-right: 1.2px solid #000000; padding-right: 10px;' : ''}">
              <div style="font-size: 8.4pt; font-weight: 900;">${esc(pr.label)}</div>
              <div style="font-size: 7.9pt; font-weight: 600; margin-bottom: 1px;">${esc(pr.note)}</div>
              ${renderRuledLines(6, false)}
            </div>`,
            )
            .join('')}
        </div>
      </div>
      ${renderTransferFooter(r, cfg, 6)}`;
  }

  // Enq 3: chronological_causal_web
  if (arch === 'chronological_causal_web') {
    const bands = r.timeBands || [];
    return `
      <div style="padding: 2px 0 4px 0; margin-bottom: 4px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 3px; margin-bottom: 6px;">
          Step 1 &bull; Draw Labelled Arrows Between Bands (solid = Faith, dashed = Politics, dotted = Fear &amp; Violence)
        </div>
        <div style="display: flex; flex-direction: column; gap: 20mm; padding: 3px 0;">
          ${bands
            .map(
              (b) => `
            <div>
              <div style="font-size: 8.2pt; font-weight: 900; text-transform: uppercase; margin-bottom: 3px; letter-spacing: 0.25px;">${esc(b.period)}</div>
              <div style="display: grid; grid-template-columns: repeat(${(b.boxes || []).length}, 1fr); gap: 8px;">
                ${(b.boxes || [])
                  .map(
                    (bx) => `
                  <div style="border: 1.5px solid #000000; background: #ffffff; padding: 5px 6px; font-size: 8.4pt; font-weight: 800; text-align: center; min-height: 11.5mm; display: flex; align-items: center; justify-content: center;">
                    ${esc(bx)}
                  </div>`,
                  )
                  .join('')}
              </div>
            </div>`,
            )
            .join('')}
        </div>
        <div style="font-size: 8.0pt; font-weight: 700; line-height: 1.3; margin-top: 7px; border-top: 0.9px dashed #64748b; padding-top: 4px;">
          Arrow Guide: Use the wide open spaces above to draw arrows between boxes and write exact verbs (<em>triggered, promised, fractured, broke</em>) explaining how 1095 brought salvation to some and catastrophe to others.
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

  // Enq 4: historian_extract_audit
  if (arch === 'historian_extract_audit') {
    const ex = r.extracts || [];
    const exA = ex[0] || {};
    const exB = ex[1] || {};
    return `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 3px;">
        ${ex
          .map(
            (item) => `
          <div style="border: 1.4px solid #000000; border-top: 3.5px solid #000000; padding: 4px 7px; display: flex; flex-direction: column;">
            <div style="font-size: 8.2pt; font-weight: 900; text-transform: uppercase; margin-bottom: 1.5px;">${esc(item.label)}</div>
            <div style="font-size: 7.8pt; font-weight: 700; margin-bottom: 2.5px;">${esc(item.author)}</div>
            <div style="font-size: 8.4pt; line-height: 1.34; color: #000000;">${esc(item.quote)}</div>
          </div>`,
          )
          .join('')}
      </div>
      <div style="padding: 2px 0 4px 0; margin-bottom: 3px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
          Step 1 &bull; Claim, Tone &amp; Omitted-Evidence Audit (Complete Both Columns)
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 8.4pt;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #000000;">
              <th style="padding: 3px 5px; text-align: left; width: 35mm; border-right: 1px solid #000000;">Audit Lens</th>
              <th style="padding: 3px 5px; text-align: left; border-right: 1px solid #000000;">${esc(exA.label || 'Traditional View (1950s)')}</th>
              <th style="padding: 3px 5px; text-align: left;">${esc(exB.label || 'Modern View (2014)')}</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid #000000;">
              <td style="padding: 4px 5px; font-weight: 800; border-right: 1px solid #000000; vertical-align: top;">Core Claim &amp; Tone Words</td>
              <td style="padding: 2px 5px 3px 5px; border-right: 1px solid #000000; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
              <td style="padding: 2px 5px 3px 5px; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
            </tr>
            <tr style="border-bottom: 1px solid #000000;">
              <td style="padding: 4px 5px; font-weight: 800; border-right: 1px solid #000000; vertical-align: top;">Evidence Highlighted</td>
              <td style="padding: 2px 5px 3px 5px; border-right: 1px solid #000000; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
              <td style="padding: 2px 5px 3px 5px; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 5px; font-weight: 800; border-right: 1px solid #000000; vertical-align: top;">1099–1291 Evidence Left Out</td>
              <td style="padding: 2px 5px 3px 5px; border-right: 1px solid #000000; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
              <td style="padding: 2px 5px 3px 5px; vertical-align: bottom;">${renderRuledLines(2, false)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style="border-top: 1.4px solid #000000; padding: 5px 0 2px 0; margin-bottom: 4px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; margin-bottom: 3px;">
          Step 2 &bull; Dual-Lens Factor Weighting Bar (Shade What Each Historian Emphasised, Then Explain Why)
        </div>
        <div style="display: grid; grid-template-columns: 35mm 1fr; gap: 3px; align-items: center; font-size: 8.3pt; font-weight: 800; margin-bottom: 3px;">
          <span>Traditional Focus:</span>
          <div style="border: 1.1px solid #000000; height: 6.8mm; display: grid; grid-template-columns: repeat(3, 1fr);">
            <div style="border-right: 1px solid #000000; padding: 1.5px 5px; display: flex; align-items: center;">Holy War Zeal</div>
            <div style="border-right: 1px solid #000000; padding: 1.5px 5px; display: flex; align-items: center;">East–West Clash</div>
            <div style="padding: 1.5px 5px; display: flex; align-items: center;">Knightly Battles</div>
          </div>
          <span>Modern Focus:</span>
          <div style="border: 1.1px solid #000000; height: 6.8mm; display: grid; grid-template-columns: repeat(3, 1fr);">
            <div style="border-right: 1px solid #000000; padding: 1.5px 5px; display: flex; align-items: center;">Muslim Rivals First</div>
            <div style="border-right: 1px solid #000000; padding: 1.5px 5px; display: flex; align-items: center;">Hudna &amp; Trade</div>
            <div style="padding: 1.5px 5px; display: flex; align-items: center;">Arabic Customs</div>
          </div>
        </div>
        <div style="font-size: 8.5pt; font-weight: 700; margin-bottom: 2px;">
          Why did 1950s writers and modern historians judge life in Outremer so differently?
        </div>
        ${renderRuledLines(4, false)}
      </div>
      ${renderTransferFooter(r, cfg, 5)}`;
  }

  // Enq 5: primary_extract_margin_audit
  if (arch === 'primary_extract_margin_audit') {
    const ex = r.extracts || [];
    const step1 = ex[0] || {};
    const step2 = ex[1] || {};
    const step2Img = step2.image ? getBase64Image(step2.image) : '';
    const step1Lines = (step1.lines || []).map((ln) => `<div>${esc(ln)}</div>`).join('');
    return `
      <div style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 4px;">
        <div style="padding: 2px 0 3px 0;">
          <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 5px;">
            Step 1 &bull; ${esc(step1.label || '')}
          </div>
          <div style="border-left: 2.5px solid #000000; padding: 2px 0 2px 8px; font-family: 'Lora', Georgia, serif; font-size: 9.0pt; line-height: 1.44; font-weight: 500; margin-bottom: 3px;">
            ${step1Lines}
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 700; margin-bottom: 4px;">
            Ibn Fadlallah al-Umari, Masalik al-Absar (Cairo, 1337–1338) &bull; Compiling 1324 Eyewitness Accounts
          </div>
          <div style="font-size: 8.5pt; font-weight: 800; line-height: 1.3; margin-bottom: 1px;">${esc(step1.marginPrompt || '')}</div>
          ${renderRuledLines(3, false)}
        </div>

        <div style="padding: 5px 0 3px 0;">
          <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 5px;">
            Step 2 &bull; ${esc(step2.label || '')}
          </div>
          <div style="display: grid; grid-template-columns: 58mm 1fr; gap: 10px; align-items: start;">
            <div>
              ${step2Img ? `<img src="${step2Img}" alt="Detail of Mansa Musa enthroned on the Catalan Atlas, c. 1375" style="width: 100%; height: auto; max-height: 46mm; object-fit: contain; display: block; border: 1px solid #000000; background: #ffffff;">` : ''}
              <div style="font-size: 7.5pt; font-weight: 600; line-height: 1.26; margin-top: 3px;">
                ${esc(step2.caption || '')}
              </div>
            </div>
            <div>
              <div style="font-size: 8.5pt; font-weight: 800; line-height: 1.3; margin-bottom: 2px;">${esc(step2.marginPrompt || '')}</div>
              ${renderRuledLines(5, false)}
            </div>
          </div>
        </div>
      </div>

      <div style="padding: 5px 0 2px 0; margin-bottom: 4px;">
        <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px;">
          Step 3 &bull; Corroborate Beyond Gold (Sundiata’s Griots, Banco Masons &amp; Timbuktu Libraries)
        </div>
        <div style="font-size: 8.5pt; font-weight: 600; line-height: 1.3; margin-bottom: 1px;">
          List two West African proofs from [5.1] and [5.4–5.5] showing Mali’s strength did not depend solely on the 1324 Cairo trip:
        </div>
        ${renderRuledLines(4, false)}
      </div>
      ${renderTransferFooter(r, cfg, 5)}`;
  }

  // Enq 6: d3_geo_significance_matrix
  const mapSvg = getInlineSvg(r.svg_url || '/images/medieval_world_connected/maps/mwc_enq6_connected_worlds_mono.svg');
  const sigRows = r.significanceRows || [];
  return `
    <div style="padding: 2px 0 4px 0; margin-bottom: 3px;">
      <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; margin-bottom: 3px;">
        Step 1 &bull; Pre-1500 Connected Afro-Eurasia Map (Trace Gold, Salt, Celadon &amp; Embassy Routes From [6.1]–[6.4])
      </div>
      <div style="width: 100%; overflow: hidden;">
        <div style="width: 100%; max-height: 75mm; display: flex; justify-content: center;">
          ${mapSvg.replace('<svg ', '<svg style="width: 100%; height: 74mm; display: block;" ')}
        </div>
      </div>
    </div>
    <div style="padding: 5px 0 2px 0; margin-bottom: 4px;">
      <div style="font-size: 8.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 2px;">
        Step 2 &bull; Significance Grid (Score Trade Reach, Rule &amp; Craft 1–3 With Proof)
      </div>
      <table style="width: 100%; border-collapse: collapse; font-size: 8.4pt;">
        <tbody>
          ${sigRows
            .map(
              (sr, srIdx) => `
            <tr style="${srIdx < sigRows.length - 1 ? 'border-bottom: 1px solid #000000;' : ''}">
              <td style="padding: 4px 5px 4px 0; width: 54mm; font-weight: 900; border-right: 1px solid #000000; vertical-align: top;">
                <div>${esc(sr.criterion)}</div>
                <div style="font-weight: 600; font-size: 7.9pt; margin-top: 2px; line-height: 1.28;">${esc(sr.prompt)}</div>
              </td>
              <td style="padding: 1px 0 0 8px; vertical-align: bottom;">${renderRuledLines(3, false)}</td>
            </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>
    ${renderTransferFooter(r, cfg, 6)}`;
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
          <h2 class="wb-h1" style="font-size: 12.2pt;">${esc(r.title || cfg.title)}</h2>
          ${r.cornellBridge ? `<div style="font-size: 8.3pt; font-weight: 600; line-height: 1.3; margin-top: 2px;"><strong>From Your Notes (p. ${cfg.basePage}):</strong> ${esc(r.cornellBridge)}</div>` : ''}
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
          <div>SELECTED ENQUIRY (1–6): ___________________________</div>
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

function renderEditorialBackCover(configs) {
  return renderKs3EditorialBackCover({
    unitId: UNIT_ID,
    pageNum: 16,
    totalPages: TOTAL_PAGES,
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • c. 900–1500',
    unitTitle: 'The Medieval World Connected',
    enquiries: configs.map((cfg, idx) => ({
      lessonIndex: idx,
      lessonNum: cfg.lessonNum,
      spreadLabel: `pp. ${cfg.basePage}–${cfg.basePage + 1}`,
    })),
    anchorDates: [
      { date: 'c. 929–969', event: 'Umayyad Córdoba & Fatimid Cairo rise beside Baghdad in shared Arabic science' },
      { date: '1095–1099', event: 'Clermont call, 1096 Rhineland pogroms & 1099 Siege of Jerusalem' },
      { date: '1154 & 1258', event: 'Al-Idrisi draws world chart; Mongols sack Baghdad yet enforce Pax Mongolica' },
      { date: '1187–1250', event: 'Hattin, Richard–Saladin 1192 Jaffa truce & Sultan Shajar al-Durr’s Mamluks' },
      { date: '1324–1375', event: 'Mansa Musa’s Cairo Hajj, Djinguereber Mosque & Catalan Atlas gold plate' },
      { date: 'c. 1464–1493', event: 'Songhai river fleet, Benin’s Gwato–Lisbon embassy & Askia Muhammad' },
    ],
  });
}

function compileWorkbookHtml() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${UNIT_ID}.json`), 'utf8'));
  const configs = buildLessonConfigs();

  const coverImg1 = getBase64Image('/images/medieval_world_connected/l02_banner_maqamat_dhow_ship.jpg');
  const coverImg2 = getBase64Image('/images/medieval_world_connected/l05_src_e_catalan_musa_detail.jpg');
  const localFontsCss = fs
    .readFileSync(path.join(ROOT_DIR, 'public', 'fonts', 'editorial-fonts.css'), 'utf8')
    .replace(/url\(\/fonts\//g, 'url(../../fonts/');

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>Pupil Workbook: The Medieval World Connected (c. 900–1500) | HistoryStep</title>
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
  // PAGE 1: YEAR-NEUTRAL DUAL-PERSPECTIVE COLOUR FRONT COVER
  // ==========================================================================
  const coverDirRows = configs
    .map((cfg) => {
      const endP = cfg.basePage + 1;
      return `
      <tr style="border-bottom: 0.9px solid #cbd5e1;">
        <td data-cover-enq-cell style="padding: 3.5px 7px; border-right: 1px solid #cbd5e1;">
          <div data-cover-enq-title style="font-size: 8.8pt; font-weight: 900; color: #163a5f; line-height: 1.15;">
            Enquiry ${cfg.lessonNum}: ${esc(cfg.title)}
          </div>
          <div data-cover-enq-q style="font-size: 7.8pt; font-weight: 600; color: #334155; line-height: 1.18; margin-top: 1px;">
            ${esc(cfg.enquiry)}
          </div>
        </td>
        <td data-cover-enq-pages class="spec-chk-item" style="text-align: center; font-size: 8.2pt; font-weight: 800; color: #163a5f; border-right: 1px solid #cbd5e1; white-space: nowrap; padding: 2px 6px;">pp. ${cfg.basePage}–${endP}</td>
        <td data-cover-enq-chk style="text-align: center; border-right: 1px solid #cbd5e1;"><div style="width: 13px; height: 13px; border: 1.5px solid #163a5f; border-radius: 2px; margin: 0 auto;"></div></td>
        <td data-cover-enq-chk style="text-align: center;"><div style="width: 13px; height: 13px; border: 1.5px solid #163a5f; border-radius: 2px; margin: 0 auto;"></div></td>
      </tr>`;
    })
    .join('');

  const writeUpDirRow = `
      <tr style="height: 24px;">
        <td style="padding: 4px 7px; border-right: 1px solid #cbd5e1; background: #f8fafc;">
          <div style="font-size: 8.4pt; font-weight: 900; color: #163a5f; line-height: 1.15;">
            Shared Extended Enquiry Write-Up Pages (Teacher-Selected Essay)
          </div>
        </td>
        <td class="spec-chk-item" style="text-align: center; font-size: 8.2pt; font-weight: 800; color: #163a5f; border-right: 1px solid #cbd5e1; background: #f8fafc; white-space: nowrap; padding: 2px 6px;">pp. 14–15</td>
        <td style="text-align: center; border-right: 1px solid #cbd5e1; background: #f8fafc; font-size: 8pt; font-weight: 800; color: #64748b;">&mdash;</td>
        <td style="text-align: center; background: #f8fafc; font-size: 8pt; font-weight: 800; color: #64748b;">&mdash;</td>
      </tr>`;

  html += `
  <div class="page page-container recto-page" id="page-1" style="padding: 5mm 6mm 5mm 9mm;">
    <div class="page-body-full" style="gap: 4px;">

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #163a5f; padding-bottom: 3px; flex-shrink: 0;">
        <div data-department-name="The History Department" style="font-family: 'Outfit', 'Inter', sans-serif; font-size: 9.2pt; font-weight: 800; color: #163a5f; text-transform: uppercase; letter-spacing: 0.6px;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep
        </div>
        <div style="font-family: 'JetBrains Mono', monospace; font-size: 7.6pt; font-weight: 800; color: #163a5f;">
          KEY STAGE 3 &bull; ERA DEPTH STUDY (c. 900–1500)
        </div>
      </div>

      <div style="border: 1.5px solid #163a5f; border-radius: 3.5px; background: #ffffff; display: grid; grid-template-columns: 2.1fr 1fr 1.2fr; flex-shrink: 0; font-size: 7.8pt; overflow: hidden;">
        <div style="padding: 4px 8px 6px 8px; border-right: 1.3px solid #163a5f; min-height: 11mm;">
          <strong style="color: #163a5f; text-transform: uppercase; font-size: 7.2pt;">Pupil Name:</strong>
        </div>
        <div style="padding: 4px 8px 6px 8px; border-right: 1.3px solid #163a5f; min-height: 11mm;">
          <strong style="color: #163a5f; text-transform: uppercase; font-size: 7.2pt;">Class:</strong>
        </div>
        <div style="padding: 4px 8px 6px 8px; min-height: 11mm;">
          <strong style="color: #163a5f; text-transform: uppercase; font-size: 7.2pt;">Teacher:</strong>
        </div>
      </div>

      <div style="text-align: center; flex-shrink: 0;">
        <div style="display: inline-block; background: #163a5f; color: #ffffff; font-family: 'JetBrains Mono', monospace; font-size: 7.5pt; font-weight: 800; padding: 1.5px 11px; border-radius: 3px; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 1px;">
          Core KS3 Edition &bull; Pupil Workbook &bull; c. 900–1500
        </div>
        <h1 style="font-family: 'Outfit', 'Playfair Display', Georgia, serif; font-size: 20pt; line-height: 1.06; color: #163a5f; margin: 1px 0; font-weight: 800; letter-spacing: -0.2px;">
          The Medieval World Connected
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.5pt; font-style: italic; font-weight: 600; color: #334155;">
          Baghdad, Cairo &amp; C&oacute;rdoba &bull; Silk Roads &amp; Monsoon Seas &bull; Crusades &amp; Outremer &bull; Mali, Songhai, Benin &amp; Great Zimbabwe
        </div>
      </div>

      <div style="border: 1.6px solid #163a5f; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 74mm 1fr; height: 92mm;">
          <div style="border-right: 1.5px solid #163a5f; padding: 4px 5px; background: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; gap: 3px;">
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #163a5f; color: #ffffff; font-size: 7.55pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">1. Arab Ocean Dhow (1237)</div>
              <img src="${coverImg1}" alt="Arab merchant dhow sailing ship from al-Hariri Maqamat manuscript, 1237" style="width: 100%; height: 35.5mm; object-fit: cover; object-position: center 42%; display: block; margin-top: 2px; border: 1px solid #163a5f;">
            </div>
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #9a5b13; color: #ffffff; font-size: 7.55pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">2. Mansa Musa, Mali (c. 1375)</div>
              <img src="${coverImg2}" alt="Mansa Musa crowned with gold orb in the Catalan Atlas, c. 1375" style="width: 100%; height: 35.5mm; object-fit: cover; object-position: center 26%; display: block; margin-top: 2px; border: 1px solid #9a5b13;">
            </div>
          </div>

          <div data-cover-hero-right style="padding: 6px 10px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; min-height: 0; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 4px; flex-shrink: 0;">
                <span style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #163a5f;">Era Depth Overview</span>
                <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5pt; font-weight: 800; color: #163a5f; background: #f1f5f9; padding: 1px 6px;">c. 900–1500</span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.4pt; font-weight: 900; color: #163a5f; margin: 0 0 4px 0; line-height: 1.12;">
                Was Medieval Europe Really the Centre of the World?
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.4pt; line-height: 1.35; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(unitData.synopsis)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.4pt; line-height: 1.35; color: #1e293b; margin: 0;">
                Across six enquiries, you will test chronicles against Cairo Genizah letters, world maps, Timbuktu manuscripts, Kilwa coins, and Benin brasses.
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.5px solid #9a5b13; background: #f8fafc; padding: 4px 7px; font-size: 7.7pt; line-height: 1.24; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #9a5b13; text-transform: uppercase;">Big Question:</strong> <em>${esc(unitData.enquiry)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.55pt; color: #ffffff; padding: 2px 8px; background: #163a5f;">
          <span><strong>Cover Art:</strong> Arab Dhow, Maqamat (1237, BnF PD) &bull; Mansa Musa, Catalan Atlas (c. 1375, BnF PD)</span>
          <span style="font-family: 'JetBrains Mono', monospace; font-weight: 800; color: #bfdbfe;">CLEARED ARCHIVES</span>
        </div>
      </div>

      <div data-cover-checklist-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.5px solid #163a5f; border-radius: 4px; overflow: hidden;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #163a5f; color: #ffffff; border-bottom: 1.2px solid #163a5f;">
              <th style="padding: 3.5px 7px; text-align: left; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                6 Enquiries &bull; c. 900–1500
              </th>
              <th style="padding: 3.5px 6px; width: 66px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Spread</th>
              <th style="padding: 3.5px 4px; width: 44px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3.5px 4px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>${coverDirRows}${writeUpDirRow}</tbody>
        </table>
      </div>

      ${renderFooterStrip(1, 'HistoryStep • Independent Educational Publication (c. 900–1500)')}
    </div>
  </div>`;

  // ==========================================================================
  // PAGES 2–13: 6 ENQUIRIES × 2 FACING PAGES (LEFT NOTES + RIGHT THINKING TASK)
  // ==========================================================================
  for (let i = 0; i < 6; i++) {
    html += renderSinglePageLessonNotes(configs[i]);
    html += renderThinkingTaskRectoPage(configs[i]);
  }

  // ==========================================================================
  // PAGES 14–15: SHARED EXTENDED ENQUIRY WRITE-UP SPREAD
  // PAGE 16: EDITORIAL OUTSIDE BACK COVER
  // ==========================================================================
  html += renderSharedExtendedWriteUpSpread();
  html += renderEditorialBackCover(configs);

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

async function compileMedievalWorldConnectedWorkbook() {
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
    titlePrefix: 'The Medieval World Connected (c. 900–1500)',
    lessons: sliceLessons,
  });
}

if (require.main === module) {
  compileMedievalWorldConnectedWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileMedievalWorldConnectedWorkbook,
  compileWorkbookHtml,
};
