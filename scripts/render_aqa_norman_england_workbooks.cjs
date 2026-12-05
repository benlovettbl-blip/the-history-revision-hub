/**
 * scripts/render_aqa_norman_england_workbooks.cjs
 *
 * Compiles the 32-Page Gold-Standard Pupil Workbook for
 * AQA GCSE (9-1) History Paper 2 Section B (8145/2B/A): Norman England, c1066–c1100:
 *  - public/units/aqa_norman_england/pupil_workbook.html
 *  - units/aqa_norman_england/pupil_workbook.html
 *  - public/pdfs/aqa_norman_england_pupil_workbook.pdf (32/32 pages verified)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { renderVersoLessonQr, generateQrSvg } = require('./components/render_standard_cover.cjs');

const ROOT = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\af555b65-e764-4e7f-bf24-18e930dbf7bc\\scratch\\print_previews_aqa_norman';

const TOTAL_PAGES = 32;
const HUB_BASE = 'https://historyrevisionhub.co.uk';

const UNIT_DATA = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'aqa_norman_england.json'), 'utf8'),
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
    .replace(/^Q\d+\.\s*/i, '')
    .replace(/\s*\[\d+\s*(?:\+\s*\d+\s*SPaG\s*)?marks?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(htmlStr) {
  return String(htmlStr || '').replace(/(\[\d+[^\]]*marks?\])/gi, '<span style="white-space: nowrap;">$1</span>');
}

function getBase64Image(relativePath) {
  if (!relativePath) return '';
  const clean = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  const full = path.join(ROOT, 'public', clean);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) {
    const ext = path.extname(full).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
  }
  return '';
}

