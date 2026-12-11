/**
 * scripts/render_post_war_britain_twopage_workbook.cjs
 *
 * GOLD-STANDARD 32-PAGE (8 A3 SHEETS) KS3 PUPIL WORKBOOK COMPILER (WBK-11)
 * Unit: Year 9 — Rights, Protest & Post-War Britain (1897–1995)
 *
 * 32-Page Saddle-Stitch Architecture (Zero Blank Pages):
 *  - Page 1 (Front Cover): Full-colour Dual-Perspective Archival Diptych pairing
 *    Aneurin Bevan Launching the Free NHS (5 July 1948, Archive PD) with the
 *    Women's Coronation Suffrage Procession (17 June 1911, LSE PD) + Lora overview blurb +
 *    6-Enquiry Directory + Auto-Fit Cover Typography + White-Label Department Target.
 *  - Pages 2–3: Pure #000000 Center-Spine Mind-Map Synthesis Canvas (1897–1995).
 *  - Pages 4–15 (Enquiries 1–3 × 4 Pages each) & Pages 18–29 (Enquiries 4–6 × 4 Pages each):
 *      * Verso (P) + Recto (P+1): Shared All-5-at-Top Open Cornell Spread
 *        (`render_ks3_cornell_spread.cjs` — pure #000000 monochrome, 35mm Cue | Borderless 8.5mm Lines;
 *        Stage 1 Worked Shorthand on Enquiry 1 Page 4 Lines 1–3 ONLY) + Tier-3 Vocab Tick Strip.
 *      * Verso (P+2): Lean Year 9 Deep Thinking Lab driven 1-to-1 from `data/post_war_britain.json` `workbook_recto`.
 *      * Recto (P+3): Extended Writing Scaffold (.recto-task-stem + grounded word_bank
 *        + Content-Neutral Connectives + 8.5mm borderless PEEL lines).
 *  - Pages 16–17 (SHEET 8 PHYSICAL STAPLED CENTREFOLD):
 *      * Contrasting Historical Visuals & Guided Audio-Guide Gallery (1951 vs 1963):
 *        Abram Games Festival of Britain Official Guide Cover (1951, PD) vs
 *        Bristol University Student Solidarity March Against the Colour Bar (May 1963, PD)
 *        with Circle-3-Clues callouts, Audio Tour QR deep-links (?tour=...), and Look -> Listen -> Compare.
 *  - Pages 30–31: Pure #000000 British Exercise-Book Synthesis & Revision Notes (26mm Margin).
 *  - Page 32: Shared v3 KS3 Editorial Outside Back Cover (`render_ks3_editorial_back_cover.cjs` —
 *    6 Home Read-Aloud Story Passport QRs + Target->Working Band Plumb Line +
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
const UNIT_ID = 'post_war_britain';
const TOTAL_PAGES = 32;
const HUB_BASE = 'https://historyrevisionhub.co.uk';

function getLessonBasePage(idx) {
  // Enquiries 1–3 sit on pp. 4–15; Sheet 8 Centrefold sits on pp. 16–17; Enquiries 4–6 sit on pp. 18–29
  return idx < 3 ? 4 + idx * 4 : 6 + idx * 4;
}

// Content-neutral analytical connectives (zero factual giveaways in print)
const NEUTRAL_CONNECTIVES = {
  causal_pie:
    'The factor deserving my largest slice is... because... • This interacted with... meaning that... • Overall, the deepest driver of reform was...',
  weighing_pyramid:
    'Standing at Tier 1 (#1) of my pyramid is... because... • This combined with Tier 2 drivers by... • Consequently, post-war Britain transformed because...',
  historiography_spectrum:
    'While Interpretation 1 argues that..., Interpretation 2 contends that... • Evidence from the period proves... • Overall, my judgement [X] sits at ... / 10 because...',
  map_and_source:
    'In the primary source, the phrase “...” reveals that... • Linked to the geography on the map, this pressure forced change because... • Beyond local victory, ...',
  living_graph:
    'Public anxiety peaked most sharply at Stage... because... • Earlier tests and marches built momentum by... • However, state policy stayed firm because...',
  myth_reality_capstone:
    'Grassroots campaigns proved decisive when... • However, change also depended on Westminster allies and wider context such as... • Looking from 1900 to 1995, ...',
  default:
    'One key reason was... because... • For example... • This meant that... • Furthermore... • Overall, ...',
};

const ENQUIRY1_WORKED_STAGE1_MODEL = [
  {
    cue: '[1.1] 1897 NUWSS',
    note: '[MODELLED STAGE 1 EXAMPLE] Fawcett unites 17 groups -> 50k peaceful members',
  },
  {
    cue: 'Lawful methods?',
    note: 'Petitions, calm rallies, leaflets + polite MP lobbying at Westminster',
  },
  {
    cue: 'MPs’ barrier?',
    note: 'MPs praised mothers yet barred women from voting in national polls',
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
    path.join(ROOT_DIR, 'public', 'images', 'post_war_britain', path.basename(clean)),
    path.join(ROOT_DIR, 'public', 'images', 'aqa_power_people', path.basename(clean)),
    path.join(ROOT_DIR, 'public', 'units', 'post_war_britain', 'assets', path.basename(clean)),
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
// BUILD CANONICAL ENQUIRY CONFIGS (FROM data/post_war_britain.json)
// ============================================================================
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
// Stage 1 Worked Cornell Shorthand ONLY on Enquiry 1 Page 4 Lines 1–3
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
    unitLabel: 'YEAR 9 HISTORY &bull; RIGHTS, PROTEST &amp; POST-WAR BRITAIN (1897–1995)',
    nextSpreadLabel: 'Thinking Lab &amp; Extended Writing',
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
  });
}

// ============================================================================
// LEAN THINKING LAB PAGES (P+2 VERSO: pp. 6, 10, 14, 20, 24, 28)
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
          <span style="font-size: 8.3pt; font-weight: 900; text-transform: uppercase;">Task ${n}A &bull; Divide 100% Across Suffrage Drivers [A]–[D]</span>
          <span style="font-size: 7.3pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB: ${esc(r.live_room_code || 'PWB1')}</span>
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
                  <span style="border: 1px solid #000000; padding: 0 4px; font-size: 7.3pt; min-width: 11mm; text-align: right;">____%</span>
                </div>
                <div style="font-size: 7.1pt; line-height: 1.3;">${esc(f.hint)}</div>
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
      <div>
        <div style="font-size: 8.4pt; font-weight: 900; margin-bottom: 2px;">Task ${n}B &bull; Defend Your Largest Causal Slice Before Writing Across the Gutter</div>
        <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 3px;">Why did your biggest slice outweigh the others in persuading Parliament in 1918—and how did peace, militancy, and war work interact?</div>
        ${renderRuledLines(21, false)}
      </div>`;
  }

  if (arch === 'weighing_pyramid') {
    const cards = r.cards || [];
    return `
      <div style="margin-bottom: 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <span style="font-size: 7.8pt; font-weight: 900; text-transform: uppercase;">Task ${n}A &bull; Six Building Blocks of the Welfare State &amp; NHS (Rank [1]–[6] Into Your Pyramid)</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px 8px;">
          ${cards
            .map(
              (c) => `
            <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 4.5px 8px; font-size: 7.7pt; font-weight: 800;">
              ${esc(c)}
            </div>`,
            )
            .join('')}
        </div>
      </div>

      <div style="border: 1.3px solid #000000; padding: 8px 10px; margin-bottom: 8px; display: flex; flex-direction: column; align-items: center; gap: 7px;">
        <div style="font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">3-Tier Welfare State &amp; NHS Priority Pyramid</div>
        <div style="width: 88mm; border: 1.6px solid #000000; padding: 6px 8px; text-align: center;">
          <div style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Tier 1 &bull; #1 Peak Turning Point (Most Decisive)</div>
          <div style="height: 9mm; border-bottom: 0.9px solid #000000;"></div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 138mm;">
          <div style="border: 1.3px solid #000000; padding: 6px 8px; text-align: center;">
            <div style="font-size: 7.2pt; font-weight: 800;">Tier 2 &bull; #2 Supporting Step</div>
            <div style="height: 9mm; border-bottom: 0.9px solid #000000;"></div>
          </div>
          <div style="border: 1.3px solid #000000; padding: 6px 8px; text-align: center;">
            <div style="font-size: 7.2pt; font-weight: 800;">Tier 2 &bull; #3 Supporting Step</div>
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
        <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 3px;">Justify your #1 choice and explain how wartime solidarity fed into Beveridge’s Five Giants, Attlee’s 1945 mandate, and Bevan’s 1948 NHS.</div>
        ${renderRuledLines(19, false)}
      </div>`;
  }

  if (arch === 'historiography_spectrum') {
    const ip1 = r.interp1 || {};
    const ip2 = r.interp2 || {};
    const clues = r.evidenceSort || [];
    return `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 9px;">
        <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 7px 9px;">
          <div style="font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip1.label || 'Interpretation 1')}</div>
          <div style="font-size: 7.1pt; font-weight: 700; margin-bottom: 3px;">${esc(ip1.author || '')}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.35;">${esc(ip1.extract || '')}</div>
        </div>
        <div style="border: 1.3px solid #000000; border-top: 3.5px solid #000000; padding: 7px 9px;">
          <div style="font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">${esc(ip2.label || 'Interpretation 2')}</div>
          <div style="font-size: 7.1pt; font-weight: 700; margin-bottom: 3px;">${esc(ip2.author || '')}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.35;">${esc(ip2.extract || '')}</div>
        </div>
      </div>

      <div style="border: 1.3px solid #000000; padding: 8px 10px; margin-bottom: 9px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <span style="font-size: 7.8pt; font-weight: 900;">Task ${n}A &bull; Score Clues [1]–[6] Toward [F] Fryer (0) or [P] Patterson (10), Then Mark [X]:</span>
          <span style="font-size: 7.1pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB: ${esc(r.live_room_code || 'PWB3')}</span>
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
        <div style="font-size: 8.2pt; font-weight: 900; margin-bottom: 2px;">Task ${n}B &bull; Prove Your Verdict [X]: How Far Did Hostility Define 1950s Windrush Life?</div>
        <div style="font-size: 7.3pt; font-style: italic; margin-bottom: 3px;">Cite two numbered clues above to weigh the 1948 Nationality Act and NHS recruitment against colour-bar bans and Notting Hill 1958.</div>
        ${renderRuledLines(20, false)}
      </div>`;
  }

  if (arch === 'map_and_source') {
    const m = r.mapTask || {};
    const boxes = m.boxes || [];
    const s = r.sourceTask || {};
    const mapB64 = getBase64Image(m.map_svg_url);
    return `
      <div style="display: grid; grid-template-columns: 92mm 1fr; gap: 9px; align-items: stretch; margin-bottom: 9px;">
        <div style="border: 1.4px solid #000000; padding: 4px; display: flex; flex-direction: column; justify-content: space-between; align-items: center;">
          <img src="${mapB64}" alt="${esc(m.map_alt || '')}" style="width: 100%; height: 64mm; object-fit: contain; display: block;">
          <div style="font-size: 6.9pt; font-weight: 700; text-align: center; border-top: 0.9px solid #000000; padding-top: 2.5px; width: 100%;">
            KS3 GIS Atlas: Post-War Protest Centres — Bristol (1963) &amp; Whitehall
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
          <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase;">Task ${n}A &bull; Map Cross-Check: Bristol &rarr; Whitehall</div>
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

      <div style="border: 1.4px solid #000000; border-left: 4px solid #000000; padding: 7px 10px; margin-bottom: 9px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 0.9px solid #000000; padding-bottom: 3px; margin-bottom: 4px;">
          <span style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">${esc(s.badge || 'Primary Record')}</span>
          <span style="font-size: 7.2pt; font-weight: 800;">Task ${n}B &bull; ${esc(s.highlightPrompt || 'Underline Two Phrases')}</span>
        </div>
        <div style="font-size: 7.2pt; font-weight: 700; margin-bottom: 3px;">${esc(s.attribution || '')}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.6pt; line-height: 1.4;">${esc(s.extract || '')}</div>
      </div>

      <div>
        <div style="font-size: 8.2pt; font-weight: 900; margin-bottom: 2px;">Task ${n}C &bull; Connect Paul Stephenson’s Statement &amp; Map Geography to 1965–1968 Law</div>
        <div style="font-size: 7.3pt; font-style: italic; margin-bottom: 3px;">Quote one phrase from Stephenson above and explain how local boycott pressure reached MPs in Westminster.</div>
        ${renderRuledLines(18, false)}
      </div>`;
  }

  if (arch === 'living_graph') {
    const events = r.events || [];
    const yLabels = r.yAxisLabels || {};
    const stageShortLines = [
      '1952–57 Atomic|& H-Bomb Tests',
      'Feb 1958 CND|& Holtom Sign',
      'Apr 1958|52-Mi Aldermaston',
      '1961–70 York|Bunker & Warning',
      '1980–83 Protect|& Greenham Camp',
    ];
    return `
      <div style="border: 1.4px solid #000000; padding: 8px 10px; margin-bottom: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
          <span style="font-size: 7.9pt; font-weight: 900; text-transform: uppercase;">Task ${n}A &bull; Plot Public Nuclear Anxiety &amp; Protest (0–10), Join With a Ruler &amp; Circle Peak Point</span>
          <span style="font-size: 7.2pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">LIVE CLASS LAB: ${esc(r.live_room_code || 'PWB5')}</span>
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
                <text x="186" y="${y + 3.5}" font-family="Inter, sans-serif" font-size="${isEven ? '9.8' : '8.8'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="#000000">${esc(lbl)}</text>`;
            })
            .join('')}
          <line x1="194" y1="14" x2="194" y2="322" stroke="#000000" stroke-width="2.2"/>
          <text x="14" y="170" font-family="Inter, sans-serif" font-size="10.2" font-weight="900" text-anchor="middle" transform="rotate(-90 14,170)" fill="#000000">PUBLIC NUCLEAR ANXIETY &amp; PROTEST (0–10)</text>
          ${events
            .slice(0, 5)
            .map((ev, i) => {
              const x = 258 + i * 148;
              const [line1, line2] = (stageShortLines[i] || String(ev.label || '')).split('|');
              return `
                <line x1="${x}" y1="20" x2="${x}" y2="327" stroke="#000000" stroke-width="1.2"/>
                <circle cx="${x}" cy="320" r="3.8" fill="#000000"/>
                <text x="${x}" y="346" font-family="Inter, sans-serif" font-size="10.8" font-weight="900" text-anchor="middle" fill="#000000">Stage ${esc(ev.stage)}</text>
                <text x="${x}" y="363" font-family="Inter, sans-serif" font-size="9.5" font-weight="700" text-anchor="middle" fill="#000000">${esc(line1 || '')}</text>
                ${line2 ? `<text x="${x}" y="378" font-family="Inter, sans-serif" font-size="9.5" font-weight="700" text-anchor="middle" fill="#000000">${esc(line2)}</text>` : ''}`;
            })
            .join('')}
        </svg>
      </div>
      <div>
        <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Task ${n}B &bull; Defend Your Peak Spike: When Did Nuclear Dread Most Grip British Culture?</div>
        <div style="font-size: 7.4pt; font-style: italic; margin-bottom: 4px;">Compare CND’s 1958 Aldermaston marches, the hidden 1961 York Bunker, and Greenham Common’s reaction to 1980 Protect and Survive.</div>
        ${renderRuledLines(18, false)}
      </div>`;
  }

  // myth_reality_capstone (Enquiry 6)
  const myths = r.myths || [];
  return `
    <div style="border: 1.4px solid #000000; padding: 6px 9px; margin-bottom: 8px;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.1px solid #000000; padding-bottom: 4px; margin-bottom: 6px;">
        <span style="font-size: 8.1pt; font-weight: 900; text-transform: uppercase;">Task ${n}A &bull; Unit Myth-Buster Grid (1897–1995): Tick Your Verdict &amp; Log Archival Proof</span>
        <span style="font-size: 7.1pt; font-weight: 800; border: 1px solid #000000; padding: 1px 6px;">UNIT CAPSTONE CHECK</span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 6px;">
        ${myths
          .map(
            (m, i) => `
          <div style="border: 1.1px solid #000000; border-left: 3.5px solid #000000; padding: 5px 8px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 3px;">
              <div style="font-size: 7.8pt; font-weight: 900; line-height: 1.25;">${esc(m.myth)}</div>
              <div style="font-size: 7pt; font-weight: 800; white-space: nowrap; flex-shrink: 0;">&#9744; False &nbsp; &#9744; Partly True</div>
            </div>
            <div style="font-size: 7.1pt; font-weight: 700; display: flex; align-items: flex-end; gap: 6px;">
              <span style="white-space: nowrap;">Archival Proof (${i + 1}):</span>
              <span style="flex: 1; border-bottom: 0.85px solid #000000; height: 6.5mm;"></span>
            </div>
            <div style="border-bottom: 0.85px solid #000000; height: 6.5mm;"></div>
          </div>`,
          )
          .join('')}
      </div>
    </div>

    <div>
      <div style="font-size: 8.3pt; font-weight: 900; margin-bottom: 2px;">Task ${n}B &bull; Plan Your Capstone Balance Across the Gutter (Grassroots Protest vs Parliament &amp; Crises)</div>
      <div style="font-size: 7.3pt; font-style: italic; margin-bottom: 3px;">Compare Dagenham (1968), Grunwick (1976), LGSM (1984), and DAN (1993) with Westminster allies like Barbara Castle and earlier wins.</div>
      ${renderRuledLines(18, false)}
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
// EXTENDED WRITING PAGE (P+3 RECTO: pp. 7, 11, 15, 21, 25, 29)
// ONLY place carrying .recto-task-stem so Parity Linter asserts exact 6/6!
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
        ${renderFooterStrip(pageNum, `Enquiry ${cfg.lessonNum} Extended Writing • Log your key takeaway on the Mind-Map Spine (pp. 2–3).`)}
      </div>
    </div>
  </div>`;
}

// ============================================================================
// SHEET 8 PHYSICAL STAPLED CENTREFOLD: CONTRASTING VISUALS (pp. 16–17)
// 1951 Festival of Britain Cover vs May 1963 Bristol Student Solidarity March
// ============================================================================
function renderCentrefoldArtworksSpread() {
  const leftImg = getBase64Image('/images/post_war_britain_cover.jpg');
  const rightImg = getBase64Image('/images/post_war_britain/bristol_bus_boycott_student_march_1963.jpg');

  const qrLeft = generateQrSvg(`${HUB_BASE}/?unit=post_war_britain&lesson=2&tour=pwb_cf_festival_britain_1951`, 64);
  const qrRight = generateQrSvg(`${HUB_BASE}/?unit=post_war_britain&lesson=4&tour=pwb_cf_bristol_march_1963`, 64);

  const page16 = `
  <div class="page page-container verso-page" id="page-16">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Left) &bull; Visual A: May 1951 &bull; Post-War Civic Optimism</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Annotate: Festival of Britain Cover (1951)</h2>
          </div>
          <div class="wb-pill-box">Centrefold Step 1 of 3</div>
        </div>

        <div style="border: 1.6px solid #000000; padding: 4px; margin-bottom: 6px; display: flex; flex-direction: column; align-items: center;">
          <img src="${leftImg}" alt="Official Festival of Britain 1951 South Bank Guide Cover by Abram Games" style="width: 100%; height: 86mm; object-fit: contain; display: block;">
          <div style="font-size: 7pt; font-weight: 700; line-height: 1.25; border-top: 0.9px solid #000000; padding-top: 3px; width: 100%; text-align: center;">
            <strong>Abram Games / HMSO</strong>, <em>Official Guide: Festival of Britain South Bank Exhibition</em> (May 1951) &bull; Crown Copyright Expired (Public Domain)
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 78mm; gap: 8px; margin-bottom: 6px; align-items: stretch;">
          <div style="border: 1.3px solid #000000; padding: 7px 9px;">
            <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
              1. LOOK &bull; Circle &amp; Label 3 Clues On This Cover
            </div>
            <div style="font-size: 7.6pt; line-height: 1.44;">
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 1 (Compass Star):</strong> Bold four-point star proclaims modern science &amp; recovery.</div>
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 2 (Britannia Helmet):</strong> Classical figure links post-war progress to island pride.</div>
              <div><strong>&#9711; Clue 3 (Bright Bunting):</strong> Red, white &amp; blue flags cheer a nation still using ration books.</div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrLeft}</div>
              <div style="font-size: 7.3pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.6pt;">2. LISTEN &bull; Tour A</div>
                <div style="font-weight: 700;">Male Historian</div>
                <div style="font-size: 6.9pt;">Opens <em>Festival 1951 Guide</em> straight onto your phone.</div>
              </div>
            </div>
            <div style="border: 1.1px solid #000000; padding: 6px 8px; font-size: 7.2pt; line-height: 1.34; flex: 1; display: flex; align-items: center;">
              <div><strong>Context:</strong> Commissioned by Attlee’s government six years after WWII to showcase the new Welfare State and modern British industry.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 2px;">Step 2 Notes (Visual A &bull; 1951): What optimistic story did Labour want Britons and tourists to believe in 1951?</div>
          ${renderRuledLines(15, false)}
        </div>
      </div>
      ${renderFooterStrip(16, 'Sheet 8 Physical Centrefold (Left) • Look across the staple to the May 1963 Bristol Solidarity March on Page 17.')}
    </div>
  </div>`;

  const page17 = `
  <div class="page page-container recto-page" id="page-17">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Physical Centrefold Spread (Right) &bull; Visual B: May 1963 &bull; Grassroots Civil Rights</div>
            <h2 class="wb-h1" style="font-size: 12.6pt;">Look &rarr; Listen &rarr; Compare: Bristol Boycott March (1963)</h2>
          </div>
          <div class="wb-pill-box">Centrefold Steps 2 &amp; 3</div>
        </div>

        <div style="border: 1.6px solid #000000; padding: 4px; margin-bottom: 7px; display: flex; flex-direction: column; align-items: center;">
          <img src="${rightImg}" alt="University of Bristol Student Solidarity March Supporting the Bus Boycott (May 1963)" style="width: 100%; height: 84mm; object-fit: contain; display: block;">
          <div style="font-size: 7pt; font-weight: 700; line-height: 1.25; border-top: 0.9px solid #000000; padding-top: 3px; width: 100%; text-align: center;">
            <strong>Bristol Archives</strong>, <em>University Students Marching in Support of the Bristol Bus Boycott</em> (May 1963) &bull; Verified Public Domain Archive
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 78mm; gap: 8px; margin-bottom: 7px; align-items: stretch;">
          <div style="border: 1.3px solid #000000; padding: 7px 9px;">
            <div style="font-size: 7.7pt; font-weight: 900; text-transform: uppercase; border-bottom: 1px solid #000000; padding-bottom: 3px; margin-bottom: 5px;">
              1. LOOK &bull; Circle &amp; Label 3 Clues In This Photo
            </div>
            <div style="font-size: 7.6pt; line-height: 1.44;">
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 1 (Tall Placard):</strong> Hand-painted banner demands “NO COLOUR BAR — BOYCOTT BUSES”.</div>
              <div style="margin-bottom: 3px;"><strong>&#9711; Clue 2 (Front Column):</strong> Young students link arms publicly behind Stephenson &amp; Hackett.</div>
              <div><strong>&#9711; Clue 3 (Calm Shopfront):</strong> Orderly march keeps sympathy high while cutting bus ticket fares.</div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 5px;">
            <div style="border: 1.4px solid #000000; padding: 6px 8px; display: flex; gap: 8px; align-items: center;">
              <div style="width: 18mm; height: 18mm; padding: 1.5px; border: 1px solid #000000; flex-shrink: 0;">${qrRight}</div>
              <div style="font-size: 7.3pt; line-height: 1.3;">
                <div style="font-weight: 900; text-transform: uppercase; font-size: 7.6pt;">2. LISTEN &bull; Tour B</div>
                <div style="font-weight: 700;">Female Historian</div>
                <div style="font-size: 6.9pt;">Opens <em>Bristol March 1963</em> straight onto your phone.</div>
              </div>
            </div>
            <div style="border: 1.1px solid #000000; padding: 6px 8px; font-size: 7.2pt; line-height: 1.34; flex: 1; display: flex; align-items: center;">
              <div><strong>Context:</strong> Until the 1965 &amp; 1968 Race Relations Acts, refusing qualified Black bus drivers and conductors was completely legal in Britain.</div>
            </div>
          </div>
        </div>

        <div>
          <div style="font-size: 8pt; font-weight: 900; margin-bottom: 1px;">Step 3 &bull; ACROSS-THE-GUTTER COMPARE (1951 vs 1963): What Changed Between State Promise and Street Reality?</div>
          <div style="font-size: 7.1pt; font-style: italic; margin-bottom: 3px;">Stems: &ldquo;On page 16, the 1951 Festival cover celebrated... Yet by 1963 on page 17, Bristol protesters had to demand... Together, both show...&rdquo;</div>
          ${renderRuledLines(15, false)}
        </div>
      </div>
      ${renderFooterStrip(17, 'Sheet 8 Physical Centrefold (Right) • Carry this struggle from Page 17 straight into Enquiry 4 on Page 18.')}
    </div>
  </div>`;

  return page16 + page17;
}

// ============================================================================
// PAGES 30–31: BRITISH EXERCISE-BOOK SYNTHESIS & REVISION NOTES (26mm Margin)
// ============================================================================
function renderExerciseBookSpread() {
  const p30 = `
  <div class="page page-container verso-page" id="page-30">
    <div class="page-body-full">
      <div>
        <div class="wb-header-bar">
          <div style="flex: 1;">
            <div class="wb-kicker">Synthesis &amp; Revision Spread (Part 1) &bull; Across All Six Enquiries</div>
            <h2 class="wb-h1" style="font-size: 13pt;">Big Connections: Who Most Transformed Rights in Britain (1897–1995)?</h2>
          </div>
          <div class="wb-pill-box">26mm British Margin Canvas</div>
        </div>

        <div style="border: 1.2px solid #000000; padding: 5px 8px; margin-bottom: 6px; font-size: 7.4pt; line-height: 1.34;">
          <strong>Whole-Unit Synthesis Brief:</strong> Plan or draft extended revision paragraphs connecting
          <strong>Suffrage (1918)</strong>, <strong>NHS &amp; Welfare (1945–48)</strong>, <strong>Windrush &amp; Bristol (1948–68)</strong>,
          <strong>CND &amp; Greenham (1958–83)</strong>, and <strong>Equal Pay, Pride, Unions &amp; DAN (1967–95)</strong>.
        </div>

        ${renderRuledLines(30, true)}
      </div>
      ${renderFooterStrip(30, 'Whole-Unit Synthesis Canvas (Left) • Continue onto Page 31 or cross-check the Mind-Map Spine (pp. 2–3).')}
    </div>
  </div>`;

  const p31 = `
  <div class="page page-container recto-page" id="page-31">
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
      ${renderFooterStrip(31, 'Whole-Unit Synthesis Canvas (Right) • Complete your Home Story Passport & DIRT Tracker on Page 32.')}
    </div>
  </div>`;

  return p30 + p31;
}

// ============================================================================
// PAGE 32: SHARED V3 KS3 EDITORIAL OUTSIDE BACK COVER
// ============================================================================
function renderEditorialDirtBackCover(configs) {
  return renderKs3EditorialBackCover({
    unitId: UNIT_ID,
    pageNum: 32,
    totalPages: TOTAL_PAGES,
    yearLabel: 'YEAR 9 DEPTH STUDY',
    unitTitle: 'Rights, Protest &amp; Post-War Britain (1897–1995)',
    enquiries: configs.map((cfg, idx) => ({
      lessonIndex: idx,
      lessonNum: cfg.lessonNum,
      spreadLabel: `pp. ${cfg.basePage}–${cfg.basePage + 3}`,
    })),
    anchorDates: [
      { date: 'Feb 1918', event: '8.4m women aged over 30 win the parliamentary vote after WWI' },
      { date: '5 July 1948', event: 'Bevan opens the free NHS two weeks after Empire Windrush docks' },
      { date: 'Apr–Aug 1963', event: 'Bristol Bus Boycott breaks colour bar; sparks 1965 & 1968 Acts' },
      { date: '1968–1970', event: '187 Ford Dagenham women strike, winning Castle’s Equal Pay Act' },
      { date: '1972 & 1984', event: 'First UK Pride march claims open streets; LGSM backs pit villages' },
      { date: 'Nov 1995', event: 'DAN bus blockades win the Disability Discrimination Act 1995' },
    ],
  });
}

// ============================================================================
// MASTER COMPILER (32 PAGES = 8 FOLDED A3 SHEETS)
// ============================================================================
function compileWorkbookHtml() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'post_war_britain.json'), 'utf8'));
  const configs = buildLessonConfigs();

  const coverImg1 = getBase64Image('/images/bevan_first_day_nhs_1948.jpg');
  const coverImg2 = getBase64Image('/images/upgraded/ks3-modern/pwb_l1_banner_suffragette_procession_1911.jpg');

  let html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <title>Pupil Workbook: Rights, Protest &amp; Post-War Britain (1897–1995) | The History Revision Hub</title>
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
    #page-2 { padding: 7mm 9mm 7mm 6mm !important; }
    #page-3 { padding: 7mm 6mm 7mm 9mm !important; }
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
        <td style="padding: 3.5px 7px; border-right: 1px solid #cbd5e1;">
          <div style="font-size: 8.8pt; font-weight: 900; color: #0f284e; line-height: 1.15;">
            Enquiry ${cfg.lessonNum}: ${esc(cfg.title)}
          </div>
          <div style="font-size: 7.8pt; font-weight: 600; color: #334155; line-height: 1.18; margin-top: 1px;">
            ${esc(cfg.enquiry)}
          </div>
        </td>
        <td class="spec-chk-item" style="text-align: center; font-size: 8.2pt; font-weight: 800; color: #0f284e; border-right: 1px solid #cbd5e1; white-space: nowrap; padding: 2px 6px;">pp. ${cfg.basePage}–${endP}</td>
        <td style="text-align: center; border-right: 1px solid #cbd5e1;"><div style="width: 13px; height: 13px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
        <td style="text-align: center;"><div style="width: 13px; height: 13px; border: 1.5px solid #0f284e; border-radius: 2px; margin: 0 auto;"></div></td>
      </tr>`;
    })
    .join('');

  html += `
  <div class="page page-container recto-page" id="page-1" style="padding: 5mm 6mm 5mm 9mm;">
    <div class="page-body-full" style="gap: 4px;">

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
        <div style="display: inline-block; background: #0f284e; color: #ffffff; font-size: 7.7pt; font-weight: 800; padding: 1.5px 11px; border-radius: 3px; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 1px;">
          32-Page Pupil Enquiry Workbook &bull; 1897–1995
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 20pt; line-height: 1.06; color: #0f284e; margin: 1px 0; font-weight: 900;">
          Rights, Protest &amp; Post-War Britain
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.8pt; font-style: italic; font-weight: 600; color: #334155;">
          Suffrage, Welfare State, Windrush Pioneers, Bristol Boycott, CND &amp; Equality Struggles (1897–1995)
        </div>
      </div>

      <div style="border: 1.6px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 74mm 1fr; height: 90mm;">
          <div style="border-right: 1.5px solid #0f284e; padding: 4px 5px; background: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; gap: 3px;">
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #0f284e; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">1. Free NHS Launch (July 1948)</div>
              <img src="${coverImg1}" alt="Aneurin Bevan with First NHS Patient Sylvia Diggory at Park Hospital (5 July 1948)" style="width: 100%; height: 34.5mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #0f284e;">
            </div>
            <div style="display: flex; flex-direction: column; align-items: center;">
              <div style="width: 100%; background: #9a3412; color: #ffffff; font-size: 7.5pt; font-weight: 800; padding: 1px 4px; text-align: center; text-transform: uppercase;">2. Suffrage Procession (1911)</div>
              <img src="${coverImg2}" alt="Women's Coronation Suffrage Procession Through London (17 June 1911)" style="width: 100%; height: 34.5mm; object-fit: contain; display: block; margin-top: 2px; border: 1px solid #9a3412;">
            </div>
          </div>

          <div data-cover-hero-right style="padding: 6px 10px; display: flex; flex-direction: column; justify-content: space-between; height: 100%; min-height: 0; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 4px; flex-shrink: 0;">
                <span style="font-size: 7.5pt; font-weight: 900; text-transform: uppercase; color: #0f284e;">Depth Study Overview</span>
                <span style="font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px;">1897–1995</span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.8pt; font-weight: 900; color: #0f284e; margin: 0 0 4px 0; line-height: 1.12;">
                Parliament Above or Protest Below?
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.6pt; line-height: 1.36; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(unitData.synopsis)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.6pt; line-height: 1.36; color: #1e293b; margin: 0;">
                Weigh parliamentary laws from Westminster against boycotts, strikes, Pride marches, and wheelchair blockades across six enquiries and our Sheet 8 centrefold (pp. 16–17).
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.5px solid #b91c1c; background: #f8fafc; padding: 4px 7px; font-size: 7.8pt; line-height: 1.24; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Big Question:</strong> <em>${esc(unitData.enquiry)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.5pt; color: #ffffff; padding: 2px 8px; background: #0f284e;">
          <span><strong>Cover Art:</strong> First NHS Day (5 July 1948, Archive PD) &bull; Women’s Suffrage Procession (17 June 1911, LSE PD)</span>
          <span style="font-weight: 800; color: #bfdbfe;">CLEARED ARCHIVES</span>
        </div>
      </div>

      <div data-cover-checklist-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #0f284e; color: #ffffff; border-bottom: 1.2px solid #0f284e;">
              <th style="padding: 3.5px 7px; text-align: left; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">
                6 Enquiry Cycles (Cornell + Thinking Lab) &bull; 1897–1995
              </th>
              <th style="padding: 3.5px 6px; width: 66px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Spread</th>
              <th style="padding: 3.5px 4px; width: 44px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3.5px 4px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>${coverDirRows}</tbody>
        </table>
      </div>

      <div style="background: #f8fafc; border: 1.2px solid #0f284e; border-radius: 3px; padding: 3px 8px; font-size: 7.5pt; font-weight: 700; color: #0f284e; text-align: center; flex-shrink: 0;">
        <strong>Mind-Map Spine:</strong> pp. 2–3 &bull;
        <strong>Centrefold Visuals &amp; Audio Guides (pp. 16–17):</strong> Festival 1951 vs Bristol March 1963 &bull;
        <strong>Synthesis Notes:</strong> pp. 30–31
      </div>

      ${renderFooterStrip(1, 'The History Revision Hub • Independent Educational Publication (1897–1995)')}
    </div>
  </div>`;

  // ==========================================================================
  // PAGES 2–3: CENTER-SPINE MIND-MAP SYNTHESIS CANVAS (#000000 SAFE)
  // ==========================================================================
  html += renderKs3CentrefoldSpine({
    unitId: UNIT_ID,
    leftPageNum: 2,
    rightPageNum: 3,
    totalPages: TOTAL_PAGES,
    part1KickerRight: 'YEAR 9 &bull; CURRICULUM ANCHORS (1897–1959)',
    part1Heading: 'Votes for Women, Welfare State &amp; NHS, and the Windrush Generation',
    part1CueHint: 'Triggers &amp; Leaders to the left &bull; Breakthroughs &amp; Tension to the right',
    part1ContinueLabel: 'Curriculum Spine Continues to Bristol Boycott, CND &amp; 1967–1995 Equality (Page 3)',
    part1FooterQuip: 'Rights, Protest & Post-War Britain (1897–1995) • Mind-Map Synthesis Spine (Part 1).',
    part2KickerRight: 'YEAR 9 &bull; CURRICULUM ANCHORS (1952–1995)',
    part2Heading: 'Bristol Boycott, CND Nuclear Protest, Equal Pay, Pride, Unions &amp; DAN',
    part2CueHint: 'Campaign Tactics to the left &bull; Laws &amp; Solidarity to the right',
    part2CompleteLabel: 'Modern British Rights Synthesis Spine Complete (1897–1995)',
    part2FooterQuip: 'Ordinary citizens and Westminster reformers together redrew British rights across the twentieth century.',
    renderFooterStrip: (p, q, t) => renderFooterStrip(p, q, t),
    pagePadding: '7mm 7mm',
    spineLeft: [
      { date: '1897–1903', title: 'NUWSS &amp; WSPU Founded', enq: 'Enq 1', leftCue: '&#9666; Fawcett Petitions vs Pankhurst Deeds', rightCue: 'Cat &amp; Mouse Act, Epsom 1913 &#9656;' },
      { date: '1914–18', title: 'Canary Girls &amp; 1918 Vote', enq: 'Enq 1', leftCue: '&#9666; 1.5m Wartime Workers Pause Protest', rightCue: '8.4m Women Over 30 Vote &#9656;' },
      { date: '1939–45', title: 'Blitz Unity &amp; Beveridge', enq: 'Enq 2', leftCue: '&#9666; Evacuation &amp; 5 Giants Blueprint', rightCue: 'Attlee’s 146-Seat Landslide &#9656;' },
      { date: '1946–48', title: 'Poor Law End &amp; Free NHS', enq: 'Enq 2', leftCue: '&#9666; Insurance &amp; Assistance Acts', rightCue: '5 July 1948: Bevan Opens NHS &#9656;' },
      { date: '1948–59', title: 'Windrush &amp; Carnival', enq: 'Enq 3', leftCue: '&#9666; Nationality Act &amp; 492 Pioneers', rightCue: 'Pardner Clubs &amp; Claudia Jones &#9656;' },
    ],
    spineRight: [
      { date: '1963–68', title: 'Bristol Boycott &amp; Race Acts', enq: 'Enq 4', leftCue: '&#9666; Stephenson, Bailey &amp; Student March', rightCue: '28 Aug Win &rarr; 1965/68 Acts &#9656;' },
      { date: '1952–83', title: 'Nuclear Fear &amp; CND Protest', enq: 'Enq 5', leftCue: '&#9666; Grapple, York Bunker &amp; Protect Booklet', rightCue: 'Aldermaston &amp; Greenham 30k &#9656;' },
      { date: '1968–70', title: 'Ford Dagenham &amp; Equal Pay', enq: 'Enq 6', leftCue: '&#9666; 187 Machinists Halt Car Seats', rightCue: 'Barbara Castle’s 1970 Act &#9656;' },
      { date: '1967–88', title: 'Pride (1972), Grunwick &amp; LGSM', enq: 'Enq 6', leftCue: '&#9666; 1967 Act, Section 28 &amp; Desai', rightCue: '20k Pickets &amp; Miners Allied &#9656;' },
      { date: '1990–95', title: 'DAN &amp; Disability Law', enq: 'Enq 6', leftCue: '&#9666; Social Model &amp; Bus Blockades', rightCue: 'Disability Discrimination Act 1995 &#9656;' },
    ],
  });

  // ==========================================================================
  // ENQUIRIES 1–3 (PAGES 4–15)
  // ==========================================================================
  for (let i = 0; i < 3; i++) {
    html += renderEnquiryCornellSpread(configs[i]);
    html += renderThinkingLabVersoPage(configs[i]);
    html += renderExtendedWritingRectoPage(configs[i]);
  }

  // ==========================================================================
  // PAGES 16–17: SHEET 8 PHYSICAL CENTREFOLD (CONTRASTING VISUALS + QR AUDIO)
  // ==========================================================================
  html += renderCentrefoldArtworksSpread();

  // ==========================================================================
  // ENQUIRIES 4–6 (PAGES 18–29)
  // ==========================================================================
  for (let i = 3; i < 6; i++) {
    html += renderEnquiryCornellSpread(configs[i]);
    html += renderThinkingLabVersoPage(configs[i]);
    html += renderExtendedWritingRectoPage(configs[i]);
  }

  // ==========================================================================
  // PAGES 30–31: BRITISH EXERCISE-BOOK SYNTHESIS & REVISION NOTES
  // ==========================================================================
  html += renderExerciseBookSpread();

  // ==========================================================================
  // PAGE 32: V3 EDITORIAL OUTSIDE BACK COVER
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

async function compilePostWarBritainWorkbook() {
  const { html, configs } = compileWorkbookHtml();

  const outPublic = path.join(ROOT_DIR, 'public', 'units', 'post_war_britain', 'pupil_workbook.html');
  const outUnits = path.join(ROOT_DIR, 'units', 'post_war_britain', 'pupil_workbook.html');
  fs.mkdirSync(path.dirname(outPublic), { recursive: true });
  fs.mkdirSync(path.dirname(outUnits), { recursive: true });
  fs.writeFileSync(outPublic, html, 'utf8');
  fs.writeFileSync(outUnits, html, 'utf8');
  console.log(`[OK] Wrote ${TOTAL_PAGES}-page HTML Workbook to ${outPublic} & ${outUnits}`);

  const pdfUnit = path.join(ROOT_DIR, 'public', 'units', 'post_war_britain', 'pupil_workbook.pdf');
  const pdfRoot = path.join(ROOT_DIR, 'public', 'pdfs', 'post_war_britain_pupil_workbook.pdf');
  const pdfSub = path.join(ROOT_DIR, 'public', 'pdfs', 'post_war_britain', 'post_war_britain_pupil_workbook.pdf');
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
    titlePrefix: 'Rights, Protest & Post-War Britain (1897–1995)',
    lessons: sliceLessons,
  });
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
