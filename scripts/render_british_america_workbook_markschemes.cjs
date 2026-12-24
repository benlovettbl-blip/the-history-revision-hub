/**
 * scripts/render_british_america_workbook_markschemes.cjs
 * Page-Matched Teacher Mark Schemes & Grade 9 WAGOLL Booklets for British America (1713–83).
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { buildBookletConfig } = require('./render_british_america_workbooks.cjs');
const { cleanEsc, renderGcseStageCribTable, renderGcsePage1OverviewCard, formatSpacedModelHtml, buildGcseNqtPrintCss, GCSE_PAGE1_AUTOFIT_SCRIPT } = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'british_america');
const UNIT_DIR = path.join(ROOT, 'units', 'british_america');
const PDF_DIR = path.join(ROOT, 'public', 'pdfs');

function renderLessonSection(lesson) {
  const isNarr = lesson.extended.type === 'narrative_8';
  const crib = renderGcseStageCribTable('british_america', { code: lesson.code, subTitle: lesson.subTitle, id: lesson.id, slug: lesson.slug }, lesson.leftP, '#0369a1');
  return `<div class="q-card lesson-card">
    <div class="page-pill-row"><span class="page-pill">Printed Workbook Pages ${lesson.leftP}–${lesson.rightP}</span><span class="spec-pill">${cleanEsc(lesson.code)} &bull; Textbook ${cleanEsc(lesson.textbookPages)}</span></div>
    <div class="q-title">${cleanEsc(lesson.subTitle)}</div>
    <div style="font-size:0.88rem; color:#334155; margin-bottom:10px;"><strong>Enquiry Question (Page ${lesson.leftP}):</strong> ${cleanEsc(lesson.inquiryQuestion)}</div>
    ${crib}
    <div class="sub-q-block"><div class="sub-q-head-wrap"><div class="sub-q-header"><span>Page ${lesson.rightP} &bull; Question 1(a) [4 Marks]</span><span class="tariff-chip">AO1 + AO2 Consequence</span></div><div class="stem-line">${cleanEsc(lesson.q1a.question)}</div></div><div class="model-box">${formatSpacedModelHtml(lesson.q1a.wagoll, '#0369a1', 'short')}</div></div>
    <div class="sub-q-block" style="margin-top:10px;"><div class="sub-q-head-wrap"><div class="sub-q-header"><span>Page ${lesson.rightP} &bull; Question 1(b) [4 Marks]</span><span class="tariff-chip">AO1 + AO2 Consequence</span></div><div class="stem-line">${cleanEsc(lesson.q1b.question)}</div></div><div class="model-box">${formatSpacedModelHtml(lesson.q1b.wagoll, '#0369a1', 'short')}</div></div>
    <div class="sub-q-block" style="margin-top:10px;"><div class="sub-q-head-wrap"><div class="sub-q-header"><span>Page ${lesson.rightP} &bull; ${cleanEsc(lesson.extended.tariff)}</span><span class="tariff-chip">8 Marks</span></div><div class="stem-line">${cleanEsc(lesson.extended.stem)}</div></div><div class="clue-box">${isNarr ? '<strong>Edexcel Paper 2 Q2 Narrative (8m):</strong> Cohesive beginning–middle–outcome causal links &amp; own knowledge.' : '<strong>Edexcel Paper 2 Q3 Importance (8m):</strong> Two distinct reasons explaining why X mattered for Y.'}</div><div class="model-box">${formatSpacedModelHtml(lesson.extended.wagoll, '#0369a1', 'short')}</div></div>
  </div>`;
}

function renderHtml(ktKey) {
  const booklet = buildBookletConfig(ktKey);
  const overview = renderGcsePage1OverviewCard({
    eyebrow: 'Pearson Edexcel GCSE (9–1) Paper 2 Option P2 (1HI0/P2) • Staff Mark Scheme',
    title: `British America — Key Topic ${booklet.keyTopicNum}: ${booklet.title}`,
    subtitle: `Page-matched Teacher Crib & Grade 9 WAGOLLs for the ${booklet.totalPages}-page Pupil Workbook (${booklet.dateRange})`,
    accentHex: '#0369a1', accentDarkHex: '#0c4a6e',
    rows: booklet.lessons.map((l) => ({ pages: l.pages, label: `${l.code}: ${l.subTitle}`, detail: 'Stage 1–5 answers + Q1a (4m), Q1b (4m) & Q2/3 (8m)' })),
  });
  const cfRows = [...booklet.centrefold.leftBoxes, ...booklet.centrefold.rightBoxes].map((b) => `<tr><td><strong>${b.boxNum}</strong></td><td>${cleanEsc(b.date)} — ${cleanEsc(b.title)}</td><td>${cleanEsc(b.teacherLeft)}</td><td>${cleanEsc(b.teacherRight)}</td></tr>`).join('');
  const sections = booklet.lessons.map(renderLessonSection).join('\n') + `<div class="q-card break-page"><div class="q-title">Centrefold Mind-Map Key (pp. 10–11)</div><table class="level-table"><thead><tr><th>#</th><th>Milestone</th><th>Left Branch</th><th>Right Branch</th></tr></thead><tbody>${cfRows}</tbody></table></div>`;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>British America — KT${booklet.keyTopicNum} Mark Scheme</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Lora:ital,wght@0,400;0,600;1,400&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet"><style>${buildGcseNqtPrintCss('#0369a1', '#0c4a6e')}</style></head><body><div class="ms-wrap">${overview}${sections}</div>${GCSE_PAGE1_AUTOFIT_SCRIPT}</body></html>`;
}

async function compileAll() {
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true }); fs.mkdirSync(UNIT_DIR, { recursive: true }); fs.mkdirSync(PDF_DIR, { recursive: true });
  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: true, executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const chunks = [];
  try {
    for (const ktKey of ['KT1', 'KT2', 'KT3']) {
      const html = renderHtml(ktKey);
      const pubHtml = path.join(PUB_UNIT_DIR, `pupil_workbook_${ktKey}_markscheme.html`);
      fs.writeFileSync(pubHtml, html, 'utf8'); fs.writeFileSync(path.join(UNIT_DIR, `pupil_workbook_${ktKey}_markscheme.html`), html, 'utf8');
      chunks.push((html.match(/<div class="ms-wrap">([\s\S]*)<\/div>\s*<script>/) || [])[1] || '');
      const page = await browser.newPage();
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      const pdfPath = path.join(PDF_DIR, `british_america_pupil_workbook_${ktKey}_markscheme.pdf`);
      await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' } });
      await page.close();
      console.log(`✅ Compiled ${ktKey} Mark Scheme -> ${Math.round(fs.statSync(pdfPath).size / 1024)} KB`);
    }
    const masterHtmlPath = path.join(PUB_UNIT_DIR, 'pupil_workbook_master_markscheme.html');
    const kt1 = fs.readFileSync(path.join(PUB_UNIT_DIR, 'pupil_workbook_KT1_markscheme.html'), 'utf8');
    const masterHtml = `${kt1.split('<div class="ms-wrap">')[0]}<div class="ms-wrap">${chunks.join('<div class="break-page"></div>')}</div><script>${kt1.split('<script>')[1]}`;
    fs.writeFileSync(masterHtmlPath, masterHtml, 'utf8'); fs.writeFileSync(path.join(UNIT_DIR, 'pupil_workbook_master_markscheme.html'), masterHtml, 'utf8');
    const mp = await browser.newPage();
    await mp.goto('file:///' + masterHtmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await mp.evaluateHandle('document.fonts.ready');
    const masterPdf = path.join(PDF_DIR, 'british_america_pupil_workbook_master_markscheme.pdf');
    await mp.pdf({ path: masterPdf, format: 'A4', printBackground: true, margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' } });
    await mp.close();
    console.log(`✅ Compiled Master Mark Scheme -> ${Math.round(fs.statSync(masterPdf).size / 1024)} KB`);
  } finally { await browser.close(); }
}

if (require.main === module) compileAll().catch((e) => { console.error(e); process.exit(1); });
