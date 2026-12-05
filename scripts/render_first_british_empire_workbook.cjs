/**
 * scripts/render_first_british_empire_workbook.cjs
 *
 * GOLD-STANDARD 36-PAGE (9 A3 SHEETS) KS3 PUPIL WORKBOOK COMPILER
 * Unit: Year 8 — The First British Empire (1600–1838)
 *
 * 36-Page Saddle-Stitch Architecture (Zero Blank Pages):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych pairing Robert Clive (c. 1773, NPG 39)
 *    with Olaudah Equiano (1789, British Library) + Lora overview blurb + 7-Enquiry Directory.
 *  - Pages 2–17 (Enquiries 1–4 × 4 Pages each):
 *      * Verso (P) + Recto (P+1): Shared All-5-at-Top Open Cornell Spread
 *        (`render_ks3_cornell_spread.cjs` — pure #000000 monochrome, 35mm Cue | Borderless 8.5mm Lines;
 *        Stage 1 Worked Shorthand on Enquiry 1 Page 2 Lines 1–3 ONLY) + Tier-3 Vocab Tick Strip.
 *      * Verso (P+2): Bespoke Topic-Led Deep Thinking Lab (`causal_pie`, `d3-geo` Atlantic Map + Zong,
 *        Ragatz vs Beckles Historiography Spectrum, Upright SVG Living Tension Graph on p. 16).
 *      * Recto (P+3): Extended Historical Judgement Canvas (26mm monochrome margin + borderless 8.5mm lines
 *        + content-neutral Analytical Connectives).
 *  - Pages 18–19 (SHEET 9 PHYSICAL STAPLED CENTREFOLD):
 *      * Contrasting Artworks & Guided Audio-Guide Gallery (1778 vs 1832):
 *        George Robertson's Roaring River Estate, Jamaica (1778, PD) vs
 *        Adolphe Duperly's Destruction of the Roehampton Estate (Jan 1832, PD)
 *        with Circle-3-Clues callouts, Audio Tour QR deep-links (?tour=...), and Look → Listen → Compare.
 *  - Pages 20–31 (Enquiries 5–7 × 4 Pages each): Same 4p Open Cornell + Lab + Extended Judgement rhythm.
 *  - Pages 32–33: Pure #000000 Photocopier-Safe Unit Mind-Map Synthesis Spine (1600–1838).
 *  - Pages 34–35: Pure #000000 British Exercise-Book Synthesis & Reflection Notes (26mm Margin).
 *  - Page 36: Shared v3 KS3 Editorial Outside Back Cover (`render_ks3_editorial_back_cover.cjs` —
 *    Home Read-Aloud Story Passport QRs + Vertically Aligned Target→Working Band Plumb Line +
 *    Single Unit Checkpoint DIRT + Six Defining Anchor Dates + ?school/?logo/?grading/?atl Customizer).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { generateQrSvg, getCoverAutoFitScript } = require('./components/render_standard_cover.cjs');
const { renderKs3CentrefoldSpine, assertPdfPageCount } = require('./components/render_ks3_centrefold_spine.cjs');
const { getKs3CornellSpreadCss, renderKs3CornellSpread } = require('./components/render_ks3_cornell_spread.cjs');
const {
  getKs3EditorialBackCoverCss,
  getKs3BackCoverCustomizerScript,
  renderKs3EditorialBackCover,
} = require('./components/render_ks3_editorial_back_cover.cjs');
const { sliceWorkbookLessons } = require('./lib/slice_workbook_lessons.cjs');
const ATLANTIC_MAP = require('./components/atlantic_triangular_map_svg.json');

const ROOT_DIR = path.resolve(__dirname, '..');
const UNIT_ID = 'first_british_empire';
const TOTAL_PAGES = 36;
const HUB_BASE = 'https://historyrevisionhub.co.uk';

function getLessonBasePage(idx) {
  // Enquiries 1–4 sit on pp. 2–17; Centrefold sits on pp. 18–19; Enquiries 5–7 sit on pp. 20–31
  return idx < 4 ? 2 + idx * 4 : 4 + idx * 4;
}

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

const STAGE1_CORNELL_MODEL = [
  {
    cue: '[1.1] 1600 Charter',
    note: '31 Dec 1600: Eliz. I charter → 218 London merchants (£68k)',
  },
  {
    cue: 'Why a monopoly?',
    note: 'Monopoly = 0 English rivals east of Cape; pepper cargo → 300%+ profit',
  },
  {
    cue: 'Mughal contrast?',
    note: 'England = minor island vs vast Mughal Empire → needed private ships, not taxes',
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
      return `data:${mime};base64,${fs.readFileSync(cand).toString('base64')}`;
    }
  }
  return '';
}

function renderFooterStrip(pageNum, quip, totalPages = TOTAL_PAGES) {
  const isEven = pageNum % 2 === 0;
  const left = isEven
    ? `<span class="footer-page-num">Page ${pageNum} of ${totalPages} &bull; The History Revision Hub</span>`
    : `<span class="footer-quip">${esc(quip)}</span>`;
  const right = isEven
    ? `<span class="footer-quip">${esc(quip)}</span>`
    : `<span class="footer-page-num">The History Revision Hub &bull; Page ${pageNum} of ${totalPages}</span>`;
  return `<div class="page-footer-strip">${left}${right}</div>`;
}

function renderRuledLines(count, withMargin = false, noTopBorder = false) {
  const rows = Array.from({ length: count })
    .map(() => `<div class="wb-ruled-line ruled-line"></div>`)
    .join('');
  if (withMargin) {
    return `
      <div class="wb-ruled-stack" style="position: relative;${noTopBorder ? ' border-top: none;' : ''}">
        <div style="position: absolute; top: 0; bottom: 0; left: 26mm; width: 1.3px; background: #000000;"></div>
        ${rows}
      </div>`;
  }
  return `<div class="wb-ruled-stack"${noTopBorder ? ' style="border-top: none;"' : ''}>${rows}</div>`;
}

// ============================================================================
// REAL 50M NATURAL EARTH CARTOGRAPHIC SVG FOR TRIANGULAR TRADE (PAGE 8)
// ============================================================================
function renderAccurateAtlanticMapSvg(heightMm = 70) {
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

      <path d="${tropicLine}" fill="none" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <text x="14" y="167" font-family="Inter, sans-serif" font-size="6.5" font-weight="700" fill="#475569">Tropic of Cancer</text>
      <path d="${eqLine}" fill="none" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <text x="14" y="263" font-family="Inter, sans-serif" font-size="6.5" font-weight="700" fill="#475569">Equator (0°)</text>

      <path d="${landPathD}" fill="#f1f5f9" stroke="none"/>
      <path d="${landPathD}" fill="url(#land-dots)" stroke="#000000" stroke-width="1.05" stroke-linejoin="round"/>

      <text x="404" y="14" font-family="Inter, sans-serif" font-size="8.2" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">BRITAIN</text>
      <text x="418" y="68" font-family="Inter, sans-serif" font-size="8" font-weight="800" fill="#000000" letter-spacing="0.5" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">EUROPE</text>
      <text x="418" y="198" font-family="Inter, sans-serif" font-size="9" font-weight="900" fill="#000000" letter-spacing="0.6" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">WEST</text>
      <text x="418" y="209" font-family="Inter, sans-serif" font-size="9" font-weight="900" fill="#000000" letter-spacing="0.6" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">AFRICA</text>
      <text x="38" y="48" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">NORTH</text>
      <text x="38" y="58" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">AMERICA</text>
      <text x="88" y="170" font-family="Inter, sans-serif" font-size="8" font-weight="900" fill="#000000" letter-spacing="0.3" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">CARIBBEAN</text>
      <text x="128" y="286" font-family="Inter, sans-serif" font-size="8.2" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">SOUTH AMERICA</text>
      <text x="242" y="136" font-family="Inter, sans-serif" font-size="8.5" font-weight="800" font-style="italic" fill="#334155" text-anchor="middle" letter-spacing="1.2">ATLANTIC OCEAN</text>

      <g transform="translate(454, 272)">
        <circle cx="0" cy="0" r="11" fill="#ffffff" stroke="#000000" stroke-width="1"/>
        <polygon points="0,-9 3,2 0,-1 -3,2" fill="#000000"/>
        <text x="0" y="8.5" font-family="Inter, sans-serif" font-size="6.8" font-weight="900" text-anchor="middle" fill="#000000">N</text>
      </g>

      ${ports
        .map(
          (p) => `
        <circle cx="${p.x}" cy="${p.y}" r="2.6" fill="#000000" stroke="#ffffff" stroke-width="0.9"/>
        <text x="${(p.x + p.dx).toFixed(1)}" y="${(p.y + p.dy).toFixed(1)}" font-family="Inter, sans-serif" font-size="7.1" font-weight="800" text-anchor="${p.anchor}" fill="#000000" paint-order="stroke" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round">${esc(p.name)}</text>`,
        )
        .join('')}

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
// SPREAD A (P & P+1): SHARED OPEN CORNELL SPREAD (#000000 MONOCHROME)
// ============================================================================
function renderEnquiryCornellSpread(lesson, lessonNum, basePage) {
  const cleanTitle = String(lesson.title || '').replace(/^Enquiry\s*\d+\s*:\s*/i, '');
  const enqQ = lesson.enquiry || lesson.enquiry_question || lesson.enquiryQuestion || '';
  const stages = (lesson.workbook_stages || []).slice(0, 5).map((st, idx) => ({
    stage: st.stage || idx + 1,
    dates: lesson.spine_mode === 'thematic' ? st.theme || st.date || st.dates || '' : st.date || st.dates || '',
    paraRef: st.paraRef || st.para_ref || `[${lessonNum}.${idx + 1}]`,
    question: st.question || st.questionHeading || st.heading || '',
  }));

  return renderKs3CornellSpread({
    unitId: UNIT_ID,
    lessonId: lesson.id || `lesson_${lessonNum}`,
    lessonNum,
    startPage: basePage,
    totalPages: TOTAL_PAGES,
    title: cleanTitle,
    enquiry: enqQ,
    stages,
    vocab: (lesson.vocab || []).slice(0, 6),
    workedStage1Model: lessonNum === 1 ? STAGE1_CORNELL_MODEL : null,
    versoRows: 26,
    rectoRows: 28,
    unitLabel: 'YEAR 8 &bull; THE FIRST BRITISH EMPIRE (1600–1838)',
    nextSpreadLabel: `Next: Thinking Lab (p. ${basePage + 2}) &rarr; Judgement (p. ${basePage + 3})`,
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
  });
}

