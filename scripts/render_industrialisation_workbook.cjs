/**
 * scripts/render_industrialisation_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Year 8 — The Industrial Revolution (1750–1872) (`industrialisation_and_empire`)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 Folded A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Coalbrookdale 1801 + Peterloo 1819)
 *  - Pages 2–7 (Enquiries 1–3 × 2 Facing Pages):
 *      * Left Verso (pp. 2, 4, 6): Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 on p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + 6-term Key Words Checklist)
 *      * Right Recto (pp. 3, 5, 7 — Fluid Content-First, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3): Open 4-Anchor Causation Web + Q-Only Open-Canvas & Cort Puddling Tour QR
 *          - Enq 2 (p. 5): 3-Row Blank Mill Matrix + Elizabeth Bentley (1832) & Child Scavenger Tour QR
 *          - Enq 3 (p. 7): Borderless Living Crisis Graph + St Giles (1849) & Father Thames (1858) QR
 *  - Pages 8–9 (Sheet 4 Physical Centrefold — Full Colour):
 *      * William Wyld (1852 Manchester from Kersal Moor) vs Gustave Doré (1872 Over London by Rail) + Studio Audio Tours
 *  - Pages 10–13 (Enquiries 4–5 × 2 Facing Pages):
 *      * Enq 4 (p. 11): 100% Blank d3-geo Britain Protest Outline Map + George Loveless (1834) & Captain Swing Tour QR
 *      * Enq 5 (p. 13): Historians’ Debate Audit Table + 1872 Pontefract Secret Ballot Box Tour QR
 *  - Page 14: Unexpected Museum Finale (6 genuinely unseen commercial-cleared material-culture objects)
 *  - Page 15: Single Open Unlabelled Extended Response & Class Notes Page (30 × 8.5mm lines)
 *  - Page 16: Shared v3 KS3 Editorial Outside Back Cover (Home Read-Aloud Passport & Band Tracker)
 */

