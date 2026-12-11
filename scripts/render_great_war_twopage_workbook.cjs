/**
 * scripts/render_great_war_twopage_workbook.cjs
 *
 * GOLD-STANDARD 28-PAGE (7 A3 SHEETS) KS3 PUPIL WORKBOOK COMPILER
 * Unit: Year 9 — Causes of the Great War (1871–1914)
 *
 * 28-Page Saddle-Stitch Architecture (Zero Blank Pages):
 *  - Page 1 (Front Cover): Full-colour Dual-Perspective Archival Diptych pairing
 *    The Nine Sovereigns at Windsor (May 1910, PD) with First General Mobilisation Trains
 *    Departing Paris (Aug 1914, PD) + 5-Enquiry Directory + Auto-Fit Cover Typography.
 *  - Pages 2–13 (Enquiries 1–3 × 4 Pages each):
 *      * Verso (P) + Recto (P+1): Shared All-5-at-Top Open Cornell Spread
 *        (`render_ks3_cornell_spread.cjs` — pure #000000 monochrome, 35mm Cue | Borderless 8.5mm Lines;
 *        Stage 1 Worked Shorthand on Enquiry 1 Page 2 Lines 1–3 ONLY) + Tier-3 Vocab Tick Strip.
 *      * Verso (P+2): Lean Year 9 Deep Thinking Lab from data/great_war.json (1 visual + 1 short defence).
 *      * Recto (P+3): Extended Writing Scaffold (.recto-task-stem + 6-term grounded word_bank
 *        + Content-Neutral Connectives + 8.5mm borderless PEEL lines).
 *  - Pages 14–15 (SHEET 7 PHYSICAL STAPLED CENTREFOLD):
 *      * Contrasting Paintings & Guided Audio-Guide Gallery (1871 Triumph vs 1887 Revanche):
 *        Anton von Werner (Proclamation at Versailles, 1871) vs Albert Bettannier (La Tache Noire, 1887)
 *        with Circle-3-Clues callouts, Audio Tour QR deep-links (?tour=...), and Look -> Listen -> Compare.
 *  - Pages 16–23 (Enquiries 4–5 × 4 Pages each): Same 4p Open Cornell + Lab + Extended Writing rhythm.
 *  - Pages 24–25: Pure #000000 Photocopier-Safe End-of-Unit Mind-Map Synthesis Spine.
 *  - Pages 26–27: British Exercise-Book Notes & Enquiry 6 Summative Assessment Masterclass Canvas.
 *  - Page 28: Shared v3 KS3 Editorial Outside Back Cover (`render_ks3_editorial_back_cover.cjs` —
 *    Home Read-Aloud Story Passport QRs + Vertically Aligned Target->Working Band Plumb Line +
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
    'The consequence that deserves the largest slice is... because... • This interacted with... meaning that... • Overall, the deepest source of instability was...',
  living_graph:
    'Diplomatic tension escalated most sharply at Stage... because... • Earlier warnings failed to deter Berlin because... • Crucially, the Point of No Return arrived when...',
  historiography_spectrum:
    'While Kennedy emphasises that..., Clark contends that... • Evidence from my Cornell notes proves... • Overall, my judgement [X] sits at ... / 10 because...',
  map_and_source:
    'In the 1879 treaty clause, the wording “...” locks powers together because... • Across the Balkans, tension exploded because... • Consequently, mutual alliances made wider war likely because...',
  weighing_pyramid:
    'At the peak of my pyramid sits... because... • This depended closely on... • Taken together, these long-term pressures and July 1914 choices caused world war because...',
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
    path.join(ROOT_DIR, 'public', 'images', 'great_war', path.basename(clean)),
    path.join(ROOT_DIR, 'public', 'units', 'great_war', 'assets', path.basename(clean)),
    path.join(ROOT_DIR, 'units', 'great_war', 'assets', path.basename(clean)),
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
// BUILD CANONICAL ENQUIRY CONFIGS (FROM data/great_war.json)
// ============================================================================
function buildLessonConfigs() {
  const rawLessons = loadCanonicalUnitLessons('great_war').slice(0, 5);
  const startPages = [2, 6, 10, 16, 20];

  const baseConfigs = rawLessons.map((lesson, idx) => {
    const num = idx + 1;
    const basePage = startPages[idx];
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
        tariff: task0.tariff || task0.title || 'Enquiry Writing • KS3 PEEL',
        question: task0.question || lesson.enquiry || '',
        stimulus: Array.isArray(task0.stimulus) ? task0.stimulus : [],
        structureStrip: task0.scaffolding?.structure_strip || [],
        wordBank: task0.scaffolding?.word_bank || [],
      },
    };
  });

  applyCanonicalStageOverrides('great_war', baseConfigs);
  return baseConfigs;
}

// ============================================================================
// OPEN CORNELL NOTES SPREAD (SHARED COMPONENT — ALL 5 STAGES AT TOP)
// Stage 1 Worked Cornell Shorthand ONLY on Enquiry 1 Page 2 Lines 1–3
// ============================================================================
const ENQUIRY1_WORKED_STAGE1_MODEL = [
  {
    cue: '[1.1] Pre-1871',
    note: '[MODELLED STAGE 1 EXAMPLE] 39 German states; 1834 Zollverein customs union linked trade',
  },
  {
    cue: '1862 Bismarck',
    note: '“Iron & blood” speech → bypassed parliament; fast railways + Krupp steel guns',
  },
  {
    cue: 'Why dominant?',
    note: 'Defeated Denmark (1864) & Austria (1866) → Prussia dominant; France blocked unity next',
  },
];

function renderEnquiryCornellSpread(cfg) {
  return renderKs3CornellSpread({
    unitId: 'great_war',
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
    unitLabel: 'YEAR 9 HISTORY &bull; CAUSES OF THE GREAT WAR (1871–1914)',
    nextSpreadLabel: 'Thinking Lab &amp; Extended Writing',
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
  });
}

// ============================================================================
// LEAN THINKING LAB PAGES (P+2 VERSO: pp. 4, 8, 12, 18, 22)
// 1 Clear Visual Graphic + 1 Short Written Defence (zero overload, zero .recto-task-stem)
// ============================================================================
function renderThinkingLabGraphicHtml(cfg) {
  const r = cfg.recto || {};
  const arch = r.archetype;

  if (arch === 'causal_pie') {
    const factors = r.factors || [];
    return `
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 6px 10px; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 4px; margin-bottom: 6px;">
          <span style="font-size: 8.4pt; font-weight: 900; text-transform: uppercase;">Task 1A &bull; Divide 100% Across Post-1871 Drivers [A]–[D]</span>
          <span style="font-size: 7.4pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB: 1871</span>
        </div>
        <div style="display: grid; grid-template-columns: 64mm 1fr; gap: 10px; align-items: center;">
          <div style="text-align: center;">
            <svg viewBox="0 0 220 205" style="width: 58mm; height: auto; display: block; margin: 0 auto;">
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
            <div style="font-size: 7.2pt; font-weight: 700; margin-top: 3px;">Draw four labelled slices from the centre dot (total = 100%).</div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 7px;">
            ${factors
              .map(
                (f) => `
              <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 6px 8px;">
                <div style="display: flex; justify-content: space-between; align-items: baseline; font-size: 8.1pt; font-weight: 900; margin-bottom: 3px;">
                  <span>[${esc(f.code)}] ${esc(f.label)}</span>
                  <span style="border: 1px solid #000000; padding: 0 4px; font-size: 7.4pt; min-width: 11mm; text-align: right;">____%</span>
                </div>
                <div style="font-size: 7.2pt; line-height: 1.3;">${esc(f.hint)}</div>
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
      <div>
        <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Task 1B &bull; Defend Your Largest Slice: Which Consequence of 1871 Unsettled Europe Most?</div>
        <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 3px;">${esc(r.stems || '')}</div>
        ${renderRuledLines(21, false)}
      </div>`;
  }

  if (arch === 'living_graph') {
    const events = r.events || [];
    const yLabels = r.yAxisLabels || {};
    const stageShortLines = [
      'Berlin Conference|& Scramble for Africa',
      'Bismarck Sacked|& Weltpolitik Launch',
      'Tangier Landing|on White Horse',
      'Algeciras Vote &|Secret Staff Talks',
      'SMS Panther Gunboat|& Mansion House',
    ];
    return `
      <div style="border: 1.4px solid #000000; padding: 8px 10px; margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
          <span style="font-size: 8pt; font-weight: 900; text-transform: uppercase;">Task 2A &bull; Plot Tension (0–10), Join With a Ruler &amp; Circle Your Point of No Return</span>
          <span style="font-size: 7.3pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB: MOROCCO</span>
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
          <text x="14" y="170" font-family="Inter, sans-serif" font-size="10.2" font-weight="900" text-anchor="middle" transform="rotate(-90 14,170)" fill="#000000">${esc(r.yAxisTitle || 'EUROPEAN DIPLOMATIC TENSION (0–10)')}</text>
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
        <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Task 2B &bull; Defend Your Peak Spike: How Did Wilhelm II’s Moroccan Gambles Backfire?</div>
        <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 5px;">Include exact dates (1905, 1906, 1911) and explain how German pressure pushed Britain and France into military staff talks.</div>
        ${renderRuledLines(18, false)}
      </div>`;
  }

  if (arch === 'historiography_spectrum') {
    const ip1 = r.interp1 || {};
    const ip2 = r.interp2 || {};
    const clues = r.evidenceSort || [];
    return `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px;">
        <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 8px 10px;">
          <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip1.label || 'German Provocation View [T]')}</div>
          <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 4px;">${esc(ip1.author || '')}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; line-height: 1.38;">${esc(ip1.extract || '')}</div>
        </div>
        <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 8px 10px;">
          <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip2.label || 'Shared Security-Dilemma View [M]')}</div>
          <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 4px;">${esc(ip2.author || '')}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; line-height: 1.38;">${esc(ip2.extract || '')}</div>
        </div>
      </div>

      <div style="border: 1.3px solid #000000; padding: 10px 10px; margin-bottom: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
          <span style="font-size: 7.9pt; font-weight: 900;">Task 3A &bull; Score Each Clue Toward [T] (0) or [M] (10), Then Plot [T], [M] &amp; Your [X]:</span>
          <span style="font-size: 7.1pt; font-weight: 800; border: 1px solid #000000; padding: 1px 5px;">LIVE CLASS LAB: DREADNOUGHT</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px 10px; margin-bottom: 7px;">
          ${clues
            .map(
              (c, i) => `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 0.9px solid #cbd5e1; padding: 3px 0; font-size: 7.5pt; font-weight: 700;">
              <span>[${i + 1}] ${esc(c)}</span>
              <span style="border: 1px solid #000000; padding: 0 5px; font-size: 7pt; white-space: nowrap;">Score: ___ /10</span>
            </div>`,
            )
            .join('')}
        </div>
        <svg viewBox="0 0 560 52" style="width: 100%; height: auto; display: block;">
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
        <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Task 3B &bull; Prove Your [X] Score: Which Historian Explains the Naval Arms Race Better?</div>
        <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 3px;">Cite 2 numbered clues above to justify your [X] score between Tirpitz’s Naval Laws and British escalation.</div>
        ${renderRuledLines(19, false)}
      </div>`;
  }

  if (arch === 'map_and_source') {
    const m = r.mapTask || {};
    const boxes = m.boxes || [];
    const s = r.sourceTask || {};
    const mapB64 = getBase64Image(m.map_svg_url || '/images/great_war/maps/gw1_map_l4_alliances_balkan_powder_keg_1914.svg');
    return `
      <div style="display: grid; grid-template-columns: 92mm 1fr; gap: 9px; align-items: stretch; margin-bottom: 14px;">
        <div style="border: 1.4px solid #000000; padding: 4px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
          <img src="${mapB64}" alt="${esc(m.map_alt || '')}" style="width: 100%; height: 64mm; object-fit: contain; display: block;">
          <div style="font-size: 6.9pt; font-weight: 700; text-align: center; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
            GIS European Alliance Blocs &amp; Balkan Flashpoints (1879–1913)
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
          <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase;">Task 4A &bull; Map Cross-Check: Record 1 Proof Detail Per Bloc</div>
          ${boxes
            .map(
              (bx) => `
            <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 5px 8px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
              <div style="font-size: 8pt; font-weight: 900;">${esc(bx.leg)}</div>
              <div style="font-size: 7.1pt;">${esc(bx.placeholder)}</div>
              <div style="border-bottom: 0.85px solid #000000; height: 5mm;"></div>
            </div>`,
            )
            .join('')}
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-left: 4px solid #000000; padding: 7px 10px; margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 0.9px solid #000000; padding-bottom: 3px; margin-bottom: 4px;">
          <span style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">${esc(s.badge || 'Primary Treaty Record')}</span>
          <span style="font-size: 7.3pt; font-weight: 800;">Task 4B &bull; ${esc(s.highlightPrompt || 'Underline Two Phrases')}</span>
        </div>
        <div style="font-size: 7.3pt; font-weight: 700; margin-bottom: 3px;">${esc(s.attribution || '')}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 9.2pt; line-height: 1.42;">${esc(s.extract || '')}</div>
      </div>

      <div>
        <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Task 4C &bull; How Did Binding Treaty Clauses &amp; Balkan Crises (1908–13) Create a Tripwire?</div>
        <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 3px;">Quote one underlined phrase from Article I and connect it to Bosnia (1908) or the Balkan Wars (1912–13).</div>
        ${renderRuledLines(17, false)}
      </div>`;
  }

  // weighing_pyramid (Enquiry 5)
  const cards = r.cards || [];
  return `
    <div style="margin-bottom: 7px;">
      <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; margin-bottom: 4px;">
        Task 5A &bull; Six Drivers of August 1914 (Rank Numbers [1]–[6] Into Your Pyramid Below)
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px 8px;">
        ${cards
          .map(
            (c) => `
          <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4.5px 8px; font-size: 7.9pt; font-weight: 800;">
            ${esc(c)}
          </div>`,
          )
          .join('')}
      </div>
    </div>

    <div style="border: 1.3px solid #000000; padding: 8px 10px; margin-bottom: 8px; display: flex; flex-direction: column; align-items: center; gap: 7px;">
      <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">3-Tier Outbreak Priority Pyramid</div>
      <div style="width: 82mm; border: 1.6px solid #000000; padding: 6px 8px; text-align: center;">
        <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Tier 1 &bull; #1 Peak Driver</div>
        <div style="height: 9mm; border-bottom: 0.9px solid #000000;"></div>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 136mm;">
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
      <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Task 5B &bull; Defend Your #1 Peak Cause Before Writing Your Essay Across the Gutter</div>
      <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 3px;">Justify your #1 Peak Driver and trace how it linked Sarajevo to general European war within five weeks.</div>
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

  const lineCount = rp.structureStrip.length >= 3 ? 25 : 26;

  return `
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Enquiry ${cfg.lessonNum} &bull; ${esc(rp.tariff)}</div>
            <div class="recto-task-stem" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.2pt; font-weight: 900; line-height: 1.22; margin-top: 2px;">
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
          <span>&#9744; Specific Dates &amp; Word-Bank Evidence</span>
          <span>&#9744; Causal Link &ldquo;Because / This Meant That&rdquo;</span>
        </div>
        ${renderFooterStrip(pageNum, `Enquiry ${cfg.lessonNum} Extended Writing • Log your key takeaway on the Mind-Map Spine (pp. 24–25).`)}
      </div>
    </div>
  </div>`;
}

// ============================================================================
// SHEET 7 PHYSICAL STAPLED CENTREFOLD: CONTRASTING PAINTINGS (pp. 14–15)
// 1871 German Triumph (Versailles) vs 1887 French Revanche (La Tache Noire)
// Landscape (~3:2) museum plate framing
// ============================================================================
function renderCentrefoldPaintingsSpread() {
  const leftImg = getBase64Image('/units/great_war/assets/werner_versailles_1871_highres.jpg');
  const rightImg = getBase64Image('/units/great_war/assets/la_tache_noire_1887.jpg');

  const qrLeft = generateQrSvg(`${HUB_BASE}/?unit=great_war&lesson=1&tour=gw1_cf_versailles_1871`, 64);
  const qrRight = generateQrSvg(`${HUB_BASE}/?unit=great_war&lesson=1&tour=gw1_cf_tache_noire_1887`, 64);

  const page14 = `
  <div class="page page-container verso-page" id="page-14">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Left) &bull; Painting A: 1871 &bull; Triumph &amp; Humiliation</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Annotate: Inside France’s Hall of Mirrors (1871)</h2>
          </div>
          <div class="wb-pill-box">Centrefold Step 1 of 3</div>
        </div>

        <div style="border: 1.6px solid #000000; padding: 4px; margin-bottom: 6px; display: flex; flex-direction: column; align-items: center;">
          <img src="${leftImg}" alt="Anton von Werner, Proclamation of the German Empire at Versailles (1871)" style="width: 100%; height: 88mm; object-fit: contain; display: block;">
          <div style="font-size: 7pt; font-weight: 700; line-height: 1.25; border-top: 0.9px solid #000000; padding-top: 3px; width: 100%; text-align: center;">
            <strong>Anton von Werner</strong>, <em>The Proclamation of the German Empire at Versailles, 18 January 1871</em> (1885 version) &bull; Bismarck Museum (Public Domain)
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 78mm; gap: 8px; margin-bottom: 6px; align-items: stretch;">
          <div style="border: 1.3px solid #000000; padding: 7px 9px;">
            <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
              1. LOOK &bull; Circle &amp; Label 3 Clues On This Painting
            </div>
            <div style="font-size: 7.6pt; line-height: 1.44;">
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 1 (Centre White Coat):</strong> Bismarck holding the imperial proclamation at centre stage.</div>
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 2 (Left Dais &amp; Windows):</strong> King Wilhelm I crowned inside Louis XIV’s French royal palace.</div>
              <div><strong>&#9711; Clue 3 (Right Officers):</strong> Drawn swords &amp; helmets hailing Prussia’s “blood and iron” victory.</div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrLeft}</div>
              <div style="font-size: 7.3pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.6pt;">2. LISTEN &bull; Tour A</div>
                <div style="font-weight: 700;">Male Historian (~33s)</div>
                <div style="font-size: 6.9pt;">Opens <em>Versailles 1871</em> straight onto your phone.</div>
              </div>
            </div>
            <div style="border: 1.1px solid #000000; padding: 6px 8px; font-size: 7.2pt; line-height: 1.34; flex: 1; display: flex; align-items: center;">
              <div><strong>Context:</strong> Werner painted himself among cheering officers—framing 1871 as glorious unity for Germany, while leaving bitter humiliation for France.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Step 2 Notes (Painting A &bull; 1871): How did staging Germany’s birth inside Versailles make lasting peace harder?</div>
          ${renderRuledLines(15, false)}
        </div>
      </div>
      ${renderFooterStrip(14, 'Sheet 7 Physical Centrefold (Left) • Look across the staple to Albert Bettannier’s La Tache Noire (1887) on Page 15.')}
    </div>
  </div>`;

  const page15 = `
  <div class="page page-container recto-page" id="page-15">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Right) &bull; Painting B: 1887 &bull; Memory &amp; Revanche</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Compare: Teaching “The Black Spot” (1887)</h2>
          </div>
          <div class="wb-pill-box">Centrefold Steps 2 &amp; 3</div>
        </div>

        <div style="border: 1.6px solid #000000; padding: 4px; margin-bottom: 8px; display: flex; flex-direction: column; align-items: center;">
          <img src="${rightImg}" alt="Albert Bettannier, La Tache Noire (1887)" style="width: 100%; height: 88mm; object-fit: contain; display: block;">
          <div style="font-size: 7pt; font-weight: 700; line-height: 1.25; border-top: 0.9px solid #000000; padding-top: 3px; width: 100%; text-align: center;">
            <strong>Albert Bettannier</strong>, <em>La Tache Noire (The Black Spot)</em> (1887) &bull; Musée de la Cour d’Or, Metz (Public Domain)
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 78mm; gap: 8px; margin-bottom: 8px; align-items: stretch;">
          <div style="border: 1.3px solid #000000; padding: 7px 9px;">
            <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
              1. LOOK &bull; Circle &amp; Label 3 Clues On This Painting
            </div>
            <div style="font-size: 7.6pt; line-height: 1.44;">
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 1 (Left Map):</strong> Teacher’s wooden pointer hitting black-shaded Alsace-Lorraine.</div>
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 2 (Centre Boy):</strong> Schoolboy standing stiffly in a dark-blue military cadet uniform.</div>
              <div><strong>&#9711; Clue 3 (Back Wall):</strong> Rack of wooden training rifles &amp; drum behind primary desks.</div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrRight}</div>
              <div style="font-size: 7.3pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.6pt;">2. LISTEN &bull; Tour B</div>
                <div style="font-weight: 700;">Female Historian (~33s)</div>
                <div style="font-size: 6.9pt;">Opens <em>La Tache Noire 1887</em> straight onto your phone.</div>
              </div>
            </div>
            <div style="border: 1.1px solid #000000; padding: 6px 8px; font-size: 7.2pt; line-height: 1.34; flex: 1; display: flex; align-items: center;">
              <div><strong>Context:</strong> Bettannier was born in lost Metz. Sixteen years after 1871, French classrooms kept grief for Alsace-Lorraine alive.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 1px;">Step 3 &bull; ACROSS-THE-GUTTER COMPARE (1871 vs 1887): Why Did Two Paintings Keep War Fever Alive?</div>
          <div style="font-size: 7.1pt; font-style: italic; margin-bottom: 3px;">Stems: &ldquo;In 1871, Werner celebrates... Sixteen years later, Bettannier shows... Together, both prove why 1871 poisoned relations until 1914 because...&rdquo;</div>
          ${renderRuledLines(14, false)}
        </div>
      </div>
      ${renderFooterStrip(15, 'Sheet 7 Physical Centrefold (Right) • Carry this 1871–1887 memory forward to the Alliance Systems on Page 16.')}
    </div>
  </div>`;

  return page14 + page15;
}

// ============================================================================
// PAGES 26–27: BRITISH EXERCISE-BOOK NOTES & LESSON 6 SUMMATIVE MASTERCLASS CANVAS
// ============================================================================
function renderExerciseBookSpread() {
  const p26 = `
  <div class="page page-container verso-page" id="page-26">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Summative Synthesis Spread (Part 1) &bull; Enquiry 6 Assessment Prep</div>
            <h2 class="wb-h1" style="font-size: 13pt;">Why Did War Break Out in 1914? &mdash; Three PEEL Essay Plan</h2>
          </div>
          <div class="wb-pill-box">26mm British Margin Canvas</div>
        </div>

        <div style="border: 1.2px solid #000000; padding: 5px 8px; margin-bottom: 6px; font-size: 7.4pt; line-height: 1.34;">
          <strong>Enquiry 6 Masterclass Brief:</strong> Plan and draft your summative explanation of why war broke out in August 1914.
          Weigh <strong>1871 Alsace-Lorraine &amp; Revanche</strong>, <strong>Weltpolitik &amp; Morocco</strong>, the <strong>HMS Dreadnought race</strong>, and <strong>Alliances + July 1914</strong>.
        </div>

        ${renderRuledLines(30, true)}
      </div>
      ${renderFooterStrip(26, 'Summative Assessment Masterclass (Left) • Continue your essay draft onto Page 27 or review pp. 24–25.')}
    </div>
  </div>`;

  const p27 = `
  <div class="page page-container recto-page" id="page-27">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Summative Synthesis Spread (Part 2) &bull; Extended Draft &amp; Revision Notes</div>
            <h2 class="wb-h1" style="font-size: 13pt;">Extended Draft, Synthesis Notes &amp; Teacher Marking Canvas</h2>
          </div>
          <div class="wb-pill-box">26mm Margin &bull; 8.5mm Lines</div>
        </div>

        ${renderRuledLines(31, true)}
      </div>
      ${renderFooterStrip(27, 'Summative Assessment Masterclass (Right) • Complete your Whole-Topic DIRT & Home Quiz Reflection on Page 28.')}
    </div>
  </div>`;

  return p26 + p27;
}

// ============================================================================
// PAGE 28: SHARED V3 KS3 EDITORIAL OUTSIDE BACK COVER
// ============================================================================
function renderEditorialDirtBackCover(configs) {
  return renderKs3EditorialBackCover({
    unitId: 'great_war',
    pageNum: 28,
    totalPages: TOTAL_PAGES,
    yearLabel: 'YEAR 9 DEPTH STUDY',
    unitTitle: 'Causes of the Great War (1871–1914)',
    enquiries: configs.map((cfg, idx) => ({
      lessonIndex: idx,
      lessonNum: cfg.lessonNum,
      spreadLabel: `pp. ${cfg.basePage}–${cfg.basePage + 3}`,
    })),
    anchorDates: [
      { date: '18 Jan 1871', event: 'German Empire proclaimed at Versailles; Alsace-Lorraine lost by France' },
      { date: 'Mar 1890', event: 'Kaiser Wilhelm II sacks Bismarck & launches Weltpolitik ("World Policy")' },
      { date: 'Feb 1906', event: 'HMS Dreadnought launches, resetting the Anglo-German battleship race' },
      { date: 'Oct 1908', event: 'Bosnian Crisis humiliates Russia & heats up the Balkan "Powder Keg"' },
      { date: '28 Jun 1914', event: 'Gavrilo Princip assassinates Archduke Franz Ferdinand in Sarajevo' },
      { date: '4 Aug 1914', event: 'Schlieffen Plan invades Belgium; Britain enters the First World War' },
    ],
  });
}

// ============================================================================
// MASTER COMPILER (28 PAGES = 7 FOLDED A3 SHEETS)
// ============================================================================
function compileWorkbookHtml() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'great_war.json'), 'utf8'));
  const configs = buildLessonConfigs();

  const coverImg1 = getBase64Image('/images/great_war/gw1_gr0_nine_sovereigns_windsor_1910.jpg');
  const coverImg2 = getBase64Image('/images/great_war/gw1_l5_b3_mobilisation_trains_august_1914.jpg');

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>Pupil Workbook: Causes of the Great War (1871–1914) | The History Revision Hub</title>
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
          <div style="font-size: 9pt; font-weight: 900; color: #0f284e; line-height: 1.16;">
            ${esc(cfg.fullTitle)}
          </div>
          <div style="font-size: 8.1pt; font-weight: 600; color: #334155; line-height: 1.18; margin-top: 1px;">
            ${esc(cfg.enquiry)}
          </div>
        </td>
        <td class="spec-chk-item" style="text-align: center; font-size: 8.5pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1; white-space: nowrap; padding: 3px 6px;">pp. ${cfg.basePage}–${endP}</td>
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
          KEY STAGE 3 HISTORICAL STUDIES &bull; YEAR 9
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
          28-Page Pupil Enquiry Workbook &bull; 1871–1914
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 21.5pt; line-height: 1.08; color: #0f284e; margin: 1px 0; font-weight: 900;">
          Causes of the Great War
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 9pt; font-style: italic; font-weight: 600; color: #334155;">
          German Unification, Imperial Rivalry, HMS Dreadnought, Rival Alliances &amp; The July Crisis
        </div>
      </div>

      <div style="border: 1.6px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 76mm 1fr; height: 112mm;">
          <div style="border-right: 1.5px solid #0f284e; padding: 5px; background: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; gap: 4px;">
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #0f284e; color: #ffffff; font-size: 7.6pt; font-weight: 800; padding: 1.5px 5px; text-align: center; text-transform: uppercase;">1. Royal Cousins at Windsor (1910)</div>
              <img src="${coverImg1}" alt="The Nine Sovereigns at Windsor Castle (1910)" style="width: 100%; height: 44mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #0f284e;">
            </div>
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #9a3412; color: #ffffff; font-size: 7.6pt; font-weight: 800; padding: 1.5px 5px; text-align: center; text-transform: uppercase;">2. Mobilisation Trains, Paris (1914)</div>
              <img src="${coverImg2}" alt="First General Mobilisation Trains Departing Paris (August 1914)" style="width: 100%; height: 44mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #9a3412;">
            </div>
          </div>

          <div data-cover-hero-right style="padding: 7px 11px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; min-height: 0; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
                <span style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">Depth Study Overview</span>
                <span style="font-size: 7.6pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px;">1871–1914</span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 12pt; font-weight: 900; color: #0f284e; margin: 0 0 4px 0; line-height: 1.12;">
                Why Did Europe Sleepwalk Into Total War?
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.8pt; line-height: 1.36; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(unitData.synopsis)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.8pt; line-height: 1.36; color: #1e293b; margin: 0;">
                Compare imperial pageantry from above with ordinary recruits boarding troop trains below across five enquiries and a centrefold painting study (1871 vs 1887).
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.5px solid #b91c1c; background: #f8fafc; padding: 4px 7px; font-size: 8pt; line-height: 1.25; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Big Question:</strong> <em>${esc(unitData.enquiry)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.5pt; color: #ffffff; padding: 2.5px 8px; background: #0f284e;">
          <span><strong>Cover Art:</strong> Nine Sovereigns at Windsor (1910, PD) &bull; Mobilisation Trains Departing Paris (Agence Rol, BnF Gallica, PD)</span>
          <span style="font-weight: 800; color: #bfdbfe;">CLEARED ARCHIVES</span>
        </div>
      </div>

      <div data-cover-checklist-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; border-bottom: 1.2px solid #0f284e;">
              <th style="padding: 4px 8px; text-align: left; font-size: 8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                5 Enquiry Cycles (Cornell + Thinking Lab) &bull; 1871–1914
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
        <strong>Centrefold Art Gallery &amp; Audio Guides (pp. 14–15):</strong> 1871 Versailles vs 1887 La Tache Noire &bull;
        <strong>Mind-Map Spine:</strong> pp. 24–25 &bull;
        <strong>Enquiry 6 Canvas:</strong> pp. 26–27
      </div>

      ${renderFooterStrip(1, 'The History Revision Hub • Independent Educational Publication (1871–1914)')}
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
    unitId: 'great_war',
    leftPageNum: 24,
    rightPageNum: 25,
    totalPages: TOTAL_PAGES,
    part1KickerRight: 'YEAR 9 &bull; CURRICULUM ANCHORS (1871–1907)',
    part1Heading: 'German Unification, Weltpolitik, Moroccan Crises &amp; HMS Dreadnought',
    part1CueHint: 'Causes &amp; Ambitions to the left &bull; Rival Reactions to the right',
    part1ContinueLabel: 'Curriculum Spine Continues to Rival Alliances, Balkans &amp; July 1914 (Page 25)',
    part1FooterQuip: 'Causes of the Great War (1871–1914) • End-of-Unit Synthesis Spine (Part 1).',
    part2KickerRight: 'YEAR 9 &bull; CURRICULUM ANCHORS (1908–1914)',
    part2Heading: 'Bosnia, Balkan Wars, Sarajevo, Blank Cheque &amp; The Schlieffen Plan',
    part2CueHint: 'Flashpoints &amp; Decisions to the left &bull; Domino Consequences to the right',
    part2CompleteLabel: 'Causes of the Great War Synthesis Spine Complete (1871–1914)',
    part2FooterQuip: 'Forty years of rivalry met five weeks of irreversible choices in July–August 1914.',
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
    pagePadding: '7mm 7mm',
    spineLeft: [
      { date: '1871', title: 'Versailles &amp; Frankfurt Treaty', enq: 'Enq 1', leftCue: '&#9666; Bismarck, Sedan &amp; 5bn francs', rightCue: 'Alsace-Lorraine &amp; Revanche &#9656;' },
      { date: '1879–1890', title: 'Bismarck’s Alliance Web', enq: 'Enq 1', leftCue: '&#9666; Dual Alliance &amp; 1887 Russia', rightCue: '1890 dismissal breaks trust &#9656;' },
      { date: '1890–1906', title: 'Weltpolitik &amp; First Morocco', enq: 'Enq 2', leftCue: '&#9666; Place in the sun &amp; Tangier', rightCue: 'Algeciras 12–2 vote backs France &#9656;' },
      { date: '1906–1909', title: 'HMS Dreadnought &amp; Panic', enq: 'Enq 3', leftCue: '&#9666; Fisher reset &amp; Tirpitz Risk', rightCue: '1909 “We want eight!” naval race &#9656;' },
      { date: '1911–1912', title: 'Agadir Panther &amp; Haldane', enq: 'Enq 2–3', leftCue: '&#9666; Mansion House &amp; Berlin talks', rightCue: 'Britain guards North Sea waters &#9656;' },
    ],
    spineRight: [
      { date: '1882–1907', title: 'Triple Alliance vs Entente', enq: 'Enq 4', leftCue: '&#9666; Germany, Austria &amp; Italy', rightCue: 'Britain, France &amp; Russia encircle &#9656;' },
      { date: '1908', title: 'Bosnian Annexation Crisis', enq: 'Enq 4', leftCue: '&#9666; Vienna takes Bosnia; Berlin backs', rightCue: 'Russia vows never to yield again &#9656;' },
      { date: '1912–1913', title: 'The Two Balkan Wars', enq: 'Enq 4', leftCue: '&#9666; Serbia doubles territory', rightCue: 'Austria seeks pre-emptive strike &#9656;' },
      { date: '28 Jun–5 Jul', title: 'Sarajevo &amp; Blank Cheque', enq: 'Enq 5', leftCue: '&#9666; Princip shoots Franz Ferdinand', rightCue: 'Kaiser gives unconditional support &#9656;' },
      { date: '23 Jul–4 Aug', title: 'Ultimatum, Trains &amp; Belgium', enq: 'Enq 5', leftCue: '&#9666; Russian mobilisation timetables', rightCue: 'Schlieffen Plan brings Britain in &#9656;' },
    ],
  });

  // ==========================================================================
  // PAGES 26–27: BRITISH EXERCISE-BOOK NOTES & LESSON 6 SUMMATIVE CANVAS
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

  const unitHtmlPath = path.join(ROOT_DIR, 'units', 'great_war', 'pupil_workbook.html');
  const publicHtmlPath = path.join(ROOT_DIR, 'public', 'units', 'great_war', 'pupil_workbook.html');
  fs.mkdirSync(path.dirname(unitHtmlPath), { recursive: true });
  fs.mkdirSync(path.dirname(publicHtmlPath), { recursive: true });
  fs.writeFileSync(unitHtmlPath, html, 'utf8');
  fs.writeFileSync(publicHtmlPath, html, 'utf8');
  console.log(`[OK] Wrote ${TOTAL_PAGES}-page HTML to ${unitHtmlPath} & ${publicHtmlPath}`);

  const outPdfPath = path.join(ROOT_DIR, 'public', 'pdfs', 'great_war_pupil_workbook.pdf');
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

  const sliceLessons = [
    ...configs.map((c) => ({
      lessonId: c.id,
      lessonNum: c.lessonNum,
      startPage: c.basePage,
      endPage: c.basePage + 3,
      title: c.fullTitle,
    })),
    {
      lessonId: 'lesson_6',
      lessonNum: 6,
      startPage: 26,
      endPage: 27,
      title: 'Summative Assessment Masterclass: Outbreak of War in 1914',
    },
  ];
  await sliceWorkbookLessons({
    masterPdfPath: outPdfPath,
    unitId: 'great_war',
    titlePrefix: 'Causes of the Great War (1871–1914)',
    lessons: sliceLessons,
  });
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