// ============================================================================
// SPREAD B — PAGE P+2 (LEFT VERSO): PURE #000000 TOPIC-LED THINKING LAB
// ============================================================================
function renderThinkingLabVersoBody(r, lessonNum, nextPageNum) {
  if (r.archetype === 'causal_pie') {
    return `
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 7px 9px; margin-bottom: 5px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 3.5px; margin-bottom: 6px;">
          <span style="font-size: 8.2pt; font-weight: 900; text-transform: uppercase;">Task 1A &bull; Divide 100% Across Drivers [A]–[D]</span>
          <span style="font-size: 7.1pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB ENABLED</span>
        </div>
        <div style="display: grid; grid-template-columns: 70mm 1fr; gap: 10px; align-items: center;">
          <div style="text-align: center;">
            <svg viewBox="0 0 220 205" style="width: 66mm; height: 61mm; display: block; margin: 0 auto;">
              <line x1="110" y1="24" x2="110" y2="176" stroke="#64748b" stroke-width="0.9" stroke-dasharray="3 3"/>
              <line x1="34" y1="100" x2="186" y2="100" stroke="#64748b" stroke-width="0.9" stroke-dasharray="3 3"/>
              <line x1="56.3" y1="46.3" x2="163.7" y2="153.7" stroke="#94a3b8" stroke-width="0.75" stroke-dasharray="2 4"/>
              <line x1="163.7" y1="46.3" x2="56.3" y2="153.7" stroke="#94a3b8" stroke-width="0.75" stroke-dasharray="2 4"/>
              <circle cx="110" cy="100" r="76" fill="#ffffff" stroke="#000000" stroke-width="2.4"/>
              <circle cx="110" cy="100" r="3.6" fill="#000000"/>
              <text x="110" y="14" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.8" font-weight="900" fill="#000000">0%</text>
              <text x="195" y="103" text-anchor="start" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#000000">25%</text>
              <text x="110" y="195" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#000000">50%</text>
              <text x="25" y="103" text-anchor="end" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#000000">75%</text>
            </svg>
            <div style="font-size: 7.1pt; font-weight: 800; margin-top: 2px;">
              Draw 4 wedges from the centre dot &amp; label [A]–[D] (sum = 100%)
            </div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 5px;">
            <div style="font-size: 8.5pt; font-weight: 800; line-height: 1.26;">
              ${esc(r.question)}
            </div>
            ${(r.factors || [])
              .map(
                (f) => `
            <div style="border: 1.2px solid #000000; border-left: 3.5px solid #000000; padding: 4px 7px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
              <div style="min-width: 0; flex: 1;">
                <div style="font-size: 8.1pt; font-weight: 900;">[${esc(f.code)}] ${esc(f.label)}</div>
                <div style="font-size: 7.1pt; font-weight: 600; color: #1e293b;">${esc(f.hint)}</div>
              </div>
              <div style="width: 22mm; height: 8.5mm; border: 1.3px solid #000000; display: flex; align-items: center; justify-content: flex-end; padding: 0 5px; font-size: 8.2pt; font-weight: 900; flex-shrink: 0;">
                %
              </div>
            </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>

      <div>
        <div style="font-size: 8.2pt; font-weight: 900; margin-bottom: 1.5px;">
          Task 1B &bull; Evidence Builder (Prepare for Facing Page ${nextPageNum}):
        </div>
        <div style="font-size: 7.3pt; font-weight: 600; margin-bottom: 2px;">
          Record dates, people, and events from your Cornell Notes for factors [A]–[D], and explain one direct link between two slices:
        </div>
        ${renderRuledLines(20, false)}
      </div>`;
  }

  if (r.archetype === 'map_and_source') {
    return `
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 5.5px 8px; margin-bottom: 5px;">
        <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 4px;">
          ${esc(r.mapTask.prompt)}
        </div>
        <div style="display: grid; grid-template-columns: 114mm 1fr; gap: 8px; align-items: stretch;">
          <div>${renderAccurateAtlanticMapSvg(68)}</div>
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 4.5px;">
            ${r.mapTask.boxes
              .map(
                (bx) => `
            <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 3.5px 6px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
              <div style="font-size: 7.6pt; font-weight: 900;">${esc(bx.leg)}</div>
              <div style="height: 7mm; border-bottom: 0.85px solid #000000;"></div>
              <div style="height: 7mm; border-bottom: 0.85px solid #000000;"></div>
            </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-left: 4px solid #000000; padding: 5.5px 8.5px; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px;">
          <span style="background: #000000; color: #ffffff; font-size: 7.0pt; font-weight: 900; padding: 1.5px 6px;">
            ${esc(r.sourceTask.badge)}
          </span>
          <span style="font-size: 7.1pt; font-weight: 800;">Underline Two Dehumanising Phrases</span>
        </div>
        <div style="font-size: 7.5pt; font-weight: 700; margin-bottom: 3px;">
          ${esc(r.sourceTask.attribution)}
        </div>
        <div style="font-size: 9.3pt; line-height: 1.42; font-weight: 500; padding: 5px 8px; border-left: 3px solid #000000; background: #f8fafc;">
          ${esc(r.sourceTask.extract)}
        </div>
      </div>

      <div>
        <div style="font-size: 8.0pt; font-weight: 900; margin-bottom: 2px;">
          Task 2B &bull; Close-Reading Notes (Zong 1781 &amp; Granville Sharp): Jot down the two phrases you underlined and two factual details from your Cornell Notes:
        </div>
        ${renderRuledLines(15, false)}
      </div>`;
  }

  if (r.archetype === 'historiography_spectrum') {
    return `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 5px;">
        ${[r.interp1, r.interp2]
          .map(
            (ip) => `
        <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 6.5px 8px; display: flex; flex-direction: column;">
          <div style="background: #000000; color: #ffffff; font-size: 6.9pt; font-weight: 900; padding: 2px 6px; text-transform: uppercase; margin-bottom: 3.5px;">
            ${esc(ip.label)}
          </div>
          <div style="font-size: 7.7pt; font-weight: 800; margin-bottom: 3px;">
            ${esc(ip.author)}
          </div>
          <div style="font-size: 9.2pt; line-height: 1.4; font-weight: 500; flex: 1;">
            ${esc(ip.extract)}
          </div>
        </div>`,
          )
          .join('')}
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 5.5px 8.5px; margin-bottom: 5px;">
        <div style="font-size: 8.3pt; font-weight: 800; margin-bottom: 3px;">
          ${esc(r.spectrumPrompt)}
        </div>
        <svg viewBox="0 0 520 42" style="width: 100%; height: 14mm; display: block;">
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
        <div style="display: flex; justify-content: space-between; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">
          <span>0 = ${esc(r.leftPole)}</span>
          <span>10 = ${esc(r.rightPole)}</span>
        </div>
      </div>

      <div>
        <div style="font-size: 8.2pt; font-weight: 900; margin-bottom: 1.5px;">
          Task 3B &bull; Comparing the Two Historians (Prepare for Page ${nextPageNum}):
        </div>
        <div style="font-size: 7.3pt; font-weight: 600; margin-bottom: 2px;">
          Explain the main difference between Lowell Ragatz&rsquo;s view and Hilary Beckles&rsquo;s view of enslaved resistance and the 1739 Maroon Treaty, quoting one phrase from each extract:
        </div>
        ${renderRuledLines(20, false)}
      </div>`;
  }

  // ENQUIRY 4 (p. 16): UPRIGHT FULL-WIDTH SVG LIVING TENSION GRAPH (ZERO CSS ROTATE CLIPPING)
  if (r.archetype === 'living_graph') {
    const events = r.events || [];
    const yLabels = {
      10: '10 — Open Rebellion',
      8: '8 — Street Violence',
      6: '6 — Bitter Crisis',
      4: '4 — Tax Boycotts',
      2: '2 — Grumbling',
      0: '0 — Loyal Calm',
    };
    const labelLines = [
      '£133m Debt &|Proclamation Line',
      'Stamp Act &|Import Boycotts',
      'Boston Massacre|& Revere Print',
      'East India Company|Tea Act Monopoly',
      '342 Chests &|Coercive Acts',
    ];
    return `
      <div style="border: 1.4px solid #000000; padding: 4.5px 9px; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px;">
          <span style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase;">
            Task 4A &bull; Plot Tension (0–10), Join With a Ruler &amp; Circle Your Point of No Return
          </span>
          <span style="font-size: 7.0pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px; white-space: nowrap;">
            LIVE CLASS LAB ENABLED
          </span>
        </div>
        <svg viewBox="0 0 920 385" style="width: 100%; max-height: 76mm; height: auto; display: block;">
          ${Array.from({ length: 11 })
            .map((_, idx) => {
              const val = 10 - idx;
              const y = 18 + idx * 29.5;
              const isEven = val % 2 === 0;
              const lbl = yLabels[val] || String(val);
              return `
                <line x1="184" y1="${y}" x2="904" y2="${y}" stroke="${isEven ? '#000000' : '#94a3b8'}" stroke-width="${val === 0 ? '2.1' : isEven ? '0.9' : '0.6'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                <text x="176" y="${y + 3.5}" font-family="Inter, sans-serif" font-size="${isEven ? '9.8' : '8.6'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="#000000">${esc(lbl)}</text>`;
            })
            .join('')}
          <line x1="184" y1="12" x2="184" y2="316" stroke="#000000" stroke-width="2.2"/>
          <text x="14" y="166" font-family="Inter, sans-serif" font-size="10.0" font-weight="900" text-anchor="middle" transform="rotate(-90 14,166)" fill="#000000" letter-spacing="0.3">COLONIAL TENSION SCORE (0–10)</text>
          ${events
            .slice(0, 5)
            .map((ev, i) => {
              const x = 250 + i * 150;
              const [line1, line2] = (labelLines[i] || String(ev.label || '')).split('|');
              return `
                <line x1="${x}" y1="18" x2="${x}" y2="320" stroke="#000000" stroke-width="1.2"/>
                <circle cx="${x}" cy="313" r="3.8" fill="#000000"/>
                <text x="${x}" y="339" font-family="Inter, sans-serif" font-size="10.4" font-weight="900" text-anchor="middle" fill="#000000">${esc(ev.stage)}</text>
                <text x="${x}" y="356" font-family="Inter, sans-serif" font-size="9.3" font-weight="700" text-anchor="middle" fill="#000000">${esc(line1 || '')}</text>
                ${line2 ? `<text x="${x}" y="371" font-family="Inter, sans-serif" font-size="9.3" font-weight="700" text-anchor="middle" fill="#000000">${esc(line2)}</text>` : ''}`;
            })
            .join('')}
        </svg>
      </div>

      <div>
        <div style="font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">
          Task 4B &bull; Defend Your &ldquo;Point of No Return&rdquo; (Write 4–6 Word Proof Next to Each Dot, Then Draft Evidence for Page ${nextPageNum}):
        </div>
        ${renderRuledLines(10, false)}
        <div style="font-size: 8.1pt; font-weight: 900; margin: 4px 0 2px 0;">
          Task 4C &bull; Contrast Turning Points: Why Did the 1773 Tea Crisis Escalate Beyond the 1765 Stamp Act Boycotts?
        </div>
        ${renderRuledLines(9, false)}
      </div>`;
  }

  if (r.archetype === 'paradox_milestone_essay') {
    return `
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 5.5px 8.5px; margin-bottom: 5px;">
        <div style="font-size: 7.9pt; font-weight: 900; text-transform: uppercase; margin-bottom: 4px;">
          Task 5A &bull; Unpacking the 1776 Revolutionary Paradox
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
          <div style="border: 1.2px solid #000000; padding: 4.5px 7px;">
            <div style="font-size: 8.0pt; font-weight: 900; margin-bottom: 1.5px;">${esc(r.paradoxBox.leftLabel)}</div>
            <div style="font-size: 7.5pt; font-weight: 600; margin-bottom: 2px;">${esc(r.paradoxBox.leftPrompt)}</div>
            ${renderRuledLines(6, false)}
          </div>
          <div style="border: 1.2px solid #000000; padding: 4.5px 7px;">
            <div style="font-size: 8.0pt; font-weight: 900; margin-bottom: 1.5px;">${esc(r.paradoxBox.rightLabel)}</div>
            <div style="font-size: 7.5pt; font-weight: 600; margin-bottom: 2px;">${esc(r.paradoxBox.rightPrompt)}</div>
            ${renderRuledLines(6, false)}
          </div>
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 5px;">
        <div style="background: #000000; color: #ffffff; padding: 3px 8px; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">
          Task 5B &bull; Two-Sided Milestone Essay Planner (Use on Facing Page ${nextPageNum})
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr;">
          <div style="padding: 4.5px 8px; border-right: 1.2px solid #000000;">
            <div style="font-size: 7.9pt; font-weight: 900; margin-bottom: 1.5px;">Side 1: Foreign Intervention (1778–1781)</div>
            <div style="font-size: 7.1pt; font-weight: 600; margin-bottom: 2px;">Battles, navies, commanders &amp; dates supporting the statement:</div>
            ${renderRuledLines(14, false)}
          </div>
          <div style="padding: 4.5px 8px;">
            <div style="font-size: 7.9pt; font-weight: 900; margin-bottom: 1.5px;">Side 2: Patriot Resistance &amp; British Errors (1775–1777)</div>
            <div style="font-size: 7.1pt; font-weight: 600; margin-bottom: 2px;">Events, geography &amp; turning points challenging the statement:</div>
            ${renderRuledLines(14, false)}
          </div>
        </div>
      </div>

      <div>
        <div style="font-size: 8.0pt; font-weight: 900; margin-bottom: 1.5px;">
          Task 5C &bull; My Overall Thesis Before Writing on Facing Page ${nextPageNum}:
        </div>
        ${renderRuledLines(5, false)}
      </div>`;
  }

  if (r.archetype === 'weighing_pyramid') {
    return `
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 6px 8.5px; margin-bottom: 5px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <span style="font-size: 7.9pt; font-weight: 900; text-transform: uppercase;">
            Task 6A &bull; Six Drivers Behind the 1807 Slave Trade Act
          </span>
          <span style="font-size: 7.0pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB ENABLED</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4.5px 8px; margin-bottom: 7px;">
          ${(r.cards || [])
            .map(
              (c) => `
          <div style="border: 1.2px solid #000000; padding: 4px 7px; font-size: 8.1pt; font-weight: 800; background: #f8fafc;">
            ${esc(c)}
          </div>`,
            )
            .join('')}
        </div>

        <div style="display: flex; flex-direction: column; align-items: center; gap: 4.5px;">
          <div style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">
            Rank All 6 Cards Into Your 3-Tier Priority Pyramid (Card # + Key Fact)
          </div>
          <div style="width: 82mm; height: 11.5mm; border: 1.8px solid #000000; display: flex; align-items: center; padding: 0 8px; font-size: 8.1pt; font-weight: 900;">
            #1 Peak:
          </div>
          <div style="display: flex; gap: 7px;">
            <div style="width: 72mm; height: 11mm; border: 1.5px solid #000000; display: flex; align-items: center; padding: 0 8px; font-size: 7.9pt; font-weight: 800;">#2:</div>
            <div style="width: 72mm; height: 11mm; border: 1.5px solid #000000; display: flex; align-items: center; padding: 0 8px; font-size: 7.9pt; font-weight: 800;">#3:</div>
          </div>
          <div style="display: flex; gap: 6px;">
            <div style="width: 56mm; height: 10.5mm; border: 1.3px solid #000000; display: flex; align-items: center; padding: 0 7px; font-size: 7.7pt; font-weight: 800;">#4:</div>
            <div style="width: 56mm; height: 10.5mm; border: 1.3px solid #000000; display: flex; align-items: center; padding: 0 7px; font-size: 7.7pt; font-weight: 800;">#5:</div>
            <div style="width: 56mm; height: 10.5mm; border: 1.3px solid #000000; display: flex; align-items: center; padding: 0 7px; font-size: 7.7pt; font-weight: 800;">#6:</div>
          </div>
        </div>
      </div>

      <div>
        <div style="font-size: 8.1pt; font-weight: 900; margin-bottom: 1.5px;">
          Task 6B &bull; Connecting Two Tiers (Prepare for Facing Page ${nextPageNum}):
        </div>
        <div style="font-size: 7.3pt; font-weight: 600; margin-bottom: 2px;">
          Explain how one driver from the Caribbean (Cards 1–2) and one campaign inside Britain (Cards 3–6) reinforced each other before 1807:
        </div>
        ${renderRuledLines(21, false)}
      </div>`;
  }

  // Default: `myth_reality_capstone` (Enquiry 7 Page 30)
  return `
    <div style="border: 1.5px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 6px;">
      <div style="display: grid; grid-template-columns: 72mm 1fr; background: #000000; color: #ffffff; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
        <div style="padding: 4px 8px; border-right: 1px solid #ffffff;">Common Public Myth</div>
        <div style="padding: 4px 8px;">Historical Reality &amp; Factual Proof (From Your Cornell Notes)</div>
      </div>
      ${(r.myths || [])
        .map(
          (m, idx) => `
      <div style="display: grid; grid-template-columns: 72mm 1fr; border-top: ${idx > 0 ? '1.3px solid #000000' : 'none'};">
        <div style="padding: 7px 8.5px; border-right: 1.3px solid #000000; font-size: 9.4pt; font-weight: 800; line-height: 1.34; display: flex; align-items: center; background: #f8fafc;">
          ${esc(m.myth)}
        </div>
        <div style="padding: 3px 8px; display: flex; flex-direction: column;">
          ${renderRuledLines(6, false, true)}
        </div>
      </div>`,
        )
        .join('')}
    </div>

    <div>
      <div style="font-size: 8.2pt; font-weight: 900; margin-bottom: 1.5px;">
        Task 7B &bull; Weighing Pressure From Below vs Reform From Above (1600–1838):
      </div>
      <div style="font-size: 7.3pt; font-weight: 600; margin-bottom: 2px;">
        List two turning points across the whole unit where enslaved or colonised people forced Westminster&rsquo;s hand, ready for your Capstone Verdict on Page ${nextPageNum}:
      </div>
      ${renderRuledLines(9, false)}
    </div>`;
}

function renderThinkingLabVersoPage(lesson, lessonNum, pageNum) {
  const r = lesson.workbook_recto;
  const notesStart = pageNum - 2;
  const notesEnd = pageNum - 1;
  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${lessonNum} THINKING LAB (LEFT VERSO) -->
  <div class="page page-container verso-page" id="page-${pageNum}">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">${esc(/^enquiry\s+\d+/i.test(r.kicker || '') ? r.kicker : `Enquiry ${lessonNum} • ${r.kicker || 'Deep Thinking Lab'}`)}</div>
            <h2 class="wb-h1" style="font-size: 12.8pt;">${esc(r.title)}</h2>
            ${r.cornellBridge ? `<div style="font-size: 7.4pt; font-weight: 600; margin-top: 2px;"><strong>Bridge From Cornell Notes (pp. ${notesStart}–${notesEnd}):</strong> ${esc(r.cornellBridge)}</div>` : ''}
          </div>
          <div class="wb-pill-box">Thinking Lab &rarr; Judgement (p. ${pageNum + 1})</div>
        </div>
        ${renderThinkingLabVersoBody(r, lessonNum, pageNum + 1)}
      </div>
      ${renderFooterStrip(pageNum, `Enquiry ${lessonNum} Thinking Lab • Keep this page open beside Page ${pageNum + 1} as you write your extended judgement.`)}
    </div>
  </div>`;
}

// ============================================================================
// SPREAD B — PAGE P+3 (RIGHT RECTO): EXTENDED HISTORICAL JUDGEMENT (BORDERLESS 8.5MM)
// ONLY place carrying .recto-task-stem so Parity Linter asserts exact 7/7!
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
  const judgementLines = ({ 1: 27, 2: 26, 3: 27, 4: 26, 5: 26, 6: 27, 7: 26 })[lessonNum] || 26;

  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${lessonNum} EXTENDED HISTORICAL JUDGEMENT (RIGHT RECTO) -->
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Enquiry ${lessonNum} &bull; Extended Historical Judgement</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">${esc(cleanTitle)}</h2>
            <div style="font-size: 7.3pt; font-weight: 600; margin-top: 2px;">
              <strong>Use Facing Thinking Lab (p. ${pageNum - 1}) &amp; Cornell Notes (pp. ${pageNum - 3}–${pageNum - 2}):</strong> Ground every claim in dates, names &amp; Tier-3 terms.
            </div>
          </div>
          <div class="wb-pill-box">26mm Margin &bull; 8.5mm Lines</div>
        </div>

        <div style="border: 1.5px solid #000000; border-left: 4.5px solid #000000; padding: 5px 9px; margin-bottom: 4px; background: #f8fafc;">
          <div class="recto-task-stem" style="font-size: 9.5pt; font-weight: 800; line-height: 1.32; color: #000000; margin-bottom: 3.5px;">
            ${esc(promptText)}
          </div>
          <div style="font-size: 7.4pt; line-height: 1.3; color: #000000; border-top: 0.9px solid #cbd5e1; padding-top: 3px;">
            <strong>Analytical Connectives:</strong> ${esc(stems)}
          </div>
        </div>

        <div style="display: flex; border-bottom: 1.2px solid #000000; font-size: 6.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
          <div style="width: 26mm; flex-shrink: 0; padding: 2px 4px 2px 0; border-right: 1.3px solid #000000;">Para / Plan</div>
          <div style="flex: 1; padding: 2px 0 2px 7px;">Extended Disciplinary Response &bull; Argument, Precise Evidence &amp; Sustained Judgement</div>
        </div>
        ${renderRuledLines(judgementLines, true)}

        <div style="border: 1.2px solid #000000; padding: 3px 8px; margin-top: 5px; background: #f8fafc; display: flex; justify-content: space-between; align-items: center; font-size: 7.0pt; font-weight: 800;">
          <span><strong>SELF-CHECK:</strong></span>
          <span>&#9744; Specific Dates &amp; Names</span>
          <span>&#9744; Tier-3 Vocabulary Used</span>
          <span>&#9744; Links / Contrasts Explained</span>
          <span>&#9744; Clear Overall Judgement</span>
        </div>
      </div>

      ${renderFooterStrip(pageNum, `Enquiry ${lessonNum} Extended Judgement • Add your key takeaways to the Unit Mind-Map Spine on Pages 32–33.`)}
    </div>
  </div>`;
}

// ============================================================================
// SHEET 9 CENTREFOLD: CONTRASTING ARTWORKS & AUDIO-GUIDE SPREAD (pp. 18–19)
// 1778 Planter Propaganda Fantasy vs 1832 Roehampton Baptist War Resistance
// ============================================================================
function renderCentrefoldArtworksSpread() {
  const leftImg = getBase64Image('/images/upgraded/ks3-early/fbe_l3_banner_roaring_river_jamaica_1778.jpg');
  const rightImg = getBase64Image('/images/ks3_fbe/fbe_l7_b2_duperly_roehampton_baptist_war_1832.jpg');

  const qrLeft = generateQrSvg(`${HUB_BASE}/?unit=${UNIT_ID}&lesson=3&tour=fbe_cf_roaring_river_1778`, 64);
  const qrRight = generateQrSvg(`${HUB_BASE}/?unit=${UNIT_ID}&lesson=7&tour=fbe_cf_roehampton_1832`, 64);

  const page18 = `
  <div class="page page-container verso-page" id="page-18">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Left) &bull; Artwork A: 1778 &bull; Planter Propaganda Fantasy</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Annotate: Roaring River Estate, Jamaica (1778)</h2>
          </div>
          <div class="wb-pill-box">Centrefold Step 1 of 3</div>
        </div>

        <div style="display: grid; grid-template-columns: 112mm 1fr; gap: 8px; margin-bottom: 5px; align-items: stretch;">
          <div style="border: 1.6px solid #000000; padding: 3.5px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
            <img src="${leftImg}" alt="James Mason after George Robertson, Roaring River Estate, Jamaica (1778)" style="width: 100%; height: 82mm; object-fit: contain; display: block;">
            <div style="font-size: 6.8pt; font-weight: 700; line-height: 1.24; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
              <strong>James Mason after George Robertson</strong>, <em>Roaring River Estate, Jamaica</em> (1778 engraving for William Beckford, PD)
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.3px solid #000000; padding: 6px 8px;">
              <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
                1. LOOK &bull; Circle &amp; Label 3 Clues On This Engraving
              </div>
              <div style="font-size: 7.3pt; line-height: 1.38;">
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 1 (Upper Canopy):</strong> Sunlit royal palms &amp; lush riverside parkland.</div>
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 2 (Shallow Ford):</strong> Two calm figures beside a basket &amp; grazing cattle.</div>
                <div><strong>&#9711; Clue 3 (Shaded Trees):</strong> Zero cane gangs, overseers, whips, or boiling houses.</div>
              </div>
            </div>

            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrLeft}</div>
              <div style="font-size: 7.2pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.5pt;">2. LISTEN &bull; Audio Guide A</div>
                <div style="font-weight: 700;">Scan QR (Male Historian &bull; ~30s)</div>
                <div style="font-size: 6.8pt; color: #334155;">Opens <em>Planter’s Myth (1778)</em>.</div>
              </div>
            </div>

            <div style="border: 1.1px solid #000000; padding: 5.5px 8px; font-size: 7.1pt; line-height: 1.32; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">Commissioned Context (1778):</div>
              <div>Engraved for absentee sugar planter <strong>William Beckford</strong> to display Jamaican estates as peaceful Eden rather than brutal forced labour.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Step 2 Notes (Artwork A &bull; 1778): What 3 visual choices make plantation slavery look peaceful &amp; natural here?</div>
          ${renderRuledLines(10, false)}
          <div style="font-size: 8pt; font-weight: 900; margin: 4px 0 2px 0;">Step 3A &bull; Hidden Silences: What realities of 16-hour sugar cane harvests &amp; Maroon mountains does Robertson hide?</div>
          ${renderRuledLines(9, false)}
        </div>
      </div>
      ${renderFooterStrip(18, 'Sheet 9 Physical Centrefold (Left) • Follow across the staple to Roehampton Estate (1832) on Page 19.')}
    </div>
  </div>`;

  const page19 = `
  <div class="page page-container recto-page" id="page-19">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Right) &bull; Artwork B: 1832 &bull; Enslaved Resistance From Below</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Compare: Destruction of Roehampton Estate (1832)</h2>
          </div>
          <div class="wb-pill-box">Centrefold Steps 2 &amp; 3</div>
        </div>

        <div style="display: grid; grid-template-columns: 112mm 1fr; gap: 8px; margin-bottom: 5px; align-items: stretch;">
          <div style="border: 1.6px solid #000000; padding: 3.5px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
            <img src="${rightImg}" alt="Adolphe Duperly, Destruction of the Roehampton Estate, January 1832 (Baptist War)" style="width: 100%; height: 80mm; object-fit: contain; display: block;">
            <div style="font-size: 6.8pt; font-weight: 700; line-height: 1.24; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
              <strong>Adolphe Duperly</strong>, <em>Destruction of the Roehampton Estate, January 1832</em> (St James Parish, Jamaica, PD)
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.3px solid #000000; padding: 6px 8px;">
              <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
                1. LOOK &bull; Circle &amp; Label 3 Clues On This Lithograph
              </div>
              <div style="font-size: 7.3pt; line-height: 1.38;">
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 1 (Centre Blaze):</strong> Sugar mill &amp; boiling works engulfed in orange flames.</div>
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 2 (Lower-Left Ridge):</strong> Enslaved fighters raising burning torches high.</div>
                <div><strong>&#9711; Clue 3 (Right Hillside):</strong> Conch-horn signallers, estate huts &amp; distant militia column.</div>
              </div>
            </div>

            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrRight}</div>
              <div style="font-size: 7.2pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.5pt;">2. LISTEN &bull; Audio Guide B</div>
                <div style="font-weight: 700;">Scan QR (Female Historian &bull; ~30s)</div>
                <div style="font-size: 6.8pt; color: #334155;">Opens <em>Roehampton (1832)</em>.</div>
              </div>
            </div>

            <div style="border: 1.1px solid #000000; padding: 5.5px 8px; font-size: 7.1pt; line-height: 1.32; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">Archival Context (Jan 1832):</div>
              <div>Drawn during <strong>Sam Sharpe’s Baptist War</strong> (60,000+ enslaved strikers across Jamaica), destroying &pound;1m+ of estate property and hastening the 1833 Act.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Step 2 Notes (Lithograph B &bull; 1832): How does Duperly show organised rebellion across the plantation landscape?</div>
          ${renderRuledLines(9, false)}
          <div style="font-size: 8pt; font-weight: 900; margin: 4px 0 1px 0;">Step 3B &bull; ACROSS-THE-STAPLE COMPARE (1778 vs 1832): How does Roehampton shatter Robertson’s 1778 fantasy?</div>
          <div style="font-size: 7pt; font-style: italic; margin-bottom: 1.5px;">Compare: Who controls the landscape? &bull; What role do enslaved Jamaicans play? &bull; Why did planters fear 1832?</div>
          ${renderRuledLines(10, false)}
        </div>
      </div>
      ${renderFooterStrip(19, 'Sheet 9 Physical Centrefold (Right) • Carry this 1778 vs 1832 contrast into Enquiries 5–7 (pp. 20–31).')}
    </div>
  </div>`;

  return page18 + page19;
}

// ============================================================================
// PAGES 34–35: PURE #000000 BRITISH EXERCISE-BOOK NOTES & SYNTHESIS CANVAS
// ============================================================================
function renderExerciseBookSpread() {
  const p34 = `
  <div class="page page-container verso-page" id="page-34">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Synthesis &amp; Revision Canvas (Part 1) &bull; Year 8 Extended Drafting</div>
            <h2 class="wb-h1" style="font-size: 12.8pt;">How Did Trade, Slavery &amp; Resistance From Below Reshape the First Empire?</h2>
          </div>
          <div class="wb-pill-box">26mm Monochrome Margin</div>
        </div>

        <div style="border: 1.2px solid #000000; padding: 5px 8px; margin-bottom: 6px; font-size: 7.4pt; line-height: 1.32;">
          <strong>Synoptic Synthesis Brief:</strong> Use this clean canvas for redrafted paragraphs, DIRT targets, or paired evidence notes linking
          <strong>Bengal &amp; EIC</strong> (pp. 2–5), <strong>Atlantic Slavery &amp; Zong</strong> (pp. 6–9), <strong>Queen Nanny</strong> (pp. 10–13),
          <strong>Boston &amp; 1776</strong> (pp. 14–17, 20–23), <strong>Haiti &amp; 1807</strong> (pp. 24–27), and <strong>1831–38 Freedom</strong> (pp. 28–31).
        </div>

        ${renderRuledLines(29, true)}
      </div>
      ${renderFooterStrip(34, 'Synthesis & Revision Canvas (Left) • Continue on Page 35 or review your Mind-Map Spine on Pages 32–33.')}
    </div>
  </div>`;

  const p35 = `
  <div class="page page-container recto-page" id="page-35">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Synthesis &amp; Revision Canvas (Part 2) &bull; Practice &amp; Teacher Feedback Notes</div>
            <h2 class="wb-h1" style="font-size: 12.8pt;">Extended Draft, Source Comparison &amp; DIRT Action Notes</h2>
          </div>
          <div class="wb-pill-box">26mm Margin &bull; 8.5mm Lines</div>
        </div>

        ${renderRuledLines(31, true)}
      </div>
      ${renderFooterStrip(35, 'Synthesis & Revision Canvas (Right) • Complete your Whole-Topic DIRT & Home Read-Aloud Passport on Page 36.')}
    </div>
  </div>`;

  return p34 + p35;
}

// ============================================================================
// FULL 36-PAGE (9 A3 SHEETS) MASTER WORKBOOK COMPILER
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
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet">
  <style>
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
    #page-32 { padding: 7mm 9mm 7mm 6mm !important; }
    #page-33 { padding: 7mm 6mm 7mm 9mm !important; }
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

    /* STRICT UNIFORM 8.5MM BRITISH EXERCISE-BOOK HANDWRITING PITCH */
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
    }
    .cornell-note-cell { flex: 1; }
    .wb-ruled-stack {
      display: flex;
      flex-direction: column;
      border-top: 0.9px solid #000000;
      margin-top: 2px;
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
      font-size: 6.7pt;
      line-height: 1.15;
      color: #000000;
      flex-shrink: 0;
    }
    .footer-quip { font-style: italic; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .footer-page-num { font-weight: 800; white-space: nowrap; font-size: 7pt; }
    ${getKs3CornellSpreadCss()}
    ${getKs3EditorialBackCoverCss()}
  </style>
</head>
<body>
`;

  // ==========================================================================
  // PAGE 1: DUAL-PERSPECTIVE COLOUR MASTER COVER (CLIVE VS EQUIANO DIPTYCH)
  // ==========================================================================
  const coverDirRows = lessons
    .map((l, idx) => {
      const startP = getLessonBasePage(idx);
      const endP = startP + 3;
      const cleanTitle = String(l.title || '').replace(/^Enquiry\s*\d+\s*:\s*/i, '');
      const enqQ = l.enquiry || l.enquiryQuestion || '';
      return `
      <tr style="border-bottom: ${idx < 6 ? '0.9px solid #cbd5e1' : 'none'};">
        <td class="spec-chk-item" style="padding: 3.2px 8px; border-right: 1px solid #cbd5e1; font-size: 8.85pt;">
          <div style="font-size: 8.85pt; font-weight: 900; color: #0f284e; line-height: 1.15;">
            Enquiry ${idx + 1}: ${esc(cleanTitle)}
          </div>
          <div style="font-size: 7.9pt; font-weight: 600; color: #334155; line-height: 1.18; margin-top: 1px;">
            ${esc(enqQ)}
          </div>
        </td>
        <td style="text-align: center; font-size: 8.4pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1; white-space: nowrap; padding: 3px 6px;">pp. ${startP}–${endP}</td>
        <td style="text-align: center; border-right: 1px solid #cbd5e1;"><div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
        <td style="text-align: center;"><div style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
      </tr>`;
    })
    .join('');

  html += `
  <div class="page page-container recto-page" id="page-1" style="padding: 5.5mm 6mm 5.5mm 9mm;">
    <div class="page-body-full" style="gap: 4px;">

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <div data-department-name="The History Department" style="font-size: 9.2pt; font-weight: 900; color: #0f284e; text-transform: uppercase; letter-spacing: 0.6px;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </div>
        <div style="font-size: 7.8pt; font-weight: 800; color: #0f284e;">
          KEY STAGE 3 HISTORICAL STUDIES &bull; YEAR 8
        </div>
      </div>

      <div style="border: 1.4px solid #0f284e; border-radius: 3.5px; padding: 4px 10px; background: #f8fafc; display: grid; grid-template-columns: 2fr 1fr 1.1fr; gap: 12px; align-items: center; flex-shrink: 0; font-size: 8.1pt;">
        <div style="display: flex; align-items: baseline;">
          <strong style="color: #0f284e; text-transform: uppercase; margin-right: 6px;">Pupil Name:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="color: #0f284e; text-transform: uppercase; margin-right: 6px;">Class:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="color: #0f284e; text-transform: uppercase; margin-right: 6px;">Teacher:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
        </div>
      </div>

      <div style="text-align: center; flex-shrink: 0;">
        <div style="display: inline-block; background: #0f284e; color: #ffffff; font-size: 7.8pt; font-weight: 800; padding: 2px 11px; border-radius: 3px; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 2px;">
          36-Page Pupil Enquiry Workbook &bull; 1600–1838
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 20.5pt; line-height: 1.08; color: #0f284e; margin: 1px 0; font-weight: 900;">
          The First British Empire
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.9pt; font-style: italic; font-weight: 600; color: #334155;">
          Corporate Conquest, Chattel Slavery, Unheard Voices, Resistance &amp; Emancipation
        </div>
      </div>

      <div style="border: 1.6px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 76mm 1fr; height: 99mm;">
          <div style="border-right: 1.5px solid #0f284e; padding: 4px 5px; background: #f8fafc; display: grid; grid-template-columns: 1fr 1fr; gap: 5px; align-items: stretch;">
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
              <div style="width: 100%; background: #0f284e; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1.5px 3px; text-align: center; text-transform: uppercase;">1. Clive (c.1773)</div>
              <img src="${cliveImgBase64}" alt="Robert Clive Portrait by Nathaniel Dance-Holland (c. 1773)" style="width: 100%; height: 79mm; object-fit: contain; display: block; border: 1px solid #0f284e; background: #ffffff;">
              <div style="font-size: 7.5pt; font-weight: 700; color: #0f284e; text-align: center; line-height: 1.1;">East India Co.</div>
            </div>
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
              <div style="width: 100%; background: #9a3412; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1.5px 3px; text-align: center; text-transform: uppercase;">2. Equiano (1789)</div>
              <img src="${equianoImgBase64}" alt="Olaudah Equiano Frontispiece Portrait (1789)" style="width: 100%; height: 79mm; object-fit: contain; display: block; border: 1px solid #9a3412; background: #ffffff;">
              <div style="font-size: 7.5pt; font-weight: 700; color: #9a3412; text-align: center; line-height: 1.1;">Sons of Africa</div>
            </div>
          </div>

          <div data-cover-hero-right style="padding: 6px 10px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; min-height: 0; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
                <span style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">Two Faces of Empire</span>
                <span style="font-size: 7.6pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px;">1600–1838</span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.4pt; font-weight: 900; color: #0f284e; margin: 0 0 3px 0; line-height: 1.12;">
                Corporate Power vs Resistance From Below
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.6pt; line-height: 1.35; color: #1e293b; margin: 0 0 3px 0;">
                ${esc(unitData.synopsis)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.6pt; line-height: 1.35; color: #1e293b; margin: 0;">
                Across seven enquiries and a plantation art centrefold (1778 vs 1832), compare Robert Clive’s conquest with Olaudah Equiano’s testimony and Caribbean uprisings.
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.5px solid #b91c1c; background: #f8fafc; padding: 3.5px 7px; font-size: 8pt; line-height: 1.24; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Big Question:</strong> <em>${esc(unitData.enquiry)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.5pt; color: #ffffff; padding: 2px 8px; background: #0f284e;">
          <span><strong>Cover Art:</strong> Dance-Holland, <em>Robert Clive</em> (NPG 39, PD) &bull; Denton &amp; Orme, <em>Olaudah Equiano</em> (1789, BL, PD)</span>
          <span style="font-weight: 800; color: #bfdbfe;">CLEARED ARCHIVES</span>
        </div>
      </div>

      <div data-cover-checklist-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; border-bottom: 1.2px solid #0f284e;">
              <th style="padding: 3.5px 8px; text-align: left; font-size: 7.9pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                7 Enquiry Cycles (Open Cornell + Thinking Lab) &bull; 1600–1838
              </th>
              <th style="padding: 3.5px 6px; width: 68px; text-align: center; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Spread</th>
              <th style="padding: 3.5px 4px; width: 46px; text-align: center; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3.5px 4px; width: 52px; text-align: center; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>${coverDirRows}</tbody>
        </table>
      </div>

      <div style="background: #f8fafc; border: 1.2px solid #0f284e; border-radius: 3px; padding: 2.5px 8px; font-size: 7.55pt; font-weight: 700; color: #0f284e; text-align: center; flex-shrink: 0;">
        <strong>Centrefold Art Gallery &amp; Audio Guides (pp. 18–19):</strong> Roaring River (1778) vs Roehampton (1832) &bull;
        <strong>Mind-Map Spine:</strong> pp. 32–33 &bull;
        <strong>Synthesis Notes:</strong> pp. 34–35
      </div>

      ${renderFooterStrip(1, 'The History Revision Hub • Independent Educational Publication (1600–1838)', TOTAL_PAGES)}
    </div>
  </div>`;

  // ==========================================================================
  // ENQUIRIES 1–4 (PAGES 2–17)
  // ==========================================================================
  for (let i = 0; i < 4; i++) {
    const lesson = lessons[i];
    const lessonNum = i + 1;
    const basePage = getLessonBasePage(i);
    html += renderEnquiryCornellSpread(lesson, lessonNum, basePage);
    html += renderThinkingLabVersoPage(lesson, lessonNum, basePage + 2);
    html += renderExtendedJudgementRectoPage(lesson, lessonNum, basePage + 3);
  }

  // ==========================================================================
  // PAGES 18–19: SHEET 9 PHYSICAL STAPLED CENTREFOLD (CONTRASTING ARTWORKS + QR)
  // ==========================================================================
  html += renderCentrefoldArtworksSpread();

  // ==========================================================================
  // ENQUIRIES 5–7 (PAGES 20–31)
  // ==========================================================================
  for (let i = 4; i < 7; i++) {
    const lesson = lessons[i];
    const lessonNum = i + 1;
    const basePage = getLessonBasePage(i);
    html += renderEnquiryCornellSpread(lesson, lessonNum, basePage);
    html += renderThinkingLabVersoPage(lesson, lessonNum, basePage + 2);
    html += renderExtendedJudgementRectoPage(lesson, lessonNum, basePage + 3);
  }

  // ==========================================================================
  // PAGES 32–33: UNIT SYNTHESIS MIND-MAP SPINE (1600–1838)
  // ==========================================================================
  const spineHtml = renderKs3CentrefoldSpine({
    unitId: UNIT_ID,
    leftPageNum: 32,
    rightPageNum: 33,
    totalPages: TOTAL_PAGES,
    pagePadding: '7mm 7mm',
    part1KickerRight: 'YEAR 8 &bull; CURRICULUM ANCHORS (1600–1765)',
    part1Heading: 'Trade Monopolies, The Middle Passage, Maroon Sovereignty &amp; Plassey',
    part1CueHint: 'Charters &amp; Bondage to the left &bull; Resistance &amp; Conquest to the right',
    part1ContinueLabel: 'Curriculum Spine Continues to Boston, Haiti &amp; 1838 Emancipation (Page 33)',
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
        leftCue: '&#9666; 218 London Merchants',
        rightCue: 'Mughal Factories &amp; Sepoys &#9656;',
      },
      {
        date: '1672–1783',
        title: 'Slave Trade &amp; Zong Trial',
        enq: 'Enq 2',
        leftCue: '&#9666; Triangular Trade &amp; Guineas',
        rightCue: '133 Drowned &amp; Sharp 1783 &#9656;',
      },
      {
        date: '1739',
        title: 'Queen Nanny &amp; Maroon Treaty',
        enq: 'Enq 3',
        leftCue: '&#9666; Blue Mountain Guerrillas',
        rightCue: 'Sovereign Land &amp; Compromise &#9656;',
      },
      {
        date: '1757–1765',
        title: 'Plassey &amp; Bengal Diwani',
        enq: 'Enq 1',
        leftCue: '&#9666; Mir Jafar Pact at Plassey',
        rightCue: 'Taxing 20 Million Bengalis &#9656;',
      },
    ],
    spineRight: [
      {
        date: '1765–1773',
        title: 'Stamp Act &amp; Boston Tea Party',
        enq: 'Enq 4',
        leftCue: '&#9666; £133m Debt &amp; Tea Monopoly',
        rightCue: '342 Chests &amp; Coercive Acts &#9656;',
      },
      {
        date: '1776–1783',
        title: '1776 Paradox &amp; Black Loyalists',
        enq: 'Enq 5',
        leftCue: '&#9666; Yorktown &amp; Treaty of Paris',
        rightCue: '3,000 in Book of Negroes &#9656;',
      },
      {
        date: '1791–1807',
        title: 'Haiti, Boycotts &amp; 1807 Ban',
        enq: 'Enq 6',
        leftCue: '&#9666; Louverture &amp; 300k Boycott',
        rightCue: 'Ships Banned; 700k Enslaved &#9656;',
      },
      {
        date: '1831–1838',
        title: 'Baptist War, £20m &amp; Freedom',
        enq: 'Enq 7',
        leftCue: '&#9666; Sam Sharpe’s 60,000 Strike',
        rightCue: '£20m Owners &amp; 1 Aug 1838 &#9656;',
      },
    ],
    renderFooterStrip,
  }).replace(/CENTREFOLD SPREAD/g, 'UNIT MIND-MAP SPREAD');
  html += spineHtml;

  // ==========================================================================
  // PAGES 34–35: BRITISH EXERCISE-BOOK SYNTHESIS & REFLECTION NOTES
  // ==========================================================================
  html += renderExerciseBookSpread();

  // ==========================================================================
  // PAGE 36: SHARED V3 KS3 EDITORIAL OUTSIDE BACK COVER
  // ==========================================================================
  html += renderKs3EditorialBackCover({
    unitId: UNIT_ID,
    pageNum: 36,
    totalPages: TOTAL_PAGES,
    yearLabel: 'YEAR 8 • KEY STAGE 3',
    unitTitle: 'The First British Empire, 1600–1838',
    enquiries: lessons.map((l, idx) => {
      const bp = getLessonBasePage(idx);
      return {
        lessonIndex: idx,
        lessonNum: idx + 1,
        spreadLabel: `pp. ${bp}–${bp + 3}`,
      };
    }),
    anchorDates: [
      { date: '1600', event: 'Elizabeth I grants East India Company Royal Charter' },
      { date: '1739', event: 'Maroon Peace Treaty signed in Jamaica' },
      { date: '1757–65', event: 'Plassey & Bengal Diwani tax grant' },
      { date: '1773–76', event: 'Boston Tea Party & US Declaration of Independence' },
      { date: '1783 / 1807', event: 'Zong appeal, Book of Negroes & Slave Trade Act' },
      { date: '1831–38', event: 'Baptist War, £20m payout & full emancipation' },
    ],
  });

  html += `
  <script>
    ${getCoverAutoFitScript()}
    ${getKs3BackCoverCustomizerScript()}
    document.addEventListener('DOMContentLoaded', function () {
      if (typeof autoFitCoverTypography === 'function') autoFitCoverTypography();
    });
  </script>
</body>
</html>
`;
  return html;
}

async function main() {
  console.log(
    `Rendering ${TOTAL_PAGES}-Page (9 A3 Sheets) 4-Page-per-Enquiry Master Workbook: The First British Empire (1600–1838)...`,
  );

  const outDir = path.join(ROOT_DIR, 'public', 'units', UNIT_ID);
  fs.mkdirSync(outDir, { recursive: true });
  const outHtmlPath = path.join(outDir, 'pupil_workbook.html');
  const html = compileEmpireWorkbook();
  fs.writeFileSync(outHtmlPath, html, 'utf8');
  console.log(`[OK] HTML written to: ${outHtmlPath}`);

  const altUnitsDir = path.join(ROOT_DIR, 'units', UNIT_ID);
  if (fs.existsSync(altUnitsDir)) {
    fs.writeFileSync(path.join(altUnitsDir, 'pupil_workbook.html'), html, 'utf8');
    console.log(`[OK] HTML mirrored to: ${path.join(altUnitsDir, 'pupil_workbook.html')}`);
  }

  const pdfDir = path.join(ROOT_DIR, 'public', 'pdfs');
  fs.mkdirSync(pdfDir, { recursive: true });
  const outPdfPath = path.join(pdfDir, `${UNIT_ID}_pupil_workbook.pdf`);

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
  await page.goto('file:///' + outHtmlPath.replace(/\\/g, '/'), {
    waitUntil: 'networkidle0',
    timeout: 90000,
  });
  await page.evaluateHandle('document.fonts.ready');
  await page.evaluate(() => {
    if (typeof autoFitCoverTypography === 'function') autoFitCoverTypography();
  });

  // Automated 36-page DOM overflow + uniform 8.5mm line-height gate
  const metrics = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.page')).map((el, i) => {
      const lines = Array.from(el.querySelectorAll('.cornell-row, .wb-ruled-line'));
      const heights = lines.map((l) => Math.round(l.getBoundingClientRect().height * 10) / 10);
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
  console.log(`\n[SUCCESS] Verified ${TOTAL_PAGES}-page Skia PDF compiled cleanly to: ${outPdfPath}`);

  const unitData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'data', `${UNIT_ID}.json`), 'utf8'),
  );
  const sliceLessons = (unitData.lessons || []).map((lesson, idx) => {
    const startPage = getLessonBasePage(idx);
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
    unitId: UNIT_ID,
    titlePrefix: 'The First British Empire (1600–1838)',
    lessons: sliceLessons,
  });
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
