/**
 * scripts/render_australia_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG + UNEXPECTED MUSEUM
 * Unit: Year 8 — Australia: Country & Empire (1770–1901) (`australia`)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`)
 *
 * 16-Page Architecture (4 Folded A3 Sheets, Zero Filler):
 *  - Page 1 (Front Cover): Dual-Perspective Archival Diptych (Talmage 1937 + Day of Mourning 1938)
 *  - Pages 2–7 (Enquiries 1–3 × 2 Facing Pages):
 *      * Left Verso (pp. 2, 4, 6): Single-Page Lesson Notes (5-Stage Roadmap, Worked Stage 1 on p. 2,
 *        35mm Cue Margin + 23 × 8.5mm open lines + 6-term Key Words Checklist)
 *      * Right Recto (pp. 3, 5, 7 — Fluid Content-First, >= 9.0pt, Zero Bottom Write-Up Strips):
 *          - Enq 1 (p. 3): Open 4-Anchor Causation Web + Q-Only Open-Canvas & Tupaia Chart Tour QR
 *          - Enq 2 (p. 5): 100% Blank d3-geo Two-Panel First Fleet/Sydney Map + 1788 Female Convict Letter & Fowkes Plan Tour QR
 *          - Enq 3 (p. 7): Borderless Centrepiece Source Halo (Bennelong 1798) + Patyegarang Extract & Bennelong Tour QR
 *  - Pages 8–9 (Sheet 4 Physical Centrefold — Full Colour, Zero-Spoiler Look Clues):
 *      * Joseph Lycett (c. 1824 Macarthur’s Estate) vs Benjamin Duterrau (1840 The Conciliation) + Studio Audio Tours
 *  - Pages 10–13 (Enquiries 4–5 × 2 Facing Pages):
 *      * Enq 4 (p. 11): Historians’ Debate Audit Table (Reynolds 1981 vs Windschuttle 2002, Blank Cells) + Proclamation Board QR
 *      * Enq 5 (p. 13): 3-Row Democracy & Exclusion Paradox Matrix (Blank Cells) + 1938 Day of Mourning QR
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

function renderAusCustomTaskBody(cfg, r, helpers) {
  const { renderOpenCanvasPromptBank } = helpers;
  const arch = r.archetype;

  // Enq 2 (p. 5): 100% Blank d3-geo Two-Panel Voyage & Sydney Coastline Map + Step 2 Open-Canvas
  if (arch === 'd3_geo_significance_matrix') {
    const mapSvg = getInlineSvg(
      r.svg_url || '/images/australia/maps/aus_enq2_first_fleet_sydney_mono.svg',
    );
    const bs = r.bottomSource || {};
    return `
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div class="core-step-head">${esc(r.mapTitle || 'Step 1 • Blank Two-Panel Voyage & Sydney Coastline Map (Trace & Mark Key Sites)')}</div>
        ${r.mapPrompt ? `<div data-pupil-text="true" class="core-pupil-copy" style="font-weight: 700; margin-bottom: 3px;">${esc(r.mapPrompt)}</div>` : ''}
        <div style="width: 100%; overflow: hidden; display: flex; justify-content: center;">
          ${mapSvg.replace('<svg ', '<svg style="width: 162mm; height: 61mm; display: block;" ')}
        </div>
      </div>
      ${renderOpenCanvasPromptBank({
        heading: bs.heading || 'Step 2 • Written Questions & Sydney Cove Plan Tour',
        accessNote: bs.accessNote || 'Inspect Francis Fowkes’s 1788 plan on Whiteboard or scan QR at home',
        extract: bs.extract ? { text: bs.extract, attribution: bs.attribution } : null,
        prompts: [
          { tag: 'Q1', title: bs.q1Title || 'Why Leave Botany Bay?', text: bs.q1Text || '' },
          { tag: 'Q2', title: bs.q2Title || 'First-Year Survival Gamble', text: bs.q2Text || '' },
        ],
        qr: { tourId: bs.tourId, qrLabel: bs.qrLabel || 'Sydney Plan' },
        canvasLegendLeft: 'Q',
        initialRows: 6,
      })}`;
  }

  return '';
}

const AUS_CONFIG = {
  unitId: 'australia',
  totalPages: 16,
  dateRange: '1770–1901',
  unitTitle: 'Australia: Country & Empire',
  subtitle: 'Cook, Tupaia, First Fleet, Pemulwuy, Frontier Wars, Goldfields Democracy & Mabo',
  versoKickerMeta: 'Key Stage 3 History • Australia: Country & Empire (1770–1901)',
  overviewHeading: 'How Was Australia Claimed, Contested & Remade?',
  secondOverviewPara:
    'Across five enquiries and a full-colour frontier gallery, weigh Indigenous resilience, penal settlement, frontier wars, goldfields votes, and 1992 Native Title.',
  versoNoteRows: 23,
  showSharedWriteUpWithMuseum: false,
  showSharedWriteUpSpread: false,
  showRightPageWriteUpStrip: false,
  getLessonBasePage: (idx) => [2, 4, 6, 10, 12][idx],

  coverDiptych: {
    layout: 'stacked',
    left: {
      badge: '1. Founding of Australia (1937)',
      imagePath: '/images/ks3_aus/aus_l2_card_founding_australia_sydney_cove_1788.jpg',
      alt: 'Algernon Talmage, The Founding of Australia by Captain Arthur Phillip RN, 1788 (painted 1937)',
      pos: 'center 58%',
    },
    right: {
      badge: '2. Day of Mourning, Sydney (1938)',
      imagePath: '/images/upgraded/ks3-empire-gw/aus_l5_srce_day_of_mourning_hall_1938.jpg',
      alt: 'Aborigines Progressive Association delegates at Australian Hall, Sydney, 26 January 1938',
      pos: 'center 28%',
    },
    creditLine: 'Talmage (1937, State Library of NSW PD) • Australian Hall Protest (1938, SLNSW PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] 1768',
      note: 'Public: Royal Society sent Endeavour to watch Venus from Tahiti',
    },
    {
      cue: 'Red-wax orders?',
      note: 'Secret Admiralty pages ordered Cook south to find Terra Australis',
    },
    {
      cue: 'Imperial motive?',
      note: 'Claim southern lands for King George III ahead of French rivals',
    },
  ],

  centrefold: {
    afterLessonIndex: 3,
    coverDirectoryTitle: 'Centrefold Art Gallery & Audio Tours: Lycett (c. 1824) vs Duterrau (1840)',
    coverDirectorySub: 'Look → Listen (Audio Tours A & B) → Weigh pastoral empire vs frontier conflict.',
    left: {
      pageNum: 8,
      lessonNum: 4,
      kicker: 'Sheet 4 Centrefold (Left) • Artwork A: c. 1824 • Colonial Watercolour',
      heading: 'Look → Listen → Annotate: Macarthur’s Parramatta Estate (c. 1824)',
      imagePath: '/images/upgraded/ks3-empire-gw/aus_l4_blk3_macarthur_estate_parramatta_lycett.jpg',
      imageAlt: 'Joseph Lycett, Elizabeth Farm / John Macarthur’s Estate at Parramatta, New South Wales, c. 1824 watercolour',
      captionHtml:
        '<strong>Joseph Lycett</strong>, <em>John Macarthur’s Estate, Parramatta</em> (c. 1824, British Library / PD)',
      clues: [
        { title: 'Clue 1 (Fields & Trees)', detail: 'How has the painted hillside around the homestead been altered?' },
        { title: 'Clue 2 (Workers & Travel)', detail: 'What forms of rural work or transport appear along the river lane?' },
        { title: 'Clue 3 (Notice Who Is Missing)', detail: 'Who cared for this Country before 1788, yet is absent from the scene?' },
      ],
      tourId: 'aus_cf_macarthur_estate_1824',
      tourLabel: 'A',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Macarthur’s Estate (c. 1824)',
      contextHeading: 'Artist & Patron (c. 1824)',
      contextHtml:
        'Transported convict artist <strong>Joseph Lycett</strong> painted wealthy Merino wool-grower estates to promote New South Wales back in Britain.',
      prompt1: 'Step 2 Notes (Artwork A • c. 1824): Record three visual choices that make this Parramatta wool estate look peaceful:',
      prompt2: 'Step 3A • What Is Painted Out?: Using your notes on Page 6 (revisit after Enquiry 4, pp. 10–11), what realities on Dharug rivers are missing here?',
      footerQuip: 'Physical Centrefold (Left) • Compare directly with Benjamin Duterrau’s 1840 painting on Page 9.',
    },
    right: {
      pageNum: 9,
      lessonNum: 4,
      kicker: 'Sheet 4 Centrefold (Right) • Artwork B: 1840 • Tasmania History Painting',
      heading: 'Look → Listen → Compare: The Conciliation (1840)',
      imagePath: '/images/ks3_aus/aus_l4_b1_tasmania_black_war_conciliation_duterrau.jpg',
      imageAlt: 'Benjamin Duterrau, The Conciliation, 1840 oil painting',
      captionHtml:
        '<strong>Benjamin Duterrau</strong>, <em>The Conciliation</em> (1840, Tasmanian Museum &amp; Art Gallery, PD)',
      clues: [
        { title: 'Clue 1 (The Centre Figure)', detail: 'Compare Conciliator Robinson’s coat and raised hand with the Palawa group.' },
        { title: 'Clue 2 (The Spears)', detail: 'Look closely at how the warriors hold their hunting spears across the canvas.' },
        { title: 'Clue 3 (Quiet Gestures)', detail: 'How do Truganini and Woureddy face one another beside the central handshake?' },
      ],
      tourId: 'aus_cf_conciliation_1840',
      tourLabel: 'B',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'The Conciliation (1840)',
      contextHeading: 'Black War Aftermath (1840)',
      contextHtml:
        'Painted in Hobart ten years after the 1830 truce talks, framing <strong>George Robinson</strong> and <strong>Truganini</strong> before bleak Wybalenna exile.',
      prompt1: 'Step 2 Notes (Artwork B • 1840): How did Duterrau arrange bodies, eyes, and weapons to tell his British audience a comforting story?',
      prompt2: 'Step 3B • Centrefold Compare (c. 1824 vs 1840): Why must historians read Lycett and Duterrau alongside Wybalenna’s death toll?',
      prompt2Hint: 'Compare: Who paid the artist • Who is left out • What happened next',
      footerQuip: 'Physical Centrefold (Right) • Carry this contrast into Enquiries 4–5 (pp. 10–13).',
    },
  },

  customTaskBody: renderAusCustomTaskBody,

  backCover: {
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • 1770–1901',
    anchorDates: [
      { date: '1770', event: 'Cook & Tupaia Chart East Coast; Claim at Bedanug' },
      { date: '1788', event: 'First Fleet Reaches Kamay & Founds Warrane (Sydney Cove)' },
      { date: '1789–1802', event: 'Smallpox Outbreak, Bennelong & Pemulwuy’s Resistance' },
      { date: '1828–38', event: 'Tasmanian Black War, Wybalenna & Myall Creek Trial' },
      { date: '1851–54', event: 'Victorian Gold Rush & Eureka Stockade Rebellion' },
      { date: '1901–92', event: 'White Australia Policy, 1938 Day of Mourning & Mabo Ruling' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(AUS_CONFIG);
}

async function compileAustraliaWorkbook() {
  return compileCoreKs3Workbook(AUS_CONFIG);
}

if (require.main === module) {
  compileAustraliaWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileAustraliaWorkbook,
  compileWorkbookHtml,
};
