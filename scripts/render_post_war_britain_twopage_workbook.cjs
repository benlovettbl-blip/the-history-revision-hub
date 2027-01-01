/**
 * scripts/render_post_war_britain_twopage_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Year 9 — Rights, Protest & Post-War Britain (1897–1995)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 20-Page Architecture (5 A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Full-Colour Dual-Perspective Archival Diptych
 *    (1948 First NHS Day + 1911 Women's Suffrage Procession)
 *  - Pages 2–9 (Enquiries 1–4 × 2 Facing Pages):
 *      * Left Verso (pp. 2, 4, 6, 8): Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 on p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + 6-term Key Words Checklist)
 *      * Right Recto (pp. 3, 5, 7, 9 — Fluid Content-First, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3): Open 4-Milestone Causation Web + Open Canvas + 1912 Hunger Strike Medal QR
 *          - Enq 2 (p. 5): Slaying the Five Giants Matrix (Before 1945 vs 1945–48) + Paired Voices + Open Canvas + NHS QR
 *          - Enq 3 (p. 7): Historian Extract Audit (Fryer 1984 vs Patterson 1963) + Open Canvas + Windrush Manifest QR
 *          - Enq 4 (p. 9): 100% Blank d3-geo Britain Outline Map + Split Columns + Paul Stephenson 1963 & Bristol March QR
 *  - Pages 10–11 (Sheet 5 Physical Centrefold — Full Colour):
 *      * 1951 Festival of Britain Cover (Abram Games) vs May 1963 Bristol Student Solidarity March + Audio Tours
 *  - Pages 12–15 (Enquiries 5–6 × 2 Facing Pages):
 *      * Enq 5 (p. 13): Borderless 0–10 Nuclear Anxiety & Protest Living Graph + Paired Voices + York Bunker QR
 *      * Enq 6 (p. 15): Unit Capstone Myth Refutation (4 Myths) + Agency Sort + 1984 Islington Solidarity Rally QR
 *  - Pages 16–17: Shared Extended Enquiry Write-Up Spread (Full-Width Open Lines)
 *  - Page 18: Unexpected Museum Finale (6 genuinely unseen commercial-cleared material-culture objects)
 *  - Page 19: Single Open Unlabelled Extended Response & Class Notes Page
 *  - Page 20: Shared v3 KS3 Editorial Outside Back Cover (6 Home Read-Aloud Story Passport QRs)
 */

