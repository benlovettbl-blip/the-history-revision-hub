/**
 * scripts/render_aqa_elizabethan_england_workbooks.cjs
 *
 * Compiles the 32-Page Dec 2026 Gold-Standard Pupil Workbook for
 * AQA GCSE (9-1) History Paper 2 Section B (8145/2B/C): Elizabethan England, c1568–1603:
 *  - public/units/aqa_elizabethan_england/pupil_workbook.html
 *  - units/aqa_elizabethan_england/pupil_workbook.html
 *  - public/pdfs/aqa_elizabethan_england_pupil_workbook.pdf (32/32 pages verified)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { renderVersoLessonQr, generateQrSvg } = require('./components/render_standard_cover.cjs');

const ROOT = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\696a1b13-cefc-4888-ba93-7eddd2d0f21f\\scratch\\print_previews_aqa_eliz';

const TOTAL_PAGES = 32;
const HUB_BASE = 'https://historyrevisionhub.co.uk';

const UNIT_DATA = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'aqa_elizabethan_england.json'), 'utf8'),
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
    'Privy Council', 'Patronage', 'Royal Prerogative', 'Monopolies', 'Gentry',
    'Hardwick Hall', 'Globe Theatre', 'Poor Law (1601)', 'Privateering', 'Middle Way',
    'Recusancy', 'Papal Bull', 'Puritans', 'Babington Plot', 'Spanish Armada',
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
        ? q.type === 'aqa_interpretation_8'
        : pick === 'q2'
          ? q.type === 'aqa_importance_8'
          : q.type === 'aqa_account_8',
    ) || epList[0];

  const qTypeLabel =
    qObj.type === 'aqa_interpretation_8'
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
    { code: '1.1', date: '1558–1590s', title: 'Court, Patronage & Key Ministers', leftCue: 'Court, Progresses, Burghley & Hatton', rightCue: 'Patronage, Walsingham & Council balance' },
    { code: '1.2', date: '1558–1603', title: 'Privy Council, Parliament & JPs', leftCue: 'Taxation, Wentworth & Prerogative', rightCue: '1601 Monopolies & shire JPs enforce laws' },
    { code: '1.3', date: '1558–1603', title: 'Female Rule, Marriage & Image', leftCue: 'Philip II, Dudley & Anjou suitors', rightCue: 'Virgin Queen portraits & foreign leverage' },
    { code: '1.4', date: '1591–1603', title: 'Cecil–Essex Rivalry & 1601 Rising', leftCue: 'Irish truce & sweet wines lost', rightCue: 'Essex executed (1601) & Golden Speech' },
    { code: '2.1', date: '1560s–1603', title: 'Gentry, Hardwick & Schools', leftCue: 'Great Rebuilding & grammar schools', rightCue: 'Prosperous gentry vs poorer labourers' },
    { code: '2.2', date: '1576–1603', title: 'Elizabethan Theatre & Pastimes', leftCue: '1576 Theatre, 1599 Globe & Shakespeare', rightCue: '1d admission & royal backing beat critics' },
  ],
  rightNodes: [
    { code: '2.3', date: '1568–1601', title: 'Poverty & 1601 Poor Law', leftCue: 'Population rise, harvests & enclosure', rightCue: 'Norwich model & national 1601 parish tax' },
    { code: '2.4', date: '1562–1600', title: 'Hawkins, Drake, Raleigh & Trade', leftCue: 'Slave voyages, Golden Hind & astrolabe', rightCue: 'Roanoke failure & 1600 East India Co.' },
    { code: '3.1', date: '1568–1593', title: 'Middle Way & Catholic Threat', leftCue: '1569 Rising, 1570 Bull & Campion', rightCue: 'Recusancy fines & priest treason laws' },
    { code: '3.2', date: '1559–1603', title: 'Grindal, Whitgift & Puritans', leftCue: 'Vestments clash & Grindal suspended', rightCue: 'Whitgift’s 3 Articles isolate radicals' },
    { code: '3.3', date: '1568–1587', title: 'Mary, Queen of Scots & Plots', leftCue: 'Ridolfi, Throckmorton & Babington', rightCue: 'Walsingham’s trap & 1587 execution' },
    { code: '3.4', date: '1585–1588', title: 'Spain & the 1588 Armada', leftCue: 'Nonsuch, Cadiz raid & crescent fleet', rightCue: 'Calais fireships, Gravelines & gales' },
  ],
};

const WORKOUT_DATA = {
  chronologyItems: [
    { letter: 'A', event: 'Sir Francis Drake returns to Plymouth completing his circumnavigation on the Golden Hind', year: 'Sept 1580' },
    { letter: 'B', event: 'Parliament passes the Act of Supremacy & Act of Uniformity establishing the ‘Middle Way’', year: '1559' },
    { letter: 'C', event: 'Mary, Queen of Scots is beheaded at Fotheringhay Castle after the Babington Plot', year: 'Feb 1587' },
    { letter: 'D', event: 'Robert Devereux, Earl of Essex leads a failed rebellion in London and is executed', year: 'Feb 1601' },
    { letter: 'E', event: 'Pope Pius V issues the Papal Bull Regnans in Excelsis excommunicating Elizabeth I', year: 'Feb 1570' },
    { letter: 'F', event: 'Parliament passes the national Elizabethan Poor Law categorising impotent, able-bodied & idle poor', year: '1601' },
    { letter: 'G', event: 'The Northern Earls of Northumberland & Westmorland lead the Catholic Northern Rebellion at Durham', year: 'Nov 1569' },
    { letter: 'H', event: 'English fireships scatter the Spanish Armada off Calais before the Battle of Gravelines', year: 'Aug 1588' },
    { letter: 'I', event: 'Archbishop John Whitgift enforces his strict Three Articles against Puritan clergymen', year: '1583' },
    { letter: 'J', event: 'Queen Elizabeth I grants a royal charter to the English East India Company for Asian spice trade', year: 'Dec 1600' },
  ],
  causeRows: [
    { cause: '1. Royal Finance, Monopolies & Golden Speech', prompt: 'How did war debts in the 1590s trigger parliamentary confrontation and Elizabeth’s 1601 tactical retreat?' },
    { cause: '2. 1570 Papal Bull & Seminary Priests', prompt: 'How did Regnans in Excelsis and Edmund Campion’s mission harden Elizabeth’s recusancy laws by 1585?' },
    { cause: '3. Population Growth & 1590s Bad Harvests', prompt: 'Why did rapid demographic pressure and harvest failures force Parliament into passing the 1601 Poor Law?' },
    { cause: '4. Treaty of Nonsuch & Cadiz Raid (1585–87)', prompt: 'How did English intervention in the Netherlands and Drake’s Cadiz attack provoke and delay Philip II’s 1588 Armada?' },
  ],
  q2Drill1: {
    question: 'Explain what was important about Sir Francis Walsingham’s spy network for Elizabeth I’s survival. [8 marks]',
  },
  q3Drill1: {
    question: 'Write an account of how Elizabeth I’s government dealt with poverty between 1567 and 1601. [8 marks]',
  },
};

const MINI_MOCK_DATA = {
  title: 'Paper 2B Closed-Book Mini-Mock: Conflict with Spain & Late Elizabethan Rule',
  interpA: {
    label: 'Interpretation A',
    provenance: 'Adapted from a maritime history lecture (2021)',
    text: 'Spain’s 1588 Armada failed almost entirely because Atlantic storms scattered Medina Sidonia’s ships after Gravelines. Philip II’s vast galleons actually matched English vessels in discipline and gunnery throughout the Channel run, and only freak summer gales saved Elizabeth I’s poorly supplied coastal defences from a Spanish landing in Kent.',
  },
  q1Stem: 'How convincing is Interpretation A about why the Spanish Armada was defeated in 1588? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
  q3Stem: 'Write an account of the ways in which factional rivalry between Robert Cecil and the Earl of Essex led to rebellion in 1601. [8 marks]',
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

// ============================================================================
// PAGE 1: SPLIT-COLUMN COLOUR COVER + 12-ROW PLC (LEGIBILITY GATE >= 7.5pt/7.8pt/9pt)
// ============================================================================
function renderFrontCover() {
  const coverB64 = getBase64Image('/images/aqa_elizabethan_england/cover_unit_elizabethan.jpg');
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_elizabethan_england`);

  const shortPlcTitles = [
    'Court, Patronage & Key Ministers (Burghley, Walsingham, Leicester)',
    'Privy Council, Parliament, Free Speech, Monopolies & Shire JPs',
    'Female Ruler Difficulties, Suitors (Philip II, Dudley, Anjou) & Image',
    'Cecil–Essex Faction, Ireland, 1601 Rebellion & Golden Speech',
    'A ‘Golden Age’? Living Standards, Gentry, Hardwick Hall & Schools',
    'Everyday Pastimes, The Globe, Shakespeare & Theatre Opposition',
    'Causes of Poverty, Vagabondage, Norwich & the 1601 Poor Law',
    'Hawkins’s Slave Voyages, Drake’s Circumnavigation, Roanoke & EIC',
    '1559 ‘Middle Way’, Northern Rebellion, 1570 Bull & Jesuits (Campion)',
    'Puritan Challenge: Vestments, Grindal’s Suspension & Whitgift’s Articles',
    'Mary, Queen of Scots: 1568 Arrival, Ridolfi, Babington & 1587 Execution',
    'Conflict with Spain, Cadiz Raid & 1588 Defeat of the Spanish Armada',
  ];

  const groups = [
    { header: 'Part 1: Elizabeth’s Court & Parliament, c1568–1603', indices: [0, 1, 2, 3] },
    { header: 'Part 2: Life in Elizabethan Times', indices: [4, 5, 6, 7] },
    { header: 'Part 3: Troubles at Home & Abroad, c1568–1603', indices: [8, 9, 10, 11] },
  ];

  const plcRowsHtml = groups
    .map((g) => {
      const hdr = `
      <tr style="background: #fdf2f4; border-bottom: 1px solid #94a3b8;">
        <td colspan="3" style="padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; color: #6b1d2f; text-transform: uppercase; letter-spacing: 0.25px;">
          ${esc(g.header)}
        </td>
      </tr>`;
      const rows = g.indices
        .map((idx) => {
          const cfg = LESSON_CONFIGS[idx];
          return `
        <tr style="border-bottom: 0.8px solid #cbd5e1; background: #ffffff;">
          <td style="padding: 2.3px 7px; font-family: 'Inter', sans-serif; font-size: 7.85pt; line-height: 1.18; color: #0f172a; border-right: 1px solid #cbd5e1;">
            <strong style="color: #6b1d2f;">${esc(cfg.prefix)}</strong> &bull; ${esc(shortPlcTitles[idx])} <span style="color: #475569; font-weight: 700;">(${cfg.pages})</span>
          </td>
          <td style="width: 13mm; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;">
            <span style="display: inline-block; width: 10px; height: 10px; border: 1.3px solid #6b1d2f; border-radius: 1.5px; background: #ffffff;"></span>
          </td>
          <td style="width: 13mm; text-align: center; vertical-align: middle;">
            <span style="display: inline-block; width: 10px; height: 10px; border: 1.3px solid #6b1d2f; border-radius: 1.5px; background: #ffffff;"></span>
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
      <!-- 1. Masthead -->
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #6b1d2f; padding-bottom: 2.5px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 8.1pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; color: #6b1d2f;">
          <span class="school-brand-target">The History Department</span> &bull; The History Revision Hub
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 7.9pt; font-weight: 800; text-transform: uppercase; color: #ffffff; background: #6b1d2f; padding: 1.5px 8px; border-radius: 2px;">
          AQA GCSE (9&ndash;1) &bull; Paper 2B (8145/2B/C)
        </span>
      </div>

      <!-- 2. Open Pupil Identity Bar & Main Title -->
      <div style="display: grid; grid-template-columns: 1.6fr 1fr 0.9fr; gap: 14px; font-family: 'Inter', sans-serif; font-size: 7.9pt; flex-shrink: 0;">
        <div style="display: flex; align-items: baseline;">
          <strong style="text-transform: uppercase; width: 42px; font-size: 7.6pt; color: #6b1d2f; font-weight: 800;">Name:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #6b1d2f; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="text-transform: uppercase; width: 40px; font-size: 7.6pt; color: #6b1d2f; font-weight: 800;">Class:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #6b1d2f; height: 12px;"></div>
        </div>
        <div style="display: flex; align-items: baseline;">
          <strong style="text-transform: uppercase; width: 46px; font-size: 7.6pt; color: #6b1d2f; font-weight: 800;">Target:</strong>
          <div style="flex: 1; border-bottom: 1.2px solid #6b1d2f; height: 12px;"></div>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; background: linear-gradient(135deg, #2d0c18 0%, #6b1d2f 100%); color: #ffffff; border-radius: 4px; padding: 6px 10px; gap: 10px; flex-shrink: 0;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: #fcd34d; margin-bottom: 1px;">
            British Depth Study Pupil Workbook (32 Pages &bull; Parts 1&ndash;3)
          </div>
          <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 17.5pt; font-weight: 900; margin: 0 0 1px 0; line-height: 1.06; color: #ffffff;">
            Elizabethan England, c1568&ndash;1603
          </h1>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #f8fafc; font-weight: 500;">
            Court &amp; Parliament &bull; Gentry, Theatre &amp; 1601 Poor Law &bull; Catholics, Puritans, Mary Stuart &amp; Armada
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2.5px; border-radius: 3px; flex-shrink: 0;">
          <div style="width: 13mm; height: 13mm;">${hubQr}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #2d0c18; line-height: 1.05;">Audio</span>
        </div>
      </div>

      <!-- 3. Split-Column Hero Plate & Overview Blurb -->
      <div style="border: 1.4px solid #6b1d2f; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="display: grid; grid-template-columns: 58mm 1fr; background: #ffffff;">
          <div style="height: 41mm; background: #1a070d; border-right: 1.4px solid #6b1d2f; display: flex; justify-content: center; align-items: center; overflow: hidden;">
            <img src="${coverB64}" alt="The Armada Portrait of Queen Elizabeth I, c1588, showing the Queen resting her hand on a globe" style="width: 100%; height: 100%; object-fit: contain;">
          </div>
          <div style="padding: 6px 10px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff;" data-cover-blurb-box>
            <div>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.25pt; line-height: 1.36; color: #0f172a; margin: 0 0 5px 0;">
                From 1568, Queen Elizabeth I defended an insecure Protestant crown by balancing rivals inside her Privy Council, steering Parliament through taxation and monopolies disputes, and turning royal marriage diplomacy into authority.
              </p>
              <p class="cover-blurb-p" style="font-family: 'Lora', Georgia, serif; font-size: 9.25pt; line-height: 1.36; color: #0f172a; margin: 0;">
                Inside these 32 pages, test whether Elizabethan society marked a true ‘Golden Age’ across gentry mansions, theatres, and the 1601 Poor Law before tracing Catholic plots, Mary Stuart’s trial, and the 1588 Armada.
              </p>
            </div>
            <div data-cover-key-question style="border-left: 3px solid #b45309; background: #fffbeb; padding: 3.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.7pt; line-height: 1.24; color: #0f172a; margin-top: 3px;">
              <strong style="color: #6b1d2f; text-transform: uppercase;">Key Question:</strong> <em>How did Elizabeth I survive four decades of internal and foreign crisis?</em>
            </div>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #334155; padding: 2px 8px; border-top: 1.1px solid #6b1d2f; background: #f8fafc;">
          <span><em>The Armada Portrait of Queen Elizabeth I, c1588</em></span>
          <span style="font-weight: 700;">Woburn Abbey / Public Domain</span>
        </div>
      </div>

      <!-- 4. Personal Learning Checklist (12 Canonical Enquiries) -->
      <div data-cover-checklist-box style="border: 1.4px solid #6b1d2f; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #6b1d2f; color: #ffffff; padding: 2.5px 8px; font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>AQA 8145/2B/C Personal Learning Checklist (c1568&ndash;1603)</span>
          <span>Tick as Mastered</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 1.2px solid #6b1d2f; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 2px 7px; text-align: left; border-right: 1px solid #cbd5e1;">Specification Part &amp; Canonical Enquiry</th>
              <th style="padding: 2px; text-align: center; border-right: 1px solid #cbd5e1; width: 13mm;">Taught</th>
              <th style="padding: 2px; text-align: center; width: 13mm;">Revised</th>
            </tr>
          </thead>
          <tbody>${plcRowsHtml}</tbody>
        </table>
      </div>

      <!-- 5. Paper 2B (8145/2B/C) Exam Tariffs -->
      <div style="border: 1.3px solid #6b1d2f; border-radius: 4px; overflow: hidden; background: #ffffff; flex-shrink: 0;">
        <div style="background: #2d0c18; color: #ffffff; padding: 2px 8px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between;">
          <span>AQA Paper 2 Section B (8145/2B/C) Exam Structure</span>
          <span>40 Marks &bull; 50 Minutes &bull; 0 SPaG</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; padding: 4px; background: #f8fafc;">
          <div style="border: 1px solid #cbd5e1; border-top: 2.5px solid #6b1d2f; background: #fff; padding: 3px 5px; border-radius: 2.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #6b1d2f;">Q1 &bull; 8m (10m)</div>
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
          <div style="border: 1px solid #cbd5e1; border-top: 2.5px solid #1e3a5f; background: #fff; padding: 3px 5px; border-radius: 2.5px;">
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #1e3a5f;">Q4 &bull; 16m (20m)</div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.5pt; color: #0f172a; line-height: 1.18;">Specified Site essay in 8p Site Pack (0 SPaG).</div>
          </div>
        </div>
      </div>

      ${renderFooterStrip(1, 'Independent Publication • Not endorsed by AQA • History Revision Hub', true)}
    </div>
  </div>`;
}

// ============================================================================
// PAGES 2, 4, 6 ... 24 (VERSO): DEC 2026 BORDERLESS OPEN EXERCISE-BOOK CANVAS
// ============================================================================
function renderEnquiryVerso(cfg) {
  const qrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_elizabethan_england&lesson=${cfg.lessonId}`);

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
      ? `data-worked-cue="Q1. 1533–68" data-worked-note="[MODELLED Q1 NOTE] Boleyn executed 1536; Tower 1554 &rarr; bred Tudor caution; fluent in six languages"`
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

      ${renderFooterStrip(cfg.leftPage, `${cfg.prefix} Structured Notes • Elizabeth, c1568–1603 (AQA 8145/2B/C)`)}
    </div>
  </div>`;
}

// ============================================================================
// PAGES 3, 5, 7 ... 25 (RECTO): AQA PAPER 2B Q1 / Q2 / Q3 EXAM PRACTICE
// ============================================================================
function renderEnquiryRecto(cfg) {
  const qObj = cfg.qObj;
  const isQ1 = qObj.type === 'aqa_interpretation_8';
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
  if (isQ1 && qObj.source_stimuli && qObj.source_stimuli[0]) {
    const stim = qObj.source_stimuli[0];
    stimulusHtml = `
    <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; background: #ffffff; margin-bottom: 5px; flex-shrink: 0;">
      <div style="background: #000000; color: #ffffff; padding: 2px 7px; display: flex; justify-content: space-between; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase;">
        <span>${esc(stim.label || 'Interpretation A')} &bull; ${esc(stim.title || stim.provenance || 'Modern Historical Interpretation')}</span>
        <span>Test Against Knowledge Only</span>
      </div>
      <div style="padding: 6px 9px;">
        <p style="font-family: 'Georgia', serif; font-size: 8.6pt; line-height: 1.4; font-style: italic; margin: 0 0 4px 0; color: #000000;">&ldquo;${esc(stim.quote)}&rdquo;</p>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 700; color: #000000; border-top: 0.8px dashed #000000; padding-top: 3px;">
          <strong>Paper 2B Q1 Law:</strong> Judge ONLY how historically accurate the claims inside Interpretation A are &mdash; do NOT write about author bias, date, or provenance.
        </div>
      </div>
    </div>`;
  } else {
    stimulusHtml = `
    <div style="border-top: 1.2px solid #000000; border-bottom: 1.2px solid #000000; padding: 4px 2px; margin-bottom: 5px; font-family: 'Inter', sans-serif; font-size: 7.4pt; line-height: 1.32; color: #000000; flex-shrink: 0;">
      <strong>Exam Strategy (${isQ2 ? 'Q2 Explain Importance' : 'Q3 Narrative Account'} &bull; 10 Mins):</strong>
      ${
        isQ2
          ? 'Write two focused paragraphs explaining BOTH <em>immediate significance at the time</em> and <em>longer-term political, social, or religious consequences</em> using precise Elizabethan names and dates.'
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

// ============================================================================
// PAGES 26–27: CENTREFOLD 12-NODE CHRONOLOGICAL MIND-MAP SPINE
// ============================================================================
function renderCentrefoldCanvas() {
  const qrSvg = generateQrSvg(`${HUB_BASE}/?view=mindmaps&unit=aqa_elizabethan_england`);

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
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 800; text-transform: uppercase;">Court, Parliament, Gentry &amp; Culture (Enquiries 1&ndash;6)</span>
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
            Poverty, Global Voyages, Religion &amp; Spain (Turning Points 7&ndash;12)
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

// ============================================================================
// PAGES 28–29: MASTER CONSOLIDATION WORKOUT
// ============================================================================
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
          Sequencing Elizabeth’s Reign (c1568&ndash;1603) &amp; Causal Turning Points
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
              <th style="padding: 2px 5px; text-align: left; border-right: 1px solid #ffffff;">AQA 8145/2B/C Specification Milestone</th>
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
          Synoptic AQA Paper 2B Written Drills (Espionage &amp; Poor Relief)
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

// ============================================================================
// PAGES 30–31: CLOSED-BOOK PAPER 2B MINI-MOCK (16 MARKS • 20 MINS)
// ============================================================================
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

// ============================================================================
// PAGE 32: EDITORIAL BACK COVER (>= 7.5pt LEGIBILITY ON ALL COPY)
// ============================================================================
function renderBackCover() {
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_elizabethan_england`);

  const rowsHtml = LESSON_CONFIGS.map(
    (l) => `
      <tr style="border-bottom: 0.9px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 3px 6px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #6b1d2f; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.prefix}</td>
        <td style="padding: 3px 6px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 700; color: #0f172a; border-right: 1px solid #cbd5e1;">${esc(l.cleanTitle)}</td>
        <td style="padding: 3px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 700; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.pages}</td>
        <td style="padding: 3px 5px; font-family: 'Inter', sans-serif; font-size: 7.5pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.qTypeLabel.split(' ')[0]}: ___/8</td>
        <td style="padding: 3px 5px; text-align: center; width: 12mm;"><span style="display: inline-block; width: 10px; height: 10px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
      </tr>`,
  ).join('');

  return `
  <div class="page page-container verso-page back-cover-page" id="page-32" style="padding: 5mm 9mm 5mm 6mm !important; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 6px;">
      <div style="background: linear-gradient(135deg, #2d0c18 0%, #6b1d2f 100%); color: #ffffff; border-radius: 4px; padding: 7px 11px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; color: #fcd34d; text-transform: uppercase; letter-spacing: 0.5px;">
            Progress Tracker &amp; Assessment Record &bull; AQA 8145/2B/C
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.5pt; font-weight: 900; margin: 1px 0 0 0; color: #ffffff;">
            Elizabethan England, c1568&ndash;1603: Mastery Log
          </h2>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2.5px; border-radius: 3px;">
          <div style="width: 13mm; height: 13mm;">${hubQr}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.5pt; font-weight: 900; color: #2d0c18; line-height: 1.05;">Hub</span>
        </div>
      </div>

      <div style="border: 1.4px solid #6b1d2f; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #6b1d2f; color: #ffffff; padding: 3px 8px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between;">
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

      <div style="border: 1.4px solid #6b1d2f; border-radius: 4px; padding: 6px 10px; background: #f8fafc; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.8pt; font-weight: 900; text-transform: uppercase; color: #6b1d2f; margin-bottom: 4px;">
          Exam-Hall Golden Rules for AQA Paper 2B (8145/2B/C &bull; 50 Minutes &bull; 40 Marks &bull; 0 SPaG)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; font-family: 'Inter', sans-serif; font-size: 7.55pt; color: #0f172a; line-height: 1.28;">
          <div><strong>1. Guard the Q1 Rule:</strong> Evaluate what Interpretation A claims against Elizabethan context ONLY &mdash; zero provenance!</div>
          <div><strong>2. Balance Q2 Importance:</strong> Weigh short-term political/social consequences against longer-term impact across the reign.</div>
          <div><strong>3. Q3 Cause &amp; Shift:</strong> Trace turning points chronologically with crisp causal connectives rather than isolated storytelling.</div>
          <div><strong>4. Specified Site Packs:</strong> Prepare your exam-year 8p Historic Environment Site Pack (Armada 2027, Kenilworth 2028, or Burghley 2029).</div>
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
  <title>Elizabethan England, c1568–1603 (AQA 8145/2B/C) — 32-Page Gold-Standard Pupil Workbook</title>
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
  console.log('📘 COMPILING 32-PAGE GOLD-STANDARD PUPIL WORKBOOK (AQA 8145/2B/C)');
  console.log('======================================================================\n');

  const html = buildWorkbookHtml();
  const pubHtml = path.join(ROOT, 'public', 'units', 'aqa_elizabethan_england', 'pupil_workbook.html');
  const srcHtml = path.join(ROOT, 'units', 'aqa_elizabethan_england', 'pupil_workbook.html');
  const pdfPath = path.join(ROOT, 'public', 'pdfs', 'aqa_elizabethan_england_pupil_workbook.pdf');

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
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
    });
    await new Promise((r) => setTimeout(r, 400));

    for (const pNum of [1, 2, 3, 26, 30, 32]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_elizabethan_wb_p${String(pNum).padStart(2, '0')}.png`),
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
