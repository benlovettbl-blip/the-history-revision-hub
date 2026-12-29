/**
 * HistoryStep — Gold-Standard Two-Page Spread Pupil Workbook Engine
 *
 * Target: Russia and the Soviet Union, 1917–41 (Pearson Edexcel GCSE Paper 3, Option 30 • 1HI0/30)
 * Compiles FOUR 20-Page Colour-Cover Monochrome-Interior Booklets (KT1–KT4)
 * AND the 80-Page Combined Master Workbook (`russia_soviet_union_pupil_workbook_MASTER.pdf`):
 *   - KT1: The Revolutions of 1917 (20p)
 *   - KT2: The Bolsheviks in Power, 1917–24 (20p)
 *   - KT3: Stalin’s Rise to Power and Dictatorship, 1924–41 (20p)
 *   - KT4: Economic and Social Changes, 1924–41 (20p)
 *
 * Gold Standard Invariants Enforced:
 *   - Single-layer mirrored narrow margins (@page margin: 0; verso 7/9/7/6mm; recto 7/6/7/9mm)
 *   - Split-column colour Front Cover (Eyes-First verified art, auto-sized Lora blurb >= 9pt,
 *     untruncated Pearson 1HI0/30 Topic Checklist via getCoverAutoFitScript(), 4-card Paper 3 Exam Guide)
 *   - Pure #000000 monochrome interior + Natural Earth GIS Era Atlas inside each KT Timeline Spread
 *   - Open Exercise-Book Verso Spines (16mm margin rule + data-auto-lines 8.5mm + 10-term shuffled vocab grid)
 *   - Stage 1 worked historian shorthand ONLY on KT1 Lesson 1 (Page 4)
 *   - Borderless open 8.5mm handwriting lines + unboxed bold Mark labels on all Recto & Section B pages
 *   - Page 20 Outside Back Cover & Expanded Assessment Record modeled on `renderWfBackCover`
 *   - Strict check_overflows.cjs --strict + pdf-parse (20/20p & 80/80p) + < 18 MiB Master PDF gate
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');
const {
  renderVersoLessonQr,
  generateQrSvg,
  getCoverAutoFitScript,
} = require('./components/render_standard_cover.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');
const {
  RUSSIA_FOOTERS,
  RUSSIA_KEY_TOPICS_METADATA,
} = require('./components/russia_workbook_metadata.cjs');
const {
  renderPaper3V3SkillLabRecto,
  getAutoFillWritingLinesScript,
} = require('./components/render_paper3_v3_skill_labs.cjs');
const { RUSSIA_ENQUIRY_CONFIGS } = require('./components/russia_enquiry_configs.cjs');
const RUSSIA_SECTION_B = require('./components/russia_section_b_data.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historystep.co.uk';

const SPEC_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper3_30_russia_soviet_union.json'), 'utf8'),
);
const UNIT_DATA = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'russia_soviet_union.json'), 'utf8'),
);
const LESSON_MAP = Object.fromEntries((UNIT_DATA.lessons || []).map((l) => [l.id, l]));

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const RSU_EXTRA_STYLE = `
  <style>
    .task-line, .wb-ruled-line, .cornell-row {
      height: 8.5mm !important;
      flex: none !important;
      border-bottom: 1.0px solid #000000;
      width: 100%;
      margin: 0;
      box-sizing: border-box;
    }
    svg g {
      opacity: 1 !important;
    }
    .exam-provenance-pill {
      font-family: 'Inter', sans-serif;
      font-size: 5.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      padding: 1px 5px;
      border-radius: 2px;
      border: 1.2px solid #000000;
      background: #ffffff;
      color: #000000;
      white-space: nowrap;
      display: inline-block;
    }
    .exam-provenance-pill.forecast {
      background: #000000;
      color: #ffffff;
    }
    .exam-provenance-pill.unexamined {
      background: #f4f4f5;
      color: #000000;
    }
    @media print {
      .page:last-of-type, .a4-page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }
    ${getGcseBackCoverCss()}
  </style>
`;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanStem(q) {
  return String(q || '')
    .replace(/^(?:Q?\d+(?:\([a-d]\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*4(?:\s*marks?)?\s*SPaG)?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(
    /\[(\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?)\]/gi,
    '<span style="white-space: nowrap;">[$1]</span>',
  );
}

const SHUFFLE_ORDER = [4, 1, 8, 2, 6, 0, 9, 3, 7, 5];

function getShuffledVocab10(cfg) {
  const raw = String(cfg.wordBank || '')
    .split(/\s*(?:•|&bull;)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  const ten = raw.slice(0, 10);
  if (ten.length < 10) return ten;
  return SHUFFLE_ORDER.map((i) => ten[i]).filter(Boolean);
}

const PROVENANCE_PILL_ROTATION = [
  { cls: 'forecast', text: '★ High-Yield Focus' },
  { cls: 'unexamined', text: 'Specification Target' },
  { cls: 'forecast', text: '★ High-Yield Focus' },
  { cls: 'unexamined', text: 'Specification Target' },
];

const ATLAS_BY_KT = {
  KT1: {
    svgPath: '/images/russia_soviet_union/atlas/rsu_atlas_kt1_1917_revolutions.svg',
    caption: 'Cartographic Reference: Petrograd, Moscow, Pskov & Mogilev HQ during the 1917 Revolutions',
  },
  KT2: {
    svgPath: '/images/russia_soviet_union/atlas/rsu_atlas_kt2_civil_war_brest_litovsk.svg',
    caption: 'Cartographic Reference: Brest-Litovsk Losses, Red Railway Heartland & Divided White Fronts (1918–21)',
  },
  KT3: {
    svgPath: '/images/russia_soviet_union/atlas/rsu_atlas_kt3_stalin_terror_gulags.svg',
    caption: 'Cartographic Reference: Moscow Show Trials & Arctic/Siberian Gulag Forced Labour Network (1934–41)',
  },
  KT4: {
    svgPath: '/images/russia_soviet_union/atlas/rsu_atlas_kt4_plans_collectivisation_deportations.svg',
    caption: 'Cartographic Reference: Five-Year Plan Industrial Cities, 1932–33 Famine Belt & Ethnic Deportations (1928–41)',
  },
};

// Eyes-First Verified Cover Artwork, Overview Copy & 6 Anchor Dates per Key Topic
const COVER_DETAILS = {
  KT1: {
    imgRel: '/images/russia_soviet_union/cover_kt1_1917_revolution.jpg',
    isLandscape: true,
    alt: 'Barricades erected along snowy Petrograd streets during the revolutionary crisis of early 1917',
    title: 'Armed Soldiers and Citizens at Petrograd Street Barricades',
    photographer: 'Contemporary Press Photograph',
    date: 'Early 1917',
    repository: 'Archival Collection (Public Domain)',
    heading: 'From Romanov Autocracy to Red October',
    para1:
      'Exhausted by five million war casualties, 300% price inflation, and freezing Petrograd bread queues, women workers and mutinous soldiers ended three hundred years of Tsarism in eight days—forcing Nicholas II to abdicate at Pskov in March 1917.',
    para2:
      'Unelected Provisional ministers shared brittle Dual Control with the Petrograd Soviet while continuing the war and delaying land reform. Returning behind Peace, Bread, and Land, Lenin and Trotsky’s Red Guards captured Petrograd on 25 October 1917.',
    discussionPrompt:
      'Did the Bolsheviks win power in October 1917 mainly through Lenin and Trotsky’s planning, or because the Provisional Government collapsed from within?',
    anchorDates: [
      { date: 'Aug 1915', event: 'Tsar Nicholas II takes personal command at Mogilev' },
      { date: '23–27 Feb 1917', event: 'Women’s Day marches swell into general strike & mutiny' },
      { date: '2 Mar 1917', event: 'Nicholas II abdicates at Pskov; Dual Control begins' },
      { date: 'Apr 1917', event: 'Lenin issues April Theses: Peace, Bread and Land' },
      { date: 'Aug 1917', event: 'Kornilov Revolt leaves 40,000 rifles in Red Guard hands' },
      { date: '24–25 Oct 1917', event: 'Trotsky’s MRC & Red Guards seize the Winter Palace' },
    ],
  },
  KT2: {
    imgRel: '/images/russia_soviet_union/cover_kt2_bolsheviks_1917_24.jpg',
    isLandscape: true,
    alt: 'Red Army detachments marching through Kharkov during the Russian Civil War, 1920',
    title: 'Red Army Detachments Campaigning During the Civil War',
    photographer: 'Soviet Military Archive',
    date: '1920',
    repository: 'Archival Collection (Public Domain)',
    heading: 'Survival, Terror & Strategic Retreat',
    para1:
      'Dissolving Russia’s elected Constituent Assembly in January 1918 and signing the punishing Treaty of Brest-Litovsk secured Bolshevik rule—but provoked foreign powers and divided White generals into a brutal three-year Civil War.',
    para2:
      'Commanding central railways, five million troops under Trotsky, and Cheka Red Terror, the Reds triumphed. Yet War Communism famine and the 1921 Kronstadt Mutiny forced Lenin to adopt the market-friendly New Economic Policy while expanding literacy.',
    discussionPrompt:
      'Did Lenin’s New Economic Policy rescue Soviet socialism through temporary pragmatism, or abandon Bolshevik ideals under pressure?',
    anchorDates: [
      { date: 'Jan–Mar 1918', event: 'Constituent Assembly closed; Treaty of Brest-Litovsk signed' },
      { date: 'Jul 1918', event: 'Execution of Romanov royal family; Red Terror & War Communism' },
      { date: '1918–1920', event: 'Trotsky’s Red Army defeats divided White fronts on central rail' },
      { date: 'Mar 1921', event: 'Kronstadt naval mutiny crushed; NEP & Ban on Factions passed' },
      { date: 'Dec 1922', event: 'Union of Soviet Socialist Republics (USSR) created under Politburo' },
      { date: 'Jan 1924', event: 'Death of Vladimir Lenin opens bitter Politburo succession struggle' },
    ],
  },
  KT3: {
    imgRel: '/images/russia_soviet_union/cover_kt3_stalin_dictatorship.jpg',
    isLandscape: true,
    alt: 'Joseph Stalin with Vyacheslav Molotov and Kliment Voroshilov atop Lenin’s Mausoleum in Moscow, 1937',
    title: 'Joseph Stalin and Senior Colleagues on Lenin’s Mausoleum',
    photographer: 'Soviet State Press',
    date: '1937',
    repository: 'Archival Collection (Public Domain)',
    heading: 'Patronage, Terror & Controlled Memory',
    para1:
      'Surviving Lenin’s suppressed Political Testament, General Secretary Stalin used party appointments and Socialism in One Country to isolate Trotsky, Zinoviev, Kamenev, and Bukharin—standing as unchallenged leader by December 1929.',
    para2:
      'After Sergei Kirov’s 1934 murder, Yezhov’s NKVD unleashed Show Trials, military purges, and Arctic Gulags—paired with socialist realism, the 1936 Constitution, youth leagues, and Short Course textbooks glorifying the Cult of Stalin.',
    discussionPrompt:
      'What held Stalin’s 1930s dictatorship together more firmly—fear of NKVD arrests and Gulag camps, or propaganda, youth enthusiasm, and social promotion?',
    anchorDates: [
      { date: 'May 1924', event: 'Politburo suppresses Lenin’s Testament; Triumvirate isolates Trotsky' },
      { date: '1927–1929', event: 'United Opposition expelled; Stalin defeats Bukharin over grain' },
      { date: '1 Dec 1934', event: 'Kirov assassinated in Leningrad; Great Purges begin' },
      { date: '1936–1938', event: 'Moscow Show Trials execute Old Bolsheviks; Red Army purged' },
      { date: 'Dec 1936', event: 'Stalin Constitution issued alongside NKVD Yezhovschina' },
      { date: 'Mar 1938', event: 'Short Course history rewrites revolution & removes purged rivals' },
    ],
  },
  KT4: {
    imgRel: '/images/russia_soviet_union/cover_kt4_economy_society.jpg',
    isLandscape: true,
    alt: 'Hydroelectric turbine hall built during Stalin’s Five-Year Plans in the USSR during the 1930s',
    title: 'Five-Year Plan Hydroelectric Turbine Assembly Hall',
    photographer: 'Soviet Industrial Archive',
    date: '1930s',
    repository: 'Archival Collection (Public Domain)',
    heading: 'Steel Superpower at Vast Human Cost',
    para1:
      'Replacing the NEP in 1928–29, Stalin forced villages into collective farms through dekulakisation and grain procurements that triggered catastrophic famine across Ukraine—while redirecting food exports to fund Gosplan’s Three Five-Year Plans.',
    para2:
      'Coal, electricity, and eastern steel cities grew dramatically alongside urban clinics and literacy. Yet families crammed into kommunalki, June 1940 decrees jailed absent workers, 1936 laws restricted divorce, and border minorities faced deportation.',
    discussionPrompt:
      'Were Stalin’s economic and social transformations between 1928 and 1941 justified by 1941 industrial survival, or condemned by their terrible human cost?',
    anchorDates: [
      { date: 'Oct 1928', event: 'Gosplan launches First Five-Year Plan for heavy industry' },
      { date: 'Dec 1929', event: 'Forced collectivisation & liquidation of kulaks ordered' },
      { date: '1932–1933', event: 'Ukrainian Famine (Holodomor) & December 1932 internal passports' },
      { date: 'Aug 1935', event: 'Stakhanovite coal campaign & Moscow Metro showcase open' },
      { date: 'Jun 1936', event: 'Family Code bans abortion amid women’s double burden' },
      { date: '1937–1940', event: '172,000 Koreans deported east; June 1940 truancy laws imposed' },
    ],
  },
};

function sanitizeArchiveText(s) {
  return String(s || '')
    .replace(/\s*\(Accession[^)]*\)/gi, '')
    .replace(/\s*\((?:Shelfmark|Catalogue|Ref)[^)]*\)/gi, '')
    .trim();
}

const RUSSIA_V3_FOOTERS = {
  KT1: [
    'Russia & the Soviet Union • Key Topic 1 • GCSE v3 Skills-First Workbook • HistoryStep',
    '“Chronology check: Feb 1917 abdication before April Theses, June Offensive, Kornilov Revolt & Oct 1917.”',
    '“Dual Control (Mar–Oct 1917): Order Number 1 gave the Petrograd Soviet real control over garrison weapons.”',
    '“Mogilev HQ (Aug 1915): Nicholas II tied the monarchy personally to every frontline military defeat.”',
    '“Paper 3 Q1 (4m): Deduce in your own words from Source A and pair each inference with one exact visual detail.”',
    '“February 1917: Freezing bread queues, Putilov strikes & Volynsky garrison mutiny ended 304 years of Romanovs.”',
    '“Paper 3 Q2 (12m): Write 3 linked causal paragraphs tied directly to the question focus—no ranking needed.”',
    '“Kornilov Revolt (Aug 1917): Kerensky handed 40,000 rifles to Red Guards—the weapons Lenin kept for October.”',
    '“AO3 Source Utility: Weigh Content, one specific Provenance point (NOP), and Contextual Knowledge—never guess bias.”',
    '“October 1917: Trotsky’s MRC seized bridges, railways & telegraphs while the Aurora fired a blank signal.”',
    '“Paper 3 Q3(b) (4m): Name the main clash of view and back both interpretations with brief exact quotes.”',
    'Key Topic 1 Mastery Complete • GCSE v3 12-Page Skills Workbook • Digital Quizzing & Exam Trainer Hub',
  ],
  KT2: [
    'Russia & the Soviet Union • Key Topic 2 • GCSE v3 Skills-First Workbook • HistoryStep',
    '“Early Rule (1917–18): Sovnarkom decrees, Cheka terror, Constituent Assembly closure & Brest-Litovsk.”',
    '“Survival & Retreat (1918–24): Civil War victory, War Communism famine, Kronstadt Mutiny & the NEP.”',
    '“Brest-Litovsk (Mar 1918): Lenin surrendered a third of farmland & industry to buy urgent peace.”',
    '“Paper 3 Q1 (4m): Deduce in your own words from Source A and pair each inference with one exact visual detail.”',
    '“Civil War (1918–21): Central railways & Trotsky’s 5m Red Army defeated divided, anti-peasant White fronts.”',
    '“Paper 3 Q2 (12m): Write 3 linked causal paragraphs tied directly to the question focus—no ranking needed.”',
    '“Kronstadt (Mar 1921): Former loyal sailors demanded secret ballots, shocking Lenin into economic retreat.”',
    '“AO3 Source Utility: Weigh Content, one specific Provenance point (NOP), and Contextual Knowledge—never guess bias.”',
    '“NEP & Social Change (1921–24): Tax in kind revived food, Nepmen sparked anger & Likbez boosted literacy.”',
    '“Paper 3 Q3(c) (4m): Link each historian’s view to contrasting evidence (Source B vs Source C) with brief quotes.”',
    'Key Topic 2 Mastery Complete • GCSE v3 12-Page Skills Workbook • Digital Quizzing & Exam Trainer Hub',
  ],
  KT3: [
    'Russia & the Soviet Union • Key Topic 3 • GCSE v3 Skills-First Workbook • HistoryStep',
    '“Power Struggle (1924–29): Suppressed Testament, patronage & Socialism in One Country outmanoeuvred rivals.”',
    '“Dictatorship (1934–41): Kirov murder, Show Trials, NKVD troikas, Gulag camps, Short Course & Stalin Cult.”',
    '“General Secretary (1922+): Packing local Party committees gave Stalin decisive Congress votes over Trotsky.”',
    '“Paper 3 Q1 (4m): Deduce in your own words from Source A and pair each inference with one exact visual detail.”',
    '“Great Terror (1936–38): Yezhov’s NKVD executed quotas & purged 90% of generals including Tukhachevsky.”',
    '“Paper 3 Q2 (12m): Write 3 linked causal paragraphs tied directly to the question focus—no ranking needed.”',
    '“1936 Constitution: Article 125 promised free speech while Article 126 locked Communist Party monopoly.”',
    '“AO3 Source Utility: Weigh Content, one specific Provenance point (NOP), and Contextual Knowledge—never guess bias.”',
    '“Youth & Memory: Pioneers & Komsomol built pride alongside Short Course rewriting & ink-erased photos.”',
    '“Paper 3 Q3(d) Micro-Lab: State clear criteria, weigh both interpretations with proof, and sustain a balanced judgement.”',
    'Key Topic 3 Mastery Complete • GCSE v3 12-Page Skills Workbook • Digital Quizzing & Exam Trainer Hub',
  ],
  KT4: [
    'Russia & the Soviet Union • Key Topic 4 • GCSE v3 Skills-First Workbook • HistoryStep',
    '“Agrarian Drive (1928–33): Forced collectivisation, dekulakisation, livestock losses & 1932–33 Ukraine famine.”',
    '“Economy & Society (1928–41): Five-Year Plans, kommunalki crowding, 1936 Family Code & Korean deportations.”',
    '“Collectivisation: Grain exports kept moving under guard while kulaks were exiled & villages starved.”',
    '“Paper 3 Q1 (4m): Deduce in your own words from Source A and pair each inference with one exact visual detail.”',
    '“Five-Year Plans: Heavy steel & dams surged at Magnitogorsk & Dnieproges alongside waste & Belomor deaths.”',
    '“Paper 3 Q2 (12m): Write 3 linked causal paragraphs tied directly to the question focus—no ranking needed.”',
    '“Towns vs Villages: 20m migrants crowded kommunalki; internal passports tied peasants to kolkhozy.”',
    '“AO3 Source Utility: Weigh Content, one specific Provenance point (NOP), and Contextual Knowledge—never guess bias.”',
    '“Women & Minorities: 43% industrial workforce clashed with 1936 abortion ban, double burden & 172k Korean exiles.”',
    '“Paper 3 Q3(d) Micro-Lab: State clear criteria, weigh both interpretations with proof, and sustain a balanced judgement.”',
    'Key Topic 4 Mastery Complete • GCSE v3 12-Page Skills Workbook • Digital Quizzing & Exam Trainer Hub',
  ],
};

const WORKBOOK_V3_VISUALS = {
  KT1: [
    '/images/russia_soviet_union/l01_src_b_rasputin_cartoon.jpg',
    '/images/russia_soviet_union/l03_src_b_jun_demonstration.jpg',
  ],
  KT2: [
    '/images/russia_soviet_union/l05_src_b_chernov_sr_poster.jpg',
    '/images/russia_soviet_union/l07_b3_kronstadt_ice_attack.jpg',
  ],
  KT3: [
    '/images/russia_soviet_union/l09_src_a_stalin_lenin_gorki.jpg',
    '/images/russia_soviet_union/l11_src_a_bezbozhnik_poster.jpg',
  ],
  KT4: [
    '/images/russia_soviet_union/l13_src_b_kolkhoz_poster_1930s.jpg',
    '/images/russia_soviet_union/l14_src_a_stalingrad_tractor_1930.jpg',
  ],
};

const RUSSIA_V3_LAB_CONFIGS = {
  // --- Q1 SOURCE INFERENCE LABS (PAGE 5) ---
  lesson_1_1: {
    template: 'q1_source_lab',
    qIdx: 0,
    imgRel: '/images/russia_soviet_union/l01_src_b_rasputin_cartoon.jpg',
    imgAlt: '1916 Russian anti-monarchist caricature showing Rasputin towering behind Nicholas II and Alexandra',
    imgCaption: 'Source A: &lsquo;The Russian Ruling House&rsquo; Caricature (c. 1916)',
    imgMaxH: '50mm',
    colW: '48mm',
    tourId: 'rsu_l01_src_c',
    notes: [
      ['1', 'Size &amp; Power', 'Why is Rasputin drawn so much larger than the royal couple?'],
      ['2', 'Nicholas II&rsquo;s Pose', 'Notice his eyes and posture. What does this suggest?'],
      ['3', 'Alexandra&rsquo;s Gaze', 'How is the Tsarina positioned beside Rasputin&rsquo;s giant hand?'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_2_1: {
    template: 'q1_source_lab',
    qIdx: 0,
    imgRel: '/images/russia_soviet_union/l05_src_b_chernov_sr_poster.jpg',
    imgAlt: 'Demonstrators gathered in snowy Petrograd holding pro-Constituent Assembly banners in January 1918',
    imgCaption: 'Source A: Pro-Constituent Assembly March, Petrograd (Jan 1918)',
    imgMaxH: '48mm',
    colW: '68mm',
    tourId: 'rsu_l05_src_b',
    notes: [
      ['1', 'Crowd &amp; Weather', 'What does gathering in thick snow suggest about commitment?'],
      ['2', 'Mix of Supporters', 'Look at soldiers in greatcoats beside civilians in fur caps.'],
      ['3', 'Banners &amp; Order', 'How is the demonstration organised outside the hall?'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_3_1: {
    template: 'q1_source_lab',
    qIdx: 0,
    imgRel: '/images/russia_soviet_union/l09_src_a_stalin_lenin_gorki.jpg',
    imgAlt: 'Photograph of Vladimir Lenin and Joseph Stalin seated together outdoors at Gorki, September 1922',
    imgCaption: 'Source A: Lenin &amp; Stalin at Gorki (September 1922)',
    imgMaxH: '50mm',
    colW: '56mm',
    tourId: 'rsu_l09_src_a',
    notes: [
      ['1', 'Closeness on Bench', 'What does sitting outdoors side by side suggest about access?'],
      ['2', 'Clothing &amp; Posture', 'Compare Stalin&rsquo;s crisp white tunic with Lenin&rsquo;s dark coat.'],
      ['3', 'Facial Expressions', 'Contrast Lenin&rsquo;s frail look with Stalin&rsquo;s steady stare.'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },
  lesson_4_1: {
    template: 'q1_source_lab',
    qIdx: 0,
    imgRel: '/images/russia_soviet_union/l13_src_b_kolkhoz_poster_1930s.jpg',
    imgAlt: 'Ukrainian Soviet propaganda poster depicting a giant peasant woman blocking priests and kulaks from a collective farm',
    imgCaption: 'Source A: Ukrainian Anti-Kulak Kolkhoz Poster (1930s)',
    imgMaxH: '51mm',
    colW: '46mm',
    tourId: 'rsu_l13_src_b',
    notes: [
      ['1', 'Central Heroine', 'What does the huge woman&rsquo;s size and rake communicate?'],
      ['2', 'Background Tractors', 'What future image do the marching tractors represent?'],
      ['3', 'Priests &amp; Kulaks', 'How are the small figures at the bottom corner portrayed?'],
      ['4', 'Exact Visual Detail', 'Note two concrete details you can cite directly (no outside facts).'],
    ],
  },

  // --- Q2 EXPLAIN WHY (12m) LABS (PAGE 7) ---
  lesson_1_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_2_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_3_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },
  lesson_4_2: { template: 'q2_explain_why', notesPage: 6, eqIdx: 2 },

  // --- Q3(a) SINGLE-SOURCE UTILITY LABS (PAGE 9, 0% OVERLAP WITH ASSESSMENT PACK) ---
  lesson_1_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Dual Control, Feb&ndash;Oct 1917',
    scopeCue: 'Audio Tour under Source B covers this photo only',
    imgRel: '/images/russia_soviet_union/l03_src_b_jun_demonstration.jpg',
    imgAlt: 'Bolshevik demonstration in Petrograd carrying banners against capitalist ministers on 18 June 1917',
    imgCaption: 'Source B: Petrograd Demonstration (18 June 1917)',
    imgMaxH: '47mm',
    colW: '68mm',
    tourId: 'rsu_l03_src_d',
    srcBNotes: [
      ['1', 'Content &bull; What It Shows', 'What slogans demand &lsquo;All power&rsquo; &amp; oppose &lsquo;capitalist ministers&rsquo;?'],
      ['2', 'Provenance &bull; Nature &amp; Date', 'Why does taking this photo on 18 June 1917 matter?'],
      ['3', 'Context &bull; Check p. 8 Notes', 'Link to June Offensive, land delays &amp; growing Soviet anger.'],
      ['4', 'Limits &bull; What It Hides', 'What cannot one Petrograd avenue prove about all Russia?'],
    ],
    srcCId: 'russia_lesson_1_3_source_b',
    srcCTitle: 'Step 2 &bull; Source C: Soviet Order Number 1 (1 March 1917)',
    srcCMaxChars: 440,
    srcCTableHeaders: ['Content &bull; Key Clause', 'Provenance &bull; Soviet Decree (NOP)', 'Context &bull; Dual Control'],
    step3Topic: 'the weaknesses of the Provisional Government (Feb&ndash;Oct 1917)',
  },
  lesson_2_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'War Communism &amp; Kronstadt, 1918&ndash;21',
    scopeCue: 'Audio Tour under Source B covers this photo only',
    imgRel: '/images/russia_soviet_union/l07_b3_kronstadt_ice_attack.jpg',
    imgAlt: 'Red Army troops in camouflage crossing the frozen Gulf of Finland to assault Kronstadt, March 1921',
    imgCaption: 'Source B: Red Army Ice Assault on Kronstadt (Mar 1921)',
    imgMaxH: '46mm',
    colW: '68mm',
    tourId: 'rsu_l07_banner',
    srcBNotes: [
      ['1', 'Content &bull; What It Shows', 'What do the white cloaks, flags &amp; advance across ice show?'],
      ['2', 'Provenance &bull; Nature &amp; Origin', 'Why is a March 1921 archival photo useful on Red force?'],
      ['3', 'Context &bull; Check p. 8 Notes', 'Link to 50,000 troops, Tambov rising &amp; Tenth Congress.'],
      ['4', 'Limits &bull; What It Hides', 'What motives &amp; casualties are invisible in a distant shot?'],
    ],
    srcCId: 'russia_lesson_2_3_source_d',
    srcCTitle: 'Step 2 &bull; Source C: Demands of the Kronstadt Sailors&rsquo; Committee (1 March 1921)',
    srcCMaxChars: 380,
    srcCTableHeaders: ['Content &bull; Key Demand', 'Provenance &bull; Anchor Sq. (NOP)', 'Context &bull; War Communism'],
    step3Topic: 'opposition to Bolshevik rule under War Communism (1918&ndash;21)',
  },
  lesson_3_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Propaganda &amp; Constitution, 1928&ndash;41',
    scopeCue: 'Audio Tour under Source B covers this poster only',
    imgRel: '/images/russia_soviet_union/l11_src_a_bezbozhnik_poster.jpg',
    imgAlt: 'Dmitry Moor anti-religious poster The Triumph of Christianity showing a capitalist pulling puppet strings on a giant cross',
    imgCaption: 'Source B: Dmitry Moor, &lsquo;Triumph of Christianity&rsquo; Poster',
    imgMaxH: '46mm',
    colW: '68mm',
    tourId: 'rsu_l11_src_a',
    srcBNotes: [
      ['1', 'Content &bull; What It Shows', 'Why is the cross attached by strings to a rich capitalist?'],
      ['2', 'Provenance &bull; Nature &amp; Purpose', 'Why is a Militant Godless poster useful despite clear bias?'],
      ['3', 'Context &bull; Check p. 8 Notes', 'Link to church closures &amp; 1931 cathedral demolition.'],
      ['4', 'Limits &bull; What It Hides', 'What cannot propaganda prove about real rural belief?'],
    ],
    srcCId: 'russia_lesson_3_3_source_d',
    srcCTitle: 'Step 2 &bull; Source C: Articles 125 &amp; 126 of the 1936 Constitution',
    srcCMaxChars: 380,
    srcCTableHeaders: ['Content &bull; Key Right', 'Provenance &bull; Official Law (NOP)', 'Context &bull; Dictatorship &amp; Terror'],
    step3Topic: 'how Stalin used propaganda, religion &amp; the 1936 Constitution',
  },
  lesson_4_3: {
    template: 'q3a_utility_lab',
    badgeRight: 'Towns &amp; Countryside, 1928&ndash;41',
    scopeCue: 'Audio Tour under Source B covers this photo only',
    imgRel: '/images/russia_soviet_union/l14_src_a_stalingrad_tractor_1930.jpg',
    imgAlt: 'Children and adults in winter coats standing in snow outside a Northern Krai exile Children&rsquo;s Barrack, 1930',
    imgCaption: 'Source B: Kulak Children, &lsquo;Children&rsquo;s Barrack&rsquo; (1930)',
    imgMaxH: '48mm',
    colW: '64mm',
    tourId: 'rsu_l15_src_c',
    srcBNotes: [
      ['1', 'Content &bull; What It Shows', 'What do the log barrack, deep snow &amp; sign reveal about exile?'],
      ['2', 'Provenance &bull; Nature &amp; Origin', 'Why is a 1930 Northern Krai photo reliable on family exile?'],
      ['3', 'Context &bull; Check p. 8 Notes', 'Link to dekulakisation &amp; 2m+ deported to remote camps.'],
      ['4', 'Limits &bull; What It Hides', 'What disease, ration &amp; survival facts are missing here?'],
    ],
    srcCId: 'russia_lesson_4_3_source_d',
    srcCTitle: 'Step 2 &bull; Source C: Moscow Kommunalka Resident Account (Mid-1930s)',
    srcCMaxChars: 380,
    srcCTableHeaders: ['Content &bull; Key Detail', 'Provenance &bull; Memory (NOP)', 'Context &bull; Urban Crowding'],
    step3Topic: 'living &amp; working conditions in Soviet towns &amp; countryside (1930s)',
  },

  // --- INTERPRETATIONS LABS (PAGE 11 — CLASSROOM eq=7, 0% OVERLAP WITH SECTION B) ---
  lesson_1_4: {
    template: 'interp_lab',
    mode: 'q3b',
    qIdx: 6,
    eqIdx: 7,
    notesPage: 10,
    enquiryHeading: 'Enquiry Focus: Differing Views on the February Revolution &amp; the Tsar&rsquo;s Abdication (1917)',
    q3bRow2Prompt: 'Which causes or events back this view &mdash; and what is missed?',
  },
  lesson_2_4: {
    template: 'interp_lab',
    mode: 'q3c',
    qIdx: 6,
    eqIdx: 7,
    notesPage: 10,
    enquiryHeading: 'Enquiry Focus: Differing Views on the Impact of the New Economic Policy (1921&ndash;24)',
    srcBShortLabel: 'Source B &bull; Lenin Speech (15 Mar 1921)',
    srcBShortText: '&ldquo;Only an agreement with the peasantry can save the socialist revolution in Russia&hellip; We must concede freedom of local trade to the small farmer.&rdquo;',
    srcCShortLabel: 'Source C &bull; Moscow Worker (1923)',
    srcCShortText: '&ldquo;While my sister queues for bread, silk-hatted Nepmen dine on pastries in Arbat caf&eacute;s. Did we bleed against Kolchak so new shopkeepers could grow fat?&rdquo;',
  },
  lesson_3_4: {
    template: 'interp_lab',
    mode: 'q3d_micro',
    qIdx: 6,
    eqIdx: 7,
    notesPage: 10,
    supportInterpNum: 2,
    enquiryHeading: 'Enquiry Focus: Differing Views on Control of Soviet Youth, Culture &amp; Memory (1930s)',
    criteriaHint: 'What kept silence intact when hardship grew (pride vs censorship &amp; fear)?',
  },
  lesson_4_4: {
    template: 'interp_lab',
    mode: 'q3d_micro',
    qIdx: 6,
    eqIdx: 7,
    notesPage: 10,
    supportInterpNum: 2,
    enquiryHeading: 'Enquiry Focus: Differing Views on Stalin&rsquo;s Policies Towards Soviet Women (1928&ndash;41)',
    criteriaHint: 'Paid workforce numbers (43%) vs 1936 Family Code &amp; double burden.',
  },
};

function collectRequiredImages(ktList) {
  const set = new Set();
  for (const ktId of ktList) {
    if (COVER_DETAILS[ktId]) set.add(COVER_DETAILS[ktId].imgRel);
    if (ATLAS_BY_KT[ktId]) set.add(ATLAS_BY_KT[ktId].svgPath);
    for (const rel of WORKBOOK_V3_VISUALS[ktId] || []) set.add(rel);
  }
  return Array.from(set);
}

async function buildCompressedImageMap(relPaths) {
  const map = {};
  for (const rel of relPaths) {
    if (!rel || map[rel]) continue;
    const clean = rel.replace(/^\//, '');
    const candidates = [
      path.join(ROOT, 'public', clean),
      path.join(ROOT, clean),
      path.join(ROOT, 'public', 'images', path.basename(clean)),
    ];
    const diskPath = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
    if (!diskPath) {
      throw new Error(`Missing visual asset on disk: ${rel}`);
    }
    if (diskPath.toLowerCase().endsWith('.svg')) {
      const svgText = fs.readFileSync(diskPath, 'utf8');
      map[rel] = `data:image/svg+xml;base64,${Buffer.from(svgText, 'utf8').toString('base64')}`;
      continue;
    }
    const buf = await sharp(diskPath)
      .flatten({ background: '#ffffff' })
      .resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    map[rel] = `data:image/jpeg;base64,${buf.toString('base64')}`;
  }
  return map;
}

function buildOption30SpecBox(ktNum) {
  const section = SPEC_JSON.sections.find((s) => s.keyTopicNumber === ktNum);
  if (!section) throw new Error(`Missing Option 30 spec section for KT ${ktNum}`);
  return {
    title: `Hub GCSE Topic Checklist • Aligned to Edexcel 1HI0/30 (Key Topic ${ktNum})`,
    subtopics: (section.topics || []).map((t) => ({
      title: t.title.replace(/^\d+\.\s*/, ''),
      items: t.points || [],
    })),
  };
}

