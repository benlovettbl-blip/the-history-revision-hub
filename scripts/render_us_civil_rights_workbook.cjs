/**
 * scripts/render_us_civil_rights_workbook.cjs
 *
 * CORE KS3 EDITION v2 — DECLARATIVE UNIT CONFIG
 * Unit: Year 9 — US Civil Rights & Global Protest (1954–1968)
 * Engine: `scripts/components/render_core_ks3_workbook.cjs`
 */

const fs = require('fs');
const path = require('path');
const { compileCoreKs3Workbook, buildCoreKs3Html } = require('./components/render_core_ks3_workbook.cjs');

const ROOT = path.resolve(__dirname, '..');

function renderUsCivilRightsMapSvg(heightMm = 63) {
  const svgPath = path.join(ROOT, 'public', 'images', 'us_civil_rights', 'maps', 'uscr_enq3_sitins_freedom_rides_mono.svg');
  let raw = fs.readFileSync(svgPath, 'utf8').replace(/<\?xml[^>]*>\s*/i, '').trim();
  raw = raw.replace(/<svg\b([^>]*)>/i, (m, attrs) => {
    const cleaned = attrs
      .replace(/\s+(?:width|height|style)=["'][^"']*["']/gi, '');
    return `<svg${cleaned} style="width: 100%; height: ${heightMm}mm; background: #ffffff; display: block;">`;
  });
  return raw;
}

