/**
 * scripts/render_migrants_britain_workbooks.cjs
 *
 * Compiles the FIVE 16-Page (4 folded A3 sheets) Golden-Template Pupil Workbooks AND
 * the 80-Page Combined Master Workbook for Pearson Edexcel GCSE (9–1) History
 * Paper 1 Option 13 (1HI0/13): Migrants in Britain, c800–present & Notting Hill, c1948–c1970:
 *
 *  1. `migrants_britain_pupil_workbook_medieval.pdf`      (16p — KT1: c800–c1500, Section B)
 *  2. `migrants_britain_pupil_workbook_early_modern.pdf`  (16p — KT2: c1500–c1700, Section B)
 *  3. `migrants_britain_pupil_workbook_18th_19th.pdf`     (16p — KT3: c1700–c1900, Section B)
 *  4. `migrants_britain_pupil_workbook_modern.pdf`        (16p — KT4: c1900–present, Section B)
 *  5. `migrants_britain_pupil_workbook_notting_hill.pdf`  (16p — KT5: Notting Hill c1948–c1970, Section A)
 *  + `migrants_britain_pupil_workbook.pdf` / `_master.pdf` (80p combined, < 25 MiB)
 *
 * Enforces:
 *  - Multi-Perspective Archival Covers across all 5 booklets (zero lone imperial general, zero "Hinge" labels)
 *  - Authentic Paper 1 Option 13 Tariffs:
 *      * Section B (Eras 1–4): Q3 Similarity/Difference (4m) + Q4 Explain Why (12m) / Q5 How Far Agree (16m + 4 SPaG)
 *      * Section A (Era 5 Notting Hill): Q1(a)/(b) Two Features (4m) + Q2(a) Source Utility w/ Sources A & B (8m) + Q2(b) 4-Row Follow-Up Table (4m)
 *  - Uniform 8.5mm handwriting line pitch across Verso & Recto
 *  - Stage 1 Worked Historian Shorthand Example on Medieval Enquiry 1 (Page 2) ONLY
 *  - Pure #000000 monochrome interior (Pages 2–15) + 0px overflow + exact 16-page Skia gate
 *  - Zero edits to shared Hub files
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
const SPEC_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'paper1_13_migrants_britain.json'), 'utf8'),
);

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanQuestionStem(q) {
  return String(q || '')
    .replace(/^(?:\d+(?:\([a-c]\))?(?:\((?:i|ii)\))?\.?\s*)/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*4\s*marks?\s*SPaG)?\]\s*$/i, '')
    .trim();
}

const RAW_LESSON_VOCAB_10 = {
  0: ['Lindisfarne 793', 'Great Heathen Army', 'Danelaw', 'Danegeld', 'St Brice’s Day', 'King Cnut', '1066 Conquest', 'Feudalism', 'Flemish mercenaries', 'Breton lords'],
  1: ['Rouen Jews', 'Royal chattels', 'Usury', 'Aaron of Lincoln', 'Licoricia', '1337 Invitation', 'John Kempe', 'Broadcloth', 'Lombard bankers', 'Hanseatic Steelyard'],
  2: ['1190 York Massacre', 'Statute of Jewry', '1290 Expulsion', '1381 Flemish killings', 'Letters of Denization', '1440 Alien Subsidy', 'Old Norse words', 'Witan / Law', 'Weaving guilds', 'Black Death 1348'],
  3: ['Jorvik 866', 'Coppergate', 'River Ouse & Foss', 'Amber & jet', 'Silver pennies', 'Torksey winter camp', 'Anglo-Scandinavian', 'Parish churches', '954 Eric Bloodaxe', 'St Mary Castlegate'],
  4: ['Reformation', '1550 Stranger Church', 'Duke of Alba', 'Huguenots', 'John Blanke', 'Jacques Francis', 'Reasonable Blackman', 'East India Co.', 'Royal African Co.', '1656 Readmission'],
  5: ['Evil May Day 1517', 'Egyptians Acts', 'Gypsies / Romani', 'Letters Patent', 'Statute of Artificers', 'Cornelius Vermuyden', 'Fenland drainage', 'Creechurch Lane', '1689 Toleration', 'Poor relief chests'],
  6: ['Sandwich 1561', 'River Wantsum', 'New draperies', 'Bays and says', 'Market gardening', 'St Clement’s Church', 'Canterbury 1575', 'Cathedral crypt', 'Silk & bombazine', 'Walloon consistory'],
  7: ['1685 Fontainebleau', 'Dragonnades', '£40,000 Royal Brief', 'Spitalfields', 'Master silk weavers', 'James Houblon', 'Henri Portal', 'French Hospital', 'Watchmaking', 'Soho & Wandsworth'],
  8: ['Industrial Revolution', '1845–52 Great Famine', 'Irish navvies', 'Somerset Case 1772', '1807 & 1833 Acts', 'Lascars', 'Ayahs', '1881 Pogroms', 'Pale of Settlement', 'Open borders'],
  9: ['Olaudah Equiano', 'Ignatius Sancho', 'Mary Seacole', 'Orientalism', 'Strangers’ Home', 'Ayahs’ Home Hackney', 'Karl Marx', 'Clerkenwell Italians', 'German scholars', 'Punch stereotypes'],
  10: ['Albert Dock', 'Coffin ships 1847', 'Scotland Road', 'Cellar dwellings', 'Casual dockers', 'Irish typhus', 'Orange–Green riots', 'Dr William Duncan', 'Pitt St Chinatown', 'Black Atlantic sailors'],
  11: ['Whitechapel', 'Spitalfields', 'Subdividing tailoring', 'Rothschild Buildings', 'Jewish Free School', 'Board of Guardians', 'Yiddish theatre', 'Charles Booth', 'British Brothers’ League', 'Stepney 1902'],
  12: ['1905 Aliens Act', 'Belgian refugees', 'Enemy internment', '1919 Port riots', 'Kindertransport', 'Polish Resettlement', '1948 Nationality Act', 'HMT Empire Windrush', '1962–71 Acts', '2004 EU A8 wave'],
  13: ['1936 Cable Street', 'NHS recruitment', 'London Transport', 'Colour bar', '1965 Race Relations', '1968 & 1976 Acts', 'Rivers of Blood 1968', 'National Front', 'Grunwick 1976–78', 'Jayaben Desai'],
  14: ['St Pauls Bristol', 'Bristol Omnibus Co.', 'Tilling Group', 'TGWU union', 'Roy Hackett', 'Owen Henry', 'Paul Stephenson', 'Guy Bailey', 'Learie Constantine', '28 August 1963'],
  15: ['Highfields', 'Hosiery & footwear', 'Idi Amin 1972', '90-day expulsion', 'Mercury warning ad', 'Uganda Board', 'Belgrave Road', 'Golden Mile', 'Diwali celebrations', 'Plural city'],
  16: ['HMOs', 'Colville & Golborne', '5-year council rule', '1957 Rent Act', 'Peter Rachman', 'Furnished loophole', 'Rent Tribunal', 'Bruce Kenrick', '1963 NHHT', 'Portobello Road'],
  17: ['All Saints Road', 'Pardner (sou-sou)', 'Banker & hand', 'Shebeens', 'Count Suckle', 'Calypso & ska', 'Saltfish & yams', 'Mangrove No. 8', 'Domino clubs', 'Westbourne Park'],
  18: ['Teddy Boys', 'Bramley Road', 'Aug–Sept 1958 Riots', 'Justice Salmon', '4-year sentences', 'Kelso Cochrane', '17 May 1959', 'Kensal Green', 'Oswald Mosley UM', '1959 Election'],
  19: ['Claudia Jones', 'West Indian Gazette', 'St Pancras 1959', 'Rhaune Laslett 1966', 'Russell Henderson', 'Frank Crichlow', 'British Black Panthers', '9 Aug 1970 March', 'Mangrove Nine', '55-day Old Bailey'],
};

const SHUFFLE_ORDER = [4, 1, 8, 2, 6, 0, 9, 3, 7, 5];

function getShuffledVocab10(globalIdx) {
  const raw = RAW_LESSON_VOCAB_10[globalIdx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

function buildOption13SpecBox(ktNum) {
  const sec = SPEC_JSON.sections.find((s) => Number(s.keyTopicNumber) === Number(ktNum));
  const label = ktNum === 5 ? 'Section A Historic Environment' : `Section B • Key Topic ${ktNum}`;
  return {
    title: `Pearson Edexcel GCSE (1HI0/13) Checklist • ${label}`,
    subtopics: (sec ? sec.topics : []).map((t) => ({
      title: t.title,
      items: t.points.map((p) => (p.length > 105 ? p.slice(0, 102).replace(/\s+\S*$/, '') + '…' : p)),
    })),
  };
}

function adaptCoverHtmlToOption13(rawHtml, isHistoricEnv) {
  let out = rawHtml
    .replace(/Early Elizabethan England,\s*1558[–-]88/g, 'Migrants in Britain, c800–present &amp; Notting Hill')
    .replace(/Paper 2:\s*British Depth Study\s*&bull;\s*Option B4 \(1HI0\/B4\)/gi, 'Paper 1: Thematic &amp; Historic Environment &bull; Option 13 (1HI0/13)')
    .replace(/Paper 2/g, 'Paper 1')
    .replace(/Option B4 \(1HI0\/B4\)/g, 'Option 13 (1HI0/13)')
    .replace(/Hinge Question/gi, 'Class Discussion')
    .replace(/Diagnostic Hinge/gi, 'Class Discussion')
    .replace(/unit=eee/g, 'unit=migrants_britain');

  if (isHistoricEnv) {
    out = out
      .replace(
        /<!-- 5\. Paper 1 Option 13 \(1HI0\/13\) Exam Question Guide Strip -->[\s\S]*?(?=\s*<!-- 6\.)/,
        `<!-- 5. Paper 1 Section A (1HI0/13) Exam Question Guide Strip -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; flex-shrink: 0;">
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #0284c7; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q1 &bull; Two Features</strong>
            <span style="font-size: 6.0pt; font-weight: 900; background: #e0f2fe; color: #0369a1; padding: 0.5px 4px; border-radius: 2px;">4m (2&times;2m)</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.05pt; color: #334155; line-height: 1.17;">
            Two separate 2-mark Notting Hill features (1a &amp; 1b). Identify a valid feature (1m) + 1 sentence of specific W11 detail (1m) (5 mins).
          </div>
        </div>
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #0f766e; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q2(a) &bull; Source Utility</strong>
            <span style="font-size: 6.0pt; font-weight: 900; background: #ccfbf1; color: #0f766e; padding: 0.5px 4px; border-radius: 2px;">8 Marks</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.05pt; color: #334155; line-height: 1.17;">
            Evaluate <strong>BOTH</strong> Sources A &amp; B for the specific enquiry using Content + W11 Own Knowledge + Provenance (NOP) (13 mins).
          </div>
        </div>
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #b91c1c; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q2(b) &bull; Source Follow-Up</strong>
            <span style="font-size: 6.0pt; font-weight: 900; background: #fee2e2; color: #b91c1c; padding: 0.5px 4px; border-radius: 2px;">4 Marks</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.05pt; color: #334155; line-height: 1.17;">
            4 linked steps: Quote Detail &rarr; Focused Question &rarr; Specific W11 Archive (never &lsquo;books&rsquo;) &rarr; Exact Evidence Gained (7 mins).
          </div>
        </div>
      </div>`,
      )
      .replace(/Q1<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/2\)<\/span>/g, 'Q1<span style="font-size: 5.7pt; color: #cbd5e1;">(/4)</span>')
      .replace(/Q2 \/ Q3<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/12&bull;16\)<\/span>/g, 'Q2a+2b<span style="font-size: 5.7pt; color: #cbd5e1;">(/12)</span>')
      .replace(/>Q1 Feat</g, '>Q1 Feat<');
  } else {
    out = out
      .replace(
        /<!-- 5\. Paper 1 Option 13 \(1HI0\/13\) Exam Question Guide Strip -->[\s\S]*?(?=\s*<!-- 6\.)/,
        `<!-- 5. Paper 1 Section B (1HI0/13) Exam Question Guide Strip -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; flex-shrink: 0;">
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #0284c7; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q3 &bull; Similarity / Diff</strong>
            <span style="font-size: 6.0pt; font-weight: 900; background: #e0f2fe; color: #0369a1; padding: 0.5px 4px; border-radius: 2px;">4 Marks</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.05pt; color: #334155; line-height: 1.17;">
            State ONE clear shared or contrasting category (1–2m), then prove it with specific named detail from <strong>BOTH eras</strong> (3–4m) (5 mins).
          </div>
        </div>
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #0f766e; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q4 &bull; Explain Why</strong>
            <span style="font-size: 6.0pt; font-weight: 900; background: #ccfbf1; color: #0f766e; padding: 0.5px 4px; border-radius: 2px;">12 Marks</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.05pt; color: #334155; line-height: 1.17;">
            3 PEEL causation paragraphs explaining <em>why</em>. Include independent own knowledge beyond the 2 stimulus bullets (18 mins).
          </div>
        </div>
        <div style="border: 1.2px solid #0f172a; border-top: 2.5px solid #b91c1c; border-radius: 3px; padding: 3px 6px; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
            <strong style="font-size: 6.5pt; color: #0f172a; text-transform: uppercase;">Q5 / Q6 &bull; How Far Agree</strong>
            <span style="font-size: 6.0pt; font-weight: 900; background: #fee2e2; color: #b91c1c; padding: 0.5px 4px; border-radius: 2px;">16+4 SPaG</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.05pt; color: #334155; line-height: 1.17;">
            Choose Q5 OR Q6 (20m total). Weigh stated factor vs rival factors across the whole period + criteria verdict (30 mins).
          </div>
        </div>
      </div>`,
      )
      .replace(/Q1<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/2\)<\/span>/g, 'Q3<span style="font-size: 5.7pt; color: #cbd5e1;">(/4)</span>')
      .replace(/Q2 \/ Q3<span style="font-size: 5\.7pt; color: #cbd5e1;">\(\/12&bull;16\)<\/span>/g, 'Q4 / Q5<span style="font-size: 5.7pt; color: #cbd5e1;">(/12&bull;20)</span>')
      .replace(/>Q1 Feat</g, '>Q3 Comp<');
  }
  return out;
}

function buildLessonConfig(lesson, globalIdx, idxInKt, ktNum) {
  const code = `KT ${ktNum}.${idxInKt + 1}`;
  const pages = idxInKt === 3 ? 'pp. 10–11' : `pp. ${2 + idxInKt * 2}–${3 + idxInKt * 2}`;
  const startTbPage = 4 + idxInKt * 2;
  const textbookPages = `pp. ${startTbPage}–${startTbPage + 1}`;
  const subTitle = lesson.title
    .replace(/^(?:KT|Key Topic)\s*\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?\s*:?\s*/i, '')
    .trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];

  const stages = lesson.workbook_stages.map((st, sIdx) => ({
    step: sIdx + 1,
    date: st.date || st.dates || '',
    theme: st.theme || '',
    questionHeading: st.questionHeading || st.question,
  }));

  if (ktNum === 5) {
    const q1 = qs.find((q) => q.type === 'features_4m' || q.marks === 4) || {};
    const q2a = qs.find((q) => q.type === 'utility_8m' || q.marks === 8) || {};
    const q2b = qs.find((q) => q.type === 'followup_4m') || qs[2] || {};
    const feats = q1.features || [];
    return {
      isHistoricEnv: true,
      code,
      pages,
      lessonId: lesson.id,
      inquiryQuestion: lesson.enquiry || lesson.enquiry_question,
      subTitle,
      textbookPages,
      spineMode: lesson.spine_mode || 'chronological',
      stages,
      vocabBank: getShuffledVocab10(globalIdx),
      nh: {
        q1Question: cleanQuestionStem(q1.question || ''),
        featAName: feats[0] ? feats[0].name : 'Feature 1',
        featAAns: feats[0] ? feats[0].answer : '',
        featBName: feats[1] ? feats[1].name : 'Feature 2',
        featBAns: feats[1] ? feats[1].answer : '',
        q1Wagoll: q1.model || '',
        q2aStem: `${cleanQuestionStem(q2a.question || '')} [8 marks]`,
        sources: (q2a.sources || []).map((s) => ({
          letter: s.letter || 'A',
          title: s.title || '',
          text: stripTags(s.text || s.content || ''),
        })),
        q2aWagoll: q2a.model || '',
        q2bStem: `${cleanQuestionStem(q2b.question || '')} [4 marks]`,
        q2bWagoll: q2b.model || '',
        sourceLetter: /Source B/i.test(q2b.question || '') ? 'B' : 'A',
      },
      extended: {
        extType: 'Q2',
        extLabel: 'Q2a+2b',
        marks: 12,
      },
    };
  }

  const q3 = qs.find((q) => q.marks === 4 || /similarity|difference/i.test(q.type || '')) || {};
  const q4 = qs.find((q) => q.marks === 12 || /explain/i.test(q.type || '')) || null;
  const q5 = qs.find((q) => q.marks === 16 || /evaluative/i.test(q.type || '')) || null;
  const chosenExt = q5 || q4 || {};
  const isEval = Boolean(q5);

  return {
    isHistoricEnv: false,
    code,
    pages,
    lessonId: lesson.id,
    inquiryQuestion: lesson.enquiry || lesson.enquiry_question,
    subTitle,
    textbookPages,
    spineMode: lesson.spine_mode || 'chronological',
    stages,
    vocabBank: getShuffledVocab10(globalIdx),
    q3: {
      isDifference: /different/i.test(q3.question || ''),
      question: `${cleanQuestionStem(q3.question || '')} [4 marks]`,
      wagoll: q3.model || '',
    },
    extended: isEval
      ? {
          type: 'evaluative_16',
          marks: 20,
          extType: 'Q3',
          extLabel: 'Q5 Agree',
          tariff: 'Question 5 &bull; How Far Do You Agree? (25 mins &bull; 16m + 4 SPaG)',
          stem: `${cleanQuestionStem(chosenExt.question)} [16 marks + 4 marks SPaG]`,
          stimulus: chosenExt.stimulus || chosenExt.bullet_points || [],
          wagoll: chosenExt.model || '',
        }
      : {
          type: 'explain_12',
          marks: 12,
          extType: 'Q2',
          extLabel: 'Q4 Why',
          tariff: 'Question 4 &bull; Explain Why (18 mins &bull; 12 Marks)',
          stem: `${cleanQuestionStem(chosenExt.question)} [12 marks]`,
          stimulus: chosenExt.stimulus || chosenExt.bullet_points || [],
          wagoll: chosenExt.model || '',
        },
  };
}