function renderClassicFooter(pageNum, text, totalPages = 20) {
  const isEven = pageNum % 2 === 0;
  return isEven
    ? `
      <div class="page-footer-strip">
        <span class="footer-page-num" style="margin-right: 8px;">${pageNum}/${totalPages}</span>
        <span class="footer-quip" style="text-align: right; flex: 1;">${esc(text)}</span>
      </div>`
    : `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left; flex: 1; margin-right: 8px;">${esc(text)}</span>
        <span class="footer-page-num">${pageNum}/${totalPages}</span>
      </div>`;
}

// ============================================================================
// PAGE 1: SPLIT-COLUMN COLOUR FRONT COVER (GOLDEN STANDARD)
// ============================================================================
function renderRussiaFrontCover(ktId, ktMeta, footerText, imgMap) {
  const ktNum = ktMeta.keyTopicNum;
  const c = COVER_DETAILS[ktId];
  const coverB64 = imgMap[c.imgRel];
  const specBox = buildOption30SpecBox(ktNum);
  const specCount = specBox.subtopics.reduce((acc, st) => acc + (st.items || []).length, 0);

  const specRowsHtml = specBox.subtopics
    .map((sub, sIdx) => {
      const hdr = `
        <tr class="spec-chk-subrow" style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; border-top: ${sIdx > 0 ? '1.1px solid #0f284e' : 'none'};">
          <td colspan="3" class="spec-chk-subhdr" style="padding: 2.5px 8px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; color: #0f284e;">
            ${ktNum}.${sIdx + 1} &bull; ${esc(sub.title)}
          </td>
        </tr>`;
      const items = (sub.items || [])
        .map(
          (pt) => `
        <tr style="border-bottom: 0.75px solid #e2e8f0; background: #ffffff;">
          <td class="spec-chk-item" style="padding: 2.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.6pt; line-height: 1.2; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(pt)}</td>
          <td style="width: 46px; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;"><div class="spec-chk-box" style="width: 11px; height: 11px; border: 1.3px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
          <td style="width: 46px; text-align: center; vertical-align: middle;"><div class="spec-chk-box" style="width: 11px; height: 11px; border: 1.3px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
        </tr>`,
        )
        .join('');
      return hdr + items;
    })
    .join('');

  const imgColW = c.isLandscape ? '80mm' : '58mm';
  const heroBoxH = specCount >= 10 ? (c.isLandscape ? '66mm' : '68mm') : c.isLandscape ? '72mm' : '74mm';
  const fullTitle = `Key Topic ${ktNum}: ${ktMeta.title}`;
  const titlePt = fullTitle.length > 52 ? '17.0pt' : '18.2pt';

  return `
  <div class="page page-container recto-page" id="page-1">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; gap: 3.5px;">

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <span data-department-name="The History Department" style="font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; color: #0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          For Edexcel GCSE (1HI0/30) &bull; Paper 3: Modern Depth Study
        </span>
      </div>

      <div style="padding: 1px 0 1px 0; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 2.2fr 1.1fr 1.3fr; gap: 16px; font-family: 'Inter', sans-serif; font-size: 8.1pt;">
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 46px; font-size: 7.7pt; color: #0f284e; font-weight: 800;">Name:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 44px; font-size: 7.7pt; color: #0f284e; font-weight: 800;">Class:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 60px; font-size: 7.7pt; color: #0f284e; font-weight: 800;">Teacher:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 12px;"></div>
          </div>
        </div>
      </div>

      <div style="text-align: center; margin: 0; flex-shrink: 0;">
        <div style="color: #b91c1c; font-family: 'Inter', sans-serif; font-size: 8.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 1.0px; margin-bottom: 1px;">
          Key Topic ${ktNum} &bull; ${esc(ktMeta.dateRange)} &bull; 12-Page Skills Pupil Workbook
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: ${titlePt}; line-height: 1.08; color: #0f284e; margin: 0 0 2px 0; font-weight: 900;">
          ${esc(fullTitle)}
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.5pt; color: #334155; font-style: italic; font-weight: 600;">
          ${esc(ktMeta.subtitle)}
        </div>
      </div>

      <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: ${imgColW} 1fr; height: ${heroBoxH}; background: #ffffff;">
          <div style="background: #ffffff; border-right: 1.4px solid #0f284e; padding: 3.5px; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverB64}" alt="${esc(c.alt)}" style="max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block;">
          </div>
          <div data-cover-hero-right style="padding: 7px 11px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff; height: 100%; min-height: 0; box-sizing: border-box; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5px; flex-shrink: 0;">
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; letter-spacing: 0.65px; text-transform: uppercase; color: #0f284e;">
                  Russia &amp; the Soviet Union Overview
                </span>
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px; border-radius: 2px;">
                  ${esc(ktMeta.dateRange)}
                </span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.0pt; font-weight: 900; color: #0f284e; margin: 0 0 3.5px 0; line-height: 1.12;">
                ${esc(c.heading)}
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.0pt; line-height: 1.4; color: #1e293b; margin: 0 0 4px 0;">
                ${esc(c.para1)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.0pt; line-height: 1.4; color: #1e293b; margin: 0;">
                ${esc(c.para2)}
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.4px solid #b91c1c; background: #f8fafc; padding: 4px 7px; font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.26; color: #0f172a; margin-top: 3px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Key Question:</strong> <em>${esc(c.discussionPrompt)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f284e; padding: 2.5px 8px; border-top: 1.4px solid #0f284e; background: #ffffff; gap: 8px;">
          <span><em>${esc(c.title)}</em> &mdash; ${esc(c.photographer)} (${esc(c.date)})</span>
          <span style="font-weight: 700; color: #334155; white-space: nowrap;">${esc(c.repository)}</span>
        </div>
      </div>

      <div style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="background: #0f284e; color: #ffffff; padding: 2.5px 9px; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #ffffff;">
            Paper 3 Modern Depth Study Exam Guide &bull; 52 Marks &bull; 1h 30m
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #cbd5e1; text-transform: uppercase;">
            For Edexcel 1HI0/30
          </span>
        </div>
        <div style="padding: 4px 5px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; background: #f8fafc;">
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #0284c7; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">Q1 &bull; 4m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0369a1;">5m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Source Inference</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">Two valid deductions from Source backed by exact detail.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #0f766e; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #5eead4; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">Q2 &bull; 12m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f766e;">18m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Explain Why</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">3 linked causal paragraphs + own knowledge tied to the question.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #2563eb; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #60a5fa; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">Q3(a) &bull; 8m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #1d4ed8;">15m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Source Utility</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">Judge Sources B &amp; C on content, provenance &amp; own knowledge.</div>
          </div>
          <div style="background: #ffffff; border: 1.1px solid #cbd5e1; border-top: 2.6px solid #b91c1c; border-radius: 3px; padding: 4px 5.5px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
              <span style="background: #0f172a; color: #fca5a5; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 0.5px 4px; border-radius: 2px;">3(b–d) &bull; 28m</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #b91c1c;">52m</span>
            </div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #0f284e; margin-bottom: 1.5px;">Interpretations</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.18; color: #1e293b;">Difference (4m), reason why (4m) &amp; verdict essay (16m+4 SPaG).</div>
          </div>
        </div>
      </div>

      <div data-cover-checklist-box style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="border-bottom: 1.4px solid #0f284e; background: #0f284e; color: #ffffff;">
              <th style="padding: 3px 8px; text-align: left; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; border-right: 1px solid rgba(255,255,255,0.25);">
                ${specBox.title}
              </th>
              <th style="padding: 3px 2px; width: 46px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3px 2px; width: 46px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>
            ${specRowsHtml}
          </tbody>
        </table>
      </div>

      ${renderClassicFooter(1, footerText, 12)}
    </div>
  </div>`;
}

