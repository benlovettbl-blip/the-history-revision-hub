/**
 * scripts/render_second_british_empire_workbook.cjs
 *
 * GOLD-STANDARD 28-PAGE (7 A3 SHEETS) KS3 PUPIL WORKBOOK COMPILER
 * Unit: Year 8 — The Second British Empire (1783–1914)
 *
 * 28-Page Saddle-Stitch Architecture (Zero Blank Pages):
 *  - Page 1 (Front Cover): Full-colour Dual-Perspective Anti-Triumphalist Diptych pairing
 *    Walter Crane's Imperial Federation Map (1886, BPL M8682) with a 19th-century Indian Gouache
 *    of Rani Lakshmibai Leading Her Troops at Jhansi (Wellcome p3kph46d) + 5-Enquiry Directory.
 *  - Pages 2–13 (Enquiries 1–3 × 4 Pages each):
 *      * Verso (P) + Recto (P+1): Shared All-5-at-Top Open Cornell Spread
 *        (`render_ks3_cornell_spread.cjs` — pure #000000 monochrome, 35mm Cue | Borderless 8.5mm Lines;
 *        Stage 1 Worked Shorthand on Enquiry 1 Page 2 Lines 1–3 ONLY) + Tier-3 Vocab Tick Strip.
 *      * Verso (P+2): Bespoke Topic-Led Deep Thinking Lab from data/second_british_empire.json.
 *      * Recto (P+3): Extended Writing Scaffold (.recto-task-stem + grounded word_bank
 *        + 3 short Content-Neutral Connectives + 26mm monochrome margin + 8.5mm borderless PEEL lines).
 *  - Pages 14–15 (SHEET 7 PHYSICAL STAPLED CENTREFOLD):
 *      * Contrasting Artworks & Guided Audio-Guide Gallery (1778 vs 1877):
 *        Spiridione Roma's The East Offering its Riches to Britannia (1778, BL Foster 245) vs
 *        Bellary Madras Presidency Relief Camp (1877 wood engraving, Wellcome L0057038)
 *        with Circle-3-Clues callouts, Audio Tour QR deep-links (?tour=...), and Look → Listen → Compare.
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
const UNIT_ID = 'second_british_empire';
const TOTAL_PAGES = 28;
const HUB_BASE = 'https://historyrevisionhub.co.uk';

const CONNECTIVE_SETS = {
  causal: 'Consequently &bull; Furthermore &bull; Ultimately',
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
// BUILD CANONICAL ENQUIRY CONFIGS (FROM data/second_british_empire.json)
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
      enquiry: lesson.enquiry || lesson.enquiryQuestion || '',
      stages,
      vocab: (lesson.vocab || []).slice(0, 6),
      recto: lesson.workbook_recto || {},
      rightPage: {
        question: task0.question || lesson.enquiry || '',
        type: task0.type || 'extended_writing',
        stimulus: Array.isArray(task0.stimulus) ? task0.stimulus : [],
        structureStrip: task0.scaffolding?.structure_strip || [],
        wordBank: task0.scaffolding?.word_bank || [],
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
    cue: '1651 / Nav. Acts',
    note: 'Closed colonial trade → raw sugar & cotton shipped in British vessels [1.1]',
  },
  {
    cue: 'Mercantilism',
    note: 'Rivals locked out; customs duties & coin pooled in London ports [1.1]',
  },
  {
    cue: 'Royal Navy',
    note: 'Escorted armed merchant convoys across Atlantic & Indian Ocean lanes [1.1]',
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
    unitLabel: 'YEAR 8 • THE SECOND BRITISH EMPIRE (1783–1914)',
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
          <span style="font-size: 8.4pt; font-weight: 900; text-transform: uppercase;">Task 1A &bull; Divide 100% Across Engines [A]–[D]</span>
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
                <div style="display: flex; justify-content: space-between; align-items: baseline; font-size: 8pt; font-weight: 900; margin-bottom: 2px;">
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
        <div style="font-size: 8.2pt; font-weight: 900; margin-bottom: 2px;">Task 1B &bull; Defend Your Largest Slice &mdash; Closed Trade Rules, Battle Wins, or Industrial Shipyards?</div>
        ${renderRuledLines(11, false)}
        <div style="font-size: 8.2pt; font-weight: 900; margin: 6px 0 2px 0;">Task 1C &bull; Connect Two Engines: Why Couldn’t Nelson’s Warships Sustain Empire Without Portsmouth &amp; Coaling Ports?</div>
        ${renderRuledLines(10, false)}
      </div>`;
  }

  // ENQUIRY 2 (p. 8): WEIGHING PYRAMID
  if (arch === 'weighing_pyramid') {
    const cards = r.cards || [];
    return `
      <div style="margin-bottom: 7px;">
        <div style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase; margin-bottom: 4px;">
          Task 2A &bull; Six Drivers of India’s Handloom Collapse (Write Numbers 1–6 Into Your Pyramid Below)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4.5px 8px;">
          ${cards
            .map(
              (c, i) => `
            <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4px 7px; font-size: 7.7pt; font-weight: 800; line-height: 1.24;">
              [${i + 1}] ${esc(c)}
            </div>`,
            )
            .join('')}
        </div>
      </div>

      <div style="border: 1.3px solid #000000; padding: 8px 10px; margin-bottom: 7px; display: flex; flex-direction: column; align-items: center; gap: 6px;">
        <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">3-Tier De-industrialisation Priority Pyramid</div>
        <div style="width: 78mm; border: 1.6px solid #000000; padding: 6px 8px; text-align: center;">
          <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Tier 1 &bull; #1 Peak Driver (Most Decisive)</div>
          <div style="height: 10mm; border-bottom: 0.9px solid #000000;"></div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 132mm;">
          <div style="border: 1.3px solid #000000; padding: 5px 8px; text-align: center;">
            <div style="font-size: 7.2pt; font-weight: 800;">Tier 2 &bull; #2 Essential Cause</div>
            <div style="height: 10mm; border-bottom: 0.9px solid #000000;"></div>
          </div>
          <div style="border: 1.3px solid #000000; padding: 5px 8px; text-align: center;">
            <div style="font-size: 7.2pt; font-weight: 800;">Tier 2 &bull; #3 Essential Cause</div>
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
        <div style="font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">Task 2B &bull; Why Does Your #1 Peak Choice Outrank Your #6 Base Card?</div>
        ${renderRuledLines(9, false)}
        <div style="font-size: 8.1pt; font-weight: 900; margin: 6px 0 2px 0;">Task 2C &bull; Turning Point 1765: How Did Tax Collection (Diwani) End Silver Payments to Indian Artisans?</div>
        ${renderRuledLines(9, false)}
      </div>`;
  }

  // ENQUIRY 3 (p. 12): LIVING TENSION GRAPH + LIVE CLASS LAB
  if (arch === 'living_graph') {
    const events = r.events || [];
    const yLabels = r.yAxisLabels || {};
    const labelLines = [
      'Doctrine of Lapse|& Awadh seized',
      'Greased Enfield|rifle cartridges',
      'Meerut mutiny &|march on Delhi',
      'Rani Lakshmibai|defends Jhansi',
      'British Raj &|Queen’s Decree',
    ];
    return `
      <div style="border: 1.4px solid #000000; padding: 7px 10px; margin-bottom: 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
          <span style="font-size: 8pt; font-weight: 900; text-transform: uppercase;">Task 3A &bull; Plot Tension (0–10), Connect With a Ruler &amp; Circle Your Point of No Return</span>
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
          <text x="14" y="170" font-family="Inter, sans-serif" font-size="10.2" font-weight="900" text-anchor="middle" transform="rotate(-90 14,170)" fill="#000000">${esc(r.yAxisTitle || 'REBELLION TENSION & RESISTANCE (0–10)')}</text>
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
        <div style="font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">Task 3B &bull; ${esc(r.verdictPrompt || 'Which event was the true Point of No Return?')}</div>
        <div style="font-size: 7.3pt; font-style: italic; margin-bottom: 2px;">${Array.isArray(r.stems) ? esc(r.stems.join(' • ')) : esc(r.stems || '')}</div>
        ${renderRuledLines(10, false)}
        <div style="font-size: 8.1pt; font-weight: 900; margin: 6px 0 2px 0;">Task 3C &bull; Scope Check: Was 1857 Just a Garrison Mutiny, or a Wider Political Challenge?</div>
        ${renderRuledLines(8, false)}
      </div>`;
  }

  // ENQUIRY 4 (p. 18): D3-GEO SCRAMBLE MAP + KING LOBENGULA PRIMARY PROTEST
  if (arch === 'map_and_source') {
    const m = r.mapTask || {};
    const boxes = m.boxes || [];
    const s = r.sourceTask || {};
    const mapSvgB64 = getBase64Image(m.map_svg_url || '/images/second_british_empire/maps/sbe_map_l4_scramble_for_africa_resistance_1879_1914.svg');
    return `
      <div style="display: grid; grid-template-columns: 104mm 1fr; gap: 8px; align-items: stretch; margin-bottom: 7px;">
        <div style="border: 1.4px solid #000000; padding: 3px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
          <img src="${mapSvgB64}" alt="${esc(m.map_alt || '')}" style="width: 100%; height: 70mm; object-fit: contain; display: block;">
          <div style="font-size: 6.7pt; font-weight: 700; text-align: center; border-top: 0.9px solid #000000; padding-top: 2px; width: 100%;">
            Partition, Maxim Guns &amp; Resistance Across Africa, 1879–1914 (Hub GIS Atlas)
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 4.5px;">
          <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">Task 4A &bull; Record Key Evidence From Map &amp; Notes</div>
          ${boxes
            .map(
              (bx) => `
            <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4px 7px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
              <div style="font-size: 7.8pt; font-weight: 900;">${esc(bx.leg)}</div>
              <div style="font-size: 6.8pt; font-style: italic; color: #334155;">${esc(bx.placeholder)}</div>
              <div style="border-bottom: 0.85px solid #000000; height: 4.2mm;"></div>
            </div>`,
            )
            .join('')}
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-left: 4px solid #000000; padding: 6px 9px; margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; border-bottom: 0.9px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px;">
          <span style="font-size: 7.3pt; font-weight: 900; text-transform: uppercase; white-space: nowrap;">${esc(s.badge || 'Primary Record')}</span>
          <span style="font-size: 7pt; font-weight: 800; text-align: right;">Task 4B &bull; Underline Lobengula’s metaphor below</span>
        </div>
        <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 2.5px;">${esc(s.attribution || '')}</div>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.3pt; line-height: 1.38;">${esc(s.extract || '')}</div>
      </div>

      <div>
        <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Task 4B &bull; What Does Lobengula’s “Chameleon &amp; Fly” Warning Expose About European Treaties?</div>
        ${renderRuledLines(8, false)}
        <div style="font-size: 8pt; font-weight: 900; margin: 5px 0 2px 0;">Task 4C &bull; Contrast Tactics: How Did Machine Guns, Quinine &amp; Rubber Quotas Enforce Partition?</div>
        ${renderRuledLines(8, false)}
      </div>`;
  }

  // ENQUIRY 5 (p. 22): HISTORIOGRAPHY SPECTRUM + LIVE CLASS LAB
  const ip1 = r.interp1 || {};
  const ip2 = r.interp2 || {};
  const clues = r.evidenceSort || [];
  return `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 7px;">
      <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 7px 9px;">
        <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip1.label || 'Imperial Optimist [O]')}</div>
        <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 3px;">${esc(ip1.author || '')}</div>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.2pt; line-height: 1.34;">${esc(ip1.extract || '')}</div>
      </div>
      <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 7px 9px;">
        <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip2.label || 'Extraction Critique [E]')}</div>
        <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 3px;">${esc(ip2.author || '')}</div>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.2pt; line-height: 1.34;">${esc(ip2.extract || '')}</div>
      </div>
    </div>

    <div style="border: 1.3px solid #000000; padding: 7px 9px; margin-bottom: 7px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
        <span style="font-size: 7.8pt; font-weight: 900;">Task 5A &bull; Classify Evidence Clues [O] or [E], Then Mark X on the 0–10 Bar:</span>
        <span style="font-size: 7.1pt; font-weight: 800; border: 1px solid #000000; padding: 1px 5px;">LIVE CLASS LAB ENABLED</span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4.5px 10px; margin-bottom: 6px;">
        ${clues
          .map(
            (c, i) => `
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; border-bottom: 0.9px solid #cbd5e1; padding: 2.5px 0; font-size: 7.3pt; font-weight: 700; line-height: 1.24;">
            <span>[${i + 1}] ${esc(c)}</span>
            <span style="border: 1px solid #000000; padding: 1px 4px; font-size: 6.9pt; font-weight: 900; white-space: nowrap;">&#9744; O &nbsp;&#9744; E</span>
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
              <text x="${x}" y="42" font-family="Inter, sans-serif" font-size="10.5" font-weight="800" text-anchor="middle" fill="#000000">${i}</text>`;
          })
          .join('')}
      </svg>
      <div style="display: flex; justify-content: space-between; font-size: 7.2pt; font-weight: 800; text-transform: uppercase;">
        <span>0 = ${esc(r.leftPole || '')}</span>
        <span>10 = ${esc(r.rightPole || '')}</span>
      </div>
    </div>

    <div>
      <div style="font-size: 8.1pt; font-weight: 900; margin-bottom: 2px;">Task 5B &bull; Defend Your X on the 0–10 Bar (Cite Evidence From Both Sides Above):</div>
      ${renderRuledLines(10, false)}
      <div style="font-size: 8.1pt; font-weight: 900; margin: 5px 0 2px 0;">Task 5C &bull; Follow the Railways: Who Gained From 25,000 Miles of Track, and What Did 1876–78 Prove?</div>
      ${renderRuledLines(10, false)}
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
  const connectives = isJudgement ? CONNECTIVE_SETS.judgement : CONNECTIVE_SETS.causal;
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

  const lineCount = isJudgement ? 25 : 26;

  return `
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Enquiry ${cfg.lessonNum} &bull; Part 2: Extended Disciplinary Writing &bull; ${isJudgement ? 'Judgement Essay' : 'KS3 PEEL'}</div>
            <div class="recto-task-stem" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.2pt; font-weight: 900; line-height: 1.22; margin-top: 2px;">
              ${esc(rp.question)}
            </div>
          </div>
          <div class="wb-pill-box">Use pp. ${cfg.basePage}–${cfg.basePage + 2} Evidence</div>
        </div>

        <div style="border: 1.2px solid #000000; padding: 6px 8px; margin-bottom: 5px;">
          <div style="display: grid; grid-template-columns: repeat(${Math.min(3, Math.max(1, rp.structureStrip.length))}, 1fr); gap: 8px; margin-bottom: 4px;">
            ${stripHtml}
          </div>
          <div style="border-top: 0.9px solid #000000; padding-top: 4px; display: flex; align-items: center; flex-wrap: wrap; gap: 4px;">
            <span style="font-size: 6.9pt; font-weight: 900; text-transform: uppercase; margin-right: 3px;">Word Bank:</span>
            ${wbChips}
          </div>
          <div style="border-top: 0.8px dashed #64748b; margin-top: 4px; padding-top: 3px; font-size: 7.1pt; font-weight: 700;">
            <strong>Analytical Connectives:</strong> ${connectives}
          </div>
        </div>

        ${renderRuledLines(lineCount, true)}
      </div>

      <div>
        <div style="display: flex; justify-content: space-between; font-size: 7pt; font-weight: 800; border-top: 1px solid #000000; padding: 3px 0 2px 0;">
          <span>Self-Check: &#9744; Clear Opening Point</span>
          <span>&#9744; 2–3 Dates / Terms From Word Bank</span>
          <span>&#9744; ${isJudgement ? 'Balanced Agree, Disagree &amp; Final Verdict' : 'Causal Link “Because / This Meant That”'}</span>
        </div>
        ${renderFooterStrip(pageNum, `Enquiry ${cfg.lessonNum} Extended Writing • Record your top takeaway on the Mind-Map Spine (pp. 24–25).`)}
      </div>
    </div>
  </div>`;
}

// ============================================================================
// SHEET 7 CENTREFOLD: CONTRASTING ARTWORKS & AUDIO-GUIDE SPREAD (pp. 14–15)
// Wide Landscape Showcase Layout: 1778 East India House Oil vs 1877 Bellary Engraving
// ============================================================================
function renderCentrefoldArtworksSpread() {
  const leftImg = getBase64Image('/images/ks3_sbe/sbe_l2_b2_east_offering_riches_britannia_1778.jpg');
  const rightImg = getBase64Image('/images/madras_famine_1877.jpg');

  const qrLeft = generateQrSvg(`${HUB_BASE}/?unit=${UNIT_ID}&lesson=1&tour=sbe_cf_east_riches_1778`, 64);
  const qrRight = generateQrSvg(`${HUB_BASE}/?unit=${UNIT_ID}&lesson=4&tour=sbe_cf_bellary_famine_1877`, 64);

  const page14 = `
  <div class="page page-container verso-page" id="page-14">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Left) &bull; Artwork A: 1778 &bull; Official Company Fantasy</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Annotate: The East Offering its Riches to Britannia</h2>
          </div>
          <div class="wb-pill-box">Centrefold Step 1 of 3</div>
        </div>

        <div style="display: grid; grid-template-columns: 112mm 1fr; gap: 8px; margin-bottom: 5px; align-items: stretch;">
          <div style="border: 1.6px solid #000000; padding: 3.5px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
            <img src="${leftImg}" alt="The East Offering its Riches to Britannia by Spiridione Roma (1778)" style="width: 100%; height: 83mm; object-fit: contain; display: block;">
            <div style="font-size: 6.8pt; font-weight: 700; line-height: 1.24; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
              <strong>Spiridione Roma</strong>, <em>The East Offering its Riches to Britannia</em> (1778) &bull; East India House Ceiling (BL Foster 245, PD)
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.3px solid #000000; padding: 6px 8px;">
              <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
                1. LOOK &bull; Circle &amp; Label 3 Clues On This Painting
              </div>
              <div style="font-size: 7.3pt; line-height: 1.38;">
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 1 (Top Left Rock):</strong> Pale Britannia seated high beside lion &amp; pearl strings.</div>
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 2 (Centre Low):</strong> Kneeling India lifting jewels; China offering porcelain &amp; tea.</div>
                <div><strong>&#9711; Clue 3 (Right &amp; Sea):</strong> Mercury, porters with bales &amp; East Indiaman ship behind.</div>
              </div>
            </div>

            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrLeft}</div>
              <div style="font-size: 7.2pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.5pt;">2. LISTEN &bull; Audio Guide A</div>
                <div style="font-weight: 700;">Scan QR (Male Historian &bull; ~30s)</div>
                <div style="font-size: 6.8pt; color: #334155;">Opens <em>Imperial Fantasy (1778)</em>.</div>
              </div>
            </div>

            <div style="border: 1.1px solid #000000; padding: 5.5px 8px; font-size: 7.1pt; line-height: 1.32; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">Commissioned Context (1778):</div>
              <div>Hung above East India Company directors’ meetings—turning armed tax collection (<strong>1765 Diwani</strong>) into a flattering myth of “willing gifts”.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Step 2 Notes (Painting A &bull; 1778): What 3 visual tricks make Britannia look superior &amp; Asia seem eager to hand over wealth?</div>
          ${renderRuledLines(10, false)}
          <div style="font-size: 8pt; font-weight: 900; margin: 4px 0 2px 0;">Step 3A &bull; Hidden Silences: What realities of Bengal taxes &amp; Company power does Roma leave completely outside this frame?</div>
          ${renderRuledLines(9, false)}
        </div>
      </div>
      ${renderFooterStrip(14, 'Sheet 7 Physical Centrefold (Left) • Follow across the staple to Bellary Famine Camp (1877) on Page 15.')}
    </div>
  </div>`;

  const page15 = `
  <div class="page page-container recto-page" id="page-15">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Right) &bull; Artwork B: 1877 &bull; Lived Colonial Reality</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Compare: Famine Relief at Bellary, Madras (1877)</h2>
          </div>
          <div class="wb-pill-box">Centrefold Steps 2 &amp; 3</div>
        </div>

        <div style="display: grid; grid-template-columns: 112mm 1fr; gap: 8px; margin-bottom: 5px; align-items: stretch;">
          <div style="border: 1.6px solid #000000; padding: 3.5px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
            <img src="${rightImg}" alt="The Famine in India — Distribution of Relief to the Sufferers at Bellary, Madras Presidency (1877)" style="width: 100%; height: 80mm; object-fit: contain; display: block;">
            <div style="font-size: 6.8pt; font-weight: 700; line-height: 1.24; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
              <strong>Illustrated London News</strong> (Signed &lsquo;Johnson&rsquo;, 1877 wood engraving), <em>Relief at Bellary, Madras Presidency</em> (Wellcome L0057038, PD)
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.3px solid #000000; padding: 6px 8px;">
              <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px;">
                1. LOOK &bull; Circle &amp; Label 3 Clues On This Engraving
              </div>
              <div style="font-size: 7.3pt; line-height: 1.38;">
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 1 (Raised Step):</strong> Two British pith-helmeted officials towering with list &amp; rations.</div>
                <div style="margin-bottom: 2.5px;"><strong>&#9711; Clue 2 (Centre Below):</strong> Starving father cupping hands beside grain sacks &amp; thin child.</div>
                <div><strong>&#9711; Clue 3 (Right Crowd):</strong> Waiting mothers &amp; slumped families by thatched camp huts.</div>
              </div>
            </div>

            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrRight}</div>
              <div style="font-size: 7.2pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.5pt;">2. LISTEN &bull; Audio Guide B</div>
                <div style="font-weight: 700;">Scan QR (Female Historian &bull; ~30s)</div>
                <div style="font-size: 6.8pt; color: #334155;">Opens <em>Bellary Famine (1877)</em>.</div>
              </div>
            </div>

            <div style="border: 1.1px solid #000000; padding: 5.5px 8px; font-size: 7.1pt; line-height: 1.32; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">Archival Context (1877):</div>
              <div>Published during the <strong>1876–78 Great Famines</strong>, when Viceroy Lytton refused price caps or halting wheat exports while around 10 million died.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Step 2 Notes (Engraving B &bull; 1877): How do posture, height &amp; food distribution show unequal colonial power?</div>
          ${renderRuledLines(9, false)}
          <div style="font-size: 8pt; font-weight: 900; margin: 4px 0 1px 0;">Step 3B &bull; ACROSS-THE-STAPLE COMPARE (1778 vs 1877): How does Bellary dismantle Roma’s painting of willing prosperity?</div>
          <div style="font-size: 7pt; font-style: italic; margin-bottom: 1.5px;">Compare: Who sits/stands above? &bull; What passes between hands? &bull; Whose reality was concealed in 1778?</div>
          ${renderRuledLines(10, false)}
        </div>
      </div>
      ${renderFooterStrip(15, 'Sheet 7 Physical Centrefold (Right) • Carry this 1778 vs 1877 contrast into Enquiries 4–5 (pp. 16–23).')}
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
            <h2 class="wb-h1" style="font-size: 13pt;">Why Does Historians’ Debate Over the Second British Empire Remain So Divided?</h2>
          </div>
          <div class="wb-pill-box">26mm Monochrome Margin</div>
        </div>

        <div style="border: 1.2px solid #000000; padding: 5px 8px; margin-bottom: 6px; font-size: 7.4pt; line-height: 1.32;">
          <strong>Synoptic Synthesis Brief:</strong> Use this clean canvas for redrafted paragraphs, DIRT targets, or paired evidence notes linking
          <strong>Naval Power &amp; Portsmouth</strong> (pp. 2–5), <strong>De-industrialisation &amp; 1857</strong> (pp. 6–15), <strong>Africa Partition &amp; Resistance</strong> (pp. 16–19), and <strong>Naoroji vs Curzon</strong> (pp. 20–23).
        </div>

        ${renderRuledLines(29, true)}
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
    unitTitle: 'The Second British Empire, 1783–1914',
    enquiries: configs.map((cfg, idx) => ({
      lessonIndex: idx,
      lessonNum: cfg.lessonNum,
      spreadLabel: `pp. ${cfg.basePage}–${cfg.basePage + 3}`,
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
// MASTER COMPILER (28 PAGES = 7 FOLDED A3 SHEETS)
// ============================================================================
function compileWorkbookHtml() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${UNIT_ID}.json`), 'utf8'));
  const configs = buildLessonConfigs();

  const coverImg1 = getBase64Image('/images/ks3_sbe/sbe_l1_s0_imperial_federation_map_1886.jpg');
  const coverImg2 = getBase64Image('/images/ks3_sbe/sbe_l3_b3_rani_of_jhansi_siege_1858.jpg');

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>Pupil Workbook: The Second British Empire (1783–1914) | The History Revision Hub</title>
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
          28-Page Pupil Enquiry Workbook &bull; 1783–1914
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 21pt; line-height: 1.08; color: #0f284e; margin: 1px 0; font-weight: 900;">
          The Second British Empire
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 9pt; font-style: italic; font-weight: 600; color: #334155;">
          Naval Power, De-industrialisation, 1857, The Scramble for Africa &amp; Imperial Legacy
        </div>
      </div>

      <div style="border: 1.6px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 76mm 1fr; height: 112mm;">
          <div style="border-right: 1.5px solid #0f284e; padding: 5px; background: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; gap: 4px;">
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #0f284e; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1.5px 5px; text-align: center; text-transform: uppercase;">1. Imperial View: Crane Map (1886)</div>
              <img src="${coverImg1}" alt="Walter Crane Imperial Federation Map 1886" style="width: 100%; height: 44mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #0f284e;">
            </div>
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #9a3412; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1.5px 5px; text-align: center; text-transform: uppercase;">2. Resistance: Jhansi Siege (c.1858)</div>
              <img src="${coverImg2}" alt="Rani Lakshmibai leading troops against British forces at Jhansi" style="width: 100%; height: 44mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #9a3412;">
            </div>
          </div>

          <div data-cover-hero-right style="padding: 7px 11px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; min-height: 0; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
                <span style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">Thematic Depth Overview</span>
                <span style="font-size: 7.6pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px;">1783–1914</span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.8pt; font-weight: 900; color: #0f284e; margin: 0 0 4px 0; line-height: 1.12;">
                Workshop of the World, or Age of Extraction?
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10pt; line-height: 1.38; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(unitData.synopsis)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10pt; line-height: 1.38; color: #1e293b; margin: 0;">
                Across five enquiries and a centrefold art comparison (1778 vs 1877), weigh imperial pride against resistance, colonial rule, and lived human experience.
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.5px solid #b91c1c; background: #f8fafc; padding: 4px 7px; font-size: 8pt; line-height: 1.25; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Big Question:</strong> <em>${esc(unitData.enquiry)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.5pt; color: #ffffff; padding: 2.5px 8px; background: #0f284e;">
          <span><strong>Cover Art:</strong> Walter Crane Map (BPL M8682, PD) &bull; Indian Gouache of Rani Lakshmibai (Wellcome p3kph46d, PD)</span>
          <span style="font-weight: 800; color: #bfdbfe;">CLEARED ARCHIVES</span>
        </div>
      </div>

      <div data-cover-checklist-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; border-bottom: 1.2px solid #0f284e;">
              <th style="padding: 4px 8px; text-align: left; font-size: 8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                5 Enquiry Cycles (Cornell + Thinking Lab) &bull; 1783–1914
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
        <strong>Centrefold Art Gallery &amp; Audio Guides (pp. 14–15):</strong> 1778 Imperial Fantasy vs 1877 Bellary Famine &bull;
        <strong>Mind-Map Spine:</strong> pp. 24–25 &bull;
        <strong>Synthesis Notes:</strong> pp. 26–27
      </div>

      ${renderFooterStrip(1, 'The History Revision Hub • Independent Educational Publication (1783–1914)')}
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
    part1KickerRight: 'YEAR 8 &bull; CURRICULUM ANCHORS (1757–1858)',
    part1Heading: 'Naval Supremacy, De-industrialisation of India &amp; The 1857 Rebellion',
    part1CueHint: 'Imperial Mechanisms &amp; Power to the left &bull; Human Cost &amp; Resistance to the right',
    part1ContinueLabel: 'Curriculum Spine Continues to Africa Partition &amp; The Empire Debate (Page 25)',
    part1FooterQuip: 'Second British Empire (1783–1914) • End-of-Unit Synthesis Spine (Part 1).',
    part2KickerRight: 'YEAR 8 &bull; CURRICULUM ANCHORS (1851–1914)',
    part2Heading: 'Scramble for Africa, Railways, Famines, Naoroji &amp; Swadeshi Protest',
    part2CueHint: 'Imperial Claims &amp; Tools to the left &bull; Extraction, Resistance &amp; Verdict to the right',
    part2CompleteLabel: 'Second British Empire Synthesis Spine Complete (1783–1914)',
    part2FooterQuip: 'Compare the promises of imperial rule against lived reality across India and Africa.',
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
    pagePadding: '7mm 7mm',
    spineLeft: [
      { date: '1651–1805', title: 'Navigation Acts &amp; Trafalgar', enq: 'Enq 1', leftCue: '&#9666; Closed trade &amp; gold flow', rightCue: 'Nelson destroys rival fleets &#9656;' },
      { date: '1803–1889', title: 'Portsmouth &amp; HMS Warrior', enq: 'Enq 1', leftCue: '&#9666; Steam block mills &amp; dry docks', rightCue: '1860 ironclad &amp; Two-Power Rule &#9656;' },
      { date: '1721–1765', title: 'Calico Acts &amp; Bengal Diwani', enq: 'Enq 2', leftCue: '&#9666; Indian cloth banned in Britain', rightCue: 'Indian tax buys silk without silver &#9656;' },
      { date: '1813–1840', title: 'Lancashire Mills &amp; Dhaka Ruin', enq: 'Enq 2', leftCue: '&#9666; 70% tariff vs duty-free cloth', rightCue: 'Handloom towns shrink &amp; collapse &#9656;' },
      { date: '1848–1858', title: 'Doctrine of Lapse, 1857 &amp; Raj', enq: 'Enq 3', leftCue: '&#9666; Awadh &amp; Enfield cartridges', rightCue: 'Lakshmibai, Meerut &amp; 1858 Raj &#9656;' },
    ],
    spineRight: [
      { date: '1884–1885', title: 'Berlin Conference &amp; Partition', enq: 'Enq 4', leftCue: '&#9666; 14 Western empires draw lines', rightCue: 'Zero African leaders invited &#9656;' },
      { date: '1884–1898', title: 'Maxim Guns, Quinine &amp; Congo', enq: 'Enq 4', leftCue: '&#9666; Steam gunboats &amp; Omdurman', rightCue: 'Leopold rubber terror &amp; Lobengula &#9656;' },
      { date: '1851–1900', title: 'Crystal Palace &amp; 25,000 Rail Miles', enq: 'Enq 5', leftCue: '&#9666; Exhibition &amp; Koh-i-Noor loot', rightCue: 'Rail lines extract grain &amp; troop speed &#9656;' },
      { date: '1876–1878', title: 'Great Famines &amp; Lytton Policy', enq: 'Enq 5', leftCue: '&#9666; Free-market export dogma', rightCue: 'c.10 million starve beside relief camps &#9656;' },
      { date: '1867–1914', title: 'Naoroji’s Drain &amp; Swadeshi', enq: 'Enq 5', leftCue: '&#9666; First Indian MP proves tax drain', rightCue: '1905 khadi &amp; self-rule demands &#9656;' },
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
    titlePrefix: 'The Second British Empire (1783–1914)',
    lessons: sliceLessons,
  });
}

main().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});
