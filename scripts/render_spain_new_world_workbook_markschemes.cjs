/**
 * scripts/render_spain_new_world_workbook_markschemes.cjs
 *
 * Compiles Page-Matched Teacher Mark Schemes & Grade 9 WAGOLL Booklets for
 * Spain and the ‘New World’, c1490–c1555 (Edexcel Option P1 / 1HI0/P1):
 *   - pupil_workbook_KT1_markscheme.html + PDF (pp. 2–15)
 *   - pupil_workbook_KT2_markscheme.html + PDF (pp. 2–17)
 *   - pupil_workbook_KT3_markscheme.html + PDF (pp. 2–17)
 *   - pupil_workbook_master_markscheme.html + PDF
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { buildBookletConfig } = require('./render_spain_new_world_workbooks.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', 'spain_new_world');
const UNIT_DIR = path.join(ROOT, 'units', 'spain_new_world');
const PDF_DIR = path.join(ROOT, 'public', 'pdfs');

function renderLessonSection(lesson, leftP, rightP) {
  const isNarr = lesson.extended.type === 'narrative_8';
  const stageCrib = renderGcseStageCribTable('spain_new_world', { code: lesson.code, subTitle: lesson.subTitle, id: lesson.id, slug: lesson.slug }, leftP, '#9a3412');
  return `<div class="q-card lesson-card">
    <div class="page-pill-row"><span class="page-pill">Printed Workbook Pages ${leftP}–${rightP}</span><span class="spec-pill">${cleanEsc(lesson.code)} &bull; Textbook ${cleanEsc(lesson.textbookPages)}</span></div>
    <div class="q-title">${cleanEsc(lesson.subTitle)}</div>
    <div style="font-size:0.88rem; color:#334155; margin-bottom:10px;"><strong>Enquiry Question (Page ${leftP}):</strong> ${cleanEsc(lesson.inquiryQuestion)}</div>
    ${stageCrib}
    <div class="sub-q-block">
      <div class="sub-q-head-wrap"><div class="sub-q-header"><span>Page ${rightP} &bull; Question 1 [${lesson.q1.marks} Marks]</span><span class="tariff-chip">${lesson.q1.marks === 8 ? 'AO1 + AO2 Narrative (8m)' : 'AO1 + AO2 Consequence (4m)'}</span></div><div class="stem-line">${cleanEsc(lesson.q1.question)}</div></div>
      <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (${lesson.q1.marks} / ${lesson.q1.marks} Marks):</div>${formatSpacedModelHtml(lesson.q1.wagoll, '#9a3412', 'short')}</div>
    </div>
    <div class="sub-q-block" style="margin-top:12px;">
      <div class="sub-q-head-wrap"><div class="sub-q-header"><span>Page ${rightP} &bull; ${cleanEsc(lesson.extended.tariff)}</span><span class="tariff-chip">8 Marks</span></div><div class="stem-line">${cleanEsc(lesson.extended.stem)}</div></div>
      <div class="clue-box">${isNarr ? '<strong>Edexcel Paper 2 Q2 Narrative (8m):</strong> Level 3 (6–8m) links beginning–middle–outcome with causal connectives &amp; own knowledge.' : '<strong>Edexcel Paper 2 Q3 Importance (8m):</strong> Level 3 (6–8m) develops two distinct paragraphs directly explaining why X mattered for Y.'}</div>
      <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(lesson.extended.wagoll, '#9a3412', 'short')}</div>
    </div>
  </div>`;
}

function renderCentrefoldKey(booklet, leftP, rightP) {
  const rows = [...booklet.centrefold.leftBoxes, ...booklet.centrefold.rightBoxes].map((b) =>
    `<tr><td style="font-weight:800; width:64px;">Node ${b.boxNum}</td><td style="font-weight:700; width:170px;">${cleanEsc(b.date)}<br><span style="color:#9a3412;">${cleanEsc(b.title)}</span> (${cleanEsc(b.kt)})</td><td><strong>${cleanEsc(b.leftCue)}:</strong> ${cleanEsc(b.teacherLeft)}</td><td><strong>${cleanEsc(b.rightCue)}:</strong> ${cleanEsc(b.teacherRight)}</td></tr>`
  ).join('');
  return `<div class="q-card break-page"><div class="page-pill-row"><span class="page-pill">Printed Centrefold Pages ${leftP}–${rightP}</span><span class="spec-pill">KT${booklet.keyTopicNum} Mind-Map Spine Key</span></div><div class="q-title">Teacher Key &bull; Centrefold Spine (${cleanEsc(booklet.dateRange)})</div><table class="level-table"><thead><tr><th>Node</th><th>Turning Point</th><th>Left Branch</th><th>Right Branch</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderWorkbookMarkSchemeHtml(ktKey) {
  const booklet = buildBookletConfig(ktKey);
  const lessons = booklet.lessons;
  const pagePairs = ktKey === 'KT1' ? [[2, 3], [4, 5], [6, 7], [10, 11]] : [[2, 3], [4, 5], [6, 7], [8, 9], [12, 13]];
  const cfPages = ktKey === 'KT1' ? [8, 9] : [10, 11];
  const wkPages = ktKey === 'KT1' ? [12, 13] : [14, 15];
  const mmPages = ktKey === 'KT1' ? [14, 15] : [16, 17];

  const overview = renderGcsePage1OverviewCard({
    eyebrow: `Pearson Edexcel GCSE (9–1) Paper 2 Option P1 (1HI0/P1) • Staff Mark Scheme`,
    title: `Spain and the ‘New World’ — Key Topic ${booklet.keyTopicNum}: ${booklet.title}`,
    subtitle: `Page-matched Teacher Crib & Grade 9 WAGOLLs for the ${booklet.totalPages}-page Pupil Workbook (${booklet.dateRange})`,
    accentHex: '#9a3412',
    accentDarkHex: '#431407',
    rows: [
      ...lessons.map((l, i) => ({ pages: `pp. ${pagePairs[i][0]}–${pagePairs[i][1]}`, label: `${l.code}: ${l.subTitle}`, detail: `Stage 1–5 answers + Q1 (${l.q1.marks}m) & Q2/3 (8m)` })),
      { pages: `pp. ${cfPages[0]}–${cfPages[1]}`, label: 'Centrefold Spine', detail: '8 turning-point mind-map branch keys' },
      { pages: `pp. ${wkPages[0]}–${wkPages[1]}`, label: 'Exam Workout', detail: 'Chronology (A–H), Cause/Consequence & 2×4m drills' },
      { pages: `pp. ${mmPages[0]}–${mmPages[1]}`, label: 'Closed-Book Mini-Mock', detail: '16-mark assessment rubric & guidance' },
    ],
  });

  const sections = lessons.map((l, i) => renderLessonSection(l, pagePairs[i][0], pagePairs[i][1])).join('\n') +
    renderCentrefoldKey(booklet, cfPages[0], cfPages[1]) +
    `<div class="q-card break-page"><div class="page-pill-row"><span class="page-pill">Printed Pages ${wkPages[0]}–${wkPages[1]} &amp; ${mmPages[0]}–${mmPages[1]}</span><span class="spec-pill">Workout &amp; Mini-Mock Guidance</span></div><div class="q-title">Assessment Guidance • Workout &amp; Mini-Mock</div><div class="clue-box"><strong>Task A &amp; B (pp. ${wkPages[0]}–${wkPages[1]}):</strong> Award 1 mark per accurately ordered event (A–H) and 1 mark per specific causal link tying the prompt directly to its consequence.<br><br><strong>Mini-Mock (pp. ${mmPages[0]}–${mmPages[1]}):</strong> ${cleanEsc(booklet.miniMock.q1.stem)} (2×4m: L2 3–4m for specific detail + explicit link) and ${cleanEsc(booklet.miniMock.extended.stem)} (8m: L3 6–8m).</div></div>`;

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Spain &amp; the New World — KT${booklet.keyTopicNum} Mark Scheme</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Lora:ital,wght@0,400;0,600;1,400&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  <style>${buildGcseNqtPrintCss('#9a3412', '#431407')}</style></head><body><div class="ms-wrap">${overview}${sections}</div>${GCSE_PAGE1_AUTOFIT_SCRIPT}</body></html>`;
}

async function compileAll() {
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDF_DIR, { recursive: true });

  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: true, executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const chunks = [];
  const pdfList = [];
  try {
    for (const ktKey of ['KT1', 'KT2', 'KT3']) {
      const html = renderWorkbookMarkSchemeHtml(ktKey);
      const pubHtml = path.join(PUB_UNIT_DIR, `pupil_workbook_${ktKey}_markscheme.html`);
      fs.writeFileSync(pubHtml, html, 'utf8');
      fs.writeFileSync(path.join(UNIT_DIR, `pupil_workbook_${ktKey}_markscheme.html`), html, 'utf8');
      chunks.push((html.match(/<div class="ms-wrap">([\s\S]*)<\/div>\s*<script>/) || [])[1] || '');

      const page = await browser.newPage();
      await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      const pdfPath = path.join(PDF_DIR, `spain_new_world_pupil_workbook_${ktKey}_markscheme.pdf`);
      await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' } });
      await page.close();
      pdfList.push(pdfPath);
      console.log(`✅ Compiled ${ktKey} Mark Scheme -> ${Math.round(fs.statSync(pdfPath).size / 1024)} KB`);
    }
    const masterHtmlPath = path.join(PUB_UNIT_DIR, 'pupil_workbook_master_markscheme.html');
    const kt1 = fs.readFileSync(path.join(PUB_UNIT_DIR, 'pupil_workbook_KT1_markscheme.html'), 'utf8');
    const masterHtml = `${kt1.split('<div class="ms-wrap">')[0]}<div class="ms-wrap">${chunks.join('<div class="break-page"></div>')}</div><script>${kt1.split('<script>')[1]}`;
    fs.writeFileSync(masterHtmlPath, masterHtml, 'utf8');
    fs.writeFileSync(path.join(UNIT_DIR, 'pupil_workbook_master_markscheme.html'), masterHtml, 'utf8');
    const mp = await browser.newPage();
    await mp.goto('file:///' + masterHtmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await mp.evaluateHandle('document.fonts.ready');
    const masterPdf = path.join(PDF_DIR, 'spain_new_world_pupil_workbook_master_markscheme.pdf');
    await mp.pdf({ path: masterPdf, format: 'A4', printBackground: true, margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' } });
    await mp.close();
    console.log(`✅ Compiled Master Mark Scheme -> ${Math.round(fs.statSync(masterPdf).size / 1024)} KB`);
  } finally {
    await browser.close();
  }
}

if (require.main === module) compileAll().catch((e) => { console.error(e); process.exit(1); });
