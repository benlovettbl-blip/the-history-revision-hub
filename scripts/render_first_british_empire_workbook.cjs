/**
 * scripts/render_first_british_empire_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG
 * Unit: Year 8 — The First British Empire (1600–1838)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs`
 */

const { compileCoreKs3Workbook, buildCoreKs3Html, esc } = require('./components/render_core_ks3_workbook.cjs');
const ATLANTIC_MAP = require('./components/atlantic_triangular_map_svg.json');

function renderAccurateAtlanticMapSvg(heightMm = 58) {
  const { W, H, landPathD, eqLine, tropicLine } = ATLANTIC_MAP;
  return `
    <svg viewBox="0 0 ${W} ${H}" style="width: 100%; height: ${heightMm}mm; background: #eef2f6; display: block;" role="img" aria-label="Blank monochrome Atlantic outline map for triangular trade">
      <defs>
        <style type="text/css"><![CDATA[svg, svg g { opacity: 1 !important; }]]></style>
      </defs>
      <rect x="0" y="0" width="${W}" height="${H}" fill="#eef2f6"/>
      <path d="${tropicLine}" fill="none" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <path d="${eqLine}" fill="none" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <path d="${landPathD}" fill="#ffffff" stroke="#000000" stroke-width="1.05" stroke-linejoin="round"/>
      <g transform="translate(454, 272)">
        <polygon points="0,-9 3,2 0,-1 -3,2" fill="#000000"/>
        <text x="0" y="10" font-family="Inter, sans-serif" font-size="7.2" font-weight="900" text-anchor="middle" fill="#000000">N</text>
      </g>
    </svg>`;
}

