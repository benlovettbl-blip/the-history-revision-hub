/**
 * scripts/render_water_and_sanitation_twopage_workbook.cjs
 *
 * GOLD-STANDARD 28-PAGE (7 A3 SHEETS) KS3 PUPIL WORKBOOK COMPILER
 * Unit: Year 7 — Water & Sanitation Through Time (AD 43–1900)
 *
 * 28-Page Saddle-Stitch Architecture (Zero Blank Pages):
 *  - Page 1 (Front Cover): Full-colour Dual-Perspective Archival Diptych pairing
 *    The Great Roman Bath at Aquae Sulis (c. AD 70, CC BY-SA 4.0) with William Heath's
 *    Monster Soup (1828, Wellcome Public Domain) + 5-Enquiry Directory + Auto-Fit Cover Typography.
 *  - Pages 2–13 (Enquiries 1–3 × 4 Pages each):
 *      * Verso (P) + Recto (P+1): Shared All-5-at-Top Open Cornell Spread
 *        (`render_ks3_cornell_spread.cjs` — pure #000000 monochrome, 35mm Cue | Borderless 8.5mm Lines;
 *        Stage 1 Worked Shorthand on Enquiry 1 Page 2 Lines 1–3 ONLY) + Tier-3 Vocab Tick Strip.
 *      * Verso (P+2): Bespoke Year 7 Deep Thinking Lab from data/water_and_sanitation.json.
 *      * Recto (P+3): Extended Writing Scaffold (.recto-task-stem + 6-term grounded word_bank
 *        + Content-Neutral Connectives + 8.5mm borderless PEEL lines).
 *  - Pages 14–15 (SHEET 7 PHYSICAL STAPLED CENTREFOLD):
 *      * Contrasting Paintings & Guided Audio-Guide Gallery (1497 vs 1885):
 *        Josse Lieferinxe (1497, Walters CC0) vs Albert Edelfelt's Louis Pasteur (1885, Musée d'Orsay PD)
 *        with Circle-3-Clues callouts, Audio Tour QR deep-links (?tour=...), and Look → Listen → Compare.
 *  - Pages 16–23 (Enquiries 4–5 × 4 Pages each): Same 4p Open Cornell + Lab + Extended Writing rhythm.
 *  - Pages 24–25: Pure #000000 Photocopier-Safe End-of-Unit Mind-Map Synthesis Spine.
 *  - Pages 26–27: British Exercise-Book Notes & Summative Masterclass Canvas (26mm Margin).
 *  - Page 28: Shared v3 KS3 Editorial Outside Back Cover (`render_ks3_editorial_back_cover.cjs` —
 *    Home Read-Aloud Story Passport QRs + Vertically Aligned Target→Working Band Plumb Line +
 *    Single Unit Checkpoint DIRT + Six Defining Anchor Dates + ?school/?logo/?grading Customizer).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { loadCanonicalUnitLessons, applyCanonicalStageOverrides } = require('./components/canonical_stage_loader.cjs');
const { generateQrSvg, getCoverAutoFitScript } = require('./components/render_standard_cover.cjs');
const { renderKs3CentrefoldSpine, assertPdfPageCount } = require('./components/render_ks3_centrefold_spine.cjs');
const { getKs3CornellSpreadCss, renderKs3CornellSpread } = require('./components/render_ks3_cornell_spread.cjs');
const {
  getKs3EditorialBackCoverCss,
  getKs3BackCoverCustomizerScript,
  renderKs3EditorialBackCover,
} = require('./components/render_ks3_editorial_back_cover.cjs');
const { sliceWorkbookLessons } = require('./lib/slice_workbook_lessons.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const TOTAL_PAGES = 28;
const HUB_BASE = 'https://historyrevisionhub.co.uk';

const NEUTRAL_CONNECTIVES = {
  causal_pie:
    'The driver that deserves the largest slice is... because... • This worked alongside... meaning that... • Overall, the most decisive reason was...',
  historiography_spectrum:
    'While the Traditional View claims that..., the Modern View is more convincing because... • Evidence from my notes proves... • Overall, on the 0–10 bar...',
  map_and_source:
    'In Pepys’s diary entry, the phrase “...” reveals that... • Furthermore, this fits earlier evidence because... • Overall, private gadgets failed to help most people because...',
  living_graph:
    'Public health pressure jumped most sharply at Stage... because... • Before 1858, action stalled because... • Consequently, Parliament finally acted because...',
  weighing_pyramid:
    'At the peak of my pyramid sits... because... • Crucially, this depended on... by... • Taken together, these breakthroughs ended epidemics because...',
  default:
    'One key reason was... because... • For example... • This meant that... • Furthermore... • Overall, ...',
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
  if (!relPath) return '';
  const clean = String(relPath).replace(/^\/+/, '');
  const candidates = [
    path.join(ROOT_DIR, 'public', clean),
    path.join(ROOT_DIR, clean),
    path.join(ROOT_DIR, 'public', 'images', path.basename(clean)),
    path.join(ROOT_DIR, 'public', 'units', 'water_and_sanitation', 'assets', path.basename(clean)),
    path.join(ROOT_DIR, 'units', 'water_and_sanitation', 'assets', path.basename(clean)),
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

function renderRuledLines(count, withMargin = false) {
  const rows = Array.from({ length: count })
    .map(() => `<div class="wb-ruled-line ruled-line"></div>`)
    .join('');
  if (withMargin) {
    return `
      <div class="wb-ruled-stack" style="position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 26mm; width: 1.3px; background: #000000;"></div>
        ${rows}
      </div>`;
  }
  return `<div class="wb-ruled-stack">${rows}</div>`;
}

// ============================================================================
// BUILD CANONICAL ENQUIRY CONFIGS (FROM data/water_and_sanitation.json)
// ============================================================================
function buildLessonConfigs() {
  const rawLessons = loadCanonicalUnitLessons('water_and_sanitation').slice(0, 5);
  const startPages = [2, 6, 10, 16, 20];

  const baseConfigs = rawLessons.map((lesson, idx) => {
    const num = idx + 1;
    const basePage = startPages[idx];
    const stages = (lesson.workbook_stages || []).slice(0, 5).map((st, sIdx) => ({
      stage: sIdx + 1,
      dates: st.date || st.dates || '',
      title: st.title || `Stage ${sIdx + 1}`,
      paraRef: st.paraRef || st.para_ref || `[${num}.${sIdx + 1}]`,
      question: st.questionHeading || st.question || st.heading || '',
      notesLines: sIdx < 3 ? 6 : 5,
    }));

    const task0 = (lesson.tasks || [])[0] || {};
    return {
      id: lesson.id || `lesson_${num}`,
      lessonNum: num,
      basePage,
      title: lesson.title || `Enquiry ${num}`,
      enquiry: lesson.enquiry || lesson.enquiryQuestion || '',
      stages,
      vocab: (lesson.vocab || []).slice(0, 6),
      recto: lesson.workbook_recto || {},
      rightPage: {
        question: task0.question || lesson.enquiry || '',
        stimulus: Array.isArray(task0.stimulus) ? task0.stimulus : [],
        structureStrip: task0.scaffolding?.structure_strip || [],
        wordBank: task0.scaffolding?.word_bank || [],
      },
    };
  });

  // Ensure canonical loader parity overrides stay synchronized
  applyCanonicalStageOverrides('water_and_sanitation', baseConfigs);
  return baseConfigs;
}

// ============================================================================
// OPEN CORNELL NOTES SPREAD (SHARED COMPONENT — ALL 5 STAGES AT TOP)
// Stage 1 Worked Cornell Shorthand ONLY on Enquiry 1 Page 2 Lines 1–3
// ============================================================================
const ENQUIRY1_WORKED_STAGE1_MODEL = [
  {
    cue: '[1.1] Before AD 43',
    note: '[MODELLED STAGE 1 EXAMPLE] Dispersed Celtic roundhouses → small farming groups, low waste',
  },
  {
    cue: 'AD 43 Invasion',
    note: 'Claudius + 4 legions → crowded walled towns (Londinium, Camulodunum)',
  },
  {
    cue: 'Why new problem?',
    note: 'Dense population → local wells polluted; fresh spring water needed urgently',
  },
];

function renderEnquiryCornellSpread(cfg) {
  return renderKs3CornellSpread({
    unitId: 'water_and_sanitation',
    lessonId: cfg.id,
    lessonNum: cfg.lessonNum,
    startPage: cfg.basePage,
    totalPages: TOTAL_PAGES,
    title: cfg.title,
    enquiry: cfg.enquiry,
    stages: cfg.stages,
    vocab: cfg.vocab,
    workedStage1Model: cfg.lessonNum === 1 ? ENQUIRY1_WORKED_STAGE1_MODEL : null,
    versoRows: 26,
    rectoRows: 28,
    unitLabel: 'YEAR 7 HISTORY &bull; WATER &amp; SANITATION (AD 43–1900)',
    nextSpreadLabel: 'Thinking Lab &amp; Extended Writing',
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
  });
}

// ============================================================================
// PART 1 THINKING LAB PAGES (P+2 VERSO: pp. 4, 8, 12, 18, 22)
// Zero .recto-task-stem here so Extended Writing Parity stays strictly 5/5!
// ============================================================================
function renderThinkingLabGraphicHtml(cfg) {
  const r = cfg.recto || {};
  const arch = r.archetype;

  if (arch === 'causal_pie') {
    const factors = r.factors || [];
    return `
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 8px 10px; margin-bottom: 3px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 4px; margin-bottom: 7px;">
          <span style="font-size: 8.4pt; font-weight: 900; text-transform: uppercase;">Task 1A &bull; Divide 100% Across Drivers [A]–[D]</span>
          <span style="font-size: 7.4pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB: AQUA</span>
        </div>
        <div style="display: grid; grid-template-columns: 62mm 1fr; gap: 10px; align-items: center;">
          <div style="text-align: center;">
            <svg viewBox="0 0 220 205" style="width: 56mm; height: auto; display: block; margin: 0 auto;">
              <line x1="110" y1="24" x2="110" y2="176" stroke="#64748b" stroke-width="1" stroke-dasharray="3 3"/>
              <line x1="34" y1="100" x2="186" y2="100" stroke="#64748b" stroke-width="1" stroke-dasharray="3 3"/>
              <line x1="56.3" y1="46.3" x2="163.7" y2="153.7" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="2 4"/>
              <line x1="163.7" y1="46.3" x2="56.3" y2="153.7" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="2 4"/>
              <circle cx="110" cy="100" r="76" fill="#ffffff" stroke="#000000" stroke-width="2.4"/>
              <circle cx="110" cy="100" r="3.6" fill="#000000"/>
              <text x="110" y="14" text-anchor="middle" font-family="Inter, sans-serif" font-size="10.5" font-weight="900" fill="#000000">0%</text>
              <text x="195" y="104" text-anchor="start" font-family="Inter, sans-serif" font-size="10" font-weight="800" fill="#000000">25%</text>
              <text x="110" y="196" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="800" fill="#000000">50%</text>
              <text x="24" y="104" text-anchor="end" font-family="Inter, sans-serif" font-size="10" font-weight="800" fill="#000000">75%</text>
            </svg>
            <div style="font-size: 7.1pt; font-weight: 700; margin-top: 2px;">Draw slices cleanly from the centre dot (sum = 100%).</div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
            ${factors
              .map(
                (f) => `
              <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 5px 7px;">
                <div style="display: flex; justify-content: space-between; align-items: baseline; font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">
                  <span>[${esc(f.code)}] ${esc(f.label)}</span>
                  <span style="border: 1px solid #000000; padding: 0 4px; font-size: 7.4pt; min-width: 11mm; text-align: right;">____%</span>
                </div>
                <div style="font-size: 7.1pt; line-height: 1.25;">${esc(f.hint)}</div>
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
      <div>
        <div style="font-size: 8.2pt; font-weight: 900; margin-bottom: 2px;">Task 1B &bull; Defend Your Largest Slice &mdash; Survival Hygiene or Imperial Romanitas?</div>
        <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 2px;">${esc(r.stems || '')}</div>
        ${renderRuledLines(11, false)}
        <div style="font-size: 8.2pt; font-weight: 900; margin: 4px 0 2px 0;">Task 1C &bull; Spot the Paradox: What Hidden Dangers Lurked Inside Roman Latrines &amp; Lead Pipes?</div>
        ${renderRuledLines(10, false)}
      </div>`;
  }

  if (arch === 'historiography_spectrum') {
    const ip1 = r.interp1 || {};
    const ip2 = r.interp2 || {};
    const clues = r.evidenceSort || [];
    return `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
        <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 8px 10px;">
          <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip1.label || 'Traditional View [T]')}</div>
          <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 4px;">${esc(ip1.author || '')}</div>
          <div style="font-family: 'Lora', Georgia, serif; font-size: 8.4pt; line-height: 1.36;">${esc(ip1.extract || '')}</div>
        </div>
        <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 8px 10px;">
          <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip2.label || 'Modern View [M]')}</div>
          <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 4px;">${esc(ip2.author || '')}</div>
          <div style="font-family: 'Lora', Georgia, serif; font-size: 8.4pt; line-height: 1.36;">${esc(ip2.extract || '')}</div>
        </div>
      </div>

      <div style="border: 1.3px solid #000000; padding: 8px 10px; margin-bottom: 8px;">
        <div style="font-size: 7.9pt; font-weight: 900; margin-bottom: 5px;">Task 2A &bull; Rate Each Primary Clue Toward [T] (0) or [M] (10) Before Placing Your X:</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px 10px; margin-bottom: 8px;">
          ${clues
            .map(
              (c, i) => `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 0.9px solid #cbd5e1; padding: 3px 0; font-size: 7.6pt; font-weight: 700;">
              <span>[${i + 1}] ${esc(c)}</span>
              <span style="border: 1px solid #000000; padding: 0 5px; font-size: 7pt;">Score: ___ /10</span>
            </div>`,
            )
            .join('')}
        </div>
        <svg viewBox="0 0 560 54" style="width: 100%; height: auto; display: block;">
          <line x1="25" y1="20" x2="535" y2="20" stroke="#000000" stroke-width="2.4"/>
          ${Array.from({ length: 11 })
            .map((_, i) => {
              const x = 25 + i * 51;
              const h = i % 5 === 0 ? 9 : 6;
              return `<line x1="${x}" y1="${20 - h}" x2="${x}" y2="${20 + h}" stroke="#000000" stroke-width="${i % 5 === 0 ? '2' : '1.2'}"/>
                <text x="${x}" y="44" font-family="Inter, sans-serif" font-size="10.5" font-weight="800" text-anchor="middle" fill="#000000">${i}</text>`;
            })
            .join('')}
        </svg>
        <div style="display: flex; justify-content: space-between; font-size: 7.2pt; font-weight: 800; text-transform: uppercase;">
          <span>${esc(r.leftPole || '')}</span>
          <span>${esc(r.rightPole || '')}</span>
        </div>
      </div>

      <div>
        <div style="font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">Task 2B &bull; Prove Your Verdict on the 0–10 Bar (Cite 2 Clues Above):</div>
        ${renderRuledLines(10, false)}
        <div style="font-size: 8.1pt; font-weight: 900; margin: 7px 0 2px 0;">Task 2C &bull; Contrast Note: Why Did Monasteries Have Cleaner Water Than Busy Towns?</div>
        ${renderRuledLines(10, false)}
      </div>`;
  }

  if (arch === 'map_and_source') {
    const m = r.mapTask || {};
    const boxes = m.boxes || [];
    const s = r.sourceTask || {};
    const hImgB64 = getBase64Image(m.map_svg_url || '/units/water_and_sanitation/assets/harington_toilet.jpg');
    return `
      <div style="display: grid; grid-template-columns: 68mm 1fr; gap: 9px; align-items: stretch; margin-bottom: 8px;">
        <div style="border: 1.4px solid #000000; padding: 4px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
          <img src="${hImgB64}" alt="${esc(m.map_alt || '')}" style="max-width: 100%; height: 74mm; width: auto; object-fit: contain; display: block;">
          <div style="font-size: 6.9pt; font-weight: 700; text-align: center; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
            Sir John Harington, <em>Metamorphosis of Ajax</em> (1596)
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
          <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase;">Task 3A &bull; Progress vs Everyday Reality Sort (Tick Progress &#10003; or Limit &#10007;)</div>
          ${boxes
            .map(
              (bx) => `
            <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 5px 8px; display: flex; justify-content: space-between; align-items: center; gap: 6px; flex: 1;">
              <div>
                <div style="font-size: 8pt; font-weight: 900;">${esc(bx.leg)}</div>
                <div style="font-size: 7.2pt;">${esc(bx.placeholder)}</div>
              </div>
              <span style="font-size: 7.2pt; font-weight: 800; white-space: nowrap;">&#9744; &#10003; &nbsp;&#9744; &#10007;</span>
            </div>`,
            )
            .join('')}
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-left: 4px solid #000000; padding: 7px 10px; margin-bottom: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 0.9px solid #000000; padding-bottom: 3px; margin-bottom: 4px;">
          <span style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">${esc(s.badge || 'Primary Record')}</span>
          <span style="font-size: 7.3pt; font-weight: 800;">Task 3B &bull; ${esc(s.highlightPrompt || 'Underline 2 Clues')}</span>
        </div>
        <div style="font-size: 7.3pt; font-weight: 700; margin-bottom: 3px;">${esc(s.attribution || '')}</div>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.8pt; line-height: 1.42;">${esc(s.extract || '')}</div>
      </div>

      <div>
        <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Task 3C &bull; Why Couldn’t Harington’s Flush Toilet or New River Conduits Save Most Londoners?</div>
        ${renderRuledLines(8, false)}
        <div style="font-size: 8pt; font-weight: 900; margin: 7px 0 2px 0;">Task 3D &bull; 1665 Great Plague: What Actions Did London Take, and Why Did Red Crosses Fail?</div>
        ${renderRuledLines(8, false)}
      </div>`;
  }

  if (arch === 'living_graph') {
    const events = r.events || [];
    const yLabels = r.yAxisLabels || {};
    return `
      <div style="border: 1.4px solid #000000; padding: 7px 10px; margin-bottom: 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
          <span style="font-size: 8pt; font-weight: 900; text-transform: uppercase;">Task 4A &bull; Plot Urgency (0–10), Connect With a Ruler &amp; Circle 1858</span>
          <span style="font-size: 7.3pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB: THAMES</span>
        </div>
        <svg viewBox="0 0 920 390" style="width: 100%; height: auto; display: block;">
          ${Array.from({ length: 11 })
            .map((_, idx) => {
              const val = 10 - idx;
              const y = 20 + idx * 30;
              const isEven = val % 2 === 0;
              const lbl = yLabels[val] || yLabels[String(val)] || String(val);
              return `
                <line x1="194" y1="${y}" x2="902" y2="${y}" stroke="${isEven ? '#000000' : '#94a3b8'}" stroke-width="${val === 0 ? '2.1' : isEven ? '0.9' : '0.6'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                <text x="186" y="${y + 3.5}" font-family="Inter, sans-serif" font-size="${isEven ? '10' : '8.8'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="#000000">${esc(lbl)}</text>`;
            })
            .join('')}
          <line x1="194" y1="14" x2="194" y2="322" stroke="#000000" stroke-width="2.2"/>
          <text x="14" y="170" font-family="Inter, sans-serif" font-size="10.2" font-weight="900" text-anchor="middle" transform="rotate(-90 14,170)" fill="#000000">${esc(r.yAxisTitle || 'CRISIS & ACTION URGENCY (0–10)')}</text>
          ${events
            .slice(0, 5)
            .map((ev, i) => {
              const x = 258 + i * 148;
              const labelLines = [
                'Back-to-Back Slums|& Shared Privies',
                'Asiatic Cholera &|Miasma Tar Barrels',
                'Chadwick Report &|Weak 1848 Act',
                'The Great Stink &|Thames Heatwave',
                'Bazalgette’s 82-Mile|Brick Sewers',
              ];
              const [line1, line2] = (labelLines[i] || String(ev.label || '')).split('|');
              return `
                <line x1="${x}" y1="20" x2="${x}" y2="327" stroke="#000000" stroke-width="1.2"/>
                <circle cx="${x}" cy="320" r="3.8" fill="#000000"/>
                <text x="${x}" y="346" font-family="Inter, sans-serif" font-size="10.8" font-weight="900" text-anchor="middle" fill="#000000">${esc(ev.stage)} (${esc(ev.year || '')})</text>
                <text x="${x}" y="363" font-family="Inter, sans-serif" font-size="9.5" font-weight="700" text-anchor="middle" fill="#000000">${esc(line1 || '')}</text>
                ${line2 ? `<text x="${x}" y="378" font-family="Inter, sans-serif" font-size="9.5" font-weight="700" text-anchor="middle" fill="#000000">${esc(line2)}</text>` : ''}`;
            })
            .join('')}
        </svg>
      </div>

      <div>
        <div style="font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">Task 4B &bull; ${esc(r.verdictPrompt || 'Why did June 1858 force Parliament to act when 1848 failed?')}</div>
        <div style="font-size: 7.3pt; font-style: italic; margin-bottom: 2px;">${esc(r.stems || '')}</div>
        ${renderRuledLines(10, false)}
        <div style="font-size: 8.1pt; font-weight: 900; margin: 7px 0 2px 0;">Task 4C &bull; How Did Joseph Bazalgette’s 318 Million Bricks End Cholera Along the Thames?</div>
        ${renderRuledLines(8, false)}
      </div>`;
  }

  // weighing_pyramid (Enquiry 5)
  const cards = r.cards || [];
  return `
    <div style="margin-bottom: 7px;">
      <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; margin-bottom: 4px;">
        Task 5A &bull; Six Drivers That Conquered Cholera (Write Numbers 1–6 Into Your Pyramid Below)
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4.5px 8px;">
        ${cards
          .map(
            (c, i) => `
          <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4px 7px; font-size: 7.8pt; font-weight: 800;">
            [${i + 1}] ${esc(c)}
          </div>`,
          )
          .join('')}
      </div>
    </div>

    <div style="border: 1.3px solid #000000; padding: 9px 10px; margin-bottom: 8px; display: flex; flex-direction: column; align-items: center; gap: 7px;">
      <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">3-Tier Conquest Priority Pyramid</div>
      <div style="width: 78mm; border: 1.6px solid #000000; padding: 7px 8px; text-align: center;">
        <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Tier 1 &bull; #1 Peak Breakthrough</div>
        <div style="height: 10mm; border-bottom: 0.9px solid #000000;"></div>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 132mm;">
        <div style="border: 1.3px solid #000000; padding: 6px 8px; text-align: center;">
          <div style="font-size: 7.2pt; font-weight: 800;">Tier 2 &bull; #2 Essential Engine</div>
          <div style="height: 10mm; border-bottom: 0.9px solid #000000;"></div>
        </div>
        <div style="border: 1.3px solid #000000; padding: 6px 8px; text-align: center;">
          <div style="font-size: 7.2pt; font-weight: 800;">Tier 2 &bull; #3 Essential Engine</div>
          <div style="height: 10mm; border-bottom: 0.9px solid #000000;"></div>
        </div>
      </div>
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; width: 100%;">
        ${['#4 Foundation', '#5 Foundation', '#6 Foundation']
          .map(
            (lbl) => `
          <div style="border: 1.1px solid #000000; padding: 5px 6px; text-align: center;">
            <div style="font-size: 7pt; font-weight: 800;">Tier 3 &bull; ${lbl}</div>
            <div style="height: 9mm; border-bottom: 0.9px solid #000000;"></div>
          </div>`,
          )
          .join('')}
      </div>
    </div>

    <div>
      <div style="font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">Task 5B &bull; Why Does Your #1 Peak Choice Outrank All Five Other Factors?</div>
      ${renderRuledLines(9, false)}
      <div style="font-size: 8.1pt; font-weight: 900; margin: 7px 0 2px 0;">Task 5C &bull; Why Did Scientific Proof (Snow &amp; Pasteur) Still Need Votes (1867) &amp; Compulsory Law (1875)?</div>
      ${renderRuledLines(9, false)}
    </div>`;
}

function renderThinkingLabVersoPage(cfg) {
  const pageNum = cfg.basePage + 2;
  const r = cfg.recto || {};
  return `
  <div class="page page-container verso-page" id="page-${pageNum}">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Enquiry ${cfg.lessonNum} &bull; ${esc(r.kicker || 'Deep Thinking Lab')}</div>
            <h2 class="wb-h1" style="font-size: 13pt;">${esc(r.title || cfg.title)}</h2>
            ${r.cornellBridge ? `<div style="font-size: 7.5pt; font-weight: 600; margin-top: 2px;"><strong>From Your Notes (pp. ${cfg.basePage}–${cfg.basePage + 1}):</strong> ${esc(r.cornellBridge)}</div>` : ''}
          </div>
          <div class="wb-pill-box">Thinking Lab &rarr; PEEL Writing (p. ${pageNum + 1})</div>
        </div>
        ${renderThinkingLabGraphicHtml(cfg)}
      </div>
      ${renderFooterStrip(pageNum, `Enquiry ${cfg.lessonNum}: Thinking Lab • Now turn across the gutter to write your answer on Page ${pageNum + 1}.`)}
    </div>
  </div>`;
}

// ============================================================================
// EXTENDED WRITING PAGE (P+3 RECTO: pp. 5, 9, 13, 19, 23)
// ONLY place carrying .recto-task-stem so Parity Linter asserts exact 5/5!
// ============================================================================
function renderExtendedWritingRectoPage(cfg) {
  const pageNum = cfg.basePage + 3;
  const rp = cfg.rightPage;
  const archKey = (cfg.recto && cfg.recto.archetype) || 'default';
  const connectives = NEUTRAL_CONNECTIVES[archKey] || NEUTRAL_CONNECTIVES.default;
  const wbChips = (rp.wordBank || [])
    .map((w) => `<span class="wb-word-chip">${esc(w)}</span>`)
    .join('');

  const stripHtml = (rp.structureStrip || [])
    .slice(0, 3)
    .map(
      (st) => `
      <div style="border-left: 2.5px solid #000000; padding-left: 5px; font-size: 7.1pt; line-height: 1.24;">
        <strong style="text-transform: uppercase;">${esc(st.col)}:</strong> ${esc(st.prompt)}
      </div>`,
    )
    .join('');

  const lineCount = cfg.lessonNum === 3 ? 25 : 26;

  return `
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Enquiry ${cfg.lessonNum} &bull; Part 2: Extended Disciplinary Writing &bull; KS3 PEEL</div>
            <div class="recto-task-stem" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.4pt; font-weight: 900; line-height: 1.22; margin-top: 2px;">
              ${esc(rp.question)}
            </div>
          </div>
          <div class="wb-pill-box">Use pp. ${cfg.basePage}–${cfg.basePage + 2} Evidence</div>
        </div>

        <div style="border: 1.2px solid #000000; padding: 5px 8px; margin-bottom: 5px;">
          <div style="display: grid; grid-template-columns: repeat(${Math.min(3, Math.max(1, rp.structureStrip.length))}, 1fr); gap: 8px; margin-bottom: 5px;">
            ${stripHtml}
          </div>
          <div style="border-top: 0.9px solid #000000; padding-top: 4px; display: flex; align-items: center; flex-wrap: wrap; gap: 4px;">
            <span style="font-size: 6.9pt; font-weight: 900; text-transform: uppercase; margin-right: 3px;">Word Bank:</span>
            ${wbChips}
          </div>
          <div style="border-top: 0.8px dashed #64748b; margin-top: 4px; padding-top: 3px; font-size: 7pt; font-style: italic;">
            <strong>Connectives:</strong> ${connectives}
          </div>
        </div>

        ${renderRuledLines(lineCount, true)}
      </div>

      <div>
        <div style="display: flex; justify-content: space-between; font-size: 7pt; font-weight: 800; border-top: 1px solid #000000; padding: 3px 0 2px 0;">
          <span>Self-Check: &#9744; Clear Opening Point</span>
          <span>&#9744; 2–3 Specific Dates / Terms From Word Bank</span>
          <span>&#9744; Causal Link &ldquo;Because / This Meant That&rdquo;</span>
        </div>
        ${renderFooterStrip(pageNum, `Enquiry ${cfg.lessonNum} Extended Writing • Record your top takeaway on the Mind-Map Spine (pp. 24–25).`)}
      </div>
    </div>
  </div>`;
}

// ============================================================================
// NEW SHEET 7 CENTREFOLD: CONTRASTING PAINTINGS & AUDIO-GUIDE SPREAD (pp. 14–15)
// Dead-centre physical staple fold: 1497 Lieferinxe vs 1885 Edelfelt Pasteur
// ============================================================================
function renderCentrefoldPaintingsSpread() {
  const leftImg = getBase64Image('/images/ks3_was/was_l2_b3_lieferinxe_plague_burial_1497.jpg');
  const rightImg = getBase64Image('/images/ks3_was/was_l6_b3_pasteur_laboratory_edelfelt_1885.jpg');

  const qrLeft = generateQrSvg(`${HUB_BASE}/?unit=water_and_sanitation&lesson=1&tour=was_cf_lieferinxe_1497`, 64);
  const qrRight = generateQrSvg(`${HUB_BASE}/?unit=water_and_sanitation&lesson=5&tour=was_cf_pasteur_1885`, 64);

  const page14 = `
  <div class="page page-container verso-page" id="page-14">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Left) &bull; Painting A: 1497 &bull; Faith, Prayer &amp; Miasma</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Annotate: Plague Panic Outside Walled Towns</h2>
          </div>
          <div class="wb-pill-box">Centrefold Step 1 of 3</div>
        </div>

        <div style="display: grid; grid-template-columns: 78mm 1fr; gap: 9px; margin-bottom: 4px; align-items: stretch;">
          <div style="border: 1.6px solid #000000; padding: 4px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
            <img src="${leftImg}" alt="Saint Sebastian Interceding for the Plague-Stricken by Josse Lieferinxe (1497)" style="height: 112mm; width: auto; max-width: 100%; object-fit: contain; display: block;">
            <div style="font-size: 6.8pt; font-weight: 700; line-height: 1.24; border-top: 0.9px solid #000000; padding-top: 3px; width: 100%;">
              <strong>Josse Lieferinxe</strong>, <em>Saint Sebastian Interceding for the Plague-Stricken</em> (1497–99) &bull; Walters Art Museum (CC0)
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
            <div style="border: 1.3px solid #000000; padding: 7px 9px;">
              <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
                1. LOOK &bull; Circle &amp; Label 3 Clues On This Painting
              </div>
              <div style="font-size: 7.6pt; line-height: 1.44;">
                <div style="margin-bottom: 3px;"><strong>&#9711; Clue 1 (Top Left Sky):</strong> Divine plague arrows &amp; Saint Sebastian pleading above the walled town.</div>
                <div style="margin-bottom: 3px;"><strong>&#9711; Clue 2 (Right Gate):</strong> Clergy carrying a tall cross &amp; leading public prayers.</div>
                <div><strong>&#9711; Clue 3 (Bottom Ground):</strong> Stricken gravedigger collapsing beside a white shroud.</div>
              </div>
            </div>

            <div style="border: 1.4px solid #000000; padding: 7px 9px; display: flex; gap: 9px; align-items: center;">
              <div style="width: 19mm; height: 19mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrLeft}</div>
              <div style="font-size: 7.5pt; line-height: 1.34;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.8pt;">2. LISTEN &bull; Guided Audio Tour A</div>
                <div style="font-weight: 700;">Scan QR (3-Beat Male Historian &bull; ~30s)</div>
                <div style="font-size: 7pt; color: #334155;">Opens <em>Plague Prayer &amp; Panic (1497)</em> straight onto your device.</div>
              </div>
            </div>

            <div style="border: 1.1px solid #000000; padding: 7px 9px; font-size: 7.4pt; line-height: 1.38; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-weight: 900; text-transform: uppercase; margin-bottom: 3px;">Quick Historical Context Check (1497):</div>
              <div>Without microscopes or germ theory, townspeople saw plague as <strong>God’s anger</strong> or poisoned air (<strong>miasma</strong>). Notice how villagers pray while burying corpses fast outside stone walls.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Step 2 Notes (Painting A &bull; 1497): What 3 details prove people blamed God’s anger or miasma, not germs?</div>
          ${renderRuledLines(8, false)}
          <div style="font-size: 8pt; font-weight: 900; margin: 3px 0 2px 0;">Step 3A &bull; Before Comparing Across the Gutter: Why were medieval &amp; Renaissance crowds so helpless?</div>
          ${renderRuledLines(8, false)}
        </div>
      </div>
      ${renderFooterStrip(14, 'Sheet 7 Physical Centrefold (Left) • Follow across the staple to Louis Pasteur (1885) on Page 15.')}
    </div>
  </div>`;

  const page15 = `
  <div class="page page-container recto-page" id="page-15">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Right) &bull; Painting B: 1885 &bull; Science &amp; Germ Theory</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Compare: Inside Pasteur’s Laboratory</h2>
          </div>
          <div class="wb-pill-box">Centrefold Steps 2 &amp; 3</div>
        </div>

        <div style="display: grid; grid-template-columns: 78mm 1fr; gap: 9px; margin-bottom: 4px; align-items: stretch;">
          <div style="border: 1.6px solid #000000; padding: 4px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
            <img src="${rightImg}" alt="Louis Pasteur in His Laboratory by Albert Edelfelt (1885)" style="height: 112mm; width: auto; max-width: 100%; object-fit: contain; display: block;">
            <div style="font-size: 6.8pt; font-weight: 700; line-height: 1.24; border-top: 0.9px solid #000000; padding-top: 3px; width: 100%;">
              <strong>Albert Edelfelt</strong>, <em>Louis Pasteur in His Laboratory</em> (1885) &bull; Musée d’Orsay, Paris (Public Domain)
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 6px;">
            <div style="border: 1.3px solid #000000; padding: 7px 9px;">
              <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
                1. LOOK &bull; Circle &amp; Label 3 Clues On This Painting
              </div>
              <div style="font-size: 7.6pt; line-height: 1.44;">
                <div style="margin-bottom: 3px;"><strong>&#9711; Clue 1 (Centre Hands):</strong> Sealed glass specimen flask held thoughtfully to daylight.</div>
                <div style="margin-bottom: 3px;"><strong>&#9711; Clue 2 (Right Bench):</strong> Sunlit beakers &amp; laboratory apparatus for testing hypotheses.</div>
                <div><strong>&#9711; Clue 3 (Mood &amp; Space):</strong> Calm scientific method replacing crowded street panic.</div>
              </div>
            </div>

            <div style="border: 1.4px solid #000000; padding: 7px 9px; display: flex; gap: 9px; align-items: center;">
              <div style="width: 19mm; height: 19mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrRight}</div>
              <div style="font-size: 7.5pt; line-height: 1.34;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.8pt;">2. LISTEN &bull; Guided Audio Tour B</div>
                <div style="font-weight: 700;">Scan QR (3-Beat Female Historian &bull; ~30s)</div>
                <div style="font-size: 7pt; color: #334155;">Opens <em>Pasteur’s Germ Theory Lab (1885)</em> straight onto your device.</div>
              </div>
            </div>

            <div style="border: 1.1px solid #000000; padding: 7px 9px; font-size: 7.4pt; line-height: 1.38; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-weight: 900; text-transform: uppercase; margin-bottom: 3px;">Quick Historical Context Check (1885):</div>
              <div>Four centuries after 1497, <strong>Louis Pasteur’s Germ Theory</strong> proved invisible living microbes caused disease—giving Victorian councils undeniable proof to build sewers &amp; clean water pipes.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Step 2 Notes (Painting B &bull; 1885): How does Edelfelt show science overturning miasma guesswork?</div>
          ${renderRuledLines(8, false)}
          <div style="font-size: 8pt; font-weight: 900; margin: 6px 0 1px 0;">Step 3B &bull; ACROSS-THE-GUTTER COMPARE VERDICT (1497 vs 1885): What changed most in 400 years?</div>
          <div style="font-size: 7.1pt; font-style: italic; margin-bottom: 2px;">Stems: &ldquo;In 1497, Lieferinxe shows... By 1885, Edelfelt proves... Clean water laws followed because...&rdquo;</div>
          ${renderRuledLines(7, false)}
        </div>
      </div>
      ${renderFooterStrip(15, 'Sheet 7 Physical Centrefold (Right) • Now apply this 1497→1885 shift to Victorian reform on Page 16.')}
    </div>
  </div>`;

  return page14 + page15;
}

// ============================================================================
// PAGES 26–27: BRITISH EXERCISE-BOOK NOTES & SUMMATIVE MASTERCLASS CANVAS
// ============================================================================
function renderExerciseBookSpread() {
  const p26 = `
  <div class="page page-container verso-page" id="page-26">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Summative Synthesis Spread (Part 1) &bull; Enquiry 6 Masterclass Prep</div>
            <h2 class="wb-h1" style="font-size: 13pt;">Why Was There Rapid Progress in Public Health Between 1800 and 1900?</h2>
          </div>
          <div class="wb-pill-box">26mm British Margin Canvas</div>
        </div>

        <div style="border: 1.2px solid #000000; padding: 5px 8px; margin-bottom: 6px; font-size: 7.4pt; line-height: 1.32;">
          <strong>Masterclass Planning Brief (Lesson 6):</strong> Draft your synoptic 1800–1900 essay plan or green-pen practice answer here.
          Pair <strong>John Snow’s 1854 map + Pasteur’s 1861 Germ Theory</strong> with <strong>Bazalgette’s sewers (1858–65) + Disraeli’s compulsory 1875 Act</strong>.
        </div>

        ${renderRuledLines(29, true)}
      </div>
      ${renderFooterStrip(26, 'Summative Synthesis Canvas (Left) • Continue onto Page 27 or review your Mind-Map Spine on Pages 24–25.')}
    </div>
  </div>`;

  const p27 = `
  <div class="page page-container recto-page" id="page-27">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Summative Synthesis Spread (Part 2) &bull; Extended Drafting &amp; Revision Notes</div>
            <h2 class="wb-h1" style="font-size: 13pt;">Extended Draft, Comparison Practice &amp; Teacher Marking Notes</h2>
          </div>
          <div class="wb-pill-box">26mm Margin &bull; 8.5mm Lines</div>
        </div>

        ${renderRuledLines(31, true)}
      </div>
      ${renderFooterStrip(27, 'Summative Synthesis Canvas (Right) • Complete your Whole-Topic DIRT & Home Quiz Reflection on Page 28.')}
    </div>
  </div>`;

  return p26 + p27;
}

// ============================================================================
// PAGE 28: SHARED V3 KS3 EDITORIAL OUTSIDE BACK COVER
// (Single-Source-of-Truth Enquiries + Literary Companion QRs + Aligned Bands)
// ============================================================================
function renderEditorialDirtBackCover(configs) {
  return renderKs3EditorialBackCover({
    unitId: 'water_and_sanitation',
    pageNum: 28,
    totalPages: TOTAL_PAGES,
    yearLabel: 'YEAR 7 DEPTH STUDY',
    unitTitle: 'Water & Sanitation Through Time (AD 43–1900)',
    enquiries: configs.map((cfg, idx) => ({
      lessonIndex: idx,
      lessonNum: cfg.lessonNum,
      spreadLabel: `pp. ${cfg.basePage}–${cfg.basePage + 3}`,
    })),
    anchorDates: [
      { date: 'AD 43', event: 'Claudius invades Britain; aqueducts, baths & stone sewers built' },
      { date: 'c. 1165', event: 'Christ Church Priory (Canterbury) installs 5-tank piped water system' },
      { date: '1348', event: 'Black Death strikes England; towns blame miasma (“corrupt air”)' },
      { date: '1665', event: 'Great Plague kills c. 100,000 in crowded, cesspit-lined London' },
      { date: '1854 / 1858', event: 'John Snow maps Soho cholera; Great Stink forces £3m sewers' },
      { date: '1875', event: 'Compulsory Public Health Act ends laissez-faire across Britain' },
    ],
  });
}

// ============================================================================
// MASTER COMPILER (28 PAGES = 7 FOLDED A3 SHEETS)
// ============================================================================
function compileWorkbookHtml() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'water_and_sanitation.json'), 'utf8'));
  const configs = buildLessonConfigs();

  const coverImg1 = getBase64Image('/images/upgraded/ks3-early/was_l1_banner_roman_baths_aquae_sulis.jpg');
  const coverImg2 = getBase64Image('/images/upgraded/ks3-early/was_l5_banner_monster_soup_thames_water.jpg');

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>Pupil Workbook: Water &amp; Sanitation Through Time | The History Revision Hub</title>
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
    #page-24 { padding: 7mm 9mm 7mm 6mm !important; }
    #page-25 { padding: 7mm 6mm 7mm 9mm !important; }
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
      font-size: 13.8pt;
      font-weight: 900;
      line-height: 1.1;
      margin: 1px 0 0 0;
      color: #000000;
    }
    .wb-eq {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 8.6pt;
      font-weight: 600;
      margin-top: 2px;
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

    .cornell-col-legend {
      display: flex;
      font-size: 6.9pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.35px;
      border-bottom: 1.2px solid #000000;
      padding-bottom: 2px;
      margin-bottom: 4px;
    }
    .cornell-stage-block { margin-bottom: 5px; }
    .cornell-stage-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 2px;
    }
    .stage-pill {
      background: #000000;
      color: #ffffff;
      font-size: 6.9pt;
      font-weight: 900;
      text-transform: uppercase;
      padding: 1px 5px;
      white-space: nowrap;
    }
    .stage-date {
      font-size: 7.2pt;
      font-weight: 800;
      border: 1px solid #000000;
      padding: 0 4px;
      white-space: nowrap;
    }
    .stage-q {
      font-size: 8pt;
      font-weight: 800;
      line-height: 1.2;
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
    .wb-word-chip {
      border: 1px solid #000000;
      padding: 1.5px 6px;
      font-size: 7.2pt;
      font-weight: 800;
      border-radius: 2px;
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
<body>`;

  // ==========================================================================
  // PAGE 1: FULL-COLOUR DUAL-PERSPECTIVE FRONT COVER
  // ==========================================================================
  const coverDirRows = configs
    .map((cfg) => {
      const endP = cfg.basePage + 3;
      return `
      <tr style="border-bottom: 0.9px solid #cbd5e1;">
        <td style="padding: 4px 8px; border-right: 1px solid #cbd5e1;">
          <div style="font-size: 9.2pt; font-weight: 900; color: #0f284e; line-height: 1.16;">
            Enquiry ${cfg.lessonNum}: ${esc(cfg.title)}
          </div>
          <div style="font-size: 8.2pt; font-weight: 600; color: #334155; line-height: 1.18; margin-top: 1px;">
            ${esc(cfg.enquiry)}
          </div>
        </td>
        <td class="spec-chk-item" style="text-align: center; font-size: 8.6pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1; white-space: nowrap; padding: 3px 6px;">pp. ${cfg.basePage}–${endP}</td>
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
          KEY STAGE 3 HISTORICAL STUDIES &bull; YEAR 7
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
          28-Page Pupil Enquiry Workbook &bull; AD 43–1900
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 21.5pt; line-height: 1.08; color: #0f284e; margin: 1px 0; font-weight: 900;">
          Water &amp; Sanitation Through Time
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 9pt; font-style: italic; font-weight: 600; color: #334155;">
          Roman Baths, Medieval Monasteries, Plague Towns, Cholera &amp; The Sanitary Revolution
        </div>
      </div>

      <div style="border: 1.6px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 76mm 1fr; height: 112mm;">
          <div style="border-right: 1.5px solid #0f284e; padding: 5px; background: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; gap: 4px;">
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #0f284e; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1.5px 5px; text-align: center; text-transform: uppercase;">1. Roman Aquae Sulis (c. AD 70)</div>
              <img src="${coverImg1}" alt="Great Roman Bath at Aquae Sulis" style="width: 100%; height: 44mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #0f284e;">
            </div>
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #9a3412; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1.5px 5px; text-align: center; text-transform: uppercase;">2. Thames Water Panic (1828)</div>
              <img src="${coverImg2}" alt="Monster Soup Thames Water Etching 1828" style="width: 100%; height: 44mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #9a3412;">
            </div>
          </div>

          <div data-cover-hero-right style="padding: 7px 11px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; min-height: 0; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
                <span style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">Thematic Depth Overview</span>
                <span style="font-size: 7.6pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px;">AD 43–1900</span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 12pt; font-weight: 900; color: #0f284e; margin: 0 0 4px 0; line-height: 1.12;">
                Why Did Clean Water Take So Long?
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10pt; line-height: 1.38; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(unitData.synopsis)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10pt; line-height: 1.38; color: #1e293b; margin: 0;">
                Across five enquiries and a centrefold painting comparison (1497 vs 1885), trace how scientific discovery, civic engineering, and compulsory law defeated water-borne killer diseases.
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.5px solid #b91c1c; background: #f8fafc; padding: 4px 7px; font-size: 8pt; line-height: 1.25; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Big Question:</strong> <em>${esc(unitData.enquiry)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.5pt; color: #ffffff; padding: 2.5px 8px; background: #0f284e;">
          <span><strong>Cover Art:</strong> Aquae Sulis Bath (Bath, CC BY-SA 4.0) &bull; William Heath, <em>Monster Soup</em> (Wellcome V0011218, Public Domain)</span>
          <span style="font-weight: 800; color: #bfdbfe;">CLEARED ARCHIVES</span>
        </div>
      </div>

      <div data-cover-checklist-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; border-bottom: 1.2px solid #0f284e;">
              <th style="padding: 4px 8px; text-align: left; font-size: 8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                5 Enquiry Cycles (Cornell + Thinking Lab) &bull; AD 43–1900
              </th>
              <th style="padding: 4px 6px; width: 68px; text-align: center; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Spread</th>
              <th style="padding: 4px 4px; width: 46px; text-align: center; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 4px 4px; width: 52px; text-align: center; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>${coverDirRows}</tbody>
        </table>
      </div>

      <div style="background: #f8fafc; border: 1.2px solid #0f284e; border-radius: 3px; padding: 3px 8px; font-size: 7.6pt; font-weight: 700; color: #0f284e; text-align: center; flex-shrink: 0;">
        <strong>Centrefold Art Gallery &amp; Audio Guides (pp. 14–15):</strong> 1497 Plague vs 1885 Germ Theory &bull;
        <strong>Mind-Map Spine:</strong> pp. 24–25 &bull;
        <strong>Synthesis Notes:</strong> pp. 26–27
      </div>

      ${renderFooterStrip(1, 'The History Revision Hub • Independent Educational Publication (AD 43–1900)')}
    </div>
  </div>`;

  // ==========================================================================
  // ENQUIRIES 1–3 (PAGES 2–13)
  // ==========================================================================
  for (let i = 0; i < 3; i++) {
    html += renderEnquiryCornellSpread(configs[i]);
    html += renderThinkingLabVersoPage(configs[i]);
    html += renderExtendedWritingRectoPage(configs[i]);
  }

  // ==========================================================================
  // PAGES 14–15: PHYSICAL STAPLED CENTREFOLD (CONTRASTING PAINTINGS + QR AUDIO)
  // ==========================================================================
  html += renderCentrefoldPaintingsSpread();

  // ==========================================================================
  // ENQUIRIES 4–5 (PAGES 16–23)
  // ==========================================================================
  for (let i = 3; i < 5; i++) {
    html += renderEnquiryCornellSpread(configs[i]);
    html += renderThinkingLabVersoPage(configs[i]);
    html += renderExtendedWritingRectoPage(configs[i]);
  }

  // ==========================================================================
  // PAGES 24–25: END-OF-UNIT MIND-MAP SYNTHESIS SPINE (#000000 SAFE)
  // ==========================================================================
  html += renderKs3CentrefoldSpine({
    unitId: 'water_and_sanitation',
    leftPageNum: 24,
    rightPageNum: 25,
    totalPages: TOTAL_PAGES,
    part1KickerRight: 'YEAR 7 &bull; CURRICULUM ANCHORS (AD 43–1665)',
    part1Heading: 'Roman Aqueducts, Monastic Conduits, Black Death &amp; Plague London',
    part1CueHint: 'Clean Engineering to the left &bull; Threats &amp; Miasma Limits to the right',
    part1ContinueLabel: 'Curriculum Spine Continues to Cholera, John Snow &amp; 1875 Act (Page 25)',
    part1FooterQuip: 'Water & Sanitation (AD 43–1900) • End-of-Unit Synthesis Spine (Part 1).',
    part2KickerRight: 'YEAR 7 &bull; CURRICULUM ANCHORS (1800–1900)',
    part2Heading: 'Industrial Slums, John Snow, Great Stink, Germ Theory &amp; Compulsory Law',
    part2CueHint: 'Crises &amp; Ideas to the left &bull; Engineering &amp; Acts to the right',
    part2CompleteLabel: 'Water &amp; Sanitation Synthesis Spine Complete (AD 43–1900)',
    part2FooterQuip: 'Science, engineering, and votes turned lethal cities into healthy towns by 1900.',
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
    pagePadding: '7mm 7mm',
    spineLeft: [
      { date: 'AD 43', title: 'Roman Aqueducts &amp; Thermae', enq: 'Enq 1', leftCue: '&#9666; Gravity conduits &amp; flush', rightCue: 'Lead pipes &amp; AD 410 loss &#9656;' },
      { date: 'c.1165', title: 'Canterbury 5 Settling Tanks', enq: 'Enq 2', leftCue: '&#9666; Monastic lead pipes', rightCue: 'Town alleys &amp; cesspits &#9656;' },
      { date: '1348', title: 'Black Death &amp; Miasma Belief', enq: 'Enq 2', leftCue: '&#9666; Foul-air scapegoats', rightCue: '1388 Statute £20 fines &#9656;' },
      { date: '1596–1613', title: 'Ajax Toilet &amp; New River', enq: 'Enq 3', leftCue: '&#9666; Harington &amp; Myddelton', rightCue: 'Paywall only for the rich &#9656;' },
      { date: '1660–1665', title: 'Pepys Cellar &amp; Great Plague', enq: 'Enq 3', leftCue: '&#9666; Burst cesspits &amp; fleas', rightCue: 'Red crosses miss real cause &#9656;' },
    ],
    spineRight: [
      { date: '1800–1831', title: 'Back-to-Backs &amp; Cholera', enq: 'Enq 4', leftCue: '&#9666; Crowded factory courts', rightCue: 'Sewage in local pumps &#9656;' },
      { date: '1842–1848', title: 'Chadwick &amp; Permissive Act', enq: 'Enq 4', leftCue: '&#9666; Lifespan &amp; dirty costs', rightCue: 'Laissez-faire councils stall &#9656;' },
      { date: '1854', title: 'Dr John Snow’s Spot Map', enq: 'Enq 5', leftCue: '&#9666; Broad Street pump handle', rightCue: '40 Broad St leak found &#9656;' },
      { date: '1858–1865', title: 'Great Stink &amp; Bazalgette', enq: 'Enq 4–5', leftCue: '&#9666; Heatwave hits Parliament', rightCue: '£3m, 82 miles brick sewers &#9656;' },
      { date: '1861–1875', title: 'Germ Theory &amp; 1875 Act', enq: 'Enq 5', leftCue: '&#9666; Pasteur, Koch &amp; 1867 vote', rightCue: 'Compulsory water &amp; drains &#9656;' },
    ],
  });

  // ==========================================================================
  // PAGES 26–27: BRITISH EXERCISE-BOOK NOTES & SUMMATIVE CANVAS
  // ==========================================================================
  html += renderExerciseBookSpread();

  // ==========================================================================
  // PAGE 28: EDITORIAL DIRT OUTSIDE BACK COVER
  // ==========================================================================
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

async function main() {
  const { html, configs } = compileWorkbookHtml();

  const unitHtmlPath = path.join(ROOT_DIR, 'units', 'water_and_sanitation', 'pupil_workbook.html');
  const publicHtmlPath = path.join(ROOT_DIR, 'public', 'units', 'water_and_sanitation', 'pupil_workbook.html');
  fs.mkdirSync(path.dirname(unitHtmlPath), { recursive: true });
  fs.mkdirSync(path.dirname(publicHtmlPath), { recursive: true });
  fs.writeFileSync(unitHtmlPath, html, 'utf8');
  fs.writeFileSync(publicHtmlPath, html, 'utf8');
  console.log(`[OK] Wrote ${TOTAL_PAGES}-page HTML to ${unitHtmlPath} & ${publicHtmlPath}`);

  const outPdfPath = path.join(ROOT_DIR, 'public', 'pdfs', 'water_and_sanitation_pupil_workbook.pdf');
  fs.mkdirSync(path.dirname(outPdfPath), { recursive: true });

  const chromePath = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
    ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    : undefined;

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 1280, deviceScaleFactor: 2 });
  await page.goto('file:///' + unitHtmlPath.replace(/\\/g, '/'), {
    waitUntil: 'networkidle0',
    timeout: 90000,
  });
  await page.evaluateHandle('document.fonts.ready');
  await page.evaluate(() => {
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
    path: outPdfPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
  });
  await browser.close();

  await assertPdfPageCount(outPdfPath, TOTAL_PAGES);
  console.log(`\n[SUCCESS] Verified ${TOTAL_PAGES}-page Skia PDF compiled cleanly to: ${outPdfPath}`);

  const sliceLessons = configs.map((c) => ({
    lessonId: c.id,
    lessonNum: c.lessonNum,
    startPage: c.basePage,
    endPage: c.basePage + 3,
    title: c.title,
  }));
  await sliceWorkbookLessons({
    masterPdfPath: outPdfPath,
    unitId: 'water_and_sanitation',
    titlePrefix: 'Water & Sanitation Through Time (AD 43–1900)',
    lessons: sliceLessons,
  });
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
