/**
 * scripts/render_monarchy_religion_power_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Year 8 — Crown, Church, or Parliament (1517–1689) (`monarchy_religion_power`)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 Folded A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Henry VIII & Heirs c.1545 + Trial of Charles I 1649)
 *  - Pages 2–7 (Enquiries 1–3 × 2 Facing Pages):
 *      * Left Verso (pp. 2, 4, 6): Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 on p. 2,
 *        35mm Cue Margin + 22 × 8.5mm open lines + Key Words Checklist)
 *      * Right Recto (pp. 3, 5, 7 — Content-First, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3): Open 4-Anchor Causation Web + Pilgrimage of Grace Oath & Great Bible QR
 *          - Enq 2 (p. 5): Elizabethan Tension Living Graph + Papal Bull (1570) & Fotheringhay QR
 *          - Enq 3 (p. 7): 3-Column Armada Comparison Matrix + Howard’s Margate Dispatch & Chart QR
 *  - Pages 8–9 (Sheet 4 Physical Centrefold — Full Colour):
 *      * Great Bible Title Page (1539) vs Death Warrant of King Charles I (29 Jan 1649)
 *  - Pages 10–13 (Enquiries 4–5 × 2 Facing Pages):
 *      * Enq 4 (p. 11): Historians’ Debate Audit (Christopher Hill vs John Morrill) + Putney Speech & Warrant QR
 *      * Enq 5 (p. 13): Centrepiece Hobbes Leviathan (1651) Halo + Mary Astell Critique (1700) & Tour QR
 *  - Page 14: Unexpected Museum Finale (6 Objects That Witnessed Crown, Church & Parliament)
 *  - Page 15: Single Open Unlabelled Extended Response & Class Notes Page (30 × 8.5mm lines)
 *  - Page 16: Shared v3 KS3 Editorial Outside Back Cover (Home Read-Aloud Passport & Band Tracker)
 */

const {
  compileCoreKs3Workbook,
  buildCoreKs3Html,
  esc,
} = require('./components/render_core_ks3_workbook.cjs');

function renderMrpCustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines, renderOpenCanvasPromptBank } = helpers;
  const arch = r.archetype;

  // Enq 2 (p. 5): Elizabethan Tension Living Graph (1558–1587) + Papal Bull & Fotheringhay QR
  if (arch === 'living_graph') {
    const events = r.events || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Plot Religious Tension (0–10), Connect the Line &amp; ${esc(r.pinStepLabel || 'Circle the Sharpest Turning Point')}</div>
        <svg viewBox="0 0 920 288" style="width: 100%; height: 60mm; display: block;">
          ${Array.from({ length: 11 })
            .map((_, idx) => {
              const val = 10 - idx;
              const y = 14 + idx * 22;
              const isEven = val % 2 === 0;
              return `
                <line x1="168" y1="${y}" x2="900" y2="${y}" stroke="#000000" stroke-width="${val === 0 ? '2' : isEven ? '0.9' : '0.45'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                <text x="160" y="${y + 3.5}" font-family="Inter,sans-serif" font-size="${isEven ? '11' : '9'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="#000000">${val}</text>`;
            })
            .join('')}
          <line x1="168" y1="10" x2="168" y2="236" stroke="#000000" stroke-width="2.2"/>
          <text x="16" y="126" font-family="Inter,sans-serif" font-size="11" font-weight="900" text-anchor="middle" transform="rotate(-90 16,126)" fill="#000000">${esc(r.yAxisTitle || 'RELIGIOUS TENSION & THREAT (0–10)')}</text>
          ${events
            .map((ev, idx) => {
              const x = 240 + idx * 148;
              return `
                <line x1="${x}" y1="14" x2="${x}" y2="242" stroke="#000000" stroke-width="1.1"/>
                <circle cx="${x}" cy="234" r="3.4" fill="#000000"/>
                <text x="${x}" y="257" font-family="Inter,sans-serif" font-size="11.5" font-weight="900" text-anchor="middle" fill="#000000">${esc(ev.stage)}</text>
                <text x="${x}" y="275" font-family="Inter,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#000000">${esc(ev.label)}</text>`;
            })
            .join('')}
        </svg>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: bs.heading || 'Step 2 • Papal Bull & Fotheringhay Tour',
        accessNote: bs.accessNote || 'Inspect Mary Stuart’s 1587 execution image on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: bs.q1Title || '1559 Compromise vs Defiance', text: bs.q1Text || '' },
          { tag: 'Q2', title: bs.q2Title || 'Turning Point (1568–1587)', text: bs.q2Text || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Fotheringhay' },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  // Enq 3 (p. 7): 3-Column Armada Comparison Matrix + Howard’s Dispatch & Armada Chart QR
  if (arch === 'regime_comparison_matrix') {
    const cols = r.columns || [
      'Dimension',
      'English Fleet (Howard & Drake)',
      'Spanish Armada (Medina Sidonia)',
      'Logistics & Atlantic Weather',
    ];
    const rows = r.rows || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Compare Tactics, Spanish Weaknesses &amp; Storms From Your Lesson Notes</div>
        <table class="core-table">
          <thead>
            <tr>
              <th style="width: 28mm;">${esc(cols[0])}</th>
              <th>${esc(cols[1])}</th>
              <th>${esc(cols[2])}</th>
              <th>${esc(cols[3])}</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row) => `
              <tr>
                <td style="font-weight: 900; font-size: 9.0pt;">${esc(row.label)}</td>
                <td class="line-cell">${renderRuledLines(3, false)}</td>
                <td class="line-cell">${renderRuledLines(3, false)}</td>
                <td class="line-cell">${renderRuledLines(3, false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: r.synthesisHeading || 'Step 2 • Comparing Skill, Supply Failure & Storm',
        accessNote: bs.accessNote || 'Inspect Robert Adams’s 1590 Armada Chart on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: 'Skill, Supplies & Weather', text: r.synthesisPrompt || '' },
          { tag: 'Q2', title: 'Lord Howard’s Margate Letter (10 Aug 1588)', text: bs.prompt || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Armada Chart' },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  // Enq 1 (chronological_causal_web), Enq 4 (historian_extract_audit), Enq 5 (centrepiece_source_halo) render natively via shared engine.
  return '';
}

const MRP_CONFIG = {
  unitId: 'monarchy_religion_power',
  totalPages: 16,
  lessonCount: 5,
  dateRange: '1517–1689',
  unitTitle: 'Crown, Church, or Parliament',
  subtitle: 'Break with Rome, Elizabeth I, Spanish Armada, Civil War & Bill of Rights',
  versoKickerMeta: 'Key Stage 3 History • Crown, Church, or Parliament (1517–1689)',
  overviewHeading: 'How Did Power Shift From Crown & Church to Parliament?',
  secondOverviewPara:
    'Five enquiries, a 1539 vs 1649 document centrefold, and a 1517–1689 Museum Gallery.',
  versoNoteRows: 23,
  showSharedWriteUpWithMuseum: false,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,
  getLessonBasePage: (idx) => [2, 4, 6, 10, 12][idx],

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Henry VIII & Heirs (c. 1545)',
      imagePath: '/images/family_of_henry_viii_c1545.jpg',
      alt: 'The Family of Henry VIII painting showing Henry VIII enthroned with Edward VI, Jane Seymour, Mary, and Elizabeth, c. 1545',
      pos: 'center 30%',
    },
    right: {
      badge: '2. Trial of Charles I (1649)',
      imagePath: '/images/monarchy_religion_power/trial_charles_i_westminster_1649.jpg',
      alt: 'Engraving showing King Charles I standing on trial inside Westminster Hall, January 1649',
      pos: 'center 35%',
    },
    creditLine: 'Family of Henry VIII (c. 1545, Royal Collection PD) • Trial of Charles I (1649, PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] Oct 1517',
      note: 'Martin Luther’s 95 Theses attacked selling indulgences for Purgatory',
    },
    {
      cue: 'Printing press?',
      note: 'Spread Reformation fast across Europe; sparked Catholic backlash',
    },
    {
      cue: 'Henry in 1521?',
      note: 'Defended Pope & sacraments → crowned “Defender of the Faith”',
    },
  ],

  centrefold: {
    afterLessonIndex: 3,
    coverDirectoryTitle: 'Centrefold Document Gallery & Audio Tours: Great Bible (1539) vs Death Warrant (1649)',
    coverDirectorySub: 'Look → Listen (Audio Tours A & B) → Compare royal supremacy with regicide.',
    left: {
      pageNum: 8,
      lessonNum: 1,
      kicker: 'Sheet 4 Centrefold (Left) • Print A: 1539 • Tudor Propaganda',
      heading: 'Look → Listen → Annotate: Title Page of the Great Bible (1539)',
      imagePath: '/images/ks3_mrp/mrp_l1_s3_great_bible_frontispiece_1539.jpg',
      imageAlt: 'Hand-coloured frontispiece of the Great Bible of 1539 showing Henry VIII handing English Bibles to Cranmer and Cromwell above cheering crowds',
      captionHtml:
        '<strong>Hans Holbein circle</strong>, <em>Title Page of the Great Bible</em> (1539, PD)',
      clues: [
        { title: 'Clue 1 (Top Centre)', detail: 'Who sits directly beneath God in the clouds handing out thick blue books?' },
        { title: 'Clue 2 (Left & Right)', detail: 'Why do bishops on the left and nobles on the right both bow to receive books?' },
        { title: 'Clue 3 (Bottom Crowd)', detail: 'What Latin shout fills the white ribbons fluttering around ordinary townsfolk below?' },
      ],
      tourId: 'mrp_l1_src',
      tourLabel: 'A',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Great Bible',
      contextHeading: 'Archival Context (1539)',
      contextHtml:
        'Printed five years after the <strong>1534 Act of Supremacy</strong>, this title page taught every churchgoer that God spoke straight through the King.',
      prompt1: 'Step 2 Notes (Print A • 1539): Which visual choices celebrate Henry VIII as Supreme Head while cutting out the Pope?',
      prompt2: 'Step 3A • Provenance Check: Using your notes on Page 2, why would Henry’s government place this scene inside every English parish?',
      footerQuip: 'Physical Centrefold (Left) • Compare directly with Charles I’s 1649 Death Warrant on Page 9.',
    },
    right: {
      pageNum: 9,
      lessonNum: 4,
      kicker: 'Sheet 4 Centrefold (Right) • Document B: Jan 1649 • Parliamentary Warrant',
      heading: 'Look → Listen → Compare: Death Warrant of King Charles I (1649)',
      imagePath: '/images/monarchy_religion_power/death_warrant_charles_i_1649.jpg',
      imageAlt: 'Original parchment death warrant of King Charles I dated 29 January 1649, bearing 59 signatures and columns of red wax seals',
      captionHtml:
        '<strong>High Court of Justice</strong>, <em>Death Warrant of King Charles I</em> (29 Jan 1649, Parliamentary Archives, PD)',
      clues: [
        { title: 'Clue 1 (Red Columns)', detail: 'Why are fifty-nine separate wax seals stamped in vertical columns beneath the ink?' },
        { title: 'Clue 2 (Top Text Erasures)', detail: 'Look closely along the top text for erased words—why did clerks scrape and rewrite names?' },
        { title: 'Clue 3 (First Line)', detail: 'Notice how the warrant refers to “Charles Stuart” instead of “His Royal Majesty”—why?' },
      ],
      tourId: 'mrp_l4_src',
      tourLabel: 'B',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Death Warrant',
      contextHeading: 'Archival Context (Jan 1649)',
      contextHtml:
        'Signed after <strong>Pride’s Purge</strong> and the Westminster trial, this parchment ordered Charles I beheaded outside Whitehall on <strong>30 January 1649</strong>.',
      prompt1: 'Step 2 Notes (Document B • 1649): Record three physical clues showing both determination and fear among the men who signed:',
      prompt2: 'Step 3B • Centrefold Compare (1539 vs 1649): How far had royal power transformed in the 110 years between these two documents?',
      prompt2Hint: 'Compare: Who Holds God’s Law • Role of Parliament • Status of the King',
      footerQuip: 'Physical Centrefold (Right) • Carry this 110-year shift into Enquiries 4–5 (pp. 10–13).',
    },
  },

  customTaskBody: renderMrpCustomTaskBody,

  backCover: {
    yearLabel: 'YEAR 8 DEPTH STUDY • 1517–1689',
    anchorDates: [
      { date: '1517–1534', event: 'Luther, Heir Crisis & Act of Supremacy' },
      { date: '1536–1540', event: 'Dissolution of 800+ Monasteries' },
      { date: '1559', event: 'Elizabeth I’s Via Media Religious Settlement' },
      { date: '1588', event: 'Defeat of Philip II’s Spanish Armada' },
      { date: '1642–1649', event: 'English Civil War & Execution of Charles I' },
      { date: '1688–1689', event: 'Glorious Revolution & Bill of Rights' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(MRP_CONFIG);
}

async function compileMonarchyReligionPowerWorkbook() {
  return compileCoreKs3Workbook(MRP_CONFIG);
}

if (require.main === module) {
  compileMonarchyReligionPowerWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileMonarchyReligionPowerWorkbook,
  compileWorkbookHtml,
};
