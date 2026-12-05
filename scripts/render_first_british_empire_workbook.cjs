/**
 * scripts/render_first_british_empire_workbook.cjs
 *
 * NEXT-GENERATION KS3 4-PAGE-PER-ENQUIRY MASTER PUPIL WORKBOOK COMPILER
 * Format: Single 32-Page Booklet (8 Folded A3 Sheets, Saddle-Stitch, Zero Blank Pages)
 * Unit: Year 8 — The First British Empire (1600–1838)
 *
 * 32-Page Saddle-Stitch Architecture:
 *  - Page 1 (Cover): Dual-Perspective Archival Diptych pairing Robert Clive (c. 1773, NPG 39)
 *    with Olaudah Equiano (1789, British Library) + 7-Enquiry Course Directory (pp. 2–29).
 *  - Pages 2–29 (7 × 4-Page Enquiry Cycles — Two Facing Double-Page Spreads per Enquiry):
 *      * Spread A (Pages P & P+1 — Two-Page Open Cornell Note-Taking Canvas):
 *          - Left Verso (Page P): ALL 5 Stage Questions grouped together at the top
 *            (`5-Stage Narrative Roadmap • Paragraphs [X.1]–[X.5]`) + uninterrupted Cornell Rows
 *            (35mm Cue | 163mm Notes @ 8.5mm pitch; Stage 1 Worked Shorthand on Enquiry 1 Page 2 Lines 1–3 ONLY).
 *          - Right Recto (Page P+1): Seamless uninterrupted Cornell continuation rows + compact
 *            6-Term Tier-3 Vocabulary tick strip & 2-Min Fold Check.
 *            (Note: New KS3 rollouts import the pure #000000 borderless shared component
 *            `scripts/components/render_ks3_cornell_spread.cjs` — zero mid-canvas stage bands.)
 *      * Spread B (Pages P+2 & P+3 — Facing Thinking Lab & Extended Disciplinary Judgement):
 *          - Left Verso (Page P+2): Spacious Self-Contained Bespoke Thinking Lab Graphic / Primary Sources /
 *            Historians / Full-Page 90° Panoramic Living Graph (p. 16).
 *          - Right Recto (Page P+3): Dedicated Extended Historical Judgement Canvas (26mm British exercise
 *            margin + 25 uninterrupted 8.5mm ruled lines + content-neutral Analytical Connectives).
 *  - Pages 30–31: 2-Page Pure #000000 Photocopier-Safe Unit Mind-Map Synthesis Spine (1600–1838).
 *  - Page 32: Outside Back Cover (KS3 Assessment Pathways + 8-Row Progress Ledger + Dual Vector QR Hub).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { renderVersoLessonQr } = require('./components/render_verso_lesson_qr.cjs');
const {
  renderKs3CentrefoldSpine,
  assertPdfPageCount,
} = require('./components/render_ks3_centrefold_spine.cjs');
const { renderKs2Ks3BackCover } = require('./components/render_ks2_ks3_back_cover.cjs');
const { sliceWorkbookLessons } = require('./lib/slice_workbook_lessons.cjs');
const ATLANTIC_MAP = require('./components/atlantic_triangular_map_svg.json');

const ROOT_DIR = path.resolve(__dirname, '..');
const TOTAL_PAGES = 32;

// Content-neutral analytical connectives (zero factual giveaways in print)
const NEUTRAL_CONNECTIVES = {
  causal_pie:
    'The factor that deserves the largest slice is... because... • This worked alongside... which meant that... • Overall, the most decisive driver was...',
  map_and_source:
    'In this primary record, the phrase “...” reveals that... • Furthermore, this connected to the wider Atlantic system because... • Overall, this shows that...',
  historiography_spectrum:
    'While the first historian argues that..., the second historian convinces me more/less because... • Strong evidence from my notes shows... • Overall, on the 0–10 bar...',
  living_graph:
    'The true Point of No Return occurred at Stage... because... • Unlike earlier tensions, this event meant that... • Consequently, compromise collapsed because...',
  paradox_milestone_essay:
    'On one hand, there is strong evidence to support this view because... • On the other hand, an equally vital factor was... • Overall, I agree/disagree to a large extent because...',
  weighing_pyramid:
    'At the peak of my pyramid stands... because... • Crucially, this worked alongside... by... • Taken together, these pressures forced change because...',
  myth_reality_capstone:
    'At first glance, it might appear that... because... • However, historical evidence from below proves that... • Overall, the most convincing judgement across 1600–1838 is...',
};

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relPath) {
  if (!relPath) return null;
  const clean = relPath.replace(/^\//, '');
  const candidates = [
    path.join(ROOT_DIR, 'public', clean),
    path.join(ROOT_DIR, clean),
    path.join(ROOT_DIR, 'public', 'images', path.basename(clean)),
    path.join(ROOT_DIR, 'images', path.basename(clean)),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      const ext = path.extname(cand).toLowerCase();
      let mime = 'image/jpeg';
      if (ext === '.png') mime = 'image/png';
      else if (ext === '.webp') mime = 'image/webp';
      else if (ext === '.svg') mime = 'image/svg+xml';
      const buf = fs.readFileSync(cand);
      return `data:${mime};base64,${buf.toString('base64')}`;
    }
  }
  return null;
}

function renderFooterStrip(pageNum, quip, totalPages = TOTAL_PAGES) {
  const isEven = pageNum % 2 === 0;
  const leftText = isEven
    ? `Page ${pageNum} of ${totalPages} &bull; The History Revision Hub`
    : `<span class="footer-quip">${quip}</span>`;
  const rightText = isEven
    ? `<span class="footer-quip">${quip}</span>`
    : `The History Revision Hub &bull; Page ${pageNum} of ${totalPages}`;
  return `
      <div class="page-footer-strip">
        <span class="${isEven ? 'footer-page-num' : ''}">${leftText}</span>
        <span class="${!isEven ? 'footer-page-num' : ''}">${rightText}</span>
      </div>`;
}

function renderRuledLines(count, withMargin = false) {
  let out = '';
  for (let i = 0; i < count; i++) {
    out += `<div class="wb-ruled-line ruled-line"></div>`;
  }
  if (withMargin) {
    return `
      <div class="wb-ruled-stack" style="position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 22mm; width: 1.3px; background: #000000;"></div>
        ${out}
      </div>`;
  }
  return `<div class="wb-ruled-stack">${out}</div>`;
}

// ============================================================================
// REAL 50M NATURAL EARTH CARTOGRAPHIC SVG FOR TRIANGULAR TRADE (PAGE 8)
// ============================================================================
function renderAccurateAtlanticMapSvg(heightMm = 72) {
  const { W, H, landPathD, eqLine, tropicLine, ports, coords } = ATLANTIC_MAP;
  return `
    <svg viewBox="0 0 ${W} ${H}" style="width: 100%; height: ${heightMm}mm; border: 1.3px solid #000000; border-radius: 3px; background: #ffffff; display: block;">
      <defs>
        <marker id="trade-arr" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
          <polygon points="0,0.5 8,4 0,7.5" fill="#000000"/>
        </marker>
        <pattern id="land-dots" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.55" fill="#94a3b8"/>
        </pattern>
      </defs>

      <!-- Subtle Maritime Latitude Graticules -->
      <path d="${tropicLine}" fill="none" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <text x="14" y="167" font-family="Inter, sans-serif" font-size="6.5" font-weight="700" fill="#475569">Tropic of Cancer</text>
      <path d="${eqLine}" fill="none" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <text x="14" y="263" font-family="Inter, sans-serif" font-size="6.5" font-weight="700" fill="#475569">Equator (0°)</text>

      <!-- Authentic 50m Natural Earth Projected Continents & Caribbean Islands -->
      <path d="${landPathD}" fill="#f1f5f9" stroke="none"/>
      <path d="${landPathD}" fill="url(#land-dots)" stroke="#000000" stroke-width="1.05" stroke-linejoin="round"/>

      <!-- Bold Region Labels -->
      <text x="404" y="14" font-family="Inter, sans-serif" font-size="8.2" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">BRITAIN</text>
      <text x="418" y="68" font-family="Inter, sans-serif" font-size="8" font-weight="800" fill="#000000" letter-spacing="0.5" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">EUROPE</text>
      <text x="418" y="198" font-family="Inter, sans-serif" font-size="9" font-weight="900" fill="#000000" letter-spacing="0.6" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">WEST</text>
      <text x="418" y="209" font-family="Inter, sans-serif" font-size="9" font-weight="900" fill="#000000" letter-spacing="0.6" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">AFRICA</text>
      <text x="38" y="48" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">NORTH</text>
      <text x="38" y="58" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">AMERICA</text>
      <text x="88" y="170" font-family="Inter, sans-serif" font-size="8" font-weight="900" fill="#000000" letter-spacing="0.3" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">CARIBBEAN</text>
      <text x="128" y="286" font-family="Inter, sans-serif" font-size="8.2" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">SOUTH AMERICA</text>
      <text x="242" y="136" font-family="Inter, sans-serif" font-size="8.5" font-weight="800" font-style="italic" fill="#334155" text-anchor="middle" letter-spacing="1.2">ATLANTIC OCEAN</text>

      <!-- Compass Rose -->
      <g transform="translate(454, 272)">
        <circle cx="0" cy="0" r="11" fill="#ffffff" stroke="#000000" stroke-width="1"/>
        <polygon points="0,-9 3,2 0,-1 -3,2" fill="#000000"/>
        <text x="0" y="8.5" font-family="Inter, sans-serif" font-size="6.8" font-weight="900" text-anchor="middle" fill="#000000">N</text>
      </g>

      <!-- Historical Port Markers -->
      ${ports
        .map(
          (p) => `
        <circle cx="${p.x}" cy="${p.y}" r="2.6" fill="#000000" stroke="#ffffff" stroke-width="0.9"/>
        <text x="${(p.x + p.dx).toFixed(1)}" y="${(p.y + p.dy).toFixed(1)}" font-family="Inter, sans-serif" font-size="7.1" font-weight="800" text-anchor="${p.anchor}" fill="#000000" paint-order="stroke" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round">${esc(p.name)}</text>`,
        )
        .join('')}

      <!-- Curved Maritime Trade Wind Route Vectors -->
      <path d="M ${coords.ukX - 6} ${coords.ukY + 6} C 330 105, 326 190, ${coords.waX - 8} ${coords.waY - 4}" fill="none" stroke="#000000" stroke-width="2.4" marker-end="url(#trade-arr)"/>
      <rect x="307" y="136" width="46" height="17" rx="3" fill="#000000"/>
      <text x="330" y="147.5" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#ffffff" text-anchor="middle">LEG 1</text>

      <path d="M ${coords.waX - 18} ${coords.waY + 2} C 285 256, 205 236, ${coords.carX + 26} ${coords.carY + 12}" fill="none" stroke="#000000" stroke-width="2.7" marker-end="url(#trade-arr)"/>
      <rect x="212" y="226" width="118" height="18" rx="3" fill="#000000"/>
      <text x="271" y="238" font-family="Inter, sans-serif" font-size="8.0" font-weight="900" fill="#ffffff" text-anchor="middle">LEG 2 (MIDDLE PASSAGE)</text>

      <path d="M ${coords.naX + 14} ${coords.naY - 6} C 185 52, 285 28, ${coords.ukX - 14} ${coords.ukY - 4}" fill="none" stroke="#000000" stroke-width="2.4" marker-end="url(#trade-arr)"/>
      <rect x="210" y="42" width="46" height="17" rx="3" fill="#000000"/>
      <text x="233" y="53.5" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#ffffff" text-anchor="middle">LEG 3</text>
    </svg>`;
}

// ============================================================================
// SPREAD A — PAGE P (LEFT VERSO): ALL 5 QUESTIONS + CORNELL NOTES PART 1 (24 ROWS)
// ============================================================================
function renderCornellVersoPart1(lesson, lessonNum, pageNum) {
  const allStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
  const cleanTitle = String(lesson.title || '').replace(/^Enquiry\s*\d+\s*:\s*/i, '');
  const enqQ = lesson.enquiry || lesson.enquiry_question || lesson.enquiryQuestion || '';

  const qrHtml = renderVersoLessonQr
    ? renderVersoLessonQr({
        unitId: 'first_british_empire',
        lessonId: lesson.id,
        lessonNum,
        label: 'SCAN LESSON',
        sizeMm: 13.5,
      })
    : '';

  const STAGE1_CORNELL_MODEL = [
    {
      cue: '[1.1] 1600 Charter',
      note: '[MODELLED STAGE 1 EXAMPLE] 31 Dec 1600: Eliz. I charter → 218 London merchants (£68k)',
    },
    {
      cue: 'Why a monopoly?',
      note: 'Monopoly = 0 English rivals east of Cape; Lancaster’s pepper cargo → 300%+ profit',
    },
    {
      cue: 'Mughal contrast?',
      note: 'England = minor island vs vast Mughal Empire → needed private joint-stock ships, not taxes',
    },
  ];

  const ROW_COUNT = 27;
  let cornellRows = '';
  for (let r = 0; r < ROW_COUNT; r++) {
    const modelRow =
      lessonNum === 1 && r < STAGE1_CORNELL_MODEL.length ? STAGE1_CORNELL_MODEL[r] : null;
    cornellRows += `
      <div class="cornell-row ruled-line">
        <div class="cornell-cue-cell" style="${modelRow ? "display:flex;align-items:center;padding:0 4px;font-family:'Inter',sans-serif;font-size:6.9pt;font-weight:800;font-style:italic;color:#334155;" : ''}">${modelRow ? esc(modelRow.cue) : ''}</div>
        <div class="cornell-note-cell" style="${modelRow ? "display:flex;align-items:center;padding:0 6px;font-family:'Inter',sans-serif;font-size:7.4pt;font-weight:600;font-style:italic;color:#334155;" : ''}">${modelRow ? esc(modelRow.note) : ''}</div>
      </div>`;
  }

  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${lessonNum} CORNELL NOTES PART 1 (ALL 5 QUESTIONS) -->
  <div class="page page-container verso-page" id="page-${pageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      <div>
        <!-- Top New-Enquiry Start Banner (Deep Navy + Gold Pill + White-Framed QR) -->
        <div style="background: #0f284e; color: #ffffff; border-radius: 4px; padding: 5px 8px; margin-bottom: 3.5px; display: flex; justify-content: space-between; align-items: center; gap: 8px; border-bottom: 2.5px solid #d97706;">
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; gap: 7px; margin-bottom: 2px;">
              <span style="background: #d97706; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; padding: 1.5px 7px; border-radius: 2.5px; text-transform: uppercase; letter-spacing: 0.45px; white-space: nowrap;">
                Enquiry 0${lessonNum} &bull; Start Here
              </span>
              <span style="font-family: 'Inter', sans-serif; font-size: ${cleanTitle.length > 56 ? '8.8pt' : '9.5pt'}; font-weight: 800; color: #e2e8f0; line-height: 1.15;">
                ${esc(cleanTitle)}
              </span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 11.0pt; font-weight: 900; color: #ffffff; line-height: 1.18;">
              ${esc(enqQ)}
            </div>
          </div>
          ${qrHtml ? `<div style="flex-shrink: 0; background: #ffffff; padding: 2px; border-radius: 3px;">${qrHtml}</div>` : ''}
        </div>

        <!-- Complete 5-Stage Narrative Roadmap (All 5 Questions Together) -->
        <div style="border: 1.4px solid #0f284e; border-radius: 3px; margin-bottom: 3px; background: #ffffff; overflow: hidden;">
          <div style="background: #1e3a8a; color: #ffffff; padding: 2px 7px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
            <span>${allStages.length}-Stage Narrative Roadmap &bull; Paragraphs [${lessonNum}.1]–[${lessonNum}.${allStages.length}]</span>
            <span>Jot [${lessonNum}.1]–[${lessonNum}.${allStages.length}], Dates &amp; Recall Cues in Left Margin</span>
          </div>
          <div style="padding: 2.5px 7px; display: flex; flex-direction: column; gap: 1.5px;">
            ${allStages
              .map((st, idx) => {
                const isThematic = lesson.spine_mode === 'thematic';
                const badgeVal = isThematic ? st.theme || st.date || '' : st.date || '';
                return `
            <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.22; border-bottom: ${idx < allStages.length - 1 ? '0.6px dotted #000000' : 'none'}; padding-bottom: ${idx < allStages.length - 1 ? '1.2px' : '0'};">
              <span style="font-weight: 900; font-size: 7.5pt; min-width: 24px;">[${lessonNum}.${idx + 1}]</span>
              <span style="font-weight: 800; font-size: 7.4pt; min-width: 56px;">${esc(badgeVal)}</span>
              <span style="font-weight: 700; color: #000000; flex: 1;">${esc(st.question || st.questionHeading || '')}</span>
            </div>`;
              })
              .join('')}
          </div>
        </div>

        <!-- Main Two-Column Cornell Canvas (25 Rows @ Exact 8.5mm Pitch) -->
        <div style="border: 1.4px solid #000000; border-radius: 3px; display: flex; flex-direction: column; overflow: hidden;">
          <div style="display: flex; border-bottom: 1.4px solid #000000; background: #f8fafc; font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
            <div style="width: 35mm; flex-shrink: 0; padding: 2.5px 5px; border-right: 1.4px solid #000000;">
              Cues &amp; ${lesson.spine_mode === 'thematic' ? 'Themes' : 'Dates'} (Fold)
            </div>
            <div style="flex: 1; padding: 2.5px 7px; display: flex; justify-content: space-between; align-items: center;">
              <span>Main Lesson Notes &bull; Key People, Evidence, Causes &amp; Consequences</span>
              <span style="font-size: 6.4pt; font-weight: 800;">Continues seamlessly onto Page ${pageNum + 1} &#10132;</span>
            </div>
          </div>
          <div style="display: flex; flex-direction: column;">
            ${cornellRows}
          </div>
        </div>
      </div>

      ${renderFooterStrip(pageNum, `Enquiry ${lessonNum} Cornell Notes (Page 1 of 2) • Notes flow directly onto Page ${pageNum + 1}.`, TOTAL_PAGES)}
    </div>
  </div>`;
}

// ============================================================================
// SPREAD A — PAGE P+1 (RIGHT RECTO): UNINTERRUPTED CORNELL NOTES (30 ROWS) + VOCAB CHECKLIST
// ============================================================================
function renderCornellRectoPart2(lesson, lessonNum, pageNum) {
  const cleanTitle = String(lesson.title || '').replace(/^Enquiry\s*\d+\s*:\s*/i, '');
  const vocabList = (lesson.vocab || []).slice(0, 6).map((v) => `&#9744; ${esc(v.term)}`);

  const ROW_COUNT = 30;
  let cornellRows = '';
  for (let r = 0; r < ROW_COUNT; r++) {
    cornellRows += `
      <div class="cornell-row ruled-line">
        <div class="cornell-cue-cell"></div>
        <div class="cornell-note-cell"></div>
      </div>`;
  }

  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${lessonNum} CORNELL NOTES CONTINUED (30 UNINTERRUPTED ROWS) -->
  <div class="page page-container recto-page" id="page-${pageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      <div>
        <!-- Slim Ice-Blue Continuation Bar (Subtle: Signals Continuation, Not New Lesson) -->
        <div style="background: #eff6ff; border: 1.2px solid #bfdbfe; border-left: 4.5px solid #0f284e; border-radius: 3px; padding: 3px 8px; margin-bottom: 3.5px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 7px; min-width: 0;">
            <span style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px; white-space: nowrap;">
              Enquiry 0${lessonNum} &bull; Notes Continued
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 8.9pt; font-weight: 800; color: #0f284e; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              ${esc(cleanTitle)}
            </span>
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 700; color: #1e3a8a; white-space: nowrap;">
            Refer to 5-Stage Roadmap on Facing Page ${pageNum - 1}
          </span>
        </div>

        <!-- Uninterrupted Cornell Canvas (30 Rows @ Exact 8.5mm Pitch) -->
        <div style="border: 1.4px solid #000000; border-radius: 3px; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px;">
          <div style="display: flex; border-bottom: 1.4px solid #000000; background: #f8fafc; font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
            <div style="width: 35mm; flex-shrink: 0; padding: 2.5px 5px; border-right: 1.4px solid #000000;">
              Cues &amp; ${lesson.spine_mode === 'thematic' ? 'Themes' : 'Dates'} (Fold)
            </div>
            <div style="flex: 1; padding: 2.5px 7px;">
              Main Lesson Notes (Continued) &bull; Key People, Evidence, Causes &amp; Consequences
            </div>
          </div>
          <div style="display: flex; flex-direction: column;">
            ${cornellRows}
          </div>
        </div>

        <!-- Bottom 1-Line Tickable Tier-3 Vocabulary Checklist + Fold-Check Bridge -->
        <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f8fafc; display: flex; flex-direction: column; gap: 2px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800; color: #000000; display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
            <span style="text-transform: uppercase; letter-spacing: 0.3px;">Tier-3 Vocabulary (Tick as you note):</span>
            <span style="font-weight: 700;">${vocabList.join(' &nbsp;&nbsp; ')}</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 600; color: #000000;">
            <strong>Start of Next Lesson (2-Min Fold Check):</strong> Fold your 35mm left Cue Margin over your notes and quiz your partner before turning to the Thinking Lab on Page ${pageNum + 1}.
          </div>
        </div>
      </div>

      ${renderFooterStrip(pageNum, `Enquiry ${lessonNum} Cornell Notes (Page 2 of 2) • Turn over to Pages ${pageNum + 1}–${pageNum + 2} for your Thinking Lab & Judgement.`, TOTAL_PAGES)}
    </div>
  </div>`;
}

// ============================================================================
// SPREAD B — PAGE P+2 (LEFT VERSO): SPACIOUS BESPOKE VISUAL / SOURCE THINKING LAB
// ============================================================================
function renderRotatedLandscapeGraphVerso(lesson, lessonNum, pageNum) {
  const r = lesson.workbook_recto;
  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${lessonNum} FULL-PAGE 90° CLOCKWISE PANORAMIC LIVING GRAPH -->
  <div class="page page-container verso-page" id="page-${pageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      <div style="flex: 1; position: relative; overflow: hidden; min-height: 0;">
        <div class="rotated-landscape-inner" style="position: absolute; top: 50%; left: 50%; width: 270mm; height: 186mm; transform: translate(-50%, -50%) rotate(-90deg); display: flex; flex-direction: column; gap: 2.5mm; padding: 1mm 1.5mm; box-sizing: border-box;">
          <!-- Top Header + Cornell Bridge (Warm Burnt-Amber Thinking Lab Accent) -->
          <div style="border-bottom: 2.2px solid #9a3412; padding-bottom: 2.5px; flex-shrink: 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
              <span style="background: #9a3412; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; padding: 1.5px 7px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
                ${esc(r.kicker)} &bull; ROTATE BOOKLET 90&deg; CLOCKWISE &#8635;
              </span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800; color: #9a3412;">
                Enquiry 0${lessonNum} &bull; Left-Page Panoramic Living Graph (Write Full Judgement on Facing Page ${pageNum + 1})
              </span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px;">
              <h2 style="margin: 0; font-family: 'Inter', sans-serif; font-size: 12.2pt; font-weight: 900; color: #0f284e; line-height: 1.15;">
                ${esc(r.title)}
              </h2>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 700; color: #000000; white-space: nowrap;">
                &#10132; <strong>Bridge From Cornell Notes (pp. ${pageNum - 2}–${pageNum - 1}):</strong> Plot Stages 1–5 &amp; annotate each turning point.
              </span>
            </div>
          </div>

          <!-- Spacious Full-Canvas Panoramic Living Graph -->
          <div style="flex: 1; min-height: 0; border: 1.6px solid #000000; border-radius: 3px; padding: 4px 8px; background: #ffffff; display: flex; flex-direction: column;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800; color: #000000; flex-shrink: 0;">
              <span><strong>STEPS:</strong> 1. Plot one tension score (0–10) on each Stage line &bull; 2. Join with a ruler &bull; 3. Write a 4–6 word factual proof next to each dot</span>
              <span style="background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px; font-size: 7.0pt; font-weight: 900;">4. CIRCLE YOUR &ldquo;POINT OF NO RETURN&rdquo;</span>
            </div>
            <svg viewBox="0 0 960 335" preserveAspectRatio="xMidYMid meet" style="width: 100%; flex: 1; min-height: 0; display: block;">
              ${Array.from({ length: 11 })
                .map((_, idx) => {
                  const val = 10 - idx;
                  const y = 18 + idx * 25.5;
                  const isEven = val % 2 === 0;
                  const desc =
                    val === 10
                      ? '10 — Open Rebellion'
                      : val === 8
                        ? '8 — Street Violence'
                        : val === 6
                          ? '6 — Bitter Crisis'
                          : val === 4
                            ? '4 — Tax Boycotts'
                            : val === 2
                              ? '2 — Grumbling'
                              : val === 0
                                ? '0 — Loyal Calm'
                                : String(val);
                  return `
                  <line x1="150" y1="${y}" x2="938" y2="${y}" stroke="${isEven ? '#000000' : '#94a3b8'}" stroke-width="${val === 0 ? '2.1' : isEven ? '0.9' : '0.6'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                  <text x="142" y="${y + 3.5}" font-family="Inter, sans-serif" font-size="${isEven ? '10.0' : '8.4'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="${isEven ? '#000000' : '#475569'}">${desc}</text>`;
                })
                .join('')}
              <line x1="150" y1="14" x2="150" y2="275" stroke="#000000" stroke-width="2.2"/>
              <text x="16" y="145" font-family="Inter, sans-serif" font-size="10.5" font-weight="900" text-anchor="middle" transform="rotate(-90 16,145)" fill="#000000" letter-spacing="0.4">COLONIAL TENSION SCORE (0–10)</text>

              ${r.events
                .map((ev, idx) => {
                  const x = 226 + idx * 164;
                  const parts = String(ev.label || '')
                    .split('&')
                    .map((s) => s.trim());
                  return `
                  <line x1="${x}" y1="18" x2="${x}" y2="280" stroke="#000000" stroke-width="1.2"/>
                  <circle cx="${x}" cy="273" r="3.6" fill="#000000"/>
                  <text x="${x}" y="296" font-family="Inter, sans-serif" font-size="10.6" font-weight="900" text-anchor="middle" fill="#000000">${esc(ev.stage)}</text>
                  <text x="${x}" y="312" font-family="Inter, sans-serif" font-size="9.6" font-weight="700" text-anchor="middle" fill="#000000">${esc(parts[0] || '')}</text>
                  ${parts[1] ? `<text x="${x}" y="327" font-family="Inter, sans-serif" font-size="9.6" font-weight="700" text-anchor="middle" fill="#000000">&amp; ${esc(parts[1])}</text>` : ''}`;
                })
                .join('')}
            </svg>
          </div>
        </div>
      </div>

      ${renderFooterStrip(pageNum, `Enquiry ${lessonNum} Panoramic Living Graph • Now use your plotted graph to write your judgement on facing Page ${pageNum + 1}.`, TOTAL_PAGES)}
    </div>
  </div>`;
}