// ============================================================================
// PAGES 2–3: CENTER-SPINE REVISION TIMELINE & NATURAL EARTH GIS ATLAS SPREAD
// ============================================================================
const RUSSIA_SPINE_CANVAS = {
  KT1: {
    part1Range: '1914–MAR 1917',
    part1Heading: 'Wartime Strain, February Revolution &amp; Fall of Tsarism',
    part1Cue: 'Economic &amp; Military Triggers to the left &bull; Revolutionary Turning Points to the right',
    part1Continue: 'Continues to Dual Control, Kornilov &amp; October Revolution (Page 3) &rarr;',
    spineLeft: [
      { date: '1914–1916', title: 'WW1 Defeats &amp; Rural Conscription', kt: 'KT 1.1', leftCue: '15m Peasant Soldiers Taken', rightCue: 'Rifle &amp; Grain Breakdown' },
      { date: 'AUG 1915', title: 'Tsar Commands at Mogilev; Rasputin', kt: 'KT 1.1', leftCue: 'Alexandra &amp; Mysticism Scandal', rightCue: 'Monarchy Blamed Directly' },
      { date: 'FEB 1917', title: 'Putilov Strikes &amp; Garrison Mutiny', kt: 'KT 1.2', leftCue: 'Women’s Day 200k Strike', rightCue: 'Volynsky Regiment Rebels' },
      { date: 'MAR 1917', title: 'Pskov Abdication &amp; Twin Authorities', kt: 'KT 1.2', leftCue: 'Generals Abandon Nicholas', rightCue: '304 Years of Romanovs End' },
    ],
    part2Range: 'MAR–OCT 1917',
    part2Heading: 'Dual Control, Provisional Failures &amp; Bolshevik Coup',
    part2Cue: 'Provisional Setbacks to the left &bull; Bolshevik Surge &amp; MRC Takeover to the right',
    spineRight: [
      { date: 'MAR–JUN 1917', title: 'Dual Control, Order No. 1 &amp; Offensive', kt: 'KT 1.3', leftCue: 'Soldier Committees Veto Orders', rightCue: 'War &amp; Delayed Land Reform' },
      { date: 'APR–JUL 1917', title: 'April Theses &amp; July Days Setback', kt: 'KT 1.4', leftCue: 'Peace, Bread and Land', rightCue: 'Temporary Arrests &amp; Revival' },
      { date: 'AUG–SEP 1917', title: 'Kornilov Revolt Arms Red Guards', kt: 'KT 1.3', leftCue: 'Kerensky Issues 40,000 Rifles', rightCue: 'Bolshevik Soviet Majorities' },
      { date: '24–25 OCT 1917', title: 'Trotsky’s MRC &amp; Winter Palace', kt: 'KT 1.4', leftCue: 'Bridges, Rail &amp; Cruiser Aurora', rightCue: 'Sovnarkom Seizes Power' },
    ],
  },
  KT2: {
    part1Range: 'OCT 1917–1920',
    part1Heading: 'Early Decrees, Brest-Litovsk &amp; Civil War Mobilisation',
    part1Cue: 'Bolshevik Policy Shifts to the left &bull; Political &amp; Military Outcomes to the right',
    part1Continue: 'Continues to Red Terror, War Communism &amp; NEP (Page 3) &rarr;',
    spineLeft: [
      { date: 'OCT–DEC 1917', title: 'Sovnarkom Decrees &amp; Cheka Born', kt: 'KT 2.1', leftCue: 'Land Decree &amp; Press Bans', rightCue: 'Kadets Outlawed; Terror Starts' },
      { date: 'JAN–MAR 1918', title: 'Assembly Closed &amp; Brest-Litovsk', kt: 'KT 2.1', leftCue: 'SR Majority Shut in One Day', rightCue: 'Third of Land Ceded for Peace' },
      { date: '1918–1920', title: 'Civil War: Reds vs Whites &amp; Allies', kt: 'KT 2.2', leftCue: 'Czech Legion &amp; 4 White Fronts', rightCue: 'Weak Intervention; Red Unity' },
      { date: '1918–1920', title: 'Trotsky’s 5m Red Army &amp; Railways', kt: 'KT 2.2', leftCue: 'Armoured Train &amp; Commissars', rightCue: 'White Landlord Return Backfires' },
    ],
    part2Range: '1918–1924',
    part2Heading: 'Red Terror, War Communism, Kronstadt &amp; New Economic Policy',
    part2Cue: 'Coercion &amp; Famine Crises to the left &bull; NEP Retreat &amp; Social Change to the right',
    spineRight: [
      { date: 'JUL 1918+', title: 'Romanov Executions &amp; Red Terror', kt: 'KT 2.3', leftCue: 'Yekaterinburg &amp; Cheka Courts', rightCue: '100k+ Suspects Suppressed' },
      { date: '1918–1921', title: 'War Communism &amp; Volga Famine', kt: 'KT 2.3', leftCue: 'Armed Grain Requisitioning', rightCue: '5m Famine Deaths &amp; Tambov' },
      { date: 'MAR 1921', title: 'Kronstadt Mutiny &amp; NEP Launch', kt: 'KT 2.3–2.4', leftCue: 'Sailors Seek Secret Ballots', rightCue: 'Tax in Kind &amp; Factional Ban' },
      { date: '1921–1924', title: 'NEP, Women, Likbez &amp; USSR Born', kt: 'KT 2.4', leftCue: 'Nepmen &amp; 1922 Union Treaty', rightCue: 'Literacy &amp; Agitprop Cinema' },
    ],
  },
  KT3: {
    part1Range: '1922–1934',
    part1Heading: 'Power Struggle, General Secretary Patronage &amp; Kirov Crisis',
    part1Cue: 'Stalin’s Organisational Moves to the left &bull; Defeated Politburo Rivals to the right',
    part1Continue: 'Continues to Show Trials, Gulag &amp; Cult of Stalin (Page 3) &rarr;',
    spineLeft: [
      { date: '1922–1924', title: 'Lenin’s Testament Suppressed', kt: 'KT 3.1', leftCue: 'Funeral Date Deception', rightCue: 'Zinoviev &amp; Kamenev Save Stalin' },
      { date: '1924–1927', title: 'Socialism in One Country vs Trotsky', kt: 'KT 3.1', leftCue: 'Congress Delegates Packed', rightCue: 'United Opposition Expelled' },
      { date: '1928–1929', title: 'Grain Crisis Ends Bukharin &amp; NEP', kt: 'KT 3.1', leftCue: 'Right Opposition Isolated', rightCue: 'Stalin Emerges Sole Ruler' },
      { date: 'DEC 1934', title: 'Kirov Assassination &amp; Decree', kt: 'KT 3.2', leftCue: '17th Congress Rivalry', rightCue: 'Secret Arrest Safeguards Cut' },
    ],
    part2Range: '1934–1941',
    part2Heading: 'Great Purges, Show Trials, NKVD Police State &amp; Official Culture',
    part2Cue: 'Terror Machinery to the left &bull; Ideological Memory &amp; Youth Control to the right',
    spineRight: [
      { date: '1936–1938', title: 'Show Trials &amp; Red Army Purge', kt: 'KT 3.2', leftCue: 'Vyshinsky Coerced Confessions', rightCue: '90% Generals &amp; Tukhachevsky' },
      { date: '1936–1938', title: 'Yezhovschina &amp; Arctic Gulags', kt: 'KT 3.2', leftCue: 'Troika Order 00447 Quotas', rightCue: 'Kolyma &amp; Vorkuta Forced Camps' },
      { date: '1932–1937', title: 'Glavlit, Socialist Realism &amp; 1936 Law', kt: 'KT 3.3', leftCue: 'Religion Wrecked; Paper Rights', rightCue: 'Heroic Arts &amp; Standing Ovations' },
      { date: '1934–1941', title: 'Short Course, Youth &amp; Stalin Cult', kt: 'KT 3.4', leftCue: 'Pioneers, Komsomol &amp; Exams', rightCue: 'Ink-Erased Photos &amp; Fear' },
    ],
  },
  KT4: {
    part1Range: '1928–1935',
    part1Heading: 'Collectivisation, Dekulakisation, Famine &amp; Industrial Drive',
    part1Cue: 'Agrarian Coercion to the left &bull; Gosplan Heavy Industry Gains to the right',
    part1Continue: 'Continues to Living Standards, Women &amp; Minorities (Page 3) &rarr;',
    spineLeft: [
      { date: '1928–1929', title: 'NEP Ended; Collective Farms Forced', kt: 'KT 4.1', leftCue: '25,000 Urban Activists &amp; MTS', rightCue: 'Grain Seized for Machinery' },
      { date: '1929–1933', title: 'Liquidation of Kulaks &amp; Resistance', kt: 'KT 4.1', leftCue: 'Exile &amp; Livestock Slaughter', rightCue: 'Cattle Halved Across Villages' },
      { date: '1932–1933', title: 'Law of Five Ears &amp; Ukraine Famine', kt: 'KT 4.1', leftCue: 'Exports Continue Under Guard', rightCue: 'Millions Starve in Villages' },
      { date: '1928–1937', title: 'Gosplan Plans &amp; Stakhanovites', kt: 'KT 4.2', leftCue: 'Magnitogorsk, Dnieproges, Coal', rightCue: 'Gulag Canals &amp; Higher Quotas' },
    ],
    part2Range: '1928–1941',
    part2Heading: 'Living Standards, Women’s Roles &amp; Ethnic Persecution',
    part2Cue: 'Social Pressures to the left &bull; Contrasting Regime Impacts to the right',
    spineRight: [
      { date: '1928–1938', title: 'Urban Kommunalki &amp; Metro Palaces', kt: 'KT 4.3', leftCue: '20m Migrants; 4 sqm Rooms', rightCue: 'Clinics, Literacy vs Dacha Elite' },
      { date: '1932–1940', title: 'Passports &amp; 1940 Work Discipline', kt: 'KT 4.3', leftCue: 'Peasants Tied to Kolkhozy', rightCue: 'Jail for 21 Minutes Lateness' },
      { date: '1928–1941', title: '1936 Family Code &amp; Double Burden', kt: 'KT 4.4', leftCue: 'Abortion Ban; Paid Work 43%', rightCue: 'Zhenotdel Closed; Zero Politburo' },
      { date: '1935–1941', title: 'Russification &amp; Border Deportations', kt: 'KT 4.4', leftCue: '172k Koreans Exiled East', rightCue: 'Borderland Loyalty Suspicion' },
    ],
  },
};