function getShuffledVocab10(lessonIdx) {
  const lesson = UNIT_DATA.lessons[lessonIdx];
  const primary = (lesson.vocab || []).map((v) => String(v.term || '').replace(/\s*\([^)]+\)/g, '').trim()).filter(Boolean);
  const pool = [...primary];
  const extra = [
    'Witan', 'Fealty', 'Homage', 'Subinfeudation', 'Knight Service',
    'Forest Law', 'Domesday Book', 'Murdrum Fine', 'Cluniac Order', 'Simony',
    'Archdeacon', 'Romanesque', 'Motte-and-Bailey', 'Harrying', 'Sheriff',
  ];
  for (const term of extra) {
    if (pool.length >= 10) break;
    if (!pool.some((p) => p.toLowerCase() === term.toLowerCase())) pool.push(term);
  }
  const ten = pool.slice(0, 10);
  const out = [...ten];
  for (let i = out.length - 1; i > 0; i--) {
    const j = (i * 7 + lessonIdx * 3 + 5) % (i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

const RECTO_PICK = [
  'q1', 'q2', 'q3', 'q1',
  'q2', 'q3', 'q1', 'q2',
  'q3', 'q1', 'q2', 'q3',
];

const LESSON_CONFIGS = UNIT_DATA.lessons.slice(0, 12).map((l, idx) => {
  const leftPage = 2 + idx * 2;
  const rightPage = leftPage + 1;
  const partNum = idx < 4 ? 1 : idx < 8 ? 2 : 3;
  const subCode = (idx % 4) + 1;
  const prefix = `Part ${partNum}.${subCode}`;
  const cleanTitle = l.title.replace(/^KT\s*\d+\.\d+:\s*/i, '');
  const pick = RECTO_PICK[idx];
  const epList = l.exam_practice || [];
  const qObj =
    epList.find((q) =>
      pick === 'q1'
        ? q.type === 'aqa_interpretation_8' || q.type === 'aqa_interp_convincing_8'
        : pick === 'q2'
          ? q.type === 'aqa_importance_8'
          : q.type === 'aqa_account_8',
    ) || epList[0];

  const qTypeLabel =
    qObj.type === 'aqa_interpretation_8' || qObj.type === 'aqa_interp_convincing_8'
      ? 'Q1 Convincing (8m)'
      : qObj.type === 'aqa_importance_8'
        ? 'Q2 Importance (8m)'
        : 'Q3 Account (8m)';

  return {
    num: idx + 1,
    partNum,
    prefix,
    leftPage,
    rightPage,
    pages: `pp. ${leftPage}–${rightPage}`,
    lessonId: l.id,
    cleanTitle,
    enquiry: l.enquiry_question || l.enquiry,
    textbookPages: `pp. ${4 + idx * 2}–${5 + idx * 2}`,
    spineMode: l.spine_mode || 'chronological',
    stages: (l.workbook_stages || []).map((st, sIdx) => ({
      step: sIdx + 1,
      date: st.date || st.dates || '',
      theme: st.theme || '',
      question: st.questionHeading || st.question,
    })),
    vocabBank: getShuffledVocab10(idx),
    qObj,
    qTypeLabel,
  };
});

const CENTREFOLD_DATA = {
  leftNodes: [
    { code: '1.1', date: '1066', title: 'Claimants & Succession Crisis', leftCue: 'Witan, Edgar, Godwin wealth & oath', rightCue: 'Four claims clash by autumn 1066' },
    { code: '1.2', date: 'Sept–Oct 1066', title: 'Stamford Bridge & Hastings', leftCue: 'Fulford Gate, northern march & archers', rightCue: 'Shieldwall broken; Harold slain at Senlac' },
    { code: '1.3', date: '1067–1075', title: 'Harrying, Castles & Revolts', leftCue: 'Exeter, York, Marcher keeps & Ely', rightCue: 'Harrying scorches North; revolts crushed' },
    { code: '1.4', date: '1066–c1100', title: 'Government & William II Rufus', leftCue: 'Writs, sheriffs, split inheritance & Odo', rightCue: 'Fyrd loyalty saves Rufus; 1100 New Forest' },
    { code: '2.1', date: 'c1070–1100', title: 'Feudalism & Norman Lordship', leftCue: 'Homage, reliefs & compact baronies', rightCue: '4,000 thegns replaced by 200 barons' },
    { code: '2.2', date: '1066–1086', title: 'Law, Forest & Domesday Book', leftCue: 'Murdrum, combat, deer laws & survey', rightCue: 'Written tax & tenure mastery nationwide' },
  ],
  rightNodes: [
    { code: '2.3', date: 'c1066–c1100', title: 'Rural Villages & Peasantry', leftCue: 'Seasonal ploughing vs Norman bailiffs', rightCue: 'Higher rents, mill dues & lost freedom' },
    { code: '2.4', date: 'c1066–c1100', title: 'Towns, Trade, Guilds & Culture', leftCue: 'Castle clearances, charters & wool trade', rightCue: 'Jewish quarter, guilds & Law French' },
    { code: '3.1', date: '1070–1089', title: 'Lanfranc’s Church Reforms', leftCue: 'Stigand sacked; celibacy & Church courts', rightCue: 'Urban cathedrals & Archdeacon oversight' },
    { code: '3.2', date: '1070–c1100', title: 'Cathedrals, Wealth & Education', leftCue: 'Romanesque masonry & Caen limestone', rightCue: 'Church lands & Latin cathedral schools' },
    { code: '3.3', date: '1080–1100', title: 'Crown, Papacy & St Anselm', leftCue: '1080 line vs Flambard vacant bishoprics', rightCue: '1095 Rockingham deadlock & 1097 exile' },
    { code: '3.4', date: '1077–c1100', title: 'Cluniac Reform & Monasticism', leftCue: 'Glastonbury clash & Warenne at Lewes', rightCue: 'Strict Benedictine vows & scriptoria' },
  ],
};

const WORKOUT_DATA = {
  chronologyItems: [
    { letter: 'A', event: 'Battle of Stamford Bridge: King Harold II destroys Harald Hardrada and Tostig in Yorkshire', year: 'Sept 1066' },
    { letter: 'B', event: 'Council of Winchester deposes Stigand and appoints reforming Archbishop Lanfranc', year: '1070' },
    { letter: 'C', event: 'Commissioners across England compile Great and Little Domesday Book after Gloucester Council', year: '1086' },
    { letter: 'D', event: 'William de Warenne and Gundrada establish England’s first Cluniac priory at Lewes', year: '1077' },
    { letter: 'E', event: 'William II Rufus is killed by an arrow while hunting in the New Forest', year: 'Aug 1100' },
    { letter: 'F', event: 'Harrying of the North lays waste crops, livestock, and villages across Yorkshire', year: '1069–70' },
    { letter: 'G', event: 'Battle of Hastings breaks the Anglo-Saxon shieldwall and ends Harold II’s reign', year: 'Oct 1066' },
    { letter: 'H', event: 'Council of Rockingham sees bishops and barons divided over Archbishop Anselm’s papal loyalty', year: 'Mar 1095' },
    { letter: 'I', event: 'Bishop Odo leads rebel Norman magnates at Rochester against King William II Rufus', year: '1088' },
    { letter: 'J', event: 'Gundulf supervises rising stone walls of the White Tower inside London’s Roman wall', year: 'c1078' },
  ],
  causeRows: [
    { cause: '1. Twin Battles in Autumn 1066', prompt: 'How did the northern victory at Stamford Bridge weaken Harold II before Senlac Ridge?' },
    { cause: '2. Danish Fleet Threat & Northern Revolt (1069)', prompt: 'Why did King William I pair castle building with the Harrying of the North?' },
    { cause: '3. Cross-Channel Split Inheritance (1087)', prompt: 'How did separating Normandy and England spark Odo’s 1088 rising and Rufus’s English appeal?' },
    { cause: '4. Vacant Sees & Papal Schism (1089–1095)', prompt: 'How did Ranulf Flambard’s fiscal exploitation trigger Rufus’s clash with Anselm?' },
  ],
  q2Drill1: {
    question: 'Explain what was important about the Domesday Book for Norman control of England. [8 marks]',
  },
  q3Drill1: {
    question: 'Write an account of how relations between King William II Rufus and Archbishop Anselm broke down between 1093 and 1097. [8 marks]',
  },
};

const MINI_MOCK_DATA = {
  title: 'Paper 2B Closed-Book Mini-Mock: Military Conquest & Norman Society',
  interpA: {
    label: 'Interpretation A',
    provenance: 'Adapted from a twentieth-century military survey of 1066 (1992)',
    text: 'Duke William won at Hastings solely because superior Norman luck and stray arrows struck down King Harold II late in the afternoon. Throughout the fighting on Senlac Hill, Norman knights proved unable to coordinate with archers, and English fyrd troops easily drove back every Norman advance without breaking discipline.',
  },
  q1Stem: 'How convincing is Interpretation A about why Duke William won the Battle of Hastings in 1066? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
  q3Stem: 'Write an account of the ways in which Archbishop Lanfranc reformed the English Church between 1070 and 1089. [8 marks]',
};

const WORKBOOK_CSS = `
  <style>
    *, *:before, *:after { box-sizing: border-box; }
    @page { size: A4 portrait; margin: 0; }
    body {
      font-family: 'Georgia', 'Garamond', serif;
      font-size: 8.5pt;
      line-height: 1.32;
      color: #000000;
      margin: 0;
      padding: 0;
      background: #ffffff;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    h1, h2, h3, h4, h5, h6, strong, th, .sans {
      font-family: 'Inter', -apple-system, sans-serif;
    }
    .page, .page-container {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      overflow: hidden;
      box-sizing: border-box;
      position: relative;
      page-break-after: always;
      break-after: page;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 7mm 7.5mm;
      background: #ffffff;
    }
    .page.verso-page { padding: 7mm 9mm 7mm 6mm !important; }
    .page.recto-page { padding: 7mm 6mm 7mm 9mm !important; }
    .page:last-of-type, .page-container:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }
    .page-body-full {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .page-footer-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 0.5px solid #cbd5e1;
      padding-top: 2px;
      margin-top: 2px;
      font-family: 'Inter', sans-serif;
      font-size: 6.4pt;
      line-height: 1.15;
      color: #334155;
      flex-shrink: 0;
    }
    .footer-quip {
      font-style: italic;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .footer-page-num {
      font-family: 'Inter', sans-serif;
      font-weight: 800;
      white-space: nowrap;
      color: #000000;
      font-size: 6.8pt;
    }
    .stage-heading-left { text-align: left !important; }
    .interior-monochrome { color: #000000 !important; }
  </style>
`;

function renderFooterStrip(pageNum, text, isColourCover = false) {
  const isEven = pageNum % 2 === 0;
  const col = isColourCover ? '#334155' : '#000000';
  if (isEven) {
    return `
      <div class="page-footer-strip" style="color: ${col};">
        <span class="footer-page-num" style="margin-right: 8px; color: ${col};">${pageNum}/${TOTAL_PAGES}</span>
        <span class="footer-quip" style="text-align: right; flex: 1; color: ${col};"><em>${text}</em></span>
      </div>`;
  }
  return `
    <div class="page-footer-strip" style="color: ${col};">
      <span class="footer-quip" style="text-align: left; flex: 1; margin-right: 8px; color: ${col};"><em>${text}</em></span>
      <span class="footer-page-num" style="color: ${col};">${pageNum}/${TOTAL_PAGES}</span>
    </div>`;
}

function renderFrontCover() {
  const coverB64 = getBase64Image('/images/aqa_norman_england/cover_unit_norman.jpg');
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_norman_england`);

  const shortPlcTitles = [
    'Causes of Conquest: Edward, Claimants, Witan & 1066 Crisis',
    'Military Victory: Stamford Bridge, Hastings, Shieldwall & Tactics',
    'Establishing Control: Harrying of North, Castles & Hereward',
    'William I’s Writs & Sheriffs + William II Rufus’s Inheritance',
    'Feudalism: Homage, Subinfeudation, Knight Service & Reliefs',
    'Norman Justice: Shire/Honorial Courts, Forest Laws & Domesday',
    'Rural Villages: Agricultural Continuity vs Higher Rents & Dues',
    'Norman Towns, Trade, Wool Exports, Guilds & French Culture',
    'Anglo-Saxon Church & Archbishop Lanfranc’s Post-1070 Reforms',
    'Monumental Romanesque Cathedrals, Church Wealth & Education',
    'Crown vs Papacy: William II Rufus, Flambard & St Anselm',
    'Norman Monasticism, Cluniac Reform & Benedictine Scriptoria',
  ];

  const groups = [
    { header: 'Part 1: The Normans: conquest and control, c1066–c1100', indices: [0, 1, 2, 3] },
    { header: 'Part 2: Life under the Normans', indices: [4, 5, 6, 7] },
    { header: 'Part 3: The Norman Church and monasticism', indices: [8, 9, 10, 11] },
  ];

  const plcRowsHtml = groups
    .map((g) => {
      const hdr = `
      <tr style="background: #eff6ff; border-bottom: 1px solid #94a3b8;">
        <td colspan="3" style="padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; color: #1b365d; text-transform: uppercase; letter-spacing: 0.25px;">
          ${esc(g.header)}
        </td>
      </tr>`;
      const rows = g.indices
        .map((idx) => {
          const cfg = LESSON_CONFIGS[idx];
          return `
        <tr style="border-bottom: 0.8px solid #cbd5e1; background: #ffffff;">
          <td style="padding: 2.3px 7px; font-family: 'Inter', sans-serif; font-size: 7.85pt; line-height: 1.18; color: #0f172a; border-right: 1px solid #cbd5e1;">
            <strong style="color: #1b365d;">${esc(cfg.prefix)}</strong> &bull; ${esc(shortPlcTitles[idx])} <span style="color: #475569; font-weight: 700;">(${cfg.pages})</span>
          </td>
          <td style="width: 13mm; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;">
            <span style="display: inline-block; width: 10px; height: 10px; border: 1.3px solid #1b365d; border-radius: 1.5px; background: #ffffff;"></span>
          </td>
          <td style="width: 13mm; text-align: center; vertical-align: middle;">
            <span style="display: inline-block; width: 10px; height: 10px; border: 1.3px solid #1b365d; border-radius: 1.5px; background: #ffffff;"></span>
          </td>
        </tr>`;
        })
        .join('');
      return hdr + rows;
    })
    .join('');

  return `
  <div class="page page-container recto-page" id="page-1" data-department-name="The History Department" style="padding: 5mm 6mm 5mm 9mm !important;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 4px;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1b365d; padding-bottom: 2.5px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 8.1pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; color: #1b365d;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; text-transform: uppercase; color: #ffffff; background: #1b365d; padding: 1.5px 8px; border-radius: 2px;">
          AQA GCSE (9&ndash;1) &bull; Paper 2B (8145/2B/A)
        </span>
      </div>

      <div style="display: grid; grid-template-columns: 1.6fr 1fr 0.9fr; gap: 14px; font-family: 'Inter', sans-serif; font-size: 7.9pt; flex-shrink: 0;">
        <div style="display: flex; align-items: baseline;">
          <strong style="text-transform: uppercase; width: 42px; font-size: 7.6pt; color: #1b365d; font-weight: 800;">Name:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #1b365d; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="text-transform: uppercase; width: 40px; font-size: 7.6pt; color: #1b365d; font-weight: 800;">Class:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #1b365d; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="text-transform: uppercase; width: 46px; font-size: 7.6pt; color: #1b365d; font-weight: 800;">Target:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #1b365d; height: 12px;"></div>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; background: linear-gradient(135deg, #0b192e 0%, #1b365d 100%); color: #ffffff; border-radius: 4px; padding: 6px 10px; gap: 10px; flex-shrink: 0;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: #fcd34d; margin-bottom: 1px;">
            British Depth Study Pupil Workbook (32 Pages &bull; Parts 1&ndash;3)
          </div>
          <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 17.5pt; font-weight: 900; margin: 0 0 1px 0; line-height: 1.06; color: #ffffff;">
            Norman England, c1066&ndash;c1100
          </h1>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #f8fafc; font-weight: 500;">
            Conquest &amp; Control &bull; Feudalism, Domesday &amp; Peasants &bull; Lanfranc, Rufus, Anselm &amp; Cluniac Reform
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2.5px; border-radius: 3px; flex-shrink: 0;">
          <div style="width: 13mm; height: 13mm;">${hubQr}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #0f223d; line-height: 1.05;">Audio</span>
        </div>
      </div>

      <div style="border: 1.4px solid #1b365d; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 58mm 1fr; background: #ffffff;">
          <div style="height: 41mm; background: #0f172a; border-right: 1.4px solid #1b365d; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverB64}" alt="Bayeux Tapestry showing Norman cavalry and archers advancing at Hastings" style="width: 100%; height: 100%; object-fit: contain;">
          </div>
          <div style="padding: 6px 10px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff;" data-cover-blurb-box>
            <div>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.25pt; line-height: 1.36; color: #0f172a; margin: 0 0 5px 0;">
                Following King Edward’s death in 1066, Duke William won England at Hastings and anchored Norman mastery through motte-and-bailey castles, the Harrying of the North, and royal governance lasting until William II Rufus’s death in 1100.
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.25pt; line-height: 1.36; color: #0f172a; margin: 0;">
                Across these 32 pages, investigate feudal tenure, Forest laws, Domesday Book, rural peasant life, and Norman towns alongside Archbishop Lanfranc’s Church reforms, Anselm’s exile, and Cluniac monasteries.
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3px solid #b45309; background: #fffbeb; padding: 3.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.7pt; line-height: 1.24; color: #0f172a; margin-top: 3px;">
              <strong style="color: #1b365d; text-transform: uppercase;">Key Question:</strong> <em>How deeply did Norman rule transform English politics, society, and the Church?</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; padding: 2px 8px; border-top: 1.1px solid #1b365d; background: #f8fafc;">
          <span><em>Bayeux Tapestry: Norman Cavalry &amp; Archers, c1070s</em></span>
          <span style="font-weight: 700;">Musée de Bayeux / Public Domain</span>
        </div>
      </div>

      <div data-cover-checklist-box style="border: 1.4px solid #1b365d; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #1b365d; color: #ffffff; padding: 2.5px 8px; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>AQA 8145/2B/A Personal Learning Checklist (c1066&ndash;c1100)</span>
          <span>Tick as Mastered</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 1.2px solid #1b365d; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 2px 7px; text-align: left; border-right: 1px solid #cbd5e1;">Specification Part &amp; Canonical Enquiry</th>
              <th style="padding: 2px; text-align: center; border-right: 1px solid #cbd5e1; width: 13mm;">Taught</th>
              <th style="padding: 2px; text-align: center; width: 13mm;">Revised</th>
            </tr>
          </thead>
          <tbody>${plcRowsHtml}</tbody>
        </table>
      </div>

      <div style="border: 1.3px solid #1b365d; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="background: #0f223d; color: #ffffff; padding: 2px 8px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between;">
          <span>AQA Paper 2 Section B (8145/2B/A) Exam Structure</span>
          <span>40 Marks &bull; 50 Minutes &bull; 0 SPaG</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; padding: 4px; background: #f8fafc;">
          <div style="border: 1px solid #cbd5e1; border-top: 2.5px solid #1b365d; background: #fff; padding: 3px 5px; border-radius: 2.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #1b365d;">Q1 &bull; 8m (10m)</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f172a; line-height: 1.18;">Test Interp A plausibility only (zero provenance!).</div>
          </div>
          <div style="border: 1px solid #cbd5e1; border-top: 2.5px solid #b45309; background: #fff; padding: 3px 5px; border-radius: 2.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #b45309;">Q2 &bull; 8m (10m)</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f172a; line-height: 1.18;">Explain short-term &amp; longer-term importance.</div>
          </div>
          <div style="border: 1px solid #cbd5e1; border-top: 2.5px solid #047857; background: #fff; padding: 3px 5px; border-radius: 2.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #047857;">Q3 &bull; 8m (10m)</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f172a; line-height: 1.18;">Chronological causal account of events or change.</div>
          </div>
          <div style="border: 1px solid #cbd5e1; border-top: 2.5px solid #7c2d12; background: #fff; padding: 3px 5px; border-radius: 2.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #7c2d12;">Q4 &bull; 16m (20m)</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f172a; line-height: 1.18;">Specified Site essay in 8p Site Pack (0 SPaG).</div>
          </div>
        </div>
      </div>

      ${renderFooterStrip(1, 'Independent Publication • Not endorsed by AQA • History Revision Hub', true)}
    </div>
  </div>`;
}

function renderEnquiryVerso(cfg) {
  const qrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_norman_england&lesson=${cfg.lessonId}`);

  const roadmapRowsHtml = cfg.stages
    .map((st, sIdx) => {
      return `
      <div style="display: flex; align-items: baseline; gap: 6px; font-family: 'Inter', sans-serif; font-size: 8.0pt; line-height: 1.24; border-bottom: ${sIdx < 4 ? '0.65px dotted #71717a' : 'none'}; padding-bottom: ${sIdx < 4 ? '1.8px' : '0'};">
        <span style="font-weight: 900; font-size: 7.6pt; min-width: 18px; color: #000000;">Q${sIdx + 1}.</span>
        <span style="font-weight: 800; font-size: 7.3pt; min-width: 66px; color: #000000; white-space: nowrap;">${esc(st.date)}</span>
        <span class="stage-heading-left" style="font-weight: 700; color: #000000; flex: 1; text-align: left !important;">${esc(st.question)}</span>
      </div>`;
    })
    .join('\n');

  const workedAttr =
    cfg.leftPage === 2
      ? `data-worked-cue="Q1. 1042–66" data-worked-note="[MODELLED Q1 NOTE] Edward childless (1066); Godwin earldoms rich &amp; armed &rarr; Witan crowns Harold"`
      : '';

  const vocabItemsHtml = cfg.vocabBank
    .map(
      (term) => `
      <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
        <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
        <span style="overflow: hidden; text-overflow: ellipsis;">${esc(term)}</span>
      </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${cfg.leftPage}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.45px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${esc(cfg.prefix)} &bull; Enquiry ${String(cfg.num).padStart(2, '0')} &bull; Start Here
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase; color: #000000;">
              AQA GCSE (9&ndash;1) &bull; Paper 2 Section B &bull; Textbook ${cfg.textbookPages}
            </span>
          </div>
          <h2 class="stage-heading-left" style="font-family: 'Playfair Display', Georgia, serif; font-size: 11.0pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14; text-align: left !important;">
            ${esc(cfg.enquiry)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 600; color: #000000; line-height: 1.15;">
            ${esc(cfg.cleanTitle)}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 13mm; height: 13mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">${qrSvg}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 5.0pt; font-weight: 900; text-transform: uppercase; margin-top: 1px;">Story &bull; Quiz</span>
        </div>
      </div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; margin-bottom: 3.5px; background: #ffffff; overflow: hidden; flex-shrink: 0;">
        <div style="background: #000000; color: #ffffff; padding: 2.5px 7px; display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px;">
          <span>Narrative Questions 1&ndash;5</span>
          <span>Jot Q1&ndash;Q5 &amp; Dates in Margin &bull; Write Notes Below</span>
        </div>
        <div style="padding: 3.5px 7px; display: flex; flex-direction: column; gap: 2px;">
          ${roadmapRowsHtml}
        </div>
      </div>

      <div style="flex: 1; min-height: 0; background: #ffffff; display: flex; flex-direction: column; overflow: hidden; margin-bottom: 4px; position: relative;">
        <div style="position: absolute; top: 0; bottom: 0; left: 16mm; width: 1.2px; background: #000000; pointer-events: none; z-index: 2;"></div>
        <div data-auto-lines data-line-height="8.5" ${workedAttr} style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Notes</span>
          <span>10 Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 6px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderFooterStrip(cfg.leftPage, `${cfg.prefix} Structured Notes • Norman England, c1066–c1100 (AQA 8145/2B/A)`)}
    </div>
  </div>`;
}

function renderEnquiryRecto(cfg) {
  const qObj = cfg.qObj;
  const isQ1 = qObj.type === 'aqa_interpretation_8' || qObj.type === 'aqa_interp_convincing_8';
  const isQ2 = qObj.type === 'aqa_importance_8';

  const qBadge = isQ1
    ? 'AQA Paper 2B • Q1 How Convincing (8 Marks • 0 Provenance)'
    : isQ2
      ? 'AQA Paper 2B • Q2 Explain Importance (8 Marks)'
      : 'AQA Paper 2B • Q3 Write an Account (8 Marks)';

  const neutralConnectives = isQ1
    ? 'Interpretation A accurately claims &bull; However, it exaggerates/omits &bull; For example &bull; Contextual knowledge shows &bull; Overall judgement'
    : isQ2
      ? 'In the short term &bull; Crucially, this enabled &bull; Over the longer term &bull; At the same time, its limits were &bull; Overall importance'
      : 'At first &bull; This provoked / led directly to &bull; A decisive turning point occurred when &bull; As a consequence &bull; By the end of the period';

  let stimulusHtml = '';
  const q1Stim = (qObj.source_stimuli && qObj.source_stimuli[0]) || qObj.source_extract || null;
  if (isQ1 && q1Stim) {
    const stim = q1Stim;
    const stimText = stim.quote || stim.text || '';
    const stimMeta = stim.title || stim.author || stim.provenance || 'Modern Historical Interpretation';
    stimulusHtml = `
    <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; background: #ffffff; margin-bottom: 5px; flex-shrink: 0;">
      <div style="background: #000000; color: #ffffff; padding: 2px 7px; display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase;">
        <span>${esc(stim.label || 'Interpretation A')} &bull; ${esc(stimMeta)}</span>
        <span>Test Against Knowledge Only</span>
      </div>
      <div style="padding: 6px 9px;">
        <p style="font-family: 'Georgia', serif; font-size: 8.6pt; line-height: 1.4; font-style: italic; margin: 0 0 4px 0; color: #000000;">&ldquo;${esc(stimText)}&rdquo;</p>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 700; color: #000000; border-top: 0.8px dashed #000000; padding-top: 3px;">
          <strong>Paper 2B Q1 Law:</strong> Judge ONLY how historically accurate the claims inside Interpretation A are &mdash; do NOT write about author bias, date, or provenance.
        </div>
      </div>
    </div>`;
  } else {
    stimulusHtml = `
    <div style="border-top: 1.2px solid #000000; border-bottom: 1.2px solid #000000; padding: 4px 2px; margin-bottom: 5px; font-family: 'Inter', sans-serif; font-size: 7.4pt; line-height: 1.32; color: #000000; flex-shrink: 0;">
      <strong>Exam Strategy (${isQ1 ? 'Q1 How Convincing' : isQ2 ? 'Q2 Explain Importance' : 'Q3 Narrative Account'} &bull; 10 Mins):</strong>
      ${
        isQ1
          ? 'Test every claim inside Interpretation A against your Norman contextual knowledge &mdash; weigh what is accurate against what it exaggerates or leaves out (0 provenance!).'
          : isQ2
            ? 'Write two focused paragraphs explaining BOTH <em>immediate significance at the time</em> and <em>longer-term political, social, or Church consequences</em> using precise Norman names and dates.'
            : 'Write two or three chronological stages showing explicit <em>cause-and-effect links</em> — explain how each development triggered the next shift or crisis rather than listing isolated facts.'
      }
    </div>`;
  }

  return `
  <div class="page page-container recto-page interior-monochrome" id="page-${cfg.rightPage}">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4.5px; flex-shrink: 0;">
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; padding: 1.5px 6px; border-radius: 2px; text-transform: uppercase;">${esc(cfg.prefix)} Exam Practice</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 800; color: #000000; text-transform: uppercase;">${qBadge}</span>
        </div>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.2pt; font-weight: 900; color: #000000; white-space: nowrap;">
          Mark: <span style="display: inline-block; width: 9mm; border-bottom: 1.2px solid #000000;"></span> / 8
        </span>
      </div>

      ${stimulusHtml}

      <div style="margin-bottom: 3px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 8.8pt; font-weight: 900; line-height: 1.3; color: #000000;">
          ${esc(cleanQuestionStem(qObj.question))} <span style="white-space: nowrap;">[8 marks]</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-style: italic; color: #000000; margin-top: 2px;">
          <strong>Connectives:</strong> ${neutralConnectives}
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 3px;"></div>

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #000000; padding-top: 2.5px; font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 700; color: #000000; flex-shrink: 0;">
        <span>&#9744; Exact names &amp; dates &nbsp;&nbsp; &#9744; ${isQ1 ? 'Accurate vs exaggerated claims weighed (0 provenance)' : isQ2 ? 'Short-term + long-term impact explained' : 'Explicit causal links across stages'} &nbsp;&nbsp; &#9744; Judgement</span>
        <span>Target: 10 mins</span>
      </div>

      ${renderFooterStrip(cfg.rightPage, `${cfg.prefix} AQA Paper 2B Practice • Mark schemes in Teacher Mark Scheme booklet`)}
    </div>
  </div>`;
}

function renderCentrefoldCanvas() {
  const qrSvg = generateQrSvg(`${HUB_BASE}/?view=mindmaps&unit=aqa_norman_england`);

  const renderNodes = (nodes) =>
    nodes
      .map(
        (b) => `
      <div style="display: flex; align-items: stretch; gap: 6px; flex: 1; min-height: 0; position: relative; z-index: 2;">
        <div style="flex: 1; border: 1.1px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 3px 6px; display: flex; flex-direction: column; justify-content: space-between;">
          <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; color: #000000; text-transform: uppercase;">&#9666; Causes &amp; Key Details: <span style="font-weight: 600; text-transform: none;">${esc(b.leftCue)}</span></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
        <div style="width: 39mm; flex-shrink: 0; border: 1.5px solid #000000; border-radius: 3px; background: #000000; color: #ffffff; padding: 3px 5px; display: flex; flex-direction: column; justify-content: center; text-align: center;">
          <div style="font-family: 'Inter', sans-serif; font-size: 5.9pt; font-weight: 800; color: #e2e8f0; text-transform: uppercase;">Part ${b.code} &bull; ${esc(b.date)}</div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.7pt; font-weight: 900; line-height: 1.12; margin-top: 1px;">${esc(b.title)}</div>
        </div>
        <div style="flex: 1; border: 1.1px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 3px 6px; display: flex; flex-direction: column; justify-content: space-between;">
          <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 800; color: #000000; text-transform: uppercase;">Impact &amp; Consequence: <span style="font-weight: 600; text-transform: none;">${esc(b.rightCue)}</span> &#9656;</div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
          <div style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
        </div>
      </div>`,
      )
      .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-26">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">Master Mind-Map Canvas &bull; Part I</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">Conquest, Feudalism &amp; Domesday (Enquiries 1&ndash;6)</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          Open Center-Spine Specification Canvas (Turning Points 1&ndash;6)
        </h2>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; gap: 4px; margin: 2px 0;">
        <div style="position: absolute; left: 50%; top: 14px; bottom: 14px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(CENTREFOLD_DATA.leftNodes)}
      </div>
      ${renderFooterStrip(26, 'Master Mind-Map Canvas Part I • Continues across Page 27 (Enquiries 7–12)')}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-27">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">Master Mind-Map Canvas &bull; Part II</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">Interactive 5-Ring Mind Map &rarr;</span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            Villages, Towns, Lanfranc, Anselm &amp; Monasticism (Turning Points 7&ndash;12)
          </h2>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12mm; height: 12mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">${qrSvg}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 4.8pt; font-weight: 900; text-transform: uppercase; margin-top: 1px;">Mind Map</span>
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; gap: 4px; margin: 2px 0;">
        <div style="position: absolute; left: 50%; top: 14px; bottom: 14px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(CENTREFOLD_DATA.rightNodes)}
      </div>
      ${renderFooterStrip(27, 'Master Mind-Map Canvas Part II • Complete 12-Enquiry Specification Map')}
    </div>
  </div>`;
}

function renderWorkoutSpread() {
  const seqRowsHtml = WORKOUT_DATA.chronologyItems
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #000000;">
        <td style="width: 8mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; border-right: 1px solid #000000; padding: 3px 2px;">${item.letter}</td>
        <td style="padding: 3px 5px; font-family: 'Georgia', serif; font-size: 7.3pt; line-height: 1.18; border-right: 1px solid #000000;">${esc(item.event)}</td>
        <td style="width: 21mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;"><div style="border-bottom: 1.0px solid #000000; height: 11px; width: 100%;"></div></td>
        <td style="width: 14mm; text-align: center; padding: 2px 3px;"><span style="display: inline-block; width: 16px; height: 14px; border: 1.2px solid #000000; border-radius: 2px;"></span></td>
      </tr>`,
    )
    .join('\n');

  const causeRowsHtml = WORKOUT_DATA.causeRows
    .map(
      (row) => `
      <div style="border-top: 1.2px solid #000000; padding-top: 3px; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex-shrink: 0; margin-bottom: 1px; display: flex; justify-content: space-between; align-items: baseline; gap: 6px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; color: #000000;">${esc(row.cause)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.5pt; font-style: italic; color: #000000; text-align: right;">${esc(row.prompt)}</span>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>`,
    )
    .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-28">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Master Consolidation Workout &bull; Chronology &amp; Causation</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900;">Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 14</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.14;">
          Sequencing Norman England (c1066&ndash;c1100) &amp; Causal Turning Points
        </h2>
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 5px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A&ndash;J in Chronological Order (1 = Earliest, 10 = Latest) &amp; Recall Date</span>
          <span>[10 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.1pt; text-transform: uppercase;">
              <th style="padding: 2px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 2px 5px; text-align: left; border-right: 1px solid #ffffff;">AQA 8145/2B/A Specification Milestone</th>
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
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 2px;">${causeRowsHtml}</div>
      ${renderFooterStrip(28, 'Master Consolidation Workout • Chronology & Causal Dominoes')}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-29">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Exam Workout &bull; AQA Paper 2B Q2 (Importance) &amp; Q3 (Account)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">16 Marks Total &bull; 20 Minutes</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.6pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.14;">
          Synoptic AQA Paper 2B Written Drills (Domesday Book &amp; Crown–Church Crisis)
        </h2>
      </div>

      <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff; margin-bottom: 5px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">Drill 1 &bull; Q2 Explain Importance (10 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.2; margin-bottom: 3px; flex-shrink: 0;">
          ${formatMarksNowrap(esc(WORKOUT_DATA.q2Drill1.question))}
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; display: flex; flex-direction: column; background: #ffffff; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">Drill 2 &bull; Q3 Write an Account (10 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.8pt; font-weight: 800; color: #000000; line-height: 1.2; margin-bottom: 3px; flex-shrink: 0;">
          ${formatMarksNowrap(esc(WORKOUT_DATA.q3Drill1.question))}
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderFooterStrip(29, 'Synoptic Paper 2B Drills • Mark schemes in Teacher Mark Scheme booklet')}
    </div>
  </div>`;
}

function renderColdMiniMockSpread() {
  const mm = MINI_MOCK_DATA;
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-30">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.8px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #f4f4f5; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">Closed-Book Unscaffolded Mini-Mock</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900;">20 Mins &bull; Total (pp. 30&ndash;31): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 16</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 900;">${esc(mm.title)}</div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 5px 8px; background: #f4f4f5; margin-bottom: 5px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.8px solid #000000; padding-bottom: 1.5px; margin-bottom: 3px;">
          ${esc(mm.interpA.label)} &bull; ${esc(mm.interpA.provenance)}
        </div>
        <div style="font-family: 'Georgia', serif; font-size: 8.4pt; color: #000000; line-height: 1.36; font-style: italic;">
          &ldquo;${esc(mm.interpA.text)}&rdquo;
        </div>
      </div>

      <div style="flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 3px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">Q1 &bull; How Convincing Is Interpretation A? (0 Provenance &bull; 10 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900;">Mark: <span style="display: inline-block; width: 8mm; border-bottom: 1.2px solid #000000;"></span> / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 800; line-height: 1.24; margin-bottom: 4px; flex-shrink: 0;">
          ${formatMarksNowrap(esc(mm.q1Stem))}
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column;"></div>
      </div>

      ${renderFooterStrip(30, 'Closed-Book Mini-Mock Part I • Complete Q3 overleaf on Page 31')}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-31">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0; display: flex; justify-content: space-between; align-items: baseline;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase;">Q3 &bull; Closed-Book Causal Narrative Account (Unscaffolded &bull; 10 mins)</span>
        <span style="font-family: 'Inter', sans-serif; font-size: 8.0pt; font-weight: 900;">Mark: <span style="display: inline-block; width: 8mm; border-bottom: 1.2px solid #000000;"></span> / 8</span>
      </div>

      <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.2pt; font-weight: 900; color: #000000; line-height: 1.24; margin-bottom: 4px; flex-shrink: 0;">
        <strong>Q3</strong> &nbsp;${formatMarksNowrap(esc(mm.q3Stem))}
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; margin-bottom: 5px;"></div>

      <div style="border-top: 1.5px solid #000000; padding-top: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Improvement Target (DIRT)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 700;">Record total (/16) on Back Cover (Page 32)</span>
        </div>
        <div class="task-line" style="height: 8.5mm; border-bottom: 1.0px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800;">WWW:</div>
        <div class="task-line" style="height: 8.5mm; border-bottom: 1.0px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800;">EBI:</div>
        <div class="task-line" style="height: 8.5mm; border-bottom: 1.0px solid #000000;"></div>
      </div>

      ${renderFooterStrip(31, 'Closed-Book Mini-Mock Part II • Record marks on Page 32')}
    </div>
  </div>`;
}

function renderBackCover() {
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_norman_england`);

  const rowsHtml = LESSON_CONFIGS.map(
    (l) => `
      <tr style="border-bottom: 0.9px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 3px 6px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #1b365d; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.prefix}</td>
        <td style="padding: 3px 6px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 700; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(l.cleanTitle)}</td>
        <td style="padding: 3px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.pages}</td>
        <td style="padding: 3px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.qTypeLabel.split(' ')[0]}: ___/8</td>
        <td style="padding: 3px 5px; text-align: center; width: 12mm;"><span style="display: inline-block; width: 10px; height: 10px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
      </tr>`,
  ).join('');

  return `
  <div class="page page-container verso-page back-cover-page" id="page-32" style="padding: 5mm 9mm 5mm 6mm !important; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 6px;">
      <div style="background: linear-gradient(135deg, #0b192e 0%, #1b365d 100%); color: #ffffff; border-radius: 4px; padding: 7px 11px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; color: #fcd34d; text-transform: uppercase; letter-spacing: 0.5px;">
            Progress Tracker &amp; Assessment Record &bull; AQA 8145/2B/A
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.5pt; font-weight: 900; margin: 1px 0 0 0; color: #ffffff;">
            Norman England, c1066&ndash;c1100: Mastery Log
          </h2>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2.5px; border-radius: 3px;">
          <div style="width: 13mm; height: 13mm;">${hubQr}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #0f223d; line-height: 1.05;">Hub</span>
        </div>
      </div>

      <div style="border: 1.4px solid #1b365d; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #1b365d; color: #ffffff; padding: 3px 8px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between;">
          <span>All 12 Enquiries + Consolidation Workout &amp; Closed-Book Mini-Mock</span>
          <span>Record Marks &amp; DIRT</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 1.2px solid #0f172a; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 2.5px 6px; text-align: left; border-right: 1px solid #cbd5e1;">Unit</th>
              <th style="padding: 2.5px 6px; text-align: left; border-right: 1px solid #cbd5e1;">Canonical Enquiry Title</th>
              <th style="padding: 2.5px 5px; text-align: center; border-right: 1px solid #cbd5e1;">Pages</th>
              <th style="padding: 2.5px 5px; text-align: center; border-right: 1px solid #cbd5e1;">Exam Score</th>
              <th style="padding: 2.5px 5px; text-align: center;">DIRT</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="border-bottom: 0.9px solid #cbd5e1; background: #f8fafc;">
              <td style="padding: 3.5px 6px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #0f172a; border-right: 1px solid #cbd5e1;">Workout</td>
              <td style="padding: 3.5px 6px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 800; color: #0f172a; border-right: 1px solid #cbd5e1;">Master Chronology (p. 28) &amp; Q2/Q3 Drills (p. 29)</td>
              <td style="padding: 3.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; text-align: center; border-right: 1px solid #cbd5e1;">pp. 28&ndash;29</td>
              <td style="padding: 3.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-align: center; border-right: 1px solid #cbd5e1;">___/14 &bull; ___/16</td>
              <td style="padding: 3.5px 5px; text-align: center;"><span style="display: inline-block; width: 10px; height: 10px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
            <tr style="background: #fef3c7;">
              <td style="padding: 3.5px 6px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #92400e; border-right: 1px solid #cbd5e1;">Mini-Mock</td>
              <td style="padding: 3.5px 6px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; color: #0f172a; border-right: 1px solid #cbd5e1;">Closed-Book AQA Paper 2B Mini-Mock (Q1 + Q3)</td>
              <td style="padding: 3.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">pp. 30&ndash;31</td>
              <td style="padding: 3.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1;">Total: ___/16</td>
              <td style="padding: 3.5px 5px; text-align: center;"><span style="display: inline-block; width: 10px; height: 10px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="border: 1.4px solid #1b365d; border-radius: 4px; padding: 6px 10px; background: #f8fafc; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; color: #1b365d; margin-bottom: 4px;">
          Exam-Hall Golden Rules for AQA Paper 2B (8145/2B/A &bull; 50 Minutes &bull; 40 Marks &bull; 0 SPaG)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; font-family: 'Inter', sans-serif; font-size: 7.55pt; color: #0f172a; line-height: 1.28;">
          <div><strong>1. Guard the Q1 Rule:</strong> Evaluate what Interpretation A claims against Norman context ONLY &mdash; zero provenance!</div>
          <div><strong>2. Balance Q2 Importance:</strong> Weigh short-term consequences against longer-term impact across William I &amp; William II’s reigns.</div>
          <div><strong>3. Q3 Cause &amp; Shift:</strong> Trace turning points chronologically with crisp causal connectives rather than isolated storytelling.</div>
          <div><strong>4. Specified Site Packs:</strong> Prepare your exam-year 8p Historic Environment Site Pack (Battle of Hastings 2027, White Tower 2028, or Castle Acre Priory 2029).</div>
        </div>
      </div>

      <div data-department-name="The History Department" style="text-align: center; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; flex-shrink: 0;">
        <strong style="color: #0f172a;"><span class="school-brand-target">The History Department</span> &bull; The History Revision Hub</strong> (historyrevisionhub.co.uk) &bull; Independent Publication &bull; Not endorsed by AQA
      </div>

      ${renderFooterStrip(32, 'AQA is a registered trademark of AQA Education • Not endorsed by AQA', true)}
    </div>
  </div>`;
}

function buildWorkbookData() {
  return {
    lessons: LESSON_CONFIGS,
    centrefold: CENTREFOLD_DATA,
    workout: WORKOUT_DATA,
    miniMock: MINI_MOCK_DATA,
  };
}

function buildWorkbookHtml() {
  let spreadsHtml = '';
  LESSON_CONFIGS.forEach((cfg) => {
    spreadsHtml += renderEnquiryVerso(cfg);
    spreadsHtml += renderEnquiryRecto(cfg);
  });

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Norman England, c1066–c1100 (AQA 8145/2B/A) — 32-Page Gold-Standard Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Lora:ital,wght@0,400;0,600;1,400&family=Playfair+Display:ital,wght@0,700;0,900;1,700&display=swap" rel="stylesheet">
  ${WORKBOOK_CSS}
</head>
<body>
  ${renderFrontCover()}
  ${spreadsHtml}
  ${renderCentrefoldCanvas()}
  ${renderWorkoutSpread()}
  ${renderColdMiniMockSpread()}
  ${renderBackCover()}

  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(2, Math.floor(availablePx / lineHPx));
        var workedCue = el.dataset.workedCue || '';
        var workedNote = el.dataset.workedNote || '';
        var rows = [];
        for (var i = 0; i < count; i++) {
          if (i === 0 && workedNote) {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; border-bottom: 1.0px solid #000000; box-sizing: border-box; display: flex; align-items: flex-end; padding-bottom: 2px; font-family: Inter, sans-serif; font-style: italic; color: #404040;">' +
                '<span style="width: 16mm; flex-shrink: 0; padding: 0 2.5px 0 0; font-size: 6.0pt; font-weight: 800; color: #000000; white-space: nowrap; overflow: hidden;">' +
                workedCue +
                '</span>' +
                '<span style="flex: 1; padding: 0 6px; font-size: 7.0pt; font-weight: 600; white-space: nowrap; overflow: hidden;">' +
                workedNote +
                '</span></div>',
            );
          } else {
            rows.push(
              '<div class="task-line" style="flex: 1; min-height: 0; border-bottom: 1.0px solid #000000; box-sizing: border-box;"></div>',
            );
          }
        }
        el.innerHTML = rows.join('');
      });
    }
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.readyState !== 'loading') autoFillWritingLines();
  </script>
</body>
</html>`;
}

async function compileWorkbook() {
  console.log('======================================================================');
  console.log('📘 COMPILING 32-PAGE GOLD-STANDARD PUPIL WORKBOOK (AQA 8145/2B/A)');
  console.log('======================================================================\n');

  const html = buildWorkbookHtml();
  const pubHtml = path.join(ROOT, 'public', 'units', 'aqa_norman_england', 'pupil_workbook.html');
  const srcHtml = path.join(ROOT, 'units', 'aqa_norman_england', 'pupil_workbook.html');
  const pdfPath = path.join(ROOT, 'public', 'pdfs', 'aqa_norman_england_pupil_workbook.pdf');

  fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
  fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  fs.writeFileSync(pubHtml, html, 'utf8');
  fs.writeFileSync(srcHtml, html, 'utf8');

  const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
  execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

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

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'domcontentloaded', timeout: 60000 });
    await Promise.race([page.evaluateHandle('document.fonts.ready'), new Promise((r) => setTimeout(r, 1500))]);
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
    });
    await new Promise((r) => setTimeout(r, 400));

    for (const pNum of [1, 2, 3, 26, 30, 32]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_norman_wb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      timeout: 120000,
    });
    await page.close();
  } finally {
    await browser.close();
  }

  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== TOTAL_PAGES) {
    throw new Error(`❌ Skia Spillover on Pupil Workbook: got ${parsed.numpages} pages (expected ${TOTAL_PAGES})!`);
  }
  const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Compiled & Verified 32-Page Gold-Standard Pupil Workbook (${parsed.numpages}/32p, ${mb} MB, 0px overflow) -> ${pdfPath}`);
}

module.exports = {
  buildWorkbookData,
  buildWorkbookHtml,
  compileWorkbook,
};

if (require.main === module) {
  compileWorkbook().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
