/**
 * scripts/render_first_british_empire_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG
 * Unit: Year 8 — The First British Empire (1600–1838)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs`
 */

const { compileCoreKs3Workbook, buildCoreKs3Html, esc } = require('./components/render_core_ks3_workbook.cjs');
const ATLANTIC_MAP = require('./components/atlantic_triangular_map_svg.json');

function renderAccurateAtlanticMapSvg(heightMm = 65) {
  const { W, H, landPathD, eqLine, tropicLine, ports, coords } = ATLANTIC_MAP;
  return `
    <svg viewBox="0 0 ${W} ${H}" style="width: 100%; height: ${heightMm}mm; background: #ffffff; display: block;">
      <defs>
        <marker id="trade-arr" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
          <polygon points="0,0.5 8,4 0,7.5" fill="#000000"/>
        </marker>
        <pattern id="land-dots" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.55" fill="#94a3b8"/>
        </pattern>
      </defs>

      <path d="${tropicLine}" fill="none" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <text x="14" y="167" font-family="Inter, sans-serif" font-size="6.8" font-weight="700" fill="#475569">Tropic of Cancer</text>
      <path d="${eqLine}" fill="none" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <text x="14" y="263" font-family="Inter, sans-serif" font-size="6.8" font-weight="700" fill="#475569">Equator (0°)</text>

      <path d="${landPathD}" fill="#f1f5f9" stroke="none"/>
      <path d="${landPathD}" fill="url(#land-dots)" stroke="#000000" stroke-width="1.05" stroke-linejoin="round"/>

      <text x="404" y="14" font-family="Inter, sans-serif" font-size="8.4" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">BRITAIN</text>
      <text x="418" y="68" font-family="Inter, sans-serif" font-size="8.2" font-weight="800" fill="#000000" letter-spacing="0.5" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">EUROPE</text>
      <text x="418" y="198" font-family="Inter, sans-serif" font-size="9" font-weight="900" fill="#000000" letter-spacing="0.6" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">WEST</text>
      <text x="418" y="209" font-family="Inter, sans-serif" font-size="9" font-weight="900" fill="#000000" letter-spacing="0.6" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">AFRICA</text>
      <text x="38" y="48" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">NORTH</text>
      <text x="38" y="58" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">AMERICA</text>
      <text x="88" y="170" font-family="Inter, sans-serif" font-size="8.2" font-weight="900" fill="#000000" letter-spacing="0.3" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">CARIBBEAN</text>
      <text x="128" y="286" font-family="Inter, sans-serif" font-size="8.4" font-weight="900" fill="#000000" letter-spacing="0.4" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">SOUTH AMERICA</text>
      <text x="242" y="136" font-family="Inter, sans-serif" font-size="8.5" font-weight="800" font-style="italic" fill="#334155" text-anchor="middle" letter-spacing="1.2">ATLANTIC OCEAN</text>

      <g transform="translate(454, 272)">
        <circle cx="0" cy="0" r="11" fill="#ffffff" stroke="#000000" stroke-width="1"/>
        <polygon points="0,-9 3,2 0,-1 -3,2" fill="#000000"/>
        <text x="0" y="8.5" font-family="Inter, sans-serif" font-size="7.0" font-weight="900" text-anchor="middle" fill="#000000">N</text>
      </g>

      ${ports
        .map(
          (p) => `
        <circle cx="${p.x}" cy="${p.y}" r="2.6" fill="#000000" stroke="#ffffff" stroke-width="0.9"/>
        <text x="${(p.x + p.dx).toFixed(1)}" y="${(p.y + p.dy).toFixed(1)}" font-family="Inter, sans-serif" font-size="7.3" font-weight="800" text-anchor="${p.anchor}" fill="#000000" paint-order="stroke" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round">${esc(p.name)}</text>`,
        )
        .join('')}

      <path d="M ${coords.ukX - 6} ${coords.ukY + 6} C 330 105, 326 190, ${coords.waX - 8} ${coords.waY - 4}" fill="none" stroke="#000000" stroke-width="2.4" marker-end="url(#trade-arr)"/>
      <rect x="307" y="136" width="46" height="17" rx="3" fill="#000000"/>
      <text x="330" y="147.5" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#ffffff" text-anchor="middle">LEG 1</text>

      <path d="M ${coords.waX - 18} ${coords.waY + 2} C 285 256, 205 236, ${coords.carX + 26} ${coords.carY + 12}" fill="none" stroke="#000000" stroke-width="2.7" marker-end="url(#trade-arr)"/>
      <rect x="248" y="226" width="46" height="17" rx="3" fill="#000000"/>
      <text x="271" y="237.5" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#ffffff" text-anchor="middle">LEG 2</text>

      <path d="M ${coords.naX + 14} ${coords.naY - 6} C 185 52, 285 28, ${coords.ukX - 14} ${coords.ukY - 4}" fill="none" stroke="#000000" stroke-width="2.4" marker-end="url(#trade-arr)"/>
      <rect x="210" y="42" width="46" height="17" rx="3" fill="#000000"/>
      <text x="233" y="53.5" font-family="Inter, sans-serif" font-size="8.5" font-weight="900" fill="#ffffff" text-anchor="middle">LEG 3</text>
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

  mapRenderer: () => renderAccurateAtlanticMapSvg(65),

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
        { title: 'Clue 1 (Canopy)', detail: 'Sunlit royal palms &amp; lush riverside parkland.' },
        { title: 'Clue 2 (Shallow Ford)', detail: 'Calm figures beside a basket &amp; grazing cattle.' },
        { title: 'Clue 3 (Hidden Labour)', detail: 'Zero cane gangs, overseers, or boiling houses.' },
      ],
      tourId: 'fbe_cf_roaring_river_1778',
      tourLabel: 'A',
      narratorLabel: 'Male Historian (~40s)',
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
        { title: 'Clue 1 (Centre Blaze)', detail: 'Sugar mill &amp; boiling works engulfed in orange flames.' },
        { title: 'Clue 2 (Ridge)', detail: 'Enslaved fighters raising burning torches high.' },
        { title: 'Clue 3 (Hillside)', detail: 'Conch-horn signallers, estate huts &amp; distant militia.' },
      ],
      tourId: 'fbe_cf_roehampton_1832',
      tourLabel: 'B',
      narratorLabel: 'Female Historian (~37s)',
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