function renderThinkingLabVersoBody(r, lessonNum, nextPageNum) {
  if (r.archetype === 'causal_pie') {
    return `
      <!-- Enlarged Causal Pie Chart + 4 Factor Weighting Cards -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 8px 10px; display: grid; grid-template-columns: 74mm 1fr; gap: 11px; align-items: center; margin-bottom: 6px;">
        <div style="text-align: center;">
          <svg viewBox="0 0 220 205" style="width: 70mm; height: 65mm; display: block; margin: 0 auto;">
            <line x1="110" y1="24" x2="110" y2="176" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="3 3"/>
            <line x1="34" y1="100" x2="186" y2="100" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="3 3"/>
            <line x1="56.3" y1="46.3" x2="163.7" y2="153.7" stroke="#cbd5e1" stroke-width="0.7" stroke-dasharray="2 4"/>
            <line x1="163.7" y1="46.3" x2="56.3" y2="153.7" stroke="#cbd5e1" stroke-width="0.7" stroke-dasharray="2 4"/>
            <circle cx="110" cy="100" r="76" fill="none" stroke="#000000" stroke-width="2.5"/>
            <line x1="110" y1="19" x2="110" y2="24" stroke="#000000" stroke-width="2"/>
            <line x1="186" y1="100" x2="191" y2="100" stroke="#000000" stroke-width="2"/>
            <line x1="110" y1="176" x2="110" y2="181" stroke="#000000" stroke-width="2"/>
            <line x1="29" y1="100" x2="34" y2="100" stroke="#000000" stroke-width="2"/>
            <circle cx="110" cy="100" r="3.8" fill="#000000"/>
            <text x="110" y="14" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" font-weight="900" fill="#000000">0%</text>
            <text x="195" y="103" text-anchor="start" font-family="Inter, sans-serif" font-size="9" font-weight="800" fill="#000000">25%</text>
            <text x="110" y="195" text-anchor="middle" font-family="Inter, sans-serif" font-size="9" font-weight="800" fill="#000000">50%</text>
            <text x="25" y="103" text-anchor="end" font-family="Inter, sans-serif" font-size="9" font-weight="800" fill="#000000">75%</text>
          </svg>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; margin-top: 3px;">
            Draw 4 wedges from the centre dot &amp; label [A]–[D]
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 5.5px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 800; line-height: 1.28; margin-bottom: 1px;">
            ${esc(r.question)}
          </div>
          ${r.factors
            .map(
              (f) => `
          <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 4.5px 7px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <div style="min-width: 0; flex: 1;">
              <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 900;">[${esc(f.code)}] ${esc(f.label)}</div>
              <div style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 600; color: #1e293b;">${esc(f.hint)}</div>
            </div>
            <div style="width: 25mm; height: 9mm; border: 1.4px solid #000000; border-radius: 2.5px; display: flex; align-items: center; justify-content: flex-end; padding: 0 6px; font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; background: #ffffff; flex-shrink: 0;">
              %
            </div>
          </div>`,
            )
            .join('')}
          <div style="text-align: right; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800;">
            Check your four slices add up to <strong>100%</strong>
          </div>
        </div>
      </div>

      <!-- Evidence Gathering Box Bridging into Page P+3 Judgement -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 5px 8px; margin-bottom: 4px; background: #f8fafc;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; margin-bottom: 2px;">
          Part B — Evidence Builder (Prepare for Facing Page ${nextPageNum}):
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 600; line-height: 1.3;">
          Record specific historical evidence (dates, figures, events) from your Cornell Notes for each of the four factors [A]–[D], and note one direct link between two slices:
        </div>
      </div>
      ${renderRuledLines(19)}
    `;
  }

  if (r.archetype === 'map_and_source') {
    return `
      <!-- Part A: Enlarged Real 50m Natural Earth Atlantic Triangular Trade Map -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 6px 8px; margin-bottom: 6px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; margin-bottom: 5px;">
          ${esc(r.mapTask.prompt)}
        </div>
        <div style="display: grid; grid-template-columns: 118mm 1fr; gap: 8px; align-items: stretch;">
          <div>
            ${renderAccurateAtlanticMapSvg(72)}
          </div>
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            ${r.mapTask.boxes
              .map(
                (bx) => `
            <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 4px 6px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
              <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900;">${esc(bx.leg)}</div>
              <div style="height: 7.5mm; border-bottom: 0.9px dotted #000000;"></div>
              <div style="height: 7.5mm; border-bottom: 0.9px dotted #000000;"></div>
            </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Part B: Primary Courtroom Record (1783 Zong Appeal) -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 6px 9px; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 3px; margin-bottom: 4px;">
          <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1.5px 6.5px; border-radius: 2px;">
            ${esc(r.sourceTask.badge)}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800;">Underline Two Dehumanising Phrases</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 700; margin-bottom: 4px;">
          ${esc(r.sourceTask.attribution)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 9.6pt; line-height: 1.45; font-weight: 500; padding: 6px 9px; border-left: 3.5px solid #000000; background: #f8fafc; margin-bottom: 4px;">
          ${esc(r.sourceTask.extract)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; line-height: 1.3;">
          Close-Reading Notes: Jot down the two phrases you underlined and two factual details from your Cornell Notes about the 1781 voyage of the <em>Zong</em> and Granville Sharp&rsquo;s campaign:
        </div>
      </div>
      ${renderRuledLines(15)}
    `;
  }

  if (r.archetype === 'historiography_spectrum') {
    return `
      <!-- Two Self-Contained Historian Interpretations (Enlarged SEND-Friendly Inter) -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 6px;">
        ${[r.interp1, r.interp2]
          .map(
            (ip) => `
        <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 7px 8.5px; display: flex; flex-direction: column;">
          <div style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 2px 6.5px; border-radius: 2px; text-transform: uppercase; margin-bottom: 4px;">
            ${esc(ip.label)}
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; margin-bottom: 4px;">
            ${esc(ip.author)}
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 9.2pt; line-height: 1.42; font-weight: 500; flex: 1;">
            ${esc(ip.extract)}
          </div>
        </div>`,
          )
          .join('')}
      </div>

      <!-- 1739 Maroon Treaty Spectrum Bar -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 6px 9px; margin-bottom: 6px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 800; margin-bottom: 4px;">
          ${esc(r.spectrumPrompt)}
        </div>
        <svg viewBox="0 0 520 42" style="width: 100%; height: 15mm; display: block;">
          <line x1="25" y1="16" x2="495" y2="16" stroke="#000000" stroke-width="2.5"/>
          ${Array.from({ length: 11 })
            .map((_, i) => {
              const x = 25 + i * 47;
              const h = i % 5 === 0 ? 8 : 5;
              return `<line x1="${x}" y1="${16 - h}" x2="${x}" y2="${16 + h}" stroke="#000000" stroke-width="${i % 5 === 0 ? '2.2' : '1.3'}"/>
              <text x="${x}" y="36" font-family="Inter, sans-serif" font-size="9.2" font-weight="800" text-anchor="middle">${i}</text>`;
            })
            .join('')}
        </svg>
        <div style="display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">
          <span>0 = ${esc(r.leftPole)}</span>
          <span>10 = ${esc(r.rightPole)}</span>
        </div>
      </div>

      <!-- Step 2: Identifying the Core Difference -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 5px 8px; margin-bottom: 4px; background: #f8fafc;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; margin-bottom: 2px;">
          Part B — Comparing the Two Historians (Before Evaluating on Page ${nextPageNum}):
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 600; line-height: 1.3;">
          Explain the main difference between Lowell Ragatz&rsquo;s view and Hilary Beckles&rsquo;s view of enslaved resistance and the 1739 Maroon Treaty, quoting one short phrase from each extract:
        </div>
      </div>
      ${renderRuledLines(18)}
    `;
  }

  if (r.archetype === 'paradox_milestone_essay') {
    return `
      <!-- Part A: Expanded 1776 Ideals vs Lived Reality Comparison -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 6px 9px; margin-bottom: 6px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; margin-bottom: 4px;">
          Part A — Unpacking the 1776 Revolutionary Paradox
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
          <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 5px 7px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; margin-bottom: 2px;">${esc(r.paradoxBox.leftLabel)}</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 600; margin-bottom: 3px;">${esc(r.paradoxBox.leftPrompt)}</div>
            ${renderRuledLines(6)}
          </div>
          <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 5px 7px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; margin-bottom: 2px;">${esc(r.paradoxBox.rightLabel)}</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 600; margin-bottom: 3px;">${esc(r.paradoxBox.rightPrompt)}</div>
            ${renderRuledLines(6)}
          </div>
        </div>
      </div>

      <!-- Part B: Two-Sided Essay Planning Matrix -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 5px;">
        <div style="background: #000000; color: #ffffff; padding: 3.5px 8px; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">
          Part B — Two-Sided Milestone Essay Planner (Use on Facing Page ${nextPageNum})
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr;">
          <div style="padding: 5px 8px; border-right: 1.2px solid #000000;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">
              Side 1: Foreign Intervention (1778–1781)
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 600; margin-bottom: 2px;">
              Key battles, navies, commanders &amp; dates supporting the statement:
            </div>
            ${renderRuledLines(15)}
          </div>
          <div style="padding: 5px 8px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">
              Side 2: Patriot Resistance &amp; British Errors (1775–1777)
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 600; margin-bottom: 2px;">
              Key events, geography &amp; turning points challenging the statement:
            </div>
            ${renderRuledLines(15)}
          </div>
        </div>
      </div>

      <!-- Thesis Line -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 4px 8px; background: #f8fafc;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; margin-bottom: 1px;">
          My Overall Thesis Before Writing:
        </div>
        ${renderRuledLines(4)}
      </div>
    `;
  }

  if (r.archetype === 'weighing_pyramid') {
    return `
      <!-- 6 Factor Cards + Enlarged 3-Tier Priority Pyramid -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 7px 9px; margin-bottom: 6px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; margin-bottom: 4px;">
          Part A — Six Historical Drivers Behind the 1807 Slave Trade Act
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px 9px; margin-bottom: 8px;">
          ${r.cards
            .map(
              (c) => `
          <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 4.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.3pt; font-weight: 800; background: #f8fafc;">
            ${esc(c)}
          </div>`,
            )
            .join('')}
        </div>

        <!-- Enlarged 3-Tier Pyramid Write-In Boxes -->
        <div style="display: flex; flex-direction: column; align-items: center; gap: 5px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">
            RANK ALL 6 CARDS INTO YOUR 3-TIER PRIORITY PYRAMID (CARD # + KEY FACT)
          </div>
          <div style="width: 82mm; height: 12mm; border: 1.8px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 8px; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900;">
            #1 Peak:
          </div>
          <div style="display: flex; gap: 7px;">
            <div style="width: 72mm; height: 11.5mm; border: 1.5px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 8px; font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800;">#2:</div>
            <div style="width: 72mm; height: 11.5mm; border: 1.5px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 8px; font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800;">#3:</div>
          </div>
          <div style="display: flex; gap: 6px;">
            <div style="width: 58mm; height: 11mm; border: 1.3px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 7px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800;">#4:</div>
            <div style="width: 58mm; height: 11mm; border: 1.3px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 7px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800;">#5:</div>
            <div style="width: 58mm; height: 11mm; border: 1.3px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 7px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800;">#6:</div>
          </div>
        </div>
      </div>

      <!-- Part B: Mapping Connections Between Caribbean Resistance & British Campaigning -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 5px 8px; margin-bottom: 4px; background: #f8fafc;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; margin-bottom: 2px;">
          Part B — Connecting Two Tiers (Prepare for Facing Page ${nextPageNum}):
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 600; line-height: 1.3;">
          Explain how one driver from the Caribbean (Cards 1–2) and one campaign inside Britain (Cards 3–6) reinforced each other before 1807:
        </div>
      </div>
      ${renderRuledLines(19)}
    `;
  }

  // Default: `myth_reality_capstone` (Enquiry 7 Page 28 — Expanded 6-line Myth Refutation Rows)
  return `
    <!-- Spacious 3-Row Myth vs Historical Reality Refutation Grid -->
    <div style="border: 1.5px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 6px;">
      <div style="display: grid; grid-template-columns: 74mm 1fr; background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
        <div style="padding: 4px 8px; border-right: 1px solid #ffffff;">Common Public Myth</div>
        <div style="padding: 4px 8px;">Historical Reality &amp; Factual Proof (From Your Cornell Notes)</div>
      </div>
      ${r.myths
        .map(
          (m, idx) => `
      <div style="display: grid; grid-template-columns: 74mm 1fr; border-top: ${idx > 0 ? '1.3px solid #000000' : 'none'};">
        <div style="padding: 8px 9px; border-right: 1.3px solid #000000; font-family: 'Inter', sans-serif; font-size: 9.6pt; font-weight: 800; line-height: 1.36; display: flex; align-items: center; background: #f8fafc;">
          ${esc(m.myth)}
        </div>
        <div style="padding: 4px 8px; display: flex; flex-direction: column;">
          ${renderRuledLines(6)}
        </div>
      </div>`,
        )
        .join('')}
    </div>

    <!-- Synoptic Thread Check -->
    <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 5px 8px; margin-bottom: 3px; background: #ffffff;">
      <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; margin-bottom: 2px;">
        Part B — Weighing Pressure From Below vs Reform From Above (1600–1838):
      </div>
      <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 600; margin-bottom: 2px;">
        List two turning points across the whole unit where enslaved or colonised people forced Westminster&rsquo;s hand, ready for your Capstone Verdict on Page ${nextPageNum}:
      </div>
      ${renderRuledLines(6)}
    </div>
  `;
}

function renderThinkingLabVersoPage(lesson, lessonNum, pageNum) {
  const r = lesson.workbook_recto;
  if (r.archetype === 'living_graph') {
    return renderRotatedLandscapeGraphVerso(lesson, lessonNum, pageNum);
  }

  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${lessonNum} THINKING LAB (LEFT VERSO) -->
  <div class="page page-container verso-page" id="page-${pageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <!-- Top Header + Explicit Cornell Notes Bridge (Warm Burnt-Amber Thinking Lab Accent) -->
        <div style="border-bottom: 2.2px solid #9a3412; padding-bottom: 3px; margin-bottom: 5px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
            <span style="background: #9a3412; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; padding: 1.5px 6.5px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
              ${esc(r.kicker)}
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; color: #9a3412;">
              Enquiry 0${lessonNum} &bull; Thinking Lab (Part 1 of 2 &bull; Judgement on Page ${pageNum + 1})
            </span>
          </div>
          <h2 style="margin: 0 0 2px 0; font-family: 'Inter', sans-serif; font-size: 11.4pt; font-weight: 900; color: #0f284e; line-height: 1.18;">
            ${esc(r.title)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 700; color: #1e293b;">
            &#10132; <strong>Bridge From Cornell Notes (pp. ${pageNum - 2}–${pageNum - 1}):</strong> ${esc(r.cornellBridge)}
          </div>
        </div>

        <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
          ${renderThinkingLabVersoBody(r, lessonNum, pageNum + 1)}
        </div>
      </div>

      ${renderFooterStrip(pageNum, `Enquiry ${lessonNum} Thinking Lab • Keep this page open beside Page ${pageNum + 1} as you write your extended judgement.`, TOTAL_PAGES)}
    </div>
  </div>`;
}

// ============================================================================
// SPREAD B — PAGE P+3 (RIGHT RECTO): DEDICATED EXTENDED HISTORICAL JUDGEMENT
// ============================================================================
function getExtendedJudgementPrompt(r) {
  if (r.archetype === 'causal_pie') return r.verdictPrompt;
  if (r.archetype === 'map_and_source') return r.sourceTask.question;
  return r.question;
}

function renderExtendedJudgementRectoPage(lesson, lessonNum, pageNum) {
  const r = lesson.workbook_recto;
  const cleanTitle = String(lesson.title || '').replace(/^Enquiry\s*\d+\s*:\s*/i, '');
  const promptText = getExtendedJudgementPrompt(r);
  const stems = NEUTRAL_CONNECTIVES[r.archetype] || NEUTRAL_CONNECTIVES.causal_pie;

  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${lessonNum} EXTENDED HISTORICAL JUDGEMENT (RIGHT RECTO) -->
  <div class="page page-container recto-page" id="page-${pageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <!-- Top Header (Royal-Navy Extended Judgement Accent) -->
        <div style="border-bottom: 2.2px solid #1e3a8a; padding-bottom: 3px; margin-bottom: 5px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
            <span style="background: #1e3a8a; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; padding: 1.5px 6.5px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
              Enquiry 0${lessonNum} &bull; Extended Historical Judgement
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; color: #0f284e;">
              ${esc(cleanTitle)}
            </span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 700; color: #1e293b; margin-top: 2px;">
            &#11013; <strong>Use Facing Thinking Lab (Page ${pageNum - 1}) &amp; Your Cornell Notes (Pages ${pageNum - 3}–${pageNum - 2}):</strong> Ground every claim in specific dates, people, and Tier-3 vocabulary.
          </div>
        </div>

        <!-- Self-Contained Prompt Card + Content-Neutral Analytical Connectives -->
        <div style="border: 1.5px solid #1e3a8a; border-left: 4.5px solid #1e3a8a; border-radius: 3px; padding: 6px 9px; margin-bottom: 5px; background: #f8fafc;">
          <div class="recto-task-stem" style="font-family: 'Inter', sans-serif; font-size: 9.6pt; font-weight: 800; line-height: 1.32; color: #0f284e; margin-bottom: 4px;">
            ${esc(promptText)}
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.32; color: #000000; border-top: 0.9px solid #cbd5e1; padding-top: 3px;">
            <strong>Analytical Connectives:</strong> ${esc(stems)}
          </div>
        </div>

        <!-- British Exercise-Book Writing Canvas (22mm Left Margin + 25 Uninterrupted 8.5mm Lines) -->
        <div style="border: 1.4px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 4px;">
          <div style="display: flex; border-bottom: 1.2px solid #000000; background: #f8fafc; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
            <div style="width: 22mm; flex-shrink: 0; padding: 2.5px 4px; border-right: 1.3px solid #000000;">
              Para / Plan
            </div>
            <div style="flex: 1; padding: 2.5px 7px;">
              Extended Disciplinary Response &bull; Clear Argument, Precise Evidence &amp; Sustained Judgement
            </div>
          </div>
          <div style="position: relative; display: flex; flex-direction: column;">
            <div style="position: absolute; top: 0; bottom: 0; left: 22mm; width: 1.3px; background: #000000;"></div>
            ${Array.from({ length: 27 })
              .map((_, i) => `<div class="wb-ruled-line ruled-line"${i === 26 ? ' style="border-bottom: none;"' : ''}></div>`)
              .join('')}
          </div>
        </div>

        <!-- Self-Check Strip (Content-Neutral) -->
        <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3px 8px; background: #f8fafc; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800;">
          <span><strong>SELF-CHECK:</strong></span>
          <span>&#9744; Specific Dates &amp; Names</span>
          <span>&#9744; Tier-3 Vocabulary Used</span>
          <span>&#9744; Links / Contrasts Explained</span>
          <span>&#9744; Clear Overall Judgement</span>
        </div>
      </div>

      ${renderFooterStrip(pageNum, `Enquiry ${lessonNum} Extended Judgement • Add your key takeaways to the Unit Mind-Map Spine on Pages 30–31.`, TOTAL_PAGES)}
    </div>
  </div>`;
}

// ============================================================================
// FULL 32-PAGE (8 A3 SHEETS) MASTER WORKBOOK COMPILER
// ============================================================================
function compileEmpireWorkbook() {
  const unitData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'data', 'first_british_empire.json'), 'utf8'),
  );
  const lessons = unitData.lessons || [];
  if (lessons.length !== 7) {
    throw new Error(`Expected 7 lessons in first_british_empire.json, found ${lessons.length}`);
  }

  const cliveImgBase64 =
    getBase64Image('/images/robert_clive.jpg') ||
    getBase64Image('/images/first_british_empire/battle_of_plassey_1757.jpg');
  const equianoImgBase64 =
    getBase64Image('/images/ks3_fbe/fbe_l2_s3_olaudah_equiano_frontispiece_1789.jpg') ||
    getBase64Image('/images/olaudah_equiano.jpg');

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>Pupil Workbook: ${esc(unitData.title)} | The History Revision Hub</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    svg g {
      opacity: 1 !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      color: #000000;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    @media print {
      html, body { background: #ffffff; }
      .page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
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
    .page-body-full {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    /* STRICT UNIFORM 8.5MM BRITISH EXERCISE-BOOK HANDWRITING PITCH */
    .cornell-row {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      display: flex;
      border-bottom: 0.85px solid #000000;
    }
    .cornell-row:last-child {
      border-bottom: none;
    }
    .cornell-cue-cell {
      width: 35mm;
      flex-shrink: 0;
      border-right: 1.4px solid #000000;
    }
    .cornell-note-cell {
      flex: 1;
    }
    .wb-ruled-stack {
      display: flex;
      flex-direction: column;
      border-top: 0.9px solid #000000;
      margin-top: 2px;
      margin-bottom: auto;
    }
    .wb-ruled-line {
      height: 8.5mm;
      min-height: 8.5mm;
      max-height: 8.5mm;
      flex: none;
      border-bottom: 0.85px solid #000000;
    }
    .page-footer-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 0.9px solid #000000;
      padding-top: 2px;
      margin-top: 2px;
      font-family: 'Inter', sans-serif;
      font-size: 6.4pt;
      line-height: 1.15;
      color: #000000;
      flex-shrink: 0;
    }
    .footer-quip {
      font-style: italic;
      color: #000000;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .footer-page-num {
      font-family: 'Inter', sans-serif;
      font-weight: 800;
      white-space: nowrap;
      color: #000000;
      font-size: 6.8pt;
      flex-shrink: 0;
    }
  </style>
</head>
<body>
`;

  // ==========================================================================
  // PAGE 1: DUAL-PERSPECTIVE COLOUR MASTER COVER (CLIVE VS EQUIANO DIPTYCH)
  // ==========================================================================
  html += `
  <div class="page page-container recto-page" id="page-1" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; margin-bottom: 4px;">
        <div data-department-name="The History Department">
          <span style="font-family: 'Inter', sans-serif; font-size: 10.5pt; font-weight: 900; color: #0f284e; text-transform: uppercase; letter-spacing: 0.8px;">
            <span class="school-brand-target">The History Department</span>
          </span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8pt; font-weight: 800; color: #0f284e;">
          KEY STAGE 3 HISTORICAL STUDIES &bull; YEAR 8
        </div>
      </div>

      <!-- Pupil Details Strip -->
      <div style="border: 1.5px solid #0f284e; border-radius: 4px; padding: 5px 12px; background: #ffffff; display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px; align-items: center; margin-bottom: 4px;">
        <div style="display: flex; align-items: baseline;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.5pt; color: #0f284e; text-transform: uppercase; margin-right: 7px;">Pupil Name:</strong>
          <div style="flex: 1; border-bottom: 1.4px solid #0f284e; height: 14px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.5pt; color: #0f284e; text-transform: uppercase; margin-right: 7px;">Class:</strong>
          <div style="flex: 1; border-bottom: 1.4px solid #0f284e; height: 14px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 8.5pt; color: #0f284e; text-transform: uppercase; margin-right: 7px;">Teacher:</strong>
          <div style="flex: 1; border-bottom: 1.4px solid #0f284e; height: 14px;"></div>
        </div>
      </div>

      <!-- Main Title Block -->
      <div style="text-align: center; margin: 1px 0 4px 0;">
        <div style="display: inline-block; border: 1.5px solid #0f284e; color: #ffffff; background: #0f284e; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; padding: 2px 11px; border-radius: 3px; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 2px;">
          Year 8 Enquiry Workbook &bull; 1600–1838
        </div>
        <h1 style="font-family: 'Playfair Display', serif; font-size: 23pt; line-height: 1.1; color: #0f284e; margin: 1px 0 2px 0; font-weight: 900;">
          The First British Empire (1600–1838)
        </h1>
        <div style="font-family: 'Inter', sans-serif; font-size: 9.2pt; color: #1e293b; font-weight: 700;">
          Corporate Conquest, Chattel Slavery, Unheard Voices, Resistance &amp; Emancipation
        </div>
      </div>

      <!-- Dual-Perspective Archival Diptych: Imperial Power vs African Voice & Resistance -->
      <div style="margin: 1px 0 4px 0; border: 1.6px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff;">
        <div style="display: grid; grid-template-columns: 45mm 45mm 1fr; background: #ffffff;">
          <div style="background: #f8fafc; border-right: 1.2px solid #0f284e; padding: 4px 4px 3px 4px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
            <span style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 900; padding: 1.5px 5px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.3px; width: 100%; text-align: center;">
              1. Imperial Conquest
            </span>
            <img src="${cliveImgBase64}" alt="Robert Clive Portrait by Nathaniel Dance-Holland (c. 1773)" style="height: 76mm; width: auto; max-width: 100%; object-fit: contain; display: block; margin: 3px auto; border: 1px solid #0f284e; border-radius: 2px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 800; color: #0f284e; text-align: center; line-height: 1.15;">
              Robert Clive (c. 1773)<br><span style="font-weight: 600; color: #475569;">East India Company</span>
            </div>
          </div>

          <div style="background: #fcfbf7; border-right: 1.5px solid #0f284e; padding: 4px 4px 3px 4px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
            <span style="background: #7c2d12; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 900; padding: 1.5px 5px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.3px; width: 100%; text-align: center;">
              2. Survivor Testimony
            </span>
            <img src="${equianoImgBase64}" alt="Olaudah Equiano Frontispiece Portrait (1789)" style="height: 76mm; width: auto; max-width: 100%; object-fit: contain; display: block; margin: 3px auto; border: 1px solid #7c2d12; border-radius: 2px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 800; color: #7c2d12; text-align: center; line-height: 1.15;">
              Olaudah Equiano (1789)<br><span style="font-weight: 600; color: #475569;">Sons of Africa Author</span>
            </div>
          </div>

          <div style="padding: 5px 9px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff;">
            <div style="border-bottom: 1.2px solid #0f284e; padding-bottom: 2.5px;">
              <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">
                Two Faces of Empire &bull; Challenging a Single Perspective
              </span>
            </div>
            <p style="font-family: 'Inter', sans-serif; font-size: 7.4pt; line-height: 1.28; color: #1e293b; margin: 2px 0; font-weight: 500;">
              Studying empire solely through British generals like Clive hides the millions who endured and resisted it. Pairing Clive with freed writer <strong>Olaudah Equiano</strong> places colonised and enslaved voices at the heart of every enquiry:
            </p>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 7px;">
              <div style="border-left: 2.5px solid #0f284e; padding-left: 5px;">
                <strong style="font-family: 'Inter', sans-serif; font-size: 6.8pt; text-transform: uppercase; color: #0f284e;">Corporate Force:</strong>
                <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; line-height: 1.2; color: #1e293b;">Clive’s sword &amp; sepoys seized Bengal’s Diwani taxes in 1765.</div>
              </div>
              <div style="border-left: 2.5px solid #7c2d12; padding-left: 5px;">
                <strong style="font-family: 'Inter', sans-serif; font-size: 6.8pt; text-transform: uppercase; color: #7c2d12;">African Agency:</strong>
                <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; line-height: 1.2; color: #1e293b;">Equiano’s 1789 book &amp; Zong alert shattered pro-slavery lies.</div>
              </div>
              <div style="border-left: 2.5px solid #0f284e; padding-left: 5px;">
                <strong style="font-family: 'Inter', sans-serif; font-size: 6.8pt; text-transform: uppercase; color: #0f284e;">Human Cost:</strong>
                <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; line-height: 1.2; color: #1e293b;">Bengal’s 1770 famine &amp; 3.1m captives forced onto slave ships.</div>
              </div>
              <div style="border-left: 2.5px solid #7c2d12; padding-left: 5px;">
                <strong style="font-family: 'Inter', sans-serif; font-size: 6.8pt; text-transform: uppercase; color: #7c2d12;">Armed Resistance:</strong>
                <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; line-height: 1.2; color: #1e293b;">Queen Nanny, Louverture &amp; Sam Sharpe forced change from below.</div>
              </div>
            </div>
            <div style="background: #f0f4f9; border: 1px solid #0f284e; border-radius: 3px; padding: 3px 6px; margin-top: 2px;">
              <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; color: #0f284e; text-transform: uppercase;">Class Discussion:</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 600; color: #0f172a;">How does placing Equiano alongside Clive change the story we tell about the First British Empire?</span>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.5pt; color: #ffffff; padding: 2.5px 8px; background: #0f284e;">
          <span><strong>Cover Sources:</strong> Dance-Holland, <em>Robert Clive</em> (NPG 39) &bull; Denton &amp; Orme, <em>Olaudah Equiano</em> (1789 Frontispiece, BL)</span>
          <span style="font-weight: 800; color: #bfdbfe;">PUBLIC DOMAIN ARCHIVES</span>
        </div>
      </div>

      <!-- 7-Enquiry Course Specification Directory (4 Pages per Enquiry = pp. 2–29) -->
      <div style="flex: 1; display: flex; flex-direction: column; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; margin: 2px 0 3px 0;">
        <table style="width: 100%; height: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="border-bottom: 1.4px solid #0f284e; background: #0f284e; color: #ffffff;">
              <th style="padding: 5px 9px; text-align: left; font-size: 8.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; border-right: 1px solid rgba(255,255,255,0.25);">
                7-Enquiry Sequence &bull; 2-Page Cornell Notes + 2-Page Thinking Labs (1600–1838)
              </th>
              <th style="padding: 5px 4px; width: 58px; text-align: center; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Pages</th>
              <th style="padding: 5px 4px; width: 50px; text-align: center; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 5px 4px; width: 52px; text-align: center; font-size: 7.8pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>
            ${lessons
              .map((l, idx) => {
                const startP = 2 + idx * 4;
                const endP = startP + 3;
                return `
            <tr style="border-bottom: ${idx < 6 ? '0.9px solid #cbd5e1' : 'none'};">
              <td style="padding: 5px 9px; border-right: 1px solid #cbd5e1;">
                <div style="font-size: 9.6pt; font-weight: 900; color: #0f284e; line-height: 1.18;">
                  Enquiry ${idx + 1}: ${esc(l.title)}
                </div>
                <div style="font-size: 8.6pt; font-weight: 600; color: #334155; line-height: 1.2; margin-top: 1.5px;">
                  ${esc(l.enquiry || l.enquiryQuestion || '')}
                </div>
              </td>
              <td style="text-align: center; font-size: 8.4pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1;">pp.${startP}–${endP}</td>
              <td style="text-align: center; border-right: 1px solid #cbd5e1;"><div style="width: 15px; height: 15px; border: 1.5px solid #0f284e; border-radius: 2.5px; margin: 0 auto;"></div></td>
              <td style="text-align: center;"><div style="width: 15px; height: 15px; border: 1.5px solid #0f284e; border-radius: 2.5px; margin: 0 auto;"></div></td>
            </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>

      ${renderFooterStrip(1, 'The History Revision Hub • Independent Educational Publication (1600–1838)', TOTAL_PAGES)}
    </div>
  </div>`;

  // ==========================================================================
  // PAGES 2–29: ENQUIRIES 1–7 (7 × 4-PAGE ENQUIRY CYCLES)
  // ==========================================================================
  for (let i = 0; i < lessons.length; i++) {
    const lesson = lessons[i];
    const lessonNum = i + 1;
    const basePage = 2 + i * 4;
    html += renderCornellVersoPart1(lesson, lessonNum, basePage);
    html += renderCornellRectoPart2(lesson, lessonNum, basePage + 1);
    html += renderThinkingLabVersoPage(lesson, lessonNum, basePage + 2);
    html += renderExtendedJudgementRectoPage(lesson, lessonNum, basePage + 3);
  }

  // ==========================================================================
  // PAGES 30–31: UNIT SYNTHESIS MIND-MAP SPINE (1600–1838)
  // ==========================================================================
  const spineHtml = renderKs3CentrefoldSpine({
    unitId: 'first_british_empire',
    leftPageNum: 30,
    rightPageNum: 31,
    totalPages: TOTAL_PAGES,
    part1KickerRight: 'YEAR 8 &bull; CURRICULUM ANCHORS (1600–1765)',
    part1Heading: 'Trade Monopolies, The Middle Passage, Maroon Sovereignty &amp; Plassey',
    part1CueHint: 'Charters &amp; Bondage to the left &bull; Resistance &amp; Conquest to the right',
    part1ContinueLabel: 'Curriculum Spine Continues to Boston, Haiti &amp; 1838 Emancipation (Page 31)',
    part1FooterQuip: 'The First British Empire (1600–1838) • Unit Mind-Map Synthesis Spine (Part 1).',
    part2KickerRight: 'YEAR 8 &bull; CURRICULUM ANCHORS (1765–1838)',
    part2Heading: 'American Revolution, Haitian Independence, 1807 Ban &amp; 1838 Emancipation',
    part2CueHint: 'Rebellions &amp; Boycotts to the left &bull; Laws, £20m Deal &amp; Freedom to the right',
    part2CompleteLabel: 'First British Empire Curriculum Spine Complete (1600–1838)',
    part2FooterQuip: 'From Bengal and Boston to Haiti and Jamaica, resistance from below reshaped empire and liberty.',
    spineLeft: [
      {
        date: '1600',
        title: 'East India Company Charter',
        enq: 'Enq 1',
        leftCue: '◂ 218 London Merchants',
        rightCue: 'Mughal Factories &amp; Sepoys ▸',
      },
      {
        date: '1672–1783',
        title: 'Slave Trade &amp; Zong Trial',
        enq: 'Enq 2',
        leftCue: '◂ Triangular Trade &amp; Guineas',
        rightCue: '133 Drowned &amp; Sharp 1783 ▸',
      },
      {
        date: '1739',
        title: 'Queen Nanny &amp; Maroon Treaty',
        enq: 'Enq 3',
        leftCue: '◂ Blue Mountain Guerrillas',
        rightCue: 'Sovereign Land &amp; Compromise ▸',
      },
      {
        date: '1757–1765',
        title: 'Plassey &amp; Bengal Diwani',
        enq: 'Enq 1',
        leftCue: '◂ Mir Jafar Pact at Plassey',
        rightCue: 'Taxing 20 Million Bengalis ▸',
      },
    ],
    spineRight: [
      {
        date: '1765–1773',
        title: 'Stamp Act &amp; Boston Tea Party',
        enq: 'Enq 4',
        leftCue: '◂ £133m Debt &amp; Tea Monopoly',
        rightCue: '342 Chests &amp; Coercive Acts ▸',
      },
      {
        date: '1776–1783',
        title: '1776 Paradox &amp; Black Loyalists',
        enq: 'Enq 5',
        leftCue: '◂ Yorktown &amp; Treaty of Paris',
        rightCue: '3,000 in Book of Negroes ▸',
      },
      {
        date: '1791–1807',
        title: 'Haiti, Boycotts &amp; 1807 Ban',
        enq: 'Enq 6',
        leftCue: '◂ Louverture &amp; 300k Boycott',
        rightCue: 'Ships Banned; 700k Enslaved ▸',
      },
      {
        date: '1831–1838',
        title: 'Baptist War, £20m &amp; Freedom',
        enq: 'Enq 7',
        leftCue: '◂ Sam Sharpe’s 60,000 Strike',
        rightCue: '£20m Owners &amp; 1 Aug 1838 ▸',
      },
    ],
    renderFooterStrip,
  }).replace(/CENTREFOLD SPREAD/g, 'UNIT MIND-MAP SPREAD');
  html += spineHtml;

  // ==========================================================================
  // PAGE 32: OUTSIDE BACK COVER (KS3 PATHWAYS + 8-ROW LEDGER + QR HUB)
  // ==========================================================================
  html += renderKs2Ks3BackCover({
    unitId: 'first_british_empire',
    pageNum: 32,
    totalPages: TOTAL_PAGES,
    mode: 'ks3',
    keyStageBadge: 'KEY STAGE 3 HISTORY &bull; YEAR 8',
    pagePadding: '4mm 6mm',
    checkpoints: [
      { title: 'Enquiry 1: East India Company & Bengal', focus: 'Causal Pie Chart & Extended Judgement (pp. 2–5)' },
      { title: 'Enquiry 2: Slave Trade & Zong Trial', focus: 'Atlantic Map, 1783 Record & Judgement (pp. 6–9)' },
      { title: 'Enquiry 3: Plantations & Queen Nanny', focus: 'Clash of Historians (Ragatz vs Beckles) (pp. 10–13)' },
      { title: 'Enquiry 4: Thirteen Colonies & Tea Party', focus: 'Panoramic Living Graph & Point of No Return (pp. 14–17)' },
      { title: 'Enquiry 5: American War & Black Loyalists', focus: '1776 Paradox Planner & Milestone Essay (pp. 18–21)' },
      { title: 'Enquiry 6: Haitian Revolution & 1807 Ban', focus: '6-Card Priority Pyramid & Causal Verdict (pp. 22–25)' },
      { title: 'Enquiry 7: Baptist War, £20m & 1838', focus: 'Myth vs Reality Grid & Capstone Verdict (pp. 26–29)' },
      { title: 'Teacher-Designated Assessment Task', focus: 'Synoptic First British Empire Assessment (1600–1838)' },
    ],
    footerQuip:
      'The History Revision Hub • KS3 First British Empire Workbook (1600–1838) • 32-Page Independent Curriculum Resource',
    renderFooterStrip,
  });

  html += `\n</body>\n</html>\n`;
  return html;
}

async function main() {
  console.log(
    'Rendering 32-Page (8 A3 Sheets) 4-Page-per-Enquiry Master Workbook: The First British Empire (1600–1838)...',
  );

  const outDir = path.join(ROOT_DIR, 'public', 'units', 'first_british_empire');
  fs.mkdirSync(outDir, { recursive: true });
  const outHtmlPath = path.join(outDir, 'pupil_workbook.html');
  const html = compileEmpireWorkbook();
  fs.writeFileSync(outHtmlPath, html, 'utf8');
  console.log(`[OK] HTML written to: ${outHtmlPath}`);

  const altUnitsDir = path.join(ROOT_DIR, 'units', 'first_british_empire');
  if (fs.existsSync(altUnitsDir)) {
    fs.writeFileSync(path.join(altUnitsDir, 'pupil_workbook.html'), html, 'utf8');
    console.log(`[OK] HTML mirrored to: ${path.join(altUnitsDir, 'pupil_workbook.html')}`);
  }

  const pdfDir = path.join(ROOT_DIR, 'public', 'pdfs');
  fs.mkdirSync(pdfDir, { recursive: true });
  const outPdfPath = path.join(pdfDir, 'first_british_empire_pupil_workbook.pdf');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    process.env.CHROME_PATH ||
    (process.platform === 'win32'
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 1280, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.evaluateHandle('document.fonts.ready');

  // Automated 32-page DOM overflow + rotated inner-box clipping + uniform 8.5mm line-height gate
  const metrics = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.page')).map((el, i) => {
      const lines = Array.from(el.querySelectorAll('.cornell-row, .wb-ruled-line'));
      const heights = lines.map((l) => Math.round(l.getBoundingClientRect().height * 10) / 10);
      const rot = el.querySelector('.rotated-landscape-inner');
      let rotOverflow = 0;
      let rotEdgeClip = 0;
      if (rot) {
        rotOverflow = Math.max(
          0,
          rot.scrollHeight - rot.clientHeight,
          rot.scrollWidth - rot.clientWidth,
        );
        const slotRect = rot.parentElement.getBoundingClientRect();
        const rotRect = rot.getBoundingClientRect();
        if (
          rotRect.left < slotRect.left - 0.5 ||
          rotRect.right > slotRect.right + 0.5 ||
          rotRect.top < slotRect.top - 0.5 ||
          rotRect.bottom > slotRect.bottom + 0.5
        ) {
          rotEdgeClip = 10;
        }
      }
      const footer = el.querySelector('.page-footer-strip');
      const prevEl = footer ? footer.previousElementSibling : null;
      let footerGap = 0;
      if (footer && prevEl) {
        footerGap = Math.max(
          0,
          Math.round(footer.getBoundingClientRect().top - prevEl.getBoundingClientRect().bottom),
        );
      }
      const utilPct = Math.round(((el.clientHeight - footerGap) / el.clientHeight) * 100);
      return {
        page: i + 1,
        clientH: el.clientHeight,
        scrollH: el.scrollHeight,
        overflow: Math.max(0, el.scrollHeight - el.clientHeight, rotOverflow, rotEdgeClip),
        footerGap,
        utilPct,
        lineCount: lines.length,
        minLinePx: heights.length ? Math.min(...heights) : null,
        maxLinePx: heights.length ? Math.max(...heights) : null,
      };
    });
  });

  console.log('\n--- 32-Page DOM Overflow, Utilization & Line-Spacing Audit ---');
  let hasOverflow = false;
  for (const m of metrics) {
    const status = m.overflow > 0 ? `OVERFLOW +${m.overflow}px` : 'OK (0px)';
    const lineInfo = m.lineCount
      ? ` | lines=${m.lineCount} (${m.minLinePx}px–${m.maxLinePx}px)`
      : '';
    console.log(
      `  Page ${String(m.page).padStart(2, ' ')}: ${status} | util=${m.utilPct}% (gap=${m.footerGap}px)${lineInfo}`,
    );
    if (m.overflow > 0) hasOverflow = true;
  }

  if (hasOverflow) {
    await browser.close();
    throw new Error('DOM overflow detected in one or more pages! Aborting PDF export.');
  }

  // Optional PNG screenshot export when SCREENSHOT_DIR env var is set
  if (process.env.SCREENSHOT_DIR) {
    fs.mkdirSync(process.env.SCREENSHOT_DIR, { recursive: true });
    const pageEls = await page.$$('.page');
    const wanted = process.env.SCREENSHOT_PAGES
      ? new Set(process.env.SCREENSHOT_PAGES.split(',').map((n) => parseInt(n.trim(), 10)))
      : null;
    for (let idx = 0; idx < pageEls.length; idx++) {
      const pNum = idx + 1;
      if (!wanted || wanted.has(pNum)) {
        const pngPath = path.join(
          process.env.SCREENSHOT_DIR,
          `page_${String(pNum).padStart(2, '0')}.png`,
        );
        await pageEls[idx].screenshot({ path: pngPath });
      }
    }
    console.log(`[OK] Rendered PNG page screenshots to: ${process.env.SCREENSHOT_DIR}`);
  }

  await page.pdf({
    path: outPdfPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
  });

  await browser.close();

  await assertPdfPageCount(outPdfPath, TOTAL_PAGES);
  console.log(`\n[SUCCESS] Verified 32-page Skia PDF compiled cleanly to: ${outPdfPath}`);

  const unitData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'data', 'first_british_empire.json'), 'utf8'),
  );
  const sliceLessons = (unitData.lessons || []).map((lesson, idx) => {
    const startPage = 2 + idx * 4;
    return {
      lessonId: lesson.id || `lesson_${idx + 1}`,
      lessonNum: idx + 1,
      startPage,
      endPage: startPage + 3,
      title: lesson.title,
    };
  });
  await sliceWorkbookLessons({
    masterPdfPath: outPdfPath,
    unitId: 'first_british_empire',
    titlePrefix: 'The First British Empire (1600–1838)',
    lessons: sliceLessons,
  });
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