const USCR_CONFIG = {
  unitId: 'us_civil_rights',
  totalPages: 20,
  dateRange: '1954–1968',
  unitTitle: 'US Civil Rights & Global Protest',
  subtitle: 'From Jim Crow, Montgomery & Student Sit-Ins to Selma, Black Power & Britain’s 1963 Bristol Bus Boycott',
  versoKickerMeta: 'Key Stage 3 History • US Civil Rights & Global Protest (1954–1968)',
  overviewHeading: 'How Did Ordinary People Break Segregation—and Echo Globally?',
  secondOverviewPara:
    'From Montgomery buses and Greensboro lunch counters to Bloody Sunday, Malcolm X, and Bristol’s 1963 Bus Boycott, these enquiries trace how grassroots protest reshaped law on both sides of the Atlantic.',
  showRightPageWriteUpStrip: false,
  versoNoteRows: 23,
  getLessonBasePage: (idx) => (idx < 4 ? 2 + idx * 2 : 12 + (idx - 4) * 2),

  coverDiptych: {
    layout: 'side-by-side',
    left: {
      badge: '1. Montgomery (1956)',
      imagePath: '/units/usa/assets/sources/rosa-parks-bus-1956.jpg',
      alt: 'Rosa Parks seated near the front of an integrated Montgomery bus, December 1956',
      pos: 'center 24%',
    },
    right: {
      badge: '2. Bristol (1963)',
      imagePath: '/images/post_war_britain/bristol_bus_boycott_student_march_1963.jpg',
      alt: 'Bristol University students marching against the colour bar in May 1963',
      pos: 'center 30%',
    },
    creditLine: 'Rosa Parks (1956, LOC/PD) • Bristol Bus Boycott March (May 1963, PD)',
  },

  workedStage1Model: [
    {
      cue: 'Example [1.1] Jim Crow',
      note: '17 Southern states enforced "separate but equal" laws.',
    },
    {
      cue: 'Schools & Cash',
      note: 'Black schools got worn textbooks, fewer buses, lower pay.',
    },
    {
      cue: 'Lost Ballot',
      note: 'Rigged reading tests & poll taxes kept Black voters off juries.',
    },
  ],

  mapRenderer: () => renderUsCivilRightsMapSvg(64),

  centrefold: {
    afterLessonIndex: 4,
    coverDirectoryTitle: 'Centrefold: Little Rock (1957) vs Selma (1965)',
    coverDirectorySub: 'Look → Listen (Audio Tours A & B) → Compare 1957 vs 1965 protest.',
    left: {
      pageNum: 10,
      lessonNum: 2,
      kicker: 'Sheet 5 Centrefold (Left) • Photograph A: Sept 1957 • Federal Court Enforcement',
      heading: 'Look → Listen → Annotate: 101st Airborne at Little Rock (1957)',
      imagePath: '/images/usa/kt1/usa_l02_101st_airborne_little_rock_1957.jpg',
      imageAlt: 'US paratroopers of the 101st Airborne escorting the Little Rock Nine inside Central High School, September 1957',
      captionHtml: '<strong>US National Archives (NARA)</strong>, <em>101st Airborne escorting the Little Rock Nine</em> (Sept 1957, PD)',
      clues: [
        { title: 'Clue 1 (Foreground)', detail: 'Inspect the uniforms, helmets, and equipment carried by the men on both sides.' },
        { title: 'Clue 2 (Centre)', detail: 'Look at the convoy cars and the teenagers walking beside them towards the school.' },
        { title: 'Clue 3 (Setting)', detail: 'Notice the quiet residential street and school entrance—not a battlefield, yet under guard.' },
      ],
      tourId: 'uscr_cf_little_rock_1957',
      tourLabel: 'A',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Little Rock (1957)',
      contextHeading: 'Historical Context (Sept 1957)',
      contextHtml: 'Nine Black students entered Central High School in Little Rock, Arkansas on <strong>25 September 1957</strong>—three years after <em>Brown v. Board</em>.',
      prompt1: 'Step 2 Notes (Photo A • 1957): Which 3 visual details show armed protection was needed for nine teenagers?',
      prompt2: 'Step 3A • Cold War Pressure: Why did mob scenes outside Central High force a reluctant president to act?',
      footerQuip: 'Physical Centrefold (Left) • Pair directly with Selma Highway 80 (1965) on facing Page 11.',
    },
    right: {
      pageNum: 11,
      lessonNum: 5,
      kicker: 'Sheet 5 Centrefold (Right) • Photograph B: Mar 1965 • Mass Voting Breakthrough',
      heading: 'Look → Listen → Compare: Selma to Montgomery Front Line (1965)',
      imagePath: '/images/usa/kt2/usa_l2_2_b3_selma_march_frontline_1965.jpg',
      imageAlt: 'Martin Luther King Jr., Coretta Scott King, and Ralph Bunche marching along Highway 80 from Selma to Montgomery, March 1965',
      captionHtml: '<strong>Library of Congress (LOC)</strong>, <em>Selma to Montgomery March Front Line</em> (March 1965, PD)',
      clues: [
        { title: 'Clue 1 (Front Row)', detail: 'Inspect who is walking together at the front and how they hold their arms.' },
        { title: 'Clue 2 (Background)', detail: 'Look closely at the marchers standing side by side across the front row and behind them—who joined this march together?' },
        { title: 'Clue 3 (Contrast)', detail: 'Compare the faces and atmosphere here against Little Rock on Page 10.' },
      ],
      tourId: 'uscr_cf_selma_frontline_1965',
      tourLabel: 'B',
      narratorLabel: 'Play on Whiteboard or scan at home',
      tourShortTitle: 'Selma Front Line (1965)',
      contextHeading: 'Historical Context (Mar 1965)',
      contextHtml: 'Photographed along US Highway 80 between Selma and Montgomery in late <strong>March 1965</strong>, two weeks after <strong>Bloody Sunday</strong>.',
      prompt1: 'Step 2 Notes (Photo B • 1965): How does this Highway 80 photograph show a broader, more confident movement?',
      prompt2: 'Step 3B • Centrefold Comparison (1957 vs 1965): How did protest change from Little Rock to Selma?',
      prompt2Hint: 'Compare: who marched, the size and mood of the crowd, and how US presidents responded.',
      footerQuip: 'Physical Centrefold (Right) • Carry this 1957 vs 1965 contrast into Enquiries 5–7 (pp. 12–17).',
    },
  },

  backCover: {
    yearLabel: 'KEY STAGE 3 DEPTH STUDY • 1954–1968',
    anchorDates: [
      { date: '1954–1955', event: 'Brown v. Board outlaws school segregation; Emmett Till killed in Mississippi' },
      { date: '1955–1957', event: '381-day Montgomery Bus Boycott; 101st Airborne protects Little Rock Nine' },
      { date: '1960–1961', event: 'Greensboro sit-ins, SNCC founded & Freedom Rides win 1961 ICC terminal ban' },
      { date: '1963–1964', event: 'Birmingham Children’s Crusade, 250,000 March on Washington & Civil Rights Act' },
      { date: '1964–1965', event: 'Freedom Summer, Selma Bloody Sunday & 1965 Voting Rights Act' },
      { date: '1963–1968', event: 'Bristol Bus Boycott won (28 Aug 1963), Black Power, UK Race Acts & Mexico 1968' },
    ],
  },
};

function compileWorkbookHtml() {
  return buildCoreKs3Html(USCR_CONFIG);
}

async function compileUsCivilRightsWorkbook() {
  return compileCoreKs3Workbook(USCR_CONFIG);
}

if (require.main === module) {
  compileUsCivilRightsWorkbook().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
}

module.exports = {
  compileUsCivilRightsWorkbook,
  compileWorkbookHtml,
};
