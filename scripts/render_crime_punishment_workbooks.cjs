/**
 * scripts/render_crime_punishment_workbooks.cjs
 *
 * Compiles the five Golden-Template Monochrome Pupil Workbooks (KT1–KT4 16p + KT5 Whitechapel 20p)
 * AND the 84-Page Combined Master Workbook for Pearson Edexcel GCSE (9–1) History Paper 1 (Option 10 / 1HI0/10):
 * Crime and Punishment in Britain, c1000–present and Whitechapel, c1870–c1900.
 *
 * Architecture:
 *  - KT1–KT4 (16 Pages = 4 folded A3 sheets each):
 *      p.1:      Split-Column Colour Front Cover (Zero Sidebars) + Paper 1 Sec B Guide + Official 1HI0/10 Spec Checklist
 *      pp.2–13:  4 × 3-page Enquiries (Open 16mm-margin Verso + Borderless 8.5mm Exam Recto/Verso + Stage 1 worked cue on KT1 p.2 ONLY)
 *      pp.14–15: Synoptic Spread (Center-Spine Mind-Map Canvas + Chronology, Factor Matrix & Open 26mm-margin Notes)
 *      p.16:     Editorial Back Cover (4 Lesson Progress Cards + Inline Score Strip + DIRT Review + 6 Anchor Dates + Hub QR)
 *  - KT5 Whitechapel (20 Pages = 5 folded A3 sheets — Full Western Front Paper 1 Section A Blueprint):
 *      p.1:      Split-Column Colour Front Cover (Zero Sidebars) + Paper 1 Sec A Guide + Official 1HI0/10 Whitechapel Checklist
 *      pp.2–3:   2-Page Revision Timeline & Center-Spine Mind-Map Canvas (Milestones 1–6, c1870–c1900)
 *      pp.4–19:  4 × 4-page Enquiries (p1 Open Verso + p2 Sources A & B Q2(a) + p3 Q2(a) Cont. & 3× Q1 Drills + p4 2× Q2(b) Follow-Ups C & D)
 *      p.20:     Editorial Back Cover (4 Lesson Progress Cards + Inline Score Strip + DIRT Review + 6 Anchor Dates + Hub QR)
 *
 * Enforces:
 *  - Single-layer mirrored narrow margins (@page margin: 0; verso 7mm 9mm 7mm 6mm; recto 7mm 6mm 7mm 9mm)
 *  - Pure #000000 monochrome interior (zero grey fills around lines)
 *  - Borderless open 8.5mm handwriting lines across Verso & Recto + unboxed bold mark labels
 *  - 1-to-1 digital parity on KT5 Q2(a) Sources A & B with Triangle Source Tours & Examiner's Provenance Notes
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

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';

const CP_SPEC_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper1_10_crime_punishment.json'), 'utf8'),
);

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const CP_EXTRA_STYLE = `
  <style>
    .task-line, .wb-ruled-line, .cornell-row {
      height: 8.5mm !important;
      flex: none !important;
      border-bottom: 1.0px solid #000000;
      width: 100%;
      margin: 0;
      box-sizing: border-box;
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

function cleanQuestionStem(q) {
  return String(q || '')
    .split('\n')[0]
    .replace(/^(?:Q?\d+(?:\([a-b]\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(
    /\[(\d+\s*marks?(?:\s*\+\s*\d+\s*(?:marks?\s*)?SPaG)?)\]/gi,
    '<span style="white-space: nowrap;">[$1]</span>',
  );
}

// 3 extra verbatim Edexcel 1HI0/10 spec terms per lesson to pair with each lesson's 7 curated vocab items (= 10 terms)
const EXTRA_SPEC_TERMS_3 = {
  0: ['King’s Peace', 'Corporal punishment', 'Capital punishment'],
  1: ['Deterrence', 'Retribution', 'William I'],
  2: ['Royal courts', 'Manor courts', '1361 JPs Act'],
  3: ['1215 Ordeal Ban', 'Pope Innocent III', 'Thomas Becket'],
  4: ['Tudor Reformation', 'Foxe’s Martyrs', '1559 Settlement'],
  5: ['1572 Vagabonds Act', 'Enclosure', 'Bridewell'],
  6: ['Robert Catesby', 'Guy Fawkes', 'North America'],
  7: ['Matthew Hopkins', 'Swimming test', 'English Civil War'],
  8: ['Turnpike trusts', '1723 Black Act', 'Hawkhurst Gang'],
  9: ['1736 Witchcraft Act', 'George Loveless', 'Secret oaths'],
  10: ['Bow Street Runners', '1829 Met Police Act', '1878 CID'],
  11: ['John Howard', 'Elizabeth Fry', 'Separate System'],
  12: ['Cybercrime', '1967 Drink-Driving', '1971 Drugs Act'],
  13: ['1901 Fingerprints', 'Sir Alec Jeffreys', '999 System'],
  14: ['Military Service Act', 'Alexander Paterson', 'Electronic tagging'],
  15: ['Ruth Ellis', '1965 Abolition Act', 'Home Secretary'],
  16: ['Flower & Dean St', 'Dorset Street', 'Dr John Liddle'],
  17: ['8,500 Lodging Beds', '4d Single Bed', 'Jewish Board'],
  18: ['Leman Street', '2.5 mph Beat', 'Bessarabian Tigers'],
  19: ['30 Sept Handbill', 'Dear Boss Letter', 'George Lusk'],
};

const SHUFFLE_ORDER_10 = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];

function getLessonVocab10(lesson, globalIdx) {
  const base = (lesson.vocab || lesson.vocabulary || []).map((v) => v.term || v.word || String(v));
  const combined = [...base, ...(EXTRA_SPEC_TERMS_3[globalIdx] || [])].slice(0, 10);
  return SHUFFLE_ORDER_10.map((i) => combined[i]).filter(Boolean);
}

const PROVENANCE_PILL_ROTATION = [
  { cls: 'forecast', text: '★ High-Yield Forecast' },
  { cls: 'unexamined', text: 'Unexamined Spec Target' },
  { cls: 'forecast', text: '★ High-Yield Forecast' },
  { cls: 'unexamined', text: 'Unexamined Spec Target' },
];

async function buildCompressedImageMap(relPaths) {
  const map = {};
  for (const rel of relPaths) {
    if (!rel || map[rel]) continue;
    const clean = rel.replace(/^\//, '');
    const diskPath = path.join(ROOT, 'public', clean);
    if (!fs.existsSync(diskPath)) {
      throw new Error(`Missing visual asset on disk: ${diskPath}`);
    }
    const buf = await sharp(diskPath)
      .resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    map[rel] = `data:image/jpeg;base64,${buf.toString('base64')}`;
  }
  return map;
}

const KT_METADATA = {
  KT1: {
    id: 'KT1',
    keyTopicNum: 1,
    totalPages: 16,
    isHistoricEnv: false,
    dateRange: 'c1000–c1500',
    title: 'Crime and Punishment in Medieval England, c1000–c1500',
    subtitle: 'Anglo-Saxon Tithings & Wergild • Norman Forest Laws & Murdrum • Henry II & JPs • Sanctuary, Clergy & Ending Ordeal',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/10) • Crime & Punishment in Britain, c1000–present',
    runningFooterRight: 'Key Topic 1: Crime and Punishment in Medieval England, c1000–c1500',
    lessonIndices: [0, 1, 2, 3],
    anchorDates: [
      { date: 'c1000', event: 'Anglo-Saxon tithings, hue &amp; cry, Wergild &amp; trial by ordeal' },
      { date: 'c1070s', event: 'William I imposes Royal Forest Laws, Murdrum fine &amp; combat' },
      { date: '1166', event: 'Henry II’s Assize of Clarendon sends travelling royal justices' },
      { date: '1215', event: 'Pope Innocent III bans priests from trial by ordeal' },
      { date: '1285', event: 'Statute of Winchester creates unpaid parish constables' },
      { date: '1351–61', event: 'Statute of Labourers, Treason Act &amp; Justices of the Peace Act' },
    ],
    cover: {
      imgRel: '/units/ks2_crime_and_punishment/assets/whaddon_folio_kings_bench_court.jpg',
      isLandscape: false,
      alt: 'Illuminated manuscript miniature from the Whaddon Folio (c1450–60) depicting five scarlet-robed royal judges of the Court of King’s Bench at Westminster Hall above court clerks, a twelve-man jury, and six barefoot prisoners chained in ankle-fetters at the bar',
      photographer: 'Illuminated Legal Manuscript (Whaddon Folio)',
      date: 'c. 1450–1460',
      repository: 'Inner Temple Library, London',
      heading: 'From Village Tithings to the King’s Bench',
      para1: 'Across medieval England, policing relied on tightly bound neighbours raising the hue and cry without a paid force, while Anglo-Saxon law priced injuries in Wergild silver and tested guilt through God’s judgement in trial by ordeal.',
      para2: 'After 1066, Norman kings and Henry II centralised courts, turned poaching into a social crime under Royal Forest Laws, replaced blood-price payments with royal fines, and introduced sworn juries after the Church ended ordeals in 1215.',
      title: 'Royal Judges, Jury & Fettered Prisoners at the Court of King’s Bench',
      discussionPrompt: 'How does this Westminster courtroom scene show both the rise of royal authority and the harsh reality facing ordinary medieval defendants?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=crime_punishment&lesson=lesson_1_1`,
    },
    spineNodes: [
      { num: 1, date: 'c1000–1066', title: 'Tithings, Hue & Cry & Saxon Wergild', kt: 'KT 1.1', leftCue: '10-Man Tithings & Shire Reeve', rightCue: 'Wergild Blood-Price & Ordeals', teacherLeft: 'Free males aged 12+ belonged to self-policing tithings obliged to raise the hue and cry across the hundred.', teacherRight: 'Wergild compensation paid to victims’ kin prevented blood feuds, while priests oversaw hot-iron and water ordeals.' },
      { num: 2, date: '1066–c1087', title: 'Norman Forest Laws & Murdrum Fine', kt: 'KT 1.2', leftCue: 'Poaching Made a Social Crime', rightCue: 'Wergild Ended; Fines Paid to Crown', teacherLeft: 'William I fenced 30% of England as Royal Forest, punishing deer poaching or dog-owning with blinding and hanging.', teacherRight: 'Normans kept tithings (frankpledge) but replaced kin Wergild with royal fines, the collective Murdrum fine, and trial by combat.' },
      { num: 3, date: '1166 & 1194', title: 'Henry II’s Assize & Royal Coroners', kt: 'KT 1.3', leftCue: 'Assize of Clarendon & Royal Justices', rightCue: 'County Gaols & Coroners (1194)', teacherLeft: 'Henry II sent royal travelling justices (eyres) to hear serious pleas using Common Law and 12-man jury presentments.', teacherRight: 'Ordered sheriffs to build county gaols to hold suspects and appointed coroners in 1194 to investigate unnatural deaths.' },
      { num: 4, date: '1215', title: 'Sanctuary, Benefit of Clergy & Ordeal Ban', kt: 'KT 1.4', leftCue: '40-Day Sanctuary & Psalm 51 Neck Verse', rightCue: 'Pope Innocent III Ends Trial by Ordeal', teacherLeft: 'Fugitives claiming Sanctuary had 40 days to abjure the realm; literate men read Psalm 51 for lenient Church courts.', teacherRight: 'Fourth Lateran Council (1215) forbade priests from blessing ordeals, compelling Henry III (1219) to adopt 12-man petty juries.' },
      { num: 5, date: '1285–1361', title: 'Parish Constables & Justices of the Peace', kt: 'KT 1.3', leftCue: '1285 Statute of Winchester', rightCue: '1361 Justices of the Peace Act', teacherLeft: 'Appointed unpaid parish constables for one-year terms to lead the hue and cry and organise night watchmen.', teacherRight: 'Crown-appointed gentry JPs met four times yearly at Quarter Sessions, eroding local feudal manor courts.' },
      { num: 6, date: '1351', title: 'Statute of Labourers & Treason Act', kt: 'KT 1.3', leftCue: 'Post-Black Death Wage Controls', rightCue: 'Hanged, Drawn & Quartered Codified', teacherLeft: 'Lords criminalised peasants demanding higher post-plague wages or leaving their village without permission.', teacherRight: '1351 Treason Act defined High and Petty Treason, codifying hanging, drawing, and quartering (burning for women).' },
    ],
    synoptic: {
      chronologyItems: [
        { letter: 'A', event: 'Pope Innocent III bans priests from conducting trial by ordeal at the Fourth Lateran Council', year: '1215', order: 4 },
        { letter: 'B', event: 'Justices of the Peace Act empowers Crown-appointed gentry JPs to hold Quarter Sessions', year: '1361', order: 6 },
        { letter: 'C', event: 'Anglo-Saxon law codes enforce ten-man tithings, the hue and cry, and Wergild kin compensation', year: 'c1000', order: 1 },
        { letter: 'D', event: 'Statute of Labourers and Treason Act protect elite wages and codify hanging, drawing, and quartering', year: '1351', order: 5 },
        { letter: 'E', event: 'Henry II issues the Assize of Clarendon reorganising royal courts and county detention gaols', year: '1166', order: 3 },
        { letter: 'F', event: 'William I imposes harsh Royal Forest Laws and the collective Murdrum fine after the Conquest', year: 'c1070s', order: 2 },
      ],
      matrixTitle: 'Key Topic 1 Thematic Factor Matrix (Change vs Continuity, c1000–c1500)',
      matrixRows: [
        { factor: '1. Royal Government & Law-Making', prompt: 'How did Norman kings, Henry II, and Edward III increase royal control over crime and courts?', answer: 'William I introduced Forest Laws, Murdrum fines, and paid fines to the Crown instead of kin Wergild; Henry II unified Common Law via travelling justices (1166), and Edward III created JPs (1361) and codified treason (1351).' },
        { factor: '2. Role of the Local Community', prompt: 'Why did unpaid community policing continue from Anglo-Saxon England to 1500?', answer: 'Without a tax-funded police force, Norman and later medieval kings retained Anglo-Saxon tithings (frankpledge) and the hue and cry, adding unpaid parish constables (1285) and 12-man neighbour juries after 1215.' },
        { factor: '3. Influence of the Catholic Church', prompt: 'How did Church beliefs and privileges both shape trials and create legal loopholes?', answer: 'Priests ran trial by ordeal until Pope Innocent III banned it in 1215 (forcing jury trials), while Sanctuary and Benefit of Clergy ("neck verse" Psalm 51) offered merciful rehabilitation focused on saving souls rather than hanging.' },
      ],
    },
  },

  KT2: {
    id: 'KT2',
    keyTopicNum: 2,
    totalPages: 16,
    isHistoricEnv: false,
    dateRange: 'c1500–c1700',
    title: 'Crime and Punishment in Early Modern England, c1500–c1700',
    subtitle: 'Heresy & Treason • Vagabondage, Watchmen & Bridewells • Gunpowder Plot (1605), Transportation & Bloody Code • Hopkins Witch-Hunts',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/10) • Crime & Punishment in Britain, c1000–present',
    runningFooterRight: 'Key Topic 2: Crime and Punishment in Early Modern England, c1500–c1700',
    lessonIndices: [4, 5, 6, 7],
    anchorDates: [
      { date: '1534–59', event: 'Break with Rome, Mary I burnings (283) &amp; 1559 Religious Settlement' },
      { date: '1572–76', event: 'Vagabonds Act whipping/ear-boring &amp; Bridewell Houses of Correction' },
      { date: '1601', event: 'Elizabethan Poor Law splits deserving poor from sturdy beggars' },
      { date: 'Nov 1605', event: 'Gunpowder Plot foiled; 1606 hanging, drawing &amp; Popish Recusants Act' },
      { date: '1615–88', event: 'American transportation begins; 1688 Bloody Code hits ~50 capital crimes' },
      { date: '1645–47', event: 'Matthew Hopkins &amp; East Anglian witch-hunts (~100+ hanged)' },
    ],
    cover: {
      imgRel: '/units/ks2_crime_and_punishment/assets/matthew_hopkins_witches_1647_woodcut.jpg',
      isLandscape: false,
      alt: '1647 frontispiece woodcut to Matthew Hopkins’s The Discovery of Witches showing Hopkins standing above two seated elderly accused East Anglian women pointing to named animal familiars including Vinegar Tom, Jarmara, Holt, and Pyewackett',
      photographer: 'Frontispiece to The Discovery of Witches',
      date: 'May 1647',
      repository: 'British Library, London',
      heading: 'Religion, Panic & Harsh Deterrence',
      para1: 'Religious turmoil under the Tudors fused heresy and treason, while enclosure, inflation, and growing towns sparked panic over wandering "sturdy beggars"—producing harsh branding laws alongside Bridewell houses of correction and the 1601 Poor Law.',
      para2: 'After the 1605 Gunpowder Plot and Civil War disruption, authorities relied on brutal spectacle, overseas convict transportation to Virginia, the early Bloody Code, and Matthew Hopkins’s 1645–47 witch-hunts.',
      title: 'Matthew Hopkins & Accused East Anglian Women Naming Their "Imps"',
      discussionPrompt: 'Why did witchcraft accusations surge to over 100 hangings across East Anglia in 1645–47 when royal assize courts collapsed during the Civil War?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=crime_punishment&lesson=lesson_2_1`,
    },
    spineNodes: [
      { num: 1, date: '1534–1559', title: 'Tudor Reformation: Heresy & Treason', kt: 'KT 2.1', leftCue: '1534 Supremacy & Mary I Burnings (283)', rightCue: 'Elizabeth I 1559 Settlement & Recusancy', teacherLeft: 'Henry VIII’s Break with Rome fused religious dissent with royal treason; Mary I burned 283 Protestants at the stake.', teacherRight: 'Elizabeth I fined Catholic recusants and executed Jesuit seminary priests for High Treason rather than heresy.' },
      { num: 2, date: '1547–1601', title: 'Vagabondage, Bridewells & Poor Laws', kt: 'KT 2.2', leftCue: 'Population Boom, Enclosures & Print Panic', rightCue: '1576 Bridewells & 1601 Poor Law Split', teacherLeft: 'Rising population, sheep enclosures, and monastic closures swelled wandering poor; 1547/1572 Acts whipped and branded vagrants.', teacherRight: '1576 Act built Houses of Correction (Bridewells); 1601 Poor Law separated "deserving" relief from "sturdy beggars".' },
      { num: 3, date: '1536–1623', title: 'End of Sanctuary & Town Watchmen', kt: 'KT 2.1/2', leftCue: 'James I Abolishes Sanctuary (1623)', rightCue: 'Bell-Ringing Night Watchmen & Constables', teacherLeft: 'Henry VIII restricted Sanctuary and James I abolished it completely in 1623, while women gained partial clergy benefit.', teacherRight: 'Growing towns relied on unpaid parish constables and lantern-carrying night watchmen, strained by urban expansion.' },
      { num: 4, date: 'NOV 1605–JAN 1606', title: 'The Gunpowder Plotters’ Treason', kt: 'KT 2.3', leftCue: 'Catesby, 36 Barrels & Monteagle Letter', rightCue: 'Rack Torture, Jan 1606 Execution & Laws', teacherLeft: 'Catholic conspirators leased a Westminster cellar beneath Parliament; exposed via the Monteagle letter on 4–5 Nov 1605.', teacherRight: 'Fawkes tortured in the Tower; Plotters hanged, drawn, and quartered (Jan 1606) followed by the harsh 1606 Popish Recusants Act.' },
      { num: 5, date: 'c1615–1688', title: 'North American Transportation & Bloody Code', kt: 'KT 2.3', leftCue: '7–14 Years Indentured Colony Labour', rightCue: '1688 Start of the Bloody Code (50 Crimes)', teacherLeft: 'James I introduced convict transportation to Virginia/Maryland tobacco plantations as a harsh deterrent alternative to hanging.', teacherRight: 'MPs multiplied capital property statutes from ~50 in 1688 to protect landed and commercial wealth without police.' },
      { num: 6, date: '1645–1647', title: 'Matthew Hopkins & East Anglian Witch-Hunts', kt: 'KT 2.4', leftCue: 'Civil War Breakdown, James I & Puritanism', rightCue: 'Sleep Deprivation, Swimming & Hanging', teacherLeft: 'James I’s Daemonologie (1597), 1604 Witchcraft Act, Civil War chaos, and economic hardship fuelled East Anglian panic.', teacherRight: 'Hopkins and Stearne used pricking, sleep deprivation, and swimming tests; over 100 convicted witches were hanged (not burned).' },
    ],
    synoptic: {
      chronologyItems: [
        { letter: 'A', event: 'James I formally abolishes Church Sanctuary across England by royal statute', year: '1623', order: 5 },
        { letter: 'B', event: 'Henry VIII’s Act of Supremacy makes denying royal headship of the Church High Treason', year: '1534', order: 1 },
        { letter: 'C', event: 'Matthew Hopkins and John Stearne interrogate hundreds during the East Anglian witch-hunts', year: '1645–47', order: 6 },
        { letter: 'D', event: 'Elizabethan Poor Law distinguishes local parish relief for the deserving poor from sturdy beggars', year: '1601', order: 3 },
        { letter: 'E', event: 'Guy Fawkes is arrested guarding 36 barrels of gunpowder beneath the House of Lords', year: 'Nov 1605', order: 4 },
        { letter: 'F', event: 'Vagabonds Act orders able-bodied vagrants bored through the ear and hanged on repeat offence', year: '1572', order: 2 },
      ],
      matrixTitle: 'Key Topic 2 Thematic Factor Matrix (Religion, Poverty & Authority, c1500–c1700)',
      matrixRows: [
        { factor: '1. Religion & Royal Ideology', prompt: 'How did Tudor/Stuart monarchs’ religious beliefs create new crimes against authority?', answer: 'Reformation swings under Henry VIII, Edward VI, Mary I (283 burnings), and Elizabeth I criminalised heresy and recusancy; James I’s Daemonologie (1597) and Puritan zeal intensified the 1604 Witchcraft Act and 1645–47 hunts.' },
        { factor: '2. Economic Stress & Print Media', prompt: 'Why did population growth, enclosures, and cheap woodcut pamphlets criminalise the poor?', answer: 'Rising prices, enclosures, and Civil War taxes drove jobless families onto roads; sensational rogue pamphlets convinced gentry that "sturdy beggars" were organised gangs, prompting Bridewells (1576) and whipping laws.' },
        { factor: '3. Changing Purpose of Punishment', prompt: 'How did Bridewells and North American transportation add new aims alongside Bloody Code terror?', answer: 'Public hanging and quartering (1606 Plotters) plus the post-1688 Bloody Code aimed at terrifying deterrence, whereas Bridewells (1576) and Virginia transportation (c1615) introduced hard labour, removal, and colonial profit.' },
      ],
    },
  },

  KT3: {
    id: 'KT3',
    keyTopicNum: 3,
    totalPages: 16,
    isHistoricEnv: false,
    dateRange: 'c1700–c1900',
    title: 'Crime and Punishment in 18th- & 19th-Century Britain',
    subtitle: 'Highwaymen, Poachers & Smugglers • 1736 Witchcraft Act & Tolpuddle Martyrs • Fielding Brothers, Peel & CID • Prisons & Pentonville',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/10) • Crime & Punishment in Britain, c1000–present',
    runningFooterRight: 'Key Topic 3: 18th- & 19th-Century Britain, c1700–c1900',
    lessonIndices: [8, 9, 10, 11],
    anchorDates: [
      { date: '1723 &amp; 1736', event: 'Waltham Black Act widens Bloody Code; 1736 ends witchcraft trials' },
      { date: '1749 &amp; 1805', event: 'Fieldings’ Bow Street Runners &amp; mounted Horse Patrol' },
      { date: '1823', event: 'Robert Peel’s Gaols Act reforms prisons after Howard &amp; Fry' },
      { date: '1829', event: 'Metropolitan Police Act creates London’s first uniformed "Peelers"' },
      { date: '1834–36', event: 'Tolpuddle Martyrs exiled to Australia; 800,000-signature pardon' },
      { date: '1842 &amp; 1868', event: 'Pentonville Separate System; public hanging &amp; exile end (1868)' },
    ],
    cover: {
      imgRel: '/images/crime_punishment/kt3_elizabeth_fry_reading_newgate.jpg',
      isLandscape: true,
      alt: 'Nineteenth-century engraving after Jerry Barrett depicting Quaker reformer Elizabeth Fry seated at a table reading the Bible aloud to crowded female prisoners and barefoot children inside Newgate Gaol, c1816–18',
      photographer: 'Engraving after Jerry Barrett',
      date: 'c. 1816–1818',
      repository: 'Wellcome Collection, London',
      heading: 'Professional Policing & Prison Reform',
      para1: 'Expanding trade, unlit turnpikes, and steep customs duties fuelled highway robbery, smuggling, and poaching until banknotes, mounted Bow Street patrols, and Sir Robert Peel’s 1829 Metropolitan Police transformed law enforcement.',
      para2: 'Jury refusal to hang petty thieves under the Bloody Code—combined with Howard and Fry’s prison campaigns—replaced Tyburn executions and Australian transportation with Pentonville’s Separate System and compulsory county policing.',
      title: 'Elizabeth Fry Reading Scripture to Women & Children in Newgate Gaol',
      discussionPrompt: 'Were humanitarian campaigners like John Howard and Elizabeth Fry—or the collapse of the Bloody Code and transportation—the main driver of Victorian prison building?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=crime_punishment&lesson=lesson_3_1`,
    },
    spineNodes: [
      { num: 1, date: '1723 & 1736', title: 'Waltham Black Act & End of Witchcraft Trials', kt: 'KT 3.1/2', leftCue: '1723 Black Act (200+ Bloody Code Crimes)', rightCue: '1736 Witchcraft Act Reflects Science', teacherLeft: '1723 Waltham Black Act made armed/disguised deer poaching capital as highwaymen and smuggling gangs boomed.', teacherRight: 'Royal Society science and Enlightenment scepticism led Parliament in 1736 to reclassify "witchcraft" as petty fraud.' },
      { num: 2, date: '1749–1805', title: 'Fielding Brothers & Bow Street Patrols', kt: 'KT 3.3', leftCue: '1749 Bow Street Runners & Hue and Cry Paper', rightCue: '1805 Horse Patrol Ends Highway Robbery', teacherLeft: 'Magistrates Henry and John Fielding paid six Thief-Takers at Bow Street and published the Hue and Cry crime gazette.', teacherRight: 'Government-funded 1805 Bow Street Horse Patrol, banknotes, and enclosed turnpikes wiped out mounted highwaymen.' },
      { num: 3, date: '1777–1823', title: 'Howard, Fry & Peel’s Penal Reforms', kt: 'KT 3.4', leftCue: 'Howard (1777) & Fry at Newgate (1813–18)', rightCue: 'Peel Cuts 100+ Hangings & 1823 Gaols Act', teacherLeft: 'John Howard exposed gaol fever and fees; Elizabeth Fry pioneered female matrons, schooling, and work at Newgate.', teacherRight: 'Home Secretary Robert Peel slashed over 100 Bloody Code capital statutes and passed the 1823 Gaols Act (salaried staff, chaplains).' },
      { num: 4, date: '1829', title: 'Metropolitan Police Act ("Peelers")', kt: 'KT 3.3', leftCue: '1,000 Unarmed Blue-Coated Constables', rightCue: 'Preventive Policing by Consent', teacherLeft: 'Rising London crime and post-1815 unrest convinced Peel to create a tax-funded civilian force in top hats and blue coats.', teacherRight: 'Armed only with wooden truncheons and rattles to avoid looking like soldiers, winning gradual public trust.' },
      { num: 5, date: '1834–1836', title: 'The Tolpuddle Martyrs & Trade Unions', kt: 'KT 3.2', leftCue: '7 Years’ Australian Transportation (1834)', rightCue: '1836 Mass Petition & Full Pardon', teacherLeft: 'Six Dorset farm labourers led by George Loveless were convicted under a 1797 naval mutiny secret-oaths law to crush unions.', teacherRight: 'Copenhagen Fields marches and an 800,000-signature petition forced Lord John Russell to grant full pardons in March 1836.' },
      { num: 6, date: '1842–1878', title: 'Pentonville, End of Public Hanging & CID', kt: 'KT 3.3/4', leftCue: '1842 Pentonville Separate System & 1868 Ends', rightCue: '1856 County Police Act & 1878 CID', teacherLeft: 'Pentonville’s 520 solitary cells caused mental breakdowns; public executions AND Australian transportation both ended in 1868.', teacherRight: '1856 Act made county police compulsory; 1842 Detective Branch reorganised into the plain-clothes CID in 1878.' },
    ],
    synoptic: {
      chronologyItems: [
        { letter: 'A', event: 'Both public executions outside prisons and convict transportation to Australia end in the same year', year: '1868', order: 6 },
        { letter: 'B', event: 'Parliament passes the Witchcraft Act treating claims of magical powers as fraud rather than felony', year: '1736', order: 1 },
        { letter: 'C', event: 'Pentonville Model Prison opens in north London to test the solitary Separate System across 520 cells', year: '1842', order: 5 },
        { letter: 'D', event: 'Henry Fielding establishes the Bow Street Runners to investigate London thefts and robberies', year: '1749', order: 2 },
        { letter: 'E', event: 'Six Tolpuddle farm labourers are sentenced to seven years’ transportation for swearing a union oath', year: '1834', order: 4 },
        { letter: 'F', event: 'Home Secretary Sir Robert Peel passes the Metropolitan Police Act creating London’s first force', year: '1829', order: 3 },
      ],
      matrixTitle: 'Key Topic 3 Thematic Factor Matrix (Industrialisation, Reformers & State, c1700–c1900)',
      matrixRows: [
        { factor: '1. Trade, Transport & Urbanisation', prompt: 'How did 18th-century roads/tariffs and 19th-century cities reshape crime and policing?', answer: 'Unlit turnpikes and high customs duties fuelled highway robbery and tea/brandy smuggling until banks and 1805 Horse Patrols intervened; rapid industrial city growth overwhelmed parish constables, driving Peel’s 1829 Met and 1856 Police Act.' },
        { factor: '2. Key Individuals (Fieldings, Howard, Fry, Peel)', prompt: 'Compare early reformer/magistrate initiatives against Robert Peel’s government laws:', answer: 'The Fieldings proved proactive detection worked at Bow Street (1749) and Howard/Fry exposed prison squalor, but Peel wielded Home Office power to pass the 1823 Gaols Act, cut 100+ Bloody Code hangings, and found the 1829 Met.' },
        { factor: '3. Shifting Attitudes to Punishment', prompt: 'Why did Britain move from Tyburn hangings to Pentonville’s Separate and Silent Systems?', answer: 'Bloody Code juries refused to convict ("pious perjury"), Tyburn crowds grew rowdy, and Australia opposed convict ships; Pentonville (1842) sought Christian reform through solitude before 1865 Prisons Act hard labour ("hard bed, hard fare").' },
      ],
    },
  },

  KT4: {
    id: 'KT4',
    keyTopicNum: 4,
    totalPages: 16,
    isHistoricEnv: false,
    dateRange: 'c1900–present',
    title: 'Crime and Punishment in Modern Britain, c1900–present',
    subtitle: 'Cyber, Driving, Race & Drug Crimes • Neighbourhood Watch, Specialisation & DNA • COs, Open Prisons & Youth • Derek Bentley & Abolition',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/10) • Crime & Punishment in Britain, c1000–present',
    runningFooterRight: 'Key Topic 4: Crime and Punishment in Modern Britain, c1900–present',
    lessonIndices: [12, 13, 14, 15],
    anchorDates: [
      { date: '1901–08', event: 'Fingerprints, Borstal, Probation (1907) &amp; Children Act (1908)' },
      { date: '1916–45', event: 'Conscientious objectors face tribunals in WWI &amp; WWII' },
      { date: '1933–48', event: 'New Hall open prison, 999 emergency line (1937) &amp; 1948 Act' },
      { date: '1950–55', event: 'Evans, Derek Bentley (1953) &amp; Ruth Ellis shock public opinion' },
      { date: '1965–72', event: 'Hanging abolished; 1967 social laws, Drugs Act &amp; Community Service' },
      { date: '1982–95', event: 'Neighbourhood Watch (1982), Jeffreys DNA (1984) &amp; Database' },
    ],
    cover: {
      imgRel: '/images/crime_punishment/kt4_ww1_conscientious_objectors_dyce_dartmoor.jpg',
      isLandscape: true,
      alt: 'Archival group photograph taken in October 1916 showing imprisoned First World War conscientious objectors seated on broken granite rocks at Dyce Work Camp, Aberdeenshire holding a painted sign reading Conscientious Objectors to Military Service Dyce Camp Oct 1916',
      photographer: 'Contemporary Camp Photograph (Aberdeenshire)',
      date: 'October 1916',
      repository: 'Peace Museum / IWM Context',
      heading: 'Technology, Reform & Abolishing Hanging',
      para1: 'Cars, international travel, and the internet transformed theft and smuggling, while shifting moral attitudes criminalised hate speech and controlled drugs yet decriminalised private adult homosexuality and abortion in 1967.',
      para2: 'Policing embraced fingerprints, 999 radios, DNA profiling, and Neighbourhood Watch, while miscarriages of justice—Evans, Derek Bentley, and Ruth Ellis—helped end capital punishment in favour of youth reform, open prisons, and tagging.',
      title: 'Conscientious Objectors Breaking Granite at Dyce Camp, October 1916',
      discussionPrompt: 'Why did the British government treat conscientious objectors far less harshly during the Second World War (1939–45) than in 1916–18?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=crime_punishment&lesson=lesson_4_1`,
    },
    spineNodes: [
      { num: 1, date: '1901–1908', title: 'Fingerprints, Borstals & Probation', kt: 'KT 4.2/3', leftCue: '1901 Scotland Yard Fingerprint Branch', rightCue: '1902 Borstal, 1907 Probation & 1908 Children Act', teacherLeft: 'Scotland Yard adopted Galton-Henry fingerprint classification in 1901, transforming forensic identification.', teacherRight: '1902 Kent Borstal separated youths from adult convicts; 1907 Probation Act and 1908 Children Act ended under-16 hanging.' },
      { num: 2, date: '1916–1945', title: 'Conscientious Objectors in WWI & WWII', kt: 'KT 4.3', leftCue: '1916 Conscription, Absolutists & Hard Labour', rightCue: '1939 Civilian Tribunals & Farm/ARP Work', teacherLeft: '~16,000 WWI COs faced military tribunals; ~1,500 absolutists endured solitary cells and hard labour at Dartmoor/Dyce.', teacherRight: 'In WWII (>59,000 COs), fairer civilian tribunals assigned farm, ambulance, or Blitz bomb-disposal work to avoid martyrs.' },
      { num: 3, date: '1933–1948', title: 'Driving Laws, 999 Radio & Open Prisons', kt: 'KT 4.1–3', leftCue: '1933 New Hall Open Prison & 1948 Act', rightCue: '1934 Driving Test & 1937 999 Emergency Line', teacherLeft: 'Alexander Paterson ended oakum-picking and opened New Hall Camp (1933); 1948 Act abolished birching and hard labour.', teacherRight: 'Mass car ownership prompted 1934 speed limits/driving tests, two-way police radio cars, and the 1937 999 telephone system.' },
      { num: 4, date: '1950–1969', title: 'Evans, Bentley, Ellis & Abolition of Hanging', kt: 'KT 4.4', leftCue: 'Evans (1950), Derek Bentley (1953) & Ellis (1955)', rightCue: '1957 Homicide Act & Silverman’s 1965 Act', teacherLeft: 'Wrongful hanging of Timothy Evans, joint-enterprise execution of 19-year-old Derek Bentley, and Ruth Ellis shocked MPs.', teacherRight: '1957 Homicide Act restricted capital murder; Sydney Silverman’s 1965 Murder Act suspended—and 1969 abolished—hanging for murder.' },
      { num: 5, date: '1965–1982', title: 'Social Laws, Drugs & Neighbourhood Watch', kt: 'KT 4.1–3', leftCue: '1965/68 Race Acts, 1967 Acts & 1971 Drugs Act', rightCue: '1972 Community Service & 1982 Neighbourhood Watch', teacherLeft: 'Parliament criminalised racial hatred, drink-driving (1967 breathalyser), and Class A–C drugs (1971) while decriminalising homosexuality and abortion (1967).', teacherRight: 'Community Service Orders (1972) tackled prison crowding; first UK Neighbourhood Watch launched at Mollington, Cheshire (1982).' },
      { num: 6, date: '1984–PRESENT', title: 'DNA Profiling, Cybercrime & Tagging', kt: 'KT 4.1–3', leftCue: '1984 Jeffreys DNA & 1995 National DNA Database', rightCue: 'Cybercrime, 2005–06 Hate Laws & Electronic Tags', teacherLeft: 'Sir Alec Jeffreys’s 1984 DNA profiling convicted Colin Pitchfork (1988) and launched the 1995 National DNA Database + ANPR/CCTV.', teacherRight: 'Internet enabled phishing, hacking, and online fraud alongside 1990s electronic tagging, PCSOs (2002), and hate-crime statutes.' },
    ],
    synoptic: {
      chronologyItems: [
        { letter: 'A', event: 'Sir Alec Jeffreys discovers DNA profiling at Leicester, revolutionising forensic evidence', year: '1984', order: 6 },
        { letter: 'B', event: 'First youth Borstal opens in Kent following the 1901 Scotland Yard Fingerprint Branch', year: '1902', order: 1 },
        { letter: 'C', event: 'Sydney Silverman’s Murder (Abolition of Death Penalty) Act suspends hanging for murder', year: '1965', order: 4 },
        { letter: 'D', event: 'Military Service Act introduces conscription, creating ~16,000 WWI conscientious objectors', year: 'Mar 1916', order: 2 },
        { letter: 'E', event: 'Britain’s first Neighbourhood Watch scheme launches at Mollington in Cheshire', year: '1982', order: 5 },
        { letter: 'F', event: 'Nineteen-year-old Derek Bentley is hanged at Wandsworth under joint enterprise despite pleas', year: 'Jan 1953', order: 3 },
      ],
      matrixTitle: 'Key Topic 4 Thematic Factor Matrix (Technology, Social Attitudes & Rehabilitation, c1900–present)',
      matrixRows: [
        { factor: '1. Science & Digital Technology', prompt: 'How has technology simultaneously created "old crimes in new forms" AND transformed policing?', answer: 'Cars and the internet enabled joyriding, trafficking, phishing, and hacking, while arming police with 999 radios (1937), the PNC (1974), breathalysers (1967), CCTV/ANPR, and 1984 DNA profiling.' },
        { factor: '2. Changing Social & Moral Attitudes', prompt: 'Give one crime newly criminalised and one act decriminalised since 1960 due to shifting values:', answer: 'Multiculturalism and public-safety values criminalised racial/religious hate crimes (1965, 2005–06) and Class A–C drugs (1971), whereas liberalising 1967 Acts decriminalised private homosexual acts (over 21) and medical abortion.' },
        { factor: '3. Shift from Retribution to Rehabilitation', prompt: 'How did open prisons, youth justice, non-custodial sentences, and 1965 abolition reflect new aims?', answer: 'Outrage over Evans, Bentley (1953), and Ellis ended hanging (1965/1998), while Borstals/YOIs, New Hall open prison (1933), Probation (1907), Community Service (1972), and electronic tagging prioritised reform and cutting reoffending.' },
      ],
    },
  },

  KT5: {
    id: 'KT5',
    keyTopicNum: 5,
    totalPages: 20,
    isHistoricEnv: true,
    dateRange: 'c1870–c1900',
    title: 'Whitechapel, c1870–c1900: Crime, Policing & the Inner City',
    subtitle: 'Rookeries, Peabody Estate & Workhouses • Lodging Houses, Irish & Jewish Migration • H Division & Warren • 1888 Murders & Sources',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/10) • Paper 1 Section A: Historic Environment',
    runningFooterRight: 'Whitechapel, c1870–c1900: Crime, Policing and the Inner City',
    lessonIndices: [16, 17, 18, 19],
    anchorDates: [
      { date: '1875 &amp; 1881', event: 'Artisans’ Dwellings Act &amp; Peabody Estate opens (286 flats)' },
      { date: '1881–88', event: 'Russian pogroms drive 30,000+ Jewish refugees to Spitalfields' },
      { date: '13 Nov 1887', event: '“Bloody Sunday” clash deepens East End hostility to Met Police' },
      { date: '10 Sept 1888', event: 'George Lusk forms Whitechapel Vigilance Committee' },
      { date: '30 Sept 1888', event: '80,000 Police Handbills issued; Warren erases Goulston St clue' },
      { date: '1889', event: 'Charles Booth maps Whitechapel poverty; 35.7% in severe want' },
    ],
    cover: {
      imgRel: '/images/crime_punishment/kt5_wentworth_street_whitechapel_dore.jpg',
      isLandscape: false,
      alt: 'Gustave Doré wood-engraving of Wentworth Street, Whitechapel (1872) showing densely crowded brick tenements, mothers holding infants, barefoot street children, a bearded Jewish trader at a kerbside table with brass candlesticks, and a turbaned migrant street seller',
      photographer: 'Gustave Doré (London: A Pilgrimage)',
      date: '1872',
      repository: 'British Library / BnF',
      heading: 'Policing London’s Crowded Inner-City Maze',
      para1: 'Crammed rookery courts off Flower and Dean Street, 200+ transient common lodging houses, sweated workshops, and successive waves of Irish and Eastern European Jewish migrants turned Victorian Whitechapel into an extraordinarily tough beat.',
      para2: 'With ~575 H Division constables facing dark unlit alleys, alcohol-fuelled disorder, and zero fingerprints or blood-typing, the 1888 Whitechapel murders exposed rivalry with the City Police, press sensationalism, and pre-forensic limits.',
      title: 'Wentworth Street, Whitechapel — Tenements & Street Traders',
      discussionPrompt: 'How did Whitechapel’s maze of courts, transient doss-houses, and poverty make policing uniquely difficult?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=crime_punishment&lesson=lesson_5_1`,
    },
    spineNodes: [
      { num: 1, date: '1875 & 1881', title: 'Slum Clearance & Peabody Estate', kt: 'KT 5.1', leftCue: 'Flower & Dean St Rookeries & Casual Wards', rightCue: '1875 Artisans’ Act & 286 Peabody Flats', teacherLeft: 'Overcrowded courts shared overflowing privies; South Grove workhouse and Baker’s Row casual wards enforced oakum-picking.', teacherRight: '1881 Peabody Estate built 11 sanitary brick blocks, but 3s–6s advance weekly rents priced out evicted casual families.' },
      { num: 2, date: '1881–1889', title: 'Pogroms, Migration & Sweated Trades', kt: 'KT 5.2', leftCue: '30,000+ Eastern European Jewish Refugees', rightCue: '200+ Lodging Houses (8,500 Beds at 4d/8d)', teacherLeft: 'Fleeing post-1881 Russian pogroms, Yiddish-speaking tailors settled near Brick Lane alongside earlier Irish dockers/navvies.', teacherRight: '~8,500 transient doss-house beds (4d single, 8d double, 2d rope) and 45+ pubs bred anonymity, prostitution, and street crime.' },
      { num: 3, date: '1886–1887', title: 'Sir Charles Warren & Bloody Sunday', kt: 'KT 5.3', leftCue: 'Military Commissioner & Rigid Beat Rules', rightCue: '13 Nov 1887 Trafalgar Square Clash', teacherLeft: 'Ex-Royal Engineer General Sir Charles Warren drilled Met recruits like soldiers; ~575 H Division officers policed 176,000 residents.', teacherRight: 'Using cavalry and truncheons against unemployed protesters on Bloody Sunday (1887) deepened East End hostility to police.' },
      { num: 4, date: 'AUG–NOV 1888', title: '1888 Murders & Abberline’s CID', kt: 'KT 5.4', leftCue: '80,000 Handbills, Sketches & Post-Mortems', rightCue: 'Zero Fingerprints, Blood-Typing or DNA', teacherLeft: 'Inspector Frederick Abberline coordinated 2,000+ interviews, soup-kitchen checks, inquest surgeons, and Miller’s Court photos.', teacherRight: 'Without fingerprints (1901) or blood groups, detectives relied purely on eyewitness sightings and physical alibis.' },
      { num: 5, date: '30 SEPT 1888', title: 'Goulston St Clue & Police Rivalry', kt: 'KT 5.4', leftCue: 'Mitre Square (City) vs Goulston St (Met)', rightCue: 'Warren Erases "Juwes" Graffito at Dawn', teacherLeft: 'Catherine Eddowes’s murder inside City Police borders exposed slow information-sharing between rival forces and Scotland Yard.', teacherRight: 'Warren wiped the Goulston Street apron graffiti before City detectives photographed it, fearing an antisemitic riot.' },
      { num: 6, date: '1888–1889', title: 'Press Hysteria, Vigilantes & Booth', kt: 'KT 5.1/4', leftCue: '300+ Hoax Letters ("Dear Boss") & Lusk', rightCue: 'Charles Booth’s 1889 Colour Poverty Map', teacherLeft: 'Sensational penny press and Lusk’s Whitechapel Vigilance Committee flooded CID with false leads; Warren resigned Nov 1888.', teacherRight: 'Charles Booth’s 1889 survey mapped Flower & Dean St and Dorset St in solid black ("Lowest class: vicious, semi-criminal").' },
    ],
    synoptic: {
      chronologyItems: [
        { letter: 'A', event: 'Charles Booth publishes his colour-coded London Poverty Map shading Flower & Dean Street black', year: '1889', order: 6 },
        { letter: 'B', event: 'Artisans’ and Labourers’ Dwellings Improvement Act enables Whitechapel rookery slum clearance', year: '1875', order: 1 },
        { letter: 'C', event: 'George Lusk and local businessmen form the Whitechapel Vigilance Committee offering private rewards', year: '10 Sept 1888', order: 4 },
        { letter: 'D', event: 'Peabody Trust opens eleven sanitary brick blocks of model flats off Royal Mint Street', year: '1881', order: 2 },
        { letter: 'E', event: 'Commissioner Sir Charles Warren orders the Goulston Street chalk writing wiped off before dawn', year: '30 Sept 1888', order: 5 },
        { letter: 'F', event: 'Sir Charles Warren’s police and troops clash with unemployed demonstrators on "Bloody Sunday"', year: '13 Nov 1887', order: 3 },
      ],
      matrixTitle: 'Key Topic 5 Section A Archival Source-Type Matrix (Evaluating & Following Up Evidence)',
      matrixRows: [
        { factor: '1. Census Returns & Booth’s Survey Notebooks (1881/1891)', prompt: 'What exact details do these local records contain, and what is one limitation?', answer: 'Census schedules list every named resident’s age, birthplace, occupation, and room count per house (Booth adds police street notes), but transient 4d lodging-house sleepers gave nicknames or dodged enumerators.' },
        { factor: '2. Local H Division Logs (Leman St) & Scotland Yard MEPO 3 Files', prompt: 'How do confidential police/court records help follow up street crime or 1888 suspect leads?', answer: 'H Division Occurrence Books, Thames Police Court registers, and MEPO 3 CID files record dated arrests, beat injuries, and house-to-house suspect alibis—though dark-alley intimidation meant many gang rackets went unreported.' },
        { factor: '3. Coroners’ Inquest Reports vs Penny Newspapers & Punch Cartoons', prompt: 'Contrast medical/legal inquest records (Wynne Baxter) against sensational press sources:', answer: 'Sworn coroners’ post-mortem and witness depositions provide precise forensic wound and timeline evidence, whereas penny papers (Star, Illustrated Police News) exaggerated gore and Punch mocked Warren from a West End viewpoint.' },
      ],
    },
  },
};

// Extra spec-anchored Q1(c) + dual Q2(b) Follow-Up configs for the 4 Whitechapel lessons (matching Western Front's 4p/lesson layout)
const WHITECHAPEL_4P_EXTRAS = {
  lesson_5_1: {
    partC: 'Describe one feature of sweated trades (such as tailoring or matchbox making) in Whitechapel. [2 marks]',
    partCAnswer: 'One feature of sweated trades in Whitechapel was long piecework hours in cramped garrets for starvation wages—for instance, women and children pasted matchboxes for 14–17 hours a day for around 2¼d per gross while supplying their own paste.',
    partCName: 'Sweated Trades in Whitechapel',
    followUpC: {
      badge: 'SOURCE C',
      subtitle: 'John Tenniel, “The Nemesis of Neglect” • Punch Magazine',
      date: '29 September 1888',
      type: 'visual',
      src: '/images/crime_punishment/kt5_punch_nemesis_of_neglect_1888.jpg',
      caption: 'John Tenniel’s Punch cartoon (29 September 1888) depicting a spectral killer branded “CRIME” emerging from Whitechapel’s neglected slum courts.',
      stem: 'How could you follow up Source C to find out more about public concern over Whitechapel’s slum rookeries and crime in 1888?',
      followupTable: {
        detail: 'A shadowy figure marked "CRIME" stalking out of neglected Whitechapel tenements and damp cellar steps.',
        question: 'What did Whitechapel Medical Officers and Parliament report about whether slum conditions directly bred violent crime and disease in the 1880s?',
        source_type: 'Whitechapel District Board of Works Sanitary Reports alongside the 1888 House of Lords Select Committee on the Sweating System.',
        how_helps: 'Official sanitary and parliamentary reports provide street-level death rates, lodging conditions, and witness depositions testing whether Punch’s link between slums and crime matched reality.',
      },
    },
    followUpD: {
      badge: 'SOURCE D',
      subtitle: 'Dr Thomas Barnardo, Night and Day (Stepney Causeway)',
      date: 'c. 1870',
      type: 'written',
      extract: '“Eleven lads lay huddled together for warmth upon the flat iron roof of a shed near Petticoat Lane, exposed to the biting frost without rags enough to cover their bones, nor a farthing for a fourpenny lodging bed. When I asked why they did not apply at the casual ward, the eldest boy shuddered and answered that they would sooner freeze upon the slates than face the workhouse master and the oakum shed.”',
      stem: 'How could you follow up Source D to find out more about why destitute residents avoided Whitechapel’s workhouses and casual wards?',
      followupTable: {
        detail: '"They would sooner freeze upon the slates than face the workhouse master and the oakum shed."',
        question: 'How many destitute people entered—or were turned away from—Whitechapel’s Baker’s Row casual ward and South Grove workhouse during winter 1887–88?',
        source_type: 'Whitechapel Poor Law Union Guardians’ Minute Books and Baker’s Row Casual Ward admission and punishment registers (London Metropolitan Archives).',
        how_helps: 'Workhouse admission ledgers and Guardians’ minutes record nightly bed numbers, oakum-picking tasks, and disciplinary punishments, testing whether deterrence truly drove paupers onto the streets.',
      },
    },
  },
  lesson_5_2: {
    partC: 'Describe one feature of Irish migration or Fenian and anarchist tensions in Whitechapel, c1870–c1900. [2 marks]',
    partCAnswer: 'One feature of Irish migration and political tension in Whitechapel was that thousands of Irish families worked casual shifts at the London Docks while Special Branch monitored suspected Fenian Irish nationalists and foreign anarchist clubs in the East End.',
    partCName: 'Irish Migration & Political Tension',
    followUpC: {
      badge: 'SOURCE C',
      subtitle: 'Abraham Mund, House of Lords Sweating Committee',
      date: '1888',
      type: 'written',
      extract: '“When I landed at London Docks from Poland in 1883, knowing no word of English and fleeing the terror against our people, a countryman led me straight to a garret workshop off Brick Lane. Ten of us pressed and stitched coats from six in the morning till ten at night in suffocating gas fumes for bare bread.”',
      stem: 'How could you follow up Source C to find out more about working hours and living conditions among Jewish migrants near Brick Lane?',
      followupTable: {
        detail: '"Ten of us pressed and stitched coats from six in the morning till ten at night in suffocating gas fumes for bare bread."',
        question: 'How typical were sixteen-hour days and crowded garret tailoring workshops across Spitalfields and Brick Lane in 1888?',
        source_type: 'Factory Inspectors’ Reports and full witness transcripts of the 1888–89 House of Lords Select Committee on the Sweating System (Parliamentary Papers).',
        how_helps: 'Official factory inspections and sworn depositions compare wage rates, workshop dimensions, and hours across dozens of East End tailors rather than relying on one testimony.',
      },
    },
    followUpD: {
      badge: 'SOURCE D',
      subtitle: 'East London Observer Report on Anti-Jewish Disturbances',
      date: 'September 1888',
      type: 'written',
      extract: '“Throughout Saturday morning threatening crowds gathered along Whitechapel Road and Commercial Street, repeating wild tales that a foreign Jewish shoemaker nicknamed ‘Leather Apron’ had committed the Buck’s Row and Hanbury Street murders. Several shops kept their shutters bolted while extra constables patrolled the pavement.”',
      stem: 'How could you follow up Source D to find out more about anti-Jewish tension and “Leather Apron” scapegoating in Whitechapel during September 1888?',
      followupTable: {
        detail: '"Threatening crowds gathered along Whitechapel Road... repeating wild tales that a foreign Jewish shoemaker nicknamed ‘Leather Apron’ had committed the murders."',
        question: 'How many extra H Division constables were deployed to prevent anti-Jewish riots—and what arrests followed—in Whitechapel during September 1888?',
        source_type: 'Metropolitan Police H Division Daily Occurrence Books and Home Office / MEPO 3 telegrams on John Pizer ("Leather Apron") and East End disorder.',
        how_helps: 'Police Occurrence Books and MEPO 3 dispatches log exact patrol deployments, arrests for threatening behaviour, and how detectives cleared John Pizer’s alibi.',
      },
    },
  },
  lesson_5_3: {
    partC: 'Describe one feature of how alcohol, pubs, or criminal gangs (such as the Bessarabian Tigers) stretched H Division policing. [2 marks]',
    partCAnswer: 'One feature was that Whitechapel held dozens of pubs and gin palaces whose closing-time brawls tied up scarce beat constables, while gangs like the Bessarabian Tigers extorted "protection" money from Yiddish-speaking shopkeepers too frightened to testify.',
    partCName: 'Pubs, Alcohol & Gang Extortion',
    followUpC: {
      badge: 'SOURCE C',
      subtitle: 'Metropolitan Police Instruction Book (HMSO)',
      date: '1886',
      type: 'written',
      extract: '“The Constable will patrol his beat steadily at two-and-a-half miles per hour, never loitering in conversation nor entering any public house save in the immediate execution of duty. He must know every court, alley, and doorway upon his ground, command his temper under gross provocation from rough crowds, and use his truncheon only as a last extremity in self-defence.”',
      stem: 'How could you follow up Source C to find out more about how H Division disciplined constables or organised night beats in 1888?',
      followupTable: {
        detail: '"The Constable will patrol his beat steadily at two-and-a-half miles per hour... and use his truncheon only as a last extremity."',
        question: 'How strictly did H Division inspectors enforce fixed beat speeds, and how often were constables punished for drinking or leaving their beat in 1888?',
        source_type: 'Metropolitan Police H Division Defaulters’ Books, Beat Duty Rosters, and Commissioner Sir Charles Warren’s Police Orders (1886–88).',
        how_helps: 'Defaulters’ Books and station duty rosters reveal real disciplinary offences, beat timings, and staffing shortages behind the ideal rules printed in the Instruction Book.',
      },
    },
    followUpD: {
      badge: 'SOURCE D',
      subtitle: 'Gustave Doré, Crowded Wentworth Street, Whitechapel',
      date: '1872',
      type: 'visual',
      src: '/images/crime_punishment/kt5_wentworth_street_whitechapel_dore.jpg',
      caption: 'Gustave Doré’s engraving of Wentworth Street, Whitechapel (1872), showing packed pavements, street traders, and upper-floor lookouts.',
      stem: 'How could you follow up Source D to find out more about street crowding and everyday theft on Wentworth Street in the 1870s–80s?',
      followupTable: {
        detail: 'Packed crowds of street traders, families, and open tenement doorways lining narrow Wentworth Street.',
        question: 'What types of street thefts and assaults were tried from Wentworth Street and Spitalfields market in the 1870s and 1880s?',
        source_type: 'Thames Police Court magistrates’ charge registers and Illustrated Police News local court reports for Spitalfields/Whitechapel.',
        how_helps: 'Thames Police Court registers list day-to-day summary prosecutions for pickpocketing, street obstruction, and assault on named Whitechapel streets.',
      },
    },
  },
  lesson_5_4: {
    partC: 'Describe one feature of the rivalry between the Metropolitan Police and the City of London Police in 1888. [2 marks]',
    partCAnswer: 'One feature of police rivalry in 1888 was that Catherine Eddowes’s murder inside Mitre Square fell under the separate City of London Police, leading to slow intelligence sharing and fierce disputes when Commissioner Sir Charles Warren erased the Goulston Street chalk clue before City detectives could photograph it.',
    partCName: 'Met Police vs City Police Rivalry',
    followUpC: {
      badge: 'SOURCE C',
      subtitle: 'Dr George Bagster Phillips at Annie Chapman’s Inquest',
      date: 'September 1888',
      type: 'written',
      extract: '“Dr George Bagster Phillips, Divisional Police Surgeon of H Division, deposed on oath before Coroner Wynne Baxter: ‘The throat had been severed deeply, and the post-mortem examination indicates that the perpetrator possessed considerable anatomical knowledge and skill in the use of a long, thin-bladed knife, such as a post-mortem or surgical instrument, performing the mutilations in darkness within fifteen minutes.’”',
      stem: 'How could you follow up Source C to find out more about the medical evidence recorded at Whitechapel inquests in 1888?',
      followupTable: {
        detail: '"The post-mortem examination indicates that the perpetrator possessed considerable anatomical knowledge and skill in the use of a long, thin-bladed knife."',
        question: 'Did other police surgeons and doctors at the 1888 Whitechapel inquests agree with Dr Phillips that the killer possessed surgical skill?',
        source_type: 'Coroner Wynne Baxter’s official inquest depositions and Dr Thomas Bond’s post-mortem report on Mary Jane Kelly (National Archives MEPO 3/140–3153).',
        how_helps: 'Comparing Dr Phillips’s testimony with Dr Thomas Bond’s later autopsy notes tests whether forensic medical opinion stayed consistent across the 1888 murders.',
      },
    },
    followUpD: {
      badge: 'SOURCE D',
      subtitle: 'George Lusk, Whitechapel Vigilance Committee Petition',
      date: 'September 1888',
      type: 'written',
      extract: '“We, the undersigned tradesmen and inhabitants of Whitechapel, view with alarm the utter failure of the police authorities to bring the perpetrator of these atrocities to justice. Seeing that the Home Secretary declines to offer a Government reward, our Vigilance Committee has subscribed funds to reward informants and placed private watchmen upon the streets by night to guard our wives and daughters.”',
      stem: 'How could you follow up Source D to find out more about how local citizens challenged police leadership and funded private patrols in 1888?',
      followupTable: {
        detail: '"Our Vigilance Committee has subscribed funds to reward informants and placed private watchmen upon the streets by night."',
        question: 'Why did Home Secretary Henry Matthews reject the Vigilance Committee’s reward demand, and how did CID react to its private patrols?',
        source_type: 'Home Office correspondence files (National Archives HO 144/221) and Inspector Abberline’s CID letters on the Whitechapel Vigilance Committee (MEPO 3).',
        how_helps: 'HO 144 files contain Home Secretary Matthews’s official refusal letters and police reports on whether Lusk’s night watchmen helped or hindered detective work.',
      },
    },
  },
};

function buildCpSpecBox(ktNum) {
  const sec = CP_SPEC_JSON.sections[ktNum - 1];
  return {
    title: `Pearson Edexcel GCSE (1HI0/10) Topic Checklist • Key Topic ${ktNum}`,
    subtopics: (sec ? sec.topics : []).map((t) => ({
      title: t.title,
      items: t.points,
    })),
  };
}

function renderClassicFooter(pageNum, booklet, totalPages = 16) {
  if (pageNum === totalPages) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">Edexcel &amp; Pearson Edexcel are registered trademarks of Pearson Education Ltd. Independent publication; not endorsed by Pearson.</span>
      </div>`;
  }
  const isEven = pageNum % 2 === 0;
  if (isEven) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
        <span class="footer-quip" style="text-align: right;">${booklet.runningFooterLeft}</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">${booklet.runningFooterRight}</span>
        <span class="footer-page-num">Page ${pageNum} of ${totalPages}</span>
      </div>`;
}

// Verbatim SEND-accessible transcripts for KT5.4 archival facsimile sources
const KT5_FACSIMILE_TRANSCRIPTS = {
  cp_lesson_5_4_source_a:
    '“POLICE NOTICE. TO THE OCCUPIER. On the mornings of Friday, 31st August, Saturday 8th, and Sunday, 30th September, 1888, Women were murdered in or near Whitechapel, supposed by some one residing in the immediate neighbourhood. Should you know of any person to whom suspicion is attached, you are earnestly requested to communicate at once with the nearest Police Station. — Metropolitan Police Office, 30th September, 1888.”',
  cp_lesson_5_4_source_b:
    '“Keep this letter back till I do a bit more work, then give it out straight. My knife’s so nice and sharp I want to get to work right away if I get a chance. Good luck. Yours truly, Jack the Ripper. Don’t mind me giving the trade name. Wasn’t good enough to post this before I got all the red ink off my hands curse it. No luck yet. They say I’m a doctor now, ha ha.”',
};

function buildLessonConfig(lesson, globalIdx, idxInKt, ktNum) {
  const code = `KT ${ktNum}.${idxInKt + 1}`;
  const isSecA = ktNum === 5;
  const startPage = isSecA ? 4 + idxInKt * 4 : 2 + idxInKt * 3;
  const endPage = isSecA ? startPage + 3 : startPage + 2;
  const pages = `pp. ${startPage}–${endPage}`;
  const subTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const provPill = PROVENANCE_PILL_ROTATION[idxInKt % PROVENANCE_PILL_ROTATION.length];

  if (isSecA) {
    const q1Obj = qs.find((q) => q.type === 'features_4m') || qs[0];
    const q2aObj = qs.find((q) => q.type === 'utility_8m') || qs[1];
    const q2bObj = qs.find((q) => q.type === 'followup_4m') || qs[2];
    const extra = WHITECHAPEL_4P_EXTRAS[lesson.id];

    const rawQ1 = String(q1Obj.question || '');
    const matchA = rawQ1.match(/\(a\)\s*([^[]+\[\d+\s*marks?\])/i);
    const matchB = rawQ1.match(/\(b\)\s*([^[]+\[\d+\s*marks?\])/i);
    const mainIntro = rawQ1.split(/\(a\)/i)[0].replace(/^Q1\.?\s*/i, '').trim();

    // Pull Source A & B directly from q2aObj.sources (1-to-1 digital parity) with fallback to lesson.sources
    const q2aSrcA = (q2aObj.sources && q2aObj.sources[0]) || (lesson.sources && lesson.sources[0]) || {};
    const q2aSrcB = (q2aObj.sources && q2aObj.sources[1]) || (lesson.sources && lesson.sources[1]) || {};

    return {
      isHistoricEnv: true,
      code,
      startPage,
      endPage,
      pages,
      lessonId: lesson.id,
      lessonSlug: lesson.id,
      inquiryQuestion: lesson.enquiry || lesson.enquiryQuestion,
      subTitle,
      provPill,
      stages: lesson.workbook_stages.map((st, sIdx) => ({
        step: sIdx + 1,
        date: st.date || st.dates || '',
        theme: st.theme || '',
        question: st.question || st.questionHeading,
      })),
      vocabBank: getLessonVocab10(lesson, globalIdx),
      sourceA: {
        id: q2aSrcA.id,
        title: q2aSrcA.title || 'Source A',
        provenance: q2aSrcA.citation || q2aSrcA.provenance || '',
        caption: q2aSrcA.caption || '',
        image: q2aSrcA.image || q2aSrcA.src || null,
        text: q2aSrcA.content || q2aSrcA.text || q2aSrcA.extract || '',
      },
      sourceB: {
        id: q2aSrcB.id,
        title: q2aSrcB.title || 'Source B',
        provenance: q2aSrcB.citation || q2aSrcB.provenance || '',
        caption: q2aSrcB.caption || '',
        image: q2aSrcB.image || q2aSrcB.src || null,
        text: q2aSrcB.content || q2aSrcB.text || q2aSrcB.extract || KT5_FACSIMILE_TRANSCRIPTS[q2aSrcB.id] || '',
      },
      q1: {
        intro: mainIntro,
        partA: matchA ? matchA[1].trim() : 'Describe one feature of Whitechapel housing. [2 marks]',
        partB: matchB ? matchB[1].trim() : 'Describe one feature of Whitechapel policing. [2 marks]',
        partC: extra.partC,
        features: [
          ...(q1Obj.features || []).slice(0, 2),
          { name: extra.partCName, answer: extra.partCAnswer },
        ],
        rawQuestion: rawQ1,
        model: q1Obj.model || '',
        examinerTip: q1Obj.examiner_tip || '',
      },
      q2a: {
        stem: `${cleanQuestionStem(q2aObj.question)} [8 marks]`,
        rawQuestion: q2aObj.question,
        sourceSubtitle: q2aObj.sourceSubtitle || '',
        provenanceClue: q2aObj.provenanceClue || '',
        model: q2aObj.model || '',
        modelTiers: q2aObj.model_tiers || null,
        examinerTip: q2aObj.examiner_tip || '',
      },
      q2b: {
        stem: `${cleanQuestionStem(q2bObj.question)} [4 marks]`,
        rawQuestion: q2bObj.question,
        targetSource: (q2bObj.sourceBadge || 'SOURCE A').replace(/^SOURCE\s+/i, '').trim() || 'A',
        followupTable: q2bObj.followup_table || {},
        model: q2bObj.model || '',
        examinerTip: q2bObj.examiner_tip || '',
      },
      followUpC: extra.followUpC,
      followUpD: extra.followUpD,
    };
  }

  // KT1–KT4 Section B Thematic
  const shortQ = qs[0];
  const extQ = qs[1] || qs[0];
  const isShort12m = shortQ.marks === 12;
  const isVerdict16 = extQ.marks === 16 || String(extQ.type).includes('16');
  const qNumMatch = String(extQ.question || '').match(/^Q(\d)/i);
  const extQNum = qNumMatch ? `Q${qNumMatch[1]}` : isVerdict16 ? 'Q5' : 'Q4';

  return {
    isHistoricEnv: false,
    code,
    startPage,
    endPage,
    pages,
    lessonId: lesson.id,
    lessonSlug: lesson.id,
    inquiryQuestion: lesson.enquiry || lesson.enquiryQuestion,
    subTitle,
    provPill,
    stages: lesson.workbook_stages.map((st, sIdx) => ({
      step: sIdx + 1,
      date: st.date || st.dates || '',
      theme: st.theme || '',
      question: st.question || st.questionHeading,
    })),
    vocabBank: getLessonVocab10(lesson, globalIdx),
    shortTask: {
      is12Mark: isShort12m,
      qLabel: isShort12m ? 'Question 4 • Causation Focus (15 mins)' : 'Question 3 • Similarity or Difference Across Eras (5 mins)',
      marks: shortQ.marks || 4,
      stem: `${cleanQuestionStem(shortQ.question)} [${shortQ.marks || 4} marks]`,
      stimulus: shortQ.bullet_points || shortQ.stimulus || [],
      rawQuestion: shortQ.question,
      examinerTip: shortQ.examiner_tip || '',
      model: shortQ.model || '',
      modelTiers: shortQ.model_tiers || null,
    },
    extended: {
      isVerdict16,
      extQNum,
      extLabel: isVerdict16 ? `${extQNum} Essay` : 'Q4 Why',
      marks: isVerdict16 ? 20 : 12,
      scoreBoxText: isVerdict16 ? 'Mark: &nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; SPaG: &nbsp;&nbsp; / 4' : 'Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 12',
      tariff: isVerdict16
        ? `Question ${extQNum.slice(1)} &bull; Evaluative Verdict Essay [16 Marks + 4 SPaG &bull; 30 mins]`
        : 'Question 4 &bull; Explain Why Causation Essay [12 Marks &bull; 18 mins]',
      stem: isVerdict16
        ? `${String(extQ.question || '').split('\nYou may use')[0].replace(/^Q\d+\.?\s*/i, '').replace(/\n+/g, ' ').trim()} [16 marks + 4 SPaG]`
        : `${cleanQuestionStem(extQ.question)} [12 marks]`,
      stimulus: extQ.bullet_points || extQ.stimulus || [],
      rawQuestion: extQ.question,
      examinerTip: extQ.examiner_tip || '',
      model: extQ.model || '',
      modelTiers: extQ.model_tiers || null,
    },
  };
}

