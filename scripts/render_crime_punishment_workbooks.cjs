/**
 * scripts/render_crime_punishment_workbooks.cjs
 *
 * Compiles the five 16-Page (4 folded A3 sheets) Golden-Template Monochrome Pupil Workbooks (KT1–KT5)
 * AND the 80-Page Combined Master Workbook for Pearson Edexcel GCSE (9–1) History Paper 1 (Option 10 / 1HI0/10):
 * Crime and Punishment in Britain, c1000–present and Whitechapel, c1870–c1900.
 *
 * Page Map Alignment (matches src/engine/workbook_page_map.json 1-to-1):
 *  - Page 1:      Outside Front Cover (Multi-Perspective Archival Hero + Paper 1 Guide Strip + Official 1HI0/10 Spec PLC)
 *  - Pages 2–4:   Enquiry X.1 (p.2: 5-Stage Spine + Vocab + QR; pp.3–4: Official Paper 1 Section B / Section A Exam Tasks)
 *  - Pages 5–7:   Enquiry X.2 (p.5: 5-Stage Spine + Vocab + QR; pp.6–7: Official Paper 1 Section B / Section A Exam Tasks)
 *  - Pages 8–10:  Enquiry X.3 (p.8: 5-Stage Spine + Vocab + QR; pp.9–10: Official Paper 1 Section B / Section A Exam Tasks)
 *  - Pages 11–13: Enquiry X.4 (p.11: 5-Stage Spine + Vocab + QR; pp.12–13: Official Paper 1 Section B / Section A Exam Tasks)
 *  - Pages 14–15: Synoptic Spread (p.14: Center-Spine Spec Mind-Map Canvas; p.15: Chronology, Factor/Source Matrix & Exercise Notes)
 *  - Page 16:     Outside Back Cover (6-Row Marking, Homework QR & Parent Record Grid)
 *
 * Enforces:
 *  - Pure #000000 monochrome interior (Pages 2–15)
 *  - Uniform 8.5mm handwriting line pitch (height: 8.5mm; flex: none;) across Verso & Recto
 *  - Stage 1 Worked Historian Shorthand Example on KT1 Enquiry 1 (Page 2) ONLY
 *  - Sharp JPEG-82 resized archival plates so all KT PDFs and 80p Master PDF stay lightweight (< 18 MiB)
 *  - Zero edits to shared Hub components (in-memory spec/cover adaptation)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');
const {
  renderStandardFrontCover,
  renderStandardBackCover,
  renderVersoLessonQr,
  generateQrSvg,
} = require('./components/render_standard_cover.cjs');
const { UNIT_SPEC_MAP } = require('./components/get_canonical_spec.cjs');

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
      border-bottom: 1.1px solid #000000;
      width: 100%;
      margin: 0;
      box-sizing: border-box;
    }
    .teacher-comment-line {
      height: 6.1mm;
      flex: none;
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

// Provenance tag rotation across all 20 lessons (forecast vs unexamined target)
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
    cover: {
      imgRel: '/units/ks2_crime_and_punishment/assets/whaddon_folio_kings_bench_court.jpg',
      cmeHeroHeightMm: 60,
      alt: 'Illuminated manuscript miniature from the Whaddon Folio (c1450–60) depicting five scarlet-robed royal judges of the Court of King’s Bench at Westminster Hall above court clerks, a twelve-man jury, and six barefoot prisoners chained in ankle-fetters at the bar',
      photographer: 'Illuminated Legal Manuscript (Whaddon Folio)',
      date: 'c. 1450–1460',
      repository: 'Inner Temple Library, London (Public Domain)',
      title: 'Royal Judges, Jury & Fettered Prisoners at the Court of King’s Bench',
      caption: 'Painted in the mid-fifteenth century, this Westminster courtroom scene captures how medieval justice shifted from local village custom to centralised royal authority—placing scarlet-robed royal justices above chained defendants and sworn jurors.',
      clues: [
        'Five royal justices seated beneath English coats of arms enforcing uniform Common Law in the king’s name.',
        'Clerks unrolling parchment plea rolls alongside twelve jurors replacing pre-1215 trial by ordeal.',
        'Six barefoot prisoners chained together in iron ankle-fetters awaiting corporal or capital judgement.',
      ],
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
    cover: {
      imgRel: '/units/ks2_crime_and_punishment/assets/matthew_hopkins_witches_1647_woodcut.jpg',
      cmeHeroHeightMm: 60,
      alt: '1647 frontispiece woodcut to Matthew Hopkins’s The Discovery of Witches showing Hopkins standing above two seated elderly accused East Anglian women pointing to named animal familiars including Vinegar Tom, Jarmara, Holt, and Pyewackett',
      photographer: 'Frontispiece to The Discovery of Witches',
      date: 'May 1647',
      repository: 'British Library, London (Public Domain)',
      title: 'Matthew Hopkins & Accused East Anglian Women Naming Their "Imps"',
      caption: 'Printed in 1647 to defend his methods, Hopkins’s woodcut shows the self-styled "Witch Finder Generall" towering over two elderly East Anglian women coerced by sleep deprivation into naming household animals as demonic familiars.',
      clues: [
        'Hopkins standing centrally in gentleman’s cloak and boots—paid handsome fees by anxious Puritan parishes.',
        'Two seated older women—reflecting how ~85% of East Anglian witchcraft defendants were poor, isolated women.',
        'Named animal familiars ("Vinegar tom", "Pyewackett", "Holt") linked to "devil’s marks" sought by searchers.',
      ],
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
    cover: {
      imgRel: '/images/crime_punishment/kt3_elizabeth_fry_reading_newgate.jpg',
      cmeHeroHeightMm: 58,
      alt: 'Nineteenth-century engraving after Jerry Barrett depicting Quaker reformer Elizabeth Fry seated at a table reading the Bible aloud to crowded female prisoners and barefoot children inside Newgate Gaol, c1816–18',
      photographer: 'Engraving after Jerry Barrett',
      date: 'c. 1816–1818',
      repository: 'Wellcome Collection, London (Public Domain)',
      title: 'Elizabeth Fry Reading Scripture to Women & Children in Newgate Gaol',
      caption: 'Shocked by 300 women and children crammed unsegregated onto filthy straw in Newgate, Quaker campaigner Elizabeth Fry established a prison school, sewing classes, and female matrons—proving prisoners could be reformed rather than brutalised.',
      clues: [
        'Elizabeth Fry seated calmly with an open Bible inside Newgate’s overcrowded women’s ward.',
        'Ragged women and two barefoot young children on the floor—highlighting pre-1823 unsegregated squalor.',
        'Respectable visitors observing—reflecting Fry’s 1818 parliamentary testimony that influenced Peel’s 1823 Gaols Act.',
      ],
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
    cover: {
      imgRel: '/images/crime_punishment/kt4_ww1_conscientious_objectors_dyce_dartmoor.jpg',
      cmeHeroHeightMm: 60,
      alt: 'Archival group photograph taken in October 1916 showing imprisoned First World War conscientious objectors seated on broken granite rocks at Dyce Work Camp, Aberdeenshire holding a painted sign reading Conscientious Objectors to Military Service Dyce Camp Oct 1916',
      photographer: 'Contemporary Camp Photograph (Aberdeenshire)',
      date: 'October 1916',
      repository: 'Peace Museum / Imperial War Museums Context (Public Domain)',
      title: 'Conscientious Objectors Breaking Granite at Dyce Camp, October 1916',
      caption: 'After the March 1916 Military Service Act introduced conscription, around 16,000 men refused combat on moral, religious, or political grounds—facing biased military tribunals, white feathers, and harsh stone-breaking camps like Dyce and Dartmoor.',
      clues: [
        'Hand-painted banner declaring "CONSCIENTIOUS OBJECTORS TO MILITARY SERVICE • DYCE CAMP • OCT 1916".',
        'Over ninety men in civilian suits seated across jagged granite quarry rock—refusing army uniform.',
        'Poor tented camp conditions—where pneumonia death of Walter Roberts sparked public questions in Parliament.',
      ],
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
    totalPages: 16,
    isHistoricEnv: true,
    dateRange: 'c1870–c1900',
    title: 'Whitechapel, c1870–c1900: Crime, Policing & the Inner City',
    subtitle: 'Rookeries, Peabody Estate & Workhouses • Lodging Houses, Irish & Jewish Migration • H Division & Warren • 1888 Murders & Sources',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/10) • Paper 1 Section A: Historic Environment',
    runningFooterRight: 'Whitechapel, c1870–c1900: Crime, Policing and the Inner City',
    lessonIndices: [16, 17, 18, 19],
    cover: {
      imgRel: '/images/crime_punishment/kt5_wentworth_street_whitechapel_dore.jpg',
      cmeHeroHeightMm: 58,
      alt: 'Gustave Doré wood-engraving of Wentworth Street, Whitechapel (1872) showing densely crowded brick tenements, mothers holding infants, barefoot street children, a bearded Jewish trader at a kerbside table with brass candlesticks, and a turbaned migrant street seller',
      photographer: 'Gustave Doré (London: A Pilgrimage)',
      date: '1872',
      repository: 'British Library / Bibliothèque nationale (Public Domain)',
      title: 'Wentworth Street, Whitechapel — Tenements & Street Traders',
      caption: 'Doré’s 1872 engraving captures a crammed Whitechapel street where working-class families, Irish dockers, Jewish traders, and transient lodgers competed for survival.',
      clues: [
        'Cramped multi-storey brick rookery tenements with dark side courts.',
        'Mothers nursing infants and barefoot children on crowded cobbles.',
        'Bearded Jewish trader with brassware alongside migrant street sellers.',
      ],
      discussionPrompt: 'How did Whitechapel’s maze of courts, transient doss-houses, and poverty make policing uniquely difficult?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=crime_punishment&lesson=lesson_5_1`,
    },
    spineNodes: [
      { num: 1, date: '1875 & 1881', title: 'Slum Clearance & Royal Mint St Peabody Estate', kt: 'KT 5.1', leftCue: 'Flower & Dean St Rookeries & Casual Wards', rightCue: '1875 Artisans’ Act & 286 Peabody Flats (3s–6s)', teacherLeft: 'Overcrowded courts shared overflowing privies; South Grove workhouse and Baker’s Row casual wards enforced oakum-picking.', teacherRight: '1881 Peabody Estate built 11 sanitary brick blocks, but 3s–6s advance weekly rents priced out evicted casual families.' },
      { num: 2, date: '1881–1889', title: 'Pogroms, Jewish Migration & Sweated Trades', kt: 'KT 5.2', leftCue: '30,000+ Eastern European Jewish Refugees', rightCue: '200+ Lodging Houses (8,500 Beds at 4d/8d)', teacherLeft: 'Fleeing post-1881 Russian pogroms, Yiddish-speaking tailors settled near Brick Lane alongside earlier Irish dockers/navvies.', teacherRight: '~8,500 transient doss-house beds (4d single, 8d double, 2d rope) and 45+ pubs bred anonymity, prostitution, and street crime.' },
      { num: 3, date: '1886–NOV 1887', title: 'Sir Charles Warren & Bloody Sunday', kt: 'KT 5.3', leftCue: 'Military Commissioner & Rigid Beat Rules', rightCue: '13 Nov 1887 Trafalgar Square Clash', teacherLeft: 'Ex-Royal Engineer General Sir Charles Warren drilled Met recruits like soldiers; ~575 H Division officers policed 176,000 residents.', teacherRight: 'Using cavalry and truncheons against unemployed protesters on Bloody Sunday (1887) deepened East End hostility to police.' },
      { num: 4, date: 'AUG–NOV 1888', title: 'Canonical Five Murders & Abberline’s CID', kt: 'KT 5.4', leftCue: '80,000 Handbills, Sketches & Post-Mortems', rightCue: 'Zero Fingerprints, Blood-Typing or DNA', teacherLeft: 'Inspector Frederick Abberline coordinated 2,000+ interviews, soup-kitchen checks, inquest surgeons, and Miller’s Court photos.', teacherRight: 'Without fingerprints (1901) or blood groups, detectives relied purely on eyewitness sightings and physical alibis.' },
      { num: 5, date: '30 SEPT 1888', title: 'Goulston St Chalk Clue & Police Rivalry', kt: 'KT 5.4', leftCue: 'Mitre Square (City) vs Goulston St (Met)', rightCue: 'Warren Erases "Juwes" Inscription at Dawn', teacherLeft: 'Catherine Eddowes’s murder inside City Police borders exposed slow information-sharing between rival forces and Scotland Yard.', teacherRight: 'Warren wiped the Goulston Street apron graffiti before City detectives photographed it, fearing an antisemitic riot.' },
      { num: 6, date: 'SEPT 1888–1889', title: 'Press Hysteria, Vigilantes & Booth’s Map', kt: 'KT 5.1/4', leftCue: '300+ Hoax Letters ("Dear Boss") & George Lusk', rightCue: 'Charles Booth’s 1889 Colour Poverty Map', teacherLeft: 'Sensational penny press and Lusk’s Whitechapel Vigilance Committee flooded CID with false leads; Warren resigned Nov 1888.', teacherRight: 'Charles Booth’s 1889 survey mapped Flower & Dean St and Dorset St in solid black ("Lowest class: vicious, semi-criminal").' },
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

function buildPaper1QuestionGuideStrip(isHistoricEnv) {
  if (isHistoricEnv) {
    return `
      <!-- 5. Paper 1 Section A (1HI0/10) Historic Environment Exam Question Guide Strip -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; flex-shrink: 0;">
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #0284c7; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q1(a)&amp;(b) &bull; Two Features</strong>
            <span style="font-size: 5.9pt; font-weight: 900; background: #e0f2fe; color: #0369a1; padding: 0.5px 4px; border-radius: 2px;">4m (2&times;2m)</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; color: #334155; line-height: 1.16;">
            Identify one valid Whitechapel feature (1m) + add 1 sentence of specific factual detail (1m) for each part (5 mins).
          </div>
        </div>
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #0f766e; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q2(a) &bull; Source Utility</strong>
            <span style="font-size: 5.9pt; font-weight: 900; background: #ccfbf1; color: #0f766e; padding: 0.5px 4px; border-radius: 2px;">8 Marks</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; color: #334155; line-height: 1.16;">
            Evaluate BOTH Sources A &amp; B for the named enquiry using Content, Provenance (NOP), and Whitechapel knowledge (12 mins).
          </div>
        </div>
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #b91c1c; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q2(b) &bull; Follow-Up Table</strong>
            <span style="font-size: 5.9pt; font-weight: 900; background: #fee2e2; color: #b91c1c; padding: 0.5px 4px; border-radius: 2px;">4 Marks</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; color: #334155; line-height: 1.16;">
            4 linked steps on 1 source: (1) Exact detail, (2) Enquiry question, (3) Specific archival record, (4) How it helps (6 mins).
          </div>
        </div>
      </div>`;
  }
  return `
      <!-- 5. Paper 1 Section B (1HI0/10) Thematic Study Exam Question Guide Strip -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; flex-shrink: 0;">
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #0284c7; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q3 &bull; Similarity / Difference</strong>
            <span style="font-size: 5.9pt; font-weight: 900; background: #e0f2fe; color: #0369a1; padding: 0.5px 4px; border-radius: 2px;">4 Marks</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; color: #334155; line-height: 1.16;">
            Explain ONE valid similarity or difference across two eras, supporting <strong>both</strong> periods with specific detail (5 mins).
          </div>
        </div>
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #0f766e; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q4 &bull; Explain Why</strong>
            <span style="font-size: 5.9pt; font-weight: 900; background: #ccfbf1; color: #0f766e; padding: 0.5px 4px; border-radius: 2px;">12 Marks</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; color: #334155; line-height: 1.16;">
            3 PEEL causation paragraphs explaining <em>why</em> change/continuity occurred, adding own knowledge beyond stimulus (18 mins).
          </div>
        </div>
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #b91c1c; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q5 / Q6 &bull; Verdict Essay</strong>
            <span style="font-size: 5.9pt; font-weight: 900; background: #fee2e2; color: #b91c1c; padding: 0.5px 4px; border-radius: 2px;">16m + 4 SPaG</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; color: #334155; line-height: 1.16;">
            Choose Q5 OR Q6. Weigh stated factor vs competing factors across the era and reach a sustained judgement (30 mins).
          </div>
        </div>
      </div>`;
}

function adaptFrontCoverHtmlToCp(rawHtml, booklet) {
  const guideRegex = /<!-- 5\. Paper 2 Exam Question Guide Strip -->[\s\S]*?<\/div>\s*<\/div>\s*(?=<!-- 6\. Official Pearson)/;
  let out = rawHtml
    .replace(
      /Paper 2: The American West, c1835–c1895/g,
      booklet.isHistoricEnv
        ? 'Paper 1 Section A: Whitechapel, c1870–c1900 (Historic Environment)'
        : 'Paper 1 Section B: Crime and Punishment in Britain, c1000–present',
    )
    .replace(/Option P3 \(1HI0\/P3\)/g, 'Option 10 (1HI0/10)')
    .replace(/3 Details to Spot in This Photograph:/g, '3 Details to Spot in This Source:')
    .replace(/Notes, Timeline &amp; Mini-Mock/g, '5-Stage Spines, Exam Tasks &amp; Mind-Map')
    .replace(/unit=american_west/g, 'unit=crime_punishment');

  out = out.replace(guideRegex, buildPaper1QuestionGuideStrip(booklet.isHistoricEnv) + '\n\n      ');

  if (booklet.isHistoricEnv) {
    out = out
      .replace(/Key Topic 5 &bull;/g, 'Key Topic 5 (Sec A) &bull;')
      .replace(/font-size: 6\.55pt; line-height: 1\.12;/g, 'font-size: 5.65pt; line-height: 1.06;')
      .replace(/padding: 1\.5px 6px;/g, 'padding: 0.8px 6px;');
  }
  return out;
}

function adaptBackCoverHtmlToCp(rawHtml, booklet) {
  let out = rawHtml
    .replace(/unit=american_west/g, 'unit=crime_punishment')
    .replace(/Mini-Mock \(pp\. 14–15\):/g, 'Synoptic Spread (pp. 14–15):')
    .replace(/\/ 16<\/span>/g, '/ 12</span>');

  if (booklet.isHistoricEnv) {
    out = out
      .replace(
        /Q1<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/4\)<\/span>/g,
        'Q1 Feat<span style="font-size: 5.7pt; color: #cbd5e1;">(/4)</span>',
      )
      .replace(
        /Q2 \/ Q3<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/8\)<\/span>/g,
        'Q2(a)+(b)<span style="font-size: 5.7pt; color: #cbd5e1;">(/12)</span>',
      )
      .replace(/>Q1 Conseq</g, '>Q1 Feat<');
  } else if (booklet.keyTopicNum === 4) {
    out = out
      .replace(
        /Q1<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/4\)<\/span>/g,
        'Q3 / Q4<span style="font-size: 5.7pt; color: #cbd5e1;">(/4&bull;12)</span>',
      )
      .replace(
        /Q2 \/ Q3<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/8\)<\/span>/g,
        'Q4 / Q5–6<span style="font-size: 5.7pt; color: #cbd5e1;">(/12&bull;20)</span>',
      )
      .replace(/>Q1 Conseq</g, '>Q3 / Q4<');
  } else {
    out = out
      .replace(
        /Q1<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/4\)<\/span>/g,
        'Q3<span style="font-size: 5.7pt; color: #cbd5e1;">(/4)</span>',
      )
      .replace(
        /Q2 \/ Q3<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/8\)<\/span>/g,
        'Q4 / Q5–6<span style="font-size: 5.7pt; color: #cbd5e1;">(/12&bull;20)</span>',
      )
      .replace(/>Q1 Conseq</g, '>Q3 Comp<');
  }
  return out;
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

// Verbatim SEND-accessible transcripts for KT5.4 archival facsimile sources (handbill & cursive Dear Boss letter)
const KT5_FACSIMILE_TRANSCRIPTS = {
  cp_lesson_5_4_source_a:
    '“POLICE NOTICE. TO THE OCCUPIER. On the mornings of Friday, 31st August, Saturday 8th, and Sunday, 30th September, 1888, Women were murdered in or near Whitechapel, supposed by some one residing in the immediate neighbourhood. Should you know of any person to whom suspicion is attached, you are earnestly requested to communicate at once with the nearest Police Station. — Metropolitan Police Office, 30th September, 1888.”',
  cp_lesson_5_4_source_b:
    '“…Keep this letter back till I do a bit more work, then give it out straight. My knife’s so nice and sharp I want to get to work right away if I get a chance. Good luck. Yours truly, Jack the Ripper. Don’t mind me giving the trade name. [Postscript in red ink]: Wasn’t good enough to post this before I got all the red ink off my hands curse it. No luck yet. They say I’m a doctor now. ha ha.”',
};

function buildLessonConfig(lesson, globalIdx, idxInKt, ktNum) {
  const code = `KT ${ktNum}.${idxInKt + 1}`;
  const startPage = 2 + idxInKt * 3;
  const endPage = startPage + 2;
  const pages = `pp. ${startPage}–${endPage}`;
  const subTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const provPill = PROVENANCE_PILL_ROTATION[idxInKt % PROVENANCE_PILL_ROTATION.length];

  if (ktNum === 5) {
    const q1Obj = qs.find((q) => q.type === 'features_4m') || qs[0];
    const q2aObj = qs.find((q) => q.type === 'utility_8m') || qs[1];
    const q2bObj = qs.find((q) => q.type === 'followup_4m') || qs[2];

    // Parse (a) and (b) feature prompts cleanly
    const rawQ1 = String(q1Obj.question || '');
    const matchA = rawQ1.match(/\(a\)\s*([^[]+\[\d+\s*marks?\])/i);
    const matchB = rawQ1.match(/\(b\)\s*([^[]+\[\d+\s*marks?\])/i);
    const mainIntro = rawQ1.split(/\(a\)/i)[0].replace(/^Q1\.?\s*/i, '').trim();

    const srcA = (lesson.sources && lesson.sources[0]) || {};
    const srcB = (lesson.sources && lesson.sources[1]) || {};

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
        id: srcA.id,
        title: srcA.title || 'Source A',
        provenance: srcA.provenance || '',
        image: srcA.image || srcA.src || null,
        text: srcA.text || srcA.extract || KT5_FACSIMILE_TRANSCRIPTS[srcA.id] || '',
      },
      sourceB: {
        id: srcB.id,
        title: srcB.title || 'Source B',
        provenance: srcB.provenance || '',
        image: srcB.image || srcB.src || null,
        text: srcB.text || srcB.extract || KT5_FACSIMILE_TRANSCRIPTS[srcB.id] || '',
      },
      q1: {
        intro: mainIntro,
        partA: matchA ? matchA[1].trim() : 'Describe one feature of Whitechapel housing. [2 marks]',
        partB: matchB ? matchB[1].trim() : 'Describe one feature of Whitechapel policing. [2 marks]',
        features: q1Obj.features || [],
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
      scoreBoxText: isVerdict16 ? 'Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; SPaG: &nbsp;&nbsp;&nbsp; / 4' : 'Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12',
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

function renderEnquirySpinePage(cfg, pageNum, booklet, totalPages = 16) {
  const pageParityClass = pageNum % 2 === 0 ? 'verso-page' : 'recto-page';
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=crime_punishment&lesson=${cfg.lessonSlug}`;
  const isWorkedKt1Page2 = booklet.keyTopicNum === 1 && pageNum === 2;

  const stagesHtml = cfg.stages
    .map((st) => {
      const pillText = st.date || st.theme || '';
      const badgeHtml = pillText
        ? `<span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
        : '';

      const linesBodyHtml =
        isWorkedKt1Page2 && st.step === 1
          ? `<div style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;">
              <div class="task-line" style="height: 8.5mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 1.2px; font-family: 'Inter', sans-serif; font-size: 6.45pt; font-style: italic; color: #334155;">
                <strong style="font-style: normal; color: #000000; margin-right: 4px;">[MODELLED STAGE 1 EXAMPLE]:</strong> c1000 rural England (9/10 villagers, 0 police) &rarr; royal law codes protected King&rsquo;s Peace
              </div>
              <div class="task-line" style="height: 8.5mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 1.2px; font-family: 'Inter', sans-serif; font-size: 6.45pt; font-style: italic; color: #334155;">
                3 groups = (1) vs person (assault/homicide), (2) vs property (livestock/grain theft; barn arson gravest),
              </div>
              <div class="task-line" style="height: 8.5mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 1.2px; font-family: 'Inter', sans-serif; font-size: 6.45pt; font-style: italic; color: #334155;">
                (3) vs authority = treason (betraying monarch or feudal lord)
              </div>
              <div class="task-line" style="height: 8.5mm; flex: none;"></div>
            </div>`
          : `<div data-auto-lines data-line-height="8.5" style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;"></div>`;

      return `
        <div class="spine-stage-block" style="display: flex; flex-direction: column; flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 2.5px; overflow: hidden; background: #ffffff;">
          <div class="stage-banner" style="background: #f4f4f5; color: #000000; padding: 2.2px 6.5px; display: flex; align-items: baseline; gap: 5px; border-bottom: 1.2px solid #000000; flex-shrink: 0;">
            <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">
              Stage ${st.step}
            </span>
            ${badgeHtml}
            ${pillText ? '<span style="font-weight: 900; font-size: 7.2pt; flex-shrink: 0;">&bull;</span>' : ''}
            <span style="font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 800; color: #000000; line-height: 1.15; white-space: normal; flex: 1; min-width: 0;">
              ${esc(st.question)}
            </span>
          </div>
          ${linesBodyHtml}
        </div>`;
    })
    .join('\n');

  const vocabItemsHtml = (cfg.vocabBank || [])
    .slice(0, 10)
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 700; color: #000000; line-height: 1.14; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span>${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container ${pageParityClass} interior-monochrome" id="page-${pageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 1.5px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; 5-Stage Chronological Spine
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5px; border-radius: 2px; background: #f4f4f5;">
              Workbook ${cfg.pages}
            </span>
          </div>
          <h2 style="font-family: 'Inter', sans-serif; font-size: 9.7pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.15;">
            ${esc(cfg.inquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 600; color: #000000; line-height: 1.14;">
            ${esc(cfg.subTitle)}
          </div>
        </div>
        ${renderVersoLessonQr({
          unitId: 'crime_punishment',
          lessonId: cfg.lessonSlug,
          hubUrl: lessonUrl,
          label: 'Audio &bull; Quiz',
          sizeMm: 13.5,
        })}
      </div>

      <div class="spine-notes-container" style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 2.8px; margin-bottom: 3px;">
        ${stagesHtml}
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Stage 1–5 Shorthand Notes</span>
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
      ? `<div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2.5px 7px; margin-top: 3px; font-family: 'Inter', sans-serif; font-size: 7.2pt; line-height: 1.22; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(ext.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(ext.stimulus[1])}<br>
          <em>You must also use information of your own.</em>
        </div>`
      : '';

  const shortStimulusHtml =
    st.is12Mark && Array.isArray(st.stimulus) && st.stimulus.length >= 2
      ? `<div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2px 6px; margin-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.9pt; line-height: 1.18; color: #000000;">
          <strong>You may use:</strong> &bull; ${esc(st.stimulus[0])} &nbsp;&bull;&nbsp; ${esc(st.stimulus[1])} &nbsp;<em>(+ own knowledge)</em>
        </div>`
      : '';

  // Page 3 ratio: give balanced flex weights between Extended Essay Continuation (top) and Short Question (bottom)
  const topContFlex = st.is12Mark ? '1.05' : '1.35';
  const botShortFlex = st.is12Mark ? '1.15' : '0.85';

  return `
  <!-- MODULE PAGE 2: PAPER 1 SECTION B EXTENDED EXAM PRACTICE (PAGE ${page2Num}) -->
  <div class="page page-container ${p2Parity} interior-monochrome" id="page-${page2Num}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px; flex-shrink: 0; gap: 6px;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; Edexcel Paper 1 Section B (1HI0/10) Exam Practice
        </span>
        <span class="exam-provenance-pill ${cfg.provPill.cls}">${cfg.provPill.text}</span>
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5px; gap: 8px; flex-wrap: wrap;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">
            ${ext.tariff}
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
            ${ext.scoreBoxText}
          </span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 9.2pt; font-weight: 800; color: #000000; line-height: 1.28;">
          ${formatMarksNowrap(esc(ext.stem))}
        </div>
        ${extStimulusHtml}
      </div>

      <div style="border: 1.2px solid #000000; border-radius: 3px; padding: 3px 7px; margin-bottom: 3.5px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.8pt; line-height: 1.28; color: #000000; flex-shrink: 0;">
        <div><strong>Bridge From Left Page:</strong> Select 3 specific dates, statutes, or case-study examples from your Stage 1–5 notes (Page ${cfg.startPage}) to support your paragraphs.</div>
        <div style="border-top: 0.8px dashed #000000; margin-top: 2px; padding-top: 2px;">
          <strong>Analytical Connectives:</strong> <em>${extConnectives}</em>
        </div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px 4px 7px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 700; color: #000000; margin-bottom: 1px; flex-shrink: 0;">
          <span>Begin your ${ext.extQNum} essay response below:</span>
          <span style="font-style: italic;">(Essay continues on Page ${page3Num} &rarr;)</span>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(page2Num, booklet, totalPages)}
    </div>
  </div>

  <!-- MODULE PAGE 3: EXTENDED CONTINUATION + COMPARATIVE / CAUSATION PRACTICE (PAGE ${page3Num}) -->
  <div class="page page-container ${p3Parity} interior-monochrome" id="page-${page3Num}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; ${ext.extQNum} Continued &amp; Paper 1 Section B Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; text-transform: uppercase;">
          Workbook ${cfg.pages}
        </span>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px 4px 7px; background: #ffffff; flex: ${topContFlex}; min-height: 0; display: flex; flex-direction: column; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; color: #000000; margin-bottom: 1px; flex-shrink: 0;">
          <span>${ext.extQNum} Essay Continuation &amp; Final Judgement:</span>
          <span style="font-weight: 700; font-size: 6.4pt;">&#9633; Own knowledge beyond stimulus included</span>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 4px 8px; background: #ffffff; flex: ${botShortFlex}; min-height: 0; display: flex; flex-direction: column; margin-bottom: 3px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 6px; flex-shrink: 0; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 6px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">
              ${st.qLabel}
            </strong>
            <span class="exam-provenance-pill ${cfg.provPill.cls === 'forecast' ? 'unexamined' : 'forecast'}">
              ${cfg.provPill.cls === 'forecast' ? 'Unexamined Spec Target' : '★ High-Yield Forecast'}
            </span>
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${st.marks}
          </span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 9.0pt; font-weight: 800; color: #000000; line-height: 1.24; margin-bottom: 2px; flex-shrink: 0;">
          ${formatMarksNowrap(esc(st.stem))}
        </div>
        ${shortStimulusHtml}
        <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; color: #000000; border-top: 0.8px dashed #000000; padding-top: 2px; margin-top: 1px; margin-bottom: 2px; flex-shrink: 0; line-height: 1.22;">
          <strong>Bridge From Left Page:</strong> Pair a specific fact from Page ${cfg.startPage} with precise evidence from the comparative period. &bull; <strong>Analytical Connectives:</strong> <em>${shortConnectives}</em>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; padding: 2.5px 7px; background: #f4f4f5; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; margin-bottom: 2px; font-family: 'Inter', sans-serif; font-size: 6.5pt;">
        <span><strong>Consolidate Mission:</strong> Open the app&rsquo;s <em>Consolidate Station</em> and add ${cfg.code} branches to your Center-Spine Mind-Map (Page 14).</span>
        <span style="font-weight: 900; white-space: nowrap;">&#9633; Added to p.14</span>
      </div>

      ${renderClassicFooter(page3Num, booklet, totalPages)}
    </div>
  </div>`;
}

function renderWhitechapelSourceBox(src, badgeLabel, imgMap, bothVisual) {
  const b64 = src.image ? imgMap[src.image] : null;
  if (b64 && src.text) {
    // Side-by-side uncropped visual facsimile + SEND-legible Inter >= 9.2pt transcript (e.g. KT5.4 Handbill & Dear Boss letter)
    const imgHeightMm = bothVisual ? '46mm' : '50mm';
    return `
      <div style="border: 1.4px solid #000000; border-radius: 3px; overflow: hidden; background: #ffffff; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.1px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.1pt; line-height: 1.18;">
          <strong style="text-transform: uppercase;">${esc(src.title)}</strong>
          <div style="font-size: 6.4pt; color: #000000; font-weight: 600;">${esc(src.provenance)}</div>
        </div>
        <div style="display: grid; grid-template-columns: 44mm 1fr; gap: 7px; padding: 4px 7px; align-items: center;">
          <div style="height: ${imgHeightMm}; border: 1px solid #000000; background: #ffffff; display: flex; align-items: center; justify-content: center; padding: 2px; overflow: hidden;">
            <img src="${b64}" alt="${esc(src.title)}" class="archival-image" style="max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block;">
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 9.2pt; line-height: 1.38; color: #000000; font-weight: 500;">
            <div style="font-size: 6.4pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 2px;">Verbatim Transcript:</div>
            ${esc(src.text)}
          </div>
        </div>
      </div>`;
  }

  if (b64) {
    // Visual Source A (Booth Map, Dorset St Photo, Punch Blind-Man's Buff)
    const keyHint = src.id === 'cp_lesson_5_1_source_a'
      ? '<div style="border-top: 0.9px dashed #000000; padding: 2px 7px; font-family: \'Inter\', sans-serif; font-size: 6.7pt; background: #ffffff;"><strong>Map Key Note:</strong> Solid <strong>black</strong> blocks along Flower &amp; Dean St and Dorset St = Booth&rsquo;s lowest category (<em>&ldquo;Lowest class: vicious, semi-criminal&rdquo;</em>); dark blue = <em>&ldquo;Very poor, casual, chronic want&rdquo;</em>.</div>'
      : '';
    return `
      <div style="border: 1.4px solid #000000; border-radius: 3px; overflow: hidden; background: #ffffff; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.1px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.1pt; line-height: 1.18;">
          <strong style="text-transform: uppercase;">${esc(src.title)}</strong>
          <div style="font-size: 6.4pt; color: #000000; font-weight: 600;">${esc(src.provenance)}</div>
        </div>
        <div style="height: 54mm; background: #ffffff; display: flex; align-items: center; justify-content: center; padding: 3px 6px; overflow: hidden;">
          <img src="${b64}" alt="${esc(src.title)}" class="archival-image" style="max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; display: block;">
        </div>
        ${keyHint}
      </div>`;
  }

  // Written Source B (SEND-legible upright Inter >= 9.2pt, line-height >= 1.4)
  return `
      <div style="border: 1.4px solid #000000; border-radius: 3px; overflow: hidden; background: #ffffff; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.1px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.1pt; line-height: 1.18;">
          <strong style="text-transform: uppercase;">${esc(src.title)}</strong>
          <div style="font-size: 6.4pt; color: #000000; font-weight: 600;">${esc(src.provenance)}</div>
        </div>
        <div style="padding: 5px 8px; font-family: 'Inter', sans-serif; font-size: 9.25pt; line-height: 1.40; color: #000000; font-weight: 500;">
          &ldquo;${esc(src.text)}&rdquo;
        </div>
      </div>`;
}

function renderWhitechapelExamPages(cfg, page2Num, page3Num, booklet, imgMap, totalPages = 16) {
  const p2Parity = page2Num % 2 === 0 ? 'verso-page' : 'recto-page';
  const p3Parity = page3Num % 2 === 0 ? 'verso-page' : 'recto-page';
  const bothVisual = Boolean(cfg.sourceA.image && cfg.sourceB.image);

  return `
  <!-- MODULE PAGE 2: WHITECHAPEL SOURCES A & B + QUESTION 1 FEATURES (PAGE ${page2Num}) -->
  <div class="page page-container ${p2Parity} interior-monochrome" id="page-${page2Num}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0; gap: 6px;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; Paper 1 Section A: Primary Sources &amp; Question 1
        </span>
        <span class="exam-provenance-pill ${cfg.provPill.cls}">${cfg.provPill.text}</span>
      </div>

      ${renderWhitechapelSourceBox(cfg.sourceA, 'Source A', imgMap, bothVisual)}
      ${renderWhitechapelSourceBox(cfg.sourceB, 'Source B', imgMap, bothVisual)}

      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 4px 8px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">
            Question 1 &bull; Describe Two Features [4 Marks: 2 &times; 2m &bull; 5 mins]
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 800; color: #000000; margin-bottom: 3px; flex-shrink: 0;">
          ${esc(cfg.q1.intro)}
        </div>
        <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 3px;">
          <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; color: #000000; flex-shrink: 0;">
              (a) ${formatMarksNowrap(esc(cfg.q1.partA))}
            </div>
            <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
          </div>
          <div style="flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: 0.9px dashed #000000; padding-top: 2px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 800; color: #000000; flex-shrink: 0;">
              (b) ${formatMarksNowrap(esc(cfg.q1.partB))}
            </div>
            <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
          </div>
        </div>
      </div>

      ${renderClassicFooter(page2Num, booklet, totalPages)}
    </div>
  </div>

  <!-- MODULE PAGE 3: WHITECHAPEL Q2(a) UTILITY [8m] + Q2(b) FOLLOW-UP TABLE [4m] (PAGE ${page3Num}) -->
  <div class="page page-container ${p3Parity} interior-monochrome" id="page-${page3Num}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; Section A Source Enquiry: Q2(a) Utility &amp; Q2(b) Follow-Up
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">
          12 Marks Total &bull; 18 Minutes
        </span>
      </div>

      <!-- Question 2(a) [8 marks] -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 4px 8px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 6px; flex-shrink: 0; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 6px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">
              Question 2(a) &bull; Source Utility [8 Marks &bull; 12 mins]
            </strong>
            <span class="exam-provenance-pill ${cfg.provPill.cls}">${cfg.provPill.text}</span>
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8
          </span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 8.7pt; font-weight: 800; color: #000000; line-height: 1.22; margin-bottom: 2px; flex-shrink: 0;">
          ${formatMarksNowrap(esc(cfg.q2a.stem))}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.55pt; color: #000000; border-top: 0.8px dashed #000000; border-bottom: 0.8px dashed #000000; padding: 2px 0; margin-bottom: 2px; line-height: 1.2; flex-shrink: 0;">
          <strong>Bridge From Left Page:</strong> Test Sources A &amp; B (Page ${page2Num}) against specific Whitechapel facts from your Stage 1–5 notes (Page ${cfg.startPage}).<br>
          <strong>Analytical Connectives:</strong> <em>Source A is useful for this enquiry because its content reveals... &bull; Furthermore, its origin and purpose affect its value because... &bull; Cross-referencing with my own knowledge confirms...</em>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      <!-- Question 2(b) 4-Row Follow-Up Table [4 marks] -->
      <div style="border: 1.4px solid #000000; border-radius: 3px; overflow: hidden; background: #ffffff; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 3px 8px; display: flex; justify-content: space-between; align-items: center; gap: 6px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">
            Question 2(b) &bull; Follow-Up Enquiry Table [4 Marks &bull; 6 mins]
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #ffffff; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>
        <div style="padding: 3px 8px; font-family: 'Inter', sans-serif; font-size: 8.1pt; font-weight: 800; color: #000000; line-height: 1.2; border-bottom: 1.1px solid #000000;">
          ${formatMarksNowrap(esc(cfg.q2b.stem))}
        </div>
        <table style="width: 100%; border-collapse: collapse; font-family: 'Inter', sans-serif;">
          <tbody>
            <tr style="border-bottom: 1.1px solid #000000;">
              <td style="width: 34%; padding: 3px 6px; font-size: 7.1pt; font-weight: 800; background: #f4f4f5; border-right: 1.1px solid #000000; vertical-align: middle;">
                Detail in Source ${esc(cfg.q2b.targetSource)} that I would follow up:
              </td>
              <td style="padding: 0 6px;">
                <div class="task-line" style="height: 8.5mm; flex: none;"></div>
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: none;"></div>
              </td>
            </tr>
            <tr style="border-bottom: 1.1px solid #000000;">
              <td style="padding: 3px 6px; font-size: 7.1pt; font-weight: 800; background: #f4f4f5; border-right: 1.1px solid #000000; vertical-align: middle;">
                Question I would ask:
              </td>
              <td style="padding: 0 6px;">
                <div class="task-line" style="height: 8.5mm; flex: none;"></div>
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: none;"></div>
              </td>
            </tr>
            <tr style="border-bottom: 1.1px solid #000000;">
              <td style="padding: 3px 6px; font-size: 7.1pt; font-weight: 800; background: #f4f4f5; border-right: 1.1px solid #000000; vertical-align: middle;">
                What type of source I could use:
              </td>
              <td style="padding: 0 6px;">
                <div class="task-line" style="height: 8.5mm; flex: none;"></div>
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: none;"></div>
              </td>
            </tr>
            <tr>
              <td style="padding: 3px 6px; font-size: 7.1pt; font-weight: 800; background: #f4f4f5; border-right: 1.1px solid #000000; vertical-align: middle;">
                How this might help answer my question:
              </td>
              <td style="padding: 0 6px;">
                <div class="task-line" style="height: 8.5mm; flex: none;"></div>
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: none;"></div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      ${renderClassicFooter(page3Num, booklet, totalPages)}
    </div>
  </div>`;
}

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
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 3px 6px 2px 6px; background: #ffffff; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; color: #000000; line-height: 1.15;">${esc(row.factor)}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.35pt; font-style: italic; color: #000000; line-height: 1.15; margin-bottom: 1px;">${esc(row.prompt)}</div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
      </div>`,
    )
    .join('\n');

  return `
  <!-- PAGE 14: CENTER-SPINE SPECIFICATION MIND-MAP CANVAS -->
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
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

  <!-- PAGE 15: SYNOPTIC CHRONOLOGY, FACTOR MATRIX & EXERCISE NOTES -->
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
          Key Topic ${booklet.keyTopicNum} Consolidation &amp; Exercise Notes
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">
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

      <!-- Task B: 3-Row Factor / Source Matrix [6 Marks] -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0; font-family: 'Inter', sans-serif;">
        <span style="font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; ${esc(syn.matrixTitle)}</span>
        <span style="font-size: 6.7pt; font-weight: 900;">[6 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 3px; margin-bottom: 3.5px; flex-shrink: 0;">
        ${matrixRowsHtml}
      </div>

      <!-- British Exercise Notes Canvas (26mm left margin rule + 8.5mm pitch) -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 2px;">
        <div style="background: #f4f4f5; border-bottom: 1.1px solid #000000; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>Key Topic ${booklet.keyTopicNum} Revision &amp; Teacher-Directed Notes</span>
          <span>26mm Exercise Margin</span>
        </div>
        <div style="position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column;">
          <div style="position: absolute; top: 0; bottom: 0; left: 26mm; width: 1.3px; background: #000000; z-index: 2;"></div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>
      </div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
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
      }
    }
  }
  return Array.from(set);
}

