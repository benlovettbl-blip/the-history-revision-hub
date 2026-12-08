/**
 * 28-Page (7 A3 Saddle-Stitch Sheets) Pupil Workbook Compiler
 * Unit: Industrialisation, Power & Protest (1750–1872) (`industrialisation_and_empire`)
 *
 * Gold-Standard KS3 Open-Cornell + Deep Thinking Labs + Contrasting Artworks Centrefold:
 *   Page 1        — Colour Diptych Front Cover (White-Label Customizer + 5-Enquiry Directory)
 *   Pages 2–5     — Enquiry 1: Steam, Coal & Henry Cort’s Iron Revolution (1750–1800) [incl. Worked Model]
 *   Pages 6–9     — Enquiry 2: Factory Mills, Child Labour & The 1833 Factory Act
 *   Pages 10–13   — Enquiry 3: Industrial Boomtowns, Cholera & Sanitary Reform (1800–1865)
 *   Pages 14–15   — Centrefold Artworks & Audio-Guide Spread: Wyld (1852) vs Doré (1872)
 *   Pages 16–19   — Enquiry 4: Luddites, Peterloo, Swing Riots & Tolpuddle (1811–1834)
 *   Pages 20–23   — Enquiry 5: Rotten Boroughs, Chartism & Winning the Vote (1800–1872)
 *   Pages 24–25   — Pure #000000 Chronological Mind-Map Spine (1769–1872)
 *   Pages 26–27   — Exercise Book Synthesis Notes Spread (28 borderless 8.5mm ruled lines/page)
 *   Page 28       — Editorial Back Cover + Home Read-Aloud Passport & Band Columns
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const puppeteer = require('puppeteer');

const {
  getKs3EditorialBackCoverCss,
  getKs3BackCoverCustomizerScript,
  renderKs3EditorialBackCover,
} = require('./components/render_ks3_editorial_back_cover.cjs');
const {
  getKs3CornellSpreadCss,
  renderKs3CornellSpread,
} = require('./components/render_ks3_cornell_spread.cjs');
const {
  renderKs3CentrefoldSpine,
  assertPdfPageCount,
} = require('./components/render_ks3_centrefold_spine.cjs');
const {
  generateQrSvg,
  getCoverAutoFitScript,
} = require('./components/render_standard_cover.cjs');
const {
  loadCanonicalUnitLessons,
  applyCanonicalStageOverrides,
} = require('./components/canonical_stage_loader.cjs');
const { sliceWorkbookLessons } = require('./lib/slice_workbook_lessons.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const UNIT_ID = 'industrialisation_and_empire';
const TOTAL_PAGES = 28;
const UNIT_LABEL = 'KS3 Year 8 • Industrialisation, Power & Protest (1750–1872)';

const HTML_OUTPUT_PATH = path.join(PUBLIC_DIR, 'units', UNIT_ID, 'pupil_workbook.html');
const LEGACY_HTML_OUTPUT_PATH = path.join(ROOT_DIR, 'units', UNIT_ID, 'pupil_workbook.html');
const PDF_OUTPUT_PATH = path.join(PUBLIC_DIR, 'pdfs', `${UNIT_ID}_pupil_workbook.pdf`);
const UNIT_SLICED_DIR = path.join(PUBLIC_DIR, 'pdfs', UNIT_ID);

const canonicalLessons = loadCanonicalUnitLessons(UNIT_ID);
if (canonicalLessons.length < 5) {
  throw new Error(`[render_industrialisation_workbook] Expected 5 canonical lessons, found ${canonicalLessons.length}`);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toRelativePublicUrl(assetUrl) {
  const clean = String(assetUrl || '').trim();
  if (!clean) return '';
  if (clean.startsWith('/')) {
    return `../..${clean}`;
  }
  return clean;
}

function renderOpenLines(count) {
  return Array.from({ length: count })
    .map(() => '<div class="open-line"></div>')
    .join('\n');
}

function renderFooterStrip(pageNum, rightText, opts = {}) {
  const isMono = opts.mono !== false;
  const pageLabel = `Page ${pageNum} of ${TOTAL_PAGES}`;
  return `
    <div class="page-footer-strip ${isMono ? 'footer-mono' : 'footer-cover'}">
      <div class="footer-brand">The History Revision Hub &bull; Year 8 Industrialisation</div>
      <div class="footer-right">
        <span class="footer-quip">${rightText}</span>
        <span class="footer-page-num">${pageLabel}</span>
      </div>
    </div>`;
}

// ---------------------------------------------------------------------------
// Enquiry Configurations (Synced 1-to-1 with data/industrialisation_and_empire.json)
// ---------------------------------------------------------------------------
const ENQUIRY_CONFIGS = [
  {
    id: 'lesson_1',
    lessonIndex: 0,
    lessonNum: 1,
    startPage: 2,
    nextSpreadLabel: 'Next &rarr; p. 4 Thinking Lab',
    workedStage1Model: {
      cues: '1750 oak cuts -> charcoal gone\nCoal pit iron -> brittle\n50,000t Sweden = Navy risk',
      notes: 'Heavy charcoal burning cleared English oak forests needed for Royal Navy warships. Burning cheap pit coal left carbon + sulphur inside pig iron so bars snapped, forcing 50,000t of Swedish imports.',
      summaryLeft: 'Timber running out + coal made weak brittle iron -> Royal Navy had to rely on costly foreign metal.',
    },
    stages: [
      { stageNum: 1, paraRef: '[1.1]', date: '1750', title: 'The Charcoal Bottleneck & Pig Iron Crisis', question: 'Why could English ironworks neither burn timber nor coal cleanly in 1750?', bullets: ['Charcoal deforestation vs oak ships', 'Coal sulphur -> brittle pig iron', '50,000 tons Swedish imports'] },
      { stageNum: 2, paraRef: '[1.2]', date: '1769–1781', title: 'James Watt & The Rotary Steam Engine', question: 'How did Watt and Boulton free factories from river valleys by 1781?', bullets: ['1769 separate condenser cut coal', 'Soho Manufactory + Boulton', '1781 rotary shaft motion'] },
      { stageNum: 3, paraRef: '[1.3]', date: '1775–1784', title: 'Cort’s Reverberatory Puddling Furnace', question: 'How did Henry Cort turn brittle pig iron into wrought iron at Funtley?', bullets: ['1775 Funtley Hampshire forge', 'Arched brick roof deflected smoke', 'Puddlers stirred out sulphur'] },
      { stageNum: 4, paraRef: '[1.4]', date: '1783', title: 'Patented Grooved Rollers & Slag Squeezing', question: 'Why did Cort’s 1783 grooved rollers defeat water-powered forge hammers?', bullets: ['River Meon water rollers', '15x faster than trip-hammers', 'Squeezed glassy slag waste out'] },
      { stageNum: 5, paraRef: '[1.5]', date: '1787', title: 'Portsmouth Dockyard Admiralty Trials', question: 'How did the 1787 Portsmouth trials prove Hampshire iron’s strength?', bullets: ['1787 naval smithy hammer tests', 'Outperformed Swedish iron', 'Supplied warship anchors & hulls'] },
    ],
    subPromptB: {
      code: '1B • DEFEND YOUR BIGGEST SLICE',
      prompt: 'Which driver [A]–[D] deserves your largest share of 100%, and why would the iron breakthrough fail without it? Cite [1.1–1.5].',
      lines: 3,
    },
    subPromptC: {
      code: '1C • WATT & CORT SYNERGY',
      prompt: 'Trace two connections linking Watt’s Birmingham rotary steam engine (1781) with Cort’s Funtley ironworks and Portsmouth Dockyard.',
      lines: 3,
    },
  },
  {
    id: 'lesson_2',
    lessonIndex: 1,
    lessonNum: 2,
    startPage: 6,
    nextSpreadLabel: 'Next &rarr; p. 8 Thinking Lab',
    workedStage1Model: null,
    stages: [
      { stageNum: 1, paraRef: '[2.1]', date: '1770–1830', title: 'The Rise of the Factory System', question: 'How did steam-powered mills destroy rural domestic cottage weaving?', bullets: ['Cottage weavers set own hours', 'Multi-storey iron powerlooms', 'Undercut home weavers’ prices'] },
      { stageNum: 2, paraRef: '[2.2]', date: '1800–1833', title: 'The Tyranny of the Factory Clock', question: 'What made daily shift conditions inside spinning mills so punishing?', bullets: ['14-hour bell & 80°F heat', 'Overlookers’ wage fines', 'Dust lung disease (byssinosis)'] },
      { stageNum: 3, paraRef: '[2.3]', date: '1800–1832', title: 'Pauper Apprentice Exploitation', question: 'Why were parish pauper apprentices forced into lethal scavenging work?', bullets: ['Southern workhouse orphans north', 'Unpaid legal indentures', 'Crawled under moving mules'] },
      { stageNum: 4, paraRef: '[2.4]', date: '1832', title: 'Matthew Crabtree & The Sadler Committee', question: 'What did Matthew Crabtree’s 1832 testimony reveal to MPs in Westminster?', bullets: ['Michael Sadler chaired inquiry', 'Started age 8, 16-hr shifts', 'Leather straps & stunted legs'] },
      { stageNum: 5, paraRef: '[2.5]', date: '1833', title: 'Lord Shaftesbury & The 1833 Factory Act', question: 'How far did the 1833 Factory Act curb mill owners’ unchecked power?', bullets: ['Banned children under age 9', '8-hr limit + 2 hrs schooling', '4 inspectors vs 4,000 mills'] },
    ],
    subPromptB: {
      code: '2B • JUSTIFY YOUR #1 PEAK DRIVER',
      prompt: 'Name your #1 Peak Card above and prove why it overcame bosses’ resistance better than any single lower card.',
      lines: 3,
    },
    subPromptC: {
      code: '2C • MILL CONTRASTS BEFORE 1833',
      prompt: 'Identify two physical dangers (such as spinning mules or dust) and two rulebook punishments children faced in cotton mills.',
      lines: 3,
    },
  },
  {
    id: 'lesson_3',
    lessonIndex: 2,
    lessonNum: 3,
    startPage: 10,
    nextSpreadLabel: 'Next &rarr; p. 12 Thinking Lab',
    workedStage1Model: null,
    stages: [
      { stageNum: 1, paraRef: '[3.1]', date: '1800–1850', title: 'The Urban Population Explosion & Slums', question: 'Why did rapid migration create dark, damp back-to-back slums and cellars?', bullets: ['Migrants flooded Manchester/Leeds', 'Three-walled brick courts', 'Flooded earthen cellars'] },
      { stageNum: 2, paraRef: '[3.2]', date: '1800–1845', title: 'Cesspools & Contaminated Water Pumps', question: 'How did shared outdoor privies poison Victorian towns’ drinking water?', bullets: ['One privy for dozens of homes', 'Unpaid pits -> nightsoil heaps', 'Rain washed waste into wells'] },
      { stageNum: 3, paraRef: '[3.3]', date: '1831–1854', title: 'The Blue Terror: Cholera Pandemics', question: 'Why did the 1831 cholera outbreak finally alarm wealthy laissez-faire leaders?', bullets: ['Sunderland ship Oct 1831', 'Miasma myth vs water bacteria', 'Struck wealthy districts too'] },
      { stageNum: 4, paraRef: '[3.4]', date: '1842', title: 'Edwin Chadwick’s 1842 Sanitary Report', question: 'How did Edwin Chadwick convince ratepayers that filth drained public wealth?', bullets: ['1842 statistical grave maps', 'Manchester avg lifespan: 19 yrs', 'Drained Poor Law taxes'] },
      { stageNum: 5, paraRef: '[3.5]', date: '1858–1865', title: 'The Great Stink & Bazalgette’s Sewers', question: 'How did the 1858 Great Stink trigger London’s £3 million sewer network?', bullets: ['July 1858 Thames heatwave', '£3m voted in 18 days', 'Bazalgette’s 82-mile tunnels'] },
    ],
    subPromptB: {
      code: '3B • DEFEND YOUR 1858 TURNING POINT',
      prompt: 'Record the score (0–10) you gave Stages 3, 4, and 5—and why July 1858 forced Parliament to act within eighteen days.',
      lines: 2,
    },
    subPromptC: {
      code: '3C • SLUM COURT ARCHITECTURE & WATER',
      prompt: 'Trace how back-to-back brick layouts, shared wooden privies, and rain drainage combined to turn court wells lethal.',
      lines: 2,
    },
  },
  {
    id: 'lesson_4',
    lessonIndex: 3,
    lessonNum: 4,
    startPage: 16,
    nextSpreadLabel: 'Next &rarr; p. 18 Thinking Lab',
    workedStage1Model: null,
    stages: [
      { stageNum: 1, paraRef: '[4.1]', date: '1811–1816', title: 'The Luddite Rebellion & Machine-Breaking', question: 'Why did Nottinghamshire and Yorkshire Luddites smash frames, and how did Parliament reply?', bullets: ['Wages cut 25s -> 5s weekly', 'General Ned Ludd night raids', '1812 Frame-Breaking hanging law'] },
      { stageNum: 2, paraRef: '[4.2]', date: '1819', title: 'The Peterloo Massacre', question: 'What turned a peaceful Manchester rally into the 1819 Peterloo Massacre?', bullets: ['60,000 heard Henry Hunt', 'Yeomanry cavalry sabre charge', '18 killed -> Tory Six Acts'] },
      { stageNum: 3, paraRef: '[4.3]', date: '1830', title: 'Captain Swing & The Hampshire Harvest Riots', question: 'Why did southern farmhands launch Captain Swing machine-breaking in 1830?', bullets: ['Mechanical threshers cut winter pay', 'Sledgehammers & hayrick arson', 'Demanded two shillings a day'] },
      { stageNum: 4, paraRef: '[4.4]', date: 'Dec 1830', title: 'The Winchester Special Assizes', question: 'How harshly did Winchester Special Assizes judges punish Swing protesters?', bullets: ['Winchester Great Hall: 300 tried', 'Henry Cook (19) hanged', '400+ transported in chains'] },
      { stageNum: 5, paraRef: '[4.5]', date: '1834–1836', title: 'The Tolpuddle Martyrs & Trade Unionism', question: 'Why were six peaceful Tolpuddle farmworkers exiled, and how did they win pardons?', bullets: ['George Loveless’s 1834 union', '1797 naval secret oaths law', '100,000 march -> 1836 pardons'] },
    ],
    subPromptB: {
      code: '4B • DORCHESTER PROOF CHECK',
      prompt: 'Quote two words from Loveless’s 1834 statement showing how Tolpuddle differed from Captain Swing night arson.',
      lines: 2,
    },
    subPromptC: {
      code: '4C • PROTEST TACTICS & COURTS CONTRAST',
      prompt: 'Compare Captain Swing tactics in 1830 Hampshire villages against Winchester Special Assizes verdicts and Tolpuddle exile.',
      lines: 2,
    },
  },
  {
    id: 'lesson_5',
    lessonIndex: 4,
    lessonNum: 5,
    startPage: 20,
    nextSpreadLabel: 'Next &rarr; p. 22 Thinking Lab',
    workedStage1Model: null,
    stages: [
      { stageNum: 1, paraRef: '[5.1]', date: '1830', title: 'The Unreformed Parliament & Rotten Boroughs', question: 'Why was Britain’s electoral map in 1830 so corrupt and unrepresentative?', bullets: ['Under 5% adults could vote', 'Old Sarum & Newtown -> 2 MPs', 'Manchester & Leeds had zero'] },
      { stageNum: 2, paraRef: '[5.2]', date: '1831–1832', title: 'The Reform Crisis & The Days of May', question: 'How did the Bristol riots and Days of May force the House of Lords to yield?', bullets: ['Lords blocked Earl Grey’s bill', 'Bristol Queen Square burned', 'Francis Place: "Go for gold"'] },
      { stageNum: 3, paraRef: '[5.3]', date: '1832', title: 'The 1832 Reform Act & The "Great Betrayal"', question: 'Why did working radicals denounce the 1832 Great Reform Act as a betrayal?', bullets: ['56 rotten boroughs abolished', 'Industrial cities gained MPs', '£10 property rule barred workers'] },
      { stageNum: 4, paraRef: '[5.4]', date: '1838–1848', title: 'Chartism & The Six Points for Democracy', question: 'What did William Lovett’s People’s Charter demand, and what did three petitions achieve?', bullets: ['May 1838 Six Points Charter', '1839, 1842, 1848 mammoth rolls', 'Rejected, yet proved unity'] },
      { stageNum: 5, paraRef: '[5.5]', date: '1872', title: 'The 1872 Secret Ballot Act', question: 'How did Gladstone’s 1872 Secret Ballot Act protect voters from landlord pressure?', bullets: ['Replaced shouted open hustings', 'Tested at 1872 Pontefract poll', 'Confidential booths & wax seals'] },
    ],
    subPromptB: {
      code: '5B • JUSTIFY YOUR SPECTRUM VERDICT [X]',
      prompt: 'State your score [0–10] and name one event pushing you toward View A [P] plus one proving View B [C].',
      lines: 3,
    },
    subPromptC: {
      code: '5C • SECRET BALLOT MECHANICS (1872)',
      prompt: 'Contrast voting on open tavern hustings before 1872 with Pontefract’s confidential wax-sealed ballot booths.',
      lines: 3,
    },
  },
];

// Overlay canonical stages + lesson titles/enquiries directly from data/industrialisation_and_empire.json
applyCanonicalStageOverrides(UNIT_ID, ENQUIRY_CONFIGS);
ENQUIRY_CONFIGS.forEach((cfg) => {
  const cLesson = canonicalLessons[cfg.lessonIndex];
  if (!cLesson) return;
  cfg.title = cLesson.title;
  cfg.enquiry = cLesson.enquiry_question;
  cfg.vocab = (cLesson.vocab || []).slice(0, 4).map((v) => ({ term: v.term, def: v.definition }));
  cfg.workbook_recto = cLesson.workbook_recto;
  cfg.task = Array.isArray(cLesson.tasks) && cLesson.tasks[0] ? cLesson.tasks[0] : null;
});

// ---------------------------------------------------------------------------
// Base Global CSS + Monochrome Typography Rules
// ---------------------------------------------------------------------------
function getGlobalCss() {
  return `
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #000000;
    }
    svg g {
      opacity: 1 !important;
    }
    .page-container {
      width: 210mm;
      height: 297mm;
      background: #ffffff;
      margin: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
      position: relative;
      color: #000000;
    }
    @media screen {
      html, body {
        background: #e2e8f0;
      }
      .page-container {
        margin: 10px auto;
        box-shadow: 0 8px 30px rgba(15, 23, 42, 0.16);
      }
    }
    @media print {
      html, body {
        background: #ffffff !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .page-container {
        margin: 0 !important;
        box-shadow: none !important;
      }
    }
    .page-container:last-of-type {
      page-break-after: auto !important;
      break-after: avoid !important;
    }
    /* Single-layer mirrored A3 booklet margins */
    .verso-page {
      padding: 7mm 9mm 7mm 6mm;
    }
    .recto-page {
      padding: 7mm 6mm 7mm 9mm;
    }
    .page-body-full {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    /* Footer strip */
    .page-footer-strip {
      flex-shrink: 0;
      margin-top: auto;
      padding-top: 2mm;
      border-top: 1.2px solid #000000;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'Inter', sans-serif;
      font-size: 7.0pt;
      font-weight: 700;
      color: #000000;
    }
    .page-footer-strip.footer-cover {
      border-top-color: #cbd5e1;
      color: #334155;
    }
    .footer-right {
      display: flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
    }
    .footer-brand {
      white-space: nowrap;
    }
    .footer-page-num {
      font-weight: 900;
      white-space: nowrap;
      letter-spacing: 0.2px;
    }

    /* Borderless 8.5mm Open Lines */
    .open-lines-zone {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      overflow: hidden;
    }
    .open-line {
      height: 8.5mm;
      flex: 0 0 8.5mm;
      border-bottom: 1.05px solid #000000;
      width: 100%;
    }

    /* Front Cover Styles (Full Editorial Colour) */
    .cover-page {
      padding: 8mm 8.5mm 7mm 9mm;
      background: #ffffff;
      color: #0f172a;
    }
    .cover-masthead {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2.5px solid #0f284e;
      padding-bottom: 4px;
      margin-bottom: 6px;
    }
    .cover-brand-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: 'Inter', sans-serif;
      font-size: 7.6pt;
      font-weight: 900;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      color: #0f284e;
    }
    .cover-badge-right {
      background: #9a3412;
      color: #ffffff;
      font-size: 7.6pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 2.5px 9px;
      border-radius: 3px;
    }
    .cover-title-block {
      margin-bottom: 6px;
    }
    .cover-eyebrow {
      font-size: 7.6pt;
      font-weight: 800;
      color: #9a3412;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      margin-bottom: 2px;
    }
    .cover-h1 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 21pt;
      line-height: 1.08;
      font-weight: 900;
      color: #0f284e;
      margin: 0 0 2px 0;
    }
    .cover-subtitle {
      font-family: 'Inter', sans-serif;
      font-size: 9.0pt;
      font-weight: 700;
      color: #334155;
      margin: 0;
    }
    .cover-diptych {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-bottom: 6px;
    }
    .diptych-card {
      border: 1.6px solid #0f284e;
      border-radius: 4px;
      overflow: hidden;
      background: #0f172a;
      display: flex;
      flex-direction: column;
    }
    .diptych-img-wrap {
      height: 52mm;
      width: 100%;
      overflow: hidden;
      background: #0f172a;
    }
    .diptych-img-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 40%;
      display: block;
    }
    .diptych-cap {
      background: #0f284e;
      color: #ffffff;
      padding: 4px 7px;
      font-size: 7.5pt;
      line-height: 1.24;
      font-weight: 600;
    }
    .diptych-cap strong {
      color: #fdba74;
      font-weight: 800;
    }
    .cover-blurb-box {
      background: #fff7ed;
      border-left: 3.5px solid #9a3412;
      border-top: 1px solid #fed7aa;
      border-right: 1px solid #fed7aa;
      border-bottom: 1px solid #fed7aa;
      padding: 5.5px 9px;
      border-radius: 0 4px 4px 0;
      margin-bottom: 6px;
    }
    .cover-blurb {
      font-family: 'Lora', Georgia, serif;
      font-size: 9.4pt;
      line-height: 1.38;
      color: #1e293b;
      margin: 0;
    }
    .cover-id-row {
      display: grid;
      grid-template-columns: 1fr 22mm;
      gap: 8px;
      align-items: center;
      border: 1.5px solid #0f284e;
      border-radius: 4px;
      padding: 5px 8px;
      margin-bottom: 6px;
      background: #f8fafc;
    }
    .id-fields {
      display: grid;
      grid-template-columns: 1.2fr 0.7fr 1.1fr;
      gap: 7px 10px;
      align-items: end;
    }
    .id-field {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .id-field-label {
      font-size: 7.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: #0f284e;
    }
    .id-field .line {
      display: block;
      height: 5.5mm;
      border-bottom: 1.2px solid #0f172a;
      width: 100%;
    }
    .cover-qr-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .cover-qr-square {
      width: 17mm;
      height: 17mm;
      border: 1.2px solid #0f284e;
      padding: 1px;
      background: #ffffff;
    }
    .cover-qr-label {
      font-size: 5.8pt;
      font-weight: 800;
      text-transform: uppercase;
      color: #0f284e;
      margin-top: 2px;
      text-align: center;
      letter-spacing: 0.2px;
    }
    .cover-contents-box {
      flex: 1 1 auto;
      min-height: 0;
      border: 1.5px solid #0f284e;
      border-radius: 4px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      margin-bottom: 5px;
    }
    .cover-contents-head {
      background: #0f284e;
      color: #ffffff;
      padding: 3.5px 9px;
      font-size: 7.6pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .cover-contents-table {
      width: 100%;
      border-collapse: collapse;
      flex: 1 1 auto;
    }
    .cover-contents-table td {
      padding: 3.5px 8px;
      border-bottom: 1px solid #e2e8f0;
      font-size: 7.9pt;
      line-height: 1.2;
      vertical-align: middle;
    }
    .cover-contents-table tr:last-child td {
      border-bottom: none;
    }
    .cover-contents-table tr:nth-child(even) td {
      background: #f8fafc;
    }
    .toc-badge {
      display: inline-block;
      background: #0f284e;
      color: #ffffff;
      font-size: 7.5pt;
      font-weight: 800;
      padding: 1.5px 5.5px;
      border-radius: 2.5px;
      white-space: nowrap;
    }
    .toc-badge.special {
      background: #9a3412;
    }
    .toc-title {
      font-weight: 800;
      color: #0f172a;
    }
    .toc-sub {
      color: #475569;
      font-size: 7.6pt;
      font-weight: 600;
    }
    .toc-pages {
      font-weight: 900;
      color: #0f284e;
      white-space: nowrap;
      text-align: right;
    }

    /* Monochrome Page P+2 Thinking Lab & Page P+3 Writing Recto */
    .recto-top-bar {
      border-bottom: 2px solid #000000;
      padding-bottom: 3px;
      margin-bottom: 5px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 8px;
    }
    .recto-pill {
      display: inline-block;
      background: #000000;
      color: #ffffff;
      font-size: 7.2pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      padding: 1.5px 7px;
      border-radius: 2px;
      margin-bottom: 2px;
    }
    .recto-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 12.2pt;
      font-weight: 900;
      color: #000000;
      margin: 0;
      line-height: 1.15;
    }
    .recto-bridge {
      font-size: 7.4pt;
      font-weight: 700;
      color: #000000;
      background: #ffffff;
      border: 1px solid #000000;
      border-left: 3px solid #000000;
      padding: 3px 7px;
      margin-bottom: 5px;
      line-height: 1.28;
    }
    .tlab-graphic-box {
      border: 1.4px solid #000000;
      padding: 6px 8px;
      margin-bottom: 6px;
      background: #ffffff;
    }
    .tlab-subprompt-block {
      margin-bottom: 5px;
    }
    .tlab-subprompt-label {
      font-size: 7.2pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      margin-bottom: 1.5px;
      color: #000000;
    }
    .tlab-subprompt-text {
      font-size: 8.1pt;
      font-weight: 700;
      line-height: 1.26;
      color: #000000;
      margin-bottom: 2px;
    }

    /* Extended Writing Recto (Page P+3) */
    .recto-task-stem {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 10.6pt;
      font-weight: 800;
      line-height: 1.28;
      color: #000000;
      border: 1.6px solid #000000;
      border-left: 4.5px solid #000000;
      padding: 5.5px 9px;
      margin-bottom: 5px;
      background: #ffffff;
    }
    .stimulus-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-bottom: 5px;
    }
    .stimulus-chip {
      border: 1px solid #000000;
      padding: 3px 6.5px;
      font-size: 7.3pt;
      line-height: 1.22;
      font-weight: 600;
    }
    .stimulus-chip strong {
      text-transform: uppercase;
      font-size: 6.6pt;
      letter-spacing: 0.3px;
      display: block;
      margin-bottom: 1px;
    }
    .scaffold-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 5px;
      margin-bottom: 5px;
    }
    .scaffold-grid.three-col {
      grid-template-columns: repeat(3, 1fr);
    }
    .scaffold-card {
      border: 1px solid #000000;
      padding: 3.5px 6px;
      font-size: 7.1pt;
      line-height: 1.22;
    }
    .scaffold-card-head {
      font-weight: 900;
      font-size: 6.9pt;
      text-transform: uppercase;
      border-bottom: 1px solid #000000;
      padding-bottom: 1.5px;
      margin-bottom: 2px;
    }
    .bank-strip {
      border: 1px solid #000000;
      padding: 3px 7px;
      font-size: 7.1pt;
      line-height: 1.3;
      margin-bottom: 4px;
    }
    .bank-strip strong {
      text-transform: uppercase;
      font-size: 6.7pt;
      letter-spacing: 0.3px;
      margin-right: 4px;
    }
    .connective-strip {
      font-size: 7.0pt;
      font-weight: 700;
      padding: 2.5px 7px;
      border: 1px dashed #000000;
      margin-bottom: 4px;
      line-height: 1.25;
    }

    /* Centrefold Artworks Spread (pp. 14-15) */
    .cf-plate-frame {
      border: 1.8px solid #000000;
      background: #ffffff;
      padding: 4px;
      margin-bottom: 5px;
    }
    .cf-plate-img {
      width: 100%;
      height: 82mm;
      object-fit: contain;
      display: block;
      background: #ffffff;
      filter: grayscale(100%) contrast(1.06);
    }
    .cf-caption-bar {
      border-top: 1px solid #000000;
      padding-top: 3px;
      margin-top: 3px;
      font-size: 7.1pt;
      line-height: 1.25;
      font-weight: 600;
    }
    .cf-tour-row {
      display: grid;
      grid-template-columns: 1fr 22mm;
      gap: 8px;
      align-items: center;
      border: 1.4px solid #000000;
      padding: 5px 8px;
      margin-bottom: 5px;
    }
    .cf-task-box {
      border-top: 1.5px solid #000000;
      padding-top: 4px;
      margin-bottom: 2px;
    }
    .cf-step-head {
      font-size: 7.5pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      margin-bottom: 1.5px;
    }
    .cf-step-q {
      font-size: 8.1pt;
      font-weight: 700;
      line-height: 1.28;
      margin-bottom: 2px;
    }
    ${getKs3CornellSpreadCss()}
    ${getKs3EditorialBackCoverCss()}
  `;
}

// ---------------------------------------------------------------------------
// Page 1: Full-Colour Diptych Front Cover
// ---------------------------------------------------------------------------
function renderFrontCover() {
  const unitHubQr = generateQrSvg(`https://historyrevisionhub.co.uk/?unit=${UNIT_ID}`);

  const tocRows = [
    { badge: 'Enq 1', title: 'Steam, Coal & Henry Cort’s Iron Revolution (1750–1800)', sub: 'Cornell Notes + Causal Pie + PEEL Essay', pages: 'pp. 2–5' },
    { badge: 'Enq 2', title: 'Factory Mills, Child Labour & The 1833 Factory Act', sub: 'Cornell Notes + Priority Pyramid + PEEL Essay', pages: 'pp. 6–9' },
    { badge: 'Enq 3', title: 'Industrial Boomtowns, Cholera & Sanitary Reform (1800–1865)', sub: 'Cornell Notes + Living Graph + PEEL Essay', pages: 'pp. 10–13' },
    { badge: 'Gallery', special: true, title: 'Centrefold Paintings & Audio Tours: Wyld (1852) vs Doré (1872)', sub: 'Look &rarr; Listen &rarr; Prove &bull; Contrasting Victorian Cities', pages: 'pp. 14–15' },
    { badge: 'Enq 4', title: 'Luddites, Peterloo, Swing Riots & Tolpuddle (1811–1834)', sub: 'Cornell Notes + Map & Dorchester Record + Narrative', pages: 'pp. 16–19' },
    { badge: 'Enq 5', title: 'Rotten Boroughs, Chartism & Winning the Vote (1800–1872)', sub: 'Cornell Notes + Historiography + Judgement Essay', pages: 'pp. 20–23' },
    { badge: 'Spine', special: true, title: 'Master Chronological Mind-Map Spine & Synthesis Notes', sub: 'Causation Overview (1769–1872) + Exercise Book Canvas', pages: 'pp. 24–27' },
    { badge: 'Home', special: true, title: 'Home Read-Aloud Literary Passport & Attainment Tracker', sub: '3-Voice Literary Companion + Target-to-Working Bands', pages: 'p. 28' },
  ];

  return `
  <div class="page page-container cover-page" id="page-1" data-department-name="The History Department">
    <div class="page-body-full">
      <div class="cover-masthead">
        <div class="cover-brand-pill">
          <span class="school-brand-target" data-department-name="The History Department">The History Department</span>
          <span>&bull;</span>
          <span>The History Revision Hub</span>
        </div>
        <div class="cover-badge-right">Year 8 KS3 Pupil Workbook &bull; 1750–1872</div>
      </div>

      <div class="cover-title-block">
        <div class="cover-eyebrow">Key Stage 3 Historical Enquiry &bull; Industrialisation, Power &amp; Protest</div>
        <h1 class="cover-h1">The Industrial Revolution (1750–1872)</h1>
        <p class="cover-subtitle">Coal, Funtley Iron, Mill Children, Sanitary Cities, Popular Protest &amp; Winning the Secret Ballot</p>
      </div>

      <div class="cover-diptych">
        <div class="diptych-card">
          <div class="diptych-img-wrap">
            <img src="../../images/ks3_ind/ind_l1_s0_coalbrookdale_by_night_1801.jpg" alt="Philip James de Loutherbourg, Coalbrookdale by Night, 1801" style="object-position: center 45%;">
          </div>
          <div class="diptych-cap">
            <strong>PLATE A &bull; INDUSTRIAL FIRE:</strong> Philip James de Loutherbourg, <em>Coalbrookdale by Night</em> (1801). Coal furnaces remade iron and work.
          </div>
        </div>
        <div class="diptych-card">
          <div class="diptych-img-wrap">
            <img src="../../images/upgraded/ks3-empire-gw/ind_l4_banner_peterloo_st_peters_field_1819.jpg" alt="Contemporary print of the Peterloo Massacre at St Peter's Field, Manchester, 16 August 1819" style="object-position: center 35%;">
          </div>
          <div class="diptych-cap">
            <strong>PLATE B &bull; POPULAR PROTEST:</strong> St Peter’s Field, Manchester (<em>Peterloo</em>, 16 Aug 1819). Crowds demanding votes and bread.
          </div>
        </div>
      </div>

      <div class="cover-blurb-box">
        <p class="cover-blurb" id="cover-synopsis">
          Between 1750 and 1872, coal-fired steam engines and Hampshire ironworks turned Britain into the workshop of the world, yet crowded factory mills and cholera slums carried a fierce human price. Across these five enquiries you will judge how industrial change, medical fear, popular protest from Luddites and Hampshire Swing rioters to Tolpuddle and Chartists, and parliamentary battles gradually won factory laws, clean sewers, and the secret ballot.
        </p>
      </div>

      <div class="cover-id-row">
        <div class="id-fields">
          <div class="id-field">
            <span class="id-field-label">Pupil Name</span>
            <span class="line"></span>
          </div>
          <div class="id-field">
            <span class="id-field-label">Form / Set</span>
            <span class="line"></span>
          </div>
          <div class="id-field">
            <span class="id-field-label">History Teacher</span>
            <span class="line"></span>
          </div>
        </div>
        <div class="cover-qr-box">
          <div class="cover-qr-square">${unitHubQr}</div>
          <div class="cover-qr-label">Audio &amp; Quizzes</div>
        </div>
      </div>

      <div class="cover-contents-box">
        <div class="cover-contents-head">
          <span>Enquiry &amp; Thinking-Lab Route Map (Open-Cornell Workbook)</span>
          <span>28 Pages &bull; 7 Folded A3 Sheets</span>
        </div>
        <table class="cover-contents-table" id="cover-toc-table">
          <tbody>
            ${tocRows
              .map(
                (r) => `
              <tr>
                <td style="width: 12%;"><span class="toc-badge ${r.special ? 'special' : ''}">${r.badge}</span></td>
                <td style="width: 75%;">
                  <div class="toc-title">${r.title}</div>
                  <div class="toc-sub">${r.sub}</div>
                </td>
                <td class="toc-pages" style="width: 13%;">${r.pages}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
    ${renderFooterStrip(1, 'Open Page 2 to begin Enquiry 1 &rarr;', { mono: false })}
  </div>`;
}

// ---------------------------------------------------------------------------
// Page P+2: Thinking Lab Graphic Renderers (Synced 1-to-1 with workbook_recto)
// ---------------------------------------------------------------------------
function renderThinkingLabGraphicHtml(cfg) {
  const r = cfg.workbook_recto;
  if (!r) return '';

  if (r.archetype === 'causal_pie') {
    const factors = r.factors || [];
    return `
      <div class="tlab-graphic-box">
        <div style="display: grid; grid-template-columns: 44mm 1fr; gap: 8px; align-items: center;">
          <div style="text-align: center;">
            <svg viewBox="0 0 212 175" style="width: 43mm; height: auto; display: block; margin: 0 auto;">
              <circle cx="106" cy="88" r="60" fill="#ffffff" stroke="#000000" stroke-width="2.2"/>
              <line x1="106" y1="28" x2="106" y2="148" stroke="#000000" stroke-width="1" stroke-dasharray="3 3"/>
              <line x1="46" y1="88" x2="166" y2="88" stroke="#000000" stroke-width="1" stroke-dasharray="3 3"/>
              <line x1="63.6" y1="45.6" x2="148.4" y2="130.4" stroke="#000000" stroke-width="0.7" stroke-dasharray="2 3"/>
              <line x1="148.4" y1="45.6" x2="63.6" y2="130.4" stroke="#000000" stroke-width="0.7" stroke-dasharray="2 3"/>
              <circle cx="106" cy="88" r="3" fill="#000000"/>
              <text x="106" y="18" text-anchor="middle" font-family="Inter,sans-serif" font-size="9.5" font-weight="900" fill="#000000">0%</text>
              <text x="174" y="91" text-anchor="start" font-family="Inter,sans-serif" font-size="9" font-weight="800" fill="#000000">25%</text>
              <text x="106" y="166" text-anchor="middle" font-family="Inter,sans-serif" font-size="9" font-weight="800" fill="#000000">50%</text>
              <text x="38" y="91" text-anchor="end" font-family="Inter,sans-serif" font-size="9" font-weight="800" fill="#000000">75%</text>
            </svg>
            <div style="font-size: 6.7pt; font-weight: 800; line-height: 1.2;">Slice 100% into 4 shaded wedges<br>using [A]&ndash;[D] + write % labels</div>
          </div>
          <div>
            <div style="font-size: 7.9pt; font-weight: 800; margin-bottom: 5px; line-height: 1.25;">${esc(r.question)}</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
              ${factors
                .map(
                  (f) => `
                <div style="border: 1.2px solid #000000; padding: 4.5px 6px;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
                    <span style="font-size: 7.7pt; font-weight: 900;">[${esc(f.code)}] ${esc(f.label)}</span>
                    <span style="border: 1px solid #000000; width: 10.5mm; height: 4.8mm; font-size: 6.5pt; font-weight: 800; text-align: right; padding-right: 2px;">%</span>
                  </div>
                  <div style="font-size: 6.9pt; line-height: 1.22;">${esc(f.hint)}</div>
                </div>`,
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>`;
  }

  if (r.archetype === 'weighing_pyramid') {
    const cards = r.cards || [];
    return `
      <div class="tlab-graphic-box">
        <div style="font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 4px;">
          Part A &bull; Rank All Six Drivers (1&ndash;6) Inside Your 3-Tier Priority Pyramid
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin-bottom: 6px;">
          ${cards
            .map(
              (c) => `
            <div style="border: 1px solid #000000; padding: 3.5px 6px; font-size: 7.3pt; font-weight: 800; line-height: 1.2;">
              ${esc(c)}
            </div>`,
            )
            .join('')}
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; padding-top: 2px;">
          <div style="width: 58mm; border: 1.8px solid #000000; padding: 4px 6px; text-align: center; font-size: 7.3pt; font-weight: 900; height: 10.5mm;">
            #1 PEAK CAUSE (Write Card # &amp; Title): ______________________
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; width: 112mm;">
            <div style="border: 1.4px solid #000000; padding: 3.5px 5px; text-align: center; font-size: 7.0pt; font-weight: 800; height: 9.5mm;">
              #2 SUPPORTING: _________________
            </div>
            <div style="border: 1.4px solid #000000; padding: 3.5px 5px; text-align: center; font-size: 7.0pt; font-weight: 800; height: 9.5mm;">
              #3 SUPPORTING: _________________
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px; width: 100%;">
            <div style="border: 1.1px solid #000000; padding: 3px 4px; text-align: center; font-size: 6.8pt; font-weight: 700; height: 8.5mm;">#4 BASE: _____________</div>
            <div style="border: 1.1px solid #000000; padding: 3px 4px; text-align: center; font-size: 6.8pt; font-weight: 700; height: 8.5mm;">#5 BASE: _____________</div>
            <div style="border: 1.1px solid #000000; padding: 3px 4px; text-align: center; font-size: 6.8pt; font-weight: 700; height: 8.5mm;">#6 BASE: _____________</div>
          </div>
        </div>
      </div>`;
  }

  if (r.archetype === 'living_graph') {
    const events = r.events || [];
    return `
      <div class="tlab-graphic-box">
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 7.1pt; font-weight: 800; margin-bottom: 4px; border-bottom: 1px solid #000000; padding-bottom: 2.5px;">
          <span><strong>Steps:</strong> 1. Dot ${esc(r.stepHint || 'severity (0–10)')} for Stages 1&ndash;5 &bull; 2. Join with ruler &bull; 3. Label 1 proof fact/dot</span>
          <span style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-size: 6.7pt;">${esc(r.pinStepLabel || '4. Circle Peak')}</span>
        </div>
        <svg viewBox="0 0 920 315" style="width: 100%; height: 67mm; display: block;">
          ${Array.from({ length: 11 })
            .map((_, idx) => {
              const val = 10 - idx;
              const y = 14 + idx * 24;
              const isEven = val % 2 === 0;
              const customY = (r.yAxisLabels && r.yAxisLabels[String(val)]) || String(val);
              return `
                <line x1="150" y1="${y}" x2="900" y2="${y}" stroke="#000000" stroke-width="${val === 0 ? '2' : isEven ? '0.9' : '0.45'}" ${val === 0 ? '' : isEven ? 'stroke-dasharray="4 3"' : 'stroke-dasharray="2 4"'}/>
                <text x="142" y="${y + 3.5}" font-family="Inter,sans-serif" font-size="${isEven ? '10.2' : '8.5'}" font-weight="${isEven ? '800' : '600'}" text-anchor="end" fill="#000000">${esc(customY)}</text>`;
            })
            .join('')}
          <line x1="150" y1="10" x2="150" y2="256" stroke="#000000" stroke-width="2.2"/>
          <text x="15" y="135" font-family="Inter,sans-serif" font-size="10.2" font-weight="900" text-anchor="middle" transform="rotate(-90 15,135)" fill="#000000">${esc(r.yAxisTitle || 'CRISIS SEVERITY (0–10)')}</text>
          ${events
            .map((ev, idx) => {
              const x = 225 + idx * 155;
              const parts = String(ev.label || '').split('&').map((s) => s.trim());
              return `
                <line x1="${x}" y1="14" x2="${x}" y2="262" stroke="#000000" stroke-width="1.1"/>
                <circle cx="${x}" cy="254" r="3.4" fill="#000000"/>
                <text x="${x}" y="276" font-family="Inter,sans-serif" font-size="10.2" font-weight="900" text-anchor="middle" fill="#000000">${esc(ev.stage)}</text>
                <text x="${x}" y="292" font-family="Inter,sans-serif" font-size="9.4" font-weight="700" text-anchor="middle" fill="#000000">${esc(parts[0] || '')}</text>
                ${parts[1] ? `<text x="${x}" y="306" font-family="Inter,sans-serif" font-size="9.4" font-weight="700" text-anchor="middle" fill="#000000">&amp; ${esc(parts[1])}</text>` : ''}`;
            })
            .join('')}
        </svg>
      </div>`;
  }

  if (r.archetype === 'map_and_source') {
    const mapTask = r.mapTask || {};
    const boxes = mapTask.boxes || [];
    const srcTask = r.sourceTask || {};
    const mapRelUrl = toRelativePublicUrl(mapTask.map_svg_url);
    return `
      <div class="tlab-graphic-box">
        <div style="font-size: 7.4pt; font-weight: 800; margin-bottom: 4px; line-height: 1.25;">${esc(mapTask.prompt)}</div>
        <div style="display: grid; grid-template-columns: 79mm 1fr; gap: 7px; align-items: stretch; margin-bottom: 6px;">
          <div style="border: 1.2px solid #000000; padding: 2px; background: #ffffff; display: flex; align-items: center; justify-content: center;">
            <img src="${esc(mapRelUrl)}" alt="${esc(mapTask.map_alt)}" style="width: 100%; height: 61mm; object-fit: contain; display: block;">
          </div>
          <div style="display: flex; flex-direction: column; justify-content: space-between; gap: 4px;">
            ${boxes
              .map(
                (bx) => `
              <div style="border: 1.2px solid #000000; padding: 3.5px 6px; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
                <div style="font-size: 7.2pt; font-weight: 900;">${esc(bx.leg)}</div>
                <div style="font-size: 6.4pt; color: #333333; margin-bottom: 1px;">${esc(bx.placeholder)}</div>
                <div style="border-bottom: 0.9px solid #000000; height: 4.5mm;"></div>
              </div>`,
              )
              .join('')}
          </div>
        </div>
        <div style="border-top: 1.4px solid #000000; padding-top: 4px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
            <span style="background: #000000; color: #ffffff; font-size: 6.6pt; font-weight: 900; padding: 1px 6px; text-transform: uppercase;">${esc(srcTask.badge)}</span>
            <span style="font-size: 7.0pt; font-weight: 900;">${esc(srcTask.highlightPrompt)}</span>
          </div>
          <div style="font-size: 7.0pt; font-weight: 700; margin-bottom: 2px;">${esc(srcTask.attribution)}</div>
          <div style="font-family: 'Lora', Georgia, serif; font-size: 7.8pt; line-height: 1.32; border-left: 2.5px solid #000000; padding-left: 7px;">
            ${esc(srcTask.extract)}
          </div>
        </div>
      </div>`;
  }

  if (r.archetype === 'historiography_spectrum') {
    const interps = [r.interp1, r.interp2].filter(Boolean);
    return `
      <div class="tlab-graphic-box">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 7px;">
          ${interps
            .map(
              (ip) => `
            <div style="border: 1.4px solid #000000; padding: 5.5px 7px; display: flex; flex-direction: column;">
              <div style="background: #000000; color: #ffffff; font-size: 6.7pt; font-weight: 900; padding: 1.5px 6px; text-transform: uppercase; align-self: flex-start; margin-bottom: 3px;">
                ${esc(ip.label)}
              </div>
              <div style="font-size: 7.2pt; font-weight: 800; margin-bottom: 3px;">${esc(ip.author)}</div>
              <div style="font-family: 'Lora', Georgia, serif; font-size: 8.1pt; line-height: 1.32;">${esc(ip.extract)}</div>
            </div>`,
            )
            .join('')}
        </div>
        <div style="border-top: 1.2px solid #000000; padding-top: 5px;">
          <div style="font-size: 7.7pt; font-weight: 900; margin-bottom: 4px;">${esc(r.spectrumPrompt)}</div>
          <svg viewBox="0 0 540 42" style="width: 100%; height: 11mm; display: block;">
            <line x1="25" y1="15" x2="515" y2="15" stroke="#000000" stroke-width="2.2"/>
            ${Array.from({ length: 11 })
              .map((_, i) => {
                const x = 25 + i * 49;
                const h = i % 5 === 0 ? 8 : 5;
                return `<line x1="${x}" y1="${15 - h}" x2="${x}" y2="${15 + h}" stroke="#000000" stroke-width="${i % 5 === 0 ? '2' : '1.2'}"/>
                  <text x="${x}" y="35" font-family="Inter,sans-serif" font-size="10" font-weight="800" text-anchor="middle" fill="#000000">${i}</text>`;
              })
              .join('')}
          </svg>
          <div style="display: flex; justify-content: space-between; font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">
            <span>${esc(r.leftPole)}</span>
            <span>${esc(r.rightPole)}</span>
          </div>
        </div>
      </div>`;
  }

  return '';
}

function renderThinkingLabPage(cfg, pageNum) {
  const r = cfg.workbook_recto;
  const openLineCount = r.archetype === 'map_and_source' ? 7 : r.archetype === 'living_graph' ? 10 : 13;
  const nextWritePage = pageNum + 1;

  return `
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full">
      <div class="recto-top-bar">
        <div>
          <div class="recto-pill">Enquiry ${cfg.lessonNum} &bull; ${esc(r.kicker)}</div>
          <h2 class="recto-title">${esc(r.title)}</h2>
        </div>
        <div style="font-size: 7.0pt; font-weight: 800; text-align: right; white-space: nowrap;">
          Pre-Write Analysis<br>&rarr; Write Essay p. ${nextWritePage}
        </div>
      </div>

      <div class="recto-bridge">
        <strong>Bridge From Cornell Notes (pp. ${cfg.startPage}&ndash;${cfg.startPage + 1}):</strong> ${esc(r.cornellBridge)}
      </div>

      ${renderThinkingLabGraphicHtml(cfg)}

      <div class="tlab-subprompt-block">
        <div class="tlab-subprompt-label">${esc(cfg.subPromptB.code)}</div>
        <div class="tlab-subprompt-text">${esc(cfg.subPromptB.prompt)}</div>
      </div>
      <div class="tlab-subprompt-block">
        <div class="tlab-subprompt-label">${esc(cfg.subPromptC.code)}</div>
        <div class="tlab-subprompt-text">${esc(cfg.subPromptC.prompt)}</div>
      </div>

      <div class="open-lines-zone">
        ${renderOpenLines(openLineCount)}
      </div>
    </div>
    ${renderFooterStrip(pageNum, `Use these notes directly on p. ${nextWritePage} &rarr;`)}
  </div>`;
}

// ---------------------------------------------------------------------------
// Page P+3: Extended Writing Page (Strictly 1 .recto-task-stem per page)
// ---------------------------------------------------------------------------
function renderExtendedWritingRectoPage(cfg, pageNum) {
  const task = cfg.task;
  if (!task) {
    throw new Error(`[render_industrialisation_workbook] Missing task[0] on lesson ${cfg.id}`);
  }
  const stim = Array.isArray(task.stimulus) ? task.stimulus.slice(0, 2) : [];
  const strip = Array.isArray(task.scaffolding?.structure_strip) ? task.scaffolding.structure_strip : [];
  const wordBank = Array.isArray(task.scaffolding?.word_bank) ? task.scaffolding.word_bank : [];
  const connectives = Array.isArray(task.scaffolding?.connective_bank) ? task.scaffolding.connective_bank : [];
  const isThreeCol = strip.length >= 3;
  const lineCount = isThreeCol ? 20 : 22;

  return `
  <div class="page page-container recto-page" id="page-${pageNum}">
    <div class="page-body-full">
      <div class="recto-top-bar">
        <div>
          <div class="recto-pill">Enquiry ${cfg.lessonNum} &bull; ${esc(task.tariff || 'Extended Writing')}</div>
          <h2 class="recto-title">${esc(cfg.title)}</h2>
        </div>
        <div style="font-size: 7.0pt; font-weight: 800; text-align: right; white-space: nowrap;">
          Notes pp. ${cfg.startPage}&ndash;${cfg.startPage + 1}<br>Lab p. ${pageNum - 1}
        </div>
      </div>

      <div class="recto-task-stem">${esc(task.question)}</div>

      ${
        stim.length > 0
          ? `<div class="stimulus-row">
               ${stim
                 .map(
                   (s, idx) => `
                 <div class="stimulus-chip">
                   <strong>You May Use Stimulus Point ${idx + 1}</strong>
                   ${esc(s)}
                 </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }

      ${
        strip.length > 0
          ? `<div class="scaffold-grid ${isThreeCol ? 'three-col' : ''}">
               ${strip
                 .map(
                   (step) => `
                 <div class="scaffold-card">
                   <div class="scaffold-card-head">${esc(step.col)}</div>
                   <div>${esc(step.prompt)}</div>
                 </div>`,
                 )
                 .join('')}
             </div>`
          : ''
      }

      <div class="bank-strip">
        <strong>Grounded Key Terms:</strong>
        ${wordBank.map((w) => esc(w)).join(' &bull; ')}
      </div>

      ${
        connectives.length > 0
          ? `<div class="connective-strip">
               <strong style="text-transform: uppercase;">Sentence Connectives:</strong>
               ${connectives.map((c) => esc(c)).join(' &bull; ')}
             </div>`
          : ''
      }

      <div class="open-lines-zone">
        ${renderOpenLines(lineCount)}
      </div>
    </div>
    ${renderFooterStrip(pageNum, `Completed Enquiry ${cfg.lessonNum} Essay? Self-check Word Bank terms.`)}
  </div>`;
}

// ---------------------------------------------------------------------------
// Pages 14–15: Centrefold Artworks & Audio-Guide Spread (Wyld 1852 vs Doré 1872)
// ---------------------------------------------------------------------------
function renderCentrefoldArtworksSpread() {
  const qrLeft = generateQrSvg(`https://historyrevisionhub.co.uk/?unit=${UNIT_ID}&lesson=3&tour=iae_cf_cottonopolis_1852`);
  const qrRight = generateQrSvg(`https://historyrevisionhub.co.uk/?unit=${UNIT_ID}&lesson=3&tour=iae_cf_over_london_1872`);

  return `
  <!-- PAGE 14: CENTREFOLD LEFT — WYLD COTTONOPOLIS (1852) -->
  <div class="page page-container verso-page" id="page-14">
    <div class="page-body-full">
      <div class="recto-top-bar">
        <div>
          <div class="recto-pill">Centrefold Artworks &bull; Work A (Royal Panorama)</div>
          <h2 class="recto-title">Industrial Splendour: <em>Manchester from Kersal Moor</em> (1852)</h2>
        </div>
        <div style="font-size: 7.0pt; font-weight: 800; text-align: right; white-space: nowrap;">
          Facing Comparison<br>Turn Eyes Right &rarr; p. 15
        </div>
      </div>

      <div class="cf-plate-frame">
        <img class="cf-plate-img" src="../../images/upgraded/ks3-empire-gw/ind_l3_banner_manchester_cottonopolis_1852.jpg" alt="William Wyld, Manchester from Kersal Moor, 1852">
        <div class="cf-caption-bar">
          <strong>Work A:</strong> William Wyld, <em>Manchester from Kersal Moor (“Cottonopolis”)</em>, 1852 watercolour. Royal Collection Trust RCIN 920223 (Public Domain).
        </div>
      </div>

      <div class="cf-tour-row">
        <div>
          <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">
            Scan Audio Guide A &bull; Male Historian (William Wyld, 1852)
          </div>
          <div style="font-size: 7.5pt; line-height: 1.3;">
            Listen closely as the narrator guides your eyes from the sunny slope on Kersal Moor across the Irwell to the smoking mill chimneys of booming Cottonopolis.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center;">
          <div style="width: 17mm; height: 17mm; border: 1.2px solid #000000; padding: 1px;">${qrLeft}</div>
          <span style="font-size: 5.2pt; font-weight: 900; text-transform: uppercase; margin-top: 1.5px;">Audio Tour A</span>
        </div>
      </div>

      <div class="cf-task-box">
        <div class="cf-step-head">1. LOOK &rarr; DESCRIBE THE ARTIST’S VIEWPOINT</div>
        <div class="cf-step-q">Where did William Wyld place the viewer in 1852, and what peaceful foreground details balance the distant mill chimneys?</div>
      </div>
      <div class="open-lines-zone" style="flex: 0 0 auto; margin-bottom: 4px;">
        ${renderOpenLines(5)}
      </div>

      <div class="cf-task-box" style="border-top: none; padding-top: 2px;">
        <div class="cf-step-head">2. LISTEN &rarr; SPOT WHAT THE ROYAL WATERCOLOUR LEAVES OUT</div>
        <div class="cf-step-q">Commissioned by Queen Victoria, what everyday realities from Enquiry 3 [3.1&ndash;3.3] are invisible from Kersal Moor?</div>
      </div>
      <div class="open-lines-zone">
        ${renderOpenLines(7)}
      </div>
    </div>
    ${renderFooterStrip(14, 'Compare Work A (1852) with Work B (1872) &rarr;')}
  </div>

  <!-- PAGE 15: CENTREFOLD RIGHT — DORÉ OVER LONDON BY RAIL (1872) -->
  <div class="page page-container recto-page" id="page-15">
    <div class="page-body-full">
      <div class="recto-top-bar">
        <div>
          <div class="recto-pill">Centrefold Artworks &bull; Work B (Urban Engraving)</div>
          <h2 class="recto-title">Lived Reality: <em>Over London by Rail</em> (1872)</h2>
        </div>
        <div style="font-size: 7.0pt; font-weight: 800; text-align: right; white-space: nowrap;">
          Across the Staple<br>&larr; Contrast p. 14
        </div>
      </div>

      <div class="cf-plate-frame">
        <img class="cf-plate-img" src="../../images/ks3_ind/ind_l3_s0_dore_over_london_by_rail_1872.jpg" alt="Gustave Dore, Over London by Rail, 1872">
        <div class="cf-caption-bar">
          <strong>Work B:</strong> Gustave Doré, <em>Over London by Rail</em>, from <em>London: A Pilgrimage</em> (1872). Yale Center for British Art / Archive (Public Domain).
        </div>
      </div>

      <div class="cf-tour-row">
        <div>
          <div style="font-size: 7.4pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">
            Scan Audio Guide B &bull; Female Historian (Gustave Doré, 1872)
          </div>
          <div style="font-size: 7.5pt; line-height: 1.3;">
            Follow the viaduct arches down into the soot-darkened walled backyards, hanging laundry lines, and solitary figures boxed beneath the railway track.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center;">
          <div style="width: 17mm; height: 17mm; border: 1.2px solid #000000; padding: 1px;">${qrRight}</div>
          <span style="font-size: 5.2pt; font-weight: 900; text-transform: uppercase; margin-top: 1.5px;">Audio Tour B</span>
        </div>
      </div>

      <div class="cf-task-box">
        <div class="cf-step-head">3. PROVE &rarr; VISUAL EVIDENCE FROM WORK B</div>
        <div class="cf-step-q">Record three specific details Doré engraved to show how railway progress collided with working-class housing:</div>
      </div>
      <div class="open-lines-zone" style="flex: 0 0 auto; margin-bottom: 4px;">
        ${renderOpenLines(5)}
      </div>

      <div class="cf-task-box" style="border-top: none; padding-top: 2px;">
        <div class="cf-step-head">4. COMPARE &rarr; WEIGHING BOTH WORKS AS SOURCES</div>
        <div class="cf-step-q">Together, why do Wyld’s 1852 panorama and Doré’s 1872 engraving both reveal something essential about industrial Britain?</div>
      </div>
      <div class="open-lines-zone">
        ${renderOpenLines(7)}
      </div>
    </div>
    ${renderFooterStrip(15, 'Turn to p. 16 for Enquiry 4: Protest &rarr;')}
  </div>`;
}

// ---------------------------------------------------------------------------
// Pages 24–25: Chronological Mind-Map Spine (Shared Component)
// ---------------------------------------------------------------------------
function renderChronologicalMindMapSpread() {
  return renderKs3CentrefoldSpine({
    unitId: UNIT_ID,
    leftPageNum: 24,
    rightPageNum: 25,
    totalPages: TOTAL_PAGES,
    part1KickerRight: 'Technological &amp; Urban Transformation (1750&ndash;1865)',
    part1Heading: 'Industrial Power, Mill Conditions &amp; Sanitary Cities',
    part1ContinueLabel: 'Timeline continues on p. 25',
    part1FooterQuip: 'Annotate causes on the left &amp; consequences on the right',
    part2KickerRight: 'Popular Protest &amp; Winning the Vote (1811&ndash;1872)',
    part2Heading: 'Machine-Breakers, Martyrs, Chartists &amp; The Ballot',
    part2CompleteLabel: 'Turn to pp. 26&ndash;27 for Exercise Notes',
    part2FooterQuip: 'Draw causal arrows linking protest to Westminster reform',
    renderFooterStrip,
    pagePadding: '6mm 7.5mm',
    spineLeft: [
      { date: '1769–81', title: 'Watt Rotary Steam Engine', enq: 'Enq 1', leftCue: 'Condenser saved coal', rightCue: 'Freed mills from rivers' },
      { date: '1783–87', title: 'Cort’s Funtley Iron &amp; Navy Trials', enq: 'Enq 1', leftCue: 'Oak shortage + Swedish iron', rightCue: 'Portsmouth Navy toughness' },
      { date: '1832–33', title: 'Sadler Report &amp; 1833 Factory Act', enq: 'Enq 2', leftCue: 'Crabtree &amp; pauper shifts', rightCue: 'Under-9 ban + 4 inspectors' },
      { date: '1831–65', title: 'Cholera, Chadwick &amp; Great Stink', enq: 'Enq 3', leftCue: 'Back-to-backs &amp; laissez-faire', rightCue: 'Bazalgette’s 82-mi tunnels' },
    ],
    spineRight: [
      { date: '1811–19', title: 'Luddites &amp; Peterloo Massacre', enq: 'Enq 4', leftCue: 'Wage cuts + St Peter’s Field', rightCue: 'Hanging act + Tory Six Acts' },
      { date: '1830–34', title: 'Swing Riots &amp; Tolpuddle Martyrs', enq: 'Enq 4', leftCue: 'Threshers + peaceful union', rightCue: 'Winchester + 1836 pardons' },
      { date: '1832', title: 'Great Reform Act &amp; £10 Rule', enq: 'Enq 5', leftCue: 'Bristol + Days of May gold run', rightCue: '56 rotten boroughs cut; betrayal' },
      { date: '1838–72', title: 'People’s Charter &amp; Secret Ballot Act', enq: 'Enq 5', leftCue: 'William Lovett’s 6 Points', rightCue: '1872 Pontefract private vote' },
    ],
  });
}

// ---------------------------------------------------------------------------
// Pages 26–27: Exercise Book Synthesis Notes Spread
// ---------------------------------------------------------------------------
function renderExerciseBookSpread() {
  return `
  <div class="page page-container verso-page" id="page-26">
    <div class="page-body-full">
      <div class="recto-top-bar">
        <div>
          <div class="recto-pill">Synthesis Notes &bull; Part 1</div>
          <h2 class="recto-title">Extended Exercise-Book Notes &amp; Redrafting Space</h2>
        </div>
        <div style="font-size: 7.0pt; font-weight: 800; text-align: right; white-space: nowrap;">
          Standard 8.5mm Pitch<br>Teacher-Directed Tasks
        </div>
      </div>
      <div class="open-lines-zone">
        ${renderOpenLines(28)}
      </div>
    </div>
    ${renderFooterStrip(26, 'Topic: _______________________________________  Date: ____________')}
  </div>

  <div class="page page-container recto-page" id="page-27">
    <div class="page-body-full">
      <div class="recto-top-bar">
        <div>
          <div class="recto-pill">Synthesis Notes &bull; Part 2</div>
          <h2 class="recto-title">Revision Retrieval, Vocabulary &amp; Essay Extension</h2>
        </div>
        <div style="font-size: 7.0pt; font-weight: 800; text-align: right; white-space: nowrap;">
          Continues From p. 26<br>Turn to Back Cover p. 28
        </div>
      </div>
      <div class="open-lines-zone">
        ${renderOpenLines(28)}
      </div>
    </div>
    ${renderFooterStrip(27, 'Keep clean notes aligned with your margin &amp; enquiry dates.')}
  </div>`;
}

// ---------------------------------------------------------------------------
// Page 28: Editorial Back Cover (Shared Component + Customizer)
// ---------------------------------------------------------------------------
function renderBackCover() {
  return renderKs3EditorialBackCover({
    unitId: UNIT_ID,
    pageNum: 28,
    totalPages: TOTAL_PAGES,
    yearLabel: 'Year 8 &bull; Key Stage 3',
    unitTitle: 'The Industrial Revolution (1750–1872)',
    keyStageSub: 'Industrialisation, Power, Protest &amp; Reform &bull; Home Read-Aloud Passport',
    enquiries: ENQUIRY_CONFIGS.map((c) => ({
      num: c.lessonNum,
      title: c.title,
      pages: `pp. ${c.startPage}&ndash;${c.startPage + 3}`,
    })),
    anchorDates: [
      { date: '1769–81', event: 'Watt’s Condenser &amp; Rotary Steam' },
      { date: '1783–87', event: 'Cort’s Funtley Iron &amp; Navy Trials' },
      { date: '1819', event: 'Peterloo Massacre (Manchester)' },
      { date: '1832–33', event: 'Great Reform Act &amp; Factory Act' },
      { date: '1838–48', event: 'People’s Charter &amp; Petitions' },
      { date: '1858–72', event: 'Great Stink Sewers &amp; Secret Ballot' },
    ],
  });
}

// ---------------------------------------------------------------------------
// Assemble Full 28-Page HTML Document
// ---------------------------------------------------------------------------
function buildHtmlDocument() {
  const [e1, e2, e3, e4, e5] = ENQUIRY_CONFIGS;

  const spread = (cfg) => {
    const cornellHtml = renderKs3CornellSpread({
      unitId: UNIT_ID,
      lessonId: cfg.id,
      lessonNum: cfg.lessonNum,
      startPage: cfg.startPage,
      totalPages: TOTAL_PAGES,
      title: cfg.title,
      enquiry: cfg.enquiry,
      stages: cfg.stages,
      vocab: cfg.vocab,
      workedStage1Model: cfg.workedStage1Model,
      versoRows: 26,
      rectoRows: 28,
      unitLabel: UNIT_LABEL,
      nextSpreadLabel: cfg.nextSpreadLabel,
      renderFooterStrip,
    });
    const tlabHtml = renderThinkingLabPage(cfg, cfg.startPage + 2);
    const writeHtml = renderExtendedWritingRectoPage(cfg, cfg.startPage + 3);
    return `${cornellHtml}\n${tlabHtml}\n${writeHtml}`;
  };

  const pagesHtml = [
    renderFrontCover(),
    spread(e1),
    spread(e2),
    spread(e3),
    renderCentrefoldArtworksSpread(),
    spread(e4),
    spread(e5),
    renderChronologicalMindMapSpread(),
    renderExerciseBookSpread(),
    renderBackCover(),
  ].join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>The Industrial Revolution (1750–1872) — Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Lora:ital,wght@0,500;0,700;1,500&family=Playfair+Display:ital,wght@0,700;0,900;1,700&display=swap" rel="stylesheet">
  <style>${getGlobalCss()}</style>
</head>
<body>
  ${pagesHtml}
  <script>
    ${getCoverAutoFitScript()}
    ${getKs3BackCoverCustomizerScript()}
    window.addEventListener('DOMContentLoaded', () => {
      if (typeof autoFitCoverTypography === 'function') autoFitCoverTypography();
    });
    window.addEventListener('load', () => {
      if (typeof autoFitCoverTypography === 'function') autoFitCoverTypography();
    });
  </script>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Local Static Server for Clean Puppeteer Rendering + PDF Compilation
// ---------------------------------------------------------------------------
function startPublicServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const safeRel = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
      const fullPath = path.join(PUBLIC_DIR, safeRel);
      if (!fullPath.startsWith(PUBLIC_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function compileWorkbook() {
  fs.mkdirSync(path.dirname(HTML_OUTPUT_PATH), { recursive: true });
  fs.mkdirSync(path.dirname(LEGACY_HTML_OUTPUT_PATH), { recursive: true });
  fs.mkdirSync(path.dirname(PDF_OUTPUT_PATH), { recursive: true });
  fs.mkdirSync(UNIT_SLICED_DIR, { recursive: true });

  const html = buildHtmlDocument();
  fs.writeFileSync(HTML_OUTPUT_PATH, html, 'utf8');
  fs.writeFileSync(LEGACY_HTML_OUTPUT_PATH, html, 'utf8');
  console.log(`✅ Wrote 28-page workbook HTML: ${HTML_OUTPUT_PATH}`);

  const { server, port } = await startPublicServer();
  const chromeExe = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browser = await puppeteer.launch({
    ...(fs.existsSync(chromeExe) ? { executablePath: chromeExe } : {}),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    const targetUrl = `http://127.0.0.1:${port}/units/${UNIT_ID}/pupil_workbook.html`;
    await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, 400));

    // Zero-Overflow DOM Check across all 28 pages
    const overflows = await page.evaluate(() => {
      const results = [];
      const pages = document.querySelectorAll('.page-container');
      pages.forEach((p, idx) => {
        const diff = Math.round(p.scrollHeight - p.clientHeight);
        if (diff > 2) {
          results.push({ page: idx + 1, id: p.id, overflowPx: diff });
        }
      });
      return { pageCount: pages.length, overflows: results };
    });

    console.log(`📏 DOM Page Count: ${overflows.pageCount} | Overflows (>2px): ${overflows.overflows.length}`);
    if (overflows.overflows.length > 0) {
      console.error('❌ Overflow detected:', JSON.stringify(overflows.overflows));
      throw new Error('DOM overflow detected on workbook pages.');
    }

    // Optional visual PNG screenshot export for Eyes-First verification
    const screenshotDir = process.env.SCREENSHOT_DIR;
    if (screenshotDir) {
      fs.mkdirSync(screenshotDir, { recursive: true });
      const requestedPages = (process.env.SCREENSHOT_PAGES || '1,2,3,4,5,8,9,12,13,14,15,18,19,22,23,24,26,28')
        .split(',')
        .map((n) => parseInt(n.trim(), 10))
        .filter((n) => Number.isFinite(n) && n >= 1 && n <= TOTAL_PAGES);
      for (const pNum of requestedPages) {
        const el = await page.$(`#page-${pNum}`);
        if (el) {
          const outPng = path.join(screenshotDir, `new_page_${String(pNum).padStart(2, '0')}.png`);
          await el.screenshot({ path: outPng });
        }
      }
      console.log(`📸 Captured ${requestedPages.length} PNG previews in ${screenshotDir}`);
    }

    await page.pdf({
      path: PDF_OUTPUT_PATH,
      format: 'A4',
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
      preferCSSPageSize: true,
    });
    console.log(`✅ Compiled PDF: ${PDF_OUTPUT_PATH}`);
  } finally {
    await browser.close();
    server.close();
  }

  await assertPdfPageCount(PDF_OUTPUT_PATH, TOTAL_PAGES);

  await sliceWorkbookLessons({
    masterPdfPath: PDF_OUTPUT_PATH,
    unitId: UNIT_ID,
    titlePrefix: 'KS3 Industrial Revolution',
    lessons: ENQUIRY_CONFIGS.map((cfg) => ({
      lessonNum: cfg.lessonNum,
      title: cfg.title,
      startPage: cfg.startPage,
      endPage: cfg.startPage + 3,
    })),
  });
}

compileWorkbook().catch((err) => {
  console.error('❌ Workbook compilation failed:', err);
  process.exit(1);
});
