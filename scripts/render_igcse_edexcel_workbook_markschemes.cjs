/**
 * Shared Parameterized Page-Matched Workbook Mark Scheme Compiler
 * for Pearson Edexcel International GCSE History (4HI1) — Paper 1, 2A & 2B.
 * Usage: node scripts/render_igcse_edexcel_workbook_markschemes.cjs <unit_id>
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { buildWorkbookData, WB_CONFIGS } = require('./render_igcse_edexcel_workbooks.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');

function rubricFor(marks, paperFormat = 'P1', qType = '') {
  const qt = String(qType || '').toLowerCase();
  if (paperFormat === 'P2A') {
    if (marks === 6 || qt.includes('features')) {
      return '<strong>Pearson Edexcel 4HI1/02A (a) [6 marks — AO1]:</strong> 1 feature capped at 3/6. Award 5–6/6 for two clearly described features with accurate supporting detail. <strong>Zero SPaG marks.</strong>';
    }
    if (marks === 8 || qt.includes('crossref')) {
      return '<strong>Pearson Edexcel 4HI1/02A (b) [8 marks — AO3]:</strong> Award 6–8/8 for cross-referencing sources showing BOTH agreement and difference plus a clear extent judgement. <strong>Zero SPaG marks.</strong>';
    }
    return '<strong>Pearson Edexcel 4HI1/02A (c) [16 marks — AO3 10m + AO4 6m]:</strong> Analyse provided sources and extract alongside precise contextual knowledge for a sustained verdict. <strong>Zero SPaG marks.</strong>';
  }
  if (paperFormat === 'P2B') {
    if (marks === 6 || qt.includes('compare')) {
      return '<strong>Pearson Edexcel 4HI1/02B (a) [6 marks — AO1/AO2]:</strong> 1 comparison capped at 3/6. Award 5–6/6 for two explicit similarities or differences backed by facts from BOTH named periods. <strong>Zero SPaG marks.</strong>';
    }
    if (marks === 8 || qt.includes('causes')) {
      return '<strong>Pearson Edexcel 4HI1/02B (b) [8 marks — AO1/AO2]:</strong> 1 cause capped at 4/8. Award 6–8/8 for two developed paragraphs explaining distinct causes. <strong>Zero SPaG marks.</strong>';
    }
    return '<strong>Pearson Edexcel 4HI1/02B (c) [16 marks — AO1/AO2]:</strong> Intro + THREE distinct aspects (2 stimulus + 1 own) + criteria-led judgement for Level 4 (13–16/16). <strong>Zero SPaG marks.</strong>';
  }
  if (marks === 6 || qt.includes('impression')) {
    return '<strong>Pearson Edexcel 4HI1/01 (a) [6 marks — AO4/AO3]:</strong> Analyse impression using <em>tone, language choice, and content selection</em> with short quotes ONLY. Do not argue with the author using own knowledge. <strong>Zero SPaG marks.</strong>';
  }
  if (marks === 8 || qt.includes('effects')) {
    return '<strong>Pearson Edexcel 4HI1/01 (b) [8 marks — AO1/AO2]:</strong> 1 effect capped at 4/8. Award 7–8/8 for two developed paragraphs explaining TWO distinct effects with accurate detail. <strong>Zero SPaG marks.</strong>';
  }
  return '<strong>Pearson Edexcel 4HI1/01 (c) [16 marks — AO1/AO2]:</strong> Intro + THREE distinct aspects (2 stimulus + 1 own) + criteria-led judgement for Level 4 (13–16/16). <strong>Zero SPaG marks.</strong>';
}

async function main() {
  const unitId = process.argv[2];
  const cfg = WB_CONFIGS[unitId];
  if (!unitId || !cfg) {
    console.error('Usage: node scripts/render_igcse_edexcel_workbook_markschemes.cjs <unit_id>');
    process.exit(1);
  }
  const { lessons } = buildWorkbookData(unitId);
  const accent = cfg.accent || '#1d4ed8';
  const paperFormat = cfg.paperFormat || 'P1';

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
        <div class="clue-box">${rubricFor(q1.marks, paperFormat, q1.type)}</div>
        <div class="model-box"><div class="wagoll-label">Top-Band Model Answer (${q1.marks}/${q1.marks}):</div>${formatSpacedModelHtml(q1.model, accent, 'short')}</div>
      </div>
      <div class="sub-q-block" style="margin-top:10px;">
        <div class="sub-q-head-wrap"><div class="sub-q-header"><span>Page ${l.rightPage} &bull; Task 2</span><span class="tariff-chip">${q2.marks} Marks</span></div><div class="stem-line">${cleanEsc(q2.question)}</div></div>
        <div class="clue-box">${rubricFor(q2.marks, paperFormat, q2.type)}</div>
        <div class="model-box"><div class="wagoll-label">Top-Band Model Answer (${q2.marks}/${q2.marks}):</div>${formatSpacedModelHtml(q2.model, accent, 'evaluative_essay_16m')}</div>
      </div>
    </div>`;
  }).join('');

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${cleanEsc(cfg.title)} — Workbook Mark Scheme</title><style>${buildGcseNqtPrintCss(accent)}</style></head><body>
    ${renderGcsePage1OverviewCard({
      unitTitle: `${cfg.title} (Edexcel 4HI1)`,
      subtitle: 'Teacher Mark Scheme & Top-Band Exemplars for the 32-Page Pupil Workbook (Zero SPaG Marks)',
      accent,
      examCode: cfg.shortBadge.replace(/^For /, ''),
      totalMarksText: 'Zero SPaG marks on 4HI1 Papers 1 & 2',
    })}
    ${cards}
    <script>${GCSE_PAGE1_AUTOFIT_SCRIPT}</script>
  </body></html>`;

  const pubDir = path.join(ROOT, 'public', 'units', unitId);
  const srcDir = path.join(ROOT, 'units', unitId);
  const pdfDir = path.join(ROOT, 'public', 'pdfs');
  fs.mkdirSync(pubDir, { recursive: true });
  fs.mkdirSync(srcDir, { recursive: true });
  fs.mkdirSync(pdfDir, { recursive: true });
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
  } finally {
    await browser.close();
  }
  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  console.log(`✅ Compiled Workbook Mark Scheme (${parsed.numpages}p, ${(fs.statSync(pdfPath).size / 1048576).toFixed(2)} MB) -> ${pdfPath}`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