function buildBookletHtml(booklet, imgMap) {
  const { lessons } = booklet;
  const coverB64 = imgMap[booklet.cover.imgRel];

  // Temporarily hide american_west canonical spec so renderStandardFrontCover uses our exact 1HI0/10 specBox cleanly
  const savedAwSpec = UNIT_SPEC_MAP.american_west;
  delete UNIT_SPEC_MAP.american_west;

  let rawFrontCover = '';
  let rawBackCover = '';
  try {
    rawFrontCover = renderStandardFrontCover({
      unitId: 'american_west',
      keyTopicNum: booklet.keyTopicNum,
      dateRange: booklet.dateRange,
      title: booklet.title,
      subtitle: booklet.subtitle,
      specBox: buildCpSpecBox(booklet.keyTopicNum),
      heroImage: {
        src: coverB64,
        cmeHeroHeightMm: booklet.cover.cmeHeroHeightMm,
        alt: booklet.cover.alt,
        photographer: booklet.cover.photographer,
        date: booklet.cover.date,
        repository: booklet.cover.repository,
        title: booklet.cover.title,
        caption: booklet.cover.caption,
        clues: booklet.cover.clues,
        hingeQuestion: booklet.cover.discussionPrompt,
        hubUrl: booklet.cover.hubUrl,
      },
      footerQuip: `${booklet.runningFooterLeft} • ${booklet.runningFooterRight}`,
      totalPageCount: 16,
      renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
    });

    // 6-Row Marking Grid on Back Cover (4 Enquiries + Synoptic Spread + Teacher-Designated Assessment Task)
    const backCoverRows = [
      ...lessons.map((l, idx) => ({
        num: idx + 1,
        code: l.code,
        pages: l.pages,
        title: l.subTitle.replace(/^Case Study\s*[—–-]\s*/i, ''),
        enquiryQuestion: '', // Keep 6-row grid compact so every row has generous teacher comment room & 0px clipping
        qrUrl: `${HUB_BASE}/?view=lessons&unit=crime_punishment&lesson=${l.lessonSlug}`,
        doNowMarks: 10,
        q1aMarks: l.isHistoricEnv ? 4 : l.shortTask.marks,
        extLabel: l.isHistoricEnv ? 'Q2a+2b' : l.extended.extLabel,
        extMarks: l.isHistoricEnv ? 12 : l.extended.marks,
      })),
      {
        isWorkout: true,
        code: `KT ${booklet.keyTopicNum}.S`,
        pages: 'pp. 14–15',
        title: 'Synoptic Mind-Map, Chronology & Factor Matrix',
        enquiryQuestion: '6-milestone chronology order, 3-row factor/source matrix & center-spine mind-map.',
        wCol1Label: 'Chronology',
        wCol1Marks: 6,
        wCol2Label: 'Matrix',
        wCol2Marks: 6,
        wCol3Label: 'Mind-Map',
        wCol3Marks: 6,
      },
      {
        isWorkout: true,
        code: 'ASSESS',
        pages: 'Summative',
        title: 'Teacher-Designated Assessment Task',
        enquiryQuestion: 'Timed closed-book exam practice or end-of-topic summative checkpoint.',
        wCol1Label: 'Short Q',
        wCol1Marks: 4,
        wCol2Label: 'Extended',
        wCol2Marks: booklet.isHistoricEnv ? 12 : 16,
        wCol3Label: 'Total',
        wCol3Marks: booklet.isHistoricEnv ? 16 : 20,
      },
    ];

    rawBackCover = renderStandardBackCover({
      unitId: 'american_west',
      keyTopicNum: booklet.keyTopicNum,
      enquiries: backCoverRows,
      footerQuip: booklet.runningFooterLeft,
      totalPageCount: 16,
      renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
    });
  } finally {
    UNIT_SPEC_MAP.american_west = savedAwSpec;
  }

  const frontCoverHtml = adaptFrontCoverHtmlToCp(rawFrontCover, booklet);
  const backCoverHtml = adaptBackCoverHtmlToCp(rawBackCover, booklet);

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Crime and Punishment (${esc(booklet.dateRange)}) — Key Topic ${booklet.keyTopicNum} Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
  ${CP_EXTRA_STYLE}
</head>
<body>
`;

  html += frontCoverHtml;

  for (const lessonCfg of lessons) {
    const p1 = lessonCfg.startPage;
    const p2 = p1 + 1;
    const p3 = p1 + 2;
    html += renderEnquirySpinePage(lessonCfg, p1, booklet, 16);
    if (lessonCfg.isHistoricEnv) {
      html += renderWhitechapelExamPages(lessonCfg, p2, p3, booklet, imgMap, 16);
    } else {
      html += renderThematicExamPages(lessonCfg, p2, p3, booklet, 16);
    }
  }

  html += renderSynopticSpread(booklet, 14, 15, 16);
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
        var cls = lineHMm < 8.0 ? 'teacher-comment-line' : 'task-line wb-ruled-line';
        el.innerHTML = Array(count)
          .fill('<div class="' + cls + '" style="height: ' + lineHMm + 'mm; flex: none;"></div>')
          .join('');
      });
    }
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.readyState !== 'loading') autoFillWritingLines();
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
      if (parsed.numpages !== 16) {
        throw new Error(`❌ Skia Spillover on ${ktKey}: got ${parsed.numpages} pages (expected 16)!`);
      }
      if (sizeMiB >= 24) {
        throw new Error(`❌ PDF Size Gate failed on ${ktKey}: ${sizeMiB.toFixed(2)} MiB >= 24 MiB!`);
      }
      compiledPdfs.push(pdfPath);
      console.log(
        `✅ Compiled & Verified ${ktKey}: 16/16 pages, ${sizeMiB.toFixed(2)} MiB, 0px overflow -> ${pdfPath}`,
      );
    }
  } finally {
    await browser.close();
  }

  // Write 80-page combined Master HTML
  const kt1Sample = fs.readFileSync(path.join(pubUnitDir, 'pupil_workbook_KT1.html'), 'utf8');
  const headPart = kt1Sample
    .split('<body>')[0]
    .replace(/Key Topic 1 Pupil Workbook/, 'Complete Master Pupil Workbook (KT1–KT5 • 80 Pages)');
  const tailPart = '  <script>' + kt1Sample.split('<script>')[1];
  const masterHtml = `${headPart}<body>\n${combinedBodyChunks.join('\n')}\n${tailPart}`;
  fs.writeFileSync(path.join(pubUnitDir, 'pupil_workbook_MASTER.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(srcUnitDir, 'pupil_workbook_MASTER.html'), masterHtml, 'utf8');

  // Merge KT1..KT5 into 80-page Master PDF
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
  if (masterParsed.numpages !== 80) {
    throw new Error(`❌ Master Workbook expected 80 pages, got ${masterParsed.numpages}!`);
  }
  if (masterSizeMiB >= 18) {
    throw new Error(`❌ Master Workbook PDF too heavy: ${masterSizeMiB.toFixed(2)} MiB >= 18 MiB target!`);
  }
  console.log(
    `✅ Merged & Verified Master Pupil Workbook: ${masterParsed.numpages}/80 pages, ${masterSizeMiB.toFixed(2)} MiB -> ${masterPdfPath}`,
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
