/**
 * scripts/render_cie_20c_core_workbooks.cjs
 *
 * Compiles the 32-Page (8 folded A3 sheets) Pupil Workbook for
 * Cambridge IGCSE History (0470/0977) Option B Core:
 * The Twentieth Century: International Relations since 1919 (`cie_20c_core`).
 *
 * Zero SPaG marks on ALL papers/questions. Pure #000000 monochrome interior (pp. 2–31).
 * 0px overflow via check_overflows.cjs --strict + exact 32-page Skia pdf-parse gate.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { generateQrSvg } = require('./components/render_standard_cover.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');
const { renderGcseOpenVerso, getGcseOpenVersoScript } = require('./components/render_gcse_open_verso.cjs');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'cie_20c_core';
const HUB_BASE = 'https://historystep.co.uk';
const TOTAL_PAGES = 32;
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\fc0eacf3-170c-4629-8dd7-1e7f0c9e55c8\\scratch\\print_previews';

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relativePath) {
  if (!relativePath) return '';
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  const cand = path.join(ROOT, 'public', cleanPath);
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    const ext = path.extname(cand).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    return 'data:' + mime + ';base64,' + fs.readFileSync(cand).toString('base64');
  }
  return '';
}

function cleanStem(q) {
  return String(q || '').replace(/\s*\[\d+\s*marks?\]\s*$/i, '').trim();
}

const cmeGoldenSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract GOLDEN_STYLE');
const GOLDEN_STYLE = styleBlockMatch[0];

function renderClassicFooter(pageNum) {
  if (pageNum % 2 === 0) {
    return `<div class="page-footer-strip"><span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span><span class="footer-quip" style="text-align:right;">For Cambridge IGCSE History (0470/0977) &bull; The Twentieth Century Core, 1919&ndash;1989</span></div>`;
  }
  return `<div class="page-footer-strip"><span class="footer-quip" style="text-align:left;">HistoryStep &bull; Independent IGCSE Workbook (Not Endorsed by Cambridge)</span><span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span></div>`;
}

function buildLessonConfig(lesson, idx) {
  const num = idx + 1;
  const leftPage = 2 + idx * 2;
  const rightPage = leftPage + 1;
  const qs = lesson.exam_practice.questions;
  const qDesc = qs[0];
  const qSecond = qs[1];
  const qThird = qs[2];
  const stages = lesson.narrative_blocks.map((b, sIdx) => ({
    num: sIdx + 1,
    title: b.title,
    date: b.date,
    question: b.question,
    questionHeading: b.question,
    cue: b.date,
  }));
  return {
    id: lesson.id,
    lessonId: lesson.id,
    slug: lesson.slug,
    num,
    code: lesson.prefix,
    subTitle: lesson.title.replace(/^KT\s*\d+\.\d+:\s*/, ''),
    inquiryQuestion: lesson.enquiry,
    textbookPages: `pp. ${num * 2 + 2}–${num * 2 + 3}`,
    leftPage,
    rightPage,
    stages,
    spineMode: 'chronological',
    vocabBank: (lesson.vocab || []).map((v) => v.term).slice(0, 8),
    qDesc,
    qSecond,
    qThird,
    sources: lesson.sources || [],
  };
}

