/**
 * scripts/render_medieval_england_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Year 7 — Medieval England (1066–1381) (`medieval_england`)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 Folded A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Death of King Harold + Wat Tyler & Richard II)
 *  - Pages 2–7 (Enquiries 1–3 × 2 Facing Pages):
 *      * Left Verso (pp. 2, 4, 6): Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 on p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + 6-term Key Words Checklist)
 *      * Right Recto (pp. 3, 5, 7 — Content-First, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3): Open 4-Anchor Causation Web + Anglo-Saxon Chronicle Source C & Bayeux Scene 23 QR
 *          - Enq 2 (p. 5): 3-Method Comparison Matrix (Castles, Harrying, Domesday) + Peterborough Chronicle & Domesday QR
 *          - Enq 3 (p. 7): Centrepiece Harley MS 5102 Halo (Becket Murder) + Edward Grim Source A & Murder Tour QR
 *  - Pages 8–9 (Sheet 4 Physical Centrefold — Full Colour):
 *      * Bayeux Tapestry Scene 23 (Harold’s Oath) vs Froissart’s Chroniques (Two Kings at Smithfield, 1381)
 *  - Pages 10–13 (Enquiries 4–5 × 2 Facing Pages):
 *      * Enq 4 (p. 11): Historians’ Debate Audit (J. C. Holt vs David Carpenter) + Magna Carta Clause 7 & Parchment QR
 *      * Enq 5 (p. 13): Consequence Shockwave Audit (1348–1381) + John Ball’s Blackheath Sermon & Smithfield QR
 *  - Page 14: Unexpected Museum Finale (6 Medieval Realms material-culture objects)
 *  - Page 15: Single Open Unlabelled Extended Response & Class Notes Page (30 × 8.5mm lines)
 *  - Page 16: Shared v3 KS3 Editorial Outside Back Cover (Home Read-Aloud Passport & Band Tracker)
 */

const {
  compileCoreKs3Workbook,
  buildCoreKs3Html,
  esc,
} = require('./components/render_core_ks3_workbook.cjs');

