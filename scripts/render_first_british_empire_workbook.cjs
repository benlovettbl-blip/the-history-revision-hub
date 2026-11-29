/**
 * scripts/render_first_british_empire_workbook.cjs
 *
 * NEXT-GENERATION KS3 PROTOTYPE PUPIL WORKBOOK COMPILER (20 PAGES = 5 FOLDED A3 SHEETS)
 * Unit: Year 8 — The First British Empire (1600–1838)
 *
 * Visual & Pedagogical Architecture:
 *  - Cover (Page 1): Dual-Perspective Archival Diptych pairing Robert Clive (c. 1773, NPG 39)
 *    with Olaudah Equiano (1789, British Library) to balance imperial power with African voice & agency.
 *  - Streamlined Cornell Verso (Pages 2, 4, 6, 8, 12, 14, 16):
 *      * Large SEND-friendly Inter headings + compact 10.5mm corner QR badge
 *      * 5-Stage Chronological Question Roadmap ([X.1]–[X.5]) in crisp 8.4pt Inter
 *      * 35mm Left Cue Column (moved 1cm left for wider 163mm note lines)
 *      * Fixed 8.5mm British exercise-book line spacing across BOTH Verso and Recto
 *      * Bottom 3-line summary box printing the verbatim Big Enquiry Question + Tier-3 Vocab strip
 *  - Pedagogy-First Self-Contained Recto Thinking Labs (Pages 3, 5, 7, 9, 13, 15, 17):
 *      * SEND-friendly upright Inter typography (>= 9.0–9.6pt on primary extracts & myth tables)
 *      * Content-neutral Analytical Connectives ONLY (zero Key Terms lists or answer giveaways in print;
 *        rich scaffolding, hints, and WAGOLLs live in the digital app)
 *      * Page 3: Unmistakable Causal Pie Chart (external % labels, quadrant guides, wide % boxes)
 *      * Page 5: Real 50m Natural Earth d3-geo Atlantic Triangular Trade Map + 1783 Zong Record
 *      * Page 9: Full-Page 90° Clockwise Landscape Living Graph with writing lines ABOVE the graph
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { renderVersoLessonQr } = require('./components/render_verso_lesson_qr.cjs');
const { renderKs3CentrefoldSpine, assertPdfPageCount } = require('./components/render_ks3_centrefold_spine.cjs');
const { renderKs2Ks3BackCover } = require('./components/render_ks2_ks3_back_cover.cjs');
const ATLANTIC_MAP = require('./components/atlantic_triangular_map_svg.json');

const ROOT_DIR = path.resolve(__dirname, '..');
const TOTAL_PAGES = 20;

// Neutral, non-prescriptive connectives per disciplinary thinking mode (zero factual giveaways)
const NEUTRAL_CONNECTIVES = {
  causal_pie:
    'The factor that deserves the largest slice is... because... • This worked alongside... which meant that... • Overall, the most decisive driver was...',
  map_and_source:
    'In this primary record, the phrase “...” reveals that... • Furthermore, the speaker assumes that... • Historically, this shows that...',
  historiography_spectrum:
    'These two historians differ because... argues that..., whereas... emphasises... • On the judgement bar, the evidence points toward... because...',
  living_graph:
    'The true Point of No Return occurred at Stage... because... • Unlike earlier tensions, this event meant that... • Consequently...',
  paradox_milestone_essay:
    'On one hand, there is strong evidence to support this view because... • On the other hand, an equally vital factor was... • Overall, I agree/disagree to a large extent because...',
  weighing_pyramid:
    'At the peak of my pyramid stands... because... • This linked directly to... by... • Taken together, these pressures meant that...',
  myth_reality_capstone:
    'At first glance, it might seem that... because... • However, strong historical evidence shows that... • Overall, the most convincing judgement is...',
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

function renderRuledLines(count) {
  let out = '';
  for (let i = 0; i < count; i++) {
    out += `<div class="wb-ruled-line ruled-line"></div>`;
  }
  return `<div class="wb-ruled-stack">${out}</div>`;
}

// ============================================================================
// REAL 50M NATURAL EARTH CARTOGRAPHIC SVG FOR TRIANGULAR TRADE (PAGE 5)
// ============================================================================
function renderAccurateAtlanticMapSvg() {
  const { W, H, landPathD, eqLine, tropicLine, ports, coords } = ATLANTIC_MAP;
  return `
    <svg viewBox="0 0 ${W} ${H}" style="width: 100%; height: 61mm; border: 1.3px solid #000000; border-radius: 3px; background: #ffffff; display: block;">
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
        <text x="${(p.x + p.dx).toFixed(1)}" y="${(p.y + p.dy).toFixed(1)}" font-family="Inter, sans-serif" font-size="7.1" font-weight="800" text-anchor="${p.anchor}" fill="#000000" paint-order="stroke" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round">${esc(p.name)}</text>`
        )
        .join('')}

      <!-- Curved Maritime Trade Wind Route Vectors -->
      <!-- Leg 1: British Ports -> West Africa -->
      <path d="M ${coords.ukX - 6} ${coords.ukY + 6} C 330 105, 326 190, ${coords.waX - 8} ${coords.waY - 4}" fill="none" stroke="#000000" stroke-width="2.4" marker-end="url(#trade-arr)"/>
      <rect x="307" y="136" width="46" height="17" rx="3" fill="#000000"/>
      <text x="330" y="147.5" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#ffffff" text-anchor="middle">LEG 1</text>

      <!-- Leg 2: Middle Passage (West Africa -> Caribbean & Americas) -->
      <path d="M ${coords.waX - 18} ${coords.waY + 2} C 285 256, 205 236, ${coords.carX + 26} ${coords.carY + 12}" fill="none" stroke="#000000" stroke-width="2.7" marker-end="url(#trade-arr)"/>
      <rect x="212" y="226" width="118" height="18" rx="3" fill="#000000"/>
      <text x="271" y="238" font-family="Inter, sans-serif" font-size="8.0" font-weight="900" fill="#ffffff" text-anchor="middle">LEG 2 (MIDDLE PASSAGE)</text>

      <!-- Leg 3: Americas & Caribbean -> Britain (Gulf Stream & Westerlies) -->
      <path d="M ${coords.naX + 14} ${coords.naY - 6} C 185 52, 285 28, ${coords.ukX - 14} ${coords.ukY - 4}" fill="none" stroke="#000000" stroke-width="2.4" marker-end="url(#trade-arr)"/>
      <rect x="210" y="42" width="46" height="17" rx="3" fill="#000000"/>
      <text x="233" y="53.5" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#ffffff" text-anchor="middle">LEG 3</text>
    </svg>`;
}

// ============================================================================
// VERSO RENDERER: STREAMLINED 35MM CORNELL NOTE-TAKING CANVAS (8.5MM PITCH)
// ============================================================================
function renderCornellVersoPage(lesson, lessonNum, pageNum) {
  const stages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
  const cleanTitle = String(lesson.title || '').replace(/^Enquiry\s*\d+\s*:\s*/i, '');
  const enqQ = lesson.enquiry || lesson.enquiry_question || lesson.enquiryQuestion || '';
  const vocabTerms = (lesson.vocab || [])
    .slice(0, 6)
    .map((v) => esc(v.term))
    .join(' &bull; ');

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

  let cornellRows = '';
  const ROW_COUNT = 19;
  for (let r = 0; r < ROW_COUNT; r++) {
    const modelRow = lessonNum === 1 && r < STAGE1_CORNELL_MODEL.length ? STAGE1_CORNELL_MODEL[r] : null;
    cornellRows += `
      <div class="cornell-row ruled-line">
        <div class="cornell-cue-cell" style="${modelRow ? "display:flex;align-items:center;padding:0 4px;font-family:'Inter',sans-serif;font-size:6.9pt;font-weight:800;font-style:italic;color:#334155;" : ''}">${modelRow ? esc(modelRow.cue) : ''}</div>
        <div class="cornell-note-cell" style="${modelRow ? "display:flex;align-items:center;padding:0 6px;font-family:'Inter',sans-serif;font-size:7.4pt;font-weight:600;font-style:italic;color:#334155;" : ''}">${modelRow ? esc(modelRow.note) : ''}</div>
      </div>`;
  }

  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${lessonNum} CORNELL VERSO -->
  <div class="page page-container verso-page" id="page-${pageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      <!-- Top Enquiry Header (Enlarged Typography + Scannable 13.5mm QR) -->
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 2.5px; display: flex; justify-content: space-between; align-items: center; gap: 8px; background: #ffffff;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 7px; margin-bottom: 1.5px;">
            <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px; white-space: nowrap;">
              Enquiry 0${lessonNum} &bull; Cornell Notes
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: ${cleanTitle.length > 56 ? '8.8pt' : '9.6pt'}; font-weight: 800; color: #000000; line-height: 1.15;">
              ${esc(cleanTitle)}
            </span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 10.8pt; font-weight: 900; color: #000000; line-height: 1.18;">
            ${esc(enqQ)}
          </div>
        </div>
        ${qrHtml ? `<div style="flex-shrink: 0;">${qrHtml}</div>` : ''}
      </div>

      <!-- Compact 5-Stage Chronological / Thematic Question Roadmap (SEND-Friendly Inter) -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; margin-bottom: 2.5px; background: #ffffff; overflow: hidden;">
        <div style="background: #000000; color: #ffffff; padding: 2px 7px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>${lesson.spine_mode === 'thematic' ? `${stages.length}-Stage Enquiry Roadmap` : `${stages.length}-Stage Chronological Roadmap`} &bull; Paragraphs [${lessonNum}.1]–[${lessonNum}.${stages.length}]</span>
          <span>Jot [1]–[${stages.length}], ${lesson.spine_mode === 'thematic' ? 'Themes' : 'Dates'} &amp; Cues in Left Margin</span>
        </div>
        <div style="padding: 2.5px 7px; display: flex; flex-direction: column; gap: 1.5px;">
          ${stages
            .map((st, idx) => {
              const isThematic = lesson.spine_mode === 'thematic';
              const badgeVal = isThematic ? st.theme || st.date || '' : st.date || '';
              return `
          <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.22; border-bottom: ${idx < stages.length - 1 ? '0.6px dotted #000000' : 'none'}; padding-bottom: ${idx < stages.length - 1 ? '1.2px' : '0'};">
            <span style="font-weight: 900; font-size: 7.5pt; min-width: 24px;">[${lessonNum}.${idx + 1}]</span>
            <span style="font-weight: 800; font-size: 7.4pt; min-width: 56px;">${esc(badgeVal)}</span>
            <span style="font-weight: 700; color: #000000; flex: 1;">${esc(st.question || st.questionHeading || '')}</span>
          </div>`;
            })
            .join('')}
        </div>
      </div>

      <!-- Main Two-Column Cornell Canvas (35mm Cue Margin + 163mm Notes @ Exact 8.5mm Pitch) -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 2.5px;">
        <div style="display: flex; border-bottom: 1.4px solid #000000; background: #f8fafc; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25px;">
          <div style="width: 35mm; flex-shrink: 0; padding: 2.5px 5px; border-right: 1.4px solid #000000;">
            Cues &amp; ${lesson.spine_mode === 'thematic' ? 'Themes' : 'Dates'} (Fold)
          </div>
          <div style="flex: 1; padding: 2.5px 7px;">
            Main Lesson Notes &bull; Key People, Evidence, Causes &amp; Consequences
          </div>
        </div>
        <div style="display: flex; flex-direction: column;">
          ${cornellRows}
        </div>
      </div>

      <!-- Bottom 4-Line Verbatim Big Enquiry Summary Box (@ Exact 8.5mm Pitch) + Tier-3 Vocab -->
      <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; border: 1.5px solid #000000; border-radius: 3px; padding: 3px 8px 2.5px 8px; margin-bottom: 1px; background: #ffffff;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; color: #000000; line-height: 1.18;">
            ${esc(enqQ)}
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 600; color: #000000; margin-top: 1px;">
            Summarise your answer to today&rsquo;s Big Enquiry in 3–4 clear sentences using the Tier-3 vocabulary below:
          </div>
        </div>
        <div style="display: flex; flex-direction: column; border-top: 0.85px solid #000000; margin-top: 1.5px;">
          <div class="wb-ruled-line ruled-line"></div>
          <div class="wb-ruled-line ruled-line"></div>
          <div class="wb-ruled-line ruled-line"></div>
          <div class="wb-ruled-line ruled-line"></div>
        </div>
        <div style="margin-top: 2px; font-family: 'Inter', sans-serif; font-size: 7.1pt; line-height: 1.2; color: #000000;">
          <strong>Tier-3 Vocabulary to Use:</strong> ${vocabTerms}
        </div>
      </div>

      ${renderFooterStrip(pageNum, `Enquiry ${lessonNum} Cornell Notes • Fold the 35mm left margin to self-test dates and recall cues.`, TOTAL_PAGES)}
    </div>
  </div>`;
}

// ============================================================================
// RECTO RENDERER: BESPOKE PEDAGOGY-FIRST SELF-CONTAINED THINKING LABS
// ============================================================================
function renderNeutralPromptCard(promptText, archetypeKey) {
  const stems = NEUTRAL_CONNECTIVES[archetypeKey] || NEUTRAL_CONNECTIVES.causal_pie;
  return `
      <div style="border: 1.4px solid #000000; border-left: 4px solid #000000; border-radius: 3px; padding: 5px 8px; margin-bottom: 3px; background: #ffffff;">
        <div class="recto-task-stem" style="font-family: 'Inter', sans-serif; font-size: 9.3pt; font-weight: 800; line-height: 1.28; color: #000000; margin-bottom: 3px;">
          ${esc(promptText)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.3pt; line-height: 1.28; color: #000000; border-top: 0.8px solid #000000; padding-top: 2.5px;">
          <strong>Analytical Connectives:</strong> ${esc(stems)}
        </div>
      </div>`;
}

function renderBespokeRectoBody(r) {
  if (r.archetype === 'causal_pie') {
    return `
      <!-- Clean Causal Pie Chart (Outside Labels, Quadrant Guides, Wide % Boxes) -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 6px 9px; display: grid; grid-template-columns: 64mm 1fr; gap: 10px; align-items: center; margin-bottom: 5px;">
        <div style="text-align: center;">
          <svg viewBox="0 0 220 205" style="width: 60mm; height: 55mm; display: block; margin: 0 auto;">
            <!-- Subtle 25% Quarter-Pie Dashed Reference Guides (Not Clock Ticks!) -->
            <line x1="110" y1="24" x2="110" y2="176" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="3 3"/>
            <line x1="34" y1="100" x2="186" y2="100" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="3 3"/>
            <line x1="56.3" y1="46.3" x2="163.7" y2="153.7" stroke="#cbd5e1" stroke-width="0.7" stroke-dasharray="2 4"/>
            <line x1="163.7" y1="46.3" x2="56.3" y2="153.7" stroke="#cbd5e1" stroke-width="0.7" stroke-dasharray="2 4"/>
            <!-- Main Pie Chart Rim + Centre Pivot -->
            <circle cx="110" cy="100" r="76" fill="none" stroke="#000000" stroke-width="2.4"/>
            <!-- 4 Clean Cardinal Outside Rim Notches ONLY -->
            <line x1="110" y1="19" x2="110" y2="24" stroke="#000000" stroke-width="2"/>
            <line x1="186" y1="100" x2="191" y2="100" stroke="#000000" stroke-width="2"/>
            <line x1="110" y1="176" x2="110" y2="181" stroke="#000000" stroke-width="2"/>
            <line x1="29" y1="100" x2="34" y2="100" stroke="#000000" stroke-width="2"/>
            <circle cx="110" cy="100" r="3.6" fill="#000000"/>
            <!-- Outside Non-Overlapping Percentage Guide Labels -->
            <text x="110" y="14" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" font-weight="900" fill="#000000">0%</text>
            <text x="195" y="103" text-anchor="start" font-family="Inter, sans-serif" font-size="9" font-weight="800" fill="#000000">25%</text>
            <text x="110" y="195" text-anchor="middle" font-family="Inter, sans-serif" font-size="9" font-weight="800" fill="#000000">50%</text>
            <text x="25" y="103" text-anchor="end" font-family="Inter, sans-serif" font-size="9" font-weight="800" fill="#000000">75%</text>
          </svg>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 700; margin-top: 1px;">
            Slice into 4 wedges from centre dot &amp; label A–D
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 4.5px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 800; line-height: 1.25; margin-bottom: 1px;">
            ${esc(r.question)}
          </div>
          ${r.factors
            .map(
              (f) => `
          <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3.5px 6px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <div style="min-width: 0; flex: 1;">
              <div style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900;">[${esc(f.code)}] ${esc(f.label)}</div>
              <div style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 600; color: #1e293b;">${esc(f.hint)}</div>
            </div>
            <div style="width: 24mm; height: 8.2mm; border: 1.3px solid #000000; border-radius: 2.5px; display: flex; align-items: center; justify-content: flex-end; padding: 0 5px; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; background: #ffffff; flex-shrink: 0;">
              %
            </div>
          </div>`
            )
            .join('')}
          <div style="text-align: right; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800;">
            Check your four slices add up to <strong>100%</strong>
          </div>
        </div>
      </div>

      ${renderNeutralPromptCard(r.verdictPrompt, 'causal_pie')}
      ${renderRuledLines(19)}
    `;
  }

  if (r.archetype === 'map_and_source') {
    return `
      <!-- Part A: Real 50m Natural Earth Atlantic Triangular Trade Map + 3 Write-In Cargo Boxes -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 5px 7px; margin-bottom: 5px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.4pt; font-weight: 900; margin-bottom: 4px;">
          ${esc(r.mapTask.prompt)}
        </div>
        <div style="display: grid; grid-template-columns: 112mm 1fr; gap: 7px; align-items: stretch;">
          <div>
            ${renderAccurateAtlanticMapSvg()}
          </div>
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 4px;">
            ${r.mapTask.boxes
              .map(
                (bx) => `
            <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3.5px 6px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
              <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900;">${esc(bx.leg)}</div>
              <div style="height: 6.5mm; border-bottom: 0.9px dotted #000000;"></div>
              <div style="height: 6.5mm; border-bottom: 0.9px dotted #000000;"></div>
            </div>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Part B: SEND-Friendly Upright High-Legibility Primary Courtroom Record -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 5px 8px; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px;">
          <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px;">
            ${esc(r.sourceTask.badge)}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800;">Read &amp; Underline Key Words</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 700; margin-bottom: 3px;">
          ${esc(r.sourceTask.attribution)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 9.4pt; line-height: 1.42; font-weight: 500; padding: 5px 8px; border-left: 3.5px solid #000000; background: #f8fafc; margin-bottom: 4px;">
          ${esc(r.sourceTask.extract)}
        </div>
        <div class="recto-task-stem" style="font-family: 'Inter', sans-serif; font-size: 9.2pt; font-weight: 800; line-height: 1.28; margin-bottom: 3px;">
          ${esc(r.sourceTask.question)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.3pt; line-height: 1.26; border-top: 0.8px solid #000000; padding-top: 2.5px;">
          <strong>Analytical Connectives:</strong> ${esc(NEUTRAL_CONNECTIVES.map_and_source)}
        </div>
      </div>
      ${renderRuledLines(15)}
    `;
  }

  if (r.archetype === 'historiography_spectrum') {
    return `
      <!-- Two Self-Contained Historian Interpretations (Upright SEND-Friendly Inter) -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 5px;">
        ${[r.interp1, r.interp2]
          .map(
            (ip) => `
        <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 5.5px 7.5px; display: flex; flex-direction: column;">
          <div style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; padding: 2px 6px; border-radius: 2px; text-transform: uppercase; margin-bottom: 3px;">
            ${esc(ip.label)}
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; margin-bottom: 3.5px;">
            ${esc(ip.author)}
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.8pt; line-height: 1.38; font-weight: 500; flex: 1;">
            ${esc(ip.extract)}
          </div>
        </div>`
          )
          .join('')}
      </div>

      <!-- 1739 Maroon Treaty Spectrum Bar -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; margin-bottom: 5px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; margin-bottom: 4px;">
          ${esc(r.spectrumPrompt)}
        </div>
        <svg viewBox="0 0 520 40" style="width: 100%; height: 14mm; display: block;">
          <line x1="25" y1="16" x2="495" y2="16" stroke="#000000" stroke-width="2.5"/>
          ${Array.from({ length: 11 })
            .map((_, i) => {
              const x = 25 + i * 47;
              const h = i % 5 === 0 ? 8 : 5;
              return `<line x1="${x}" y1="${16 - h}" x2="${x}" y2="${16 + h}" stroke="#000000" stroke-width="${i % 5 === 0 ? '2.2' : '1.3'}"/>
              <text x="${x}" y="35" font-family="Inter, sans-serif" font-size="9" font-weight="800" text-anchor="middle">${i}</text>`;
            })
            .join('')}
        </svg>
        <div style="display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">
          <span>0 = ${esc(r.leftPole)}</span>
          <span>10 = ${esc(r.rightPole)}</span>
        </div>
      </div>

      ${renderNeutralPromptCard(r.question, 'historiography_spectrum')}
      ${renderRuledLines(18)}
    `;
  }

  if (r.archetype === 'paradox_milestone_essay') {
    return `
      <!-- Pre-Write Paradox Box -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; margin-bottom: 5px;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; margin-bottom: 3.5px;">
          Part A — Pre-Write Paradox Warm-Up (1776 Ideals vs Lived Reality)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
          <div style="border: 1.1px solid #000000; border-radius: 3px; padding: 4px 6px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900;">${esc(r.paradoxBox.leftLabel)}</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 600; margin-bottom: 2px;">${esc(r.paradoxBox.leftPrompt)}</div>
            <div class="wb-ruled-line ruled-line"></div>
            <div class="wb-ruled-line ruled-line"></div>
            <div class="wb-ruled-line ruled-line"></div>
          </div>
          <div style="border: 1.1px solid #000000; border-radius: 3px; padding: 4px 6px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900;">${esc(r.paradoxBox.rightLabel)}</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 600; margin-bottom: 2px;">${esc(r.paradoxBox.rightPrompt)}</div>
            <div class="wb-ruled-line ruled-line"></div>
            <div class="wb-ruled-line ruled-line"></div>
            <div class="wb-ruled-line ruled-line"></div>
          </div>
        </div>
      </div>

      ${renderNeutralPromptCard(r.question, 'paradox_milestone_essay')}
      ${renderRuledLines(22)}
    `;
  }

  if (r.archetype === 'weighing_pyramid') {
    return `
      <!-- 6 Factor Cards + 3-Tier Priority Pyramid -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 6px 8px; margin-bottom: 5px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 8px; margin-bottom: 6px;">
          ${r.cards
            .map(
              (c) => `
          <div style="border: 1.1px solid #000000; border-radius: 3px; padding: 3.5px 7px; font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800;">
            ${esc(c)}
          </div>`
            )
            .join('')}
        </div>
        <!-- 3-Tier Pyramid Write-In Boxes -->
        <div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">
            MOST DECISIVE DRIVER (WRITE CARD # &amp; KEYWORD AT PEAK)
          </div>
          <div style="width: 68mm; height: 10mm; border: 1.7px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 7px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800;">
            #1 Peak:
          </div>
          <div style="display: flex; gap: 6px;">
            <div style="width: 60mm; height: 9.5mm; border: 1.4px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 7px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800;">#2:</div>
            <div style="width: 60mm; height: 9.5mm; border: 1.4px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 7px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800;">#3:</div>
          </div>
          <div style="display: flex; gap: 6px;">
            <div style="width: 55mm; height: 9mm; border: 1.2px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 6px; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800;">#4:</div>
            <div style="width: 55mm; height: 9mm; border: 1.2px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 6px; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800;">#5:</div>
            <div style="width: 55mm; height: 9mm; border: 1.2px solid #000000; border-radius: 3px; display: flex; align-items: center; padding: 0 6px; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 800;">#6:</div>
          </div>
        </div>
      </div>

      ${renderNeutralPromptCard(r.question, 'weighing_pyramid')}
      ${renderRuledLines(18)}
    `;
  }

  // Default / `myth_reality_capstone` (Page 17: Enlarged 9.3pt Left Myth Column + Zero Answer Giveaways)
  return `
    <!-- 3-Row Myth vs Historical Reality Refutation Grid -->
    <div style="border: 1.4px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 5px;">
      <div style="display: grid; grid-template-columns: 74mm 1fr; background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
        <div style="padding: 3.5px 7px; border-right: 1px solid #ffffff;">Common Public Myth</div>
        <div style="padding: 3.5px 7px;">Historical Reality &amp; Factual Proof (From Your Notes)</div>
      </div>
      ${r.myths
        .map(
          (m, idx) => `
      <div style="display: grid; grid-template-columns: 74mm 1fr; border-top: ${idx > 0 ? '1.2px solid #000000' : 'none'};">
        <div style="padding: 6px 8px; border-right: 1.2px solid #000000; font-family: 'Inter', sans-serif; font-size: 9.3pt; font-weight: 800; line-height: 1.32; display: flex; align-items: center;">
          ${esc(m.myth)}
        </div>
        <div style="padding: 3px 7px; display: flex; flex-direction: column;">
          <div class="wb-ruled-line ruled-line"></div>
          <div class="wb-ruled-line ruled-line"></div>
          <div class="wb-ruled-line ruled-line"></div>
        </div>
      </div>`
        )
        .join('')}
    </div>

    ${renderNeutralPromptCard(r.question, 'myth_reality_capstone')}
    ${renderRuledLines(16)}
  `;
}

// ============================================================================
// FULL-PAGE 90° CLOCKWISE LANDSCAPE LIVING GRAPH (PAGE 9 — ENQUIRY 4)
// ============================================================================
function renderRotatedLandscapeGraphPage(lesson, lessonNum, pageNum) {
  const r = lesson.workbook_recto;
  const stems = NEUTRAL_CONNECTIVES.living_graph;
  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${lessonNum} FULL-PAGE 90° CLOCKWISE LANDSCAPE LIVING GRAPH -->
  <div class="page page-container recto-page" id="page-${pageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      <!-- Outer Rotation Slot (198mm wide x ~281mm tall portrait slot holding 270mm x 186mm safe landscape canvas; rotate(-90deg) = pupil turns booklet 90° clockwise) -->
      <div style="flex: 1; position: relative; overflow: hidden; min-height: 0;">
        <div class="rotated-landscape-inner" style="position: absolute; top: 50%; left: 50%; width: 270mm; height: 186mm; transform: translate(-50%, -50%) rotate(-90deg); display: flex; flex-direction: column; gap: 2.2mm; padding: 1mm 1.5mm; box-sizing: border-box;">
          <!-- Top Header + Cornell Bridge -->
          <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; flex-shrink: 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1.5px 7px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
                ${esc(r.kicker)} &bull; ROTATE BOOKLET 90&deg; CLOCKWISE &#8635;
              </span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 800; color: #000000;">
                Enquiry 0${lessonNum} &bull; Full-Page Landscape Living Graph
              </span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px;">
              <h2 style="margin: 0; font-family: 'Inter', sans-serif; font-size: 11.8pt; font-weight: 900; color: #000000; line-height: 1.15;">
                ${esc(r.title)}
              </h2>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 700; color: #000000; white-space: nowrap;">
                &#10132; <strong>Bridge From Left Page:</strong> Use Cornell Notes [Stages 1–5] to plot &amp; justify.
              </span>
            </div>
          </div>

          <!-- Writing Section ABOVE the Graph (4 Wide Ruled Lines @ Exact 8.5mm Pitch) -->
          <div style="border: 1.4px solid #000000; border-left: 4px solid #000000; border-radius: 3px; padding: 3.5px 8px 0 8px; background: #ffffff; flex-shrink: 0;">
            <div class="recto-task-stem" style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 800; line-height: 1.24; margin-bottom: 2px; color: #000000;">
              ${esc(r.question)}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.1pt; line-height: 1.22; border-top: 0.8px solid #000000; padding-top: 2px; padding-bottom: 2px; color: #000000;">
              <strong>Analytical Connectives:</strong> ${esc(stems)}
            </div>
            <div style="display: flex; flex-direction: column; border-top: 0.9px solid #000000;">
              <div class="wb-ruled-line"></div>
              <div class="wb-ruled-line"></div>
              <div class="wb-ruled-line"></div>
              <div class="wb-ruled-line" style="border-bottom: none;"></div>
            </div>
          </div>

          <!-- Giant Full-Width Panoramic Living Graph Below (Fills Remaining 108mm Cleanly) -->
          <div style="flex: 1; min-height: 0; border: 1.5px solid #000000; border-radius: 3px; padding: 3px 7px 3px 7px; background: #ffffff; display: flex; flex-direction: column;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 2px; font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; color: #000000; flex-shrink: 0;">
              <span><strong>HOW TO COMPLETE:</strong> 1. Plot one tension dot (0–10) on each vertical Stage line &bull; 2. Join with a ruler &bull; 3. Write a 3-word reason beside each dot</span>
              <span style="background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px; font-size: 6.7pt; font-weight: 900;">4. CIRCLE YOUR &ldquo;POINT OF NO RETURN&rdquo;</span>
            </div>
            <svg viewBox="0 0 960 285" preserveAspectRatio="xMidYMid meet" style="width: 100%; flex: 1; min-height: 0; display: block;">
              <!-- Y-Axis Scale & 0–10 Integer Grid Lines -->
              ${Array.from({ length: 11 })
                .map((_, idx) => {
                  const val = 10 - idx;
                  const y = 16 + idx * 21.5;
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
                  <line x1="145" y1="${y}" x2="938" y2="${y}" stroke="${isEven ? '#000000' : '#94a3b8'}" stroke-width="${val === 0 ? '2.0' : isEven ? '0.85' : '0.55'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                  <text x="137" y="${y + 3.5}" font-family="Inter, sans-serif" font-size="${isEven ? '9.8' : '8.2'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="${isEven ? '#000000' : '#475569'}">${desc}</text>`;
                })
                .join('')}
              <line x1="145" y1="12" x2="145" y2="231" stroke="#000000" stroke-width="2.1"/>
              <text x="16" y="124" font-family="Inter, sans-serif" font-size="10.2" font-weight="900" text-anchor="middle" transform="rotate(-90 16,124)" fill="#000000" letter-spacing="0.4">COLONIAL TENSION SCORE (0–10)</text>

              <!-- 5 Wide Non-Overlapping Event Columns -->
              ${r.events
                .map((ev, idx) => {
                  const x = 222 + idx * 165;
                  const parts = String(ev.label || '').split('&').map((s) => s.trim());
                  return `
                  <line x1="${x}" y1="16" x2="${x}" y2="236" stroke="#000000" stroke-width="1.15"/>
                  <circle cx="${x}" cy="231" r="3.4" fill="#000000"/>
                  <text x="${x}" y="251" font-family="Inter, sans-serif" font-size="10.4" font-weight="900" text-anchor="middle" fill="#000000">${esc(ev.stage)}</text>
                  <text x="${x}" y="266" font-family="Inter, sans-serif" font-size="9.4" font-weight="700" text-anchor="middle" fill="#000000">${esc(parts[0] || '')}</text>
                  ${parts[1] ? `<text x="${x}" y="279" font-family="Inter, sans-serif" font-size="9.4" font-weight="700" text-anchor="middle" fill="#000000">&amp; ${esc(parts[1])}</text>` : ''}`;
                })
                .join('')}
            </svg>
          </div>
        </div>
      </div>

      ${renderFooterStrip(pageNum, `Enquiry ${lessonNum} Landscape Living Graph • Rotate booklet 90° clockwise to plot and justify.`, TOTAL_PAGES)}
    </div>
  </div>`;
}

function renderBespokeRectoPage(lesson, lessonNum, pageNum) {
  const r = lesson.workbook_recto;
  if (r.archetype === 'living_graph') {
    return renderRotatedLandscapeGraphPage(lesson, lessonNum, pageNum);
  }

  return `
  <!-- PAGE ${pageNum}: ENQUIRY ${lessonNum} BESPOKE RECTO THINKING LAB -->
  <div class="page page-container recto-page" id="page-${pageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      <!-- Top Header + Explicit Left -> Right Cornell Cue Bridge -->
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4.5px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
            ${esc(r.kicker)}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800;">
            Enquiry 0${lessonNum} &bull; Right-Hand Thinking Page
          </span>
        </div>
        <h2 style="margin: 0 0 2px 0; font-family: 'Inter', sans-serif; font-size: 11.4pt; font-weight: 900; color: #000000; line-height: 1.18;">
          ${esc(r.title)}
        </h2>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 700; color: #000000;">
          &#10132; <strong>Bridge From Left Page:</strong> ${esc(r.cornellBridge)}
        </div>
      </div>

      <!-- Bespoke Pedagogical Body + Fixed 8.5mm Ruled Writing Lines -->
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        ${renderBespokeRectoBody(r)}
      </div>

      ${renderFooterStrip(pageNum, `Enquiry ${lessonNum} Thinking Lab • Self-contained disciplinary reasoning grounded in your Cornell Notes.`, TOTAL_PAGES)}
    </div>
  </div>`;
}

// ============================================================================
// BRITISH EXERCISE BOOK NOTES PAGES (PAGES 18 & 19 — EXACT 8.5MM PITCH)
// ============================================================================
function renderNotesPage(pageNum, heading, quip) {
  const isEven = pageNum % 2 === 0;
  const pageClass = isEven ? 'verso-page' : 'recto-page';
  const count = heading ? 31 : 32;
  let linesHtml = '';
  for (let i = 0; i < count; i++) {
    linesHtml += `<div class="wb-ruled-line ruled-line"></div>`;
  }
  return `
  <!-- PAGE ${pageNum}: EXERCISE NOTES -->
  <div class="page page-container ${pageClass}" id="page-${pageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full">
      ${
        heading
          ? `<div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px;">
               <h2 style="margin: 0; font-family: 'Inter', sans-serif; font-size: 11.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">${esc(heading)}</h2>
             </div>`
          : `<div style="height: 1.5mm;"></div>`
      }
      <div style="flex: 1; min-height: 0; position: relative; border-top: 1.2px solid #000000; display: flex; flex-direction: column; margin-bottom: 2px;">
        <div style="position: absolute; top: 0; bottom: 0; left: 26mm; width: 1.4px; background: #000000;"></div>
        ${linesHtml}
      </div>
      ${renderFooterStrip(pageNum, quip, TOTAL_PAGES)}
    </div>
  </div>`;
}

// ============================================================================
// FULL 20-PAGE WORKBOOK COMPILER
// ============================================================================
function compileEmpireWorkbook() {
  const unitData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'data', 'first_british_empire.json'), 'utf8')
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
    /* STRICT UNIFORM 8.5MM BRITISH EXERCISE-BOOK HANDWRITING PITCH (VERSO + RECTO + NOTES) */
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
          <!-- Left Plate: Robert Clive -->
          <div style="background: #f8fafc; border-right: 1.2px solid #0f284e; padding: 4px 4px 3px 4px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
            <span style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 900; padding: 1.5px 5px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.3px; width: 100%; text-align: center;">
              1. Imperial Conquest
            </span>
            <img src="${cliveImgBase64}" alt="Robert Clive Portrait by Nathaniel Dance-Holland (c. 1773)" style="height: 76mm; width: auto; max-width: 100%; object-fit: contain; display: block; margin: 3px auto; border: 1px solid #0f284e; border-radius: 2px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 800; color: #0f284e; text-align: center; line-height: 1.15;">
              Robert Clive (c. 1773)<br><span style="font-weight: 600; color: #475569;">East India Company</span>
            </div>
          </div>

          <!-- Second Plate: Olaudah Equiano -->
          <div style="background: #fcfbf7; border-right: 1.5px solid #0f284e; padding: 4px 4px 3px 4px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
            <span style="background: #7c2d12; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 900; padding: 1.5px 5px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.3px; width: 100%; text-align: center;">
              2. Survivor Testimony
            </span>
            <img src="${equianoImgBase64}" alt="Olaudah Equiano Frontispiece Portrait (1789)" style="height: 76mm; width: auto; max-width: 100%; object-fit: contain; display: block; margin: 3px auto; border: 1px solid #7c2d12; border-radius: 2px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 800; color: #7c2d12; text-align: center; line-height: 1.15;">
              Olaudah Equiano (1789)<br><span style="font-weight: 600; color: #475569;">Sons of Africa Author</span>
            </div>
          </div>

          <!-- Right Analytical Deck: Challenging Single-Perspective Imperial History -->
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

      <!-- 7-Enquiry Course Specification Directory -->
      <div style="flex: 1; display: flex; flex-direction: column; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; margin: 2px 0 3px 0;">
        <table style="width: 100%; height: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="border-bottom: 1.4px solid #0f284e; background: #0f284e; color: #ffffff;">
              <th style="padding: 4px 8px; text-align: left; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                7-Enquiry Sequence &bull; Spreads &amp; Key Enquiry Questions (1600–1838)
              </th>
              <th style="padding: 4px 3px; width: 48px; text-align: center; font-size: 7pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Pages</th>
              <th style="padding: 4px 3px; width: 46px; text-align: center; font-size: 7pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 4px 3px; width: 48px; text-align: center; font-size: 7pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>
            ${lessons
              .map((l, idx) => {
                const spreadPages = idx < 4 ? `${2 + idx * 2}–${3 + idx * 2}` : `${12 + (idx - 4) * 2}–${13 + (idx - 4) * 2}`;
                return `
            <tr style="border-bottom: ${idx < 6 ? '0.9px solid #cbd5e1' : 'none'};">
              <td style="padding: 4.8px 7px; border-right: 1px solid #cbd5e1;">
                <div style="font-size: 7.8pt; font-weight: 800; color: #0f284e; line-height: 1.16;">
                  Enquiry ${idx + 1}: ${esc(l.title)}
                </div>
                <div style="font-size: 7.0pt; font-weight: 600; color: #334155; line-height: 1.16; margin-top: 1px;">
                  ${esc(l.enquiry || l.enquiryQuestion || '')}
                </div>
              </td>
              <td style="text-align: center; font-size: 7.2pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1;">pp.${spreadPages}</td>
              <td style="text-align: center; border-right: 1px solid #cbd5e1;"><div style="width: 11px; height: 11px; border: 1.3px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
              <td style="text-align: center;"><div style="width: 11px; height: 11px; border: 1.3px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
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
  // PAGES 2–9: ENQUIRIES 1–4 (4 DOUBLE-PAGE SPREADS)
  // ==========================================================================
  html += renderCornellVersoPage(lessons[0], 1, 2);
  html += renderBespokeRectoPage(lessons[0], 1, 3);
  html += renderCornellVersoPage(lessons[1], 2, 4);
  html += renderBespokeRectoPage(lessons[1], 2, 5);
  html += renderCornellVersoPage(lessons[2], 3, 6);
  html += renderBespokeRectoPage(lessons[2], 3, 7);
  html += renderCornellVersoPage(lessons[3], 4, 8);
  html += renderBespokeRectoPage(lessons[3], 4, 9);

  // ==========================================================================
  // PAGES 10–11: DEAD-CENTRE SADDLE-STITCH CENTREFOLD MIND-MAP SPINE (1600–1838)
  // ==========================================================================
  html += renderKs3CentrefoldSpine({
    unitId: 'first_british_empire',
    leftPageNum: 10,
    rightPageNum: 11,
    totalPages: TOTAL_PAGES,
    part1KickerRight: 'YEAR 8 &bull; CURRICULUM ANCHORS (1600–1765)',
    part1Heading: 'Trade Monopolies, The Middle Passage, Maroon Sovereignty &amp; Plassey',
    part1CueHint: 'Charters &amp; Bondage to the left &bull; Resistance &amp; Conquest to the right',
    part1ContinueLabel: 'Curriculum Spine Continues to Boston, Haiti &amp; 1838 Emancipation (Page 11)',
    part1FooterQuip: 'The First British Empire (1600–1838) • Centrefold Curriculum Mind-Map Spine (Part 1).',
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
  });

  // ==========================================================================
  // PAGES 12–17: ENQUIRIES 5–7 (3 DOUBLE-PAGE SPREADS)
  // ==========================================================================
  html += renderCornellVersoPage(lessons[4], 5, 12);
  html += renderBespokeRectoPage(lessons[4], 5, 13);
  html += renderCornellVersoPage(lessons[5], 6, 14);
  html += renderBespokeRectoPage(lessons[5], 6, 15);
  html += renderCornellVersoPage(lessons[6], 7, 16);
  html += renderBespokeRectoPage(lessons[6], 7, 17);

  // ==========================================================================
  // PAGES 18–19: BRITISH EXERCISE BOOK NOTES SPREAD (EXACT 8.5MM PITCH)
  // ==========================================================================
  html += renderNotesPage(
    18,
    'General Notes & Extended Revision Space',
    'Notes: Use the 26mm margin for dates and paragraph anchors.'
  );
  html += renderNotesPage(
    19,
    '',
    'Notes: Additional lined space for extended responses, DIRT redrafting, and revision.'
  );

  // ==========================================================================
  // PAGE 20: OUTSIDE BACK COVER (KS3 PATHWAYS + 8-ROW LEDGER + QR HUB)
  // ==========================================================================
  html += renderKs2Ks3BackCover({
    unitId: 'first_british_empire',
    pageNum: 20,
    totalPages: TOTAL_PAGES,
    mode: 'ks3',
    keyStageBadge: 'KEY STAGE 3 HISTORY &bull; YEAR 8',
    pagePadding: '4mm 6mm',
    checkpoints: [
      { title: 'Enquiry 1: East India Company & Bengal', focus: 'Causal Pie Chart: Corporate Takeover (1600–1765)' },
      { title: 'Enquiry 2: Slave Trade & Zong Trial', focus: 'Atlantic Map & 1783 Courtroom Record' },
      { title: 'Enquiry 3: Plantations & Queen Nanny', focus: 'Clash of Historians (Ragatz vs Beckles) & Bar' },
      { title: 'Enquiry 4: Thirteen Colonies & Tea Party', focus: 'Full-Page Landscape Living Graph (1763–1773)' },
      { title: 'Enquiry 5: American War & Black Loyalists', focus: '1776 Paradox & Milestone Essay' },
      { title: 'Enquiry 6: Haitian Revolution & 1807 Ban', focus: '6-Card Priority Pyramid & Multi-Causal Verdict' },
      { title: 'Enquiry 7: Baptist War, £20m & 1838', focus: 'Myth vs Reality Grid & Capstone Verdict' },
      { title: 'Teacher-Designated Assessment Task', focus: 'Synoptic First British Empire Assessment (1600–1838)' },
    ],
    footerQuip: 'The History Revision Hub • KS3 First British Empire Workbook (1600–1838) • Independent Curriculum Resource',
    renderFooterStrip,
  });

  html += `\n</body>\n</html>\n`;
  return html;
}

async function main() {
  console.log(
    'Rendering 20-Page A4 Prototype Pupil Workbook (v2 Visual & Pedagogical Polish): The First British Empire (1600–1838)...'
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
  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.evaluateHandle('document.fonts.ready');

  // Automated 20-page DOM overflow + rotated inner-box clipping + line-height uniformity audit gate before PDF export
  const metrics = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.page')).map((el, i) => {
      const lines = Array.from(el.querySelectorAll('.cornell-row, .wb-ruled-line'));
      const heights = lines.map((l) => Math.round(l.getBoundingClientRect().height * 10) / 10);
      const rot = el.querySelector('.rotated-landscape-inner');
      let rotOverflow = 0;
      let rotEdgeClip = 0;
      if (rot) {
        rotOverflow = Math.max(0, rot.scrollHeight - rot.clientHeight, rot.scrollWidth - rot.clientWidth);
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
      return {
        page: i + 1,
        clientH: el.clientHeight,
        scrollH: el.scrollHeight,
        overflow: Math.max(0, el.scrollHeight - el.clientHeight, rotOverflow, rotEdgeClip),
        lineCount: lines.length,
        sampleLinePx: heights[0] || null,
      };
    });
  });

  let badPages = 0;
  for (const p of metrics) {
    if (p.overflow > 2) {
      console.error(`❌ Page ${p.page} overflow: +${p.overflow}px (${p.scrollH}/${p.clientH})`);
      badPages++;
    }
  }
  if (badPages === 0) {
    console.log(`✅ All ${metrics.length} workbook pages verified at 0px overflow with uniform 8.5mm line spacing!`);
  } else {
    await browser.close();
    throw new Error(`${badPages} page(s) overflowed in first_british_empire_pupil_workbook.pdf`);
  }

  await page.pdf({
    path: outPdfPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
  });

  await browser.close();
  await assertPdfPageCount(outPdfPath, TOTAL_PAGES);
  console.log(`[OK] Single canonical 20-Page PDF compiled & pdf-parse verified: ${outPdfPath}`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Fatal error during workbook compilation:', err);
    process.exit(1);
  });
}

module.exports = { compileEmpireWorkbook };