function renderTimelineSpread(ktId, ktNum, footers, imgMap) {
  const spineCfg = RUSSIA_SPINE_CANVAS[ktId];
  const atlasInfo = ATLAS_BY_KT[ktId];
  const atlasUri = atlasInfo && imgMap[atlasInfo.svgPath] ? imgMap[atlasInfo.svgPath] : '';

  const renderPart = (pageNum, isFirst) => {
    const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
    const nodes = isFirst ? spineCfg.spineLeft : spineCfg.spineRight;
    const range = isFirst ? spineCfg.part1Range : spineCfg.part2Range;
    const heading = isFirst ? spineCfg.part1Heading : spineCfg.part2Heading;
    const cue = isFirst ? spineCfg.part1Cue : spineCfg.part2Cue;

    const nodesHtml = nodes
      .map(
        (n) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 4px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.14;">
              &#9666; ${n.leftCue}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4px 10px; border-radius: 18px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 4px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1px 5.5px; border-radius: 10px; font-size: 6.7pt; font-weight: 900;">${n.date}</span>
              <span>${n.title}</span>
              <span style="font-size: 6.4pt; font-weight: 700; color: #ffffff;">(${n.kt})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.14;">
              ${n.rightCue} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

    const atlasBoxHtml = !isFirst && atlasUri
      ? `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 5px; background: #ffffff; margin: 2px 0 3px 0; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px;">
          ${esc(atlasInfo.caption)}
        </div>
        <div style="text-align: center; background: #ffffff;">
          <img src="${atlasUri}" alt="${esc(atlasInfo.caption)}" style="max-height: 54mm; max-width: 100%; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.08); display: block; margin: 0 auto;" />
        </div>
      </div>`
      : '';

    return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="position: relative; display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            REVISION TIMELINE &bull; ${range}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            KEY TOPIC ${ktNum} &bull; SPECIFICATION SPINE (PART ${isFirst ? '1' : '2'})
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.2pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          ${heading}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.1pt; color: #000000; line-height: 1.22;">
          <strong>CONSOLIDATION MIND-MAP CANVAS:</strong> Annotate causes, individuals, and turning points off each milestone (${cue}).
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 3px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${nodesHtml}
      </div>

      ${atlasBoxHtml}

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #000000; padding-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; flex-shrink: 0; margin-bottom: 1px;">
        <span>&#9666; Causes, decrees &amp; triggers left</span>
        <span>${isFirst ? spineCfg.part1Continue : `Key Topic ${ktNum} Specification Spine Complete &rarr;`}</span>
      </div>

      ${renderClassicFooter(pageNum, footers[pageNum - 1], 12)}
    </div>
  </div>`;
  };

  return renderPart(2, true) + renderPart(3, false);
}

// ============================================================================
// PAGES 4–15: 3-PAGE ENQUIRY MODULES (OPEN EXERCISE-BOOK SPINE + Q2 + Q1)
// ============================================================================
function renderEnquirySpinePage(cfg, lessonData, ktNum, pageNum, footerText) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const lessonId = cfg.id;
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=russia_soviet_union&lesson=${lessonId}`;
  const isWorkedPage4 = ktNum === 1 && pageNum === 4;
  const rawStages = lessonData.workbook_stages || cfg.stages || [];
  const startPage = pageNum;
  const endPage = pageNum + 1;
  const totalPages = 12;
  const globalSpread = Math.min(12, Math.max(1, Math.ceil((cfg.globalNum || 1) * 0.75)));
  const textbookPages = `pp. ${4 + (globalSpread - 1) * 2}–${5 + (globalSpread - 1) * 2}`;
  const subTitle = (lessonData.title || cfg.title || '')
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?\s*:?\s*/i, '')
    .trim();

  const marginMm = 26;
  const roadmapRowsHtml = rawStages
    .map((st, sIdx) => {
      const stepNum = st.step || sIdx + 1;
      const stageDate = st.date || st.dates || '';
      const qText = (st.questionHeading || st.question || st.heading || '').replace(/^\[[\d\.]+\]\s*/, '').trim();
      return `
            <div style="display: flex; align-items: baseline; gap: 7px; font-family: 'Inter', sans-serif; font-size: 9.0pt; line-height: 1.26; border-bottom: ${sIdx < rawStages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < rawStages.length - 1 ? '2.5px' : '0'};">
              <span style="font-weight: 900; font-size: 8.7pt; min-width: 22px; color: #000000;">Q${stepNum}.</span>
              <span style="font-weight: 800; font-size: 8.2pt; min-width: 82px; color: #000000; white-space: nowrap;">${esc(stageDate)}</span>
              <span style="font-weight: 700; color: #000000; flex: 1;">${esc(qText)}</span>
            </div>`;
    })
    .join('\n');

  const workedAttr = isWorkedPage4
    ? `data-worked-cue="Q1 &bull; 1914–16" data-worked-margin="${marginMm}" data-worked-note="[MODELLED Q1 NOTE] Outdated railways + 5m+ casualties &amp; rifle shortages ruined army morale by 1916"`
    : '';

  const vocabTerms = getShuffledVocab10(cfg);
  const vocabItemsHtml = vocabTerms
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 5px; font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 700; color: #000000; line-height: 1.24;">
          <span style="display: inline-block; width: 11px; height: 11px; border: 1.25px solid #000000; border-radius: 1.2px; flex-shrink: 0; background: #ffffff;"></span>
          <span>${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2.5px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 6.5px; border-radius: 2px;">
              KT ${ktNum}.${cfg.lessonNum} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Edexcel GCSE (1HI0/30) &bull; Paper 3 &bull; pp. ${startPage}&ndash;${endPage} &bull; Textbook ${textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.2pt; color: #000000; margin: 0 0 2.5px 0; font-weight: 900; line-height: 1.15;">
            ${esc(lessonData.enquiry || lessonData.enquiry_question || cfg.enquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 600; color: #000000; line-height: 1.18;">
            ${esc(subTitle)}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${renderVersoLessonQr({
            unitId: 'russia_soviet_union',
            lessonId,
            hubUrl: lessonUrl,
            label: 'Audio &bull; Quiz',
            sizeMm: 14.0,
          })}
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 4px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 3px 8px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>Narrative Questions 1&ndash;5</span>
          <span style="color: #ffffff;">Jot Q1&ndash;Q5 &amp; Dates in Margin &bull; Write Notes Below</span>
        </div>
        <div style="padding: 4.5px 8px; display: flex; flex-direction: column; gap: 2.5px;">
          ${roadmapRowsHtml}
        </div>
      </div>

      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px; position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: ${marginMm}mm; width: 1.25px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" ${workedAttr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 2.5px 8px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Notes</span>
          <span>${vocabTerms.length} Core Terms</span>
        </div>
        <div style="padding: 5px 8px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px 10px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(pageNum, footerText, totalPages)}
    </div>
  </div>`;
}

function renderModulePage2(cfg, ktNum, idxInKt, spinePageNum, pageNum, footerText) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const provPill = PROVENANCE_PILL_ROTATION[idxInKt % PROVENANCE_PILL_ROTATION.length];

  return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; gap: 6px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
            KT ${ktNum}.${cfg.lessonNum} &bull; Edexcel Paper 3 Section A (1HI0/30)
          </span>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span class="exam-provenance-pill ${provPill.cls}">${provPill.text}</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">12m &bull; 15 mins</span>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; color: #000000;">
            Question 2 &bull; Explain Why (Causation &bull; 15 mins)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 12
          </span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 3px;">
          ${formatMarksNowrap(esc(cleanStem(cfg.examStem)) + ' [12 marks]')}
        </div>

        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; margin-bottom: 3px; font-family: 'Inter', sans-serif; font-size: 6.8pt; line-height: 1.2; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(cfg.stimulus[0] || '')} &nbsp;&bull;&nbsp; ${esc(cfg.stimulus[1] || '')} &mdash; <em>You must also use information of your own.</em>
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; margin-bottom: 2px; font-family: 'Inter', sans-serif; font-size: 6.45pt; line-height: 1.22; color: #000000;">
          <strong>Bridge From Page ${spinePageNum}:</strong> Select 3 causal factors with exact dates and names. &bull; <strong>Analysis Link:</strong> <em>As a result... &bull; Consequently, this meant that...</em>
        </div>

        <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-style: italic; color: #222222; margin-bottom: 1px; display: flex; justify-content: space-between;">
          <span>Write your response below:</span>
          <span style="font-size: 6.5pt;">(Continues on Page ${pageNum + 1})</span>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 3px 0;"></div>

      ${renderClassicFooter(pageNum, footerText, 20)}
    </div>
  </div>`;
}

function renderModulePage3(cfg, ktNum, pageNum, footerText, imgMap) {
  const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const fm = cfg.fourMark || {};
  const srcMatch = String(fm.stem || '').match(/Source\s+([A-E])/i);
  const srcLetter = srcMatch ? srcMatch[1].toUpperCase() : 'A';
  const q1Lines = Array.from({ length: 4 }, () => `<div class="task-line"></div>`).join('');
  const srcImgHtml = fm.sourceImage && imgMap[fm.sourceImage]
    ? `<div style="text-align: center; margin: 2px 0;"><img src="${imgMap[fm.sourceImage]}" alt="Source ${srcLetter}" style="max-height: 42mm; max-width: 100%; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.12); border: 1px solid #000000; display: block; margin: 0 auto;" /></div>`
    : '';

  return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          KT ${ktNum}.${cfg.lessonNum} &bull; Question 2 Continued
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; text-transform: uppercase;">
          Complete 3 Linked Paragraphs &amp; Verdict
        </span>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 6px 0;"></div>

      <div style="flex-shrink: 0; border-top: 2px solid #000000; padding-top: 5px; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
              Question 1 &bull; Source Inference (4 Marks &bull; 5 Mins)
            </span>
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 3px;">
          ${formatMarksNowrap(esc(cleanStem(fm.stem)) + ' [4 marks]')}
        </div>

        <div style="border: 1.2px solid #000000; border-left: 3.5px solid #000000; border-radius: 3px; padding: 4px 7px; background: #ffffff; margin-bottom: 3px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; border-bottom: 0.8px solid #cbd5e1; padding-bottom: 1.5px; gap: 6px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 6.9pt; text-transform: uppercase; letter-spacing: 0.4px; color: #000000; white-space: nowrap;">SOURCE ${srcLetter}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-style: italic; color: #1e293b;">${esc(fm.provenance || '')}</span>
          </div>
          ${srcImgHtml}
          <div style="font-family: 'Georgia', serif; font-size: 7.3pt; font-style: italic; line-height: 1.24; color: #000000;">
            ${esc(fm.sourceExcerpt || '')}
          </div>
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; margin-bottom: 1px;">
          <strong>2&times; (Inference + Supporting Detail):</strong> <em>What I can infer (1): ... Details that tell me this: ... &bull; What I can infer (2): ... Details: ...</em>
        </div>

        <div>
          ${q1Lines}
        </div>
      </div>

      ${renderClassicFooter(pageNum, footerText, 20)}
    </div>
  </div>`;
}

// ============================================================================
// PAGES 16–19: SECTION B CAPSTONE ASSESSMENT (1-TO-1 DIGITAL PARITY)
// ============================================================================
function renderSectionBSourceCard(src, imgMap) {
  const imgHtml =
    src.image && imgMap[src.image]
      ? `<div style="text-align: center; margin: 3px 0; background: #ffffff;">
           <img src="${imgMap[src.image]}" alt="${esc(src.heading)}" style="max-height: 42mm; max-width: 100%; width: auto; height: auto; object-fit: contain; filter: grayscale(100%) contrast(1.12); border: 1px solid #000000; border-radius: 2px; display: block; margin: 0 auto;" />
         </div>`
      : '';
  const isTextOnly = !imgHtml;
  const quoteStyle = isTextOnly
    ? "font-family: 'Georgia', serif; font-size: 7.7pt; line-height: 1.38; color: #000000; border-top: 0.8px solid #cbd5e1; padding-top: 4px;"
    : "font-family: 'Georgia', serif; font-size: 7.0pt; line-height: 1.22; color: #000000; border-top: 0.8px solid #cbd5e1; padding-top: 2px;";
  return `
        <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 4px 6.5px; background: #ffffff; display: flex; flex-direction: column; justify-content: flex-start; gap: 4px;">
          <div>
            <div style="border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px; display: flex; justify-content: space-between; align-items: baseline;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; text-transform: uppercase; letter-spacing: 0.45px; color: #000000;">
                ${esc(src.tag)}
              </strong>
              <span style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; color: #334155;">1HI0/30</span>
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; margin-bottom: 1.5px; line-height: 1.15;">
              ${esc(src.heading)}
            </div>
            ${imgHtml}
            <div style="font-family: 'Inter', sans-serif; font-size: 6.25pt; font-style: italic; color: #333333; margin-bottom: 2px; line-height: 1.16;">
              ${esc(sanitizeArchiveText(src.provenance))}
            </div>
          </div>
          <div style="${quoteStyle}">
            ${esc(src.text)}
          </div>
        </div>`;
}

function renderSectionBPages(ktId, footerTexts, imgMap) {
  const sb = RUSSIA_SECTION_B[ktId];
  if (!sb) throw new Error(`Missing Section B data for ${ktId}`);

  // PAGE 16 (VERSO): SOURCES B & C + QUESTION 3(a) START
  const p16 = `
  <div class="page page-container verso-page interior-monochrome" id="page-16">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.45px;">
            SECTION B: SOURCES &amp; INTERPRETATIONS CAPSTONE
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            Key Topic ${sb.keyTopicNum} &bull; Edexcel Paper 3 (32m + 4 SPaG)
          </span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">
            ${sb.q3a.tariff}
          </h2>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8
          </span>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 4px; flex-shrink: 0;">
        ${renderSectionBSourceCard(sb.sourceB, imgMap)}
        ${renderSectionBSourceCard(sb.sourceC, imgMap)}
      </div>

      <div style="border-top: 1.2px solid #000000; border-bottom: 1.2px solid #000000; border-left: 3.5px solid #000000; padding: 3px 7px; background: #f4f4f5; margin-bottom: 3px; flex-shrink: 0;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 800; color: #000000; margin-bottom: 1px; line-height: 1.18;">
          ${formatMarksNowrap(esc(cleanStem(sb.q3a.stem)) + ' [8 marks]')}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.45pt; color: #000000; line-height: 1.18;">
          <strong>Source Utility Focus:</strong> Evaluate Content, Provenance (Nature, Origin, Purpose), and Own Knowledge for Source B, then Source C.
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: baseline; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; color: #000000; margin-bottom: 1px; flex-shrink: 0;">
        <span>${esc(sb.q3a.promptB)}</span>
        <span style="font-size: 6.4pt; font-style: italic;">(Source C evaluation continues on Page 17)</span>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 2px 0;"></div>

      ${renderClassicFooter(16, footerTexts[15], 20)}
    </div>
  </div>`;

  // PAGE 17 (RECTO): Q3(a) CONTINUED + INTERPRETATIONS 1 & 2 + Q3(b) [4 MARKS]
  const p17 = `
  <div class="page page-container recto-page interior-monochrome" id="page-17">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex: 0.78; min-height: 54mm; display: flex; flex-direction: column; margin-bottom: 5px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 2px; flex-shrink: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">
            Question 3(a) Continued: ${esc(sb.q3a.promptC)}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8
          </span>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="flex: 1.22; min-height: 0; display: flex; flex-direction: column; border-top: 2px solid #000000; padding-top: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
            Historical Interpretations 1 and 2
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; color: #000000;">
            AO4 &bull; How &amp; Why Historians Differ
          </span>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 4px; flex-shrink: 0;">
          <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3.5px 6px; background: #ffffff;">
            <div style="border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; text-transform: uppercase; color: #000000;">${esc(sb.interp1.tag)}</strong>
              <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; color: #333333; font-style: italic;">${esc(sb.interp1.author)}</div>
            </div>
            <div style="font-family: 'Georgia', serif; font-size: 6.95pt; line-height: 1.22; color: #000000;">${esc(sb.interp1.text)}</div>
          </div>
          <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3.5px 6px; background: #ffffff;">
            <div style="border-bottom: 1px solid #000000; padding-bottom: 1.5px; margin-bottom: 2px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; text-transform: uppercase; color: #000000;">${esc(sb.interp2.tag)}</strong>
              <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; color: #333333; font-style: italic;">${esc(sb.interp2.author)}</div>
            </div>
            <div style="font-family: 'Georgia', serif; font-size: 6.95pt; line-height: 1.22; color: #000000;">${esc(sb.interp2.text)}</div>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.5px; gap: 8px; flex-shrink: 0;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 800; color: #000000; line-height: 1.18;">
            3(b) ${formatMarksNowrap(esc(cleanStem(sb.q3b.stem)) + ' [4 marks]')}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; font-family: 'Inter', sans-serif; font-size: 6.35pt; color: #000000; margin-bottom: 1px; flex-shrink: 0;">
          <strong>Mark Scheme Law:</strong> Name ONE main difference in overall argument, then back BOTH views with exact quotes from Interpretations 1 and 2.
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 2px;"></div>
      </div>

      ${renderClassicFooter(17, footerTexts[16], 20)}
    </div>
  </div>`;

  // PAGE 18 (VERSO): Q3(c) WHY VIEWS DIFFER [4 MARKS] + Q3(d) SETUP & OPENING
  const p18 = `
  <div class="page page-container verso-page interior-monochrome" id="page-18">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex: 0.82; min-height: 60mm; display: flex; flex-direction: column; margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">
            ${sb.q3c.tariff}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2.5px; flex-shrink: 0;">
          3(c) ${formatMarksNowrap(esc(cleanStem(sb.q3c.stem)) + ' [4 marks]')}
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; font-family: 'Inter', sans-serif; font-size: 6.45pt; color: #000000; margin-bottom: 2px; flex-shrink: 0;">
          <strong>Link Sources to Interpretations:</strong> Match Interpretation 1 to Source B or C (and Interpretation 2 to the other), explaining how contrasting evidence focus shapes each view.
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="flex: 1.18; min-height: 0; display: flex; flex-direction: column; border-top: 2px solid #000000; padding-top: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5px; flex-shrink: 0;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px; text-transform: uppercase; letter-spacing: 0.4px;">
            Question 3(d) Essay Plan &amp; Opening
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; color: #000000; white-space: nowrap;">
            16 Marks + 4 SPaG = 20 Marks &bull; 25 mins
          </span>
        </div>

        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2.5px; flex-shrink: 0;">
          3(d) ${formatMarksNowrap(esc(cleanStem(sb.q3d.stem)) + ' [16 marks + 4 marks SPaG]')}
        </div>

        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.45pt; line-height: 1.18; color: #000000; margin-bottom: 2.5px; flex-shrink: 0;">
          <strong>Criteria &amp; Thesis Setup:</strong> ${sb.planning3d ? esc(sb.planning3d.thesisPrompt) : 'Establish judgement criteria, quote Interpretations 1 &amp; 2, and deploy own knowledge.'}
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 1.5px 0; font-family: 'Inter', sans-serif; font-size: 6.35pt; color: #000000; margin-bottom: 1px; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span><strong>Plan criteria, quotes &amp; begin Paragraph 1 below:</strong></span>
          <span style="font-style: italic;">(Essay continues on Page 19)</span>
        </div>

        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 2px;"></div>
      </div>

      ${renderClassicFooter(18, footerTexts[17], 20)}
    </div>
  </div>`;

  // PAGE 19 (RECTO): Q3(d) EXTENDED EVALUATIVE ESSAY
  const p19 = `
  <div class="page page-container recto-page interior-monochrome" id="page-19">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 2.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">
            Question 3(d) Continued &bull; Evaluative Essay [16 + 4 SPaG]
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; white-space: nowrap;">
            AO4: &nbsp;&nbsp;&nbsp; / 16 &nbsp;|&nbsp; SPaG: &nbsp;&nbsp; / 4 &nbsp;|&nbsp; Total: &nbsp;&nbsp;&nbsp; / 20
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.2pt; font-weight: 800; color: #000000; margin-bottom: 2px; line-height: 1.18;">
          ${esc(cleanStem(sb.q3d.stem))}
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 3px 0;"></div>

      <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3px 7px; background: #ffffff; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.5pt; flex-shrink: 0; margin-bottom: 2px;">
        <div style="display: flex; gap: 7px;">
          <strong>Band 4 Check:</strong>
          <span>[ &nbsp; ] Criteria Stated</span>
          <span>[ &nbsp; ] Both Ints Quoted</span>
          <span>[ &nbsp; ] Contextual Proof</span>
          <span>[ &nbsp; ] Sustained Verdict</span>
        </div>
        <div>
          <strong>Signed:</strong> ___________________
        </div>
      </div>

      ${renderClassicFooter(19, footerTexts[18], 20)}
    </div>
  </div>`;

  return p16 + p17 + p18 + p19;
}

// ============================================================================
// PAGE 20: OUTSIDE BACK COVER & EXPANDED ASSESSMENT RECORD
// Modeled directly on renderWfBackCover in scripts/render_medicine_western_front_twopage_workbook.cjs
// ============================================================================
function renderRussiaBackCover(ktId, ktMeta, cfgs, footerText) {
  const ktNum = ktMeta.keyTopicNum;
  const c = COVER_DETAILS[ktId];
  return renderGcseEditorialBackCover({
    unitId: 'russia_soviet_union',
    examCode: 'Edexcel GCSE (1HI0/30)',
    keyTopicNum: ktNum,
    title: ktMeta.title,
    examGuideKey: 'edexcel_p3',
    lessons: (cfgs || []).map((cfg, idx) => ({
      ...cfg,
      code: `KT${ktNum}.${cfg.lessonNum}`,
      enquiryQuestion: (LESSON_MAP[cfg.id] && LESSON_MAP[cfg.id].enquiry) || cfg.enquiryQuestion || '',
      startPage: 4 + idx * 2,
      endPage: 5 + idx * 2,
    })),
    anchorDates: (c && c.anchorDates) || [],
    totalPages: 12,
    footerHtml: renderClassicFooter(12, footerText, 12),
  });
}

function buildRussiaKeyTopicWorkbook(ktId, imgMap = {}) {
  const ktMeta = RUSSIA_KEY_TOPICS_METADATA[ktId];
  if (!ktMeta) throw new Error(`Unknown Key Topic ID: ${ktId}`);

  const totalPages = 12;
  const footers = RUSSIA_V3_FOOTERS[ktId];
  const ktNum = ktMeta.keyTopicNum;
  const enquiryConfigs = RUSSIA_ENQUIRY_CONFIGS[ktId] || [];

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Key Topic ${ktNum}: ${esc(ktMeta.title)} — Pupil Workbook (12-Page Skills Edition, 1HI0/30)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${RSU_EXTRA_STYLE}
</head>
<body>
`;

  html += renderRussiaFrontCover(ktId, ktMeta, footers[0], imgMap);
  html += renderTimelineSpread(ktId, ktNum, footers, imgMap);

  enquiryConfigs.forEach((cfg, idx) => {
    const spinePageNum = 4 + idx * 2;
    const labPageNum = spinePageNum + 1;
    const lessonData = LESSON_MAP[cfg.id];
    if (!lessonData) throw new Error(`Missing lesson data for ${cfg.id}`);

    html += renderEnquirySpinePage(cfg, lessonData, ktNum, spinePageNum, footers[spinePageNum - 1]);
    html += renderPaper3V3SkillLabRecto({
      unitId: 'russia_soviet_union',
      hubBase: HUB_BASE,
      cfg,
      lessonData,
      ktNum,
      pageNum: labPageNum,
      footerText: footers[labPageNum - 1],
      imgMap,
      lab: RUSSIA_V3_LAB_CONFIGS[cfg.id],
      totalPages,
      renderFooter: renderClassicFooter,
    });
  });

  html += renderRussiaBackCover(ktId, ktMeta, enquiryConfigs, footers[totalPages - 1]);

  html += `
  <script>
    ${getAutoFillWritingLinesScript()}
    ${getCoverAutoFitScript()}
    ${getGcseBackCoverCustomizerScript()}
    function runWorkbookLayoutPass() {
      autoFitCoverTypography();
      autoFillWritingLines();
    }
    window.addEventListener('DOMContentLoaded', runWorkbookLayoutPass);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(runWorkbookLayoutPass);
    }
    if (document.readyState !== 'loading') runWorkbookLayoutPass();
  </script>
</body>
</html>`;

  return html;
}

async function compileAll() {
  const arg = process.argv[2] || 'all';
  const targets = arg.toLowerCase() === 'all' ? ['KT1', 'KT2', 'KT3', 'KT4'] : [arg.toUpperCase()];
  const imgMap = await buildCompressedImageMap(collectRequiredImages(targets));

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--allow-file-access-from-files', '--no-sandbox', '--disable-setuid-sandbox'],
  });

  const compiledPdfs = [];
  const combinedBodyChunks = [];

  try {
    for (const kt of targets) {
      const html = buildRussiaKeyTopicWorkbook(kt, imgMap);
      const pubHtml = path.join(ROOT, 'public', 'units', 'russia_soviet_union', `pupil_workbook_${kt}.html`);
      const unitHtml = path.join(ROOT, 'units', 'russia_soviet_union', `pupil_workbook_${kt}.html`);
      fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
      fs.mkdirSync(path.dirname(unitHtml), { recursive: true });
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(unitHtml, html, 'utf8');

      const bodyInner = ((html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '').replace(
        /id="page-(\d+)"/g,
        `id="${kt}-page-$1"`,
      );
      combinedBodyChunks.push(bodyInner);

      const page = await browser.newPage();
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => {
        if (typeof window.autoFitCoverTypography === 'function') window.autoFitCoverTypography();
        if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      });

      const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
      execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `russia_soviet_union_pupil_workbook_${kt}.pdf`);
      fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
      const pdfBuf = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      const tmpPdf = pdfPath + '.tmp';
      fs.writeFileSync(tmpPdf, pdfBuf);
      try { fs.unlinkSync(pdfPath); } catch {}
      fs.renameSync(tmpPdf, pdfPath);
      await page.close();

      const unitPdfMirror = path.join(ROOT, 'public', 'units', 'russia_soviet_union', `workbook_${kt}.pdf`);
      fs.copyFileSync(pdfPath, unitPdfMirror);

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== 12) {
        throw new Error(`Skia page count mismatch for ${kt}: expected 12, got ${parsed.numpages}`);
      }
      const mb = fs.statSync(pdfPath).size / (1024 * 1024);
      if (mb >= 24) {
        throw new Error(`${kt} PDF exceeded 24 MiB threshold (${mb.toFixed(2)} MiB)`);
      }
      console.log(`✅ Compiled ${kt}: exact ${parsed.numpages}/12 pages (${mb.toFixed(2)} MiB)`);
      compiledPdfs.push(pdfPath);
    }

    if (targets.length === 4) {
      const masterHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Russia and the Soviet Union, 1917–41 — Complete 48-Page Pupil Workbook (KT1–KT4 • 1HI0/30)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700;1,800&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${RSU_EXTRA_STYLE}
</head>
<body>
${combinedBodyChunks.join('\n')}
  <script>
    ${getAutoFillWritingLinesScript()}
    ${getCoverAutoFitScript()}
    ${getGcseBackCoverCustomizerScript()}
    function runWorkbookLayoutPass() {
      autoFitCoverTypography();
      autoFillWritingLines();
    }
    window.addEventListener('DOMContentLoaded', runWorkbookLayoutPass);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(runWorkbookLayoutPass);
    if (document.readyState !== 'loading') runWorkbookLayoutPass();
  </script>
</body>
</html>`;

      const pubMasterHtml = path.join(ROOT, 'public', 'units', 'russia_soviet_union', 'pupil_workbook.html');
      const unitMasterHtml = path.join(ROOT, 'units', 'russia_soviet_union', 'pupil_workbook.html');
      fs.writeFileSync(pubMasterHtml, masterHtml, 'utf8');
      fs.writeFileSync(unitMasterHtml, masterHtml, 'utf8');

      const mergedDoc = await PDFDocument.create();
      for (const pdfPath of compiledPdfs) {
        const subDoc = await PDFDocument.load(fs.readFileSync(pdfPath));
        const copied = await mergedDoc.copyPages(subDoc, subDoc.getPageIndices());
        copied.forEach((p) => mergedDoc.addPage(p));
      }
      const masterPdfBytes = await mergedDoc.save({ useObjectStreams: true });
      const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'russia_soviet_union_pupil_workbook_MASTER.pdf');
      const masterLowerPath = path.join(ROOT, 'public', 'pdfs', 'russia_soviet_union_pupil_workbook_master.pdf');
      const canonicalPdf = path.join(ROOT, 'public', 'pdfs', 'russia_soviet_union_pupil_workbook.pdf');
      for (const dest of [masterPdfPath, masterLowerPath, canonicalPdf]) {
        const tmp = dest + '.tmp';
        fs.writeFileSync(tmp, masterPdfBytes);
        try { fs.unlinkSync(dest); } catch {}
        fs.renameSync(tmp, dest);
      }

      const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
      if (masterParsed.numpages !== 48) {
        throw new Error(`MASTER PDF page count mismatch: expected 48, got ${masterParsed.numpages}`);
      }
      const masterMb = fs.statSync(masterPdfPath).size / (1024 * 1024);
      if (masterMb >= 18) {
        throw new Error(`MASTER PDF exceeded 18 MiB threshold (${masterMb.toFixed(2)} MiB)`);
      }
      console.log(`✅ Compiled MASTER Workbook: ${masterParsed.numpages}/48 pages (${masterMb.toFixed(2)} MiB)`);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  compileAll().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = {
  COVER_DETAILS,
  RUSSIA_SPINE_CANVAS,
  renderRussiaBackCover,
  buildRussiaKeyTopicWorkbook,
};