function renderFrontCover(lessons) {
  const coverB64 = getBase64Image(UNIT_DATA.cover_image);
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=${UNIT_ID}`);

  const ktHeaders = [
    'KT 1: Was the Treaty of Versailles fair? (1919–1923)',
    'KT 2: To what extent was the League of Nations a success? (1920–1936)',
    'KT 3: How far was Hitler’s foreign policy to blame for war in 1939?',
    'KT 4: Who was to blame for the Cold War? (1945–1949)',
    'KT 5: How effectively did the USA contain communism? (1950–1975)',
    'KT 6: How secure was the USSR’s control over Eastern Europe? (1956–1989)',
  ];

  const plcRows = lessons
    .map((l, idx) => {
      const hdr =
        idx % 2 === 0
          ? `
      <tr style="background:#e6f4f1; border-top:1px solid #99d5c9; border-bottom:1px solid #99d5c9;">
        <td colspan="3" style="padding:2.8px 7px; font-family:'Inter',sans-serif; font-size:7.8pt; font-weight:900; color:#0f766e; text-transform:uppercase; letter-spacing:0.25px; line-height:1.15;">
          ${esc(ktHeaders[idx / 2])}
        </td>
      </tr>`
          : '';
      return `${hdr}
      <tr style="border-bottom:0.8px solid #cbd5e1; background:#ffffff;">
        <td style="padding:3.2px 7px; font-family:'Inter',sans-serif; font-size:8.4pt; line-height:1.18; color:#0f172a; border-right:1px solid #cbd5e1;">
          <strong style="color:#0f766e;">${esc(l.code)}</strong> &bull; <span style="font-weight:700;">${esc(l.subTitle)}</span> <span style="color:#64748b; font-weight:600; font-size:7.8pt;">(pp. ${l.leftPage}&ndash;${l.rightPage})</span>
        </td>
        <td style="width:14mm; text-align:center; vertical-align:middle; border-right:1px solid #cbd5e1;">
          <span style="display:inline-block; width:10px; height:10px; border:1.2px solid #0f172a; border-radius:2px; background:#fff;"></span>
        </td>
        <td style="width:14mm; text-align:center; vertical-align:middle;">
          <span style="display:inline-block; width:10px; height:10px; border:1.2px solid #0f172a; border-radius:2px; background:#fff;"></span>
        </td>
      </tr>`;
    })
    .join('');

  const qStrip = [
    ['P1 (a) &bull; Recall &amp; Describe', '4m (~5m)', '#0f766e', '#ccfbf1', 'Four concise, accurate factual points from knowledge. Zero SPaG marks.'],
    ['P1 (b) &bull; Explain Why', '6m (~8m)', '#0369a1', '#e0f2fe', 'Two developed causal reasons clearly linked to the question. Zero SPaG marks.'],
    ['P1 (c) &bull; How Far Do You Agree?', '10m (~14m)', '#b45309', '#fef3c7', 'Both sides weighed with evidence + a direct supported verdict. Zero SPaG marks.'],
    ['P2 &bull; Source Enquiry', '7–9m (~11–14m)', '#991b1b', '#fee2e2', 'Detail, provenance &amp; own knowledge; hypothesis tests all sources. Zero SPaG.'],
  ]
    .map(
      ([title, m, col, bg, desc]) => `
      <div style="border:1.1px solid #0f172a; border-top:2.5px solid ${col}; border-radius:3px; padding:3px 6px; background:#ffffff;">
        <div style="display:flex; justify-content:space-between; align-items:center; font-family:'Inter',sans-serif; margin-bottom:1.5px; gap:4px;">
          <strong style="font-size:7.5pt; color:#0f172a; text-transform:uppercase;">${title}</strong>
          <span style="font-size:7.5pt; font-weight:900; background:${bg}; color:${col}; padding:0.5px 4.5px; border-radius:2px; white-space:nowrap;">${m}</span>
        </div>
        <div style="font-family:'Inter',sans-serif; font-size:7.5pt; color:#334155; line-height:1.16;">${desc}</div>
      </div>`,
    )
    .join('');

  return `
  <div class="page page-container front-cover-page" id="page-1" style="padding:4mm 6.5mm; background:#ffffff;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:3.5px;">
      <!-- 1. Department & Exam Board Masthead -->
      <div data-department-name="The History Department" style="display:flex; justify-content:space-between; align-items:center; border-bottom:2.5px solid #0f766e; padding-bottom:2px; flex-shrink:0;">
        <div style="font-family:'Inter',sans-serif; font-size:7.7pt; font-weight:900; color:#0f766e; text-transform:uppercase; letter-spacing:0.4px;">
          <span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP
        </div>
        <div style="font-family:'Inter',sans-serif; font-size:7.5pt; font-weight:800; color:#fff; background:#0f766e; padding:1.5px 8px; border-radius:2px; text-transform:uppercase;">
          For Cambridge IGCSE (0470/0977) &bull; Option B Core
        </div>
      </div>

      <!-- 2. Dark Gradient Hero Title Banner + QR + Pupil Identity -->
      <div style="background:linear-gradient(135deg, #0f172a 0%, #0f766e 100%); color:#ffffff; border-radius:4px; padding:5.5px 10px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
          <div style="min-width:0; flex:1;">
            <div style="font-family:'Inter',sans-serif; font-size:7.5pt; font-weight:800; text-transform:uppercase; letter-spacing:0.55px; color:#fcd34d; margin-bottom:1.5px;">
              Cambridge IGCSE Option B Core Pupil Workbook &bull; 32 Pages &bull; Zero SPaG Marks
            </div>
            <h1 style="font-family:'Playfair Display',Georgia,serif; font-size:16.2pt; font-weight:900; margin:0 0 1.5px 0; line-height:1.06; color:#ffffff;">
              The Twentieth Century: International Relations since 1919
            </h1>
            <div style="font-family:'Inter',sans-serif; font-size:7.6pt; color:#e2e8f0; font-weight:500;">
              Versailles &bull; The League of Nations &bull; Appeasement &amp; WWII &bull; Cold War &amp; Collapse of Soviet Control
            </div>
          </div>
          <div style="display:flex; flex-direction:column; align-items:center; background:#ffffff; padding:2.5px; border-radius:3px; flex-shrink:0;">
            <div style="width:13.5mm; height:13.5mm;">${hubQr}</div>
            <span data-qr-caption style="font-family:'Inter',sans-serif; font-size:5.6pt; font-weight:900; color:#0f172a; text-transform:uppercase; margin-top:1px;">Audio &bull; App</span>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1.4fr 0.9fr 0.7fr; gap:8px; margin-top:4.5px; padding-top:4px; border-top:1px solid rgba(255,255,255,0.28); font-family:'Inter',sans-serif; font-size:7.6pt; font-weight:700;">
          <div style="display:flex; align-items:baseline; gap:5px;"><span>Name:</span><span class="line" style="flex:1; border-bottom:1.2px solid #ffffff; height:10px; display:inline-block;"></span></div>
          <div style="display:flex; align-items:baseline; gap:5px;"><span>Class:</span><span class="line" style="flex:1; border-bottom:1.2px solid #ffffff; height:10px; display:inline-block;"></span></div>
          <div style="display:flex; align-items:baseline; gap:5px;"><span>Target:</span><span class="line" style="flex:1; border-bottom:1.2px solid #ffffff; height:10px; display:inline-block;"></span></div>
        </div>
      </div>

      <!-- 3. 2-Column Documentary Cover Feature -->
      <div style="display:grid; grid-template-columns:1.05fr 0.95fr; gap:7px; border:1.3px solid #0f172a; border-radius:4px; padding:5px; background:#f8fafc; flex-shrink:0;">
        <div style="display:flex; flex-direction:column;">
          <div style="height:42mm; background:#0f172a; border-radius:3px; overflow:hidden; display:flex; align-items:center; justify-content:center;">
            <img src="${coverB64}" alt="Crowds gathered along the Berlin Wall at the Brandenburg Gate, November 1989" style="width:100%; height:100%; object-fit:cover; object-position:center 45%;">
          </div>
          <div style="font-family:'Inter',sans-serif; font-size:7.5pt; color:#334155; margin-top:2px; line-height:1.15;">
            <strong>Archival Plate:</strong> Brandenburg Gate &amp; Berlin Wall, Nov 1989 (USAF Public Domain, National Archives).
          </div>
        </div>
        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:4px; font-family:'Inter',sans-serif;">
          <div>
            <div style="font-size:7.5pt; font-weight:900; text-transform:uppercase; color:#b45309; letter-spacing:0.3px; margin-bottom:2px;">
              Look Closely &bull; 3 Details to Spot
            </div>
            <ul style="margin:0; padding-left:13px; font-size:7.5pt; line-height:1.2; color:#0f172a;">
              <li style="margin-bottom:2px;">Ordinary Berliners climbing the concrete wall beneath the Brandenburg Gate after borders opened on 9 November 1989.</li>
              <li style="margin-bottom:2px;">The Berlin Wall had stood since August 1961 to halt nearly three million East Germans fleeing west for freedom.</li>
              <li>Seventy years earlier, victors had gathered at Versailles hoping to build a peace that would never break again.</li>
            </ul>
          </div>
          <div style="border:1.2px solid #0f766e; border-left:3.5px solid #b45309; background:#ffffff; border-radius:3px; padding:3.5px 6px;">
            <div style="font-size:7.5pt; font-weight:900; text-transform:uppercase; color:#0f766e; margin-bottom:1px;">Class Discussion Prompt</div>
            <div style="font-family:'Playfair Display',Georgia,serif; font-size:7.8pt; font-weight:700; font-style:italic; color:#0f172a; line-height:1.18;">
              Across seventy years from Versailles in 1919 to Berlin in 1989, what broke peace most repeatedly: harsh treaties, weak institutions, or rival ideologies?
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Grouped Key Topics 1–6 Course Contents Checklist -->
      <div style="border:1.3px solid #0f172a; border-radius:4px; overflow:hidden; flex:1; min-height:0; display:flex; flex-direction:column;">
        <div style="background:#0f766e; color:#ffffff; padding:2.5px 7px; font-family:'Inter',sans-serif; font-size:7.6pt; font-weight:900; text-transform:uppercase; display:flex; justify-content:space-between; flex-shrink:0;">
          <span>Course Contents &amp; Topic Checklist &bull; Cambridge 0470 / 0977 (1919&ndash;1989)</span>
          <span>Tick as You Master Each Enquiry</span>
        </div>
        <table style="width:100%; height:100%; border-collapse:collapse; flex:1;">
          <thead>
            <tr style="background:#f1f5f9; border-bottom:1.1px solid #0f172a; font-family:'Inter',sans-serif; font-size:7.5pt; text-transform:uppercase; color:#0f172a; height:5.8mm;">
              <th style="padding:1.5px 7px; text-align:left; border-right:1px solid #cbd5e1;">Key Topic &amp; Enquiry Spread</th>
              <th style="padding:1.5px; text-align:center; border-right:1px solid #cbd5e1; width:14mm;">Taught</th>
              <th style="padding:1.5px; text-align:center; width:14mm;">Revised</th>
            </tr>
          </thead>
          <tbody>${plcRows}</tbody>
        </table>
      </div>

      <!-- 5. 2x2 Cambridge IGCSE Exam Question Tariffs Grid -->
      <div style="flex-shrink:0;">
        <div style="font-family:'Inter',sans-serif; font-size:7.5pt; font-weight:900; text-transform:uppercase; color:#0f766e; margin-bottom:2px; display:flex; justify-content:space-between;">
          <span>Cambridge IGCSE (0470/0977) Option B Exam Tariffs</span>
          <span>Paper 1 Core (60 Marks) &bull; Paper 2 Sources (40 Marks) &bull; Zero SPaG</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:4px;">${qStrip}</div>
      </div>

      <div style="text-align:center; font-family:'Inter',sans-serif; font-size:7.5pt; color:#475569; flex-shrink:0;">
        Independent HistoryStep resource aligned to Cambridge IGCSE (0470/0977) &bull; Not endorsed by Cambridge International Education
      </div>
    </div>
  </div>`;
}

function renderLessonSpread(cfg) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=${UNIT_ID}&lesson=${cfg.lessonId}`;
  const versoHtml = renderGcseOpenVerso({
    unitId: UNIT_ID,
    lessonId: cfg.lessonId,
    pageNum: cfg.leftPage,
    totalPages: TOTAL_PAGES,
    code: `${cfg.code} &bull; Enquiry ${String(cfg.num).padStart(2, '0')}`,
    inquiryQuestion: cfg.inquiryQuestion,
    subTitle: cfg.subTitle,
    textbookPages: cfg.textbookPages,
    hubUrl: lessonUrl,
    stages: cfg.stages,
    spineMode: cfg.spineMode,
    vocabBank: cfg.vocabBank,
    workedCue: cfg.leftPage === 2 ? 'Jan–Jun 1919' : '',
    workedNote: cfg.leftPage === 2 ? 'Big Three clash at Paris: Wilson (14 Points), Clemenceau (security), Lloyd George (trade) → compromise' : '',
    pageStyle: 'padding: 4mm 6mm;',
    footerHtml: renderClassicFooter(cfg.leftPage),
  });

  const q1 = cfg.qDesc;
  const q2 = cfg.qThird || cfg.qSecond;
  const isP2 = /\bSource[s]?\s+[A-E]\b/i.test(q2.question || '') || q2.marks === 7 || q2.marks === 8 || q2.marks === 9;
  const targetMins = q2.time_minutes || 18;
  const trimCleanCue = (txt, maxLen = 250) => {
    const clean = String(txt || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen);
    const lastSent = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
    if (lastSent >= 110) return cut.slice(0, lastSent + 1);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\-–—]+$/, '') + '…';
  };
  const letterMatch = String(q2.question || '').match(/\bStudy\s+Source\s+([A-E])\b/i);
  const srcIdx = letterMatch ? (letterMatch[1].toUpperCase().charCodeAt(0) - 65) : 0;
  const matchedSrc = (cfg.sources && cfg.sources[srcIdx]) || (cfg.sources && cfg.sources[0]);
  const srcLetter = letterMatch ? `Source ${letterMatch[1].toUpperCase()}` : 'Source A';
  const srcNote = isP2 && matchedSrc
    ? `<div style="border-bottom:1px solid #000; padding:3px 6px; font-family:'Lora',Georgia,serif; font-size:7.1pt; line-height:1.22; background:#f8fafc;">
        <strong>Extract Cue &bull; ${esc(srcLetter)} (${esc(matchedSrc.title)}):</strong> &ldquo;${esc(trimCleanCue(matchedSrc.quote || matchedSrc.context || '', 260))}&rdquo;
      </div>`
    : '';

  const rectoHtml = `
  <div class="page page-container recto-page interior-monochrome" id="page-${cfg.rightPage}" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #000; padding-bottom:2px; margin-bottom:4px; flex-shrink:0;">
        <span style="font-family:'Inter',sans-serif; font-size:7.1pt; font-weight:900; text-transform:uppercase;">${esc(cfg.code)} &bull; Cambridge 0470/0977 Exam Practice (Zero SPaG)</span>
        <span style="font-family:'Inter',sans-serif; font-size:6.8pt; font-weight:800;">${q1.marks + q2.marks} Marks Total</span>
      </div>

      <div style="border:1.3px solid #000; border-radius:3px; padding:4px 7px; margin-bottom:4px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
          <strong style="font-family:'Inter',sans-serif; font-size:7.0pt; text-transform:uppercase;">Task 1 &bull; Paper 1 (a) Recall &amp; Describe (5 mins)</strong>
          <span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900; border:1.2px solid #000; padding:0.5px 6px; border-radius:2px; background:#f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="font-family:'Playfair Display',Georgia,serif; font-size:8.4pt; font-weight:800; line-height:1.18; margin-bottom:2px;">${esc(cleanStem(q1.question))} <span style="white-space:nowrap;">[4 marks]</span></div>
        <div style="height:8.5mm; border-bottom:1.05px solid #000;"></div>
        <div style="height:8.5mm; border-bottom:1.05px solid #000;"></div>
        <div style="height:8.5mm; border-bottom:1.05px solid #000;"></div>
        <div style="height:8.5mm; border-bottom:1.05px solid #000;"></div>
      </div>

      <div style="border:1.4px solid #000; border-radius:3px; display:flex; flex-direction:column; flex:1; min-height:0; overflow:hidden; margin-bottom:3px;">
        <div style="display:flex; justify-content:space-between; align-items:center; padding:3.5px 7px; border-bottom:1.2px solid #000; background:#f4f4f5;">
          <strong style="font-family:'Inter',sans-serif; font-size:7.0pt; text-transform:uppercase;">Task 2 &bull; ${isP2 ? 'Paper 2 Document Question' : 'Paper 1 (c) Balanced Evaluation'} (${targetMins} mins)</strong>
          <span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900; border:1.2px solid #000; padding:0.5px 6px; border-radius:2px; background:#fff;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / ${q2.marks}</span>
        </div>
        <div style="padding:4px 7px; border-bottom:1px solid #000; font-family:'Playfair Display',Georgia,serif; font-size:8.4pt; font-weight:800; line-height:1.18;">
          ${esc(cleanStem(q2.question))} <span style="white-space:nowrap;">[${q2.marks} marks]</span>
        </div>
        ${srcNote}
        <div style="padding:2px 7px; border-bottom:1px solid #000; font-family:'Inter',sans-serif; font-size:6.2pt; background:#fff;">
          <strong>Method Check:</strong> ${isP2 ? 'Quote source details + check provenance/purpose + test with own knowledge.' : 'Paragraph 1: Support statement. Paragraph 2: Counter-argument. Paragraph 3: Direct judgement.'} <strong>Zero SPaG marks.</strong>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; padding:0 6px;"></div>
      </div>

      ${renderClassicFooter(cfg.rightPage)}
    </div>
  </div>`;

  return versoHtml + rectoHtml;
}