const ERA_METADATA = {
  medieval: {
    id: 'medieval',
    keyTopicNum: 1,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c800–c1500',
    title: 'Migration in Medieval England, c800–c1500',
    subtitle: 'Vikings, Normans, Jewish Communities, Flemish Weavers, Lombards, Hanseatic Merchants & Viking York',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/13) • Migrants in Britain, c800–present',
    runningFooterRight: 'Key Topic 1: Migration in Medieval England, c800–c1500',
    lessonIndices: [0, 1, 2, 3],
    cover: {
      imgRel: '/images/migrants_britain/l04_b1_york_coppergate_helmet.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 60,
      alt: 'Eighth-century Coppergate Helmet excavated among Anglo-Scandinavian craft workshops in York (Jorvik), York Castle Museum',
      photographer: 'York Archaeological Trust / York Castle Museum',
      date: 'c750–775 (excavated 1982 at Coppergate, York)',
      repository: 'York Castle Museum (CC BY-SA)',
      title: 'Coppergate & Viking Jorvik: Craft, Conquest & Trade in Medieval England',
      caption: 'Uncovered amid waterlogged timber workshops at Coppergate in York, the Anglian helmet and surrounding tenth-century Scandinavian finds reveal how Viking conquerors turned Eoforwic into bustling Jorvik—a cosmopolitan craft and North Sea trading metropolis.',
      clues: [
        'Waterlogged Coppergate tenements preserved iron dies for St Peter silver pennies, Baltic amber, and antler combs.',
        'Shows how Scandinavian warriors settled alongside English artisans, giving Yorkshire -by and -thorpe place names.',
        'Contrasts Viking armed conquest with later royal invitations to Jewish lenders (1070) and Flemish weavers (1337).',
      ],
      hingeQuestion: 'Why were some medieval migrant groups welcomed with royal charters while others faced heavy taxes, violence, or the 1290 Expulsion?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=lesson_1`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 1 MASTER TIMELINE (c800–c1500)',
      titleLeft: 'Vikings, Danelaw, Norman Conquest & Royal Finance',
      titleRight: '1290 Expulsion, Flemish Weavers, Hanseatic League & Jorvik',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain`,
      leftBoxes: [
        { boxNum: 1, date: '793–878', title: 'Great Army & Danelaw', kt: 'KT 1.1', leftCue: '865 Overwintering for Land', rightCue: 'Treaty of Wedmore & Norse Law', teacherLeft: 'Shifting from coastal raids to settlement in 865, Danish armies seized fertile eastern farmland.', teacherRight: 'Alfred’s 878 treaty established the Danelaw with Scandinavian sokemen, -by villages, and Old Norse words.' },
        { boxNum: 2, date: '866–954', title: 'Viking York (Jorvik)', kt: 'KT 1.3', leftCue: 'Ouse/Foss Trade & Coppergate', rightCue: '10,000–15,000 Urban Boom', teacherLeft: 'Captured in Nov 866, Jorvik linked Dublin, Scandinavia, the Rhineland, and Samarkand silk/silver routes.', teacherRight: 'Coppergate street-front workshops boomed in iron, leather, glass, and coin minting alongside Christian churches.' },
        { boxNum: 3, date: '1066–1100', title: 'Normans & Rouen Jews', kt: 'KT 1.1', leftCue: 'Feudal Elite & Flemish Troops', rightCue: 'Invited Jewish Royal Lenders', teacherLeft: 'William I replaced Saxon lords with French barons and settled Flemish soldiers/weavers in Wales and shires.', teacherRight: 'Forbidden usury themselves, Christian kings invited Rouen Jews under royal charters to fund castles and abbeys.' },
        { boxNum: 4, date: '1190–1290', title: 'Pogroms to 1290 Expulsion', kt: 'KT 1.2', leftCue: 'York 1190, Tallages & 1275 Act', rightCue: 'Edward I Expels ~3,000 Jews', teacherLeft: 'Crusade-era massacres (York 1190), heavy tallages, and the 1275 Statute of Jewry impoverished Anglo-Jewry.', teacherRight: 'Turning to Italian Lombard bankers (Riccardi), Edward I issued Europe’s first state Edict of Expulsion in 1290.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1290s–1400s', title: 'Lombard Bankers', kt: 'KT 1.1', leftCue: 'Bardi, Peruzzi & Bills', rightCue: 'Lombard Street Finance', teacherLeft: 'Catholic merchant-bankers from Lucca and Florence lent to Edward I–III against English wool customs.', teacherRight: 'Gave London Lombard Street, double-entry bookkeeping, and £ sterling symbols while facing occasional defaults.' },
        { boxNum: 6, date: '1337–1370s', title: 'Edward III & Flemish Weavers', kt: 'KT 1.1/2', leftCue: 'John Kempe Royal Protection', rightCue: 'Raw Wool → Broadcloth Boom', teacherLeft: 'Edward III promised Low Countries weavers safe conduct, fair franchises, and marriage rights in 1337.', teacherRight: 'Transformed England from a raw-wool exporter into Europe’s premier producer of finished woollen broadcloth.' },
        { boxNum: 7, date: '1381 & 1440', title: 'Guild Hostility & Denization', kt: 'KT 1.2', leftCue: '1381 Peasants’ Revolt Murders', rightCue: 'Denization vs Alien Subsidies', teacherLeft: 'Resentful London weavers used the ‘bread and cheese’ shibboleth to kill dozens of Flemings in June 1381.', teacherRight: 'Wealthier artisans bought royal Letters of Denization while 1440 Alien Subsidies taxed foreign householders.' },
        { boxNum: 8, date: '1303–1474', title: 'Hanseatic Steelyard', kt: 'KT 1.1/2', leftCue: 'Baltic Timber, Furs & Wax', rightCue: '1474 Treaty of Utrecht', teacherLeft: 'German Hanseatic merchants ran a walled Thames enclave at the Steelyard with their own alderman and guildhall.', teacherRight: 'Backing Edward IV in 1471 secured sweeping customs privileges under the 1474 Treaty of Utrecht.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 1 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Medieval Migration, Jorvik & Royal Policy (865–1474)',
      specColLabel: 'Key Topic 1 Medieval Event (c800–c1500)',
      chronologyItems: [
        { letter: 'A', event: 'King Edward I issues the Edict of Expulsion banishing England’s remaining Jewish population', year: '1290', order: 5 },
        { letter: 'B', event: 'Viking Great Heathen Army captures York (Jorvik) and begins permanent eastern settlement', year: '865–866', order: 1 },
        { letter: 'C', event: 'Treaty of Utrecht confirms German Hanseatic merchants’ autonomous privileges at the London Steelyard', year: '1474', order: 8 },
        { letter: 'D', event: 'King Edward III invites Flemish master weaver John Kempe and Low Countries clothworkers', year: '1337', order: 6 },
        { letter: 'E', event: 'Duke William of Normandy conquers England and invites Jewish financiers from Rouen', year: '1066–70', order: 3 },
        { letter: 'F', event: 'Anti-Jewish rioters and indebted barons besiege York’s Jewish community inside Clifford’s Tower', year: '1190', order: 4 },
        { letter: 'G', event: 'King Alfred and Guthrum agree the Danelaw boundary across eastern and northern England', year: '878', order: 2 },
        { letter: 'H', event: 'Rebels in London murder dozens of Flemish weavers during the Peasants’ Revolt', year: '1381', order: 7 },
      ],
      causeConsequenceRows: [
        { cause: '1. Christian canon law forbids Christians from lending money at interest (usury) after 1066', prompt: 'Explain why Norman kings invited Jewish communities from Rouen and protected them as royal chattels:', answer: 'William I and Henry I needed liquid silver credit to build stone castles and cathedrals while taxing Jewish loans directly.' },
        { cause: '2. Henry III imposes crushing tallages and Italian Lombard bankers offer Edward I huge loans (1270s–90)', prompt: 'Explain the consequence for England’s Jewish population in 1275 and 1290:', answer: 'Impoverished Jews were barred from moneylending by the 1275 Statute of Jewry and expelled completely by Edward I in 1290.' },
        { cause: '3. Political unrest and guild strife disrupt cloth towns in Flanders while Edward III seeks higher customs (1337)', prompt: 'Explain how Flemish weavers transformed England’s medieval economy:', answer: 'Protected Flemish masters taught broadcloth weaving across East Anglia and the West Country, shifting exports from raw wool to cloth.' },
        { cause: '4. Scandinavian rulers connect Jorvik’s Ouse river wharves to North Sea and Baltic trade routes (866–954)', prompt: 'Explain how Viking rule reshaped York’s economy and urban layout:', answer: 'Planned street-front tenements like Coppergate boomed with specialist metal, amber, comb, and coin workshops.' },
      ],
      titleRight: 'Paper 1 Section B Question 3 Comparison Drills (4 + 4 = 8 Marks)',
      drill1: {
        question: 'Explain one way in which the reasons for Viking migration (c800–c1066) were similar to the reasons for Norman migration (1066–c1100). [4 marks]',
        wagoll: 'One clear similarity was the pursuit of wealth, landownership, and political power through armed military conquest. From 865 onward, Viking armies invaded Anglo-Saxon kingdoms to carve out fertile arable estates and tribute across the Danelaw and Jorvik. Similarly, in 1066 Duke William led Norman, Breton, and Flemish soldiers across the Channel to seize the English Crown and redistribute over 90 per cent of English estates as feudal fiefs.',
      },
      drill2: {
        question: 'Explain one way in which the experience of Jewish migrants in the thirteenth century was different from the experience of Lombard bankers in the fourteenth century. [4 marks]',
        wagoll: 'One major difference was their religious status and long-term treatment by the Crown. Thirteenth-century Jews were non-Christian ‘royal chattels’ forced to wear yellow/white tabulae badges, barred from moneylending in 1275, and expelled permanently in 1290. By contrast, fourteenth-century Italian Lombard bankers shared England’s Catholic faith, received royal customs collector posts, and settled permanently around Lombard Street through Letters of Denization.',
      },
    },
    miniMock: {
      title: 'Key Topic 1 Assessment: Migration in Medieval England, c800–c1500',
      q3: {
        stem: 'Explain one way in which the impact of Viking settlers on medieval England (c800–1066) was different from the impact of Flemish weavers in the fourteenth century. [4 marks]',
        wagoll: 'One major difference lay between transforming regional governance and everyday language versus revolutionising export manufacturing. Across the Danelaw (c800–1066), Viking settlers reshaped English law, county administration (ridings and wapentakes), and everyday speech—leaving over 1,000 Old Norse words such as ‘sky’ and ‘law’ plus hundreds of -by and -thorpe village names. By contrast, fourteenth-century Flemish weavers invited in 1337 primarily transformed urban craft production, shifting England from exporting raw fleeces to manufacturing finished woollen broadcloth.',
      },
      q4: {
        tariff: 'Question 4 &bull; Explain Why [12 Marks]',
        stem: 'Explain why York (Jorvik) grew into such an important centre of migration and trade under the Vikings (c866–954). [12 marks]',
        stimulus: ['rivers Ouse and Foss and North Sea trade', 'craft workshops at Coppergate'],
        wagoll: 'First, York’s strategic river geography at the confluence of the Ouse and Foss turned Jorvik into the natural maritime crossroads of the Viking world. Captured by the Great Heathen Army in November 866, deep tidal access via the Humber allowed shallow-draught Scandinavian knarr cargo ships to link Jorvik directly with Dublin, Norway, Denmark, Rhineland wine ports, Baltic amber coasts, and even Silk Road silver networks.<br><br>Second, intensive specialist craft production reorganised along planned street tenements such as Coppergate attracted skilled migrant and local artisans alike. Excavations reveal tightly packed timber workshops turning out iron knives, padlocks, double-sided deer-antler combs, turned wooden bowls, leather shoes, glass beads, and high-purity silver pennies struck by royal moneyers—supporting a booming population of 10,000–15,000.<br><br>Finally, pragmatic Anglo-Scandinavian governance and religious accommodation fostered stability that encouraged merchants and families to settle permanently. Rather than destroying English institutions, Scandinavian kings partnered with the Archbishop of York, minted Christian ‘St Peter’ coins, intermarried with Northumbrian families, and farmed fertile Vale of York hinterlands to feed the growing city.',
      },
    },
  },

  early_modern: {
    id: 'early_modern',
    keyTopicNum: 2,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c1500–c1700',
    title: 'Migration in Early Modern England, c1500–c1700',
    subtitle: 'Reformation Refugees, Free Black Tudors, Gypsies, 1656 Readmission, Sandwich, Canterbury & Huguenots',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/13) • Migrants in Britain, c800–present',
    runningFooterRight: 'Key Topic 2: Migration in Early Modern England, c1500–c1700',
    lessonIndices: [4, 5, 6, 7],
    cover: {
      imgRel: '/images/migrants_britain/ki_john_blanke_tournament_roll.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 60,
      alt: 'Illuminated detail of royal trumpeter John Blanke on horseback from the 1511 Westminster Tournament Roll (College of Arms)',
      photographer: 'Tudor Court Heraldic Artists (Workshop of Sir Thomas Wriothesley)',
      date: '1511',
      repository: 'College of Arms, London (Public Domain)',
      title: 'John Blanke on the 1511 Westminster Tournament Roll: Diverse Tudor England',
      caption: 'Painted in vibrant heraldic colours to celebrate the birth of Henry VIII’s son in 1511, court trumpeter John Blanke rides in yellow-and-grey royal livery—paired in Exchequer rolls with his successful November 1507 petition doubling his wages to 16d a day.',
      clues: [
        'Proves Africans in Tudor England—like Blanke, diver Jacques Francis, and weaver Reasonable Blackman—lived as free waged subjects.',
        'Sits alongside huge Protestant refugee arrivals from the Low Countries and France after England’s break with Rome.',
        'Highlights how royal patronage protected skilled court and textile newcomers while Egyptians Acts persecuted Gypsies.',
      ],
      hingeQuestion: 'Did religious solidarity or economic skill matter more in shaping how early modern England treated newcomers between 1500 and 1700?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=lesson_5`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 2 MASTER TIMELINE (c1500–c1700)',
      titleLeft: 'Black Tudors, Stranger Churches, Gypsies & Sandwich/Canterbury',
      titleRight: 'Fen Drainage, Global Companies, 1656 Readmission & Huguenots',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain`,
      leftBoxes: [
        { boxNum: 1, date: '1507–1547', title: 'Free Black Tudors', kt: 'KT 2.1/2', leftCue: 'John Blanke Royal Trumpeter', rightCue: 'Jacques Francis & Blackman', teacherLeft: 'John Blanke petitioned Henry VIII in 1507 to double his court wage to 16d daily and married with royal gifts.', teacherRight: 'Salvage diver Jacques Francis testified on the Mary Rose (1547) and silk-weaver Reasonable Blackman ran a Southwark workshop.' },
        { boxNum: 2, date: '1517 & 1550', title: 'Evil May Day to Stranger Charter', kt: 'KT 2.1/2', leftCue: '1517 London Apprentice Riots', rightCue: 'Edward VI 1550 Austin Friars', teacherLeft: 'Resentful London apprentices attacked foreign artisans on Evil May Day 1517 until royal troops restored order.', teacherRight: 'In 1550 Protestant King Edward VI chartered Dutch and French Stranger churches with autonomous worship.' },
        { boxNum: 3, date: '1530–1562', title: 'Tudor Egyptians Acts', kt: 'KT 2.2', leftCue: 'Romani (‘Gypsy’) Travellers', rightCue: 'Deportation & Felony Laws', teacherLeft: 'Nomadic Romani families worked seasonal harvests, horse-trading, and rural entertainment.', teacherRight: 'Tudor statutes (1530, 1554, 1562) branded unsettled ‘Egyptians’ vagrants facing seizure of goods or execution.' },
        { boxNum: 4, date: '1561 & 1575', title: 'Sandwich & Canterbury Weavers', kt: 'KT 2.3', leftCue: 'Alba’s Terror & 1561 Patent', rightCue: 'New Draperies & Silk Crypt', teacherLeft: 'Fleeing Spanish Catholic rule, Flemish and Walloon Strangers settled in Sandwich (1561) and Canterbury (1575).', teacherRight: 'Lightweight bays/says, market gardening, and silk looms revived both Kentish towns’ economies.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1600–1672', title: 'Global Trading Companies', kt: 'KT 2.1', leftCue: 'East India Co. (1600) Ayahs/Sailors', rightCue: 'Royal African Co. & Slavery', teacherLeft: 'Returning East India merchants brought early Indian domestic servants (ayahs) and lascar mariners to London.', teacherRight: 'Stuart involvement in the Royal African Company (1660/72) tied ports to plantation slavery and coerced African arrivals.' },
        { boxNum: 6, date: '1626–1650s', title: 'Vermuyden Drains the Fens', kt: 'KT 2.2', leftCue: 'Dutch Hydraulic Engineers', rightCue: 'Arable Land vs Fen Tigers', teacherLeft: 'Charles I commissioned Cornelius Vermuyden and Dutch/Walloon labourers to cut straight drainage channels.', teacherRight: 'Reclaimed 40,000+ fertile acres while sparking sabotage from local commoners losing fishing and wildfowling.' },
        { boxNum: 7, date: '1655–1656', title: 'Jewish Readmission', kt: 'KT 2.1/2', leftCue: 'Menasseh ben Israel Petition', rightCue: 'Creechurch Lane Synagogue', teacherLeft: 'Amsterdam Rabbi Menasseh ben Israel petitioned Oliver Cromwell at the Dec 1655 Whitehall Conference.', teacherRight: 'Informal 1656 readmission allowed Sephardic merchants to open Creechurch Lane synagogue and Mile End cemetery.' },
        { boxNum: 8, date: '1685–1700', title: 'Huguenot Refuge & Silk', kt: 'KT 2.3', leftCue: 'Fontainebleau & £40k Brief', rightCue: 'Spitalfields, Paper & Finance', teacherLeft: 'Louis XIV’s 1685 revocation drove 40,000–50,000 skilled French Calvinists to England, giving English the word ‘refugee’.', teacherRight: 'Boosted Spitalfields silk, Henri Portal’s banknote paper, watchmaking, and Bank of England Governor James Houblon.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 2 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Early Modern Refuge, Trade & Settlement (1507–1694)',
      specColLabel: 'Key Topic 2 Early Modern Event (c1500–c1700)',
      chronologyItems: [
        { letter: 'A', event: 'Louis XIV issues the Edict of Fontainebleau, driving 40,000–50,000 Huguenots to England', year: '1685', order: 7 },
        { letter: 'B', event: 'Royal trumpeter John Blanke successfully petitions Henry VIII to double his daily court wages', year: '1507', order: 1 },
        { letter: 'C', event: 'Oliver Cromwell permits informal Jewish readmission after Menasseh ben Israel’s petition', year: '1655–56', order: 6 },
        { letter: 'D', event: 'Queen Elizabeth I grants Letters Patent inviting Flemish weavers to settle in Sandwich', year: '1561', order: 4 },
        { letter: 'E', event: 'London apprentices riot against foreign merchants and artisans on Evil May Day', year: '1517', order: 2 },
        { letter: 'F', event: 'Huguenot financier Sir James Houblon becomes first Governor of the new Bank of England', year: '1694', order: 8 },
        { letter: 'G', event: 'King Edward VI charters London’s Dutch and French Protestant Stranger churches', year: '1550', order: 3 },
        { letter: 'H', event: 'Charles I hires Dutch engineer Cornelius Vermuyden to drain Hatfield Chase and the Fens', year: '1626', order: 5 },
      ],
      causeConsequenceRows: [
        { cause: '1. Sandwich’s medieval harbour silts up along the River Wantsum by the 1550s', prompt: 'Explain why town leaders petitioned Queen Elizabeth I in 1561 and what followed:', answer: 'Elizabeth’s Letters Patent invited Flemish Strangers whose ‘new draperies’ and market gardening revived Sandwich’s economy.' },
        { cause: '2. Nomadic Romani (‘Gypsy’) families live outside fixed parish poor-law and manor control', prompt: 'Explain how Tudor authorities responded across the Egyptians Acts of 1530, 1554, and 1562:', answer: 'Parliament criminalised itinerant ‘Egyptians’ with confiscation, deportation, or felony execution unless they settled.' },
        { cause: '3. Louis XIV billets brutal dragonnades on Protestant homes and revokes the Edict of Nantes (1685)', prompt: 'Explain how English monarchs, churches, and towns responded to Huguenot arrivals:', answer: 'Public collections under Royal Briefs raised £40,000+, funding Spitalfields, Soho, and Canterbury Huguenot workshops.' },
        { cause: '4. England establishes the East India Company (1600) and Royal African Company (1660/72)', prompt: 'Explain how chartered global trade changed who arrived in seventeenth-century English ports:', answer: 'Merchants brought Indian ayahs and lascars while Atlantic slave-trading shifted African arrivals from free Tudors toward bondage.' },
      ],
      titleRight: 'Paper 1 Section B Question 3 Comparison Drills (4 + 4 = 8 Marks)',
      drill1: {
        question: 'Explain one way in which the treatment of Flemish weavers in Sandwich (1561–1600) was similar to the treatment of Huguenot refugees in England (1685–1700). [4 marks]',
        wagoll: 'One clear similarity was active royal protection combined with freedom to worship in their own Protestant congregations. In 1561 Queen Elizabeth I issued Letters Patent granting Sandwich’s Flemish Strangers dedicated churches and rights to weave ‘new draperies’. Similarly, after 1685 Charles II, James II, and William III issued Royal Briefs raising over £40,000 and licensing dozens of French Huguenot churches across Spitalfields and Soho.',
      },
      drill2: {
        question: 'Explain one way in which the status of Africans in Tudor England (c1500–1600) was different from the status of Gypsies in Tudor England. [4 marks]',
        wagoll: 'One sharp difference was their legal acceptance inside English courts, parishes, and waged trades. Africans in Tudor England—such as royal trumpeter John Blanke, salvage witness Jacques Francis, and silk-weaver Reasonable Blackman—worked freely for wages, testified in courts, and received Christian parish baptisms and burials. By contrast, Parliament singled out nomadic Gypsies under the Egyptians Acts (1530–62) for banishment or execution as vagrants.',
      },
    },
    miniMock: {
      title: 'Key Topic 2 Assessment: Migration in Early Modern England, c1500–c1700',
      q3: {
        stem: 'Explain one way in which the experience of Jewish communities in England in the 1650s–1690s was different from their experience in the late thirteenth century (1275–1290). [4 marks]',
        wagoll: 'One fundamental difference lay between state persecution ending in total expulsion versus growing religious toleration and commercial security. Between 1275 and 1290, Edward I barred Jews from moneylending under the Statute of Jewry, taxed them heavily, and expelled the entire community of ~3,000. By contrast, after Oliver Cromwell’s informal 1656 readmission, Sephardic Jews openly opened Creechurch Lane synagogue in London, acquired a burial ground, and kept royal protection under Charles II and William III.',
      },
      q4: {
        tariff: 'Question 4 &bull; Explain Why [12 Marks]',
        stem: 'Explain why Huguenot migrants made such a major impact on English industry, finance, and society in the late seventeenth century. [12 marks]',
        stimulus: ['Spitalfields silk weaving and luxury crafts', 'Royal Briefs and Protestant sympathy'],
        wagoll: 'First, Huguenots arrived with world-leading artisanal skills and capital across luxury textiles, paper, and precision instruments that transformed English manufacturing. Settling densely in Spitalfields, Canterbury, and Wandsworth after 1685, master weavers like James Leman introduced figured silk brocades, velvets, and ribbons that broke France’s luxury monopoly, while Huguenot craftsmen pioneered fine silverwork (Paul de Lamerie’s family tradition), watchmaking, glassblowing, and Henri Portal’s watermarked Bank of England paper.<br><br>Second, Huguenot merchants and financiers injected vital expertise and capital directly into England’s ‘Financial Revolution’. Drawing on international Calvinist family networks in Amsterdam and Geneva, Huguenot investors subscribed roughly £100,000 to help found the Bank of England in 1694—whose first Governor, Sir James Houblon, came from a prominent French-Flemish Protestant family.<br><br>Finally, generous royal and public welcome paired with tight-knit church institutions enabled rapid integration without social marginalisation. Royal Briefs raised over £40,000 in charitable relief alongside the French Hospital (‘La Providence’), while over thirty new French churches in London supported schools and mutual aid as English adopted the very word ‘refugee’.',
      },
    },
  },

  '18th_19th': {
    id: '18th_19th',
    keyTopicNum: 3,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c1700–c1900',
    title: 'Migration in 18th- & 19th-Century Britain, c1700–c1900',
    subtitle: 'Industrialisation, Abolition, Lascars & Ayahs, Victorian Liverpool & the Jewish East End',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/13) • Migrants in Britain, c800–present',
    runningFooterRight: 'Key Topic 3: Migration in 18th- & 19th-Century Britain, c1700–c1900',
    lessonIndices: [8, 9, 10, 11],
    cover: {
      imgRel: '/images/migrants_britain/l11_b1_pier_head_mersey_liverpool.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 60,
      alt: 'Nineteenth-century archival photograph of Liverpool’s Albert Dock warehouses and sailing/steam vessels along the River Mersey',
      photographer: 'Victorian Maritime Photographic Archive (Library of Congress Photochrom)',
      date: 'c1890s',
      repository: 'Library of Congress Prints & Photographs Division (Public Domain)',
      title: 'Victorian Liverpool & the Mersey Docks: Gateway of Famine & Empire',
      caption: 'Handling over forty per cent of world maritime trade at its peak, nineteenth-century Liverpool saw more than a million Irish famine refugees step ashore alongside West African Kru seamen, South Asian lascars, and Britain’s oldest Chinatown around Pitt Street.',
      clues: [
        'Vast fireproof dock warehouses relied on casual daily gangs of Irish dockers and stevedores.',
        'Overcrowded Scotland Road cellar dwellings prompted Britain’s first Medical Officer of Health, Dr William Duncan (1847).',
        'Links Britain’s open Victorian borders (1826–1905) to both Liverpool’s Irish port wards and East London’s Jewish workshops.',
      ],
      hingeQuestion: 'Why did Britain keep completely open borders between 1826 and 1905 yet end the century campaigning for the 1905 Aliens Act?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=lesson_9`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 3 MASTER TIMELINE (c1700–c1900)',
      titleLeft: 'Abolitionists, Open Borders, Irish Famine & Liverpool',
      titleRight: 'Lascars, Ayahs, Seacole & the Jewish East End',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain`,
      leftBoxes: [
        { boxNum: 1, date: '1772–1833', title: 'Somerset, Sancho & Equiano', kt: 'KT 3.1/2', leftCue: '1772 Somerset Ruling', rightCue: 'Sons of Africa & 1807/1833', teacherLeft: 'Lord Mansfield ruled enslaved James Somerset could not be forcibly deported from England to Jamaica.', teacherRight: 'Ignatius Sancho (voter/writer) and Olaudah Equiano’s 1789 autobiography propelled 1807/1833 abolition.' },
        { boxNum: 2, date: '1826–1905', title: 'Open Borders & Exiles', kt: 'KT 3.1', leftCue: 'Zero Peacetime Passports', rightCue: 'Karl Marx & Mazzini in Soho', teacherLeft: 'Once Napoleonic Aliens Acts lapsed in 1826, Victorian Britain refused to expel or block foreign arrivals.', teacherRight: 'Political refugees like Karl Marx (Das Kapital, Soho/British Museum) and Giuseppe Mazzini worked freely.' },
        { boxNum: 3, date: '1845–1852', title: 'Great Famine & Navvies', kt: 'KT 3.1/2', leftCue: '1M+ Flee Potato Blight', rightCue: 'Canals, Railways & Sectarianism', teacherLeft: 'Starvation and evictions drove Irish families across to Liverpool, Glasgow, Manchester, and Cardiff.', teacherRight: 'Irish navvies dug Britain’s railways while facing anti-Catholic riots and hostile Punch cartoons.' },
        { boxNum: 4, date: '1847–1890s', title: 'Case Study: Liverpool', kt: 'KT 3.3', leftCue: 'Scotland Rd Cellars & Duncan', rightCue: 'Kru Sailors & Pitt St Chinatown', teacherLeft: 'Over 300,000 Irish arrivals in 1847 overwhelmed cellars, prompting Dr William Duncan’s public health appointment.', teacherRight: 'Blue Funnel steamships and Elder Dempster lines created thriving Chinese and West African sailor communities.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1850s–1890s', title: 'Lascars, Ayahs & Seacole', kt: 'KT 3.1/2', leftCue: 'Limehouse & Hackney Homes', rightCue: 'Seacole & Orientalist Gaze', teacherLeft: 'Thousands of South Asian lascar seamen and Indian ayahs worked imperial routes, sheltered in Limehouse and Hackney.', teacherRight: 'Mary Seacole ran Crimea’s British Hotel (1855) while ‘Orientalist’ exhibitions exoticised Asian cultures.' },
        { boxNum: 6, date: '1858–1890s', title: 'German & Italian Settlers', kt: 'KT 3.1/2', leftCue: '1858 Jewish MP Relief & Germans', rightCue: 'Clerkenwell ‘Little Italy’', teacherLeft: 'Lionel de Rothschild entered Parliament (1858); German bakers, clerks, and chemists (Brunner Mond) thrived.', teacherRight: 'Italian organ-grinders, ice-cream vendors, and mosaic artisans built Clerkenwell around St Peter’s Church.' },
        { boxNum: 7, date: '1881–1900', title: 'Case Study: Jewish East End', kt: 'KT 3.3', leftCue: 'Russian Pogroms → Whitechapel', rightCue: 'Tailoring, JFS & Rothschild Flats', teacherLeft: 'Tsar Alexander II’s 1881 assassination sparked pogroms and May Laws, pushing 120,000+ Jews to Britain.', teacherRight: 'Subdividing coat workshops, Jewish Free School (4,000 pupils), and Anglo-Jewish self-help reshaped Stepney.' },
        { boxNum: 8, date: '1901–1903', title: 'British Brothers’ League', kt: 'KT 3.2/3', leftCue: '45,000 Petition Signatures', rightCue: 'Royal Commission on Alien Immig.', teacherLeft: 'Blaming East End Jews for ‘key-money’ rents and sweatshops, BBL rallies demanded border restrictions.', teacherRight: 'The 1903 Royal Commission paved the way directly for Parliament’s 1905 Aliens Act.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 3 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Industrial, Imperial & Refugee Migration (1772–1902)',
      specColLabel: 'Key Topic 3 Industrial/Imperial Event (c1700–c1900)',
      chronologyItems: [
        { letter: 'A', event: 'British Brothers’ League rallies in Stepney demand laws halting Eastern European Jewish immigration', year: '1901–02', order: 8 },
        { letter: 'B', event: 'Lord Mansfield’s Somerset ruling establishes that enslaved people cannot be forcibly removed from England', year: '1772', order: 1 },
        { letter: 'C', event: 'Potato blight triggers the Great Famine, driving over 300,000 Irish migrants through Liverpool in 1847 alone', year: '1845–47', order: 4 },
        { letter: 'D', event: 'Olaudah Equiano publishes his bestselling abolitionist Interesting Narrative across Britain', year: '1789', order: 2 },
        { letter: 'E', event: 'Jamaican-Scottish nurse Mary Seacole establishes the ‘British Hotel’ near Balaclava in the Crimea', year: '1855', order: 5 },
        { letter: 'F', event: 'Assassination of Tsar Alexander II unleashes pogroms across the Russian Pale of Settlement', year: '1881', order: 7 },
        { letter: 'G', event: 'Strangers’ Home for Asiatics, Africans and South Sea Islanders opens at West India Dock Road, Limehouse', year: '1857', order: 6 },
        { letter: 'H', event: 'Parliament abolishes slavery throughout the British Empire after decades of campaigning', year: '1833', order: 3 },
      ],
      causeConsequenceRows: [
        { cause: '1. Opening of the Suez Canal (1869) and steamship expansion multiply voyages from India and China', prompt: 'Explain the consequence for port districts such as Limehouse, Hackney, and Liverpool’s Pitt Street:', answer: 'Growing numbers of South Asian lascars, stranded Indian ayahs, and Chinese sailors formed permanent dockside communities.' },
        { cause: '2. Over 300,000 destitute Irish famine refugees land at Liverpool in 1847 amid damp cellar housing', prompt: 'Explain both the public-health reform and the social tensions triggered in Liverpool:', answer: 'Liverpool appointed Britain’s first Medical Officer of Health (Dr Duncan) while typhus fears and Orange–Green riots surged.' },
        { cause: '3. Established Anglo-Jewish leaders (Rothschilds, Montefiores) worry East End poverty will spark antisemitism', prompt: 'Explain the network of self-help and ‘anglicisation’ institutions built in Whitechapel and Spitalfields:', answer: 'They funded Rothschild Buildings model flats, the Jewish Soup Kitchen, Board of Guardians loans, and the 4,000-pupil JFS.' },
        { cause: '4. Edward Said’s concept of ‘Orientalism’: Victorian exhibitions and newspapers portray Asia as exotic yet inferior', prompt: 'Explain how imperial attitudes created contradictory treatment of South Asian migrants in Britain:', answer: 'Queen Victoria honoured munshi Abdul Karim while ordinary lascars received one-fifth white sailors’ pay and cramped quarters.' },
      ],
      titleRight: 'Paper 1 Section B Question 3 Comparison Drills (4 + 4 = 8 Marks)',
      drill1: {
        question: 'Explain one way in which the experience of Irish migrants in Victorian Liverpool (c1845–1900) was similar to the experience of Jewish migrants in the East End of London (c1881–1905). [4 marks]',
        wagoll: 'One clear similarity was severe urban overcrowding paired with scapegoating for housing and job pressures. In Liverpool after 1845, impoverished Irish families crowded damp Scotland Road cellar dwellings and competed for casual dock shifts amid hostile press stereotypes. Similarly, in Whitechapel and Spitalfields after 1881, Russian Jewish families packed subdivided rookeries and tailoring workshops while the British Brothers’ League blamed them for high ‘key-money’ rents.',
      },
      drill2: {
        question: 'Explain one way in which the role of the government toward migration in c1826–1900 was different from the role of the Crown in c1550–1700. [4 marks]',
        wagoll: 'One major difference lay between laissez-faire open borders without state direction versus targeted royal charters and religious regulation. Between 1550 and 1700, monarchs actively regulated newcomers through Letters Patent (Sandwich 1561), Royal Briefs for Huguenots, and restrictive Egyptians Acts. By contrast, between 1826 and 1900 Victorian governments enforced zero peacetime passport controls, neither funding refugees with state grants nor expelling a single person.',
      },
    },
    miniMock: {
      title: 'Key Topic 3 Assessment: Migration in 18th- & 19th-Century Britain, c1700–c1900',
      q3: {
        stem: 'Explain one way in which the economic contribution of Huguenot migrants (c1685–1700) was similar to the economic contribution of Jewish migrants in the East End of London (c1881–1900). [4 marks]',
        wagoll: 'One striking similarity was how both refugee communities transformed Spitalfields and East London’s clothing and textile trades. After 1685, French Huguenot master weavers turned Spitalfields into Europe’s leading centre of figured silk weaving. Similarly, in the same Spitalfields and Whitechapel streets after 1881, Russian and Polish Jewish tailors pioneered subdividing workshop production of affordable ready-made coats, boots, and garments.',
      },
      q4: {
        tariff: 'Question 4 &bull; Explain Why [12 Marks]',
        stem: 'Explain why Liverpool grew into such a major and diverse centre of migration during the nineteenth century. [12 marks]',
        stimulus: ['the Great Famine in Ireland (1845–52)', 'transatlantic and imperial steamship trade'],
        wagoll: 'First, Liverpool’s geographical proximity across the Irish Sea and cheap deck fares made it the primary landing port for over a million Irish refugees fleeing the Great Famine of 1845–52. When potato blight ruined subsistence plots and landlords evicted tenant families, steam packets carried destitute arrivals into Clarence Dock for a few shillings; while many re-embarked for America, tens of thousands settled permanently around Vauxhall and Scotland Road so that by 1851 over twenty-two per cent of Liverpool’s population was Irish-born.<br><br>Second, Liverpool’s vast expansion of wet docks—from Albert Dock (1846) along seven miles of Mersey quays—generated relentless demand for casual manual labour, ship-repairers, and warehousing crews. Handling raw Lancashire cotton imports and global manufactured exports required thousands of daily dockers, carters, and coal-heavers alongside Welsh builders, Scottish engineers, and European transmigrants.<br><br>Finally, global imperial shipping lines anchored permanent Black, South Asian, and Chinese maritime communities inside Victorian Liverpool. Elder Dempster’s West African palm-oil steamers employed skilled Kru seamen from Sierra Leone and Liberia; Indian lascars crewed eastern freighters; and Alfred Holt’s Blue Funnel Line sailing to Shanghai and Hong Kong established Pitt Street as Europe’s oldest Chinatown.',
      },
    },
  },

  modern: {
    id: 'modern',
    keyTopicNum: 4,
    isHistoricEnv: false,
    totalPages: 16,
    dateRange: 'c1900–present',
    title: 'Migration in Modern Britain, c1900–present',
    subtitle: '1905 Aliens Act, World Wars, Windrush & NHS, Race Relations Acts, 1963 Bristol & Leicester',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/13) • Migrants in Britain, c800–present',
    runningFooterRight: 'Key Topic 4: Migration in Modern Britain, c1900–present',
    lessonIndices: [12, 13, 14, 15],
    cover: {
      imgRel: '/images/migrants_britain/unit_cover_hmt_empire_windrush.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 60,
      alt: 'Royal Navy photograph of troopship HMT Empire Windrush at sea, which brought post-war Caribbean citizens to Tilbury Docks on 22 June 1948',
      photographer: 'Royal Navy Official Photographer',
      date: 'c1948',
      repository: 'Imperial War Museums / Royal Navy Official Collection (Public Domain)',
      title: 'HMT Empire Windrush (1948): Citizenship, Rebuilding & Equal Rights',
      caption: 'Carrying hundreds of Caribbean passengers—including RAF veterans, nurses, engineers, and calypsonian Lord Kitchener—to Tilbury Docks in June 1948, Windrush symbolised how Citizens of the UK and Colonies rebuilt post-war Britain while campaigning against colour bars.',
      clues: [
        'Arrived in the exact summer Parliament passed the British Nationality Act 1948 and launched the NHS (5 July 1948).',
        'Connects wartime service to post-war struggles such as the 1963 Bristol Bus Boycott and 1965–76 Race Relations Acts.',
        'Sits alongside Kindertransport, Polish Resettlement (1947), 1972 Ugandan Asians in Leicester, and 2004 EU free movement.',
      ],
      hingeQuestion: 'Why did British governments actively recruit Commonwealth workers after 1948 yet pass increasingly strict immigration controls from 1962 onward?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=lesson_13`,
    },
    centrefold: {
      subtitle: 'KEY TOPIC 4 MASTER TIMELINE (c1900–PRESENT)',
      titleLeft: '1905 Aliens Act, World Wars, Windrush & the NHS',
      titleRight: '1963 Bristol Boycott, Race Relations Acts, Leicester & EU',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain`,
      leftBoxes: [
        { boxNum: 1, date: '1905–1919', title: 'Aliens Act & WWI Shock', kt: 'KT 4.1/2', leftCue: '1905 Aliens Act Ends Open Door', rightCue: 'Belgians, Internment & 1919 Riots', teacherLeft: 'Immigration officers could refuse ‘undesirable’ or destitute steerage passengers while keeping a refugee clause.', teacherRight: 'WWI brought 250,000 Belgians alongside German internment (Isle of Man) and 1919 racist port riots in Cardiff/Liverpool.' },
        { boxNum: 2, date: '1936–1947', title: 'Cable St, Kindertransport & Poles', kt: 'KT 4.1/2', leftCue: '1936 Cable St & ~10k Children', rightCue: '1947 Polish Resettlement Act', teacherLeft: '100,000 East Enders blocked Mosley’s BUF (1936); Britain admitted ~10,000 Jewish Kindertransport children (1938–39).', teacherRight: 'Around 150,000 Polish Armed Forces veterans and families settled permanently under the 1947 Act.' },
        { boxNum: 3, date: 'JUNE–JULY 1948', title: 'Nationality Act, Windrush & NHS', kt: 'KT 4.1/2', leftCue: 'CUKC Citizenship & Tilbury', rightCue: 'NHS & Transport Recruitment', teacherLeft: 'The 1948 BNA confirmed equal citizenship across Empire/Commonwealth as HMT Empire Windrush docked on 22 June.', teacherRight: 'Severe labour shortages led the NHS, London Transport, and textile mills to recruit in the Caribbean and South Asia.' },
        { boxNum: 4, date: 'APR–AUG 1963', title: 'Case Study: Bristol Bus Boycott', kt: 'KT 4.3', leftCue: 'Guy Bailey Refused Interview', rightCue: 'WIDC & Stephenson End Colour Bar', teacherLeft: 'Bristol Omnibus Co. operated a TGWU-backed colour bar refusing Black drivers and conductors.', teacherRight: 'Four months of boycott led by Hackett, Henry, Bailey, and Stephenson forced total victory on 28 August 1963.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: '1962–1971', title: 'Commonwealth Immigration Controls', kt: 'KT 4.1', leftCue: '1962 Vouchers & 1968 Kenyan Act', rightCue: '1971 ‘Patrial’ Immigration Act', teacherLeft: 'Work vouchers (1962) and UK-ancestry rules (1968) restricted New Commonwealth British passport-holders.', teacherRight: 'The 1971 Act replaced automatic right of abode with ‘patrial’ status and temporary work permits.' },
        { boxNum: 6, date: '1965–1978', title: 'Race Relations Acts & Grunwick', kt: 'KT 4.2', leftCue: '1965, 1968 & 1976 Equality Laws', rightCue: 'Powell (1968), NF & Jayaben Desai', teacherLeft: 'Outlawed public discrimination (1965), housing/job bars (1968), and indirect racism via the CRE (1976).', teacherRight: 'Countered Enoch Powell’s 1968 speech and NF marches while Jayaben Desai led the 1976–78 Grunwick strike.' },
        { boxNum: 7, date: '1945–1980s', title: 'Case Study: Asians in Leicester', kt: 'KT 4.3', leftCue: '1972 Idi Amin Ugandan Expulsion', rightCue: 'Hosiery Revival & Golden Mile', teacherLeft: 'Despite Leicester Council’s Uganda Argus warning advert, thousands of Ugandan Asian families settled in Highfields/Belgrave.', teacherRight: 'Family businesses revived empty textile mills and turned Belgrave Road into Britain’s vibrant ‘Golden Mile’.' },
        { boxNum: 8, date: '1973–2020', title: 'EU Free Movement & Brexit', kt: 'KT 4.1', leftCue: '2004 A8 Eastern European Wave', rightCue: 'Syrian/Ukrainian Refuge & Points', teacherLeft: 'Joining the EEC (1973) and opening labour markets to 8 Eastern European states in 2004 brought Polish/Baltic workers nationwide.', teacherRight: 'Post-2016 Brexit introduced a global points-based system alongside Syrian, Hong Kong BNO, and Ukrainian humanitarian schemes.' },
      ],
    },
    workout: {
      kicker: 'Key Topic 4 Consolidation • Chronology & Causation',
      titleLeft: 'Sequencing Modern Laws, Civil Rights & Case Studies (1905–2004)',
      specColLabel: 'Key Topic 4 Modern Britain Event (c1900–present)',
      chronologyItems: [
        { letter: 'A', event: 'Eight Eastern European nations (A8) join the EU with immediate right to work in Britain', year: '2004', order: 8 },
        { letter: 'B', event: 'Parliament passes the Aliens Act, ending Victorian open-border immigration', year: '1905', order: 1 },
        { letter: 'C', event: 'Bristol Bus Boycott forces Bristol Omnibus Company to abolish its colour bar', year: 'Apr–Aug 1963', order: 5 },
        { letter: 'D', event: 'Kindertransport rescue brings nearly 10,000 mostly Jewish children from Nazi territory', year: '1938–39', order: 2 },
        { letter: 'E', event: 'Idi Amin expels Ugandan Asians, accelerating South/East African Asian settlement in Leicester', year: 'Aug 1972', order: 7 },
        { letter: 'F', event: 'British Nationality Act confirms CUKC status as HMT Empire Windrush docks at Tilbury', year: 'June 1948', order: 4 },
        { letter: 'G', event: 'First Race Relations Act bans racial discrimination in public places and creates Race Relations Board', year: '1965', order: 6 },
        { letter: 'H', event: 'Polish Resettlement Act funds housing and work for ~150,000 Polish Armed Forces veterans', year: '1947', order: 3 },
      ],
      causeConsequenceRows: [
        { cause: '1. Post-1945 reconstruction and the July 1948 launch of the NHS create severe labour shortages', prompt: 'Explain how British public services actively recruited across the Caribbean and South Asia:', answer: 'London Transport opened Barbados offices (1956) and the NHS recruited thousands of Caribbean nurses and South Asian doctors.' },
        { cause: '2. Bristol Omnibus Company cancels qualified applicant Guy Bailey’s interview upon learning he is Black (1963)', prompt: 'Explain both the local victory in August 1963 and the wider national legislative consequence in 1965:', answer: 'Four months of boycott ended Bristol’s bus colour bar and directly influenced Harold Wilson’s 1965 Race Relations Act.' },
        { cause: '3. Ugandan dictator Idi Amin gives 60,000+ Asian residents 90 days to leave Uganda (August 1972)', prompt: 'Explain why Leicester Council’s newspaper advert backfired and how newcomers transformed Leicester:', answer: 'Publicity highlighted Leicester’s existing Gujarati networks; families revived derelict hosiery mills and Belgrave Road.' },
        { cause: '4. Enoch Powell’s April 1968 ‘Rivers of Blood’ speech and 1970s National Front marches inflame racial tension', prompt: 'Explain how migrant communities and allies resisted workplace exploitation and street fascism:', answer: 'South Asian women led by Jayaben Desai struck at Grunwick (1976–78) while Rock Against Racism and ANL countered the NF.' },
      ],
      titleRight: 'Paper 1 Section B Question 3 Comparison Drills (4 + 4 = 8 Marks)',
      drill1: {
        question: 'Explain one way in which the government’s response to Polish migrants after the Second World War (1947) was different from its response to Kenyan Asian citizens in 1968. [4 marks]',
        wagoll: 'One sharp difference lay between state-funded settlement legislation and emergency legislation restricting entry. Under the 1947 Polish Resettlement Act, Parliament funded hostels, language classes, and employment to help ~150,000 Polish soldiers and families settle permanently in Britain. By contrast, when Kenyan Asians holding UK passports fled Africanisation policies in 1968, Parliament rushed through the Commonwealth Immigrants Act 1968 within days to strip non-‘patrial’ citizens of automatic entry.',
      },
      drill2: {
        question: 'Explain one way in which the impact of Flemish weavers on sixteenth-century Sandwich was similar to the impact of East African Asian migrants on Leicester after 1972. [4 marks]',
        wagoll: 'One clear similarity was how skilled refugee families revitalised a struggling local urban economy through textile and commercial enterprise. After 1561, Flemish Protestant refugees revived Sandwich’s silted port economy by introducing lucrative ‘new draperies’ and market gardening. Similarly, after 1972 East African Asian families bought vacant hosiery and knitwear factories in Leicester and transformed run-down Belgrave Road into the thriving ‘Golden Mile’.',
      },
    },
    miniMock: {
      title: 'Key Topic 4 Assessment: Migration in Modern Britain, c1900–present',
      q3: {
        stem: 'Explain one way in which the reasons for Jewish migration to Britain in 1938–39 were similar to the reasons for Jewish migration to Britain in 1881–1905. [4 marks]',
        wagoll: 'One powerful similarity was flight as refugees escaping state-backed antisemitic violence and persecution in mainland Europe. Between 1881 and 1905, over 120,000 Russian and Polish Jews fled Tsarist pogroms and the restrictive 1882 May Laws across the Pale of Settlement. Similarly, in 1938–39 following Nazi Germany’s November Pogrom (Kristallnacht) and Nuremberg persecution, nearly 10,000 Jewish children were sent to Britain via the Kindertransport for physical survival.',
      },
      q4: {
        tariff: 'Question 4 &bull; Explain Why [12 Marks]',
        stem: 'Explain why Asian migrants were able to establish a thriving, influential community in Leicester from 1945 onward. [12 marks]',
        stimulus: ['arrival of Ugandan Asians in 1972', 'hosiery factories and Belgrave Road businesses'],
        wagoll: 'First, post-war industrial demand in Leicester’s hosiery, knitwear, and footwear factories attracted early Punjabi and Gujarati workers from India and Pakistan in the 1950s–60s, laying down vital kinship, housing, and religious networks in Highfields and Spinney Hills before larger East African arrivals began.<br><br>Second, the arrival of thousands of Kenyan and Ugandan Asians—especially after Idi Amin’s 90-day expulsion order in August 1972—injected exceptional commercial experience, professional qualifications, and English-speaking family enterprise. Ironically, Leicester City Council’s September 1972 advert in the <em>Uganda Argus</em> warning refugees away only advertised that Leicester already possessed established Gujarati temples, mosques, and schools, drawing ~10,000 Ugandan Asians by the end of the 1970s.<br><br>Finally, Asian entrepreneurs pooled family capital and long hours to rescue derelict inner-city textile mills and transform decaying Belgrave Road into the celebrated ‘Golden Mile’ of sari emporia, goldsmiths, and restaurants—turning initial council hostility into civic pride, Asian city councillors, and Europe’s largest Diwali street celebrations outside India.',
      },
    },
  },

  notting_hill: {
    id: 'notting_hill',
    keyTopicNum: 5,
    isHistoricEnv: true,
    totalPages: 16,
    dateRange: 'c1948–c1970',
    title: 'Notting Hill, c1948–c1970 (Historic Environment)',
    subtitle: 'HMOs & Rachman, Portobello & All Saints Rd, 1958 Riots, Kelso Cochrane, Carnival & Mangrove Nine',
    runningFooterLeft: 'Pearson Edexcel GCSE History (1HI0/13) • Section A Historic Environment',
    runningFooterRight: 'Notting Hill, c1948–c1970 (16 Marks • Sources & Archival Follow-Up)',
    lessonIndices: [16, 17, 18, 19],
    cover: {
      imgRel: '/images/migrants_britain/l17_banner_portobello_road_market_notting_hill.jpg',
      mime: 'image/jpeg',
      cmeHeroHeightMm: 62,
      alt: 'Busy street scene along Portobello Road market in Notting Hill, North Kensington',
      photographer: 'London Urban Documentary Archive',
      date: 'c1950s–1960s',
      repository: 'Wikimedia Commons Archive (CC BY-SA)',
      title: 'Portobello Road Market: Heartbeat of W11',
      caption: 'Portobello Road and nearby All Saints Road anchored post-war Caribbean West London—where families overcame slums, the 1958 riots, and police raids via ‘pardner’ savings, Carnival, and the Mangrove Nine.',
      clues: [
        'Caribbean stalls sold yams, green bananas, and saltfish beside Irish and Jewish traders.',
        'Nearby Colville HMOs exploited the 1957 Rent Act until NHHT launched in 1963.',
        'Links 1959/1966 Carnival roots to Frank Crichlow’s Mangrove at 8 All Saints Road.',
      ],
      hingeQuestion: 'How did W11’s Caribbean community turn slum streets into a hub of Carnival and civil rights?',
      hubUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=lesson_17`,
    },
    centrefold: {
      subtitle: 'HISTORIC ENVIRONMENT MASTER TIMELINE (c1948–c1970)',
      titleLeft: 'HMOs, Rachman, NHHT, Portobello Rd & Caribbean Culture',
      titleRight: '1958 Riots, Kelso Cochrane, Carnival & the Mangrove Nine',
      qrUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=lesson_17`,
      leftBoxes: [
        { boxNum: 1, date: '1948–1957', title: 'Caribbean Arrival & HMOs', kt: 'KT 5.1', leftCue: '‘No Coloureds’ & 5-Year Rule', rightCue: 'Colville & Golborne Multi-Lets', teacherLeft: 'Private colour bars and Kensington’s 5-year council housing barrier shut newcomers out of decent flats.', teacherRight: 'Decaying Victorian terraces around Colville/Golborne became overcrowded HMOs sharing one basement tap.' },
        { boxNum: 2, date: '1957–1963', title: 'Rachmanism & NHHT (1963)', kt: 'KT 5.1', leftCue: '1957 Rent Act Decontrol', rightCue: 'Bruce Kenrick Founds NHHT', teacherLeft: 'Peter Rachman intimidated protected white tenants out, then charged Black families £4–£6 for ‘furnished’ rooms.', teacherRight: 'Minister Bruce Kenrick founded Notting Hill Housing Trust (1963), converting slums for ~1,000 residents.' },
        { boxNum: 3, date: '1950s–1960s', title: 'Portobello Rd & ‘Pardner’ Pools', kt: 'KT 5.1', leftCue: 'Rotating ‘Sou-Sou’ Deposits', rightCue: 'Yams, Saltfish & Barber Shops', teacherLeft: 'Refused bank mortgages, families pooled weekly ‘hands’ with a trusted ‘banker’ to buy W11 houses.', teacherRight: 'Portobello Road stalls, tailors, and hair salons supplied Caribbean food, newspapers, and community warmth.' },
        { boxNum: 4, date: '1955–1968', title: 'Shebeens, Sound Systems & All Saints Rd', kt: 'KT 5.1', leftCue: 'Count Suckle, Calypso & Ska', rightCue: 'Frank Crichlow’s El Rio & Mangrove', teacherLeft: 'Barred from white pubs, basement shebeens and sound systems played Trinidadian calypso and Jamaican ska.', teacherRight: 'Crichlow opened El Rio (Westbourne Park Rd) and in March 1968 the Mangrove Restaurant at 8 All Saints Rd.' },
      ],
      rightBoxes: [
        { boxNum: 5, date: 'AUG–SEPT 1958', title: 'Notting Hill Racial Riots', kt: 'KT 5.1', leftCue: 'Teddy Boy Mobs vs Self-Defence', rightCue: '140+ Arrests & Justice Salmon', teacherLeft: 'Four nights of white mob attacks around Bramley Rd and Blenheim Crescent met organised Black defence.', teacherRight: 'Justice Salmon jailed 9 white youths for 4 years, though police denied racial motives and arrested defenders.' },
        { boxNum: 6, date: 'MAY–OCT 1959', title: 'Kelso Cochrane & Mosley Defeated', kt: 'KT 5.1', leftCue: '17 May 1959 Southam St Murder', rightCue: '1,200 Mourners & Election Loss', teacherLeft: 'Antiguan carpenter Kelso Cochrane’s unsolved racist murder shocked Britain and exposed police failures.', teacherRight: '1,200 Black and white mourners marched to Kensal Green; voters rejected fascist Oswald Mosley (8.1%) in Oct 1959.' },
        { boxNum: 7, date: '1959 & 1966', title: 'Claudia Jones & Street Carnival', kt: 'KT 5.1', leftCue: 'Jan 1959 St Pancras Carnival', rightCue: '1966 Laslett Fayre & Henderson', teacherLeft: 'West Indian Gazette editor Claudia Jones staged a televised indoor Trinidad-style Carnival to heal 1958 wounds.', teacherRight: 'In Sept 1966 Rhaune Laslett’s multi-ethnic Fayre and Russell Henderson’s steelband took Carnival outdoors.' },
        { boxNum: 8, date: 'AUG–DEC 1970', title: 'Mangrove Nine Trial Victory', kt: 'KT 5.1/2', leftCue: '12 Raids & 9 Aug Protest March', rightCue: '55-Day Old Bailey Acquittal', teacherLeft: 'After 12 empty drug raids on 8 All Saints Rd, 700 police clashed with 150 marchers, charging the Mangrove Nine.', teacherRight: 'Darcus Howe & Altheia Jones-LeCointe won riot acquittals and judicial recognition of police racial hatred.' },
      ],
    },
    workout: {
      kicker: 'Section A Historic Environment Consolidation • Notting Hill (1948–70)',
      titleLeft: 'Sequencing Notting Hill Housing, Riots, Carnival & Activism (1948–70)',
      specColLabel: 'Notting Hill Historic Environment Event (c1948–c1970)',
      chronologyItems: [
        { letter: 'A', event: 'Old Bailey jury acquits all Mangrove Nine defendants of incitement to riot after a 55-day trial', year: 'Dec 1970', order: 8 },
        { letter: 'B', event: 'Parliament passes the Rent Act, decontrolling vacant properties and fuelling Peter Rachman’s empire', year: '1957', order: 1 },
        { letter: 'C', event: 'Antiguan carpenter Kelso Cochrane is fatally stabbed on Southam Street; 1,200 join his funeral march', year: 'May 1959', order: 4 },
        { letter: 'D', event: 'White ‘Teddy Boy’ mobs attack Black homes across Notting Hill over the August Bank Holiday', year: 'Aug–Sept 1958', order: 2 },
        { letter: 'E', event: 'Rhaune Laslett’s multi-ethnic Notting Hill Fayre and Russell Henderson’s steelband march through W11', year: 'Sept 1966', order: 6 },
        { letter: 'F', event: 'Claudia Jones stages the televised indoor Caribbean Carnival at St Pancras Town Hall', year: 'Jan 1959', order: 3 },
        { letter: 'G', event: 'Frank Crichlow opens the Mangrove Restaurant at 8 All Saints Road as a Black community hub', year: 'Mar 1968', order: 7 },
        { letter: 'H', event: 'Minister Bruce Kenrick founds the Notting Hill Housing Trust (NHHT) to buy and convert slum HMOs', year: '1963', order: 5 },
      ],
      causeConsequenceRows: [
        { cause: '1. Kensington Council enforces a 5-year residency rule while private landlords post “No Coloureds” cards', prompt: 'Explain why Caribbean newcomers were pushed into overcrowded ‘furnished’ HMOs in Colville and Golborne:', answer: 'Excluded from council flats and fair rentals, newcomers had to rent single subdivided rooms with shared taps at £4–£6 weekly.' },
        { cause: '2. Notting Hill police deny a racial motive after Kelso Cochrane’s unsolved murder on 17 May 1959', prompt: 'Explain both the community coalition formed in 1959 and the impact on policing trust:', answer: 'Activists formed the Inter-Racial Friendship Co-ordinating Council while Black trust in Metropolitan Police protection collapsed.' },
        { cause: '3. Claudia Jones launches the West Indian Gazette (1958) and indoor Caribbean Carnival (Jan 1959)', prompt: 'Explain how cultural activism countered racist violence and merged with Laslett’s 1966 Fayre:', answer: 'Steelbands, calypso, and positive Black journalism built pride, inspiring the outdoor Notting Hill Carnival from 1966.' },
        { cause: '4. Police raid Frank Crichlow’s Mangrove Restaurant 12 times in 18 months without finding drugs (1969–70)', prompt: 'Explain the historic legal outcome of the 9 August 1970 march and Old Bailey trial:', answer: 'Self-representation by Howe and Jones-LeCointe won riot acquittals and the first judicial admission of Met Police racial hatred.' },
      ],
      titleRight: 'Paper 1 Section A Feature & Archival Follow-Up Drills (8 Marks)',
      drill1: {
        question: 'Describe two features of Claudia Jones’s contribution to the Caribbean community in Britain (1958–64). [4 marks]',
        wagoll: 'One feature of Claudia Jones’s contribution was founding Britain’s first major commercial Black newspaper, the monthly West Indian Gazette, in March 1958. Edited above Theo Campbell’s record shop in Brixton and read widely across Notting Hill, it campaigned against the 1962 Commonwealth Immigrants Act and reported police harassment.\n\nA second feature was organising the first televised indoor ‘Caribbean Carnival’ at St Pancras Town Hall on 30 January 1959. Featuring Trinidadian steelbands, calypso, and a Carnival Queen contest after the 1958 Notting Hill riots, ticket proceeds helped pay Black youths’ legal defence fines.',
      },
      drill2: {
        question: 'Describe two features of the Mangrove Nine trial at the Old Bailey (October–December 1970). [4 marks]',
        wagoll: 'One feature of the Mangrove Nine trial was the defendants’ bold legal strategy of representing themselves in court. Darcus Howe and Altheia Jones-LeCointe demanded an all-Black jury under Magna Carta (securing two Black jurors after sixty-three challenges) and cross-examined Notting Hill police officers directly.\n\nA second feature was its landmark verdict exposing institutional police bias. After 55 days all nine defendants were acquitted of the main charge of incitement to riot, and Judge Edward Clarke stated that the evidence had regrettably shown ‘racial hatred on both sides’.',
      },
    },
    miniMock: {
      title: 'Section A Mini-Mock: Notting Hill, c1948–c1970 (Closed Book • 16 Marks)',
      q1a: 'Describe one feature of basement shebeens and sound systems in Notting Hill.',
      q1aWagoll: 'One feature of basement shebeens in Notting Hill was providing safe, welcoming late-night music and social spaces for Caribbean workers excluded by colour bars in white pubs. Hosted in North Kensington basements with Jamaican sound-system operators like Count Suckle playing ska, bluebeat, and calypso records, shebeens sold drinks and Caribbean food while occasionally facing police raids.',
      q1b: 'Describe one feature of Oswald Mosley’s 1959 general election campaign in Kensington North.',
      q1bWagoll: 'One feature of fascist leader Oswald Mosley’s October 1959 Kensington North campaign was attempting to exploit post-riot tensions with anti-immigration Union Movement loudspeakers and leaflets demanding forced repatriation. Voters decisively humiliated Mosley: he came bottom of the poll with just 2,821 votes (8.1%), forfeiting his election deposit.',
      q2aStem: 'Study Sources A and B. How useful are Sources A and B for an enquiry into the impact of the murder of Kelso Cochrane in Notting Hill in May 1959? Explain your answer, using Sources A and B and your knowledge of the historical context. [8 marks]',
      sourceA: {
        title: 'Source A: From a front-page report in the West Indian Gazette, June 1959, describing Kelso Cochrane’s funeral in North Kensington.',
        text: 'Over twelve hundred men, women, and children—Black and white side by side—lined Ladbroke Grove and followed the hearse of thirty-two-year-old Antiguan carpenter Kelso Cochrane to Kensal Green Cemetery on 6 June 1959. Attacked by a gang of white youths on Southam Street as he walked home from Paddington General Hospital with a fractured thumb, Cochrane died without a single arrest being made.',
      },
      sourceB: {
        title: 'Source B: From a confidential Metropolitan Police report to the Home Secretary (TNA MEPO 2/9839), late May 1959.',
        text: 'Careful inquiries around Southam Street and Golborne Road suggest that the fatal stabbing of Kelso Benjamin Cochrane in the early hours of Whitsun, 17 May, was most likely the outcome of an attempted street robbery for money rather than an organised racial attack. Public statements emphasising robbery are advisable to calm excitement in North Kensington.',
      },
      q2aWagoll: 'Source A is highly useful for investigating the impact of Kelso Cochrane’s May 1959 murder because it captures both the circumstances of the killing and the powerful inter-racial solidarity of his 6 June 1959 funeral. The West Indian Gazette records Cochrane walking home from Paddington General Hospital along Southam Street when white youths fatally stabbed him, and documents over 1,200 Black and white mourners lining Ladbroke Grove to Kensal Green Cemetery. Contextual knowledge confirms that activists led by Claudia Jones and Amy Ashwood Garvey formed the Inter-Racial Friendship Co-ordinating Council to turn grief into peaceful anti-racist campaigning that helped defeat Oswald Mosley that October. Written by Britain’s leading Black newspaper, Source A directly reflects Caribbean anger at zero arrests.\n\nSource B is equally useful because its confidential Home Office provenance (MEPO 2) reveals why Cochrane’s murder permanently damaged Black confidence in the Metropolitan Police. Senior officers claim the stabbing was an ordinary street robbery and explicitly advise framing public statements around robbery to ‘calm excitement’. From contextual knowledge, local eyewitnesses heard racist abuse during the attack and knew Cochrane was a poorly paid carpenter carrying almost no cash, convincing W11’s Black community that police cared more about downplaying racism than catching white killers.',
      q2bSourceLetter: 'B',
      q2bStem: 'Study Source B. How could you follow up Source B to find out more about the police investigation into the murder of Kelso Cochrane in 1959? [4 marks]',
      q2bDetail: '“the fatal stabbing of Kelso Benjamin Cochrane… was most likely the outcome of an attempted street robbery for money rather than an organised racial attack.”',
      q2bQuestion: 'What witness statements and suspect leads did detectives collect around Southam Street in May–June 1959, and why was nobody ever prosecuted?',
      q2bSourceType: 'Metropolitan Police CID murder investigation file and witness deposition transcripts at The National Archives (MEPO 2/9839).',
      q2bHowHelps: 'CID witness statements show what local residents actually reported seeing and hearing on Southam Street, testing whether internal evidence contradicted the official ‘robbery’ claim.',
    },
  },
};

const cmeGoldenSrc = fs.readFileSync(path.join(__dirname, 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract CSS from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0].replace(
  '</style>',
  'svg g { opacity: 1 !important; }\n</style>',
);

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
  return String(text || '').replace(/\[(\d+\s*marks?(?:\s*\+\s*4\s*marks?\s*SPaG)?)\]/gi, '<span style="white-space: nowrap;">[$1]</span>');
}

function renderVersoSpinePage(cfg, leftPageNum, booklet, totalPages = 16) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=${cfg.lessonId}`;
  const isThematic = cfg.spineMode === 'thematic';

  const stagesHtml = cfg.stages
    .map((st) => {
      const pillText = isThematic ? st.theme || st.date || '' : st.date || st.theme || '';
      const badgeHtml = pillText
        ? isThematic
          ? `<span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; color: #000000; background: #ffffff; border: 1.2px solid #000000; padding: 0.3px 4.5px; border-radius: 2px; text-transform: uppercase; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
          : `<span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
        : '';

      const isWorkedStage1 = leftPageNum === 2 && booklet.id === 'medieval' && st.step === 1;

      return `
        <div class="spine-stage-block" style="display: flex; flex-direction: column; flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 2.5px; overflow: hidden; background: #ffffff;">
          <div class="stage-banner" style="background: #f4f4f5; color: #000000; padding: 2.5px 7px; display: flex; align-items: baseline; gap: 5.5px; border-bottom: 1.2px solid #000000; flex-shrink: 0;">
            <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">
              Stage ${st.step}
            </span>
            ${badgeHtml}
            ${pillText ? '<span style="font-weight: 900; font-size: 7.3pt; flex-shrink: 0;">&bull;</span>' : ''}
            <span style="font-family: 'Georgia', serif; font-size: 7.7pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: normal; flex: 1; min-width: 0;">
              ${esc(st.questionHeading)}
            </span>
          </div>
          ${
            isWorkedStage1
              ? `<div style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;">
                  <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #334155;">
                    <strong style="font-style: normal; color: #000000; margin-right: 4px;">[MODELLED STAGE 1 SHORTHAND]:</strong> 793 Lindisfarne raid &rarr; seasonal silver plunder vs 865 Great Heathen Army overwintering
                  </div>
                  <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #334155;">
                    Push/Pull: scarce Norwegian fjord land + rich English arable soil/trade &rarr; permanent settlement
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
        <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 700; color: #000000; line-height: 1.14; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
          <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
          <span>${esc(term)}</span>
        </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; 5-Stage Enquiry Spine
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5.5px; border-radius: 2px; background: #f4f4f5;">
              Era Textbook ${cfg.textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.7pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14;">
            ${esc(cfg.inquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 600; color: #000000; line-height: 1.14;">
            ${esc(cfg.subTitle)}
          </div>
        </div>
        ${renderVersoLessonQr({
          unitId: 'migrants_britain',
          lessonId: cfg.lessonId,
          hubUrl: lessonUrl,
          label: 'Story &bull; Quiz',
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
  </div>`;
}

function renderThematicRectoPage(cfg, rightPageNum, booklet, totalPages = 16) {
  const rx = cfg.extended;
  const methodStripHtml =
    rx.type === 'evaluative_16'
      ? `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.14;">
            <strong style="display: block; text-transform: uppercase;">1. Case FOR Statement</strong>
            <span>Opening thesis + named case-study detail testing stated factor</span>
          </div>
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.14;">
            <strong style="display: block; text-transform: uppercase;">2. Rival Factors</strong>
            <span>Weigh two other factors + independent own knowledge beyond bullets</span>
          </div>
          <div style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.14;">
            <strong style="display: block; text-transform: uppercase;">3. Verdict + 4 SPaG</strong>
            <span>Criteria judgement + accurate specialist spelling &amp; punctuation</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.1pt; color: #000000; line-height: 1.14;">
          <strong>Bridge From Left Page:</strong> Use Stages 1–5 &bull; <strong>Analytical Connectives:</strong> <em>Unquestionably... &bull; By contrast... &bull; Overall, while...</em>
        </div>`
      : `
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.14;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 1 &bull; Factor 1</strong>
            <span>Clear causal point + named evidence + explain <em>why</em> it caused change</span>
          </div>
          <div style="padding: 2px 5px; border-right: 1px solid #000000; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.14;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 2 &bull; Factor 2</strong>
            <span>Second distinct factor + precise dates/laws + link back to stem</span>
          </div>
          <div style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; line-height: 1.14;">
            <strong style="display: block; text-transform: uppercase;">Paragraph 3 &bull; Own Knowledge</strong>
            <span>Third factor/example beyond the 2 bullets (capped at 6/12 without)</span>
          </div>
        </div>
        <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.1pt; color: #000000; line-height: 1.14;">
          <strong>Bridge From Left Page:</strong> Use Stages 1–5 &bull; <strong>Analytical Connectives:</strong> <em>Consequently... &bull; Furthermore... &bull; This directly meant that...</em>
        </div>`;

  const stimulusHtml =
    Array.isArray(rx.stimulus) && rx.stimulus.length >= 2
      ? `
        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 2px 6px; margin-top: 2px; font-family: 'Inter', sans-serif; font-size: 6.5pt; line-height: 1.14; color: #000000;">
          <strong>You may use the following in your answer:</strong> &bull; ${esc(rx.stimulus[0])} &bull; ${esc(rx.stimulus[1])} &mdash; <em>You must also use information of your own.</em>
        </div>`
      : '';

  const totalRectoMarks = 4 + rx.marks;
  const totalRectoMins = rx.marks === 20 ? 30 : 23;
  const compLabel = cfg.q3.isDifference ? 'Difference Across Two Eras' : 'Similarity Across Two Eras';

  return `
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${cfg.code} &bull; Edexcel Paper 1 Section B (Option 13 / 1HI0/13) Exam Practice
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">
          ${totalRectoMarks} Marks Total &bull; ${totalRectoMins} Minutes
        </span>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">
            Question 3 &bull; ${compLabel} (5 mins &bull; 4 Marks)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
            Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4
          </span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.4pt; font-weight: 800; color: #000000; line-height: 1.15; margin-bottom: 2px;">
          ${formatMarksNowrap(esc(cfg.q3.question))}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; color: #000000; margin-bottom: 1px; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
          <strong>Method:</strong> State ONE clear ${cfg.q3.isDifference ? 'contrasting' : 'shared'} category (1–2m), then prove it with specific named evidence from <strong>BOTH named eras</strong> (3–4m).
        </div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 2.5px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">
              ${rx.tariff}
            </strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">
              Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${rx.marks}
            </span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.4pt; font-weight: 800; color: #000000; line-height: 1.15;">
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

function truncateWords(str, maxWords) {
  const words = String(str || '').trim().split(/\s+/);
  if (words.length <= maxWords) return words.join(' ');
  return words.slice(0, maxWords).join(' ') + '…';
}

function renderNottingHillRectoPage(cfg, rightPageNum, booklet, totalPages = 16) {
  const nh = cfg.nh;
  const srcA = nh.sources[0] || { letter: 'A', title: 'Source A', text: '' };
  const srcB = nh.sources[1] || { letter: 'B', title: 'Source B', text: '' };

  return `
  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 2.5px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.3px;">
          ${cfg.code} &bull; Edexcel Paper 1 Section A: Notting Hill Historic Environment
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">
          16 Marks Total &bull; 25 Minutes
        </span>
      </div>

      <!-- Question 1: Two Features (2 x 2m = 4m) -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 2.5px 6px; margin-bottom: 2.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">
            Question 1 &bull; Describe Two Features of Notting Hill, c1948–c1970 (5 mins &bull; 2 &times; 2m)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.3px 5px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
          <div>
            <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800; line-height: 1.14; margin-bottom: 1px;">(a) Feature of <strong>${esc(nh.featAName)}</strong> [2m]:</div>
            <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000;"></div>
            <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000;"></div>
          </div>
          <div>
            <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800; line-height: 1.14; margin-bottom: 1px;">(b) Feature of <strong>${esc(nh.featBName)}</strong> [2m]:</div>
            <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000;"></div>
            <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000;"></div>
          </div>
        </div>
      </div>

      <!-- Question 2(a): Source Utility (8m) + Compact Sources A & B -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 2.5px 6px; margin-bottom: 2px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 6px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">
            Question 2(a) &bull; Source Utility: Content + W11 Own Knowledge + Provenance (13 mins)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.3px 5px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 2px;">
          <div style="border: 1px solid #000000; background: #f4f4f5; padding: 2.5px 5px; border-radius: 2px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; line-height: 1.13; margin-bottom: 1.5px;">${esc(truncateWords(srcA.title, 22))}</div>
            <div style="font-family: 'Georgia', serif; font-size: 6.1pt; line-height: 1.15;">“${esc(truncateWords(srcA.text, 58))}”</div>
          </div>
          <div style="border: 1px solid #000000; background: #f4f4f5; padding: 2.5px 5px; border-radius: 2px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; line-height: 1.13; margin-bottom: 1.5px;">${esc(truncateWords(srcB.title, 22))}</div>
            <div style="font-family: 'Georgia', serif; font-size: 6.1pt; line-height: 1.15;">“${esc(truncateWords(srcB.text, 58))}”</div>
          </div>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.7pt; font-weight: 800; line-height: 1.14;">
          ${formatMarksNowrap(esc(nh.q2aStem))}
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 0 0 2.5px 0;"></div>

      <!-- Question 2(b): 4-Row Follow-Up Investigation Table (4m) -->
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 2.5px 6px; margin-bottom: 2px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">
            Question 2(b) &bull; Follow Up Source ${esc(nh.sourceLetter)} (7 mins &bull; Specific W11 Archive Required)
          </strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.3px 5px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800;">1. Detail in Source ${esc(nh.sourceLetter)}:</div>
        <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800;">2. Question I would ask:</div>
        <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800;">3. Specific archival source:</div>
        <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800;">4. How it helps answer:</div>
      </div>

      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function renderLessonSpread(cfg, leftPageNum, rightPageNum, booklet, totalPages = 16) {
  const verso = renderVersoSpinePage(cfg, leftPageNum, booklet, totalPages);
  const recto = cfg.isHistoricEnv
    ? renderNottingHillRectoPage(cfg, rightPageNum, booklet, totalPages)
    : renderThematicRectoPage(cfg, rightPageNum, booklet, totalPages);
  return verso + '\n' + recto;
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
            <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.15;">
              &#9666; ${esc(b.leftCue)}
            </div>
            <div style="background: #000000; color: #ffffff; padding: 4px 8.5px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 0 0 6px #ffffff; border: 1.5px solid #000000; flex-shrink: 0;">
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

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
            Centrefold Spread &bull; Part 1
          </span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase; color: #000000;">
            ${esc(cf.subtitle)}
          </span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          ${esc(cf.titleLeft)}
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.7pt; color: #000000; line-height: 1.2;">
          <strong>REVISION MIND-MAP CANVAS (pp. 8–9):</strong> At the end of each lesson, use the app&rsquo;s <em>Consolidate Station</em> to retrieve your keywords and branch out your mind-map across the open page (Causes, Actors &amp; Key Details left &bull; Direct Consequences right).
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
            <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">
              Centrefold Spread &bull; Part 2
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              Interactive Hub QR &rarr;
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            ${esc(cf.titleRight)}
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.7pt; color: #000000; line-height: 1.2;">
            <strong>CHECK &amp; REVISE:</strong> Rehearse your chronological and thematic links across both centrefold pages before sitting the closed-book Mini-Mock on Pages 14–15.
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
          ${booklet.isHistoricEnv ? 'Notting Hill Historic Environment' : `Key Topic ${booklet.keyTopicNum}`} Spine Complete &#10132;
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
        <td style="width: 9mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; border-right: 1px solid #000000; padding: 3px 2px;">${item.letter}</td>
        <td style="padding: 3px 6px; font-family: 'Georgia', serif; font-size: 7.3pt; line-height: 1.14; border-right: 1px solid #000000;">${esc(item.event)}</td>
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
          <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; color: #000000;">${esc(row.cause)}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.1pt; font-style: italic; color: #000000;">${esc(row.prompt)}</div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>`,
    )
    .join('\n');

  const drillHeaderLabel = booklet.isHistoricEnv
    ? 'Section A Exam Workout • Q1 Two-Features Practice'
    : `Key Topic ${booklet.keyTopicNum} Exam Workout • Q3 Similarity/Difference Practice`;

  const drillChecklist = booklet.isHistoricEnv
    ? '<strong>Checklist:</strong> &#9633; Feature 1 + specific W11 detail (2m) &nbsp;&bull;&nbsp; &#9633; Feature 2 + specific W11 detail (2m)'
    : '<strong>Checklist:</strong> &#9633; One clear shared/contrasting category stated &nbsp;&bull;&nbsp; &#9633; Specific named evidence from BOTH eras';

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-12" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">${esc(wk.kicker)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${esc(wk.titleLeft)}</h2>
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 4px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A–H in Chronological Order (1 = Earliest, 8 = Latest) &amp; Write the Year</span>
          <span>[8 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.0pt; text-transform: uppercase;">
              <th style="padding: 2px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 2px 6px; text-align: left; border-right: 1px solid #ffffff;">${esc(wk.specColLabel)}</th>
              <th style="padding: 2px; border-right: 1px solid #ffffff;">Year</th>
              <th style="padding: 2px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Cause &rarr; Direct Historical Consequence Chain</span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900;">[4 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 2px;">${matrixRowsHtml}</div>
      ${renderClassicFooter(12, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-13" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">${esc(drillHeaderLabel)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">8 Marks Total &bull; 10 Minutes</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.15;">${esc(wk.titleRight)}</h2>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 6px; margin-bottom: 3px;">
        ${[wk.drill1, wk.drill2]
          .map(
            (dr, idx) => `
        <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">4-Mark Exam Drill ${idx + 1} (5 mins)</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.7pt; font-weight: 800; color: #000000; line-height: 1.18; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(dr.question))}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.3pt; color: #000000; border-top: 0.8px dashed #000000; padding-top: 2px; margin-bottom: 2px; flex-shrink: 0;">
            ${drillChecklist}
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

  if (booklet.isHistoricEnv) {
    return `
    <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
      <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
        <div style="border: 1.8px solid #000000; border-radius: 3px; padding: 3.5px 8px; margin-bottom: 4px; background: #f4f4f5; flex-shrink: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">Section A Mini-Mock &bull; Closed Book</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">25 Minutes &bull; Total Score (pp. 14–15): &nbsp;&nbsp;&nbsp;&nbsp; / 16</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.1pt; font-weight: 900;">${esc(mm.title)}</div>
        </div>

        <!-- Q1(a) & Q1(b) -->
        <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; margin-bottom: 3.5px; flex-shrink: 0;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">1 &bull; Describe Two Features (2 &times; 2m)</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 5px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; margin-bottom: 1px;">(a) ${esc(mm.q1a)} [2m]</div>
          <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000;"></div>
          <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000; margin-bottom: 2px;"></div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 800; margin-bottom: 1px;">(b) ${esc(mm.q1b)} [2m]</div>
          <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000;"></div>
          <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000;"></div>
        </div>

        <!-- Sources Booklet A & B -->
        <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 3.5px; background: #f4f4f5; flex-shrink: 0;">
          <div style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">Sources Booklet for Questions 2(a) &amp; 2(b)</div>
          <div style="margin-bottom: 3px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800;">${esc(mm.sourceA.title)}</div>
            <div style="font-family: 'Georgia', serif; font-size: 6.6pt; line-height: 1.18;">“${esc(mm.sourceA.text)}”</div>
          </div>
          <div>
            <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800;">${esc(mm.sourceB.title)}</div>
            <div style="font-family: 'Georgia', serif; font-size: 6.6pt; line-height: 1.18;">“${esc(mm.sourceB.text)}”</div>
          </div>
        </div>

        <!-- Q2(b) Follow-Up Table -->
        <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 2px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 1.5px; flex-shrink: 0;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">2(b) &bull; Follow Up Source ${esc(mm.q2bSourceLetter)} [4 Marks]</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 5px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
          </div>
          <div style="font-family: 'Georgia', serif; font-size: 7.2pt; font-weight: 700; line-height: 1.15; margin-bottom: 2px; flex-shrink: 0;">${esc(mm.q2bStem)}</div>
          <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800;">1. Detail in Source ${esc(mm.q2bSourceLetter)}:</div>
          <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800;">2. Question I would ask:</div>
          <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800;">3. Specific archival source:</div>
          <div class="task-line" style="height: 8.5mm; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 800;">4. How it helps answer:</div>
        </div>

        ${renderClassicFooter(leftPageNum, booklet, totalPages)}
      </div>
    </div>

    <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
      <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
        <div style="border: 1.5px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">Question 2(a) &bull; Unscaffolded Source Utility (13 mins)</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 900; color: #000000; line-height: 1.18;"><strong>2(a)</strong> &nbsp;${formatMarksNowrap(esc(mm.q2aStem))}</div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 4px 0;"></div>
        <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 700;">Record your total (/16) on Page 16</span>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
            <span style="white-space: nowrap;">Strength (WWW):</span><div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px;">
            <span style="white-space: nowrap;">Target / Missing W11 Detail or Archive (EBI):</span><div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
          </div>
        </div>
        ${renderClassicFooter(rightPageNum, booklet, totalPages)}
      </div>
    </div>`;
  }

  const stimulusBoxHtml =
    Array.isArray(mm.q4.stimulus) && mm.q4.stimulus.length >= 2
      ? `
        <div style="background: #f4f4f5; border: 1px solid #000000; border-left: 3px solid #000000; padding: 3px 7px; margin-top: 3px; font-family: 'Inter', sans-serif; font-size: 6.8pt; line-height: 1.18; color: #000000;">
          <strong>You may use the following in your answer:</strong>
          <div style="margin: 1.5px 0 1.5px 6px;">&bull; ${esc(mm.q4.stimulus[0])}<br>&bull; ${esc(mm.q4.stimulus[1])}</div>
          <em>You must also use information of your own.</em>
        </div>`
      : '';

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${leftPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.8px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 5px; background: #f4f4f5; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">End-of-Topic Mini-Mock &bull; Closed Book</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">23 Minutes &bull; Total Score (pp. ${leftPageNum}–${rightPageNum}): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 16</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 900;">${esc(mm.title)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 700; white-space: nowrap;">Answer BOTH Q3 (p. ${leftPageNum}) and Q4 (p. ${rightPageNum}) without notes.</span>
        </div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; flex: 1; min-height: 0; margin-bottom: 3px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; text-transform: uppercase;">Question 3 &bull; Cross-Period Comparison (5 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900; color: #000000; line-height: 1.2; margin-bottom: 4px; flex-shrink: 0;"><strong>3</strong> &nbsp;${formatMarksNowrap(esc(mm.q3.stem))}</div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(leftPageNum, booklet, totalPages)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${rightPageNum}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.5px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">${mm.q4.tariff} &bull; Unscaffolded Exam Practice (18 mins)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.9pt; font-weight: 900; color: #000000; line-height: 1.18;"><strong>4</strong> &nbsp;${formatMarksNowrap(esc(mm.q4.stem))}</div>
        ${stimulusBoxHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 4px 0;"></div>
      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 700;">Record your total (/16) on Page ${totalPages}</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Strength (WWW):</span><div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px;">
          <span style="white-space: nowrap;">Target / Missing Spec Detail to Add (EBI):</span><div style="flex: 1; border-bottom: 1.1px solid #000000; height: 12px;"></div>
        </div>
      </div>
      ${renderClassicFooter(rightPageNum, booklet, totalPages)}
    </div>
  </div>`;
}

function buildBookletConfig(eraKey) {
  const freshUnitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'migrants_britain.json'), 'utf8'));
  const meta = ERA_METADATA[eraKey];
  const lessons = meta.lessonIndices.map((lIdx, idxInKt) =>
    buildLessonConfig(freshUnitData.lessons[lIdx], lIdx, idxInKt, meta.keyTopicNum),
  );
  return { ...meta, lessons };
}

function buildBookletHtml(eraKey) {
  const booklet = buildBookletConfig(eraKey);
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
      qrUrl: `${HUB_BASE}/?view=lessons&unit=migrants_britain&lesson=${l.lessonId}`,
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
      title: booklet.isHistoricEnv
        ? 'Chronology, Causation & Section A Q1 Feature Drills'
        : 'Chronology, Causation & Section B Q3 Comparison Drills',
      enquiryQuestion: '8-event chronological order, 4-row cause-to-consequence matrix & two 4-mark exam drills.',
      wCol1Label: 'Chronology',
      wCol1Marks: 8,
      wCol2Label: 'Causal',
      wCol2Marks: 4,
      wCol3Label: booklet.isHistoricEnv ? '2×Q1' : '2×Q3',
      wCol3Marks: 8,
    },
  ];

  const savedEeeSpec = UNIT_SPEC_MAP.eee;
  let frontCoverHtml = '';
  let backCoverHtml = '';
  try {
    delete UNIT_SPEC_MAP.eee;
    frontCoverHtml = adaptCoverHtmlToOption13(
      renderStandardFrontCover({
        unitId: 'eee',
        keyTopicNum: booklet.keyTopicNum,
        dateRange: booklet.dateRange,
        title: booklet.title,
        subtitle: booklet.subtitle,
        specBox: buildOption13SpecBox(booklet.keyTopicNum),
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
      booklet.isHistoricEnv,
    );

    backCoverHtml = adaptCoverHtmlToOption13(
      renderStandardBackCover({
        unitId: 'eee',
        keyTopicNum: booklet.keyTopicNum,
        enquiries: backCoverRows,
        footerQuip: booklet.runningFooterLeft,
        totalPageCount: 16,
        renderFooterStrip: (p, _q, tot) => renderClassicFooter(p, booklet, tot),
      }),
      booklet.isHistoricEnv,
    );
  } finally {
    if (savedEeeSpec !== undefined) UNIT_SPEC_MAP.eee = savedEeeSpec;
  }

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(booklet.title)} — Pupil Workbook (1HI0/13)</title>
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

  const eraKeys = ['medieval', 'early_modern', '18th_19th', 'modern', 'notting_hill'];
  const compiledPdfs = [];
  const combinedBodyChunks = [];

  try {
    for (const eraKey of eraKeys) {
      const html = buildBookletHtml(eraKey);
      const pubHtml = path.join(ROOT, 'public', 'units', 'migrants_britain', `pupil_workbook_${eraKey}.html`);
      const srcHtml = path.join(ROOT, 'units', 'migrants_britain', `pupil_workbook_${eraKey}.html`);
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

      const pdfPath = path.join(ROOT, 'public', 'pdfs', `migrants_britain_pupil_workbook_${eraKey}.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      await page.close();

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      if (parsed.numpages !== 16) {
        throw new Error(`❌ Skia Spillover on ${eraKey}: got ${parsed.numpages} pages (expected 16)!`);
      }
      compiledPdfs.push(pdfPath);
      console.log(`✅ Compiled & Verified ${eraKey}: 16/16 pages, 0px overflow -> ${pdfPath}`);
    }
  } finally {
    await browser.close();
  }

  // Merge all 5 x 16p booklets into 80-page Master Pupil Workbook (< 25 MiB)
  const mergedPdf = await PDFDocument.create();
  for (const p of compiledPdfs) {
    const doc = await PDFDocument.load(fs.readFileSync(p));
    const copied = await mergedPdf.copyPages(doc, doc.getPageIndices());
    copied.forEach((pg) => mergedPdf.addPage(pg));
  }
  const masterBytes = await mergedPdf.save({ useObjectStreams: true });
  const masterPdfPath = path.join(ROOT, 'public', 'pdfs', 'migrants_britain_pupil_workbook_master.pdf');
  fs.writeFileSync(masterPdfPath, masterBytes);
  fs.writeFileSync(path.join(ROOT, 'public', 'pdfs', 'migrants_britain_pupil_workbook.pdf'), masterBytes);

  const masterParsed = await pdfParse(fs.readFileSync(masterPdfPath));
  if (masterParsed.numpages !== 80) {
    throw new Error(`❌ Master Workbook expected 80 pages, got ${masterParsed.numpages}`);
  }

  const sampleHtml = fs.readFileSync(path.join(ROOT, 'public', 'units', 'migrants_britain', 'pupil_workbook_medieval.html'), 'utf8');
  const headPart = sampleHtml.split('<body>')[0];
  const tailPart = '  <script>' + sampleHtml.split('<script>')[1];
  const masterHtml = `${headPart}<body>\n${combinedBodyChunks.join('\n')}\n${tailPart}`;
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'migrants_britain', 'pupil_workbook.html'), masterHtml, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'units', 'migrants_britain', 'pupil_workbook.html'), masterHtml, 'utf8');

  console.log(
    `✅ Merged & Verified Master Pupil Workbook: ${masterParsed.numpages}/80 pages (${(masterBytes.length / 1024).toFixed(0)} KB) -> ${masterPdfPath}`,
  );
}

module.exports = {
  ERA_METADATA,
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