// ============================================================================
// PAGE 1: SPLIT-COLUMN COLOUR FRONT COVER (WESTERN FRONT STANDARD — ZERO SIDEBARS)
// ============================================================================
function renderCpFrontCover(booklet, imgMap) {
  const c = booklet.cover;
  const coverB64 = imgMap[c.imgRel];
  const specBox = buildCpSpecBox(booklet.keyTopicNum);
  const totalPages = booklet.totalPages;
  const paperSec = booklet.isHistoricEnv
    ? 'Paper 1 Section A: Historic Environment'
    : 'Paper 1 Section B: Thematic Study';
  const guideHeader = booklet.isHistoricEnv
    ? 'Paper 1 Section A Exam Guide &bull; 16 Marks &bull; 25 Mins'
    : 'Paper 1 Section B Exam Guide &bull; 36 Marks &bull; 50 Mins';

  const specRowsHtml = specBox.subtopics
    .map((sub, sIdx) => {
      const cleanSub = String(sub.title || '').replace(/^\d+[\.\s]+/, '').trim();
      const hdr = `
        <tr class="spec-chk-subrow" style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1; border-top: ${sIdx > 0 ? '1.1px solid #0f284e' : 'none'};">
          <td colspan="3" class="spec-chk-subhdr" style="padding: 3.5px 9px; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; color: #0f284e;">
            ${booklet.keyTopicNum}.${sIdx + 1} &bull; ${esc(cleanSub)}
          </td>
        </tr>`;
      const items = (sub.items || [])
        .map(
          (pt) => `
        <tr style="border-bottom: 0.75px solid #e2e8f0; background: #ffffff;">
          <td class="spec-chk-item" style="padding: 3.5px 9px; font-family: 'Inter', sans-serif; font-size: 9.0pt; line-height: 1.24; color: #0f172a; border-right: 1px solid #cbd5e1;">${pt}</td>
          <td style="width: 48px; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;"><div class="spec-chk-box" style="width: 12px; height: 12px; border: 1.4px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
          <td style="width: 48px; text-align: center; vertical-align: middle;"><div class="spec-chk-box" style="width: 12px; height: 12px; border: 1.4px solid #0f284e; border-radius: 1.5px; margin: 0 auto; background: #ffffff;"></div></td>
        </tr>`,
        )
        .join('');
      return hdr + items;
    })
    .join('');

  const guideCardsHtml = booklet.isHistoricEnv
    ? `
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #0284c7; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q1 &bull; 4 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0369a1;">5 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Describe Two Features</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.26; color: #1e293b;">Two separate 2-mark features (1a &amp; 1b). Name 1 valid feature and add 1 supporting factual detail each.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #2563eb; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #60a5fa; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q2(a) &bull; 8 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #1d4ed8;">12 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">How Useful Are Sources A &amp; B?</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.26; color: #1e293b;">Evaluate both sources using content, provenance (nature, origin, purpose), and own knowledge.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #d97706; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #fbbf24; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q2(b) &bull; 4 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #b45309;">8 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Follow-Up Enquiry</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; line-height: 1.26; color: #1e293b;">Pick 1 detail from the source, ask a linked question, name a specific archive, and explain how it helps.</div>
      </div>`
    : `
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #0284c7; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #38bdf8; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q3 &bull; 4 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0369a1;">5 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Similarity or Difference</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Explain one clear similarity or difference across two eras, supporting BOTH periods with exact detail.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #0f766e; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #5eead4; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q4 &bull; 12 MARKS</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f766e;">18 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Explain Why (Causation)</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Write 3 PEEL paragraphs (own facts beyond stimulus), ending each with a mini-judgement.</div>
      </div>
      <div style="background: #ffffff; border: 1.2px solid #cbd5e1; border-top: 2.8px solid #b91c1c; border-radius: 3px; padding: 5px 7px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="background: #0f172a; color: #fca5a5; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; padding: 1px 5px; border-radius: 2px;">Q5/Q6 &bull; 16m + 4</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #b91c1c;">30 mins</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 900; color: #0f172a; margin-bottom: 2px;">Verdict Essay (+ SPaG)</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.9pt; line-height: 1.26; color: #1e293b;">Choose Q5 or Q6. Weigh the stated factor against rival factors across the era to reach a sustained judgement.</div>
      </div>`;

  const imgColW = booklet.isHistoricEnv ? '72mm' : c.isLandscape ? '84mm' : '64mm';
  const heroBoxH = booklet.isHistoricEnv ? '62mm' : c.isLandscape ? '76mm' : '84mm';
  const titlePt = booklet.title.length > 50 ? '17.6pt' : '18.8pt';

  return `
  <!-- ====================================================================
       PAGE 1: SPLIT-COLUMN COLOUR FRONT COVER (ZERO SIDEBARS)
       ==================================================================== -->
  <div class="page page-container recto-page" id="page-1">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; gap: ${booklet.isHistoricEnv ? '3.5px' : '4.5px'};">

      <!-- Top Department & Specification Header Strip -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f284e; padding-bottom: 3px; flex-shrink: 0;">
        <span data-department-name="The History Department" style="font-family: 'Inter', sans-serif; font-size: 8.6pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; color: #0f284e;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; text-transform: uppercase; color: #0f284e;">
          Edexcel GCSE (1HI0/10) &bull; ${paperSec}
        </span>
      </div>

      <!-- Pupil Identification Strip -->
      <div style="padding: 1px 0 2px 0; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 2.2fr 1.1fr 1.3fr; gap: 16px; font-family: 'Inter', sans-serif; font-size: 8.2pt;">
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 46px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Name:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 44px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Class:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
          <div style="display: flex; align-items: baseline;">
            <strong style="text-transform: uppercase; width: 60px; font-size: 7.8pt; color: #0f284e; font-weight: 800;">Teacher:</strong>
            <div style="flex: 1; border-bottom: 1.2px solid #0f284e; height: 13px;"></div>
          </div>
        </div>
      </div>

      <!-- Main Title Block -->
      <div style="text-align: center; margin: 0; flex-shrink: 0;">
        <div style="color: #b91c1c; font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 1.1px; margin-bottom: 1px;">
          Key Topic ${booklet.keyTopicNum} &bull; ${esc(booklet.dateRange)} &bull; ${totalPages}-Page Pupil Workbook
        </div>
        <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: ${titlePt}; line-height: 1.1; color: #0f284e; margin: 0 0 2px 0; font-weight: 900;">
          ${esc(booklet.title)}
        </h1>
        <div style="font-family: 'Lora', Georgia, serif; font-size: 8.6pt; color: #334155; font-style: italic; font-weight: 600;">
          ${esc(booklet.subtitle)}
        </div>
      </div>

      <!-- Clean Split-Column Archival Plate + Overview (Zero Sidebars, Uncropped Contain) -->
      <div style="border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: ${imgColW} 1fr; height: ${heroBoxH}; background: #ffffff;">
          <div style="background: #ffffff; border-right: 1.4px solid #0f284e; padding: 3.5px; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverB64}" alt="${esc(c.alt)}" style="max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block;">
          </div>
          <div data-cover-hero-right style="padding: ${booklet.isHistoricEnv ? '6px 10px' : '8px 12px'}; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff; height: 100%; min-height: 0; box-sizing: border-box; overflow: hidden;">
            <div data-cover-blurb-box style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
                <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; letter-spacing: 0.7px; text-transform: uppercase; color: #0f284e;">
                  ${booklet.isHistoricEnv ? 'Historic Environment Overview' : 'Thematic Period Overview'}
                </span>
                <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; color: #0f284e; background: #f1f5f9; padding: 1px 6px; border-radius: 2px;">
                  ${esc(booklet.dateRange)}
                </span>
              </div>
              <h2 class="cover-overview-heading" style="font-family: 'Playfair Display', Georgia, serif; font-size: 12.6pt; font-weight: 900; color: #0f284e; margin: 0 0 4px 0; line-height: 1.14;">
                ${esc(c.heading)}
              </h2>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.2pt; line-height: 1.42; color: #1e293b; margin: 0 0 5px 0;">
                ${esc(c.para1)}
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 10.2pt; line-height: 1.42; color: #1e293b; margin: 0;">
                ${esc(c.para2)}
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3.4px solid #b91c1c; background: #f8fafc; padding: 4.5px 8px; font-family: 'Inter', sans-serif; font-size: 8.2pt; line-height: 1.3; color: #0f172a; margin-top: 4px; flex-shrink: 0;">
              <strong style="color: #b91c1c; text-transform: uppercase;">Key Question:</strong> <em>${esc(c.discussionPrompt)}</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f284e; padding: 2.5px 8px; border-top: 1.4px solid #0f284e; background: #ffffff; gap: 8px;">
          <span><em>${esc(c.title)}</em> \u2014 ${esc(c.photographer)} (${esc(c.date)})</span>
          <span style="font-weight: 700; color: #334155; white-space: nowrap;">${esc(c.repository)}</span>
        </div>
      </div>

      <!-- Paper 1 Exam Guide Strip -->
      <div style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="background: #0f284e; color: #ffffff; padding: 3px 9px; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #ffffff;">
            ${guideHeader}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #cbd5e1; text-transform: uppercase;">
            Edexcel 1HI0/10
          </span>
        </div>
        <div style="padding: 4px 6px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; background: #f8fafc;">
          ${guideCardsHtml}
        </div>
      </div>

      <!-- Official 1HI0/10 Course Topic Checklist -->
      <div data-cover-checklist-box style="border: 1.4px solid #0f284e; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <table data-cover-checklist-table style="width: 100%; height: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <thead>
            <tr style="border-bottom: 1.4px solid #0f284e; background: #0f284e; color: #ffffff;">
              <th style="padding: 3.5px 9px; text-align: left; font-size: 8.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; border-right: 1px solid rgba(255,255,255,0.25);">
                ${esc(specBox.title)}
              </th>
              <th style="padding: 3.5px 2px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; border-right: 1px solid rgba(255,255,255,0.25);">Learnt</th>
              <th style="padding: 3.5px 2px; width: 50px; text-align: center; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Revised</th>
            </tr>
          </thead>
          <tbody>
            ${specRowsHtml}
          </tbody>
        </table>
      </div>

      ${renderClassicFooter(1, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// KT5 PAGES 2–3: 2-PAGE REVISION TIMELINE & CENTER-SPINE MIND-MAP CANVAS
// (Exact Western Front Standard: 3 Milestones per Page, Zero Giveaways)
// ============================================================================
function renderKt5TimelineSpread(booklet) {
  const nodes = booklet.spineNodes;
  const renderPart = (pageNum, isFirst) => {
    const parity = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
    const slice = isFirst ? nodes.slice(0, 3) : nodes.slice(3, 6);
    const subPeriod = isFirst ? '1875&ndash;1887' : '1888&ndash;1889';
    const subHeading = isFirst
      ? 'Revision Timeline: Whitechapel Rookeries, Migration &amp; Beat Policing'
      : 'Revision Timeline: 1888 Murders, Police Rivalry &amp; Poverty Survey';

    const nodesHtml = slice
      .map(
        (b) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 8px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              &#9666; ${esc(b.leftCue)}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 5px 14px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 8.5pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 7px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1.5px 6.5px; border-radius: 10px; font-size: 7.2pt; font-weight: 900;">${esc(b.date)}</span>
              <span>${esc(b.title)}</span>
              <span style="font-size: 6.8pt; font-weight: 700; color: #ffffff;">(${esc(b.kt)})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 700; color: #000000; text-transform: uppercase; letter-spacing: 0.3px;">
              ${esc(b.rightCue)} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

    return `
  <div class="page page-container ${parity} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="position: relative; display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900; letter-spacing: 0.5px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            REVISION TIMELINE &bull; ${subPeriod}
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            WHITECHAPEL, c1870&ndash;c1900 (PAPER 1 SECTION A)
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.8pt; color: #000000; margin: 1px 0 0 0; font-weight: 900; line-height: 1.15;">
          ${subHeading}
        </h2>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${nodesHtml}
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #000000; padding-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; flex-shrink: 0; margin-bottom: 1px;">
        <span>&#9666; Branch causes, laws &amp; environment notes to the left</span>
        <span>${isFirst ? 'Continues on Page 3 (1888&ndash;1889) &rarr;' : 'Use Consolidate Station to grow branches &#9656;'}</span>
      </div>

      ${renderClassicFooter(pageNum, booklet, 20)}
    </div>
  </div>`;
  };

  return renderPart(2, true) + renderPart(3, false);
}

// ============================================================================
// OPEN EXERCISE-BOOK VERSO SPINE (WESTERN FRONT & CME KT3 STANDARD)
// ============================================================================
function renderEnquirySpinePage(cfg, pageNum, booklet, totalPages = 16) {
  const pageParityClass = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=crime_punishment&lesson=${cfg.lessonSlug}`;
  const isWorkedKt1Page2 = booklet.keyTopicNum === 1 && pageNum === 2;

  const roadmapRowsHtml = cfg.stages
    .map((st, sIdx) => {
      const stageDate = st.date || st.theme || '';
      return `
            <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.24; border-bottom: ${sIdx < cfg.stages.length - 1 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < cfg.stages.length - 1 ? '1.8px' : '0'};">
              <span style="font-weight: 900; font-size: 7.6pt; min-width: 18px; color: #000000;">Q${st.step}.</span>
              <span style="font-weight: 800; font-size: 7.3pt; min-width: 66px; color: #000000; white-space: nowrap;">${esc(stageDate)}</span>
              <span style="font-weight: 700; color: #000000; flex: 1;">${esc(st.question)}</span>
            </div>`;
    })
    .join('\n');

  const workedAttr = isWorkedKt1Page2
    ? `data-worked-cue="Q1. c1000" data-worked-note="[MODELLED Q1 NOTE] 9/10 in rural villages, 0 police &rarr; King&rsquo;s Peace codes split crime into person, property &amp; treason"`
    : '';

  const vocabItemsHtml = (cfg.vocabBank || [])
    .slice(0, 10)
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.15pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span style="overflow: hidden; text-overflow: ellipsis;">${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container ${pageParityClass} interior-monochrome" id="page-${pageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Edexcel GCSE (9&ndash;1) &bull; ${booklet.isHistoricEnv ? 'Paper 1 Section A' : 'Paper 1 Section B'} &bull; ${cfg.pages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.15;">
            ${esc(cfg.inquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 600; color: #000000; line-height: 1.15;">
            ${esc(cfg.subTitle)}
          </div>
        </div>
        <div style="flex-shrink: 0;">
          ${renderVersoLessonQr({
            unitId: 'crime_punishment',
            lessonId: cfg.lessonSlug,
            hubUrl: lessonUrl,
            label: 'Audio &bull; Quiz',
            sizeMm: 13.0,
          })}
        </div>
      </div>

      <!-- Top Narrative Questions 1-5 Roadmap Box -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 3.5px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 2.5px 7px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>Narrative Questions 1&ndash;5</span>
          <span style="color: #ffffff;">Jot Q1&ndash;Q5 &amp; Dates in Margin &bull; Write Notes Below</span>
        </div>
        <div style="padding: 3.5px 7px; display: flex; flex-direction: column; gap: 2px;">
          ${roadmapRowsHtml}
        </div>
      </div>

      <!-- Borderless Open Exercise-Book Ruled Note-Taking Canvas (8.5mm Pitch + 16mm Cue Margin) -->
      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px; position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 16mm; width: 1.2px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" ${workedAttr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <!-- 2x5 Specification Vocabulary Checklist -->
      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Notes</span>
          <span>10 Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 5px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(pageNum, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// KT1–KT4 THEMATIC EXAM PAGES (BORDERLESS OPEN 8.5MM LINES & UNBOXED MARKS)
// ============================================================================
function renderThematicExamPages(cfg, page2Num, page3Num, booklet, totalPages = 16) {
  const p2Parity = page2Num % 2 === 0 ? 'verso-page' : 'recto-page';
  const p3Parity = page3Num % 2 === 0 ? 'verso-page' : 'recto-page';
  const ext = cfg.extended;
  const st = cfg.shortTask;

  const extConnectives = ext.isVerdict16
    ? 'On the one hand, the stated factor was significant because... &bull; Conversely, an equally decisive factor was... &bull; Overall, while... acted as a catalyst, the underlying driver was...'
    : 'One major reason why this occurred was... &bull; This directly led to... because... &bull; Furthermore, this combined with... to accelerate...';

  const shortConnectives = st.is12Mark
    ? 'A primary causal driver was... &bull; Consequently, authorities responded by... &bull; Moreover, this reinforced...'
    : 'One clear way in which they were similar / different was... &bull; In the earlier period... &bull; Similarly / By contrast, in the later period...';

  const extStimulusHtml =
    Array.isArray(ext.stimulus) && ext.stimulus.length >= 2
      ? `<div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 3px 8px; margin-top: 3px; font-family: 'Inter', sans-serif; font-size: 7.4pt; line-height: 1.24; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(ext.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(ext.stimulus[1])}<br>
          <em>You must also use information of your own.</em>
        </div>`
      : '';

  const shortStimulusHtml =
    st.is12Mark && Array.isArray(st.stimulus) && st.stimulus.length >= 2
      ? `<div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; margin-top: 2.5px; font-family: 'Inter', sans-serif; font-size: 7.1pt; line-height: 1.2; color: #000000;">
          <strong>You may use:</strong> &bull; ${esc(st.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(st.stimulus[1])} &nbsp;<em>(+ own knowledge)</em>
        </div>`
      : '';

  const topContFlex = st.is12Mark ? '1.05' : '1.35';
  const botShortFlex = st.is12Mark ? '1.15' : '0.85';

  return `
  <!-- MODULE PAGE 2: PAPER 1 SECTION B EXTENDED EXAM PRACTICE (PAGE ${page2Num}) -->
  <div class="page page-container ${p2Parity} interior-monochrome" id="page-${page2Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 6px;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; Edexcel Paper 1 Section B (1HI0/10) Exam Practice
        </span>
        <span class="exam-provenance-pill ${cfg.provPill.cls}">${cfg.provPill.text}</span>
      </div>

      <!-- Prompt + Stimulus Card (Closed ABOVE open ruled lines) -->
      <div style="padding: 2px 0 4px 0; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; color: #000000;">
            ${ext.tariff}
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
            ${ext.scoreBoxText}
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.7pt; font-weight: 800; color: #000000; line-height: 1.24;">
          ${formatMarksNowrap(esc(ext.stem))}
        </div>
        ${extStimulusHtml}
      </div>

      <!-- Open Bridge & Analytical Connectives Strip -->
      <div style="border-top: 0.9px solid #999999; border-bottom: 0.9px solid #999999; padding: 2.5px 0; margin-bottom: 3px; font-family: 'Inter', sans-serif; font-size: 6.7pt; line-height: 1.24; color: #000000; flex-shrink: 0;">
        <div><strong>Bridge From Left Page:</strong> Select 3 specific dates, statutes, or case-study examples from Page ${cfg.startPage}. &bull; <em>(Continues on Page ${page3Num} &rarr;)</em></div>
        <div style="margin-top: 1px;"><strong>Analytical Connectives:</strong> <em>${extConnectives}</em></div>
      </div>

      <!-- Borderless Open 8.5mm Writing Lines -->
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin-bottom: 2px;"></div>

      ${renderClassicFooter(page2Num, booklet, totalPages)}
    </div>
  </div>

  <!-- MODULE PAGE 3: EXTENDED CONTINUATION + SHORT SECTION B PRACTICE (PAGE ${page3Num}) -->
  <div class="page page-container ${p3Parity} interior-monochrome" id="page-${page3Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; ${ext.extQNum} Continued &amp; Paper 1 Section B Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">
          &#9633; Own knowledge beyond stimulus included
        </span>
      </div>

      <!-- Top Extended Continuation Open 8.5mm Lines -->
      <div data-auto-lines data-line-height="8.5" style="flex: ${topContFlex}; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin-bottom: 6px;"></div>

      <!-- Bottom Short Question (Closed Prompt Above Open 8.5mm Lines) -->
      <div style="flex: ${botShortFlex}; min-height: 0; display: flex; flex-direction: column; border-top: 2px solid #000000; padding-top: 4px; margin-bottom: 3px;">
        <div style="flex-shrink: 0; margin-bottom: 2px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 6px; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 6px;">
              <strong style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">
                ${st.qLabel}
              </strong>
              <span class="exam-provenance-pill ${cfg.provPill.cls === 'forecast' ? 'unexamined' : 'forecast'}">
                ${cfg.provPill.cls === 'forecast' ? 'Unexamined Spec Target' : '★ High-Yield Forecast'}
              </span>
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp; / ${st.marks}
            </span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.5pt; font-weight: 800; color: #000000; line-height: 1.22;">
            ${formatMarksNowrap(esc(st.stem))}
          </div>
          ${shortStimulusHtml}
          <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; color: #000000; border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; margin-top: 2px; line-height: 1.22;">
            <strong>Bridge From Left Page:</strong> Pair a specific fact from Page ${cfg.startPage} with evidence from the comparative era. &bull; <strong>Analytical Connectives:</strong> <em>${shortConnectives}</em>
          </div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 2px 7px; background: #f4f4f5; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; margin-bottom: 2px; font-family: 'Inter', sans-serif; font-size: 6.5pt;">
        <span><strong>Consolidate Mission:</strong> Open the app&rsquo;s <em>Consolidate Station</em> and add ${cfg.code} branches to your Center-Spine Mind-Map (Page 14).</span>
        <span style="font-weight: 900; white-space: nowrap;">&#9633; Added to p.14</span>
      </div>

      ${renderClassicFooter(page3Num, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// KT5 WHITECHAPEL 4-PAGE-PER-LESSON EXAM PAGES (EXACT WESTERN FRONT BLUEPRINT)
// ============================================================================
function renderWhitechapelExamPages(cfg, page2Num, page3Num, page4Num, booklet, imgMap, totalPages = 20) {
  const b64A = cfg.sourceA.image ? imgMap[cfg.sourceA.image] : '';
  const srcACap = cfg.sourceA.caption || `${cfg.sourceA.title} (${cfg.sourceA.provenance})`;
  const cleanBTitle = cfg.sourceB.title.replace(/^Source\s+[A-Z]:\s*/i, '').replace(/^Extract from\s+(?:the\s+)?/i, '');
  const cleanBProv = String(cfg.sourceB.provenance || '').replace(/\.+\s*$/, '');
  const srcBProv = cleanBProv ? `From the ${cleanBTitle} (${cleanBProv}).` : cleanBTitle;
  const boothMapNote = cfg.lessonId === 'lesson_5_1'
    ? '<div style="font-family: Inter, sans-serif; font-size: 6.2pt; color: #000000; border-top: 0.7px dashed #000000; padding-top: 2px;"><strong>Key:</strong> Black = lowest class; Dark blue = chronic want.</div>'
    : '';

  const featureList = [
    { label: '1(a)', q: cfg.q1.partA },
    { label: '1(b)', q: cfg.q1.partB },
    { label: '1(c)', q: cfg.q1.partC },
  ];

  const featuresHtml = featureList
    .map(
      (f, idx) => `
        <div style="margin-bottom: ${idx < featureList.length - 1 ? '7px' : '0'};">
          <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 2px;">
            <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 800; color: #000000; line-height: 1.18;">
              ${f.label} ${formatMarksNowrap(esc(f.q))}
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
          </div>
          <div style="border-bottom: 1.0px solid #000000; height: 8.5mm;"></div>
          <div style="border-bottom: 1.0px solid #000000; height: 8.5mm;"></div>
          <div style="border-bottom: 1.0px solid #000000; height: 8.5mm;"></div>
        </div>`,
    )
    .join('\n');

  const renderFollowUpLines = (sourceLetter) => `
      <div style="display: flex; flex-direction: column; flex: 1; justify-content: space-between; gap: 3px; font-family: 'Inter', sans-serif;">
        <div>
          <div style="font-size: 7.8pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Detail in ${sourceLetter} that I would follow up:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.8pt; font-weight: 800; color: #000000; margin-bottom: 1px;">Question I would ask:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.8pt; font-weight: 800; color: #000000; margin-bottom: 1px;">What type of source I could use:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div>
          <div style="font-size: 7.8pt; font-weight: 800; color: #000000; margin-bottom: 1px;">How this might help answer my question:</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
      </div>`;

  const renderFollowUpSourceCard = (src) => {
    const labelClean = src.badge.replace(/^SOURCE\s+/i, 'Source ');
    if (src.type === 'visual') {
      const imgB64 = imgMap[src.src] || '';
      return `
          <div style="border: 1.3px solid #000000; padding: 4.5px 8px; background: #ffffff; margin-bottom: 4px; flex-shrink: 0; display: flex; gap: 9px; align-items: center;">
            <div style="width: 52mm; height: 35mm; overflow: hidden; flex-shrink: 0; background: #ffffff; display: flex; align-items: center; justify-content: center;">
              <img src="${imgB64}" alt="${esc(src.caption)}" class="archival-image" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12); display: block;">
            </div>
            <div style="flex: 1; font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.3; color: #000000;">
              <strong>${esc(labelClean)}:</strong> ${esc(src.caption)}<br>
              <span style="font-size: 6.4pt; color: #333333;">${esc(src.subtitle)} (${esc(src.date)})</span>
            </div>
          </div>`;
    }
    return `
          <div style="border: 1.3px solid #000000; padding: 4.5px 8px; background: #ffffff; margin-bottom: 4px; flex-shrink: 0;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; line-height: 1.24; color: #000000; margin-bottom: 2.5px;">
              <strong>${esc(labelClean)}:</strong> From ${esc(src.subtitle)} (${esc(src.date)}).
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.34; color: #000000; font-weight: 400;">
              ${esc(src.extract)}
            </div>
          </div>`;
  };

  return `
  <!-- MODULE PAGE 2 (RECTO): SOURCES A & B + Q2(a) SOURCE UTILITY [8m] (PAGE ${page2Num}) -->
  <div class="page page-container recto-page interior-monochrome" id="page-${page2Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; gap: 6px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            ${cfg.code} &bull; Paper 1 Section A Source Utility
          </span>
          <span class="exam-provenance-pill ${cfg.provPill.cls}">${cfg.provPill.text}</span>
        </div>

        <!-- Side-by-Side Source A (Visual) + Source B (Written) -->
        <div style="display: grid; grid-template-columns: 1.10fr 0.90fr; gap: 6px; margin-bottom: 4px;">
          <div style="border: 1.3px solid #000000; padding: 5px 7px; background: #ffffff; display: flex; flex-direction: column; gap: 3px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.25; color: #000000;">
              <strong>Source A:</strong> ${esc(srcACap)}
            </div>
            <div style="flex: 1; min-height: 52mm; max-height: 60mm; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #ffffff;">
              <img src="${b64A}" alt="${esc(cfg.sourceA.title)}" class="archival-image" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12); display: block;">
            </div>
            ${boothMapNote}
          </div>

          <div style="border: 1.3px solid #000000; padding: 5px 8px; background: #ffffff; display: flex; flex-direction: column; gap: 3px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; line-height: 1.25; color: #000000;">
              <strong>Source B:</strong> ${esc(srcBProv)}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 8.3pt; line-height: 1.34; color: #000000; font-weight: 400;">
              &ldquo;${esc(cfg.sourceB.text)}&rdquo;
            </div>
          </div>
        </div>

        <!-- Question 2(a) Stem + Unboxed Mark Label -->
        <div style="padding: 2px 0 3px 0;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.6pt; font-weight: 800; color: #000000; line-height: 1.2; flex: 1;">
              Q2(a). ${formatMarksNowrap(esc(cfg.q2a.stem))}
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8
            </span>
          </div>
        </div>

        <div style="border-top: 0.8px solid #999999; border-bottom: 0.8px solid #999999; padding: 2px 0; margin-bottom: 2px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 6.7pt; text-transform: uppercase; margin-right: 4px; color: #000000;">Analytical Connectives:</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.55pt; font-style: italic; color: #222222; line-height: 1.2;">Source A is useful because its content reveals... &bull; However, its origin and purpose mean that... &bull; Cross-referencing with Whitechapel facts from Page ${cfg.startPage} confirms...</span>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 2px 0;"></div>

      ${renderClassicFooter(page2Num, booklet, totalPages)}
    </div>
  </div>

  <!-- MODULE PAGE 3 (VERSO): Q2(a) CONTINUED + 3x Q1 FEATURE DRILLS [6m] (PAGE ${page3Num}) -->
  <div class="page page-container verso-page interior-monochrome" id="page-${page3Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px;">
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 0; font-weight: 800;">
            ${esc(cfg.subTitle)}
          </h2>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px;">
            Question 2(a) Continued &amp; Question 1
          </span>
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin: 1px 0 7px 0;"></div>

      <div style="flex-shrink: 0; margin-bottom: 3px; border-top: 2px solid #000000; padding-top: 5px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
            Question 1 Practice [6 marks] &bull; ${esc(cfg.q1.intro)}
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; text-transform: uppercase; white-space: nowrap;">
            2 Marks Each
          </span>
        </div>

        ${featuresHtml}
      </div>

      ${renderClassicFooter(page3Num, booklet, totalPages)}
    </div>
  </div>

  <!-- MODULE PAGE 4 (RECTO): 2x OFFICIAL EDEXCEL Q2(b) FOLLOW-UP ENQUIRIES (PAGE ${page4Num}) -->
  <div class="page page-container recto-page interior-monochrome" id="page-${page4Num}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
          ${cfg.code} &bull; Paper 1 Section A Follow-Up Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
          Question 2(b): 2&times; Follow-Up Enquiries [2&times;4 = 8 marks &bull; 10 mins]
        </span>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; margin-bottom: 2px;">
        <!-- FOLLOW-UP 1: SOURCE C -->
        <div style="flex: 1; display: flex; flex-direction: column; padding-bottom: 6px; border-bottom: 1.6px dashed #000000;">
          ${renderFollowUpSourceCard(cfg.followUpC)}
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 3px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 800; color: #000000; line-height: 1.18; flex: 1;">
              2(b)(i) ${esc(cfg.followUpC.stem)} [4 marks]
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          ${renderFollowUpLines('Source C')}
        </div>

        <!-- FOLLOW-UP 2: SOURCE D -->
        <div style="flex: 1; display: flex; flex-direction: column;">
          ${renderFollowUpSourceCard(cfg.followUpD)}
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 3px; flex-shrink: 0;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 800; color: #000000; line-height: 1.18; flex: 1;">
              2(b)(ii) ${esc(cfg.followUpD.stem)} [4 marks]
            </div>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          ${renderFollowUpLines('Source D')}
        </div>
      </div>

      ${renderClassicFooter(page4Num, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// KT1–KT4 SYNOPTIC SPREAD (PAGES 14–15 — OPEN 26MM-MARGIN EXERCISE NOTES)
// ============================================================================
function renderSynopticSpread(booklet, leftPageNum = 14, rightPageNum = 15, totalPages = 16) {
  const syn = booklet.synoptic;
  const hubQrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=crime_punishment`);

  const spineNodesHtml = booklet.spineNodes
    .map(
      (b) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 4px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              &#9666; ${esc(b.leftCue)}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 3.5px 8px; border-radius: 18px; font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 5px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1px 5px; border-radius: 10px; font-size: 6.0pt; font-weight: 900;">${esc(b.date)}</span>
              <span style="color: #ffffff;">${esc(b.title)}</span>
              <span style="font-size: 5.8pt; font-weight: 700; color: #ffffff;">(${esc(b.kt)})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              ${esc(b.rightCue)} &#9656;
            </div>
          </div>
        </div>`,
    )
    .join('\n');

  const seqRowsHtml = syn.chronologyItems
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #000000;">
        <td style="width: 8mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; border-right: 1px solid #000000; padding: 2.5px 2px;">${item.letter}</td>
        <td style="padding: 2.5px 6px; font-family: 'Inter', sans-serif; font-size: 7.1pt; line-height: 1.18; border-right: 1px solid #000000;">${esc(item.event)}</td>
        <td style="width: 21mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;"><div style="border-bottom: 1.1px solid #000000; height: 12px; width: 100%;"></div></td>
        <td style="width: 14mm; text-align: center; padding: 2px 3px;"><span style="display: inline-block; width: 17px; height: 15px; border: 1.2px solid #000000; border-radius: 2px;"></span></td>
      </tr>`,
    )
    .join('\n');

  const matrixRowsHtml = syn.matrixRows
    .map(
      (row) => `
      <div style="padding: 2px 0; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; color: #000000; line-height: 1.15;">${esc(row.factor)}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #000000; line-height: 1.15; margin-bottom: 1px;">${esc(row.prompt)}</div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
      </div>`,
    )
    .join('\n');

  return `
  <!-- PAGE 14: CENTER-SPINE SPECIFICATION MIND-MAP CANVAS -->
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 7px; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
              Key Topic ${booklet.keyTopicNum} Synoptic Spine
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              ${esc(booklet.dateRange)} &bull; Mind-Map Canvas
            </span>
          </div>
          <h2 style="font-family: 'Inter', sans-serif; font-size: 10.0pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            ${esc(booklet.title)}
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.65pt; color: #000000; line-height: 1.2;">
            <strong>CONSOLIDATE STATION MIND-MAP:</strong> After each enquiry, retrieve your keywords in the app&rsquo;s <em>Consolidate Station</em> and branch spider-diagrams out to the open margins on both sides of the spine.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">
            ${hubQrSvg}
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 4.8pt; font-weight: 900; text-transform: uppercase; margin-top: 1px;">Consolidate</span>
        </div>
      </div>

      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 4px 0 3px 0;">
        <div style="position: absolute; left: 50%; top: 14px; bottom: 14px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${spineNodesHtml}
      </div>

      <div style="border-top: 1px dashed #000000; padding-top: 2px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; flex-shrink: 0; margin-bottom: 1px;">
        <span>&#9666; LEFT MARGIN: Causes, Laws, Individuals &amp; Context</span>
        <span>RIGHT MARGIN: Enforcement, Punishments &amp; Impact &#9656;</span>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <!-- PAGE 15: SYNOPTIC CHRONOLOGY, FACTOR MATRIX & OPEN EXERCISE NOTES -->
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
          Key Topic ${booklet.keyTopicNum} Consolidation &amp; Exercise Notes
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; color: #000000;">
          Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12
        </span>
      </div>

      <!-- Task A: 6-Event Chronology [6 Marks] -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.1px solid #000000; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Specification Milestones A–F in Chronological Order (1 = Earliest, 6 = Latest) &amp; Add Year</span>
          <span>[6 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-transform: uppercase;">
              <th style="padding: 2px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 2px 6px; text-align: left; border-right: 1px solid #ffffff;">Key Topic ${booklet.keyTopicNum} Specification Milestone (${esc(booklet.dateRange)})</th>
              <th style="padding: 2px; border-right: 1px solid #ffffff;">Year</th>
              <th style="padding: 2px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>

      <!-- Task B: 3-Row Open Factor Matrix [6 Marks] -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; flex-shrink: 0; font-family: 'Inter', sans-serif;">
        <span style="font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; ${esc(syn.matrixTitle)}</span>
        <span style="font-size: 6.7pt; font-weight: 900;">[6 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 2px; margin-bottom: 4px; flex-shrink: 0;">
        ${matrixRowsHtml}
      </div>

      <!-- Open Borderless British Exercise Notes Canvas (26mm left margin rule + 8.5mm pitch) -->
      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 2px; border-top: 1.5px solid #000000;">
        <div style="background: #f4f4f5; border-bottom: 1.1px solid #000000; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>Key Topic ${booklet.keyTopicNum} Revision &amp; Teacher-Directed Notes</span>
          <span>26mm Exercise Margin</span>
        </div>
        <div style="position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column;">
          <div style="position: absolute; top: 0; bottom: 0; left: 26mm; width: 1.2px; background: #000000; z-index: 2;"></div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>
      </div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

// ============================================================================
// EDITORIAL BACK COVER (WESTERN FRONT & CME KT1–KT3 GOLD STANDARD)
// ============================================================================
function renderCpEditorialBackCover(booklet) {
  const totalPages = booklet.totalPages;
  const lessons = booklet.lessons || [];
  const unitHubQrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=crime_punishment`);
  const timelinePages = booklet.isHistoricEnv ? 'pp. 2&ndash;3' : 'pp. 14&ndash;15';

  const lessonCardsHtml = lessons
    .map((l) => {
      const qrSvg = generateQrSvg(`${HUB_BASE}/?view=quiz&unit=crime_punishment&lesson=${l.lessonSlug}`);
      const qShortLbl = l.isHistoricEnv ? 'Q1 Feat' : (l.shortTask.is12Mark ? 'Q4 Why' : 'Q3 Comp');
      const qShortMax = l.isHistoricEnv ? 6 : l.shortTask.marks;
      const qExtLbl = l.isHistoricEnv ? 'Q2(a)+2(b)' : l.extended.extLabel;
      const qExtMax = l.isHistoricEnv ? 16 : l.extended.marks;

      return `
      <div style="display: flex; align-items: center; gap: 10px; border: 1.2px solid #cbd5e1; border-left: 3.5px solid #0f284e; border-radius: 3.5px; padding: 5.5px 9px; background: #ffffff;">
        <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2.5px;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
              <span style="background: #0f284e; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px; letter-spacing: 0.3px; flex-shrink: 0;">${esc(l.code)}</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 8.9pt; font-weight: 800; color: #0f172a; line-height: 1.15;">${esc(l.subTitle)}</span>
              <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; color: #475569; background: #f1f5f9; padding: 1px 5px; border-radius: 2px; flex-shrink: 0;">${esc(l.pages)}</span>
            </div>
            <div style="display: flex; gap: 8px; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 700; color: #334155; flex-shrink: 0;">
              <span>Set: <span style="display: inline-block; width: 12mm; border-bottom: 0.9px solid #64748b; height: 8px;"></span></span>
              <span>Due: <span style="display: inline-block; width: 12mm; border-bottom: 0.9px solid #64748b; height: 8px;"></span></span>
            </div>
          </div>
          <div style="font-family: 'Lora', Georgia, serif; font-style: italic; font-size: 8.6pt; color: #334155; line-height: 1.2;">
            ${esc(l.inquiryQuestion)}
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; background: #f8fafc; border-top: 0.9px solid #cbd5e1; border-bottom: 0.9px solid #cbd5e1; padding: 3px 8px; margin-top: 1px; font-family: 'Inter', sans-serif;">
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 8.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 7.5pt;">Do Now</span><span style="font-weight: 800; color: #0f172a; min-width: 11mm; text-align: right;">/ 10</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 8.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 7.5pt;">${esc(qShortLbl)}</span><span style="font-weight: 800; color: #0f172a; min-width: 10mm; text-align: right;">/ ${qShortMax}</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 8.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #0f284e; font-size: 7.5pt;">${esc(qExtLbl)}</span><span style="font-weight: 800; color: #0f172a; min-width: 11mm; text-align: right;">/ ${qExtMax}</span></div>
            <div style="width: 1px; height: 10px; background: #cbd5e1;"></div>
            <div style="display: flex; align-items: baseline; gap: 5px; font-size: 8.1pt;"><span style="font-weight: 800; text-transform: uppercase; color: #b91c1c; font-size: 7.5pt;">10-Q Home Quiz</span><span style="font-weight: 800; color: #0f172a; min-width: 11mm; text-align: right;">/ 10</span></div>
          </div>
        </div>
        <div style="width: 17mm; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border-left: 1px dashed #cbd5e1; padding-left: 6px;">
          <div style="width: 14mm; height: 14mm; padding: 1.5px; border: 1px solid #0f284e; background: #ffffff;">${qrSvg}</div>
          <div data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; letter-spacing: 0.35px; color: #0f284e; margin-top: 2px; text-align: center;">10-Q QUIZ</div>
        </div>
      </div>`;
    })
    .join('\n');

  const anchorDatesHtml = booklet.anchorDates
    .map(
      (d) => `
      <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.24;">
        <span style="background: #f1f5f9; border: 0.9px solid #0f284e; color: #0f284e; font-weight: 900; font-size: 7.5pt; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">${d.date}</span>
        <span style="color: #1e293b; font-weight: 600;">${d.event}</span>
      </div>`,
    )
    .join('\n');

  const linesBlock = (n) =>
    Array.from({ length: n })
      .map(() => `<div data-dirt-line style="height: 7.6mm; border-bottom: 0.85px solid #475569;"></div>`)
      .join('');

  return `
  <!-- ====================================================================
       PAGE ${totalPages} (OUTSIDE BACK COVER / VERSO): EDITORIAL PROGRESS & HOME REVISION HUB
       ==================================================================== -->
  <div class="page page-container verso-page" id="page-${totalPages}" data-backcover-page data-department-name="The History Department">
    <div class="page-body-full" style="display: flex; flex-direction: column; justify-content: space-between; height: 100%; font-family: 'Inter', sans-serif; color: #0f172a;">
      <div>
        <!-- Editorial Header Masthead -->
        <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2.5px solid #0f284e; padding-bottom: 4px; margin-bottom: 5.5px;">
          <div>
            <div style="font-size: 7.8pt; font-weight: 800; letter-spacing: 1.0px; text-transform: uppercase; color: #b91c1c; margin-bottom: 1.5px;">
              Key Topic ${booklet.keyTopicNum} &bull; Progress, Homework &amp; Home Revision
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 15.0pt; font-weight: 900; color: #0f284e; margin: 0; line-height: 1.06;">
              ${esc(booklet.title)}
            </h1>
          </div>
          <div style="text-align: right; flex-shrink: 0;">
            <div style="font-size: 10.0pt; font-weight: 900; letter-spacing: 0.7px; text-transform: uppercase; color: #0f284e;">
              <span class="school-brand-target">The History Department</span>
            </div>
            <div style="font-size: 7.8pt; font-weight: 600; color: #475569;">
              The History Revision Hub &bull; Edexcel GCSE (1HI0/10)
            </div>
          </div>
        </div>

        <!-- Pupil Identity Bar -->
        <div style="display: grid; grid-template-columns: 2.2fr 1fr 0.9fr 0.9fr; gap: 12px; background: #f8fafc; border: 1.2px solid #cbd5e1; border-left: 3.5px solid #0f284e; border-radius: 3px; padding: 5px 10px; margin-bottom: 5.5px;">
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.3pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Name:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.3pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Class:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.3pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>Target:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 6px; font-size: 8.3pt; font-weight: 800; text-transform: uppercase; color: #0f284e;"><span>CWA:</span><span style="flex: 1; border-bottom: 1px solid #64748b; height: 11px;"></span></div>
        </div>

        <!-- Section 1: Lesson Progress & Home Quiz Tracker -->
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3.5px;">
          <h2 style="font-size: 9.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; color: #0f284e; margin: 0;">
            Lesson Progress &amp; Home Quiz Tracker
          </h2>
          <span style="font-size: 7.7pt; font-weight: 600; color: #475569;">
            Scan any QR on a phone for a 2-minute 10-question quiz &amp; audio summary
          </span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 4.5px; margin-bottom: 5.5px;">
          ${lessonCardsHtml}
        </div>
      </div>

      <!-- Section 2: Whole-Topic Teacher Feedback & Green-Pen Action (DIRT) -->
      <div style="border: 1.3px solid #0f284e; border-radius: 4px; overflow: hidden; margin-bottom: 5.5px; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #0f284e; color: #ffffff; padding: 4px 10px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
          <span style="font-size: 8.4pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase;">
            Whole-Topic Teacher Feedback &amp; Green-Pen Action (DIRT)
          </span>
          <div style="display: flex; gap: 14px; font-size: 7.9pt; font-weight: 800;">
            <span>${booklet.isHistoricEnv ? 'Sec A Mock' : 'Assessment'}: <span style="display: inline-block; width: 10mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span> / ${booklet.isHistoricEnv ? 16 : 20}</span>
            <span>Topic Grade: <span style="display: inline-block; width: 12mm; border-bottom: 1px solid rgba(255,255,255,0.85); margin-left: 3px;"></span></span>
          </div>
        </div>
        <div style="padding: 5px 10px; display: flex; flex-direction: column; justify-content: space-between; gap: 4px; flex: 1; min-height: 0;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div>
              <div style="font-size: 7.9pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">What Went Well (WWW)</div>
              ${linesBlock(3)}
            </div>
            <div>
              <div style="font-size: 7.9pt; font-weight: 900; text-transform: uppercase; color: #b91c1c; margin-bottom: 1px;">Priority Next Step (EBI)</div>
              ${linesBlock(3)}
            </div>
          </div>
          <div>
            <div style="font-size: 7.9pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 1px;">Pupil Green-Pen Response (What I will improve in my next exam answer)</div>
            ${linesBlock(3)}
          </div>
          <div style="display: grid; grid-template-columns: 1.2fr 1.2fr 0.7fr; gap: 12px; margin-top: auto; padding-top: 4px; border-top: 1px dashed #cbd5e1; font-size: 7.8pt; font-weight: 800; color: #334155; text-transform: uppercase;">
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Teacher:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Parent / Carer Sign:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
            <div style="display: flex; align-items: baseline; gap: 5px;"><span>Date:</span><span style="flex: 1; border-bottom: 1px solid #475569; height: 10px;"></span></div>
          </div>
        </div>
      </div>

      <div>
        <!-- Section 3: Six Anchor Dates to Know Cold -->
        <div style="border: 1.2px solid #cbd5e1; border-top: 2px solid #0f284e; border-radius: 3.5px; padding: 5px 9px; background: #ffffff; margin-bottom: 5px;">
          <div style="font-size: 8.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.45px; color: #0f284e; margin-bottom: 3.5px; display: flex; justify-content: space-between; align-items: baseline;">
            <span>Key Topic ${booklet.keyTopicNum} &bull; Six Anchor Dates to Know Cold</span>
            <span style="font-weight: 600; text-transform: none; letter-spacing: 0; color: #64748b; font-size: 7.6pt;">Cover the events and test yourself from the dates</span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3.5px 12px;">
            ${anchorDatesHtml}
          </div>
        </div>

        <!-- Section 4: Calm Parent & Home Revision Banner -->
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #f8fafc; border: 1.2px solid #0f284e; border-left: 4px solid #b91c1c; border-radius: 3.5px; padding: 5px 10px; margin-bottom: 4px;">
          <div style="flex: 1;">
            <div style="font-size: 8.3pt; font-weight: 900; text-transform: uppercase; color: #0f284e; margin-bottom: 2px;">How Parents &amp; Carers Can Help in 5 Minutes a Week</div>
            <p style="font-size: 7.9pt; line-height: 1.3; color: #334155; margin: 0;">Point any phone camera at a lesson QR above to open a <strong>10-question retrieval quiz</strong>, <strong>audio narration</strong>, and <strong>key-term flashcards</strong> &mdash; no login needed. Ask your child to talk through the timeline (${timelinePages}) before assessments.</p>
          </div>
          <div style="display: flex; align-items: center; gap: 7px; flex-shrink: 0; padding-left: 10px; border-left: 1px solid #cbd5e1;">
            <div style="text-align: right; font-size: 7.5pt; line-height: 1.22; color: #0f284e;">
              <strong style="display: block; font-size: 7.6pt; text-transform: uppercase;">Full KT${booklet.keyTopicNum} Hub</strong>
              Audio &bull; Maps &bull; Quizzes<br/>
              historyrevisionhub.co.uk
            </div>
            <div style="width: 14.5mm; height: 14.5mm; border: 1px solid #0f284e; padding: 1.5px; background: #ffffff;">${unitHubQrSvg}</div>
          </div>
        </div>

        ${renderClassicFooter(totalPages, booklet, totalPages)}
      </div>
    </div>
  </div>`;
}

function buildBookletConfig(ktKey) {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'crime_punishment.json'), 'utf8'));
  const meta = KT_METADATA[ktKey];
  const lessons = meta.lessonIndices.map((lIdx, idxInKt) =>
    buildLessonConfig(unitData.lessons[lIdx], lIdx, idxInKt, meta.keyTopicNum),
  );
  return { ...meta, lessons };
}

function collectRequiredImages(booklets) {
  const set = new Set();
  for (const b of booklets) {
    if (b.cover && b.cover.imgRel) set.add(b.cover.imgRel);
    for (const l of b.lessons) {
      if (l.isHistoricEnv) {
        if (l.sourceA && l.sourceA.image) set.add(l.sourceA.image);
        if (l.sourceB && l.sourceB.image) set.add(l.sourceB.image);
        if (l.followUpC && l.followUpC.src) set.add(l.followUpC.src);
        if (l.followUpD && l.followUpD.src) set.add(l.followUpD.src);
      }
    }
  }
  return Array.from(set);
}

function buildBookletHtml(booklet, imgMap) {
  const { lessons, totalPages } = booklet;
  const frontCoverHtml = renderCpFrontCover(booklet, imgMap);
  const backCoverHtml = renderCpEditorialBackCover(booklet);

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Crime and Punishment (${esc(booklet.dateRange)}) — Key Topic ${booklet.keyTopicNum} Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${CP_EXTRA_STYLE}
</head>
<body>
`;

  html += frontCoverHtml;

  if (booklet.isHistoricEnv) {
    html += renderKt5TimelineSpread(booklet);
    for (const lessonCfg of lessons) {
      const p1 = lessonCfg.startPage;
      const p2 = p1 + 1;
      const p3 = p1 + 2;
      const p4 = p1 + 3;
      html += renderEnquirySpinePage(lessonCfg, p1, booklet, totalPages);
      html += renderWhitechapelExamPages(lessonCfg, p2, p3, p4, booklet, imgMap, totalPages);
    }
  } else {
    for (const lessonCfg of lessons) {
      const p1 = lessonCfg.startPage;
      const p2 = p1 + 1;
      const p3 = p1 + 2;
      html += renderEnquirySpinePage(lessonCfg, p1, booklet, totalPages);
      html += renderThematicExamPages(lessonCfg, p2, p3, booklet, totalPages);
    }
    html += renderSynopticSpread(booklet, 14, 15, totalPages);
  }

  html += backCoverHtml;

  html += `
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        var workedCue = el.dataset.workedCue || '';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #334155;">' +
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 6.1pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 6.95pt; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
                workedNote +
                '</span></div>'
            );
          } else {
            rows.push('<div class="task-line wb-ruled-line" style="height: ' + lineHMm + 'mm; flex: none;"></div>');
          }
        }
        el.innerHTML = rows.join('');
      });
    }
    ${getCoverAutoFitScript()}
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
  const ktKeys = ['KT1', 'KT2', 'KT3', 'KT4', 'KT5'];
  const booklets = ktKeys.map((k) => buildBookletConfig(k));
  const imgMap = await buildCompressedImageMap(collectRequiredImages(booklets));

  const pubUnitDir = path.join(ROOT, 'public', 'units', 'crime_punishment');
  const srcUnitDir = path.join(ROOT, 'units', 'crime_punishment');
  const pdfsDir = path.join(ROOT, 'public', 'pdfs');
  fs.mkdirSync(pubUnitDir, { recursive: true });
  fs.mkdirSync(srcUnitDir, { recursive: true });
  fs.mkdirSync(pdfsDir, { recursive: true });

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
    for (const booklet of booklets) {
      const ktKey = booklet.id;
      const expectedPages = booklet.totalPages;
      const html = buildBookletHtml(booklet, imgMap);

      const pubHtml = path.join(pubUnitDir, `pupil_workbook_${ktKey}.html`);
      const srcHtml = path.join(srcUnitDir, `pupil_workbook_${ktKey}.html`);
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(srcHtml, html, 'utf8');

      if (ktKey === 'KT1') {
        fs.writeFileSync(path.join(pubUnitDir, 'pupil_workbook.html'), html, 'utf8');
        fs.writeFileSync(path.join(srcUnitDir, 'pupil_workbook.html'), html, 'utf8');
      }

      const bodyInner = ((html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '').replace(
        /id="page-(\d+)"/g,
        `id="${ktKey.toLowerCase()}-page-$1"`,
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

      const pdfPath = path.join(pdfsDir, `crime_punishment_pupil_workbook_${ktKey}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      await page.close();

      const pdfBytes = fs.readFileSync(pdfPath);
      const sizeMiB = pdfBytes.length / (1024 * 1024);
      const parsed = await pdfParse(pdfBytes);
      if (parsed.numpages !== expectedPages) {
        throw new Error(`❌ Skia Spillover on ${ktKey}: got ${parsed.numpages} pages (expected ${expectedPages})!`);
      }
      if (sizeMiB >= 24) {
        throw new Error(`❌ PDF Size Gate failed on ${ktKey}: ${sizeMiB.toFixed(2)} MiB >= 24 MiB!`);
      }
      compiledPdfs.push(pdfPath);
      console.log(
        `✅ Compiled & Verified ${ktKey}: ${parsed.numpages}/${expectedPages} pages, ${sizeMiB.toFixed(2)} MiB, 0px overflow -> ${pdfPath}`,
      );
    }
  } finally {
    await browser.close();
  }

  // Write 84-page combined Master HTML
  const kt1Sample = fs.readFileSync(path.join(pubUnitDir, 'pupil_workbook_KT1.html'), 'utf8');
  const headPart = kt1Sample
    .split('<body>')[0]
    .replace(/Key Topic 1 Pupil Workbook/, 'Complete Master Pupil Workbook (KT1–KT5 • 84 Pages)');
  const tailPart = '  <script>' + kt1Sample.split('<script>')[1];
  const masterHtml = `${headPart}<body>\n${combinedBodyChunks.join('\n')}\n${tailPart}`;
  fs.writeFileSync(path.join(pubUnitDir, 'pupil_workbook_MASTER.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(srcUnitDir, 'pupil_workbook_MASTER.html'), masterHtml, 'utf8');

  // Merge KT1..KT5 into 84-page Master PDF
  const mergedPdf = await PDFDocument.create();
  for (const p of compiledPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedPdf.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedPdf.addPage(pg));
  }
  const masterPdfPath = path.join(pdfsDir, 'crime_punishment_pupil_workbook_MASTER.pdf');
  const masterBytes = await mergedPdf.save();
  fs.writeFileSync(masterPdfPath, masterBytes);

  const masterSizeMiB = masterBytes.length / (1024 * 1024);
  const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
  if (masterParsed.numpages !== 84) {
    throw new Error(`❌ Master Workbook expected 84 pages, got ${masterParsed.numpages}!`);
  }
  if (masterSizeMiB >= 18) {
    throw new Error(`❌ Master Workbook PDF too heavy: ${masterSizeMiB.toFixed(2)} MiB >= 18 MiB target!`);
  }
  console.log(
    `✅ Merged & Verified Master Pupil Workbook: ${masterParsed.numpages}/84 pages, ${masterSizeMiB.toFixed(2)} MiB -> ${masterPdfPath}`,
  );
}

module.exports = {
  KT_METADATA,
  buildBookletConfig,
  buildBookletHtml,
  compileAll,
};

if (require.main === module) {
  compileAll().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