const fs = require('fs');
const path = require('path');
const {
  compileCoreKs3Workbook,
  buildCoreKs3Html,
  esc,
} = require('./components/render_core_ks3_workbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

function loadInlineSvg(relPath, heightMm = 58) {
  if (!relPath) return '';
  const clean = String(relPath).replace(/^\/+/, '');
  const abs = path.join(ROOT_DIR, 'public', clean);
  if (!fs.existsSync(abs)) return '';
  const raw = fs.readFileSync(abs, 'utf8').replace(/<\?xml[^>]*\?>\s*/i, '');
  return raw.replace('<svg ', `<svg style="width: 100%; height: ${heightMm}mm; display: block;" `);
}

function renderPwbCustomTaskBody(cfg, r, helpers) {
  const arch = r.archetype;

  // Enq 2 (p. 5): Slaying the Five Giants Before/After Matrix + Paired Voices + Open Canvas
  if (arch === 'five_giants_matrix') {
    const cols = r.columns || ['Beveridge Giant', 'Britain Before 1945', 'Labour’s 1945–48 Welfare Reform'];
    const rows = r.rows || [];
    const voices = r.pairedVoices || [];
    const bs = r.bottomSource || {};
    const prompts = [];
    if (bs.q1Text) prompts.push({ tag: 'Q1', title: bs.q1Title || 'Question 1', text: bs.q1Text });
    if (bs.q2Text) prompts.push({ tag: 'Q2', title: bs.q2Title || 'Question 2', text: bs.q2Text });
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Slaying the Five Giants (Before 1945 vs 1945–48)')}</div>
        <table class="core-table">
          <thead>
            <tr>
              <th style="width: 28mm;">${esc(cols[0])}</th>
              <th>${esc(cols[1])}</th>
              <th>${esc(cols[2])}</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (rw) => `
              <tr>
                <td style="font-weight: 900; font-size: 9.0pt;">${esc(rw.label)}</td>
                <td class="line-cell">${helpers.renderRuledLines(2, false)}</td>
                <td class="line-cell">${helpers.renderRuledLines(2, false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${
        voices.length
          ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 5px; flex-shrink: 0;">
               ${voices
                 .map(
                   (v) => `
                 <div style="border-left: 2.5px solid #000000; padding-left: 7px;">
                   <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase;">${esc(v.label)}</div>
                   <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 700; margin-bottom: 2px;">${esc(v.attribution)}</div>
                   <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.1pt; line-height: 1.32;">${esc(v.quote)}</div>
                 </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }
      ${helpers.renderOpenCanvasPromptBank({
        heading: bs.heading || 'Step 2 • Written Questions',
        accessNote: bs.accessNote || 'Inspect 1948 NHS artefacts on Whiteboard or scan QR',
        prompts,
        qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
        canvasLegendLeft: 'Q',
        initialRows: 4,
      })}`;
  }

  // Enq 4 (p. 9): 100% Blank d3-geo Britain Outline Map + Split Columns + Paul Stephenson 1963 & Open Canvas
  if (arch === 'd3_geo_significance_matrix') {
    const svgMarkup = loadInlineSvg(
      r.svg_url || '/images/post_war_britain/maps/pwb_enq4_bristol_westminster_mono.svg',
      60,
    );
    const splitCols = r.splitColumns || [];
    const bs = r.bottomSource || {};
    const prompts = [];
    if (bs.q1Text) prompts.push({ tag: 'Q1', title: bs.q1Title || 'Question 1', text: bs.q1Text });
    if (bs.q2Text) prompts.push({ tag: 'Q2', title: bs.q2Title || 'Question 2', text: bs.q2Text });
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.mapTitle || 'Step 1 • Blank Britain Outline Map')}</div>
        <div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 3px;">${esc(r.mapPrompt || '')}</div>
        <div style="display: grid; grid-template-columns: 92mm 1fr; gap: 10px; align-items: start;">
          <div>${svgMarkup}</div>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${splitCols
              .map(
                (sc) => `
              <div style="border-left: 2.2px solid #000000; padding-left: 7px;">
                <div data-pupil-text="true" style="font-size: 9.1pt; font-weight: 900;">${esc(sc.heading)}</div>
                <div data-pupil-text="true" class="core-pupil-copy" style="margin-top: 1px;">${esc(sc.prompt)}</div>
                ${helpers.renderRuledLines(2, false)}
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
      ${helpers.renderOpenCanvasPromptBank({
        heading: bs.heading || 'Step 2 • Written Questions',
        accessNote: bs.accessNote || 'Inspect photo on Whiteboard or scan QR',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts,
        qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
        canvasLegendLeft: 'Q',
        initialRows: 4,
      })}`;
  }

  // Enq 5 (p. 13): Borderless 0–10 Nuclear Anxiety & Protest Living Graph + Paired Voices + Open Canvas
  if (arch === 'living_graph') {
    const events = r.events || [];
    const xStart = 64;
    const xEnd = 468;
    const xStep = events.length > 1 ? (xEnd - xStart) / (events.length - 1) : 80;
    const yRows = [18, 40, 62, 84, 106, 128];
    const yLabels = ['10', '8', '6', '4', '2', '0'];
    const voices = r.pairedVoices || [];
    const bs = r.bottomSource || {};
    const prompts = [];
    if (bs.q1Text) prompts.push({ tag: 'Q1', title: bs.q1Title || 'Question 1', text: bs.q1Text });
    if (bs.q2Text) prompts.push({ tag: 'Q2', title: bs.q2Title || 'Question 2', text: bs.q2Text });
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Nuclear Anxiety & Protest Graph (Plot 0–10)')}</div>
        <svg viewBox="0 0 500 168" style="width: 100%; height: 50mm; display: block;">
          ${yRows
            .map(
              (y, i) => `
            <line x1="34" y1="${y}" x2="488" y2="${y}" stroke="${i === 5 ? '#000000' : '#cbd5e1'}" stroke-width="${i === 5 ? '1.5' : '0.9'}"/>
            <text x="27" y="${y + 3.5}" text-anchor="end" font-family="Inter, sans-serif" font-size="9.0" font-weight="800" fill="#000000">${yLabels[i]}</text>`,
            )
            .join('')}
          <line x1="34" y1="10" x2="34" y2="128" stroke="#000000" stroke-width="1.5"/>
          <text x="10" y="70" text-anchor="middle" transform="rotate(-90 10 70)" font-family="Inter, sans-serif" font-size="8.2" font-weight="900" fill="#000000">${esc(r.yAxisTitle || 'ANXIETY & PROTEST (0–10)')}</text>
          ${events
            .map((ev, idx) => {
              const cx = xStart + idx * xStep;
              const parts = String(ev.label || '').split('\n');
              return `
              <line x1="${cx}" y1="14" x2="${cx}" y2="128" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2.5"/>
              <circle cx="${cx}" cy="128" r="2.6" fill="#000000"/>
              <text x="${cx}" y="142" text-anchor="middle" font-family="Inter, sans-serif" font-size="8.4" font-weight="900" fill="#000000">${esc(ev.stage)}</text>
              <text x="${cx}" y="153" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.9" font-weight="700" fill="#000000">${esc(parts[0] || '')}</text>
              ${parts[1] ? `<text x="${cx}" y="163" text-anchor="middle" font-family="Inter, sans-serif" font-size="7.9" font-weight="700" fill="#000000">${esc(parts[1])}</text>` : ''}`;
            })
            .join('')}
        </svg>
      </div>
      ${
        voices.length
          ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 4px; flex-shrink: 0;">
               ${voices
                 .map(
                   (v) => `
                 <div style="border-left: 2.5px solid #000000; padding-left: 7px;">
                   <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase;">${esc(v.label)}</div>
                   <div data-pupil-text="true" style="font-size: 9.0pt; font-weight: 700; margin-bottom: 2px;">${esc(v.attribution)}</div>
                   <div data-pupil-text="true" class="core-extract-lora" style="font-size: 9.0pt; line-height: 1.3;">${esc(v.quote)}</div>
                 </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }
      ${helpers.renderOpenCanvasPromptBank({
        heading: bs.heading || 'Step 2 • Written Questions',
        accessNote: bs.accessNote || 'Inspect York Bunker on Whiteboard or scan QR',
        prompts,
        qr: { url: bs.url, tourId: bs.tourId, sourceLetter: bs.sourceLetter, qrLabel: bs.qrLabel },
        canvasLegendLeft: 'Q',
        initialRows: 4,
      })}`;
  }

  // Enq 1 (chronological_causal_web), Enq 2 (centrepiece_source_halo),
  // Enq 3 (historian_extract_audit), and Enq 6 (myth_refutation)
  // render natively via shared Core KS3 Edition v2 engine.
  return '';
}

const PWB_CONFIG = {
  unitId: 'post_war_britain',
  totalPages: 20,
  dateRange: '1897–1995',
  unitTitle: 'Rights, Protest & Post-War Britain',
  subtitle: 'Suffrage, Welfare State, Windrush Pioneers, Bristol Boycott, CND & Equality Struggles',
  versoKickerMeta: 'Key Stage 3 History • Rights, Protest & Post-War Britain (1897–1995)',
  overviewHeading: 'Parliament Above or Protest Below?',
  secondOverviewPara:
    'Trace how ordinary citizens and Westminster reformers reshaped voting, healthcare, racial equality, nuclear protest, and civil rights across twentieth-century Britain.',
  versoNoteRows: 23,
  showSharedWriteUpWithMuseum: true,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,
  getLessonBasePage: (idx) => [2, 4, 6, 8, 12, 14][idx],

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Free NHS Launch (July 1948)',
      imagePath: '/images/bevan_first_day_nhs_1948.jpg',
      alt: 'Aneurin Bevan with First NHS Patient Sylvia Diggory at Park Hospital (5 July 1948)',
      pos: 'center center',
    },
    right: {
      badge: '2. Suffrage Procession (1911)',
      imagePath: '/images/upgraded/ks3-modern/pwb_l1_banner_suffragette_procession_1911.jpg',
      alt: "Women's Coronation Suffrage Procession Through London (17 June 1911)",
      pos: 'center 25%',
    },
    creditLine: 'Bevan & Sylvia Diggory (5 July 1948, Archive PD) • Women’s Suffrage Procession (17 June 1911, LSE PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] NUWSS',
      note: '1897 Fawcett unites 17 groups → 50k peaceful members',
    },
    {
      cue: 'Lawful methods?',
      note: 'Petitions, calm rallies, leaflets + polite MP lobbying',
    },
    {
      cue: 'MPs’ barrier?',
      note: 'MPs praised mothers yet barred women from national votes',
    },
  ],

  centrefold: {
    afterLessonIndex: 4,
    coverDirectoryTitle: 'Centrefold Visual Gallery & Audio Tours: 1951 vs 1963 Bristol',
    coverDirectorySub: 'Look → Listen (Audio Tours A & B) → Compare post-war state optimism against street civil rights.',
    left: {
      pageNum: 10,
      lessonNum: 2,
      kicker: 'Sheet 5 Centrefold (Left) • Visual A: May 1951 • Post-War Civic Optimism',
      heading: 'Look → Listen → Annotate: Festival of Britain Cover (1951)',
      imagePath: '/images/post_war_britain_cover.jpg',
      imageAlt: 'Official Festival of Britain 1951 South Bank Guide Cover by Abram Games',
      captionHtml:
        '<strong>Abram Games / HMSO</strong>, <em>Official Guide: Festival of Britain South Bank Exhibition</em> (May 1951, Crown Copyright Expired, PD)',
      clues: [
        { title: 'Clue 1 (Four-Point Star)', detail: 'Circle the bold compass star at the centre — what future does it signal?' },
        { title: 'Clue 2 (Top Helmet)', detail: 'Examine the classical figure crowning the emblem — why look to the past?' },
        { title: 'Clue 3 (Bright Bunting)', detail: 'Spot the festival flags across the base — what mood do the colours create?' },
      ],
      tourId: 'pwb_cf_festival_britain_1951',
      tourLabel: 'A',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Festival of Britain (1951)',
      contextHeading: 'Archival Context (1951)',
      contextHtml:
        'Published in May 1951 for the South Bank Exhibition in London, six years after the end of the Second World War.',
      prompt1: 'Step 2 Notes (Visual A • 1951): What story of post-war Britain did this cover want visitors to believe in 1951?',
      prompt2: 'Step 3A • Hidden Silences: Which everyday realities of post-war Britain are left outside Abram Games’s bright frame?',
      footerQuip: 'Physical Centrefold (Left) • Pair directly with the May 1963 Bristol Student March on facing Page 11.',
    },
    right: {
      pageNum: 11,
      lessonNum: 4,
      kicker: 'Sheet 5 Centrefold (Right) • Visual B: May 1963 • Street Protest',
      heading: 'Look → Listen → Compare: Bristol Boycott March (May 1963)',
      imagePath: '/images/post_war_britain/bristol_bus_boycott_student_march_1963.jpg',
      imageAlt: 'University of Bristol Student Solidarity March Supporting the Bus Boycott (May 1963)',
      captionHtml:
        '<strong>Bristol Archives</strong>, <em>University Students Marching in Support of the Bristol Bus Boycott</em> (May 1963, Verified PD Archive)',
      clues: [
        { title: 'Clue 1 (Hand-Painted Banner)', detail: 'Read the tall placard lifted above the crowd — what exact policy is challenged?' },
        { title: 'Clue 2 (Front Row)', detail: 'Look closely at the marchers at the front — who is walking side by side?' },
        { title: 'Clue 3 (Street Scene)', detail: 'Observe the marchers’ dress, expressions, and surroundings — what impression does this create?' },
      ],
      tourId: 'pwb_cf_bristol_march_1963',
      tourLabel: 'B',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Bristol March (1963)',
      contextHeading: 'Archival Context (1963)',
      contextHtml:
        'Photographed in central Bristol in May 1963 during a four-month public campaign against the Bristol Omnibus Company’s hiring policy.',
      prompt1: 'Step 2 Notes (Photo B • 1963): Using the placards and marchers in this photograph, how did protesters try to win public support?',
      prompt2: 'Step 3B • Centrefold Compare (1951 vs 1963): What contrasting stories of post-war Britain do Visual A (p. 10) and Photo B (p. 11) tell?',
      prompt2Hint: 'Compare: Who made each image? • What message is shown? • Whose experience is missing?',
      footerQuip: 'Physical Centrefold (Right) • Carry this 1951 vs 1963 tension into Enquiries 5–6 (pp. 12–15).',
    },
  },

  customTaskBody: renderPwbCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • 1897–1995',
    anchorDates: [
      { date: 'Feb 1918', event: '8.4m women aged over 30 win the parliamentary vote in the final year of WWI' },
      { date: '5 July 1948', event: 'Bevan opens the free NHS two weeks after Empire Windrush docks' },
      { date: 'Apr–Aug 1963', event: 'Bristol Bus Boycott breaks colour bar; sparks 1965 & 1968 Acts' },
      { date: '1968–1970', event: '187 Ford Dagenham women strike, winning Castle’s Equal Pay Act' },
      { date: '1972 & 1984', event: 'First UK Pride march claims open streets; LGSM backs pit villages' },
      { date: 'Nov 1995', event: 'DAN bus blockades win the Disability Discrimination Act 1995' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(PWB_CONFIG);
}

async function compilePostWarBritainWorkbook() {
  return compileCoreKs3Workbook(PWB_CONFIG);
}

if (require.main === module) {
  compilePostWarBritainWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compilePostWarBritainWorkbook,
  compileWorkbookHtml,
};
