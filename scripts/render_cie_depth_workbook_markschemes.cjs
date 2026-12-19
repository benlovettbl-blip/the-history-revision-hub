/**
 * Shared Parameterized Page-Matched Workbook Mark Scheme Compiler
 * Usage: node scripts/render_cie_depth_workbook_markschemes.cjs <unit_id>
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { buildWorkbookData, WB_CONFIGS } = require('./render_cie_depth_workbooks.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');

function rubricFor(marks) {
  if (marks === 4) return '<strong>Cambridge Paper 1 (a) [4 marks — AO1]:</strong> 1 mark per valid, concise factual point (4/4 for four distinct details or two developed points). <strong>Zero SPaG marks.</strong>';
  if (marks === 6) return '<strong>Cambridge Paper 1 (b) [6 marks — AO1/AO2]:</strong> Narrative/list capped at 3/6. Award 5–6/6 for two clearly explained causal reasons linked directly to the question. <strong>Zero SPaG marks.</strong>';
  if (marks === 10) return '<strong>Cambridge Paper 1 (c) [10 marks — AO1/AO2]:</strong> One-sided explanation capped at 6/10. Award 9–10/10 for balanced explanation of BOTH sides plus a supported "How far?" judgement. <strong>Zero SPaG marks.</strong>';
  if (marks === 15) return '<strong>Cambridge Paper 4 (a) [15 marks — AO1]:</strong> Tightly focused, chronologically sequenced analytical account with rich accurate detail. <strong>Zero SPaG marks.</strong>';
  return '<strong>Cambridge Paper 4 (b) [25 marks — AO2]:</strong> 4+ balanced analytical paragraphs exploring multiple facets with sustained, substantiated judgement. <strong>Zero SPaG marks.</strong>';
}

async function main() {
  const unitId = process.argv[2];
  const cfg = WB_CONFIGS[unitId];
  if (!unitId || !cfg) { console.error('Usage: node scripts/render_cie_depth_workbook_markschemes.cjs <unit_id>'); process.exit(1); }
  const { lessons } = buildWorkbookData(unitId);
  const accent = cfg.accent || '#0f766e';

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
      ${renderGcseStageCribTable(unitId, { code: l.code, subTitle: l.subTitle, num: l.num, id: l.id, slug: l.slug }, l.leftPage, accent)}
      <div class="sub-q-block">
        <div class="sub-q-head-wrap"><div class="sub-q-header"><span>Page ${l.rightPage} &bull; Task 1</span><span class="tariff-chip">${q1.marks} Marks</span></div><div class="stem-line">${cleanEsc(q1.question)}</div></div>
        <div class="clue-box">${rubricFor(q1.marks)}</div>
        <div class="model-box"><div class="wagoll-label">Top-Band Model Answer (${q1.marks}/${q1.marks}):</div>${formatSpacedModelHtml(q1.model, accent, 'short')}</div>
      </div>
      <div class="sub-q-block" style="margin-top:10px;">
        <div class="sub-q-head-wrap"><div class="sub-q-header"><span>Page ${l.rightPage} &bull; Task 2</span><span class="tariff-chip">${q2.marks} Marks</span></div><div class="stem-line">${cleanEsc(q2.question)}</div></div>
        <div class="clue-box">${rubricFor(q2.marks)}</div>
        <div class="model-box"><div class="wagoll-label">Top-Band Model Answer (${q2.marks}/${q2.marks}):</div>${formatSpacedModelHtml(q2.model, accent, 'evaluative_essay_16m')}</div>
      </div>
    </div>`;
  }).join('');

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${cleanEsc(cfg.title)} — Workbook Mark Scheme</title><style>${buildGcseNqtPrintCss(accent)}</style></head><body>
    ${renderGcsePage1OverviewCard({
      unitTitle: `${cfg.title} (CIE 0470/0977)`,
      subtitle: 'Teacher Mark Scheme & Top-Band Exemplars for the 32-Page Pupil Workbook (Zero SPaG Marks)',
      accent,
      examCode: cfg.shortBadge.replace(/^For /, ''),
      totalMarksText: 'Zero SPaG marks on Papers 1 & 4',
    })}
    ${cards}
    <script>${GCSE_PAGE1_AUTOFIT_SCRIPT}</script>
  </body></html>`;

  const pubDir = path.join(ROOT, 'public', 'units', unitId);
  const srcDir = path.join(ROOT, 'units', unitId);
  const pdfDir = path.join(ROOT, 'public', 'pdfs');
  fs.mkdirSync(pubDir, { recursive: true }); fs.mkdirSync(srcDir, { recursive: true }); fs.mkdirSync(pdfDir, { recursive: true });
  const pubHtml = path.join(pubDir, 'pupil_workbook_markscheme.html');
  fs.writeFileSync(pubHtml, html, 'utf8');
  fs.writeFileSync(path.join(srcDir, 'pupil_workbook_markscheme.html'), html, 'utf8');
  const pdfPath = path.join(pdfDir, `${unitId}_pupil_workbook_markscheme.pdf`);
  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: 'new', executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' } });
    await page.close();
  } finally { await browser.close(); }
  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  console.log(`✅ Compiled Workbook Mark Scheme (${parsed.numpages}p, ${(fs.statSync(pdfPath).size / 1048576).toFixed(2)} MB) -> ${pdfPath}`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
