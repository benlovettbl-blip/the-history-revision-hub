/**
 * scripts/render_cie_20c_core_workbook_markschemes.cjs
 *
 * Compiles the Page-Matched Teacher Mark Scheme & Model Answer Booklet
 * for the 32-Page Cambridge IGCSE (0470/0977) Option B Core Pupil Workbook.
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { buildWorkbookData } = require('./render_cie_20c_core_workbooks.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'cie_20c_core';
const PUBLIC_UNIT_DIR = path.join(ROOT, 'public', 'units', UNIT_ID);
const UNIT_DIR = path.join(ROOT, 'units', UNIT_ID);
const PDFS_DIR = path.join(ROOT, 'public', 'pdfs');

function rubricFor(marks) {
  if (marks === 4) return '<strong>Cambridge Paper 1 (a) [4 marks — AO1]:</strong> 1 mark per valid, concise factual point (4/4 for four distinct details or two developed points). <strong>Zero SPaG marks.</strong>';
  if (marks === 6) return '<strong>Cambridge Paper 1 (b) [6 marks — AO1/AO2]:</strong> Narrative/list capped at 3/6. Award 5–6/6 for two clearly explained causal reasons linked directly to the question. <strong>Zero SPaG marks.</strong>';
  if (marks === 10) return '<strong>Cambridge Paper 1 (c) [10 marks — AO1/AO2]:</strong> One-sided explanation capped at 6/10. Award 9–10/10 for balanced explanation of BOTH sides plus a supported "How far?" judgement. <strong>Zero SPaG marks.</strong>';
  return `<strong>Cambridge Paper 2 Source Question [${marks} marks — AO3]:</strong> Combine direct source detail, provenance/purpose evaluation, and contextual knowledge. Test ALL sources in hypothesis questions. <strong>Zero SPaG marks.</strong>`;
}

function buildHtml() {
  const { lessons } = buildWorkbookData();
  const cards = lessons.map((l) => {
    const q1 = l.qDesc;
    const q2 = l.qThird || l.qSecond;
    return `
    <div class="q-card lesson-card">
      <div class="page-pill-row">
        <span class="page-pill">Workbook pp. ${l.leftPage}–${l.rightPage}</span>
        <span class="spec-pill">${cleanEsc(l.code)} &bull; Enquiry ${String(l.num).padStart(2, '0')} &bull; Textbook ${cleanEsc(l.textbookPages)}</span>
      </div>
      <div class="q-title">${cleanEsc(l.subTitle)}</div>
      ${renderGcseStageCribTable(UNIT_ID, { code: l.code, subTitle: l.subTitle, num: l.num, id: l.id, slug: l.slug }, l.leftPage, '#0f766e')}
      <div class="sub-q-block">
        <div class="sub-q-head-wrap"><div class="sub-q-header"><span>Page ${l.rightPage} &bull; Task 1</span><span class="tariff-chip">${q1.marks} Marks</span></div><div class="stem-line">${cleanEsc(q1.question)}</div></div>
        <div class="clue-box">${rubricFor(q1.marks)}</div>
        <div class="model-box"><div class="wagoll-label">Top-Band Model Answer (${q1.marks}/${q1.marks}):</div>${formatSpacedModelHtml(q1.model, '#0f766e', 'short')}</div>
      </div>
      <div class="sub-q-block" style="margin-top:10px;">
        <div class="sub-q-head-wrap"><div class="sub-q-header"><span>Page ${l.rightPage} &bull; Task 2</span><span class="tariff-chip">${q2.marks} Marks</span></div><div class="stem-line">${cleanEsc(q2.question)}</div></div>
        <div class="clue-box">${rubricFor(q2.marks)}</div>
        <div class="model-box"><div class="wagoll-label">Top-Band Model Answer (${q2.marks}/${q2.marks}):</div>${formatSpacedModelHtml(q2.model, '#0f766e', q2.marks >= 9 ? 'evaluative_essay_16m' : 'utility_8m')}</div>
      </div>
    </div>`;
  }).join('');

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Cambridge IGCSE 0470/0977 — Workbook Mark Scheme</title><style>${buildGcseNqtPrintCss('#0f766e')}</style></head><body>
    ${renderGcsePage1OverviewCard({
      unitTitle: 'The Twentieth Century Core, 1919–1989 (CIE 0470/0977)',
      subtitle: 'Teacher Mark Scheme & Top-Band Exemplars for the 32-Page Pupil Workbook (Zero SPaG Marks)',
      accent: '#0f766e',
      examCode: 'CIE 0470/0977 Option B Core',
      totalMarksText: 'Zero SPaG marks on Papers 1, 2 & 4',
    })}
    ${cards}
    <script>${GCSE_PAGE1_AUTOFIT_SCRIPT}</script>
  </body></html>`;
}

async function main() {
  const html = buildHtml();
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });
  const pubHtml = path.join(PUBLIC_UNIT_DIR, 'pupil_workbook_markscheme.html');
  fs.writeFileSync(pubHtml, html, 'utf8');
  fs.writeFileSync(path.join(UNIT_DIR, 'pupil_workbook_markscheme.html'), html, 'utf8');
  const pdfPath = path.join(PDFS_DIR, `${UNIT_ID}_pupil_workbook_markscheme.pdf`);
  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: 'new', executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' } });
    await page.close();
  } finally {
    await browser.close();
  }
  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  console.log(`✅ Compiled Workbook Mark Scheme (${parsed.numpages}p, ${(fs.statSync(pdfPath).size / 1048576).toFixed(2)} MB) -> ${pdfPath}`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