function renderCentrefoldCanvas(lessons) {
  const mkNodes = (slice) => slice
    .map((l) => `
      <div style="border:1.2px solid #000; border-radius:3px; padding:4px 7px; display:flex; flex-direction:column; flex:1; min-height:0;">
        <div style="font-family:'Inter',sans-serif; font-size:7.2pt; font-weight:900; border-bottom:1px solid #000; padding-bottom:1.5px; margin-bottom:2px;">
          ${esc(l.code)} &bull; ${esc(l.subTitle)}
        </div>
        <div style="font-family:'Inter',sans-serif; font-size:6.2pt; margin-bottom:2px;"><strong>Cause &rarr; Turning Point &rarr; Consequence:</strong></div>
        <div style="flex:1; border-bottom:0.9px dashed #000; min-height:7mm;"></div>
        <div style="flex:1; border-bottom:0.9px dashed #000; min-height:7mm;"></div>
      </div>`)
    .join('');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-26" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;">
      <div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">Master Revision Spine &bull; Part I: Key Topics 1&ndash;3 (1919&ndash;1939)</strong></div>
      <div style="display:flex; flex-direction:column; gap:5px; flex:1; min-height:0;">${mkNodes(lessons.slice(0, 6))}</div>
      ${renderClassicFooter(26)}
    </div>
  </div>
  <div class="page page-container recto-page interior-monochrome" id="page-27" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;">
      <div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">Master Revision Spine &bull; Part II: Key Topics 4&ndash;6 (1945&ndash;1989)</strong></div>
      <div style="display:flex; flex-direction:column; gap:5px; flex:1; min-height:0;">${mkNodes(lessons.slice(6, 12))}</div>
      ${renderClassicFooter(27)}
    </div>
  </div>`;
}

function renderWorkoutSpread() {
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-28" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;">
      <div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">Synoptic Chronology Workout &bull; Sequence 12 Key Turning Points (1919&ndash;1989)</strong></div>
      <table style="width:100%; border-collapse:collapse; font-family:'Inter',sans-serif; font-size:7.2pt; flex:1;">
        <thead><tr style="background:#f4f4f5;"><th style="border:1.1px solid #000; padding:3px; width:14mm;">Order</th><th style="border:1.1px solid #000; padding:3px; width:24mm;">Year</th><th style="border:1.1px solid #000; padding:3px; text-align:left;">Event &amp; One-Line Causal Link to Next Crisis</th></tr></thead>
        <tbody>
          ${['Berlin Blockade & Airlift','Abyssinian Crisis & Hoare-Laval','Treaty of Versailles signed','Prague Spring & Brezhnev Doctrine','Munich Agreement (Sudetenland)','Ruhr Crisis & hyperinflation','Fall of the Berlin Wall','Remilitarisation of Rhineland','Yalta & Potsdam conferences','Manchurian Crisis (Lytton)','Cuban Missile Crisis (13 days)','Nazi–Soviet Pact & Poland'].map((ev) => `<tr><td style="border:1px solid #000; text-align:center;"></td><td style="border:1px solid #000;"></td><td style="border:1px solid #000; padding:3px 6px;"><strong>${ev}:</strong></td></tr>`).join('')}
        </tbody>
      </table>
      ${renderClassicFooter(28)}
    </div>
  </div>
  <div class="page page-container recto-page interior-monochrome" id="page-29" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;">
      <div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">Paper 1 (c) &amp; Paper 2 Comparison Planner &bull; Weighing Responsibility</strong></div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; flex:1; min-height:0;">
        ${['KT1: Was Versailles Fair?','KT2: Why Did the League Fail?','KT3: Who Caused WWII (1939)?','KT4: Who Started the Cold War?','KT5: Did Containment Work?','KT6: Why Did 1989 Happen?'].map((t) => `<div style="border:1.2px solid #000; border-radius:3px; padding:4px 6px; display:flex; flex-direction:column;">
          <strong style="font-family:'Inter',sans-serif; font-size:7.1pt; border-bottom:1px solid #000; padding-bottom:2px; margin-bottom:2px;">${t}</strong>
          <div style="font-family:'Inter',sans-serif; font-size:6.2pt;">Factor A / Agree:</div><div style="flex:1; border-bottom:0.8px dashed #000;"></div>
          <div style="font-family:'Inter',sans-serif; font-size:6.2pt; margin-top:2px;">Factor B / Disagree:</div><div style="flex:1; border-bottom:0.8px dashed #000;"></div>
          <div style="font-family:'Inter',sans-serif; font-size:6.2pt; margin-top:2px;">My Verdict:</div><div style="flex:1; border-bottom:0.8px dashed #000;"></div>
        </div>`).join('')}
      </div>
      ${renderClassicFooter(29)}
    </div>
  </div>`;
}