const FBE_CONFIG = {
  unitId: 'first_british_empire',
  totalPages: 20,
  dateRange: '1600–1838',
  unitTitle: 'The First British Empire',
  subtitle: 'From Bengal & the Transatlantic Slave Trade to Queen Nanny, American Independence & Emancipation',
  versoKickerMeta: 'Key Stage 3 History • The First British Empire (1600–1838)',
  overviewHeading: 'How Did Trade, Slavery & Resistance Build—and Break—an Empire?',
  secondOverviewPara:
    'From Bengal’s 1765 Diwani and the Zong courtroom to Queen Nanny’s Blue Mountains and the 1831 Baptist War, these enquiries uncover how profit, law, and human resistance collided.',
  versoNoteRows: 23,
  getLessonBasePage: (idx) => (idx < 4 ? 2 + idx * 2 : 12 + (idx - 4) * 2),

  coverDiptych: {
    layout: 'side-by-side',
    left: {
      badge: '1. Clive (c. 1773)',
      imagePath: '/images/robert_clive.jpg',
      alt: 'Major-General Robert Clive portrait, c. 1773',
      pos: 'center 18%',
    },
    right: {
      badge: '2. Equiano (1789)',
      imagePath: '/images/ks3_fbe/fbe_l2_s3_olaudah_equiano_frontispiece_1789.jpg',
      alt: 'Olaudah Equiano 1789 portrait frontispiece',
      pos: 'center 18%',
    },
    creditLine: 'Major-General Robert Clive (c. 1773, NPG, PD) • Olaudah Equiano (1789, BL, PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] Charter',
      note: '1600: Elizabeth I grants London merchants Asian monopoly.',
    },
    {
      cue: '1615 • Jahangir',
      note: 'Mughal Empire strong; traders beg for Surat coastal depot.',
    },
    {
      cue: '1707 • Opening',
      note: 'Mughal provinces fracture after 1707, exposing Bengal.',
    },
  ],

  mapRenderer: () => renderAccurateAtlanticMapSvg(58),

  centrefold: {
    afterLessonIndex: 4,
    coverDirectoryTitle: 'Contrasting Artworks Centrefold: Roaring River (1778) vs Roehampton (1832)',
    coverDirectorySub: 'Look → Listen (Audio Tours A & B) → Compare plantation myth against Baptist War resistance.',
    left: {
      pageNum: 10,
      lessonNum: 3,
      kicker: 'Sheet 5 Centrefold (Left) • Artwork A: 1778 • Planter Propaganda Myth',
      heading: 'Look → Listen → Annotate: Roaring River Estate, Jamaica (1778)',
      imagePath: '/images/upgraded/ks3-early/fbe_l3_banner_roaring_river_jamaica_1778.jpg',
      imageAlt: 'James Mason after George Robertson, Roaring River Estate, Jamaica (1778)',
      captionHtml: '<strong>James Mason after George Robertson</strong>, <em>Roaring River Estate, Jamaica</em> (1778, PD)',
      clues: [
        { title: 'Clue 1 (Canopy &amp; River)', detail: 'How do the sunlight, tall palms, and calm stream make this Jamaican estate look to British viewers?' },
        { title: 'Clue 2 (Foreground Figures)', detail: 'What are the figures beside the shallow ford doing—and what is absent from their hands?' },
        { title: 'Clue 3 (Hidden Silences)', detail: 'Scan the whole engraving: which buildings, work gangs, or tools of sugar production did Robertson omit?' },
      ],
      tourId: 'fbe_cf_roaring_river_1778',
      tourLabel: 'A',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Planter’s Myth (1778)',
      contextHeading: 'Commissioned Context (1778)',
      contextHtml: 'Engraved for sugar planter <strong>William Beckford</strong> to hide forced labour behind tranquil scenery.',
      prompt1: 'Step 2 Notes (Artwork A • 1778): What 3 visual choices make plantation slavery look peaceful here?',
      prompt2: 'Step 3A • Hidden Silences: What realities of sugar cane gang labour & Maroon warfare does Robertson omit?',
      footerQuip: 'Physical Centrefold (Left) • Pair directly with Roehampton Estate (1832) on facing Page 11.',
    },
    right: {
      pageNum: 11,
      lessonNum: 7,
      kicker: 'Sheet 5 Centrefold (Right) • Artwork B: 1832 • Enslaved Resistance From Below',
      heading: 'Look → Listen → Compare: Destruction of Roehampton Estate (1832)',
      imagePath: '/images/ks3_fbe/fbe_l7_b2_duperly_roehampton_baptist_war_1832.jpg',
      imageAlt: 'Adolphe Duperly, Destruction of the Roehampton Estate, January 1832 (Baptist War)',
      captionHtml: '<strong>Adolphe Duperly</strong>, <em>Destruction of the Roehampton Estate, Jan 1832</em> (Jamaica, PD)',
      clues: [
        { title: 'Clue 1 (Centre Buildings)', detail: 'Which exact plantation buildings are burning in the middle of Duperly’s print?' },
        { title: 'Clue 2 (Foreground &amp; Ridge)', detail: 'What are the figures along the lane and ridge carrying, and how are they organised?' },
        { title: 'Clue 3 (Hills &amp; Distance)', detail: 'Look along the upper hillside: who else is moving through the valley, and how does the mood shift from Page 10?' },
      ],
      tourId: 'fbe_cf_roehampton_1832',
      tourLabel: 'B',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Roehampton (1832)',
      contextHeading: 'Archival Context (Jan 1832)',
      contextHtml: 'Drawn during <strong>Sam Sharpe’s Baptist War</strong> (60,000+ strikers), hastening the 1833 Act.',
      prompt1: 'Step 2 Notes (Lithograph B • 1832): How does Duperly depict organised rebellion across the plantation?',
      prompt2: 'Step 3B • Centrefold Comparison (1778 vs 1832): How does Roehampton shatter Robertson’s 1778 myth?',
      prompt2Hint: 'Compare: Who controls the landscape? • How are enslaved people shown? • Why did 1832 frighten Westminster?',
      footerQuip: 'Physical Centrefold (Right) • Carry this 1778 vs 1832 contrast into Enquiries 5–7 (pp. 12–17).',
    },
  },

  backCover: {
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • 1600–1838',
    anchorDates: [
      { date: '1600 & 1757', event: 'East India Company Royal Charter; Clive & Mir Jafar seize Bengal at Plassey' },
      { date: '1739 & 1783', event: 'Queen Nanny’s Maroon Peace Treaty in Jamaica; 1783 Zong insurance appeal' },
      { date: '1765–1776', event: 'Stamp Act crisis, Boston Tea Party & US Declaration of Independence' },
      { date: '1781–1783', event: 'Siege of Yorktown, Treaty of Paris & Book of Negroes Black Loyalist exodus' },
      { date: '1791–1807', event: 'Haitian Revolution, Equiano & Sugar Boycott lead to 1807 Slave Trade Act' },
      { date: '1831–1838', event: 'Sam Sharpe’s Baptist War, £20m slaveholder payout & full emancipation (1838)' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(FBE_CONFIG);
}

async function compileFirstBritishEmpireWorkbook() {
  return compileCoreKs3Workbook(FBE_CONFIG);
}

if (require.main === module) {
  compileFirstBritishEmpireWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileFirstBritishEmpireWorkbook,
  compileWorkbookHtml,
};