const fs = require('fs');
const path = require('path');
const {
  compileCoreKs3Workbook,
  buildCoreKs3Html,
  esc,
} = require('./components/render_core_ks3_workbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

function getInlineSvg(relPath) {
  const clean = String(relPath).replace(/^\/+/, '');
  const abs = path.join(ROOT_DIR, 'public', clean);
  if (fs.existsSync(abs)) {
    return fs.readFileSync(abs, 'utf8').replace(/<\?xml[^>]*\?>\s*/i, '');
  }
  return '';
}

function renderIndCustomTaskBody(cfg, r, helpers) {
  const {
    renderRuledLines,
    renderBottomSourceQrBlock,
    renderOpenCanvasPromptBank,
  } = helpers;
  const arch = r.archetype;

  // Enq 2 (p. 5): 3-Row Blank Factory Change Matrix + Bottom Elizabeth Bentley (1832) & Mill Tour QR
  if (arch === 'regime_comparison_matrix') {
    const cols = r.columns || [
      'Working Life',
      'Rural Cottage Handloom',
      'Steam Mill (Pre-1833)',
      '1833 Factory Act Limits',
    ];
    const rows = r.rows || [];
    return `
      <div style="margin-bottom: 5px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.step1Heading || 'Step 1 • Complete the 3-Stage Factory Change Matrix From Your Notes')}</div>
        <table class="core-table">
          <thead>
            <tr>
              <th style="width: 26mm;">${esc(cols[0])}</th>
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
                <td style="font-weight: 900; font-size: 9.1pt;">${esc(row.label)}</td>
                <td class="line-cell">${renderRuledLines(3, false)}</td>
                <td class="line-cell">${renderRuledLines(3, false)}</td>
                <td class="line-cell">${renderRuledLines(3, false)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${renderBottomSourceQrBlock(r.bottomSource)}`;
  }

  // Enq 3 (p. 7): Borderless Living Crisis Graph + Step 2 Open-Canvas (St Giles 1849 + Father Thames 1858 QR)
  if (arch === 'living_graph') {
    const events = r.events || [];
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">Step 1 &bull; Plot Urban Health Danger (0&ndash;10), Join With Ruler &amp; Circle 1858</div>
        <svg viewBox="0 0 920 292" style="width: 100%; height: 61mm; display: block;">
          ${Array.from({ length: 11 })
            .map((_, idx) => {
              const val = 10 - idx;
              const y = 14 + idx * 22;
              const isEven = val % 2 === 0;
              const customY = (r.yAxisLabels && r.yAxisLabels[String(val)]) || String(val);
              return `
                <line x1="158" y1="${y}" x2="900" y2="${y}" stroke="#000000" stroke-width="${val === 0 ? '2' : isEven ? '0.9' : '0.45'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                <text x="150" y="${y + 3.5}" font-family="Inter,sans-serif" font-size="${isEven ? '11' : '9'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="#000000">${esc(customY)}</text>`;
            })
            .join('')}
          <line x1="158" y1="10" x2="158" y2="236" stroke="#000000" stroke-width="2.2"/>
          <text x="16" y="126" font-family="Inter,sans-serif" font-size="11" font-weight="900" text-anchor="middle" transform="rotate(-90 16,126)" fill="#000000">${esc(r.yAxisTitle || 'URBAN HEALTH DANGER (0–10)')}</text>
          ${events
            .map((ev, idx) => {
              const x = 232 + idx * 150;
              return `
                <line x1="${x}" y1="14" x2="${x}" y2="242" stroke="#000000" stroke-width="1.1"/>
                <circle cx="${x}" cy="234" r="3.4" fill="#000000"/>
                <text x="${x}" y="258" font-family="Inter,sans-serif" font-size="11.5" font-weight="900" text-anchor="middle" fill="#000000">${esc(ev.stage)}</text>
                <text x="${x}" y="276" font-family="Inter,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#000000">${esc(ev.label)}</text>`;
            })
            .join('')}
        </svg>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: bs.heading || 'Step 2 • Written Questions & Father Thames Tour',
        accessNote: bs.accessNote || 'Inspect Punch 1858 cartoon on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: bs.q1Title || 'Slum Courts & Wells', text: bs.q1Text || '' },
          { tag: 'Q2', title: bs.q2Title || '1849 Ignored vs 1858 Action', text: bs.q2Text || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Thames Tour' },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  // Enq 4 (p. 11): 100% Blank d3-geo Britain Protest Outline Map + Step 2 Open-Canvas (Loveless 1834 + Captain Swing QR)
  if (arch === 'd3_geo_significance_matrix') {
    const mapSvg = getInlineSvg(
      r.svg_url || '/images/industrialisation_and_empire/maps/ind_enq4_protest_atlas_mono.svg',
    );
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.mapTitle || 'Step 1 • Blank Britain Protest Map (Locate, Dot & Label Three Protest Regions)')}</div>
        ${r.mapPrompt ? `<div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 3px;">${esc(r.mapPrompt)}</div>` : ''}
        <div style="width: 100%; overflow: hidden; display: flex; justify-content: center;">
          ${mapSvg.replace('<svg ', '<svg style="width: 96mm; height: 72mm; display: block;" ')}
        </div>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: bs.heading || 'Step 2 • Written Questions & Captain Swing Archive Tour',
        accessNote: bs.accessNote || 'Inspect Captain Swing letter on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: bs.q1Title || 'Loveless’s Peaceful Defence (1834)', text: bs.q1Text || '' },
          { tag: 'Q2', title: bs.q2Title || 'Winchester Terror vs 1836 Pardons', text: bs.q2Text || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Swing Tour' },
        canvasLegendLeft: 'Q',
        initialRows: 5,
      })}`;
  }

  // Enq 1 (chronological_causal_web) and Enq 5 (historian_extract_audit) render natively via shared engine.
  return '';
}

const IND_CONFIG = {
  unitId: 'industrialisation_and_empire',
  totalPages: 16,
  dateRange: '1750–1872',
  unitTitle: 'The Industrial Revolution',
  subtitle: 'Steam Power, Funtley Iron, Mill Children, Cholera Cities, Protest & Winning the Secret Ballot',
  versoKickerMeta: 'Key Stage 3 History • The Industrial Revolution (1750–1872)',
  overviewHeading: 'How Did Coal, Factories & Protest Remake Britain?',
  secondOverviewPara:
    'Across five enquiries and a full-colour city gallery, weigh technological breakthroughs against mill labour, cholera slums, and the struggle for votes.',
  versoNoteRows: 23,
  showSharedWriteUpWithMuseum: false,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,
  getLessonBasePage: (idx) => [2, 4, 6, 10, 12][idx],

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Coalbrookdale by Night (1801)',
      imagePath: '/images/ks3_ind/ind_l1_s0_coalbrookdale_by_night_1801.jpg',
      alt: 'Philip James de Loutherbourg, Coalbrookdale by Night (1801)',
      pos: 'center 42%',
    },
    right: {
      badge: '2. Peterloo, Manchester (1819)',
      imagePath: '/images/upgraded/ks3-empire-gw/ind_l4_banner_peterloo_st_peters_field_1819.jpg',
      alt: 'St Peter’s Field, Manchester (Peterloo Massacre, 16 August 1819)',
      pos: 'center 32%',
    },
    creditLine: 'de Loutherbourg (1801, Science Museum PD) • St Peter’s Field, Manchester (1819, PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] 1750',
      note: 'Oak woods cut for charcoal → Navy needed hull timber',
    },
    {
      cue: 'Why pit coal failed?',
      note: 'Coal sulphur made brittle pig iron that snapped under hammers',
    },
    {
      cue: 'Import danger?',
      note: 'Bought 50,000 tons of costly Swedish iron/yr for anchors',
    },
  ],

  centrefold: {
    afterLessonIndex: 3,
    coverDirectoryTitle: 'Centrefold Art Gallery & Audio Tours: Wyld (1852) vs Doré (1872)',
    coverDirectorySub: 'Look → Listen (Audio Tours A & B) → Compare Victorian industrial cities.',
    left: {
      pageNum: 8,
      lessonNum: 3,
      kicker: 'Sheet 4 Centrefold (Left) • Artwork A: 1852 • Royal Panorama',
      heading: 'Look → Listen → Annotate: Manchester from Kersal Moor (1852)',
      imagePath: '/images/upgraded/ks3-empire-gw/ind_l3_banner_manchester_cottonopolis_1852.jpg',
      imageAlt: 'William Wyld, Manchester from Kersal Moor (Cottonopolis), 1852 watercolour',
      captionHtml:
        '<strong>William Wyld</strong>, <em>Manchester from Kersal Moor (“Cottonopolis”)</em> (1852, Royal Collection RCIN 920223, PD)',
      clues: [
        { title: 'Clue 1 (Moor Slope)', detail: 'Who is resting in the green foreground, and how far away are the mills?' },
        { title: 'Clue 2 (Horizon)', detail: 'What stretches across the valley floor behind the distant spire?' },
        { title: 'Clue 3 (River Bend)', detail: 'How calm and clean does the River Irwell appear from this hillside?' },
      ],
      tourId: 'iae_cf_cottonopolis_1852',
      tourLabel: 'A',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Cottonopolis (1852)',
      contextHeading: 'Commissioned Context (1852)',
      contextHtml:
        'Painted for <strong>Queen Victoria</strong> after her 1851 visit, framing Manchester as a prosperous green-ringed skyline.',
      prompt1: 'Step 2 Notes (Artwork A • 1852): What visual choices make booming Manchester look orderly and impressive?',
      prompt2: 'Step 3A • Hidden Silences: Using your notes on Page 6, what street-level slum realities cannot be seen from Kersal Moor?',
      footerQuip: 'Physical Centrefold (Left) • Compare directly with Gustave Doré’s 1872 London engraving on Page 9.',
    },
    right: {
      pageNum: 9,
      lessonNum: 3,
      kicker: 'Sheet 4 Centrefold (Right) • Artwork B: 1872 • Urban Engraving',
      heading: 'Look → Listen → Compare: Over London by Rail (1872)',
      imagePath: '/images/ks3_ind/ind_l3_s0_dore_over_london_by_rail_1872.jpg',
      imageAlt: 'Gustave Doré, Over London by Rail, 1872 engraving',
      captionHtml:
        '<strong>Gustave Doré</strong>, <em>Over London by Rail</em>, from <em>London: A Pilgrimage</em> (1872, Yale Center for British Art, PD)',
      clues: [
        { title: 'Clue 1 (Viaduct)', detail: 'What cuts straight across the rooftops above the brick terraces?' },
        { title: 'Clue 2 (Backyards)', detail: 'How much open space or sunlight reaches each narrow walled yard?' },
        { title: 'Clue 3 (Laundry)', detail: 'What small human details show everyday family life under the smoke?' },
      ],
      tourId: 'iae_cf_over_london_1872',
      tourLabel: 'B',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Over London (1872)',
      contextHeading: 'Archival Context (1872)',
      contextHtml:
        'French artist <strong>Gustave Doré</strong> sketched London’s densely packed working districts beneath smoking railway viaducts.',
      prompt1: 'Step 2 Notes (Artwork B • 1872): Record three specific engraved details showing how industrial progress squeezed working homes:',
      prompt2: 'Step 3B • Centrefold Compare (1852 vs 1872): Why do historians need BOTH Wyld and Doré to judge industrial Britain?',
      prompt2Hint: 'Compare: Artist’s distance • Light vs soot • Whose city is shown?',
      footerQuip: 'Physical Centrefold (Right) • Carry this contrast into Enquiries 4–5 (pp. 10–13).',
    },
  },

  customTaskBody: renderIndCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • 1750–1872',
    anchorDates: [
      { date: '1769–81', event: 'Watt’s Condenser & Rotary Steam Engine' },
      { date: '1783–87', event: 'Cort’s Funtley Iron & Portsmouth Navy Trials' },
      { date: '1819', event: 'Peterloo Massacre at St Peter’s Field, Manchester' },
      { date: '1832–33', event: 'Great Reform Act (£10 Rule) & 1833 Factory Act' },
      { date: '1838–48', event: 'People’s Charter Six Points & Mass Petitions' },
      { date: '1858–72', event: 'Great Stink Sewers & 1872 Secret Ballot Act' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(IND_CONFIG);
}

async function compileIndustrialisationWorkbook() {
  return compileCoreKs3Workbook(IND_CONFIG);
}

if (require.main === module) {
  compileIndustrialisationWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileIndustrialisationWorkbook,
  compileWorkbookHtml,
};
