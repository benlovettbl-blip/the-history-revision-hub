/**
 * scripts/render_cold_war_twopage_workbook.cjs
 *
 * GOLD-STANDARD 36-PAGE (9 A3 SHEETS) KS3 PUPIL WORKBOOK COMPILER (WBK-10)
 * Unit: Year 9 — The Cold War & Global Flashpoints (1945–1991)
 *
 * 36-Page Saddle-Stitch Architecture (Zero Blank Pages):
 *  - Page 1 (Front Cover): Full-colour Dual-Perspective Archival Diptych pairing
 *    Checkpoint Charlie Tank Standoff (Berlin, Oct 1961, PD) with Korean War Civilian Refugees
 *    in Winter Snow (1951, PD) + Lora overview blurb + 7-Enquiry Directory + Auto-Fit Cover Typography.
 *  - Pages 2–17 (Enquiries 1–4 × 4 Pages each) & Pages 20–31 (Enquiries 5–7 × 4 Pages each):
 *      * Verso (P) + Recto (P+1): Shared All-5-at-Top Open Cornell Spread
 *        (`render_ks3_cornell_spread.cjs` — pure #000000 monochrome, 35mm Cue | Borderless 8.5mm Lines;
 *        Stage 1 Worked Shorthand on Enquiry 1 Page 2 Lines 1–3 ONLY) + Tier-3 Vocab Tick Strip.
 *      * Verso (P+2): Lean Year 9 Deep Thinking Lab driven 1-to-1 from `data/cold_war.json` `workbook_recto`.
 *      * Recto (P+3): Extended Writing Scaffold (.recto-task-stem + grounded word_bank
 *        + Content-Neutral Connectives + 8.5mm borderless PEEL lines).
 *  - Pages 18–19 (SHEET 9 PHYSICAL STAPLED CENTREFOLD):
 *      * Contrasting Political Artworks & Guided Audio-Guide Gallery (1946 vs 1947):
 *        Official Soviet Election Poster (1946, PD) vs Clifford Berryman Truman Doctrine Cartoon (1947, PD)
 *        with Circle-3-Clues callouts, Audio Tour QR deep-links (?tour=...), and Look -> Listen -> Compare.
 *  - Pages 32–33: Pure #000000 Photocopier-Safe End-of-Unit Mind-Map Synthesis Spine (1945–1991).
 *  - Pages 34–35: Pure #000000 British Exercise-Book Synthesis & Revision Notes (26mm Margin).
 *  - Page 36: Shared v3 KS3 Editorial Outside Back Cover (`render_ks3_editorial_back_cover.cjs` —
 *    Home Read-Aloud Story Passport QRs + Vertically Aligned Target->Working Band Plumb Line +
 *    Single Unit Checkpoint DIRT + Six Defining Anchor Dates + ?school/?logo/?grading/?atl Customizer).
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
const UNIT_ID = 'cold_war';
const TOTAL_PAGES = 36;
const HUB_BASE = 'https://historyrevisionhub.co.uk';

function getLessonBasePage(idx) {
  // Enquiries 1–4 sit on pp. 2–17; Sheet 9 Centrefold sits on pp. 18–19; Enquiries 5–7 sit on pp. 20–31
  return idx < 4 ? 2 + idx * 4 : 4 + idx * 4;
}

// Content-neutral analytical connectives (zero factual giveaways in print)
const NEUTRAL_CONNECTIVES = {
  causal_pie:
    'The factor deserving my largest slice is... because... • This interacted with... meaning that... • Overall, the deepest driver of rivalry was...',
  summit_shift_matrix:
    'At first in February 1945, Allies agreed... • Relations shifted sharply between April and July because... • Consequently, by August 1945 cooperation failed because...',
  map_and_source:
    'In this primary source, the phrase “...” reveals that... • On the map, this connected directly to... • Consequently, events escalated because...',
  living_graph:
    'Nuclear tension peaked most dangerously at Stage... because... • Earlier moves heightened suspicion because... • Crucially, catastrophe was avoided when...',
  weighing_pyramid:
    'At the peak of my pyramid stands... because... • This interacted closely with... by... • Taken together, communist rule collapsed because...',
  historiography_spectrum:
    'While Gaddis contends that..., Westad demonstrates that... • Evidence from global proxy conflicts shows... • Overall, my judgement [X] sits at ... / 10 because...',
  default:
    'One key reason was... because... • For example... • This meant that... • Furthermore... • Overall, ...',
};

const ENQUIRY1_WORKED_STAGE1_MODEL = [
  {
    cue: '[1.1] 1917–18 distrust',
    note: '[MODELLED STAGE 1 EXAMPLE] Bolshevik Rev. → West aided White armies → deep mistrust',
  },
  {
    cue: 'Why economies clash?',
    note: 'USA = free-market private profit vs USSR = state planners control all farms/factories',
  },
  {
    cue: '[1.2] One-party rule',
    note: 'USA multi-party vote + free press vs USSR single ballot + CPSU bans rivals',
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

function getBase64Font(relPath) {
  const full = path.join(ROOT_DIR, 'public', 'fonts', relPath);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) {
    return `data:font/woff2;base64,${fs.readFileSync(full).toString('base64')}`;
  }
  return '';
}

function getBase64Image(relPath) {
  if (!relPath) return '';
  const clean = String(relPath).replace(/^\/+/, '');
  const candidates = [
    path.join(ROOT_DIR, 'public', clean),
    path.join(ROOT_DIR, clean),
    path.join(ROOT_DIR, 'public', 'images', path.basename(clean)),
    path.join(ROOT_DIR, 'public', 'images', 'cold_war', path.basename(clean)),
    path.join(ROOT_DIR, 'public', 'units', 'cold_war', 'assets', path.basename(clean)),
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
// BUILD CANONICAL ENQUIRY CONFIGS (FROM data/cold_war.json)
// ============================================================================
function buildLessonConfigs() {
  const rawLessons = loadCanonicalUnitLessons(UNIT_ID).slice(0, 7);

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
      notesLines: sIdx < 3 ? 6 : 5,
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
        tariff: task0.tariff || task0.title || 'Enquiry Writing • KS3 Year 9',
        question: task0.question || lesson.enquiry || '',
        structureStrip: task0.scaffolding?.structure_strip || [],
        wordBank: task0.word_bank || task0.scaffolding?.word_bank || [],
      },
    };
  });

  applyCanonicalStageOverrides(UNIT_ID, baseConfigs);
  return baseConfigs;
}

// ============================================================================
// OPEN CORNELL NOTES SPREAD (SHARED COMPONENT — ALL 5 STAGES AT TOP)
// Stage 1 Worked Cornell Shorthand ONLY on Enquiry 1 Page 2 Lines 1–3
// ============================================================================
function renderEnquiryCornellSpread(cfg) {
  return renderKs3CornellSpread({
    unitId: UNIT_ID,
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
    unitLabel: 'YEAR 9 HISTORY &bull; THE COLD WAR &amp; GLOBAL FLASHPOINTS (1945–1991)',
    nextSpreadLabel: 'Thinking Lab &amp; Extended Writing',
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
  });
}

// ============================================================================
// LEAN THINKING LAB PAGES (P+2 VERSO: pp. 4, 8, 12, 16, 22, 26, 30)
// 1 Clear Visual Graphic + 1 Short Written Defence (zero .recto-task-stem)
// ============================================================================
function renderThinkingLabGraphicHtml(cfg) {
  const r = cfg.recto || {};
  const arch = r.archetype;
  const n = cfg.lessonNum;

  if (arch === 'causal_pie') {
    const factors = r.factors || [];
    return `
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 6px 10px; margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 4px; margin-bottom: 6px;">
          <span style="font-size: 8.3pt; font-weight: 900; text-transform: uppercase;">Task ${n}A &bull; Divide 100% Across Post-1945 Breakdown Drivers [A]–[D]</span>
          <span style="font-size: 7.3pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB: ${esc(r.live_room_code || 'COLD1')}</span>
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
            <div style="font-size: 7.2pt; font-weight: 700; margin-top: 2px;">Draw four labelled slices from the centre dot (total = 100%).</div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 7px;">
            ${factors
              .map(
                (f) => `
              <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 6px 8px;">
                <div style="display: flex; justify-content: space-between; align-items: baseline; font-size: 8pt; font-weight: 900; margin-bottom: 3px; gap: 4px;">
                  <span>[${esc(f.code)}] ${esc(f.label)}</span>
                  <span style="display: inline-flex; align-items: baseline; gap: 2px; font-size: 9pt; font-weight: 900; flex-shrink: 0; white-space: nowrap;"><span style="display: inline-block; width: 14mm; border-bottom: 1.3px solid #000000;"></span>%</span>
                </div>
                <div style="font-size: 7.1pt; line-height: 1.3;">${esc(f.hint)}</div>
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
      <div>
        <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Task ${n}B &bull; Defend Your Largest Slice: Which Driver Turned Wartime Allies Into Rivals in 1945?</div>
        <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 3px;">${esc(r.stems || '')}</div>
        ${renderRuledLines(21, false)}
      </div>`;
  }

  if (arch === 'summit_shift_matrix') {
    const items = r.items || [];
    const voices = Array.isArray(r.voices) && r.voices.length > 0 ? r.voices : [];
    const voicesHtml = voices.length > 0
      ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 7px;">
          ${voices
            .map(
              (v) => `
            <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 5px 8px; display: flex; flex-direction: column; justify-content: space-between; gap: 3px;">
              <div>
                <div style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(v.badge || '')}</div>
                <div style="font-size: 6.9pt; font-weight: 700; border-bottom: 0.8px solid #000000; padding-bottom: 2px; margin-bottom: 3px;">${esc(v.attribution || '')}</div>
                <div style="font-family: 'Lora', Georgia, serif; font-size: 7.7pt; line-height: 1.33;">${esc(v.extract || '')}</div>
              </div>
              <div style="border-top: 0.8px dashed #000000; padding-top: 2.5px; font-size: 6.8pt; line-height: 1.24;">
                <strong>Underline task:</strong> ${esc(v.prompt || '')}
              </div>
            </div>`,
            )
            .join('')}
        </div>`
      : `<div style="border: 1.4px solid #000000; border-left: 4px solid #000000; padding: 7px 10px; margin-bottom: 8px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.42;">${esc(r.extract || '')}</div>
        </div>`;

    return `
      <div style="border: 1.4px solid #000000; margin-bottom: 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding: 5px 9px;">
          <span style="font-size: 8.2pt; font-weight: 900; text-transform: uppercase;">Task ${n}A &bull; Summit Shift Matrix (Tick &#9744; Which Flashpoint Poisoned Trust Most)</span>
          <span style="font-size: 7.2pt; font-weight: 800;">FEB 1945 &rarr; AUG 1945</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 7.4pt; line-height: 1.28;">
          <thead>
            <tr style="border-bottom: 1.2px solid #000000;">
              <th style="padding: 3.5px 7px; text-align: left; border-right: 1px solid #000000; width: 32%;">Summit Issue</th>
              <th style="padding: 3.5px 7px; text-align: left; border-right: 1px solid #000000; width: 30%;">Yalta (Feb 1945)</th>
              <th style="padding: 3.5px 7px; text-align: left; border-right: 1px solid #000000; width: 30%;">Potsdam (Jul–Aug 1945)</th>
              <th style="padding: 3.5px 4px; text-align: center; width: 8%;">Worst</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map(
                (it, idx) => `
              <tr style="${idx < items.length - 1 ? 'border-bottom: 0.9px solid #000000;' : ''}">
                <td style="padding: 4.5px 7px; font-weight: 900; border-right: 1px solid #000000;">${esc(it.label)}</td>
                <td style="padding: 4.5px 7px; border-right: 1px solid #000000;">${esc(it.yalta || '')}</td>
                <td style="padding: 4.5px 7px; border-right: 1px solid #000000;">${esc(it.potsdam || '')}</td>
                <td style="padding: 4.5px 4px; text-align: center;"><span style="display: inline-block; width: 13px; height: 13px; border: 1.4px solid #000000;"></span></td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px;">
        <span style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase;">Task ${n}B &bull; Eyewitness Voices Cross-Check: Potsdam Diary vs Hiroshima Diary</span>
        <span style="font-size: 7.1pt; font-weight: 800;">Complete Both Underline Tasks</span>
      </div>
      ${voicesHtml}

      <div>
        <div style="font-size: 8.2pt; font-weight: 900; margin-bottom: 2px;">Task ${n}C &bull; Which Shift Shattered the Grand Alliance Fastest—and What Do Truman &amp; Dr Hachiya Reveal?</div>
        <div style="font-size: 7.2pt; font-style: italic; margin-bottom: 3px;">${esc(r.question || '')}</div>
        ${renderRuledLines(18, false)}
      </div>`;
  }

  if (arch === 'map_and_source') {
    const m = r.mapTask || {};
    const boxes = m.boxes || [];
    const s = r.sourceTask || {};
    const mapB64 = getBase64Image(m.map_svg_url);
    const mapCaption =
      n === 3
        ? 'KS3 GIS Atlas: Divided Europe, Iron Curtain &amp; Berlin Air Corridors (1946–1955)'
        : 'KS3 GIS Atlas: Cold War Proxy Wars in Korea &amp; Vietnam (1949–1975)';
    const task3CHeading =
      n === 3
        ? 'Task 3C &bull; Using Both the Map &amp; Mayor Reuter’s Speech, Why Did Berlin Divide Europe?'
        : 'Task 5C &bull; Contrast Eisenhower’s Domino Fear With Dr Trâm’s Diary: Why Did Stalemate Happen?';
    const task3CHint =
      n === 3
        ? 'Quote one phrase from Reuter and link it to Berlin’s geographical isolation inside the Soviet zone.'
        : 'Quote one phrase from each voice and connect it to either Korea (38th Parallel) or Vietnam’s tunnels and jungle supply routes.';

    return `
      <div style="display: grid; grid-template-columns: 94mm 1fr; gap: 9px; align-items: stretch; margin-bottom: 10px;">
        <div style="border: 1.4px solid #000000; padding: 4px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
          <img src="${mapB64}" alt="${esc(m.map_alt || '')}" style="width: 100%; height: 64mm; object-fit: contain; display: block;">
          <div style="font-size: 6.9pt; font-weight: 700; text-align: center; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
            ${mapCaption}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
          <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase;">Task ${n}A &bull; Map Cross-Check: Record 1 Proof Detail Per Feature</div>
          ${boxes
            .map(
              (bx) => `
            <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 5px 8px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
              <div style="font-size: 7.9pt; font-weight: 900;">${esc(bx.leg)}</div>
              <div style="font-size: 7pt;">${esc(bx.placeholder)}</div>
              <div style="border-bottom: 0.85px solid #000000; height: 5mm;"></div>
            </div>`,
            )
            .join('')}
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-left: 4px solid #000000; padding: 7px 10px; margin-bottom: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 0.9px solid #000000; padding-bottom: 3px; margin-bottom: 4px;">
          <span style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">${esc(s.badge || 'Primary Record')}</span>
          <span style="font-size: 7.2pt; font-weight: 800;">Task ${n}B &bull; ${esc(s.highlightPrompt || 'Underline Two Phrases')}</span>
        </div>
        <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 3px;">${esc(s.attribution || '')}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.6pt; line-height: 1.4;">${esc(s.extract || '')}</div>
      </div>

      <div>
        <div style="font-size: 8.2pt; font-weight: 900; margin-bottom: 2px;">${task3CHeading}</div>
        <div style="font-size: 7.3pt; font-style: italic; margin-bottom: 3px;">${task3CHint}</div>
        ${renderRuledLines(n === 3 ? 18 : 17, false)}
      </div>`;
  }

  if (arch === 'living_graph') {
    const events = r.events || [];
    const yLabels = r.yAxisLabels || {};
    const stageShortLines = [
      '1959 Castro|& Soviet Trade',
      '1961 Bay of Pigs|& Op. Anadyr',
      '14 Oct 1962|U-2 Photo Discovery',
      '22 Oct Quarantine|& DEFCON 2',
      '27 Oct Sub B-59|& Turkey Swap',
    ];
    return `
      <div style="border: 1.4px solid #000000; padding: 8px 10px; margin-bottom: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
          <span style="font-size: 7.9pt; font-weight: 900; text-transform: uppercase;">Task ${n}A &bull; Plot Nuclear Risk (0–10), Join With a Ruler &amp; Circle Your Point of No Return</span>
          <span style="font-size: 7.2pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB: ${esc(r.live_room_code || 'CUBA')}</span>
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
          <text x="14" y="170" font-family="Inter, sans-serif" font-size="10.2" font-weight="900" text-anchor="middle" transform="rotate(-90 14,170)" fill="#000000">${esc(r.yAxisTitle || 'NUCLEAR ESCALATION RISK (0–10)')}</text>
          ${events
            .slice(0, 5)
            .map((ev, i) => {
              const x = 258 + i * 148;
              const [line1, line2] = (stageShortLines[i] || String(ev.label || '')).split('|');
              return `
                <line x1="${x}" y1="20" x2="${x}" y2="327" stroke="#000000" stroke-width="1.2"/>
                <circle cx="${x}" cy="320" r="3.8" fill="#000000"/>
                <text x="${x}" y="346" font-family="Inter, sans-serif" font-size="10.8" font-weight="900" text-anchor="middle" fill="#000000">${esc(ev.stage)}</text>
                <text x="${x}" y="363" font-family="Inter, sans-serif" font-size="9.5" font-weight="700" text-anchor="middle" fill="#000000">${esc(line1 || '')}</text>
                ${line2 ? `<text x="${x}" y="378" font-family="Inter, sans-serif" font-size="9.5" font-weight="700" text-anchor="middle" fill="#000000">${esc(line2)}</text>` : ''}`;
            })
            .join('')}
        </svg>
      </div>
      <div>
        <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Task ${n}B &bull; Defend Your Peak Spike: How Close Did Humanity Come—and Who Saved Peace on 27–28 October?</div>
        <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 4px;">Weigh Kennedy’s quarantine, Vasili Arkhipov aboard Sub B-59, and the secret Turkey Jupiter missile swap.</div>
        ${renderRuledLines(18, false)}
      </div>`;
  }

  if (arch === 'weighing_pyramid') {
    const cards = r.cards || [];
    return `
      <div style="margin-bottom: 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <span style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase;">Task ${n}A &bull; Six Drivers of Soviet Collapse (Rank [1]–[6] Into Your Pyramid Below)</span>
          <span style="font-size: 7.2pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB: ${esc(r.live_room_code || 'WALL')}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px 8px;">
          ${cards
            .map(
              (c) => `
            <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4.5px 8px; font-size: 7.8pt; font-weight: 800;">
              ${esc(c)}
            </div>`,
            )
            .join('')}
        </div>
      </div>

      <div style="border: 1.3px solid #000000; padding: 8px 10px; margin-bottom: 8px; display: flex; flex-direction: column; align-items: center; gap: 7px;">
        <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">3-Tier USSR Collapse Priority Pyramid</div>
        <div style="width: 84mm; border: 1.6px solid #000000; padding: 6px 8px; text-align: center;">
          <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Tier 1 &bull; #1 Peak Driver (Most Decisive)</div>
          <div style="height: 9mm; border-bottom: 0.9px solid #000000;"></div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 138mm;">
          <div style="border: 1.3px solid #000000; padding: 6px 8px; text-align: center;">
            <div style="font-size: 7.2pt; font-weight: 800;">Tier 2 &bull; #2 Supporting Cause</div>
            <div style="height: 9mm; border-bottom: 0.9px solid #000000;"></div>
          </div>
          <div style="border: 1.3px solid #000000; padding: 6px 8px; text-align: center;">
            <div style="font-size: 7.2pt; font-weight: 800;">Tier 2 &bull; #3 Supporting Cause</div>
            <div style="height: 9mm; border-bottom: 0.9px solid #000000;"></div>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; width: 100%;">
          ${['#4 Foundation', '#5 Foundation', '#6 Foundation']
            .map(
              (lbl) => `
            <div style="border: 1.1px solid #000000; padding: 5px 6px; text-align: center;">
              <div style="font-size: 7pt; font-weight: 800;">Tier 3 &bull; ${lbl}</div>
              <div style="height: 8.5mm; border-bottom: 0.9px solid #000000;"></div>
            </div>`,
            )
            .join('')}
        </div>
      </div>

      <div>
        <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Task ${n}B &bull; Defend Your #1 Peak Cause Before Writing Your Essay Across the Gutter</div>
        <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 3px;">Justify your #1 Peak Driver and show how top-down Gorbachev reforms collided with Solidarity &amp; Leipzig protest.</div>
        ${renderRuledLines(19, false)}
      </div>`;
  }

  // historiography_spectrum (Enquiry 7)
  const ip1 = r.interp1 || {};
  const ip2 = r.interp2 || {};
  const clues = r.evidenceSort || [];
  return `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 9px;">
      <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 7px 9px;">
        <div style="font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip1.label || 'View [G] • Long Peace')}</div>
        <div style="font-size: 7.1pt; font-weight: 700; margin-bottom: 3px;">${esc(ip1.author || '')}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.35;">${esc(ip1.extract || '')}</div>
      </div>
      <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 7px 9px;">
        <div style="font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip2.label || 'View [W] • Global Cold War')}</div>
        <div style="font-size: 7.1pt; font-weight: 700; margin-bottom: 3px;">${esc(ip2.author || '')}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.35;">${esc(ip2.extract || '')}</div>
      </div>
    </div>

    <div style="border: 1.3px solid #000000; padding: 8px 10px; margin-bottom: 9px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
        <span style="font-size: 7.8pt; font-weight: 900;">Task ${n}A &bull; Score Clues [1]–[6] Toward [G] (0) or [W] (10), Then Plot [G], [W] &amp; Your [X]:</span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 10px; margin-bottom: 6px;">
        ${clues
          .map(
            (c, i) => `
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; border-bottom: 0.9px solid #cbd5e1; padding: 2.5px 0; font-size: 7.2pt; font-weight: 700;">
            <span>[${i + 1}] ${esc(c)}</span>
            <span style="border: 1px solid #000000; padding: 0 5px; font-size: 6.9pt; white-space: nowrap;">Score: ___ /10</span>
          </div>`,
          )
          .join('')}
      </div>
      <svg viewBox="0 0 560 50" style="width: 100%; height: auto; display: block;">
        <line x1="25" y1="19" x2="535" y2="19" stroke="#000000" stroke-width="2.4"/>
        ${Array.from({ length: 11 })
          .map((_, i) => {
            const x = 25 + i * 51;
            const h = i % 5 === 0 ? 9 : 6;
            return `<line x1="${x}" y1="${19 - h}" x2="${x}" y2="${19 + h}" stroke="#000000" stroke-width="${i % 5 === 0 ? '2' : '1.2'}"/>
              <text x="${x}" y="42" font-family="Inter, sans-serif" font-size="10.2" font-weight="800" text-anchor="middle" fill="#000000">${i}</text>`;
          })
          .join('')}
      </svg>
      <div style="display: flex; justify-content: space-between; font-size: 7.1pt; font-weight: 800; text-transform: uppercase;">
        <span>${esc(r.leftPole || '')}</span>
        <span>${esc(r.rightPole || '')}</span>
      </div>
    </div>

    <div>
      <div style="font-size: 8.2pt; font-weight: 900; margin-bottom: 2px;">Task ${n}B &bull; Prove Your Capstone Verdict [X]: Why Was the Cold War Only “Cold” in Europe?</div>
      <div style="font-size: 7.3pt; font-style: italic; margin-bottom: 3px;">Cite two numbered clues above to weigh Eurocentric peace against 20 million global proxy casualties.</div>
      ${renderRuledLines(19, false)}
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
            ${r.cornellBridge ? `<div style="font-size: 7.4pt; font-weight: 600; margin-top: 2px;"><strong>From Your Notes (pp. ${cfg.basePage}–${cfg.basePage + 1}):</strong> ${esc(r.cornellBridge)}</div>` : ''}
          </div>
          <div class="wb-pill-box">Thinking Lab &rarr; Writing (p. ${pageNum + 1})</div>
        </div>
        ${renderThinkingLabGraphicHtml(cfg)}
      </div>
      ${renderFooterStrip(pageNum, `Enquiry ${cfg.lessonNum}: Thinking Lab • Now turn across the gutter to write your answer on Page ${pageNum + 1}.`)}
    </div>
  </div>`;
}

// ============================================================================
// EXTENDED WRITING PAGE (P+3 RECTO: pp. 5, 9, 13, 17, 23, 27, 31)
// ONLY place carrying .recto-task-stem so Parity Linter asserts exact 7/7!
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
      <div style="border-left: 2.5px solid #000000; padding-left: 5px; font-size: 7pt; line-height: 1.22;">
        <strong style="text-transform: uppercase;">${esc(st.col)}:</strong> ${esc(st.prompt)}
      </div>`,
    )
    .join('');

  const lineCount = rp.structureStrip.length >= 3 ? 25 : 26;

  return `
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Enquiry ${cfg.lessonNum} &bull; ${esc(rp.tariff)}</div>
            <div class="recto-task-stem" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11pt; font-weight: 900; line-height: 1.22; margin-top: 2px;">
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
          <div style="border-top: 0.8px dashed #64748b; margin-top: 4px; padding-top: 3px; font-size: 6.9pt; font-style: italic;">
            <strong>Connectives:</strong> ${connectives}
          </div>
        </div>

        ${renderRuledLines(lineCount, true)}
      </div>

      <div>
        <div style="display: flex; justify-content: space-between; font-size: 7pt; font-weight: 800; border-top: 1px solid #000000; padding: 3px 0 2px 0;">
          <span>Self-Check: &#9744; Clear Opening Point</span>
          <span>&#9744; Precise Dates &amp; Word-Bank Evidence</span>
          <span>&#9744; Causal Link &ldquo;Because / Consequently&rdquo;</span>
        </div>
        ${renderFooterStrip(pageNum, `Enquiry ${cfg.lessonNum} Extended Writing • Log your key takeaway on the Mind-Map Spine (pp. 32–33).`)}
      </div>
    </div>
  </div>`;
}

// ============================================================================
// SHEET 9 PHYSICAL STAPLED CENTREFOLD: CONTRASTING ARTWORKS (pp. 18–19)
// 1946 Soviet Election Poster (USSR) vs 1947 Berryman Political Cartoon (USA)
// ============================================================================
function renderCentrefoldArtworksSpread() {
  const leftImg = getBase64Image('/images/cold_war/soviet_election_poster_1946.jpg');
  const rightImg = getBase64Image('/images/gcse_cold_war/kt1/cw_l2_b2_truman_greek_turkish_aid_1947.jpg');

  const qrLeft = generateQrSvg(`${HUB_BASE}/?unit=cold_war&lesson=1&tour=cw_cf_stalin_poster_1946`, 64);
  const qrRight = generateQrSvg(`${HUB_BASE}/?unit=cold_war&lesson=3&tour=cw_cf_berryman_aid_1947`, 64);

  const page18 = `
  <div class="page page-container verso-page" id="page-18">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Left) &bull; Artwork A: Feb 1946 &bull; One-Party Propaganda</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Annotate: Moscow’s Supreme Soviet Poster (1946)</h2>
          </div>
          <div class="wb-pill-box">Centrefold Step 1 of 3</div>
        </div>

        <div style="border: 1.6px solid #000000; padding: 4px; margin-bottom: 6px; display: flex; flex-direction: column; align-items: center;">
          <img src="${leftImg}" alt="Official Soviet State Poster for the 1946 Supreme Soviet Elections" style="width: 100%; height: 86mm; object-fit: contain; display: block;">
          <div style="font-size: 7pt; font-weight: 700; line-height: 1.25; border-top: 0.9px solid #000000; padding-top: 3px; width: 100%; text-align: center;">
            <strong>USSR State Lithograph</strong>, <em>Long Live Our Teacher, Our Father, Our Leader Comrade Stalin!</em> (Feb 1946) &bull; Pre-1954 USSR Publication (Public Domain)
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 78mm; gap: 8px; margin-bottom: 6px; align-items: stretch;">
          <div style="border: 1.3px solid #000000; padding: 7px 9px;">
            <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
              1. LOOK &bull; Circle &amp; Label 3 Clues On This Poster
            </div>
            <div style="font-size: 7.6pt; line-height: 1.44;">
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 1 (Tunic &amp; Star):</strong> Marshal’s uniform &amp; Hero Gold Star recall 1945 victory.</div>
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 2 (Serene Face):</strong> Gentle, calm gaze disguises secret-police dictatorship.</div>
              <div><strong>&#9711; Clue 3 (Crimson Footer):</strong> Slogan calls Stalin “teacher, father, leader” (single ballot).</div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrLeft}</div>
              <div style="font-size: 7.3pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.6pt;">2. LISTEN &bull; Tour A</div>
                <div style="font-weight: 700;">Male Historian (~69s)</div>
                <div style="font-size: 6.9pt;">Opens <em>Stalin Poster 1946</em> straight onto your phone.</div>
              </div>
            </div>
            <div style="border: 1.1px solid #000000; padding: 6px 8px; font-size: 7.2pt; line-height: 1.34; flex: 1; display: flex; align-items: center;">
              <div><strong>Context:</strong> In Feb 1946 Soviet voters received one Communist-approved list—zero rival parties or critical cartoons existed in Moscow.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Step 2 Notes (Artwork A &bull; 1946): How does this poster build total loyalty—and why did Western leaders fear it?</div>
          ${renderRuledLines(15, false)}
        </div>
      </div>
      ${renderFooterStrip(18, 'Sheet 9 Physical Centrefold (Left) • Look across the staple to Clifford Berryman’s 1947 Cartoon on Page 19.')}
    </div>
  </div>`;

  const page19 = `
  <div class="page page-container recto-page" id="page-19">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Right) &bull; Artwork B: Apr 1947 &bull; Press Satire &amp; Containment</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Compare: Clifford Berryman’s Aid Cartoon (1947)</h2>
          </div>
          <div class="wb-pill-box">Centrefold Steps 2 &amp; 3</div>
        </div>

        <div style="border: 1.6px solid #000000; padding: 4px; margin-bottom: 7px; display: flex; flex-direction: column; align-items: center;">
          <img src="${rightImg}" alt="Clifford K. Berryman Political Cartoon on Truman’s $400m Aid to Greece and Turkey (1947)" style="width: 100%; height: 86mm; object-fit: contain; display: block;">
          <div style="font-size: 7pt; font-weight: 700; line-height: 1.25; border-top: 0.9px solid #000000; padding-top: 3px; width: 100%; text-align: center;">
            <strong>Clifford K. Berryman</strong>, <em>$400 Million for Greece &amp; Turkey / O.K. U.S. Senate</em> (<em>Washington Evening Star</em>, Apr 1947) &bull; U.S. National Archives (Public Domain)
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 78mm; gap: 8px; margin-bottom: 7px; align-items: stretch;">
          <div style="border: 1.3px solid #000000; padding: 7px 9px;">
            <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
              1. LOOK &bull; Circle &amp; Label 3 Clues In This Cartoon
            </div>
            <div style="font-size: 7.6pt; line-height: 1.44;">
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 1 (Centre Sack):</strong> Sen. Vandenberg &amp; Truman grip $400m for Greece &amp; Turkey.</div>
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 2 (Right Bubble):</strong> Henry Wallace mocked asking “$17bn for my Russian friends?”</div>
              <div><strong>&#9711; Clue 3 (Style):</strong> Sitting President &amp; politicians drawn openly in newspaper ink.</div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrRight}</div>
              <div style="font-size: 7.3pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.6pt;">2. LISTEN &bull; Tour B</div>
                <div style="font-weight: 700;">Female Historian (~64s)</div>
                <div style="font-size: 6.9pt;">Opens <em>Berryman 1947</em> straight onto your phone.</div>
              </div>
            </div>
            <div style="border: 1.1px solid #000000; padding: 6px 8px; font-size: 7.2pt; line-height: 1.34; flex: 1; display: flex; align-items: center;">
              <div><strong>Context:</strong> Free press allowed open mockery of US leaders—yet mocking Wallace showed US politicians backed Containment over Soviet aid.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 1px;">Step 3 &bull; ACROSS-THE-GUTTER COMPARE (1946 vs 1947): What Do These Two Artworks Reveal About Rival Systems?</div>
          <div style="font-size: 7.1pt; font-style: italic; margin-bottom: 3px;">Stems: &ldquo;On page 18, Moscow’s state poster demands... By contrast, Berryman’s 1947 US cartoon shows... Together, both reveal why East and West clashed because...&rdquo;</div>
          ${renderRuledLines(14, false)}
        </div>
      </div>
      ${renderFooterStrip(19, 'Sheet 9 Physical Centrefold (Right) • Carry this ideological contrast forward into Asia Proxy Wars on Page 20.')}
    </div>
  </div>`;

  return page18 + page19;
}

// ============================================================================
// PAGES 34–35: BRITISH EXERCISE-BOOK SYNTHESIS & REVISION NOTES (26mm Margin)
// ============================================================================
function renderExerciseBookSpread() {
  const p34 = `
  <div class="page page-container verso-page" id="page-34">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Synthesis &amp; Revision Spread (Part 1) &bull; Across All Seven Enquiries</div>
            <h2 class="wb-h1" style="font-size: 13pt;">Big Connections: Why Did Superpower Rivalry Last Forty-Six Years?</h2>
          </div>
          <div class="wb-pill-box">26mm British Margin Canvas</div>
        </div>

        <div style="border: 1.2px solid #000000; padding: 5px 8px; margin-bottom: 6px; font-size: 7.4pt; line-height: 1.34;">
          <strong>Whole-Unit Synthesis Brief:</strong> Plan your capstone comparison or draft extended revision paragraphs connecting
          <strong>1945 Ideology &amp; Summits</strong>, <strong>Europe’s Iron Curtain</strong>, <strong>1962 Brinkmanship</strong>, <strong>Asian Proxy Wars</strong>, and <strong>1989–1991 Collapse</strong>.
        </div>

        ${renderRuledLines(30, true)}
      </div>
      ${renderFooterStrip(34, 'Whole-Unit Synthesis Canvas (Left) • Continue onto Page 35 or cross-check the Mind-Map Spine (pp. 32–33).')}
    </div>
  </div>`;

  const p35 = `
  <div class="page page-container recto-page" id="page-35">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Synthesis &amp; Revision Spread (Part 2) &bull; Redrafting &amp; Extension Canvas</div>
            <h2 class="wb-h1" style="font-size: 13pt;">Extended Draft, Revision Drill &amp; Teacher Feedback Space</h2>
          </div>
          <div class="wb-pill-box">26mm Margin &bull; 8.5mm Lines</div>
        </div>

        ${renderRuledLines(31, true)}
      </div>
      ${renderFooterStrip(35, 'Whole-Unit Synthesis Canvas (Right) • Complete your Home Story Passport & DIRT Tracker on Page 36.')}
    </div>
  </div>`;

  return p34 + p35;
}

// ============================================================================
// PAGE 36: SHARED V3 KS3 EDITORIAL OUTSIDE BACK COVER
// ============================================================================
function renderEditorialDirtBackCover(configs) {
  return renderKs3EditorialBackCover({
    unitId: UNIT_ID,
    pageNum: 36,
    totalPages: TOTAL_PAGES,
    yearLabel: 'YEAR 9 DEPTH STUDY',
    unitTitle: 'The Cold War &amp; Global Flashpoints (1945–1991)',
    enquiries: configs.map((cfg, idx) => ({
      lessonIndex: idx,
      lessonNum: cfg.lessonNum,
      spreadLabel: `pp. ${cfg.basePage}–${cfg.basePage + 3}`,
    })),
    anchorDates: [
      { date: 'Feb–Aug 1945', event: 'Yalta & Potsdam summits fracture as US holds atomic monopoly' },
      { date: '1948–1949', event: 'Berlin Airlift defeats Soviet blockade; NATO founded in West' },
      { date: '1950–1975', event: 'Bloody proxy wars in Korea (3m dead) and Vietnam (3.8m dead)' },
      { date: 'Oct 1962', event: 'Thirteen Days Cuban Missile Crisis brings world to nuclear brink' },
      { date: '9 Nov 1989', event: 'Citizens breach the Berlin Wall; Velvet Revolutions sweep East' },
      { date: '25 Dec 1991', event: 'Gorbachev resigns & red flag lowers over the Kremlin: USSR ends' },
    ],
  });
}

// ============================================================================
// MASTER COMPILER (36 PAGES = 9 FOLDED A3 SHEETS)
// ============================================================================
function compileWorkbookHtml() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'cold_war.json'), 'utf8'));
  const configs = buildLessonConfigs();

  const coverImg1 = getBase64Image('/images/checkpoint_charlie_tanks_1961.jpg');
  const coverImg2 = getBase64Image('/images/ks3_cold_war/cw_l7_b1_korean_war_refugees_dod.jpg');
  const outfitFontB64 = getBase64Font('outfit-normal-latin-eNP4NJtEtq.woff2');
  const jbMonoFontB64 = getBase64Font('jetbrains-mono-normal-latin-YRbKPxDcwg.woff2');

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>Pupil Workbook: The Cold War & Global Flashpoints (1945–1991) | The History Revision Hub</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet">
  <style>
    ${outfitFontB64 ? `@font-face { font-family: 'Outfit'; font-style: normal; font-weight: 300 800; src: url(${outfitFontB64}) format('woff2'); }` : ''}
    ${jbMonoFontB64 ? `@font-face { font-family: 'JetBrains Mono'; font-style: normal; font-weight: 400 800; src: url(${jbMonoFontB64}) format('woff2'); }` : ''}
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
      font-size: 13.6pt;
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
        <td data-cover-enq-cell style="padding: 4px 8px; border-right: 1px solid #cbd5e1;">
          <div data-cover-enq-title style="font-family: 'Outfit', 'Inter', sans-serif; font-size: 10.6pt; font-weight: 800; color: #0f284e; line-height: 1.15;">
            Enquiry ${cfg.lessonNum}: ${esc(cfg.title)}
          </div>
          <div data-cover-enq-q style="font-size: 9.2pt; font-weight: 500; color: #334155; line-height: 1.18; margin-top: 1.5px;">
            ${esc(cfg.enquiry)}
          </div>
        </td>
        <td data-cover-enq-pages style="font-family: 'JetBrains Mono', monospace; text-align: center; font-size: 9.2pt; font-weight: 700; color: #0f284e; border-right: 1px solid #cbd5e1; white-space: nowrap; padding: 3px 6px;">pp. ${cfg.basePage}–${endP}</td>
        <td style="text-align: center; border-right: 1px solid #cbd5e1;"><div data-cover-enq-chk style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
        <td style="text-align: center;"><div data-cover-enq-chk style="width: 14px; height: 14px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
      </tr>`;
    })
    .join('');

  html += `
  <div class="page page-container recto-page" id="page-1" style="padding: 5mm 6mm 5mm 9mm;">
    <div class="page-body-full" style="gap: 3.5px;">

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <div data-department-name="The History Department" style="font-size: 9pt; font-weight: 900; color: #0f284e; text-transform: uppercase; letter-spacing: 0.6px;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </div>
        <div style="font-size: 7.8pt; font-weight: 800; color: #0f284e;">
          KEY STAGE 3 HISTORICAL STUDIES &bull; YEAR 9
        </div>
      </div>

      <div style="border: 1.4px solid #0f284e; border-radius: 3.5px; padding: 3.5px 10px; background: #f8fafc; display: grid; grid-template-columns: 2fr 1fr 1.1fr; gap: 12px; align-items: center; flex-shrink: 0; font-size: 8pt;">
        <div style="display: flex; align-items: baseline;">
          <strong style="color: #0f284e; text-transform: uppercase; margin-right: 6px;">Pupil Name:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 11px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="color: #0f284e; text-transform: uppercase; margin-right: 6px;">Class:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 11px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="color: #0f284e; text-transform: uppercase; margin-right: 6px;">Teacher:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 11px;"></div>
        </div>
      </div>

      <div style="text-align: center; flex-shrink: 0;">
        <div style="display: inline-block; background: #0f284e; color: #ffffff; font-family: 'JetBrains Mono', monospace; font-size: 7.8pt; font-weight: 700; padding: 2px 12px; border-radius: 3px; border-bottom: 2px solid #b91c1c; text-transform: uppercase; letter-spacing: 0.9px; margin-bottom: 2px;">
          36-Page Pupil Enquiry Workbook &bull; 1945–1991
        </div>
        <h1 style="font-family: 'Outfit', 'Inter', sans-serif; font-size: 23.5pt; line-height: 1.02; letter-spacing: -0.025em; text-transform: uppercase; color: #0f284e; margin: 1px 0 2px 0; font-weight: 800;">
          The Cold War &amp; Global Flashpoints
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.8pt; font-style: italic; font-weight: 600; color: #334155;">
          Ideology, Berlin Airlift, Cuban Brinkmanship, Asian Proxy Wars &amp; Collapse of the USSR
        </div>
      </div>

      <div style="border: 1.6px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 74mm 1fr; height: 92mm;">
          <div style="border-right: 1.5px solid #0f284e; padding: 4px 5px; background: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; gap: 3px;">
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #0f284e; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">1. Checkpoint Charlie, Berlin (1961)</div>
              <img src="${coverImg1}" alt="US M48 and Soviet T-54 Tanks at Checkpoint Charlie, Berlin (October 1961)" style="width: 100%; height: 35.5mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #0f284e;">
            </div>
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #9a3412; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">2. Korean War Refugees (1951)</div>
              <img src="${coverImg2}" alt="Korean Civilian Refugees Marching Through Winter Snow (1951)" style="width: 100%; height: 35.5mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #9a3412;">
            </div>
          </div>

          <div data-cover-hero-right style="padding: 6px 10px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; min-height: 0; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 4px; flex-shrink: 0;">
                <span style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; color: #0f284e;">Depth Study Overview</span>
                <span style="font-family: 'JetBrains Mono', monospace; font-size: 7.5pt; font-weight: 700; color: #0f284e; background: #f1f5f9; padding: 1px 6px;">1945–1991</span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Outfit', 'Inter', sans-serif; font-size: 13pt; font-weight: 800; letter-spacing: -0.015em; color: #0f284e; margin: 0 0 4px 0; line-height: 1.12;">
                Why Was the “Cold War” Never Truly Cold?
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.6pt; line-height: 1.42; color: #1e293b; margin: 0 0 5px 0;">
                ${esc(unitData.synopsis)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.6pt; line-height: 1.42; color: #1e293b; margin: 0;">
                Weigh superpower brinkmanship in Berlin and Cuba against civilian suffering in Korea and Vietnam across seven enquiries and our Sheet 9 centrefold (pp. 18–19).
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.5px solid #b91c1c; background: #f8fafc; padding: 4px 7px; font-size: 7.9pt; line-height: 1.24; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Big Question:</strong> <em>${esc(unitData.enquiry)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.5pt; color: #ffffff; padding: 2px 8px; background: #0f284e;">
          <span><strong>Cover Art:</strong> Checkpoint Charlie Tanks (1961, US Army PD) &bull; Korean War Civilian Refugees (1951, US Army PD)</span>
          <span style="font-family: 'JetBrains Mono', monospace; font-weight: 700; color: #bfdbfe;">CLEARED ARCHIVES</span>
        </div>
      </div>

      <div data-cover-checklist-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; border-bottom: 1.2px solid #0f284e;">
              <th style="padding: 3px 7px; text-align: left; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                7 Enquiry Cycles (Cornell + Thinking Lab) &bull; 1945–1991
              </th>
              <th style="padding: 3px 6px; width: 66px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Spread</th>
              <th style="padding: 3px 4px; width: 44px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3px 4px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>${coverDirRows}</tbody>
        </table>
      </div>

      <div style="background: #f8fafc; border: 1.2px solid #0f284e; border-radius: 3px; padding: 2.5px 8px; font-size: 7.5pt; font-weight: 700; color: #0f284e; text-align: center; flex-shrink: 0;">
        <strong>Centrefold Artworks &amp; Audio Guides (pp. 18–19):</strong> Stalin Poster 1946 vs Berryman Cartoon 1947 &bull;
        <strong>Mind-Map Spine:</strong> pp. 32–33 &bull;
        <strong>Synthesis Notes:</strong> pp. 34–35
      </div>

      ${renderFooterStrip(1, 'The History Revision Hub • Independent Educational Publication (1945–1991)')}
    </div>
  </div>`;

  // ==========================================================================
  // ENQUIRIES 1–4 (PAGES 2–17)
  // ==========================================================================
  for (let i = 0; i < 4; i++) {
    html += renderEnquiryCornellSpread(configs[i]);
    html += renderThinkingLabVersoPage(configs[i]);
    html += renderExtendedWritingRectoPage(configs[i]);
  }

  // ==========================================================================
  // PAGES 18–19: SHEET 9 PHYSICAL CENTREFOLD (CONTRASTING ARTWORKS + QR AUDIO)
  // ==========================================================================
  html += renderCentrefoldArtworksSpread();

  // ==========================================================================
  // ENQUIRIES 5–7 (PAGES 20–31)
  // ==========================================================================
  for (let i = 4; i < 7; i++) {
    html += renderEnquiryCornellSpread(configs[i]);
    html += renderThinkingLabVersoPage(configs[i]);
    html += renderExtendedWritingRectoPage(configs[i]);
  }

  // ==========================================================================
  // PAGES 32–33: END-OF-UNIT MIND-MAP SYNTHESIS SPINE (#000000 SAFE)
  // ==========================================================================
  html += renderKs3CentrefoldSpine({
    unitId: UNIT_ID,
    leftPageNum: 32,
    rightPageNum: 33,
    totalPages: TOTAL_PAGES,
    part1KickerRight: 'YEAR 9 &bull; CURRICULUM ANCHORS (1945–1962)',
    part1Heading: 'Ideology, Yalta–Potsdam, Iron Curtain, Berlin Airlift &amp; Cuban Brinkmanship',
    part1CueHint: 'Triggers &amp; Strategy to the left &bull; Rival Escalations to the right',
    part1ContinueLabel: 'Curriculum Spine Continues to Korea, Vietnam, Wall Fall &amp; 1991 Collapse (Page 33)',
    part1FooterQuip: 'The Cold War (1945–1991) • End-of-Unit Synthesis Spine (Part 1).',
    part2KickerRight: 'YEAR 9 &bull; CURRICULUM ANCHORS (1950–1991)',
    part2Heading: 'Asian Proxy Wars, Gorbachev Reforms, 1989 Wall &amp; USSR Dissolution',
    part2CueHint: 'Conflict &amp; Pressure to the left &bull; Outcomes &amp; Legacy to the right',
    part2CompleteLabel: 'Cold War Synthesis Spine Complete (1945–1991)',
    part2FooterQuip: 'Twenty million proxy deaths tested whether the Cold War was ever truly “cold”.',
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
    pagePadding: '7mm 7mm',
    spineLeft: [
      { date: '1917–45', title: 'Ideology &amp; Nuclear Monopoly', enq: 'Enq 1', leftCue: '&#9666; Capitalism vs Command Socialism', rightCue: 'Alamogordo &amp; Power Vacuum &#9656;' },
      { date: 'Feb–Aug 45', title: 'Yalta to Potsdam Breakdown', enq: 'Enq 2', leftCue: '&#9666; Big Three, Poland &amp; Lublin', rightCue: 'Truman, Trinity &amp; Zones Split &#9656;' },
      { date: '1946–47', title: 'Iron Curtain &amp; Containment', enq: 'Enq 3', leftCue: '&#9666; Fulton Speech &amp; Truman Doctrine', rightCue: '$13bn Marshall Aid &amp; Cominform &#9656;' },
      { date: '1948–55', title: 'Berlin Airlift &amp; Twin Blocs', enq: 'Enq 3', leftCue: '&#9666; Deutsche Mark &amp; 324-Day Airlift', rightCue: 'FRG/GDR, NATO &amp; Warsaw Pact &#9656;' },
      { date: 'Oct 1962', title: 'Thirteen Days over Cuba', enq: 'Enq 4', leftCue: '&#9666; U-2 Discovery &amp; Quarantine', rightCue: 'Sub B-59, Turkey Deal &amp; Hotline &#9656;' },
    ],
    spineRight: [
      { date: '1950–53', title: 'Korean War &amp; 38th Parallel', enq: 'Enq 5', leftCue: '&#9666; Domino Theory, Inchon &amp; China', rightCue: '3 Million Dead &amp; DMZ Stalemate &#9656;' },
      { date: '1954–75', title: 'Vietnam, Cu Chi &amp; Tet 1968', enq: 'Enq 5', leftCue: '&#9666; Dien Bien Phu &amp; Tonkin 1964', rightCue: 'Asymmetric War Ends US Stay &#9656;' },
      { date: '1961–85', title: 'Berlin Wall &amp; Soviet Strain', enq: 'Enq 6', leftCue: '&#9666; Checkpoint Charlie &amp; Stagnation', rightCue: 'Afghanistan War &amp; SDI Cost &#9656;' },
      { date: '1985–89', title: 'Gorbachev, Solidarity &amp; Wall', enq: 'Enq 6', leftCue: '&#9666; Glasnost, Perestroika &amp; Sinatra', rightCue: 'Leipzig &amp; 9 Nov Border Open &#9656;' },
      { date: '1991', title: 'Soviet Dissolution &amp; Legacy', enq: 'Enq 6–7', leftCue: '&#9666; August Coup &amp; 25 Dec Resignation', rightCue: 'Gaddis “Peace” vs Westad Costs &#9656;' },
    ],
  });

  // ==========================================================================
  // PAGES 34–35: BRITISH EXERCISE-BOOK SYNTHESIS & REVISION NOTES
  // ==========================================================================
  html += renderExerciseBookSpread();

  // ==========================================================================
  // PAGE 36: V3 EDITORIAL OUTSIDE BACK COVER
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

async function compileColdWarWorkbook() {
  const { html, configs } = compileWorkbookHtml();

  const outPublic = path.join(ROOT_DIR, 'public', 'units', 'cold_war', 'pupil_workbook.html');
  const outUnits = path.join(ROOT_DIR, 'units', 'cold_war', 'pupil_workbook.html');
  fs.mkdirSync(path.dirname(outPublic), { recursive: true });
  fs.mkdirSync(path.dirname(outUnits), { recursive: true });
  fs.writeFileSync(outPublic, html, 'utf8');
  fs.writeFileSync(outUnits, html, 'utf8');
  console.log(`[OK] Wrote ${TOTAL_PAGES}-page HTML Workbook to ${outPublic} & ${outUnits}`);

  const pdfUnit = path.join(ROOT_DIR, 'public', 'units', 'cold_war', 'pupil_workbook.pdf');
  const pdfRoot = path.join(ROOT_DIR, 'public', 'pdfs', 'cold_war_pupil_workbook.pdf');
  const pdfSub = path.join(ROOT_DIR, 'public', 'pdfs', 'cold_war', 'cold_war_pupil_workbook.pdf');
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

  await assertPdfPageCount(pdfRoot, TOTAL_PAGES);
  fs.copyFileSync(pdfRoot, pdfUnit);
  fs.copyFileSync(pdfRoot, pdfSub);
  console.log(`\n[SUCCESS] Verified ${TOTAL_PAGES}-page Skia PDF compiled cleanly to: ${pdfRoot} (+ unit/sub mirrors)`);

  const sliceLessons = configs.map((c) => ({
    lessonId: c.id,
    lessonNum: c.lessonNum,
    startPage: c.basePage,
    endPage: c.basePage + 3,
    title: c.fullTitle,
  }));
  await sliceWorkbookLessons({
    masterPdfPath: pdfRoot,
    unitId: UNIT_ID,
    titlePrefix: 'The Cold War & Global Flashpoints (1945–1991)',
    lessons: sliceLessons,
  });
}

if (require.main === module) {
  compileColdWarWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileColdWarWorkbook,
  compileWorkbookHtml,
};