function renderColdMiniMockSpread() {
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-30" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="display:flex; justify-content:space-between; border-bottom:2px solid #000; padding-bottom:2px; margin-bottom:4px;">
        <strong style="font-family:'Inter',sans-serif; font-size:7.5pt; text-transform:uppercase;">Closed-Book Mini-Mock &bull; Cambridge Paper 1 Core (20 Marks &bull; 35 mins)</strong>
        <span style="font-family:'Inter',sans-serif; font-size:7.0pt; font-weight:900;">Zero SPaG</span>
      </div>
      <div style="border:1.3px solid #000; border-radius:3px; padding:4px 7px; margin-bottom:5px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:7.0pt;">(a) Describe what was agreed at the Yalta Conference (1945).</strong><span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900;">[4 marks]</span></div>
        <div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div>
      </div>
      <div style="border:1.3px solid #000; border-radius:3px; display:flex; flex-direction:column; flex:1; min-height:0; padding:4px 7px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:7.0pt;">(b) Why did the League of Nations fail over Abyssinia (1935&ndash;36)?</strong><span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900;">[6 marks]</span></div>
        <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0;"></div>
      </div>
      ${renderClassicFooter(30)}
    </div>
  </div>
  <div class="page page-container recto-page interior-monochrome" id="page-31" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="border:1.5px solid #000; border-radius:3px; padding:4.5px 8px; margin-bottom:4px; background:#fff;">
        <div style="display:flex; justify-content:space-between; margin-bottom:2px;">
          <strong style="font-family:'Inter',sans-serif; font-size:7.1pt; text-transform:uppercase;">(c) Extended Judgement Essay (18 mins &bull; Unscaffolded)</strong>
          <span style="font-family:'Inter',sans-serif; font-size:7.1pt; font-weight:900; border:1.2px solid #000; padding:0.5px 6px; border-radius:2px; background:#f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 10</span>
        </div>
        <div style="font-family:'Playfair Display',Georgia,serif; font-size:8.9pt; font-weight:900; line-height:1.2;">&lsquo;Gorbachev was personally responsible for the collapse of Soviet control over Eastern Europe in 1989.&rsquo; How far do you agree? [10 marks]</div>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; margin-bottom:4px;"></div>
      <div style="border:1.3px solid #000; border-radius:3px; padding:4px 8px; background:#f4f4f5; margin-bottom:2px;">
        <div style="font-family:'Inter',sans-serif; font-size:6.8pt; font-weight:900; margin-bottom:2px;">POST-MOCK GREEN-PEN FEEDBACK (DIRT) &bull; Total: ______ / 20</div>
        <div style="font-family:'Inter',sans-serif; font-size:6.5pt; font-weight:700;">Strength (WWW): ____________________________________________________________________________</div>
        <div style="font-family:'Inter',sans-serif; font-size:6.5pt; font-weight:700; margin-top:4px;">Target (EBI): _______________________________________________________________________________</div>
      </div>
      ${renderClassicFooter(31)}
    </div>
  </div>`;
}

function renderBackCover(lessons) {
  return renderGcseEditorialBackCover({
    unitId: UNIT_ID,
    examCode: 'CIE 0470/0977',
    kicker: 'Course Revision Record &bull; Progress, Feedback &amp; Home Study',
    datesTitle: 'Course Chronology &bull; Six Anchor Dates to Know Cold',
    hubLabel: 'Full Course Hub',
    title: 'The Twentieth Century Core, 1919–1989',
    lessons: lessons.map((l) => ({ ...l, id: l.id || l.lessonId })),
    anchorDates: [
      { date: '28 Jun 1919', event: 'Treaty of Versailles signed' },
      { date: '1931–36', event: 'Manchuria & Abyssinia crises' },
      { date: '1 Sep 1939', event: 'Invasion of Poland (WWII)' },
      { date: '1948–49', event: 'Berlin Airlift & NATO' },
      { date: 'Oct 1962', event: 'Cuban Missile Crisis' },
      { date: '9 Nov 1989', event: 'Fall of the Berlin Wall' },
    ],
    examGuideKey: 'cie_0470_core',
    totalPages: TOTAL_PAGES,
    footerHtml: renderClassicFooter(32),
  });
}

function buildWorkbookData() {
  return { lessons: UNIT_DATA.lessons.map((l, i) => buildLessonConfig(l, i)) };
}

function buildWorkbookHtml() {
  const { lessons } = buildWorkbookData();
  let html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Cambridge IGCSE 0470/0977 — 32-Page Pupil Workbook</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,500;0,600;0,700;1,400&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">${GOLDEN_STYLE}<style>${getGcseBackCoverCss()}</style></head><body>`;
  html += renderFrontCover(lessons);
  lessons.forEach((cfg) => { html += renderLessonSpread(cfg); });
  html += renderCentrefoldCanvas(lessons);
  html += renderWorkoutSpread();
  html += renderColdMiniMockSpread();
  html += renderBackCover(lessons);
  html += `<script>${getGcseOpenVersoScript()}${getGcseBackCoverCustomizerScript()}</script></body></html>`;
  return html;
}