function renderMeCustomTaskBody(cfg, r, helpers) {
  const { renderRuledLines, renderOpenCanvasPromptBank } = helpers;
  const arch = r.archetype;

  // Enq 2 (p. 5): 3-Method Comparison Matrix (Castles, Harrying, Domesday) + Peterborough Chronicle QR
  if (arch === 'regime_comparison_matrix') {
    const cols = r.columns || [
      'Method of Control',
      'Motte-and-Bailey & Stone Castles',
      'Harrying of the North (1069–70)',
      'Domesday Book & Feudalism (1086)',
    ];
    const rows = r.rows || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Compare Castles, Harrying &amp; Domesday From Your Lesson Notes</div>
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
        heading: r.synthesisHeading || 'Step 2 • Comparing Sword, Stone & Parchment',
        accessNote: bs.accessNote || 'Inspect Great Domesday Book on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: 'Sword, Stone & Parchment', text: r.synthesisPrompt || '' },
          { tag: 'Q2', title: 'Peterborough Chronicle (c. 1121)', text: bs.prompt || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Domesday Folio' },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  // Enq 5 (p. 13): Consequence Shockwave Audit (1348–1381) + John Ball Sermon & Smithfield QR
  if (arch === 'consequence_shockwave_audit') {
    const rings = r.rings || [];
    const cols = r.splitColumns || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Map the Three Shockwaves (1348 &rarr; 1381 &rarr; Long-Term Aftermath)</div>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          ${rings
            .map(
              (rg, idx) => `
            <div style="${idx > 0 ? 'border-top: 0.9px solid #000000; padding-top: 3px;' : ''}">
              <div data-pupil-text="true" style="font-size: 9.1pt; font-weight: 900; color: #000000;">${esc(rg.ring)}</div>
              <div data-pupil-text="true" class="core-pupil-copy" style="margin-bottom: 1px;">${esc(rg.prompt)}</div>
              ${renderRuledLines(2, false)}
            </div>`,
            )
            .join('')}
        </div>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: 'Step 2 • Written Questions & John Ball’s Sermon',
        accessNote: bs.accessNote || 'Inspect the Smithfield miniature on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: (cols[0] && cols[0].heading) || 'Immediate Shock (1348–1351)', text: (cols[0] && cols[0].prompt) || '' },
          { tag: 'Q2', title: (cols[1] && cols[1].heading) || 'Royal Backlash & Revolt (1351–1381)', text: (cols[1] && cols[1].prompt) || '' },
          { tag: 'Q3', title: 'John Ball at Blackheath (June 1381)', text: bs.prompt || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Smithfield 1381' },
        canvasLegendLeft: 'Q',
        initialRows: 5,
      })}`;
  }

  // Enq 1 (chronological_causal_web), Enq 3 (centrepiece_source_halo), Enq 4 (historian_extract_audit) render natively via shared engine.
  return '';
}

const ME_CONFIG = {
  unitId: 'medieval_england',
  totalPages: 16,
  lessonCount: 5,
  dateRange: '1066–1485',
  unitTitle: 'Medieval England',
  subtitle: 'Hastings, Castles & Domesday, Becket, Magna Carta, Black Death & Revolt',
  versoKickerMeta: 'Key Stage 3 History • Medieval England (1066–1485)',
  overviewHeading: 'How Was Power Won, Kept, and Challenged in Medieval England?',
  secondOverviewPara:
    'Five enquiries (1066–1381), a colour art centrefold, and a 1066–1485 Museum Gallery.',
  versoNoteRows: 23,
  showSharedWriteUpWithMuseum: false,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,
  getLessonBasePage: (idx) => [2, 4, 6, 10, 12][idx],

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. King Harold (Bayeux, c. 1070s)',
      imagePath: '/images/ks3_med7/med7_l1_s4_bayeux_harold_death_scene57.jpg',
      alt: 'Bayeux Tapestry Scene 57 showing the death of King Harold at the Battle of Hastings, 1066',
      pos: 'center 32%',
    },
    right: {
      badge: '2. Smithfield (Froissart, c. 1470s)',
      imagePath: '/images/ks3_med7/med7_l5_s4_death_wat_tyler_smithfield_froissart.jpg',
      alt: 'Illuminated manuscript miniature from Froissart’s Chroniques showing the death of Wat Tyler and Richard II at Smithfield, 1381',
      pos: 'center 30%',
    },
    creditLine: 'Bayeux Tapestry Scene 57 (c. 1070s, PD) • Froissart’s Chroniques, British Library (c. 1470s, PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] 5 Jan 1066',
      note: 'Edward the Confessor died childless after 24 yrs → no clear heir',
    },
    {
      cue: 'Who chose Harold?',
      note: 'The Witan (earls + bishops) crowned Earl Harold Godwinson fast',
    },
    {
      cue: 'Why crisis next?',
      note: 'Rivals outside England prepared war → throne wide open to challenge',
    },
  ],

  centrefold: {
    afterLessonIndex: 3,
    coverDirectoryTitle: 'Centrefold Art Gallery & Audio Tours: Bayeux (c. 1070s) vs Froissart (c. 1470s)',
    coverDirectorySub: 'Look → Listen (Audio Tours A & B) → Compare Norman legitimacy with royal authority at Smithfield.',
    left: {
      pageNum: 8,
      lessonNum: 1,
      kicker: 'Sheet 4 Centrefold (Left) • Artwork A: c. 1070s • Norman Embroidery',
      heading: 'Look → Listen → Annotate: Harold’s Sacred Oath (Bayeux Scene 23)',
      imagePath: '/images/medieval_england/source_a_bayeux_harold_oath.jpg',
      imageAlt: 'Bayeux Tapestry Scene 23 depicting Harold Godwinson swearing an oath on holy relics before Duke William of Normandy',
      captionHtml:
        '<strong>Bayeux Tapestry</strong>, Scene 23: <em>Harold’s Oath to Duke William</em> (c. 1070s, Bayeux Museum, PD)',
      clues: [
        { title: 'Clue 1 (Left Throne)', detail: 'Who sits enthroned holding a pointing sword as a standing figure watches behind him?' },
        { title: 'Clue 2 (Twin Boxes)', detail: 'Notice Harold standing between two ornate, draped wooden reliquary chests.' },
        { title: 'Clue 3 (Harold’s Hands)', detail: 'Why does Harold stretch out both arms straight onto those sacred reliquaries?' },
      ],
      tourId: 'bayeux_scene23',
      tourLabel: 'A',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Bayeux Scene 23',
      contextHeading: 'Commissioned Context (c. 1070s)',
      contextHtml:
        'Woven soon after 1066 for <strong>Bishop Odo</strong>, William’s half-brother, this Norman embroidery presents Harold as a broken oath-breaker.',
      prompt1: 'Step 2 Notes (Artwork A • c. 1070s): Which visual choices make Duke William look rightful and Harold look guilty?',
      prompt2: 'Step 3A • Provenance Check: Using your notes on Page 2, why might English witnesses have told this 1064 meeting very differently?',
      footerQuip: 'Physical Centrefold (Left) • Compare directly with Froissart’s 1381 Smithfield miniature on Page 9.',
    },
    right: {
      pageNum: 9,
      lessonNum: 5,
      kicker: 'Sheet 4 Centrefold (Right) • Artwork B: c. 1470s • Illuminated Chronicle',
      heading: 'Look → Listen → Compare: Two Kings in One Frame (Smithfield, 1381)',
      imagePath: '/images/ks3_med7/med7_l5_s4_death_wat_tyler_smithfield_froissart.jpg',
      imageAlt: 'Froissart’s Chroniques miniature showing Mayor Walworth striking Wat Tyler while Richard II appears twice facing rebels at Smithfield, 1381',
      captionHtml:
        '<strong>Jean Froissart</strong>, <em>Chroniques</em>: <em>Death of Wat Tyler at Smithfield</em> (c. 1470s, British Library, PD)',
      clues: [
        { title: 'Clue 1 (Bottom Left)', detail: 'What is the rider in blue bottom-left doing to the man on the smaller horse?' },
        { title: 'Clue 2 (Centre Horse)', detail: 'Look at the young crowned king in royal blue robes gesturing calmly right in front of us.' },
        { title: 'Clue 3 (Upper Right)', detail: 'Count the crowned kings in blue robes—why does the artist paint Richard II a second time?' },
      ],
      tourId: 'med_l5_wat_tyler_src_e',
      tourLabel: 'B',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Smithfield 1381',
      contextHeading: 'Archival Context (c. 1470s)',
      contextHtml:
        'Painted almost a century after June 1381 for wealthy nobles, <strong>Froissart’s miniature</strong> celebrates royal bravery over angry commoners.',
      prompt1: 'Step 2 Notes (Artwork B • c. 1470s): Record three details showing how the artist paints the rebels versus young King Richard II:',
      prompt2: 'Step 3B • Centrefold Compare (c. 1070s vs c. 1470s): How do BOTH rulers’ artworks use storytelling to defend royal authority?',
      prompt2Hint: 'Compare: Patron/Audience • Who Looks Heroic vs Rebellious • What Is Left Out',
      footerQuip: 'Physical Centrefold (Right) • Carry this question of royal power into Enquiries 4–5 (pp. 10–13).',
    },
  },

  customTaskBody: renderMeCustomTaskBody,

  backCover: {
    yearLabel: 'YEAR 7 DEPTH STUDY • 1066–1485',
    anchorDates: [
      { date: '1066', event: 'Edward Dies; Stamford Bridge & Battle of Hastings' },
      { date: '1069–1086', event: 'Harrying of the North & Great Domesday Book' },
      { date: '1164–1170', event: 'Constitutions of Clarendon & Becket’s Murder (1170)' },
      { date: '1215–1216', event: 'Magna Carta at Runnymede & Henry III’s Reissue' },
      { date: '1348–1351', event: 'Black Death & Statute of Labourers Wage Cap' },
      { date: 'June 1381', event: 'Brentwood Spark, John Ball & Smithfield Revolt' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(ME_CONFIG);
}

async function compileMedievalEnglandWorkbook() {
  return compileCoreKs3Workbook(ME_CONFIG);
}

if (require.main === module) {
  compileMedievalEnglandWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileMedievalEnglandWorkbook,
  compileWorkbookHtml,
};
