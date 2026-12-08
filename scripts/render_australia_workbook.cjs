/**
 * scripts/render_australia_workbook.cjs
 *
 * GOLD-STANDARD 28-PAGE (7 A3 SHEETS) KS3 PUPIL WORKBOOK COMPILER
 * Unit: Year 8 — The History of Australia, 1770–1901
 *
 * 28-Page Saddle-Stitch Architecture (Zero Blank Pages):
 *  - Page 1 (Front Cover): Full-colour Dual-Perspective Anti-Triumphalist Diptych pairing
 *    Algernon Talmage RA's Colonial Sesquicentenary painting (1937, SLNSW ML 1222) with
 *    the Aborigines Progressive Association Day of Mourning Protest outside Australian Hall (26 Jan 1938)
 *    + 5-Enquiry Directory + ?school/?logo white-label hooks.
 *  - Pages 2–13 (Enquiries 1–3 × 4 Pages each):
 *      * Verso (P) + Recto (P+1): Shared All-5-at-Top Open Cornell Spread
 *        (`render_ks3_cornell_spread.cjs` — pure #000000 monochrome, 35mm Cue | Borderless 8.5mm Lines;
 *        Stage 1 Worked Shorthand on Enquiry 1 Page 2 Lines 1–3 ONLY) + Tier-3 Vocab Tick Strip.
 *      * Verso (P+2): Bespoke Topic-Led Deep Thinking Lab from data/australia.json.
 *      * Recto (P+3): Extended Writing Scaffold (.recto-task-stem + grounded word_bank
 *        + 3 short Content-Neutral Connectives + 26mm monochrome margin + 8.5mm borderless PEEL lines).
 *  - Pages 14–15 (SHEET 7 PHYSICAL STAPLED CENTREFOLD):
 *      * Contrasting Artworks & Guided Audio-Guide Gallery (c. 1824 vs 1840):
 *        Joseph Lycett's John Macarthur's Estate, Parramatta (c. 1824, NLA) vs
 *        Benjamin Duterrau's The Conciliation (1840, TMAG)
 *        with Circle-3-Clues callouts, Audio Tour QR deep-links (?tour=...), and Look → Listen → Prove → Compare.
 *  - Pages 16–23 (Enquiries 4–5 × 4 Pages each): Same 4p Open Cornell + Lab + Extended Writing rhythm.
 *  - Pages 24–25: Pure #000000 Photocopier-Safe End-of-Unit Mind-Map Synthesis Spine.
 *  - Pages 26–27: Pure #000000 British Exercise-Book Synthesis & Reflection Notes (26mm Margin).
 *  - Page 28: Shared v3 KS3 Editorial Outside Back Cover (`render_ks3_editorial_back_cover.cjs` —
 *    Home Read-Aloud Story Passport QRs + Vertically Aligned Target→Working Band Plumb Line +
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
const UNIT_ID = 'australia';
const TOTAL_PAGES = 28;
const HUB_BASE = 'https://historyrevisionhub.co.uk';

const CONNECTIVE_SETS = {
  causal: 'Consequently &bull; Furthermore &bull; Ultimately',
  narrative: 'Initially &bull; Consequently &bull; Ultimately',
  judgement: 'Consequently &bull; In contrast &bull; Ultimately',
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
    path.join(ROOT_DIR, 'public', 'units', UNIT_ID, 'assets', path.basename(clean)),
    path.join(ROOT_DIR, 'units', UNIT_ID, 'assets', path.basename(clean)),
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
// BUILD CANONICAL ENQUIRY CONFIGS (FROM data/australia.json)
// ============================================================================
function buildLessonConfigs() {
  const rawLessons = loadCanonicalUnitLessons(UNIT_ID).slice(0, 5);
  const startPages = [2, 6, 10, 16, 20];

  const baseConfigs = rawLessons.map((lesson, idx) => {
    const num = idx + 1;
    const basePage = startPages[idx];
    const stages = (lesson.workbook_stages || []).slice(0, 5).map((st, sIdx) => ({
      stage: st.stage || st.step || sIdx + 1,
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
      enquiry: lesson.enquiry || lesson.enquiry_question || lesson.enquiryQuestion || '',
      stages,
      vocab: (lesson.vocab || []).slice(0, 6),
      recto: lesson.workbook_recto || {},
      rightPage: {
        question: task0.question || lesson.enquiry || lesson.enquiry_question || '',
        type: task0.type || 'extended_writing',
        stimulus: Array.isArray(task0.stimulus) ? task0.stimulus : [],
        structureStrip: (task0.scaffolding && task0.scaffolding.structure_strip) || [],
        wordBank: (task0.scaffolding && task0.scaffolding.word_bank) || [],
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
const ENQUIRY1_WORKED_STAGE1_MODEL = [
  {
    cue: '1768 / Transit',
    note: 'HMS Endeavour sent to Tahiti to measure Transit of Venus [1.1]',
  },
  {
    cue: 'Secret Orders',
    note: 'Admiralty sealed orders: find Terra Australis ahead of France [1.1]',
  },
  {
    cue: 'Consent Rule',
    note: 'Instructed Cook to claim land ONLY with native consent [1.1]',
  },
];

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
    unitLabel: 'YEAR 8 • THE HISTORY OF AUSTRALIA (1770–1901)',
    nextSpreadLabel: `Next: Thinking Lab (p. ${cfg.basePage + 2}) → Extended Writing (p. ${cfg.basePage + 3})`,
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
  });
}

// ============================================================================
// TOPIC-LED THINKING LAB GRAPHICS (P+2 VERSO: pp. 4, 8, 12, 18, 22)
// ============================================================================
function renderThinkingLabGraphicHtml(cfg) {
  const r = cfg.recto || {};
  const arch = r.archetype;

  // ENQUIRY 1 (p. 4): CAUSAL PIE CHART + LIVE CLASS LAB
  if (arch === 'causal_pie') {
    const factors = r.factors || [];
    return `
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 8px 10px; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 4px; margin-bottom: 7px;">
          <span style="font-size: 8.4pt; font-weight: 900; text-transform: uppercase;">Task 1A &bull; Divide 100% Across Drivers [A]–[D]</span>
          <span style="font-size: 7.3pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB ENABLED</span>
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
                <div style="display: flex; justify-content: space-between; align-items: baseline; font-size: 7.9pt; font-weight: 900; margin-bottom: 2px; gap: 4px;">
                  <span>[${esc(f.code)}] ${esc(f.label)}</span>
                  <span style="border: 1px solid #000000; padding: 0 4px; font-size: 7.4pt; min-width: 11mm; text-align: right; flex-shrink: 0;">____%</span>
                </div>
                <div style="font-size: 7.1pt; line-height: 1.25;">${esc(f.hint)}</div>
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
      <div>
        <div style="font-size: 8.2pt; font-weight: 900; margin-bottom: 2px;">Task 1B &bull; Defend Your Largest Slice &mdash; French Rivalry, Secret Orders, Botany Bay, or Terra Nullius?</div>
        ${renderRuledLines(11, false)}
        <div style="font-size: 8.2pt; font-weight: 900; margin: 6px 0 2px 0;">Task 1C &bull; Contrast Orders vs Practice: Why Did Cook Break His 1768 Consent Instructions?</div>
        ${renderRuledLines(10, false)}
      </div>`;
  }

  // ENQUIRY 2 (p. 8): GIS FIRST FLEET MAP + FEMALE CONVICT LETTER
  if (arch === 'map_and_source') {
    const m = r.mapTask || {};
    const boxes = m.boxes || [];
    const s = r.sourceTask || {};
    const mapSvgB64 = getBase64Image(m.map_svg_url || '/images/australia/maps/aus_map_l2_cook_first_fleet_sydney_cove_1770_1792.svg');
    return `
      <div style="display: grid; grid-template-columns: 104mm 1fr; gap: 8px; align-items: stretch; margin-bottom: 7px;">
        <div style="border: 1.4px solid #000000; padding: 3px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
          <img src="${mapSvgB64}" alt="${esc(m.map_alt || '')}" style="width: 100%; height: 67mm; object-fit: contain; display: block;">
          <div style="font-size: 6.7pt; font-weight: 700; text-align: center; border-top: 0.9px solid #000000; padding-top: 2px; width: 100%;">
            Cook&rsquo;s 1770 Voyage, the First Fleet Route &amp; Sydney Cove, 1770–1792 (Hub GIS Atlas)
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
          <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">Task 2A &bull; Record Key Evidence From Map &amp; Notes</div>
          ${boxes
            .map(
              (bx) => `
            <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4.5px 7px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
              <div style="font-size: 7.9pt; font-weight: 900;">${esc(bx.leg)}</div>
              <div style="font-size: 6.9pt; font-style: italic; color: #334155;">${esc(bx.placeholder)}</div>
              <div style="border-bottom: 0.85px solid #000000; height: 5mm;"></div>
              <div style="border-bottom: 0.85px solid #000000; height: 5mm;"></div>
            </div>`,
            )
            .join('')}
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-left: 4px solid #000000; padding: 6px 9px; margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; border-bottom: 0.9px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px;">
          <span style="font-size: 7.3pt; font-weight: 900; text-transform: uppercase; white-space: nowrap;">${esc(s.badge || 'Primary Record')}</span>
          <span style="font-size: 7pt; font-weight: 800; text-align: right;">Task 2B &bull; Underline two phrases describing Sydney Cove</span>
        </div>
        <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 2.5px;">${esc(s.attribution || '')}</div>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.3pt; line-height: 1.38;">&ldquo;${esc(s.extract || '')}&rdquo;</div>
      </div>

      <div>
        <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Task 2B &bull; How Does This Female Convict&rsquo;s Account Challenge Official Plans for an Orderly Colony?</div>
        ${renderRuledLines(9, false)}
        <div style="font-size: 8pt; font-weight: 900; margin: 5px 0 2px 0;">Task 2C &bull; Survival Crisis (1788–91): Why Did Hunger Strike Until Norfolk Island &amp; James Ruse&rsquo;s Harvest?</div>
        ${renderRuledLines(9, false)}
      </div>`;
  }

  // ENQUIRY 3 (p. 12): LIVING CONFLICT GRAPH + LIVE CLASS LAB
  if (arch === 'living_graph') {
    const events = r.events || [];
    const yLabels = r.yAxisLabels || {};
    const labelLines = [
      'Eora Country &|early contact',
      'Gal-galla smallpox|epidemic (50–70%)',
      'Bennelong’s talks|& London visit',
      'Pemulwuy & Battle|of Parramatta',
      'Hawkesbury raids|& King outlaw order',
    ];
    return `
      <div style="border: 1.4px solid #000000; padding: 7px 10px; margin-bottom: 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
          <span style="font-size: 8pt; font-weight: 900; text-transform: uppercase;">Task 3A &bull; Plot Conflict &amp; Crisis (0–10), Connect With a Ruler &amp; Circle Turning Point</span>
          <span style="font-size: 7.2pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB ENABLED</span>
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
          <text x="14" y="170" font-family="Inter, sans-serif" font-size="10.2" font-weight="900" text-anchor="middle" transform="rotate(-90 14,170)" fill="#000000">${esc(r.yAxisTitle || 'FRONTIER CONFLICT & CRISIS (0–10)')}</text>
          ${events
            .slice(0, 5)
            .map((ev, i) => {
              const x = 258 + i * 148;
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
        <div style="font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">Task 3B &bull; ${esc(r.verdictPrompt || 'Which moment was the true Turning Point?')}</div>
        <div style="font-size: 7.3pt; font-style: italic; margin-bottom: 2px;">${Array.isArray(r.stems) ? esc(r.stems.join(' • ')) : esc(r.stems || '')}</div>
        ${renderRuledLines(10, false)}
        <div style="font-size: 8.1pt; font-weight: 900; margin: 6px 0 2px 0;">Task 3C &bull; Contrast Strategies: Compare Bennelong&rsquo;s Diplomacy With Pemulwuy&rsquo;s Twelve-Year Campaign</div>
        ${renderRuledLines(8, false)}
      </div>`;
  }

  // ENQUIRY 4 (p. 18): HISTORIOGRAPHY SPECTRUM (REYNOLDS VS WINDSCHUTTLE) + LIVE CLASS LAB
  if (arch === 'historiography_spectrum') {
    const ip1 = r.interp1 || {};
    const ip2 = r.interp2 || {};
    const clues = r.evidenceSort || [];
    return `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 6px;">
        <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 6.5px 9px;">
          <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip1.label || 'Frontier Warfare [R]')}</div>
          <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 2.5px;">${esc(ip1.author || '')}</div>
          <div style="font-family: 'Lora', Georgia, serif; font-size: 8.1pt; line-height: 1.32;">${esc(ip1.extract || '')}</div>
        </div>
        <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 6.5px 9px;">
          <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip2.label || 'Minor Skirmishes [W]')}</div>
          <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 2.5px;">${esc(ip2.author || '')}</div>
          <div style="font-family: 'Lora', Georgia, serif; font-size: 8.1pt; line-height: 1.32;">${esc(ip2.extract || '')}</div>
        </div>
      </div>

      <div style="border: 1.3px solid #000000; padding: 6.5px 9px; margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <span style="font-size: 7.8pt; font-weight: 900;">Task 4A &bull; Classify Evidence Clues [R] or [W], Then Mark X on the 0–10 Bar:</span>
          <span style="font-size: 7.1pt; font-weight: 800; border: 1px solid #000000; padding: 1px 5px;">LIVE CLASS LAB ENABLED</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3.5px 9px; margin-bottom: 5px;">
          ${clues
            .map(
              (c, i) => `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 5px; border-bottom: 0.9px solid #cbd5e1; padding: 2px 0; font-size: 7.1pt; font-weight: 700; line-height: 1.2;">
              <span>[${i + 1}] ${esc(c)}</span>
              <span style="border: 1px solid #000000; padding: 1px 4px; font-size: 6.8pt; font-weight: 900; white-space: nowrap;">&#9744; R &nbsp;&#9744; W</span>
            </div>`,
            )
            .join('')}
        </div>
        <svg viewBox="0 0 560 48" style="width: 100%; height: auto; display: block;">
          <line x1="25" y1="18" x2="535" y2="18" stroke="#000000" stroke-width="2.4"/>
          ${Array.from({ length: 11 })
            .map((_, i) => {
              const x = 25 + i * 51;
              const h = i % 5 === 0 ? 8.5 : 5.5;
              return `<line x1="${x}" y1="${18 - h}" x2="${x}" y2="${18 + h}" stroke="#000000" stroke-width="${i % 5 === 0 ? '2' : '1.2'}"/>
                <text x="${x}" y="39" font-family="Inter, sans-serif" font-size="10.2" font-weight="800" text-anchor="middle" fill="#000000">${i}</text>`;
            })
            .join('')}
        </svg>
        <div style="display: flex; justify-content: space-between; font-size: 7.1pt; font-weight: 800; text-transform: uppercase;">
          <span>0 = ${esc(r.leftPole || '')}</span>
          <span>10 = ${esc(r.rightPole || '')}</span>
        </div>
      </div>

      <div>
        <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Task 4B &bull; Defend Your X on the 0–10 Bar (Cite Evidence From Both Sides Above):</div>
        ${renderRuledLines(10, false)}
        <div style="font-size: 8pt; font-weight: 900; margin: 5px 0 2px 0;">Task 4C &bull; Archival Silences: Why Do Official Court Files Miss Secret Killings &amp; Poisonings After 1838?</div>
        ${renderRuledLines(9, false)}
      </div>`;
  }

  // ENQUIRY 5 (p. 22): SIGNIFICANCE PYRAMID (1851–1992)
  const cards = r.cards || [];
  return `
    <div style="margin-bottom: 7px;">
      <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; margin-bottom: 4px;">
        Task 5A &bull; Six Turning Points (Write Numbers 1–6 Into Your Significance Pyramid Below)
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4.5px 8px;">
        ${cards
          .map(
            (c, i) => `
          <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4px 7px; font-size: 7.6pt; font-weight: 800; line-height: 1.24;">
            [${i + 1}] ${esc(c)}
          </div>`,
          )
          .join('')}
      </div>
    </div>

    <div style="border: 1.3px solid #000000; padding: 8px 10px; margin-bottom: 7px; display: flex; flex-direction: column; align-items: center; gap: 6px;">
      <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">3-Tier Historical Significance Pyramid</div>
      <div style="width: 82mm; border: 1.6px solid #000000; padding: 6px 8px; text-align: center;">
        <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Tier 1 &bull; #1 Peak Turning Point (Most Decisive)</div>
        <div style="height: 10mm; border-bottom: 0.9px solid #000000;"></div>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 132mm;">
        <div style="border: 1.3px solid #000000; padding: 5px 8px; text-align: center;">
          <div style="font-size: 7.2pt; font-weight: 800;">Tier 2 &bull; #2 Major Change</div>
          <div style="height: 10mm; border-bottom: 0.9px solid #000000;"></div>
        </div>
        <div style="border: 1.3px solid #000000; padding: 5px 8px; text-align: center;">
          <div style="font-size: 7.2pt; font-weight: 800;">Tier 2 &bull; #3 Major Change</div>
          <div style="height: 10mm; border-bottom: 0.9px solid #000000;"></div>
        </div>
      </div>
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; width: 100%;">
        ${['#4 Base', '#5 Base', '#6 Base']
          .map(
            (lbl) => `
          <div style="border: 1.1px solid #000000; padding: 4.5px 6px; text-align: center;">
            <div style="font-size: 7pt; font-weight: 800;">Tier 3 &bull; ${lbl}</div>
            <div style="height: 9mm; border-bottom: 0.9px solid #000000;"></div>
          </div>`,
          )
          .join('')}
      </div>
    </div>

    <div>
      <div style="font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">Task 5B &bull; Why Does Your #1 Peak Choice Outrank Your #6 Base Card?</div>
      ${renderRuledLines(9, false)}
      <div style="font-size: 8.1pt; font-weight: 900; margin: 6px 0 2px 0;">Task 5C &bull; Limits of Democracy: Why Did Eureka&rsquo;s Reforms Still Exclude Chinese Miners &amp; First Nations Peoples?</div>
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
          <div class="wb-pill-box">Thinking Lab &rarr; Writing (p. ${pageNum + 1})</div>
        </div>
        ${renderThinkingLabGraphicHtml(cfg)}
      </div>
      ${renderFooterStrip(pageNum, `Enquiry ${cfg.lessonNum}: Thinking Lab • Turn across the gutter to write your answer on Page ${pageNum + 1}.`)}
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
  const isJudgement = rp.type === 'evaluative_essay' || /how far do you agree/i.test(rp.question || '');
  const isNarrative = rp.type === 'narrative_account' || /narrative account/i.test(rp.question || '');
  const taskLabel = isJudgement ? 'Judgement Essay' : isNarrative ? 'Chronological Narrative' : 'KS3 PEEL';
  const connectives = isJudgement
    ? CONNECTIVE_SETS.judgement
    : isNarrative
      ? CONNECTIVE_SETS.narrative
      : CONNECTIVE_SETS.causal;

  const wbChips = (rp.wordBank || [])
    .slice(0, 9)
    .map((w) => {
      const label = typeof w === 'object' ? w.term || w.word || '' : w;
      return `<span class="wb-word-chip">${esc(label)}</span>`;
    })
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

  const lineCount = isJudgement ? 25 : 26;

  return `
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Enquiry ${cfg.lessonNum} &bull; Part 2: Extended Disciplinary Writing &bull; ${taskLabel}</div>
            <div class="recto-task-stem" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.2pt; font-weight: 900; line-height: 1.22; margin-top: 2px;">
              ${esc(rp.question)}
            </div>
          </div>
          <div class="wb-pill-box">Use pp. ${cfg.basePage}–${cfg.basePage + 2} Evidence</div>
        </div>

        <div style="border: 1.2px solid #000000; padding: 5.5px 8px; margin-bottom: 4px;">
          <div style="display: grid; grid-template-columns: repeat(${Math.min(3, Math.max(1, rp.structureStrip.length))}, 1fr); gap: 8px; margin-bottom: 4px;">
            ${stripHtml}
          </div>
          <div style="border-top: 0.9px solid #000000; padding-top: 3.5px; display: flex; align-items: center; flex-wrap: wrap; gap: 3px 4px;">
            <span style="font-size: 6.9pt; font-weight: 900; text-transform: uppercase; margin-right: 3px;">Word Bank:</span>
            ${wbChips}
          </div>
          <div style="border-top: 0.8px dashed #64748b; margin-top: 3.5px; padding-top: 2.5px; font-size: 7.1pt; font-weight: 700;">
            <strong>Analytical Connectives:</strong> ${connectives}
          </div>
        </div>

        ${renderRuledLines(lineCount, true)}
      </div>

      <div>
        <div style="display: flex; justify-content: space-between; font-size: 7pt; font-weight: 800; border-top: 1px solid #000000; padding: 3px 0 2px 0;">
          <span>Self-Check: &#9744; Clear Opening Point</span>
          <span>&#9744; 2–3 Dates / Terms From Word Bank</span>
          <span>&#9744; ${isJudgement ? 'Balanced Agree, Disagree &amp; Final Verdict' : isNarrative ? 'Clear Sequence &amp; Turning Point Link' : 'Causal Link “Because / This Meant That”'}</span>
        </div>
        ${renderFooterStrip(pageNum, `Enquiry ${cfg.lessonNum} Extended Writing • Record your top takeaway on the Mind-Map Spine (pp. 24–25).`)}
      </div>
    </div>
  </div>`;
}

// ============================================================================
// SHEET 7 CENTREFOLD: CONTRASTING PAINTINGS & AUDIO-GUIDE SPREAD (pp. 14–15)
// Wide Landscape Showcase: Lycett (c. 1824) vs Duterrau's The Conciliation (1840)
// ============================================================================
function renderCentrefoldArtworksSpread() {
  const leftImg = getBase64Image('/images/upgraded/ks3-empire-gw/aus_l4_blk3_macarthur_estate_parramatta_lycett.jpg');
  const rightImg = getBase64Image('/images/ks3_aus/aus_l4_b1_tasmania_black_war_conciliation_duterrau.jpg');

  const qrLeft = generateQrSvg(`${HUB_BASE}/?unit=${UNIT_ID}&lesson=4&tour=aus_cf_macarthur_estate_1824`);
  const qrRight = generateQrSvg(`${HUB_BASE}/?unit=${UNIT_ID}&lesson=4&tour=aus_cf_conciliation_1840`);

  const page14 = `
  <div class="page page-container verso-page" id="page-14">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Left) &bull; Painting A: c. 1824 &bull; Settler Pastoral Illusion</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Annotate: John Macarthur&rsquo;s Estate, Parramatta</h2>
          </div>
          <div class="wb-pill-box">Centrefold Step 1 of 3</div>
        </div>

        <div style="display: grid; grid-template-columns: 112mm 1fr; gap: 8px; margin-bottom: 5px; align-items: stretch;">
          <div style="border: 1.6px solid #000000; padding: 3.5px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
            <img src="${leftImg}" alt="John Macarthur's Estate, Parramatta by Joseph Lycett (c. 1824)" style="width: 100%; height: 83mm; object-fit: contain; display: block;">
            <div style="font-size: 6.8pt; font-weight: 700; line-height: 1.24; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
              <strong>Joseph Lycett</strong>, <em>John Macarthur&rsquo;s Estate (Elizabeth Farm), Parramatta</em> (c. 1824) &bull; NLA (Public Domain)
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.3px solid #000000; padding: 6px 8px;">
              <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
                1. LOOK &bull; Circle &amp; Label 3 Clues On Painting A
              </div>
              <div style="font-size: 7.3pt; line-height: 1.38;">
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 1 (Riverbank):</strong> Gentleman &amp; lady strolling calmly like an English park.</div>
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 2 (Left Hill):</strong> Grand white verandaed homestead overlooking tree-lined drive.</div>
                <div><strong>&#9711; Clue 3 (Ridge &amp; Fields):</strong> Timber post-and-rail fences enclosing cleared pasture.</div>
              </div>
            </div>

            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrLeft}</div>
              <div style="font-size: 7.2pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.5pt;">2. LISTEN &bull; Audio Guide A</div>
                <div style="font-weight: 700;">Scan QR (Male Historian &bull; ~30s)</div>
                <div style="font-size: 6.8pt; color: #334155;">Opens <em>Pastoral Illusion (c. 1824)</em>.</div>
              </div>
            </div>

            <div style="border: 1.1px solid #000000; padding: 5.5px 8px; font-size: 7.1pt; line-height: 1.32; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">Commissioned Context (c. 1824):</div>
              <div>Painted by former convict <strong>Joseph Lycett</strong> for wealthy London investors—portraying Dharug yam plains as calm English parkland for Merino wealth.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Step 1 &amp; 2 Notes (Look &amp; Listen • 1824): How does Lycett make colonised Darug land look peaceful and British?</div>
          ${renderRuledLines(10, false)}
          <div style="font-size: 8pt; font-weight: 900; margin: 4px 0 2px 0;">Hidden Silences: Which workers, fences, and Indigenous owners does this 1824 view leave outside the frame?</div>
          ${renderRuledLines(9, false)}
        </div>
      </div>
      ${renderFooterStrip(14, 'Sheet 7 Physical Centrefold (Left) • Follow across the staple to Duterrau’s The Conciliation (1840) on Page 15.')}
    </div>
  </div>`;

  const page15 = `
  <div class="page page-container recto-page" id="page-15">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Right) &bull; Painting B: 1840 &bull; Frontier Diplomacy &amp; Broken Truce</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Compare: Benjamin Duterrau, The Conciliation (1840)</h2>
          </div>
          <div class="wb-pill-box">Centrefold Steps 2 &amp; 3</div>
        </div>

        <div style="display: grid; grid-template-columns: 112mm 1fr; gap: 8px; margin-bottom: 5px; align-items: stretch;">
          <div style="border: 1.6px solid #000000; padding: 3.5px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
            <img src="${rightImg}" alt="The Conciliation by Benjamin Duterrau (1840)" style="width: 100%; height: 80mm; object-fit: contain; display: block;">
            <div style="font-size: 6.8pt; font-weight: 700; line-height: 1.24; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
              <strong>Benjamin Duterrau</strong>, <em>The Conciliation</em> (1840) &bull; Tasmanian Museum &amp; Art Gallery (TMAG, Public Domain)
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.3px solid #000000; padding: 6px 8px;">
              <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
                1. LOOK &bull; Circle &amp; Label 3 Clues On Painting B
              </div>
              <div style="font-size: 7.3pt; line-height: 1.38;">
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 1 (Centre):</strong> Missionary Robinson in peaked cap shaking an elder&rsquo;s hand.</div>
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 2 (Hillside):</strong> Armed Palawa warriors with red spears &amp; shell necklaces.</div>
                <div><strong>&#9711; Clue 3 (Right):</strong> Nuenonne diplomat Truganini gesturing beside seated elder &amp; kangaroo.</div>
              </div>
            </div>

            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrRight}</div>
              <div style="font-size: 7.2pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.5pt;">2. LISTEN &bull; Audio Guide B</div>
                <div style="font-weight: 700;">Scan QR (Female Historian &bull; ~30s)</div>
                <div style="font-size: 6.8pt; color: #334155;">Opens <em>The Conciliation (1840)</em>.</div>
              </div>
            </div>

            <div style="border: 1.1px solid #000000; padding: 5.5px 8px; font-size: 7.1pt; line-height: 1.32; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">Archival Context (1830–40):</div>
              <div>Celebrated Governor Arthur&rsquo;s truce after the <strong>Black War</strong>—yet over 200 Palawa survivors were locked into exile at Wybalenna, where 150 died.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">3. PROVE (Painting B • 1840): How do spears, Robinson&rsquo;s pose, and Truganini reveal unequal colonial diplomacy?</div>
          ${renderRuledLines(9, false)}
          <div style="font-size: 8pt; font-weight: 900; margin: 4px 0 1px 0;">4. ACROSS-THE-STAPLE COMPARE (1824 vs 1840): How do these two paintings expose both myth and conflict?</div>
          <div style="font-size: 7pt; font-style: italic; margin-bottom: 1.5px;">Compare: Who appears in each landscape? &bull; What treaty or exile followed? &bull; Whose perspective is omitted?</div>
          ${renderRuledLines(10, false)}
        </div>
      </div>
      ${renderFooterStrip(15, 'Sheet 7 Physical Centrefold (Right) • Carry this 1824 vs 1840 contrast into Enquiries 4–5 (pp. 16–23).')}
    </div>
  </div>`;

  return page14 + page15;
}

// ============================================================================
// PAGES 26–27: PURE #000000 BRITISH EXERCISE-BOOK NOTES & SYNTHESIS CANVAS
// ============================================================================
function renderExerciseBookSpread() {
  const p26 = `
  <div class="page page-container verso-page" id="page-26">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Synthesis &amp; Revision Canvas (Part 1) &bull; Year 8 Extended Drafting</div>
            <h2 class="wb-h1" style="font-size: 13pt;">Invasion, Settlement, or Survival? Connecting 1770–1901 Evidence</h2>
          </div>
          <div class="wb-pill-box">26mm Monochrome Margin</div>
        </div>

        <div style="border: 1.2px solid #000000; padding: 5px 8px; margin-bottom: 6px; font-size: 7.4pt; line-height: 1.32;">
          <strong>Synoptic Synthesis Brief:</strong> Use this clean canvas for redrafted paragraphs, DIRT targets, or paired evidence notes linking
          <strong>Cook &amp; Terra Nullius</strong> (pp. 2–5), <strong>First Fleet Convicts</strong> (pp. 6–9), <strong>Eora Resistance</strong> (pp. 10–13), <strong>Frontier Wars &amp; History Debate</strong> (pp. 14–19), and <strong>Eureka to Mabo</strong> (pp. 20–23).
        </div>

        ${renderRuledLines(30, true)}
      </div>
      ${renderFooterStrip(26, 'Synthesis & Revision Canvas (Left) • Continue on Page 27 or review your Mind-Map Spine on Pages 24–25.')}
    </div>
  </div>`;

  const p27 = `
  <div class="page page-container recto-page" id="page-27">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Synthesis &amp; Revision Canvas (Part 2) &bull; Practice &amp; Teacher Feedback Notes</div>
            <h2 class="wb-h1" style="font-size: 13pt;">Extended Draft, Source Comparison &amp; DIRT Action Notes</h2>
          </div>
          <div class="wb-pill-box">26mm Margin &bull; 8.5mm Lines</div>
        </div>

        ${renderRuledLines(31, true)}
      </div>
      ${renderFooterStrip(27, 'Synthesis & Revision Canvas (Right) • Complete your Whole-Topic DIRT & Home Read-Aloud Passport on Page 28.')}
    </div>
  </div>`;

  return p26 + p27;
}

// ============================================================================
// PAGE 28: SHARED V3 KS3 EDITORIAL OUTSIDE BACK COVER
// ============================================================================
function renderEditorialDirtBackCover(configs) {
  return renderKs3EditorialBackCover({
    unitId: UNIT_ID,
    pageNum: 28,
    totalPages: TOTAL_PAGES,
    yearLabel: 'YEAR 8 • KEY STAGE 3',
    unitTitle: 'The History of Australia, 1770–1901',
    enquiries: configs.map((cfg, idx) => ({
      lessonIndex: idx,
      lessonNum: cfg.lessonNum,
      spreadLabel: `pp. ${cfg.basePage}–${cfg.basePage + 3}`,
    })),
    anchorDates: [
      { date: '1770', event: 'Cook charts east coast & claims New South Wales' },
      { date: '1788', event: 'First Fleet raises Union Jack at Warrane / Sydney Cove' },
      { date: '1789–1802', event: 'Gal-galla smallpox & Pemulwuy’s twelve-year campaign' },
      { date: '1828–30', event: 'Tasmanian martial law & Arthur’s 2,200-man Black Line' },
      { date: '1838', event: 'Myall Creek massacre & landmark settler executions' },
      { date: '1851–54', event: 'Gold Rush & Eureka Stockade fight for secret ballot' },
    ],
  });
}

// ============================================================================
// MASTER COMPILER (28 PAGES = 7 FOLDED A3 SHEETS)
// ============================================================================
function compileWorkbookHtml() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${UNIT_ID}.json`), 'utf8'));
  const configs = buildLessonConfigs();

  const coverImg1 = getBase64Image('/images/ks3_aus/aus_l2_card_founding_australia_sydney_cove_1788.jpg');
  const coverImg2 = getBase64Image('/images/upgraded/ks3-empire-gw/aus_l5_srce_day_of_mourning_hall_1938.jpg');

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>Pupil Workbook: The History of Australia (1770–1901) | The History Revision Hub</title>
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
  // PAGE 1: FULL-COLOUR DUAL-PERSPECTIVE ANTI-TRIUMPHALIST FRONT COVER
  // All cover text >= 7.5pt; Lora overview blurb >= 9.0pt
  // ==========================================================================
  const coverDirRows = configs
    .map((cfg) => {
      const endP = cfg.basePage + 3;
      return `
      <tr style="border-bottom: 0.9px solid #cbd5e1;">
        <td style="padding: 4px 8px; border-right: 1px solid #cbd5e1;">
          <div style="font-size: 9pt; font-weight: 900; color: #0f284e; line-height: 1.16;">
            Enquiry ${cfg.lessonNum}: ${esc(cfg.title)}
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
        <div data-department-name="The History Department" style="display: flex; align-items: center; font-size: 9.2pt; font-weight: 900; color: #0f284e; text-transform: uppercase; letter-spacing: 0.6px;">
          <img class="kbc-dept-logo" src="" alt="" style="display: none; height: 6mm; width: auto; max-width: 18mm; object-fit: contain; margin-right: 6px;">
          <span><span class="school-brand-target">The History Department</span> &bull; The History Revision Hub</span>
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
          28-Page Pupil Enquiry Workbook &bull; 1770–1901
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 21pt; line-height: 1.08; color: #0f284e; margin: 1px 0; font-weight: 900;">
          The History of Australia
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 9pt; font-style: italic; font-weight: 600; color: #334155;">
          First Nations, Colonisation, Frontier Resistance, Gold &amp; Constitutional Change
        </div>
      </div>

      <div style="border: 1.6px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 76mm 1fr; height: 112mm;">
          <div style="border-right: 1.5px solid #0f284e; padding: 5px; background: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; gap: 4px;">
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #0f284e; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1.5px 5px; text-align: center; text-transform: uppercase;">1. Colonial Myth: Talmage (1937)</div>
              <img src="${coverImg1}" alt="Algernon Talmage RA Founding of Australia 1788" style="width: 100%; height: 44mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #0f284e;">
            </div>
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #9a3412; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1.5px 5px; text-align: center; text-transform: uppercase;">2. Protest: Day of Mourning (1938)</div>
              <img src="${coverImg2}" alt="Aborigines Progressive Association Day of Mourning Sydney 1938" style="width: 100%; height: 44mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #9a3412;">
            </div>
          </div>

          <div data-cover-hero-right style="padding: 7px 11px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; min-height: 0; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
                <span style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">Thematic Depth Overview</span>
                <span style="font-size: 7.6pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px;">1770–1901</span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.8pt; font-weight: 900; color: #0f284e; margin: 0 0 4px 0; line-height: 1.12;">
                Invasion, Settlement, or Survival?
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10pt; line-height: 1.38; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(unitData.synopsis)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10pt; line-height: 1.38; color: #1e293b; margin: 0;">
                Across five enquiries and a centrefold art comparison (1824 vs 1840), test colonial claims of <em>terra nullius</em> against convict hardship, Indigenous resistance, and survival.
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.5px solid #b91c1c; background: #f8fafc; padding: 4px 7px; font-size: 8pt; line-height: 1.25; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Big Question:</strong> <em>${esc(unitData.enquiry)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.5pt; color: #ffffff; padding: 2.5px 8px; background: #0f284e;">
          <span><strong>Cover Art:</strong> Algernon Talmage RA (SLNSW ML 1222, PD) &bull; Day of Mourning 1938 (SLNSW Q 059/9, PD)</span>
          <span style="font-weight: 800; color: #bfdbfe;">CLEARED ARCHIVES</span>
        </div>
      </div>

      <div data-cover-checklist-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; border-bottom: 1.2px solid #0f284e;">
              <th style="padding: 4px 8px; text-align: left; font-size: 8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                5 Enquiry Cycles (Cornell + Thinking Lab) &bull; 1770–1901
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
        <strong>Centrefold Art Gallery &amp; Audio Guides (pp. 14–15):</strong> 1824 Pastoral Illusion vs 1840 The Conciliation &bull;
        <strong>Mind-Map Spine:</strong> pp. 24–25 &bull;
        <strong>Synthesis Notes:</strong> pp. 26–27
      </div>

      ${renderFooterStrip(1, 'The History Revision Hub • Independent Educational Publication (1770–1901)')}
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
  // PAGES 14–15: PHYSICAL STAPLED CENTREFOLD (CONTRASTING ARTWORKS + QR AUDIO)
  // ==========================================================================
  html += renderCentrefoldArtworksSpread();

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
    unitId: UNIT_ID,
    leftPageNum: 24,
    rightPageNum: 25,
    totalPages: TOTAL_PAGES,
    part1KickerRight: 'YEAR 8 &bull; CURRICULUM ANCHORS (1768–1804)',
    part1Heading: 'Cook, Terra Nullius, The First Fleet &amp; Eora Resistance',
    part1CueHint: 'Imperial Decisions &amp; Force to the left &bull; Indigenous Resistance &amp; Impact to the right',
    part1ContinueLabel: 'Curriculum Spine Continues to Tasmania, Gold Rush &amp; Mabo (Page 25)',
    part1FooterQuip: 'The History of Australia (1770–1901) • End-of-Unit Synthesis Spine (Part 1).',
    part2KickerRight: 'YEAR 8 &bull; CURRICULUM ANCHORS (1828–1992)',
    part2Heading: 'Black War, Myall Creek, Eureka Democracy &amp; Constitutional Change',
    part2CueHint: 'Colonial Policy &amp; Conflict to the left &bull; Protest, Reform &amp; Legacy to the right',
    part2CompleteLabel: 'Australian History Synthesis Spine Complete (1770–1901)',
    part2FooterQuip: 'Trace how dispossession, resistance, and democracy reshaped Australia across two centuries.',
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
    pagePadding: '7mm 7mm',
    spineLeft: [
      { date: '1768–70', title: 'Endeavour, Tupaia &amp; Kamay', enq: 'Enq 1', leftCue: '&#9666; Secret Admiralty consent rule', rightCue: 'Gweagal shield &amp; Possession Island &#9656;' },
      { date: '1770–88', title: 'Legal Fiction of Terra Nullius', enq: 'Enq 1', leftCue: '&#9666; European plough &amp; fence rule', rightCue: '65,000-year custodianship erased &#9656;' },
      { date: '1783–88', title: 'Thames Hulks &amp; First Fleet', enq: 'Enq 2', leftCue: '&#9666; American prisons lost; Phillip sails', rightCue: '26 Jan 1788 landing at Sydney Cove &#9656;' },
      { date: '1789', title: 'Gal-galla Smallpox &amp; Bennelong', enq: 'Enq 3', leftCue: '&#9666; Kidnap at Manly; 50–70% deaths', rightCue: 'Oral elders lost; fragile diplomacy &#9656;' },
      { date: '1790–1802', title: 'Pemulwuy’s Twelve-Year War', enq: 'Enq 3', leftCue: '&#9666; Parramatta raid &amp; Hawkesbury corn', rightCue: 'King outlaw order &amp; 1802 ambush &#9656;' },
    ],
    spineRight: [
      { date: '1803–35', title: 'Risdon Cove, Martial Law &amp; Black Line', enq: 'Enq 4', leftCue: '&#9666; Arthur’s 2,200-man cordon fails', rightCue: 'Truganini truce &amp; Wybalenna exile &#9656;' },
      { date: '1830s–38', title: 'Squatters, Merino &amp; Myall Creek', enq: 'Enq 4', leftCue: '&#9666; Sheep ruin yam daisies; 28 killed', rightCue: '7 hanged; killings driven underground &#9656;' },
      { date: '1851–54', title: 'Gold Rush &amp; Eureka Stockade', enq: 'Enq 5', leftCue: '&#9666; Population triples; 30s licence hunts', rightCue: 'Lalor oath &amp; Victoria secret ballot &#9656;' },
      { date: '1861–1901', title: 'Lambing Flat &amp; Federation Bar', enq: 'Enq 5', leftCue: '&#9666; Anti-Chinese goldfield riots', rightCue: '1901 White Australia dictation test &#9656;' },
      { date: '1938–92', title: 'Day of Mourning &amp; Mabo Ruling', enq: 'Enq 5', leftCue: '&#9666; Stolen Generations &amp; 1938 protest', rightCue: '1992 High Court ends terra nullius &#9656;' },
    ],
  });

  // ==========================================================================
  // PAGES 26–27: BRITISH EXERCISE-BOOK NOTES & SYNTHESIS CANVAS
  // ==========================================================================
  html += renderExerciseBookSpread();

  // ==========================================================================
  // PAGE 28: SHARED V3 EDITORIAL DIRT OUTSIDE BACK COVER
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
  const { html } = compileWorkbookHtml();

  const unitHtmlPath = path.join(ROOT_DIR, 'units', UNIT_ID, 'pupil_workbook.html');
  const publicHtmlPath = path.join(ROOT_DIR, 'public', 'units', UNIT_ID, 'pupil_workbook.html');
  fs.mkdirSync(path.dirname(unitHtmlPath), { recursive: true });
  fs.mkdirSync(path.dirname(publicHtmlPath), { recursive: true });
  fs.writeFileSync(unitHtmlPath, html, 'utf8');
  fs.writeFileSync(publicHtmlPath, html, 'utf8');
  console.log(`[OK] Wrote ${TOTAL_PAGES}-page HTML to ${unitHtmlPath} & ${publicHtmlPath}`);

  const outPdfPath = path.join(ROOT_DIR, 'public', 'pdfs', `${UNIT_ID}_pupil_workbook.pdf`);
  fs.mkdirSync(path.dirname(outPdfPath), { recursive: true });

  const chromePath = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
    ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    : undefined;

  const browser = await puppeteer.launch({
    headless: true,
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

  const configs = buildLessonConfigs();
  const sliceLessons = configs.map((c) => ({
    lessonId: c.id,
    lessonNum: c.lessonNum,
    startPage: c.basePage,
    endPage: c.basePage + 3,
    title: c.title,
  }));
  await sliceWorkbookLessons({
    masterPdfPath: outPdfPath,
    unitId: UNIT_ID,
    titlePrefix: 'The History of Australia (1770–1901)',
    lessons: sliceLessons,
  });
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
