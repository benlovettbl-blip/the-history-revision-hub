/**
 * scripts/render_henry_viii_ministers_workbooks.cjs
 *
 * Compiles the three 16-Page (4 folded A3 sheets) Golden-Template Pupil Workbooks AND the
 * 48-Page Combined Master Workbook for Pearson Edexcel GCSE (9–1) History Paper 2 Booklet B (Option B3 / 1HI0/B3):
 * Henry VIII and his Ministers, 1509–40 (KT1, KT2, KT3).
 *
 * Enforces:
 *  - Multi-Perspective Archival Covers across KT1 (1511 Westminster Tournament Roll featuring Black royal trumpeter John Blanke),
 *    KT2 (1535 Illuminated Valor Ecclesiasticus — Crown, Bishops & Lay Officials), & KT3 (Sir Thomas More & His Family featuring Margaret Roper)
 *  - Paper 2 Booklet B3 Exam Tariffs: Q4(a) Two Features (4m) + Q4(b) Explain Why (12m) / Q4(c) How Far Agree (16m, 0 SPaG)
 *  - Uniform 8.5mm handwriting line pitch across Verso & Recto
 *  - Stage 1 Worked Historian Shorthand Example on KT1 Enquiry 1 (Page 2) ONLY
 *  - Pure #000000 monochrome interior (Pages 2–15) + 0px overflow + exact 16/48 page Skia gate
 *  - Preview PNGs saved strictly to external scratch directory (zero repo clutter)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const {
  renderStandardFrontCover,
  renderStandardBackCover,
  renderVersoLessonQr,
  generateQrSvg,
} = require('./components/render_standard_cover.cjs');
const { UNIT_SPEC_MAP } = require('./components/get_canonical_spec.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\3ff96914-9134-41e4-8ee7-63a48f4b1feb\\scratch\\print_previews';

const B3_SPEC_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper2_b3_henry_viii_ministers.json'), 'utf8'),
);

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
    .replace(/^(?:\d+(?:\([a-c]\))?(?:\((?:i|ii)\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?\]\s*$/i, '')
    .trim();
}

const RAW_LESSON_VOCAB_10 = {
  0: ['Great Chain of Being', 'Accession', 'Renaissance Prince', 'Divine right', 'Sovereignty', 'Royal Council', 'Privy Chamber', 'Justices of the Peace', 'Empson & Dudley', 'John Blanke'],
  1: ['Alter rex', 'Lord Chancellor', 'Papal Legate', 'Tudor subsidy', 'Star Chamber', 'Enclosures', 'Eltham Ordinances', 'Henry Norris', 'Amicable Grant', 'Lavenham 1525'],
  2: ['Battle of the Spurs', 'Tournai', 'Treaty of London', 'Universal Peace', 'Charles V', 'Cloth of Gold', 'Treaty of Bruges', 'Battle of Pavia', 'Sack of Rome', 'Treaty of Cambrai'],
  3: ['Succession', 'Princess Mary', 'Henry FitzRoy', 'Anne Boleyn', 'Leviticus 20:21', 'Dispensation', 'Pope Clement VII', 'Blackfriars 1529', 'Praemunire', 'Leicester Abbey'],
  4: ['Putney', 'Taunton MP', 'Reformation Parliament', 'Supplication', 'Submission of Clergy', 'Restraint of Appeals', 'Imperial kingship', 'Thomas Cranmer', 'Principal Secretary', 'Vicegerent'],
  5: ['Jan 1536 Miscarriage', 'Mark Smeaton', 'Privy Chamber purge', '19 May 1536', 'Jane Seymour', '2nd Succession Act', 'Lady Mary', 'Prince Edward', 'Edward Seymour', 'Whitehall Mural'],
  6: ['First Fruits & Tenths', 'Valor Ecclesiasticus', 'Court of Augmentations', 'Sir Richard Rich', 'Court of Wards', 'Privy Council', 'Laws in Wales Act', 'Liberties Act', 'Council of the North', 'Statute law'],
  7: ['Truce of Nice', 'Duchy of Cleves', 'Hans Holbein', 'Act of Six Articles', 'Transubstantiation', 'Rochester 1540', 'Duke of Norfolk', 'Stephen Gardiner', 'Catherine Howard', 'Act of Attainder'],
  8: ['Defender of the Faith', 'Martin Luther', 'Anticlericalism', 'Richard Hunne', 'Collectanea', 'Annates', 'Act of Succession', 'Act of Supremacy', 'Oath of Succession', 'Treason Act 1534'],
  9: ['Elizabeth Barton', 'Bishop John Fisher', 'Sir Thomas More', 'Margaret Roper', 'Carthusian monks', 'Thomas Cranmer', 'Ten Articles 1536', 'Royal Injunctions', 'Becket’s Shrine', 'Great Bible 1539'],
  10: ['Purgatory', 'Alms & hospitality', 'Sanctuary', '1535 Visitations', 'Layton & Legh', 'Compendium', 'Lesser Houses <£200', '2nd Dissolution Act', 'Lacock Abbey', 'Vagabondage'],
  11: ['Louth 1 Oct 1536', 'Lincolnshire Rising', 'Pilgrimage of Grace', 'Robert Aske', 'Five Wounds', 'Gressums', 'Pontefract Articles', 'Duke of Norfolk', 'Doncaster Truce', 'Sir Francis Bigod'],
};

const SHUFFLE_ORDER = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];

function getShuffledVocab10(lessonGlobalIdx) {
  const raw = RAW_LESSON_VOCAB_10[lessonGlobalIdx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

function buildB3SpecBox(ktNum) {
  const sec = B3_SPEC_JSON.sections[ktNum - 1];
  return {
    title: `Pearson Edexcel GCSE (1HI0/B3) Topic Checklist • Key Topic ${ktNum}`,
    subtopics: (sec ? sec.topics : []).map((t) => ({
      title: String(t.title || '').replace(/\bt he\b/gi, (m) => (m[0] === 'T' ? 'The' : 'the')),
      items: (t.points || []).map((p) => String(p || '').replace(/\bt he\b/gi, (m) => (m[0] === 'T' ? 'The' : 'the'))),
    })),
  };
}

function adaptEeeCoverHtmlToB3(rawHtml) {
  return rawHtml
    .replace(/Early Elizabethan England,\s*1558[–-]88/g, 'Henry VIII and his Ministers, 1509–40')
    .replace(/Option B4 \(1HI0\/B4\)/g, 'Option B3 (1HI0/B3)')
    .replace(/Q1 &bull; Two Features/g, 'Q4(a) &bull; Two Features')
    .replace(/Two separate 2-mark features \(1a &amp; 1b\)\./g, 'Two separate 2-mark features (Feature 1 &amp; Feature 2).')
    .replace(/Q2 &bull; Explain Why/g, 'Q4(b) &bull; Explain Why')
    .replace(/Q3 \/ Q4 &bull; How Far Agree/g, 'Q4(c) &bull; How Far Agree')
    .replace(/Choose Q3 OR Q4 \(zero SPaG\)\./g, 'Choose (c)(i) OR (c)(ii) (zero SPaG).')
    .replace(
      /Q1<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/2\)<\/span>/g,
      'Q4(a)<span style="font-size: 5.7pt; color: #cbd5e1;">(/4)</span>',
    )
    .replace(
      /Q2 \/ Q3<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/12&bull;16\)<\/span>/g,
      'Q4(b)/(c)<span style="font-size: 5.7pt; color: #cbd5e1;">(/12&bull;16)</span>',
    )
    .replace(/>Q1 Feat</g, '>Q4a Feat<')
    .replace(/unit=eee/g, 'unit=henry_viii_ministers');
}

function buildLessonConfig(lesson, globalIdx, idxInKt, ktNum) {
  const code = `KT ${ktNum}.${idxInKt + 1}`;
  const pages = idxInKt === 3 ? 'pp. 10–11' : `pp. ${2 + idxInKt * 2}–${3 + idxInKt * 2}`;
  const startTbPage = 4 + globalIdx * 2;
  const textbookPages = `pp. ${startTbPage}–${startTbPage + 1}`;
  const subTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const q4a = qs.find((q) => q.marks === 4 || q.type === 'feature_4m') || null;
  const q4b = qs.find((q) => q.marks === 12 || q.type === 'explain_why_12') || null;
  const q4c = qs.find((q) => q.marks === 16 || q.type === 'evaluative_16') || null;
  const chosenExt = q4c || q4b;
  const isEval16 = Boolean(q4c);

  return {
    code,
    pages,
    lessonId: lesson.id,
    lessonSlug: lesson.id,
    inquiryQuestion: lesson.enquiry || lesson.enquiryQuestion,
    subTitle,
    textbookPages,
    spineMode: lesson.spine_mode || 'chronological',
    stages: lesson.workbook_stages.map((st, sIdx) => ({
      step: sIdx + 1,
      date: st.date || st.dates || '',
      theme: st.theme || '',
      questionHeading: st.questionHeading || st.question,
    })),
    vocabBank: getShuffledVocab10(globalIdx),
    q1: {
      question: `${cleanQuestionStem(q4a ? q4a.question : '')} [4 marks]`,
      wagoll: q4a ? q4a.model || '' : '',
      options: (q4a && q4a.model_tiers && q4a.model_tiers.tier_4m && q4a.model_tiers.tier_4m.options) || [],
    },
    extended: isEval16
      ? {
          type: 'evaluative_16',
          marks: 16,
          extType: 'Q3',
          extLabel: 'Q4c Agree',
          tariff: 'Question 4(c) &bull; How Far Do You Agree? (24 mins &bull; 0 SPaG)',
          stem: `${cleanQuestionStem(chosenExt.question)} [16 marks]`,
          stimulus: chosenExt.stimulus || chosenExt.bullet_points || [],
          wagoll: chosenExt.model || '',
        }
      : {
          type: 'explain_12',
          marks: 12,
          extType: 'Q2',
          extLabel: 'Q4b Why',
          tariff: 'Question 4(b) &bull; Explain Why (18 mins)',
          stem: `${cleanQuestionStem(chosenExt.question)} [12 marks]`,
          stimulus: chosenExt.stimulus || chosenExt.bullet_points || [],
          wagoll: chosenExt.model || '',
        },
  };
}

const KT_METADATA = {
  KT1: {
    id: 'KT1',
    keyTopicNum: 1,
    totalPages: 16,
    dateRange: '1509–29',
    title: 'Henry VIII and Wolsey, 1509–29',
    subtitle: 'Renaissance Prince, Domestic Reforms, Amicable Grant, Cloth of Gold & the Annulment Crisis',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/B3) • Henry VIII & his Ministers, 1509–40',
    runningFooterRight: 'Key Topic 1: Henry VIII and Wolsey, 1509–29',
    lessonIndices: [0, 1, 2, 3],
    cover: {
      imgRel: '/images/henry_viii_ministers/l01_b2_westminster_tournament_roll_1511.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 62,
      alt: 'Illuminated 1511 Westminster Tournament Roll depicting six mounted royal court trumpeters including Black royal trumpeter John Blanke wearing a yellow-and-green turban',
      photographer: 'College of Arms Illuminators (Tudor Royal Court)',
      date: 'February 1511',
      repository: 'College of Arms / The National Archives, London (Public Domain)',
      title: 'The 1511 Westminster Tournament Roll: Royal Magnificence & Court Society',
      caption: 'Painted on sixty feet of illuminated vellum to celebrate the birth of short-lived baby Prince Henry in 1511, this detail captures Black royal trumpeter John Blanke riding in Henry VIII’s tournament procession—revealing both Tudor court pageantry and diverse household voices.',
      clues: [
        'Six mounted royal trumpeters in golden livery proclaiming young Henry VIII’s Renaissance magnificence.',
        'Black trumpeter John Blanke (petitioner to Henry VIII for double wages in Nov 1509) wearing a patterned turban.',
        'Tournament celebration for baby Prince Henry—whose death aged 52 days foreshadowed the 1527 succession crisis.',
      ],
      hingeQuestion: 'Why did young Henry VIII’s love of chivalric display and dislike of routine paperwork give Cardinal Wolsey unprecedented power?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=henry_viii_ministers&lesson=lesson_1`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 1 MASTER TIMELINE (1509–1530)',
      titleLeft: 'Young Henry VIII, Wolsey’s Rise & Domestic Reforms',
      titleRight: 'Foreign Policy Shifts, Blackfriars & Wolsey’s Fall',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=henry_viii_ministers`,
      leftBoxes: [
        { boxNum: 1, date: 'APR–JUN 1509', title: 'Accession & Spanish Marriage', kt: 'KT 1.1', leftCue: '175 Bonds Cut & Empson Arrested', rightCue: 'Catherine Wed & Paperwork Delegated', teacherLeft: 'Eighteen-year-old Henry VIII cancelled 175 bonds and arrested hated tax enforcers Empson and Dudley.', teacherRight: 'Married Catherine of Aragon (June 1509) and delegated tedious state business while pursuing jousts and French war.' },
        { boxNum: 2, date: '1513–1518', title: 'Wolsey’s Rise to ‘Alter Rex’', kt: 'KT 1.2', leftCue: '1513 French Invasion Logistics', rightCue: 'Chancellor (1515) & Legate (1518)', teacherLeft: 'Organising supplies for 30,000 troops invading France in 1513 proved Ipswich scholar Wolsey’s brilliance.', teacherRight: 'Appointed Archbishop of York, Cardinal, Lord Chancellor, and lifelong Papal Legate with £35,000+ annual wealth.' },
        { boxNum: 3, date: '1515–1523', title: 'Subsidy, Star Chamber & Enclosures', kt: 'KT 1.2', leftCue: '£322k Subsidies & £260k Loans', rightCue: '120 Star Chamber Cases & 264 Landlords', teacherLeft: 'Income-based Tudor subsidies replaced frozen 1334 quotas; 1522 wealth survey extracted £260k before 1523 MPs rebelled.', teacherRight: 'Expanded Star Chamber tenfold for poor litigants and prosecuted 264 enclosing landlords (1517), angering gentry.' },
        { boxNum: 4, date: 'OCT 1518–JUN 1520', title: 'Treaty of London & Cloth of Gold', kt: 'KT 1.3', leftCue: '20-Power Universal Peace (1518)', rightCue: '£15,000 Calais Summit (June 1520)', teacherLeft: 'Hijacked Leo X’s truce so 20 European rulers signed peace in London; sold costly Tournai back to France.', teacherRight: 'Staged 18-day Cloth of Gold near Calais with Francis I, yet Henry met Emperor Charles V immediately before and after.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: 'FEB–MAY 1525', title: 'Pavia Snub & Amicable Grant', kt: 'KT 1.2/3', leftCue: 'Charles V Captures Francis I', rightCue: '4,000 Lavenham Weavers Resist', teacherLeft: 'After Charles V crushed France alone at Pavia, he snubbed Henry’s partition plan and broke off marrying Mary.', teacherRight: 'Unparliamentary Amicable Grant sparked 4,000 Suffolk clothworkers to gather; Henry cancelled the tax and blamed Wolsey.' },
        { boxNum: 6, date: 'JAN 1526–MAY 1527', title: 'Eltham Rules & Sack of Rome', kt: 'KT 1.2/4', leftCue: 'Privy Chamber Halved (12 to 6)', rightCue: 'Leviticus & Captive Clement VII', teacherLeft: 'Wolsey used 79 Eltham Ordinances to halve Privy Chamber Gentlemen and replace Compton with Henry Norris.', teacherRight: 'Smitten with Anne Boleyn and citing Leviticus 20:21, Henry sought annulment right as Charles V sacked Rome (May 1527).' },
        { boxNum: 7, date: 'JUN–AUG 1529', title: 'Blackfriars Collapse & Cambrai', kt: 'KT 1.3/4', leftCue: 'Catherine Kneels & Appeals (21 Jun)', rightCue: 'Adjourned (30 Jul) & Cambrai Peace', teacherLeft: 'Catherine swore her marriage to Arthur was unconsummated; Campeggio adjourned Blackfriars as Clement recalled the case.', teacherRight: 'Days later France and Charles V made peace behind England’s back at Cambrai, leaving Wolsey totally isolated.' },
        { boxNum: 8, date: 'OCT 1529–NOV 1530', title: 'Praemunire & Death at Leicester', kt: 'KT 1.4', leftCue: 'Boleyn & Norfolk Court Pressure', rightCue: 'Stripped of Seal & Dies Moving South', teacherLeft: 'Anne Boleyn, Norfolk, and Suffolk convinced Henry that Papal Legate Wolsey had stalled to help Rome.', teacherRight: 'Indicted under Praemunire (Oct 1529), exiled to York, and arrested for treason, Wolsey died at Leicester (29 Nov 1530).' },
      ],
    },
    workout: {
      kicker: 'Key Topic 1 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Wolsey’s Ministry, Diplomacy & Fall (1509–30)',
      specColLabel: 'Key Topic 1 Specification Event (1509–30)',
      chronologyItems: [
        { letter: 'A', event: 'Cardinal Campeggio adjourns the Blackfriars legatine court and Rome recalls Henry’s divorce', year: 'July 1529', order: 7 },
        { letter: 'B', event: 'Twenty European powers sign Wolsey’s Treaty of London promising ‘universal peace’', year: 'Oct 1518', order: 2 },
        { letter: 'C', event: 'Four thousand Suffolk clothworkers gather at Lavenham to resist the Amicable Grant', year: 'May 1525', order: 4 },
        { letter: 'D', event: 'Eighteen-year-old Henry VIII accedes to the throne, arrests Empson and Dudley, and weds Catherine', year: 'Apr–Jun 1509', order: 1 },
        { letter: 'E', event: 'Arrested for treason on his journey south from York, Wolsey dies at Leicester Abbey', year: 'Nov 1530', order: 8 },
        { letter: 'F', event: 'Henry VIII and Francis I stage the eighteen-day Field of the Cloth of Gold near Calais', year: 'June 1520', order: 3 },
        { letter: 'G', event: 'Charles V’s Imperial troops sack Rome, trapping Pope Clement VII', year: 'May 1527', order: 6 },
        { letter: 'H', event: 'Wolsey issues the Eltham Ordinances, halving the Gentlemen of the Privy Chamber from twelve to six', year: 'Jan 1526', order: 5 },
      ],
      causeConsequenceRows: [
        { cause: '1. Young Henry VIII loves jousting and hunting while disliking routine state paperwork (1509–13)', prompt: 'Explain how this personal style enabled Thomas Wolsey’s rapid rise by 1515:', answer: 'Delivering flawless supplies for the 1513 French war while handling tedious dispatches let Wolsey become Lord Chancellor and Cardinal.' },
        { cause: '2. Wolsey demands the unparliamentary Amicable Grant within ten weeks after Pavia (spring 1525)', prompt: 'Explain the economic reaction in Suffolk and political cost to Wolsey:', answer: 'Unable to pay wages, clothiers laid off spinners; 4,000 Lavenham workers protested, forcing Henry to cancel the tax and blame Wolsey.' },
        { cause: '3. Imperial troops of Catherine’s nephew Charles V sack Rome in May 1527', prompt: 'Explain why this paralysed Wolsey’s campaign for a papal annulment:', answer: 'Virtually Charles V’s prisoner, fearful Pope Clement VII ordered Campeggio to stall in London and revoked the case to Rome.' },
        { cause: '4. Blackfriars adjourns without a verdict (30 July 1529) and Cambrai isolates England (Aug 1529)', prompt: 'Explain how the Boleyn faction used this failure in autumn 1529:', answer: 'Anne Boleyn and Norfolk convinced Henry that Wolsey favoured the Pope, triggering his October 1529 Praemunire indictment and fall.' },
      ],
      titleRight: 'Paper 2 Option B3 Feature Drills (KT1 Exam Readiness)',
      drill1: {
        question: 'Describe two features of Cardinal Wolsey’s financial reforms (the Tudor subsidy). [4 marks]',
        wagoll: 'One feature of the Tudor subsidy was replacing frozen medieval 1334 fixed tax quotas with direct income assessments. Royal commissioners valued each taxpayer’s current annual land income, goods, or wages on a progressive scale, raising over £322,000 across Wolsey’s ministry.\n\nA second feature was the 1522 national wealth survey used to extract forced loans. Initially presented as a military muster, the survey valued lay and Church fortunes accurately to collect £260,000 in loans—provoking bitter pushback from MPs in the 1523 Parliament.',
      },
      drill2: {
        question: 'Describe two features of the Blackfriars legatine court (June–July 1529). [4 marks]',
        wagoll: 'One feature of Blackfriars was Queen Catherine of Aragon’s dramatic courtroom appeal on 21 June 1529. Kneeling publicly before Henry VIII, Catherine swore before God that her brief teenage marriage to Prince Arthur was unconsummated, rejected Wolsey as biased, and appealed directly to Rome.\n\nA second feature was Cardinal Campeggio’s deliberate stalling and sudden adjournment on 30 July 1529. Acting on secret orders from Habsburg-pressured Pope Clement VII, Campeggio suspended the London court for Rome’s summer recess before Clement recalled the case permanently to Rome.',
      },
    },
    miniMock: {
      title: 'Key Topic 1 Assessment: Henry VIII & Wolsey, 1509–29',
      q4a: {
        stem: 'Describe two features of Cardinal Wolsey’s enclosure commissions of 1517. [4 marks]',
        wagoll1: 'One feature of the 1517 enclosure commissions was sending royal investigators across thirty-five counties to identify landlords who had illegally fenced off village arable fields and common pasture since 1488 to graze profitable sheep flocks.',
        wagoll2: 'A second feature was prosecuting 264 wealthy landowners—including peers, bishops, and knights—in Chancery and Star Chamber and ordering illegal hedges pulled down, which won praise from poor villagers yet earned bitter gentry hostility.',
      },
      q4b: {
        tariff: 'Question 4(b) &bull; Explain Why [12 Marks]',
        stem: 'Explain why Cardinal Wolsey fell from power in October 1529. [12 marks]',
        stimulus: ['the failure of the divorce proceedings at Blackfriars (1529)', 'the influence of Anne Boleyn and court nobles'],
        wagoll: 'First, the collapse of the Blackfriars legatine court in July 1529 shattered Wolsey’s sole remaining justification for holding supreme power. For two years Wolsey had assured Henry VIII that papal diplomacy would annul his marriage to Catherine of Aragon; once Catherine appealed to Rome, Campeggio adjourned Blackfriars on 30 July for summer recess, and Charles V-dominated Pope Clement VII recalled the suit to Rome, Henry realised Papal Legate Wolsey could never deliver the divorce.\n\nSecond, Anne Boleyn and her aristocratic allies—her father Viscount Rochford and uncles/allies the Dukes of Norfolk and Suffolk—exploited Henry’s fury to poison his trust in Wolsey. Keeping Wolsey away from Henry during the autumn 1529 progress at Grafton, the Boleyn faction whispered that Cardinal Wolsey secretly valued papal authority above his King’s marriage, while nobles eagerly revenged fifteen years of Star Chamber humiliations, enclosure prosecutions, and the 1526 Eltham purge.\n\nFinally, beyond the prompts, Wolsey’s humiliating foreign and domestic isolation—culminating in the August 1529 Treaty of Cambrai and memories of the 1525 Amicable Grant—left him without a single defender. When France and Charles V made peace behind England’s back at Cambrai in August 1529, Wolsey’s pro-French strategy lay in ruins alongside his domestic unpopularity, prompting Henry to indict him under Praemunire in October 1529.',
      },
    },
  },

  KT2: {
    id: 'KT2',
    keyTopicNum: 2,
    totalPages: 16,
    dateRange: '1529–40',
    title: 'Henry VIII and Cromwell, 1529–40',
    subtitle: 'Cromwell’s Rise, Anne Boleyn’s Fall, Jane Seymour, Government Reform & Anne of Cleves',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/B3) • Henry VIII & his Ministers, 1509–40',
    runningFooterRight: 'Key Topic 2: Henry VIII and Cromwell, 1529–40',
    lessonIndices: [4, 5, 6, 7],
    cover: {
      imgRel: '/images/henry_viii_ministers/l07_b1_valor_ecclesiasticus_manuscript.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 62,
      alt: 'Illuminated 1535 parchment frontispiece of the Valor Ecclesiasticus showing enthroned King Henry VIII handing sealed royal survey commissions to kneeling bishops and lay administrators',
      photographer: 'Tudor Exchequer & Chancery Illuminators',
      date: '1535',
      repository: 'The National Archives, Kew (E 344 • Public Domain)',
      title: 'The Valor Ecclesiasticus (1535): Imperial Kingship & Bureaucratic Statecraft',
      caption: 'Compiled across every diocese of England and Wales in just six months under Thomas Cromwell’s direction, the Valor Ecclesiasticus valued Church revenues down to the penny—capturing the partnership between sovereign monarch, kneeling prelates, and salaried lay administrators.',
      clues: [
        'Enthroned Henry VIII wearing the closed imperial crown proclaimed in Cromwell’s 1533 Appeals Act.',
        'Kneeling bishops and lay commissioners receiving sealed royal mandates to audit every parish and abbey.',
        'Foundation ledger for First Fruits and Tenths (£40,000/yr) and the 1536 Court of Augmentations.',
      ],
      hingeQuestion: 'Did Thomas Cromwell build a modern bureaucratic state that outlived him, or did power still rest on Henry VIII’s personal mood?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=henry_viii_ministers&lesson=lesson_5`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 2 MASTER TIMELINE (1529–1540)',
      titleLeft: 'Cromwell’s Rise, Anne Boleyn’s Fall & Jane Seymour',
      titleRight: 'Finance, Privy Council, Cleves Fiasco & Cromwell’s Execution',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=henry_viii_ministers`,
      leftBoxes: [
        { boxNum: 1, date: 'NOV 1529–1531', title: 'Taunton MP to Royal Council', kt: 'KT 2.1', leftCue: 'Defends Fallen Wolsey in Commons', rightCue: '£118,840 Clergy Pardon Fine (1531)', teacherLeft: 'Putney lawyer and former Wolsey fixer Cromwell won election as Taunton MP and impressed Henry with loyalty.', teacherRight: 'Joined Royal Council (late 1530) and fined clergy £118,840 under Praemunire while More and Norfolk stalled.' },
        { boxNum: 2, date: '1532–MAY 1533', title: 'Restraint of Appeals & Chief Minister', kt: 'KT 2.1', leftCue: 'Submission (1532) & ‘Empire’ Act', rightCue: 'Dunstable Verdict & Key Offices', teacherLeft: 'Forced May 1532 Submission of the Clergy; March 1533 Appeals Act banned Rome appeals so Cranmer crowned Anne.', teacherRight: 'Dressed plainly in black while combining Principal Secretary (1534), Master of the Rolls, and Vicegerent (1535).' },
        { boxNum: 3, date: 'JAN–19 MAY 1536', title: 'Cromwell & Fall of Anne Boleyn', kt: 'KT 2.2', leftCue: 'Catherine Dies + Male Foetus Lost', rightCue: 'Smeaton Confession & Tower Green', teacherLeft: 'Catherine’s 7 Jan death freed Henry to remarry right before shocked Anne miscarried a male foetus on 29 Jan.', teacherRight: 'Clashing over abbey cash and Charles V, Cromwell broke Mark Smeaton to execute 5 men and Anne (19 May).' },
        { boxNum: 4, date: 'MAY 1536–OCT 1537', title: 'Jane Seymour & Prince Edward', kt: 'KT 2.2', leftCue: 'Married 30 May & Mary Reconciled', rightCue: 'Prince Edward Born; Jane Dies', teacherLeft: 'Submissive Jane (‘Bound to obey and serve’) wed Henry 11 days after Anne died and reconciled Lady Mary.', teacherRight: 'Delivered undisputed male heir Prince Edward (12 Oct 1537) before dying of postnatal fever twelve days later.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1534–1540', title: 'Finance & Bureaucratic Courts', kt: 'KT 2.3', leftCue: 'First Fruits & 1535 Valor Survey', rightCue: 'Court of Augmentations & Wards', teacherLeft: 'Redirected £40,000/yr in First Fruits & Tenths and valued £160,000+ monastic income in six months.', teacherRight: 'Created salaried, audited state courts—Augmentations (1536 under Rich) and Wards (1540)—doubling Crown income.' },
        { boxNum: 6, date: '1536–1540', title: 'Privy Council, Wales & Statute Law', kt: 'KT 2.3', leftCue: '~20-Man Privy Council & Liberties', rightCue: '137 Acts in 7 Parliament Sessions', teacherLeft: 'Streamlined 50-man Council into a 20-man minuted Privy Council; united Wales (1536) and reorganised York Council.', teacherRight: 'Managed Commons debates and preambles so King-in-Parliament statute law became England’s supreme authority.' },
        { boxNum: 7, date: '1538–JAN 1540', title: 'Truce of Nice, Six Articles & Cleves', kt: 'KT 2.4', leftCue: '1538 Scare vs 1539 Six Articles', rightCue: '1 Jan 1540 Rochester Humiliation', teacherLeft: 'Franco-Imperial peace pushed Cromwell toward Cleves even as orthodox Henry passed the Catholic Six Articles.', teacherRight: 'Disguised Henry startled Anne at Rochester (‘I like her not!’), leaving the 6 Jan wedding unconsummated.' },
        { boxNum: 8, date: 'JUN–28 JUL 1540', title: 'Norfolk’s Coup & Tower Hill', kt: 'KT 2.4', leftCue: 'Catherine Howard & Calais Heresy', rightCue: 'Attainder, 28 Jul Death & Regret', teacherLeft: 'Norfolk and Gardiner promoted teenage niece Catherine Howard and accused Cromwell of shielding Calais heretics.', teacherRight: 'Arrested 10 June and attainted without trial, Cromwell died on 28 July (Henry’s 5th wedding day), soon mourned.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 2 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Cromwell’s Ministry, Marriages & Fall (1529–40)',
      specColLabel: 'Key Topic 2 Specification Event (1529–40)',
      chronologyItems: [
        { letter: 'A', event: 'Condemned without trial by Act of Attainder, Thomas Cromwell is beheaded on Tower Hill', year: '28 July 1540', order: 8 },
        { letter: 'B', event: 'Thomas Cromwell enters the Reformation Parliament as MP for Taunton and defends Wolsey', year: 'Nov 1529', order: 1 },
        { letter: 'C', event: 'Queen Jane Seymour gives birth to Prince Edward at Hampton Court twelve days before dying', year: 'Oct 1537', order: 5 },
        { letter: 'D', event: 'Parliament passes Cromwell’s Act in Restraint of Appeals declaring ‘this realm is an empire’', year: 'March 1533', order: 2 },
        { letter: 'E', event: 'Disguised Henry VIII’s New Year’s Day meeting with Anne of Cleves backfires at Rochester', year: '1 Jan 1540', order: 7 },
        { letter: 'F', event: 'Following Mark Smeaton’s confession, Queen Anne Boleyn is beheaded on Tower Green', year: '19 May 1536', order: 4 },
        { letter: 'G', event: 'Backed by Norfolk and Gardiner, Parliament passes the conservative Act of Six Articles', year: 'June 1539', order: 6 },
        { letter: 'H', event: 'Cromwell’s commissioners compile the nationwide Valor Ecclesiasticus Church wealth survey', year: 'Jan–Jun 1535', order: 3 },
      ],
      causeConsequenceRows: [
        { cause: '1. Anne Boleyn becomes pregnant and marries Henry VIII secretly in January 1533', prompt: 'Explain how Cromwell used Parliamentary statute law to solve the deadline by May 1533:', answer: 'Cromwell piloted the March 1533 Act in Restraint of Appeals banning Rome appeals so Cranmer annulled Catherine’s union at Dunstable.' },
        { cause: '2. Catherine of Aragon dies (7 Jan 1536) and Anne miscarries a male foetus (29 Jan 1536)', prompt: 'Explain why Cromwell also had political motives of his own to move against Anne in April–May 1536:', answer: 'Anne clashed with Cromwell over spending abbey funds on charity and foreign policy, making him frame her first to avoid Wolsey’s fate.' },
        { cause: '3. Dissolved monastic lands more than double annual royal income after April 1536', prompt: 'Explain why Cromwell established new bureaucratic revenue courts outside the King’s Chamber:', answer: 'Informal one-man household accounts could not cope, so salaried auditors in the Court of Augmentations managed estates permanently.' },
        { cause: '4. Charles V and Francis I resume quarrelling in spring 1540 while Henry detests Anne of Cleves', prompt: 'Explain how the Duke of Norfolk and Stephen Gardiner exploited this opening in June 1540:', answer: 'With Cleves diplomatically redundant, Norfolk dangled Catherine Howard and accused Cromwell of Calais heresy, triggering his arrest.' },
      ],
      titleRight: 'Paper 2 Option B3 Feature Drills (KT2 Exam Readiness)',
      drill1: {
        question: 'Describe two features of Cromwell’s reforms to the Privy Council and regional government. [4 marks]',
        wagoll: 'One feature was streamlining the sprawling 50-man Royal Council into a compact Privy Council of roughly twenty professional administrators equipped with a dedicated clerk and formal minute book.\n\nA second feature was unifying outlying jurisdictions under royal law via the 1536 Act Resuming Liberties, the 1536 Laws in Wales Act introducing shires and Welsh MPs, and reorganising York’s permanent Council of the North (1537).',
      },
      drill2: {
        question: 'Describe two features of Thomas Cromwell’s role in the fall of Anne Boleyn (1536). [4 marks]',
        wagoll: 'One feature of Cromwell’s role was turning household gossip into a treasonous court conspiracy after clashing with Anne over monastic revenues and foreign policy. On 30 April 1536 Cromwell detained musician Mark Smeaton at Stepney until he confessed to adultery.\n\nA second feature was sweeping away the entire Boleyn faction and Privy Chamber rivals inside nineteen days—arresting Norris, Brereton, Weston, and George Boleyn so Cranmer annulled Anne’s marriage before her 19 May execution.',
      },
    },
    miniMock: {
      title: 'Key Topic 2 Assessment: Henry VIII & Cromwell, 1529–40',
      q4a: {
        stem: 'Describe two features of Thomas Cromwell’s management and use of Parliament between 1529 and 1540. [4 marks]',
        wagoll1: 'One feature was elevating statute law passed by King-in-Parliament into England’s highest constitutional authority across seven sessions of the Reformation Parliament (1529–36), passing 137 statutes reshaping marriage, Supremacy, treason, and Church property.',
        wagoll2: 'A second feature was hands-on Commons management: sitting personally as an MP, drafting persuasive preambles (such as the 1533 ‘empire’ preamble), guiding committees, printing propaganda, and monitoring by-elections.',
      },
      q4b: {
        tariff: 'Question 4(b) &bull; Explain Why [12 Marks]',
        stem: 'Explain why Thomas Cromwell fell from power in summer 1540. [12 marks]',
        stimulus: ['the failure of Henry VIII’s marriage to Anne of Cleves', 'the Duke of Norfolk, Catherine Howard, and religious divisions'],
        wagoll: 'First, the humiliating collapse of the Anne of Cleves marriage shattered Henry VIII’s personal confidence in Cromwell’s judgement. Having promoted the October 1539 Cleves match using Holbein’s portrait after the 1538 Truce of Nice, Cromwell took the blame when disguised forty-eight-year-old Henry startled Anne at Rochester on New Year’s Day 1540 (‘I like her not!’). Forced into an unconsummated wedding on 6 January—only for Charles V and Francis I to fall out again by spring, making the German alliance pointless—Henry resented Cromwell deeply.\n\nSecond, conservative rivals led by the Duke of Norfolk and Bishop Stephen Gardiner weaponised both a new teenage bride and fierce religious divisions since the June 1539 Act of Six Articles. Repeating the 1529 Boleyn strategy, Norfolk placed his lively teenage niece Catherine Howard at court suppers where aging Henry fell infatuated, while Gardiner fed orthodox Catholic Henry dossiers accusing Vicegerent Cromwell of secretly shielding Sacramentarian heretics in Calais who denied transubstantiation.\n\nFinally, beyond the prompts, Henry’s autocratic suspicion and urgent desire for a swift annulment to wed Catherine Howard sealed Cromwell’s fate via Parliamentary Attainder. Convinced by Norfolk on 10 June 1540 that Cromwell was stalling the Cleves divorce to impose Lutheranism, Henry condemned him unheard by Attainder, kept him alive in the Tower solely to write non-consummation testimony (annulled 9 July), and beheaded him on 28 July—his fifth wedding day.',
      },
    },
  },

  KT3: {
    id: 'KT3',
    keyTopicNum: 3,
    totalPages: 16,
    dateRange: '1529–40',
    title: 'The Reformation and its Impact, 1529–40',
    subtitle: 'Act of Supremacy, Oaths, Barton, More & Fisher, Dissolution of Monasteries & Pilgrimage of Grace',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/B3) • Henry VIII & his Ministers, 1509–40',
    runningFooterRight: 'Key Topic 3: The Reformation and its Impact, 1529–40',
    lessonIndices: [8, 9, 10, 11],
    cover: {
      imgRel: '/images/henry_viii_ministers/l10_b2_thomas_more_family_lockey_holbein.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 56,
      alt: 'Sixteenth-century group portrait by Rowland Lockey after Hans Holbein showing Sir Thomas More in his Chancellor’s gold chain surrounded by his learned household including daughter Margaret Roper holding a Latin book',
      photographer: 'Rowland Lockey after Hans Holbein',
      date: '1527 / c1593',
      repository: 'National Trust, Nostell Priory (Public Domain)',
      title: 'Sir Thomas More & Margaret Roper: Conscience Under Supremacy',
      caption: 'After Holbein’s 1527 Chelsea study, this portrait foregrounds humanist scholar Margaret Roper holding a Latin volume beside her father—capturing family conscience tested by the 1534 Break with Rome.',
      clues: [
        'Sir Thomas More wearing the gold SS collar he surrendered in May 1532 over the Submission of the Clergy.',
        'Scholar-daughter Margaret Roper holding Latin scripture—who visited More’s Tower cell and rescued his head in 1535.',
        'Domestic humanist piety torn apart by Cromwell’s 1534 Oath of Succession and spoken-word Treason Act.',
      ],
      hingeQuestion: 'Why did elite martyrs fail to halt Supremacy in 1535, whereas abbey closures sparked 40,000 northern rebels in 1536?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=henry_viii_ministers&lesson=lesson_9`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 3 MASTER TIMELINE (1521–1540)',
      titleLeft: 'Defender of the Faith, Supremacy, Treason & Martyrs',
      titleRight: 'Evangelical Reform, 800 Dissolutions & Pilgrimage of Grace',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=henry_viii_ministers`,
      leftBoxes: [
        { boxNum: 1, date: '1521 & 1529–33', title: 'Fidei Defensor to Anti-Papal Campaign', kt: 'KT 3.1', leftCue: '1521 Book vs Martin Luther', rightCue: 'Anticlericalism, Collectanea & Annates', teacherLeft: 'Henry’s 1521 Assertio defending seven Catholic sacraments won Pope Leo X’s title Defender of the Faith.', teacherRight: 'After Blackfriars, Henry tapped MPs’ anticlericalism, the 1530 Collectanea, and 1532 Annates threats before cutting Rome out.' },
        { boxNum: 2, date: 'MAR–NOV 1534', title: 'Succession, Supremacy & Treason Laws', kt: 'KT 3.1', leftCue: 'Mar Succession & Nov Supremacy', rightCue: 'Sworn Oath & Spoken-Word Treason', teacherLeft: 'Bastardised Mary for Elizabeth and unconditionally recognised Henry as ‘only Supreme Head in earth’ of the English Church.', teacherRight: 'Cromwell enforced compliance via the compulsory Oath of Succession and Nov 1534 Treason Act punishing malicious words.' },
        { boxNum: 3, date: 'APR 1534–JUL 1535', title: 'Barton, Carthusians, Fisher & More', kt: 'KT 3.2', leftCue: 'Nun of Kent (1534) & Charterhouse', rightCue: 'Cardinal Fisher (Jun) & More (6 Jul)', teacherLeft: 'Visionary Elizabeth Barton was hanged via Attainder; 18 austere London Carthusian monks were butchered or starved.', teacherRight: 'Sole refusing bishop John Fisher and silent ex-Chancellor Thomas More (convicted via Rich) were beheaded on Tower Hill.' },
        { boxNum: 4, date: '1536–1539', title: 'Cranmer, Injunctions & Great Bible', kt: 'KT 3.2', leftCue: '1536 Ten Articles & 1538 Injunctions', rightCue: '1539 Great Bible vs Six Articles', teacherLeft: 'Defended only 3 sacraments (1536), snuffed out shrine candles, smashed Becket’s tomb, and launched parish registers.', teacherRight: 'Chained the 1539 English Great Bible in every parish—before Henry’s June 1539 Six Articles enforced Catholic Mass.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1535–MAR 1536', title: '1535 Commissions & Lesser Abbeys', kt: 'KT 3.3', leftCue: '800+ Houses (Prayer, Alms, Shelter)', rightCue: 'Layton/Legh Dossier & <£200 Act', teacherLeft: 'Over 800 houses prayed for souls in purgatory and supplied vital northern hospitality, infirmaries, and alms.', teacherRight: 'Scandalous Compendium Compertorum findings justified March 1536’s Act closing ~300 lesser houses under £200/yr.' },
        { boxNum: 6, date: 'OCT–DEC 1536', title: 'Lincolnshire & Pilgrimage of Grace', kt: 'KT 3.4', leftCue: 'Louth Spark & Aske’s 30,000 Pilgrims', rightCue: 'Pontefract 24 & Doncaster Truce', teacherLeft: '10,000 Lincs rebels dispersed by 18 Oct, as lawyer Robert Aske rallied 30,000 Yorkshire Pilgrims under Five Wounds.', teacherRight: 'Outnumbered 4-to-1 after Darcy yielded Pontefract, Norfolk disarmed Aske at Doncaster (6 Dec) with false promises.' },
        { boxNum: 7, date: 'JAN–JUL 1537', title: 'Bigod’s Rising & Northern Executions', kt: 'KT 3.4', leftCue: 'Bigod Attacks Hull & Scarborough', rightCue: '178 Executed & York Council Rebuilt', teacherLeft: 'Suspicious Sir Francis Bigod’s 1,000-man January 1537 rising gave Henry the legal excuse to tear up pardons.', teacherRight: 'Norfolk’s martial law hanged ~178 rebels—including Darcy, abbots, and Aske in chains at York—and rebuilt York’s Council.' },
        { boxNum: 8, date: '1538–MAR 1540', title: 'Total Dissolution: Winners & Losers', kt: 'KT 3.3', leftCue: '1539 Act, £1.3m & Gentry Manors', rightCue: '2,000 Nuns, Friars & Rural Poor', teacherLeft: 'Glastonbury’s abbot hanged (1539); Waltham closed last (Mar 1540), enriching Crown (£1.3m) and gentry buyers (Lacock).', teacherRight: '2,000 nuns got £2 pensions and could not marry; friars, servants, libraries, and sick paupers lost out severely.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 3 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing the Break with Rome, Dissolutions & 1536 Rising (1521–40)',
      specColLabel: 'Key Topic 3 Specification Event (1521–40)',
      chronologyItems: [
        { letter: 'A', event: 'Waltham Abbey surrenders in Essex, completing the dissolution of over 800 monasteries', year: 'March 1540', order: 8 },
        { letter: 'B', event: 'Pope Leo X awards Henry VIII the title ‘Defender of the Faith’ for attacking Luther', year: 'Oct 1521', order: 1 },
        { letter: 'C', event: 'Outnumbered Duke of Norfolk disarms Robert Aske’s 30,000 Pilgrims with promises at Doncaster', year: '6 Dec 1536', order: 5 },
        { letter: 'D', event: 'Parliament passes the unconditional Act of Supremacy and spoken-word Treason Act', year: 'Nov 1534', order: 2 },
        { letter: 'E', event: 'Cromwell’s Second Royal Injunctions ban shrine candles and order the English Great Bible', year: 'Sept 1538', order: 7 },
        { letter: 'F', event: 'Bishop John Fisher and former Lord Chancellor Sir Thomas More are beheaded on Tower Hill', year: 'Jun–Jul 1535', order: 3 },
        { letter: 'G', event: 'Sir Francis Bigod’s rising lets Norfolk impose martial law and hang 178 northern rebels', year: 'Jan–Jul 1537', order: 6 },
        { letter: 'H', event: 'Parliament passes the First Dissolution Act closing lesser monasteries worth under £200 a year', year: 'March 1536', order: 4 },
      ],
      causeConsequenceRows: [
        { cause: '1. Cromwell passes the November 1534 Treason Act extending high treason to malicious spoken words', prompt: 'Explain how Sir Thomas More tried to protect himself legally—and how he was convicted anyway:', answer: 'Lawyer More kept strict silence on why he refused the oath, until Richard Rich swore More denied Parliament’s Supremacy power.' },
        { cause: '2. Three royal commissions (dissolutions, injunctions, subsidy) arrive across Lincolnshire in Oct 1536', prompt: 'Explain why monasteries closing hit northern communities even harder than the South:', answer: 'Across sparse northern dales, abbeys supplied essential traveller lodging, poor alms, infirmaries, and prayers for dead kin.' },
        { cause: '3. Robert Aske’s 30,000 Pilgrims outnumber the Duke of Norfolk’s 8,000 royal troops at Doncaster', prompt: 'Explain why Aske halted to negotiate instead of marching south on undefended London:', answer: 'Sworn Pilgrims blamed ‘evil councillors’ rather than their anointed King, trusting Norfolk’s promise of a pardon and York Parliament.' },
        { cause: '4. Over 800 religious houses close by March 1540 and the Crown sells monastic estates for 1540s wars', prompt: 'Contrast how county gentry buyers fared compared with 2,000 former nuns:', answer: 'Gentry doubled estates and converted cloisters like Lacock into manors, while nuns survived on £2 pensions barred from marriage.' },
      ],
      titleRight: 'Paper 2 Option B3 Feature Drills (KT3 Exam Readiness)',
      drill1: {
        question: 'Describe two features of opposition to the Reformation from Elizabeth Barton and Bishop John Fisher. [4 marks]',
        wagoll: 'One feature was popular visionary prophecy led by former Kentish servant Elizabeth Barton (‘the Nun of Kent’), who warned Henry directly he would lose his throne within a month if he married Anne Boleyn before Cromwell hanged her via Attainder in April 1534.\n\nA second feature was principled episcopal defiance by Bishop John Fisher of Rochester—the sole bishop out of twenty-six to refuse the 1534 Oath—whom furious Henry beheaded in June 1535 after Pope Paul III named him a Cardinal.',
      },
      drill2: {
        question: 'Describe two features of the Twenty-Four Pontefract Articles (December 1536). [4 marks]',
        wagoll: 'One feature of the Pontefract Articles was defending traditional Catholic faith and dynastic legitimacy, demanding the restoration of dissolved monasteries, papal spiritual headship, destruction of Lutheran books, and restoring Lady Mary’s legitimacy.\n\nA second feature was combining elite political anger with northern peasant economic grievances—demanding the dismissal and punishment of ‘heretic’ Thomas Cromwell alongside pulling down sheep enclosures and curbing high tenant entry fines (gressums).',
      },
    },
    miniMock: {
      title: 'Key Topic 3 Assessment: The Reformation & its Impact, 1529–40',
      q4a: {
        stem: 'Describe two features of the Act of Supremacy passed in November 1534. [4 marks]',
        wagoll1: 'One feature of the November 1534 Act of Supremacy was unconditionally recognising Henry VIII and his successors as ‘the only Supreme Head in earth of the Church of England’, dropping the clergy’s 1531 loophole ‘so far as Christ’s law allows’.',
        wagoll2: 'A second feature was transferring full papal powers of Church visitation, clerical discipline, doctrinal reform, and punishing heresy permanently from the downgraded ‘Bishop of Rome’ to the English Crown.',
      },
      q4b: {
        tariff: 'Question 4(b) &bull; Explain Why [12 Marks]',
        stem: 'Explain why the Pilgrimage of Grace failed in 1536–37. [12 marks]',
        stimulus: ['the role of the Duke of Norfolk at Doncaster', 'Robert Aske’s leadership and Bigod’s rising (January 1537)'],
        wagoll: 'First, the Duke of Norfolk’s calculating duplicity at Doncaster in November–December 1536 saved an outnumbered Crown without risking battle. Facing over 30,000 armed Pilgrims with barely 8,000 hasty troops along the River Don, Norfolk obeyed Henry’s secret instructions to play for time—receiving the Twenty-Four Pontefract Articles politely and promising a full royal pardon, an untouched pause on monasteries, and a free Parliament at York until winter cold and royal pledges persuaded the invincible rebel host to go home.\n\nSecond, Chief Captain Robert Aske’s conservative royalist ideology and Sir Francis Bigod’s premature January 1537 rising fatally disarmed and split the movement. Because Aske’s Pilgrim Oath swore loyalty to Henry’s person and blamed only ‘evil councillors’ like Cromwell, Aske refused to march south on undefended London in October, trusted Henry’s Christmas flattery at Whitehall, and even helped suppress suspicious knight Sir Francis Bigod’s 1,000-man attacks on Hull and Scarborough in January 1537—which handed Henry the legal excuse to tear up the Doncaster pardon.\n\nFinally, beyond the prompts, lack of coordination with Lincolnshire and total refusal of southern nobles and gentry to rebel isolated the North. Lincolnshire’s 10,000 rebels had already collapsed by 18 October before Yorkshire marched, while loyal southern peers enabled Henry to send reinforced Norfolk north under martial law in spring 1537 to execute ~178 rebels, hanging Aske in chains at York.',
      },
    },
  },
};

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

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

function formatMarksNowrap(text) {
  return String(text || '').replace(/\[(\d+\s*marks?)\]/gi, '<span style="white-space: nowrap;">[$1]</span>');
}

function renderLessonSpread(cfg, leftPageNum, rightPageNum, booklet, totalPages = 16) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=henry_viii_ministers&lesson=${cfg.lessonId}`;
  const rx = cfg.extended;
  const isThematic = cfg.spineMode === 'thematic';

  const stagesHtml = cfg.stages
    .map((st) => {
      const pillText = isThematic ? st.theme || st.date || st.dates || '' : st.date || st.dates || '';
      const badgeHtml = pillText
        ? isThematic
          ? `<span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; background: #ffffff; border: 1.2px solid #000000; padding: 0.3px 4.5px; border-radius: 2px; text-transform: uppercase; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
          : `<span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
        : '';
      return `
        <div class="spine-stage-block" style="display: flex; flex-direction: column; flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 2.5px; overflow: hidden; background: #ffffff;">
          <div class="stage-banner" style="background: #f4f4f5; color: #000000; padding: 2.5px 7px; display: flex; align-items: baseline; gap: 5.5px; border-bottom: 1.2px solid #000000; flex-shrink: 0;">
            <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">
              Stage ${st.step}
            </span>
            ${badgeHtml}
            ${pillText ? '<span style="font-weight: 900; font-size: 7.3pt; flex-shrink: 0;">&bull;</span>' : ''}
            <span style="font-family: 'Georgia', serif; font-size: 7.8pt; font-weight: 700; color: #000000; line-height: 1.16; white-space: normal; flex: 1; min-width: 0;">
              ${st.questionHeading}
            </span>
          </div>
          ${leftPageNum === 2 && booklet.keyTopicNum === 1 && st.step === 1
            ? `<div style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;">
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-style: italic; color: #334155;">
                  <strong style="font-style: normal; color: #000000; margin-right: 4px;">[MODELLED STAGE 1 SHORTHAND]:</strong> ~2.3m pop (90%+ rural) &rarr; Great Chain: King &rarr; ~50 peers &rarr; 5,000 gentry
                </div>
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-style: italic; color: #334155;">
                  Yeomen + labourers below; wool cloth to Antwerp; Black court trumpeter John Blanke petitioned Henry
                </div>
                <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000;"></div>
              </div>`
            : `<div data-auto-lines data-line-height="8.5" style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;"></div>`
          }
        </div>`;
    })
    .join('\n');

  const vocabItemsHtml = (cfg.vocabBank || [])
    .slice(0, 10)
    .map(
      (term) => `
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span>${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  const methodStripHtml =
    rx.type === 'evaluative_16'
      ? `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">1. Case FOR Statement</strong>
            <span>Opening thesis + specific B3 evidence explaining why stated factor mattered</span>
          </div>
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">2. Counter-Factors</strong>
            <span>Weigh two rival factors (include own knowledge beyond bullets; cap 8/16)</span>
          </div>
          <div style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">3. Criteria Verdict</strong>
            <span>Sustained judgement comparing trigger vs root/decisive cause (0 SPaG)</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.2pt; color: #000000; line-height: 1.15;">
          <strong>Bridge From Left Page:</strong> Draw evidence from Stages 1–5 &bull; <strong>Analytical Connectives:</strong> <em>Unquestionably... &bull; By contrast... &bull; Overall, while...</em>
        </div>`
      : `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 1 &bull; Reason 1</strong>
            <span>Clear causal point + precise B3 detail + explain <em>why</em> this caused the outcome</span>
          </div>
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 2 &bull; Reason 2</strong>
            <span>Second distinct factor + specific dates/names + direct causal link back to stem</span>
          </div>
          <div style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 6.2pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 3 &bull; Own Knowledge</strong>
            <span>Third independent factor beyond the 2 stimulus bullets (capped at 6/12 without)</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.2pt; color: #000000; line-height: 1.15;">
          <strong>Bridge From Left Page:</strong> Draw evidence from Stages 1–5 &bull; <strong>Analytical Connectives:</strong> <em>Consequently... &bull; Furthermore... &bull; This directly meant that...</em>
        </div>`;

  const stimulusHtml =
    Array.isArray(rx.stimulus) && rx.stimulus.length >= 2
      ? `
        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2px 6px; margin-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.6pt; line-height: 1.15; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(rx.stimulus[0])} &bull; ${esc(rx.stimulus[1])} &mdash; <em>You must also use information of your own.</em>
        </div>`
      : '';

  const totalRectoMarks = 4 + rx.marks;
  const totalRectoMins = rx.marks === 16 ? 29 : 23;

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; 5-Stage Chronological Spine
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5.5px; border-radius: 2px; background: #f4f4f5;">
              Textbook ${cfg.textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14;">
            ${esc(cfg.inquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 600; color: #000000; line-height: 1.14;">
            ${esc(cfg.subTitle)}
          </div>
        </div>
        ${renderVersoLessonQr({
          unitId: 'henry_viii_ministers',
          lessonId: cfg.lessonId,
          hubUrl: lessonUrl,
          label: 'Audio &bull; Quiz',
          sizeMm: 13.5,
        })}
      </div>

      <div class="spine-notes-container" style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 3px;">
        ${stagesHtml}
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Stage Notes</span>
          <span>10 Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 5px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; Edexcel Paper 2 (Option B3 / 1HI0/B3) Exam Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 800; text-transform: uppercase;">
          ${totalRectoMarks} Marks Total &bull; ${totalRectoMins} Minutes
        </span>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">
            Question 4(a) &bull; Describe Two Features (5 mins &bull; 2 &times; 2m)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 800; color: #000000; line-height: 1.16; margin-bottom: 2px;">
          ${formatMarksNowrap(esc(cfg.q1.question))}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; color: #000000; margin-bottom: 1px; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
          <strong>Method:</strong> Identify a valid feature (1m) + add 1 sentence of specific factual detail (1m) for BOTH Feature 1 and Feature 2.
        </div>
        <div class="task-line" style="height: 8.5mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800;">Feature 1:</div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800;">Feature 2:</div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 2.5px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">
              ${rx.tariff}
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${rx.marks}
            </span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.6pt; font-weight: 800; color: #000000; line-height: 1.16;">
            ${formatMarksNowrap(esc(rx.stem))}
          </div>
          ${stimulusHtml}
        </div>
        ${methodStripHtml}
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderCentrefoldTimeline(booklet, leftPageNum = 8, rightPageNum = 9, totalPages = 16) {
  const cf = booklet.centrefold;
  const timelineQrSvg = generateQrSvg(cf.qrUrl);

  const renderNodes = (boxes) =>
    boxes
      .map(
        (b) => `
        <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 6px 0;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%;">
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              &#9666; ${esc(b.leftCue)}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4px 9px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
              <span style="background: #ffffff; color: #000000; padding: 1px 5px; border-radius: 10px; font-size: 6.1pt; font-weight: 900;">${esc(b.date)}</span>
              <span style="color: #ffffff;">${esc(b.title)}</span>
              <span style="font-size: 5.9pt; font-weight: 700; color: #ffffff;">(${esc(b.kt)})</span>
            </div>
            <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              ${esc(b.rightCue)} &#9656;
            </div>
          </div>
        </div>`,
      )
      .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            Centrefold Spread &bull; Part 1
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            ${esc(cf.subtitle)}
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          ${esc(cf.titleLeft)}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.8pt; color: #000000; line-height: 1.2;">
          <strong>REVISION MIND-MAP CANVAS (pp. 8–9):</strong> At the end of each lesson, use the app&rsquo;s <em>Consolidate Station</em> to retrieve your keywords and branch out your mind-map across the open page (Causes, Leaders &amp; Key Details to the left &bull; Direct Consequences to the right).
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(cf.leftBoxes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Specification Spine Continues Across Centrefold (Page 9) &#10132;
        </span>
      </div>
      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
              Centrefold Spread &bull; Part 2
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Interactive Hub QR &rarr;
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            ${esc(cf.titleRight)}
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.8pt; color: #000000; line-height: 1.2;">
            <strong>CHECK &amp; REVISE:</strong> Rehearse your chronological chains across both centrefold pages before sitting the closed-book Mini-Mock on Pages 14–15.
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">
            ${timelineQrSvg}
          </div>
          <span style="font-family: 'Inter', sans-serif; font-size: 4.8pt; font-weight: 900; text-transform: uppercase; margin-top: 1px; white-space: nowrap;">Course Hub</span>
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 6px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 15px; bottom: 15px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(cf.rightBoxes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; color: #000000; text-transform: uppercase;">
          Key Topic ${booklet.keyTopicNum} Chronological Spine Complete &#10132;
        </span>
      </div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderWorkoutSpread(booklet, totalPages = 16) {
  const wk = booklet.workout;
  const seqRowsHtml = wk.chronologyItems
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #000000;">
        <td style="width: 9mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; border-right: 1px solid #000000; padding: 3px 2px;">${item.letter}</td>
        <td style="padding: 3px 6px; font-family: 'Georgia', serif; font-size: 7.4pt; line-height: 1.15; border-right: 1px solid #000000;">${esc(item.event)}</td>
        <td style="width: 22mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;"><div style="border-bottom: 1.2px solid #000000; height: 13px; width: 100%;"></div></td>
        <td style="width: 16mm; text-align: center; padding: 2px 3px;"><span style="display: inline-block; width: 18px; height: 16px; border: 1.3px solid #000000; border-radius: 2px;"></span></td>
      </tr>`,
    )
    .join('\n');

  const matrixRowsHtml = wk.causeConsequenceRows
    .map(
      (row) => `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 3px 6px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex-shrink: 0; margin-bottom: 1px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; color: #000000;">${esc(row.cause)}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-style: italic; color: #000000;">${esc(row.prompt)}</div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-12" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">${esc(wk.kicker)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${esc(wk.titleLeft)}</h2>
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 4px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A–H in Chronological Order (1 = Earliest, 8 = Latest) &amp; Write the Month/Year</span>
          <span>[8 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.1pt; text-transform: uppercase;">
              <th style="padding: 2px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 2px 6px; text-align: left; border-right: 1px solid #ffffff;">${esc(wk.specColLabel)}</th>
              <th style="padding: 2px; border-right: 1px solid #ffffff;">Month / Year</th>
              <th style="padding: 2px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Cause &rarr; Direct Historical Consequence Chain</span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900;">[4 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 2px;">${matrixRowsHtml}</div>
      ${renderClassicFooter(12, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-13" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Key Topic ${booklet.keyTopicNum} Exam Workout &bull; Q4(a) Two-Features Practice</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">8 Marks Total &bull; 10 Minutes</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.2pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${esc(wk.titleRight)}</h2>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 6px; margin-bottom: 3px;">
        ${[wk.drill1, wk.drill2]
          .map(
            (dr, idx) => `
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">Q4(a) Two-Features Drill ${idx + 1} (5 mins)</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.9pt; font-weight: 800; color: #000000; line-height: 1.2; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(dr.question))}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.4pt; color: #000000; border-top: 0.8px dashed #000000; padding-top: 2px; margin-bottom: 2px; flex-shrink: 0;">
            <strong>Checklist:</strong> &#9633; Feature 1 stated + specific detail (2m) &nbsp;&bull;&nbsp; &#9633; Feature 2 stated + specific detail (2m)
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>`,
          )
          .join('\n')}
      </div>
      ${renderClassicFooter(13, booklet, totalPages)}
    </div>
  </div>`;
}

function renderColdMiniMockSpread(booklet, leftPageNum = 14, rightPageNum = 15, totalPages = 16) {
  const mm = booklet.miniMock;
  const stimulusBoxHtml =
    Array.isArray(mm.q4b.stimulus) && mm.q4b.stimulus.length >= 2
      ? `
        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 3px 7px; margin-top: 3px; font-family: 'Inter', sans-serif; font-size: 6.9pt; line-height: 1.2; color: #000000;">
          <strong>You may use the following in your answer:</strong>
          <div style="margin: 1.5px 0 1.5px 6px;">&bull; ${esc(mm.q4b.stimulus[0])}<br>&bull; ${esc(mm.q4b.stimulus[1])}</div>
          <em>You must also use information of your own.</em>
        </div>`
      : '';

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.8px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 5px; background: #f4f4f5; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">End-of-Topic Mini-Mock &bull; Closed Book</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">23 Minutes &bull; Total Score (pp. ${leftPageNum}–${rightPageNum}): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 16</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.4pt; font-weight: 900;">${esc(mm.title)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 700; white-space: nowrap;">Answer BOTH 4(a) (p. ${leftPageNum}) and 4(b) (p. ${rightPageNum}) without notes.</span>
        </div>
      </div>
      <div style="margin-bottom: 4px; flex-shrink: 0;">
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 900; color: #000000; line-height: 1.2;"><strong>4(a)</strong> &nbsp;${formatMarksNowrap(esc(mm.q4a.stem))}</div>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 6px; margin-bottom: 3px;">
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">Feature 1 (Identify feature + supporting historical detail):</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase;">Feature 2 (Identify second feature + supporting historical detail):</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 2</span>
          </div>
          <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
        </div>
      </div>
      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.5px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">${mm.q4b.tariff} &bull; Unscaffolded Exam Practice (18 mins)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900; color: #000000; line-height: 1.2;"><strong>4(b)</strong> &nbsp;${formatMarksNowrap(esc(mm.q4b.stem))}</div>
        ${stimulusBoxHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 4px 0;"></div>
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 700;">Record your total (/16) on the Back Cover (Page ${totalPages})</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Strength (WWW):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Target / Missing Spec Detail to Add (EBI):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="border-bottom: 1.1px solid #000000; height: 6.2mm;"></div>
      </div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function buildBookletConfig(ktKey) {
  const freshUnitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'henry_viii_ministers.json'), 'utf8'));
  const meta = KT_METADATA[ktKey];
  const lessons = meta.lessonIndices.map((lIdx, idxInKt) =>
    buildLessonConfig(freshUnitData.lessons[lIdx], lIdx, idxInKt, meta.keyTopicNum),
  );
  return { ...meta, lessons };
}

function buildBookletHtml(ktKey) {
  const booklet = buildBookletConfig(ktKey);
  const { lessons } = booklet;
  const coverDiskPath = path.join(ROOT, 'public', booklet.cover.imgRel.replace(/^\//, ''));
  const coverB64 = `data:${booklet.cover.mime};base64,${fs.readFileSync(coverDiskPath).toString('base64')}`;

  const backCoverRows = [
    ...lessons.map((l, idx) => ({
      num: idx + 1,
      code: l.code,
      pages: l.pages,
      title: l.subTitle,
      enquiryQuestion: l.inquiryQuestion,
      qrUrl: `${HUB_BASE}/?view=lessons&unit=henry_viii_ministers&lesson=${l.lessonId}`,
      doNowMarks: 10,
      q1aMarks: 4,
      extType: l.extended.extType,
      extLabel: l.extended.extLabel,
      extMarks: l.extended.marks,
    })),
    {
      isWorkout: true,
      code: `KT ${booklet.keyTopicNum}.W`,
      pages: 'pp. 12–13',
      title: 'Chronology, Causation & Q4(a) Two-Features Workout',
      enquiryQuestion: '8-event chronological order, 4-row cause-to-consequence matrix & two 4-mark Q4(a) feature drills.',
      wCol1Label: 'Chronology',
      wCol1Marks: 8,
      wCol2Label: 'Causal',
      wCol2Marks: 4,
      wCol3Label: '2×Q4(a)',
      wCol3Marks: 8,
    },
  ];

  const savedEeeSpec = UNIT_SPEC_MAP.eee;
  let frontCoverHtml = '';
  let backCoverHtml = '';
  try {
    delete UNIT_SPEC_MAP.eee;
    frontCoverHtml = adaptEeeCoverHtmlToB3(
      renderStandardFrontCover({
        unitId: 'eee',
        keyTopicNum: booklet.keyTopicNum,
        dateRange: booklet.dateRange,
        title: booklet.title,
        subtitle: booklet.subtitle,
        specBox: buildB3SpecBox(booklet.keyTopicNum),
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
          hingeQuestion: booklet.cover.hingeQuestion,
          hubUrl: booklet.cover.hubUrl,
        },
        footerQuip: `${booklet.runningFooterLeft} • ${booklet.runningFooterRight}`,
        totalPageCount: 16,
        renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
      }),
    );

    backCoverHtml = adaptEeeCoverHtmlToB3(
      renderStandardBackCover({
        unitId: 'eee',
        keyTopicNum: booklet.keyTopicNum,
        enquiries: backCoverRows,
        footerQuip: booklet.runningFooterLeft,
        totalPageCount: 16,
        renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
      }),
    );
  } finally {
    if (savedEeeSpec !== undefined) UNIT_SPEC_MAP.eee = savedEeeSpec;
  }

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Henry VIII &amp; his Ministers (${booklet.dateRange}) — Key Topic ${booklet.keyTopicNum} Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
</head>
<body>
`;

  html += frontCoverHtml;
  html += renderLessonSpread(lessons[0], 2, 3, booklet, 16);
  html += renderLessonSpread(lessons[1], 4, 5, booklet, 16);
  html += renderLessonSpread(lessons[2], 6, 7, booklet, 16);
  html += renderCentrefoldTimeline(booklet, 8, 9, 16);
  html += renderLessonSpread(lessons[3], 10, 11, booklet, 16);
  html += renderWorkoutSpread(booklet, 16);
  html += renderColdMiniMockSpread(booklet, 14, 15, 16);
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
        el.innerHTML = Array(count)
          .fill('<div class="task-line" style="height: ' + lineHMm + 'mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>')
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
  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const compiledPdfs = [];
  const combinedBodyChunks = [];
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  try {
    for (const ktKey of ['KT1', 'KT2', 'KT3']) {
      const html = buildBookletHtml(ktKey);
      const pubHtml = path.join(ROOT, 'public', 'units', 'henry_viii_ministers', `pupil_workbook_${ktKey}.html`);
      const srcHtml = path.join(ROOT, 'units', 'henry_viii_ministers', `pupil_workbook_${ktKey}.html`);
      fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
      fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(srcHtml, html, 'utf8');

      const bodyInner = (html.match(/<body>([\s\S]*?)<script>/) || [])[1] || '';
      combinedBodyChunks.push(bodyInner);

      const page = await browser.newPage();
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => {
        if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      });

      const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
      execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `henry_viii_ministers_pupil_workbook_${ktKey}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });

      await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
      const pagesToShot = ktKey === 'KT1' ? [1, 2, 3, 5, 8, 9, 12, 13, 14, 15, 16] : [1, 2, 3];
      for (const pNum of pagesToShot) {
        const el = await page.$('#page-' + pNum);
        if (el) {
          await el.screenshot({
            path: path.join(SCRATCH_PREVIEWS, `wb_${ktKey.toLowerCase()}_p${String(pNum).padStart(2, '0')}.png`),
          });
        }
      }
      await page.close();

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== 16) {
        throw new Error(`❌ Skia Spillover on ${ktKey}: got ${parsed.numpages} pages (expected 16)!`);
      }
      compiledPdfs.push(pdfPath);
      console.log(`✅ Compiled & Verified ${ktKey}: 16/16 pages, 0px overflow -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  const mergedPdf = await PDFDocument.create();
  for (const p of compiledPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedPdf.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedPdf.addPage(pg));
  }
  const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'henry_viii_ministers_pupil_workbook_master.pdf');
  const masterBytes = await mergedPdf.save();
  fs.writeFileSync(masterPdfPath, masterBytes);
  fs.writeFileSync(path.join(ROOT, 'public', 'pdfs', 'henry_viii_ministers_pupil_workbook.pdf'), masterBytes);
  const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
  if (masterParsed.numpages !== 48) {
    throw new Error(`❌ Master Workbook expected 48 pages, got ${masterParsed.numpages}`);
  }

  const kt1Sample = fs.readFileSync(path.join(ROOT, 'public', 'units', 'henry_viii_ministers', 'pupil_workbook_KT1.html'), 'utf8');
  const headPart = kt1Sample.split('<body>')[0];
  const tailPart = '  <script>' + kt1Sample.split('<script>')[1];
  const masterHtml = `${headPart}<body>\n${combinedBodyChunks.join('\n')}\n${tailPart}`;
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'henry_viii_ministers', 'pupil_workbook.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'units', 'henry_viii_ministers', 'pupil_workbook.html'), masterHtml, 'utf8');

  console.log(`✅ Merged & Verified Master Pupil Workbook: ${masterParsed.numpages}/48 pages -> ${masterPdfPath}`);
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