async function compileWorkbook() {
  const html = buildWorkbookHtml();
  const pubHtml = path.join(ROOT, 'public', 'units', UNIT_ID, 'pupil_workbook.html');
  const srcHtml = path.join(ROOT, 'units', UNIT_ID, 'pupil_workbook.html');
  const pdfPath = path.join(ROOT, 'public', 'pdfs', `${UNIT_ID}_pupil_workbook.pdf`);

  fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
  fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });
  fs.writeFileSync(pubHtml, html, 'utf8');
  fs.writeFileSync(srcHtml, html, 'utf8');

  execSync(`node "${path.join(ROOT, 'scripts', 'check_overflows.cjs')}" "${pubHtml}" --strict`, { stdio: 'inherit' });

  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: 'new', executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      if (typeof window.fillGcseBackCoverLines === 'function') window.fillGcseBackCoverLines();
    });
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, timeout: 120000 });
    await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
    for (const pNum of [1, 2, 3, 30, 31, 32]) {
      const el = await page.$('#page-' + pNum);
      if (el) await el.screenshot({ path: path.join(SCRATCH_PREVIEWS, `${UNIT_ID}_wb_p${String(pNum).padStart(2, '0')}.png`) });
    }
    await page.close();
  } finally {
    await browser.close();
  }
  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== TOTAL_PAGES) throw new Error(`Skia spillover: got ${parsed.numpages}p (expected ${TOTAL_PAGES}p)`);
  console.log(`✅ Compiled 32p Pupil Workbook (${parsed.numpages}/32p, ${(fs.statSync(pdfPath).size / 1048576).toFixed(2)} MB) -> ${pdfPath}`);
}

module.exports = { buildWorkbookData, buildWorkbookHtml, compileWorkbook };
if (require.main === module) compileWorkbook().catch((err) => { console.error(err); process.exit(1); });
