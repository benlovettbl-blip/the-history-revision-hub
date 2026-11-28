/**
 * scripts/render_ocr_workbook_markschemes.cjs
 *
 * Compiles Page-Matched Teacher Mark Schemes & Level-5 Green-Quoted WAGOLL Booklets
 * for all 16 Cambridge OCR GCSE (9–1) Ancient History (J198) Key Topic Pupil Workbooks
 * + 4 Complete Course Master Mark Schemes:
 *   - public/pdfs/<unit>_pupil_workbook_KT1..KT4_markscheme.pdf
 *   - public/pdfs/<unit>_pupil_workbook_master_markscheme.pdf
 *   - public/units/<unit>/pupil_workbook_KT1..KT4_markscheme.html (+ units/<unit>/ mirror)
 *   - public/units/<unit>/pupil_workbook_master_markscheme.html   (+ units/<unit>/ mirror)
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { OCR_WORKBOOK_UNITS, buildBookletConfig } = require('./render_ocr_workbooks.cjs');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PDFS_DIR = path.join(PUBLIC_DIR, 'pdfs');
const CHROME_PATH =
  process.env.PUPPETEER_EXECUTABLE_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatModelAnswer(raw) {
  const str = String(raw || '').trim();
  if (/<p[\s>]/i.test(str)) return str;
  return str
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${p}</p>`)
    .join('\n');
}

function renderStageAnswersSection(unitId, lesson) {
  const saPath = path.join(PUBLIC_DIR, 'data', 'stage_answers', `${unitId}.json`);
  if (!fs.existsSync(saPath)) return '';
  const saJson = JSON.parse(fs.readFileSync(saPath, 'utf8'));
  const lessonEntry =
    (saJson.lessons && (saJson.lessons[lesson.slug] || saJson.lessons[lesson.lIdx])) ||
    (Array.isArray(saJson) ? saJson[lesson.lIdx] : saJson[lesson.slug]);

  const stagesArr = Array.isArray(lessonEntry?.stages)
    ? lessonEntry.stages
    : Array.isArray(lessonEntry)
      ? lessonEntry
      : [];

  if (!stagesArr.length) return '';

  const rows = lesson.stages
    .map((st, idx) => {
      const ansObj = stagesArr[idx] || {};
      const modelAns = ansObj.answer || ansObj.model_answer || ansObj.summary || '';
      return `
        <tr>
          <td style="width: 72px; font-weight: 800; white-space: nowrap;">Stage ${st.step}<div style="font-size:0.72rem;color:#64748b;">${esc(st.date)}</div></td>
          <td style="width: 34%; font-weight: 700;">${esc(st.questionHeading)}</td>
          <td>${esc(modelAns)}</td>
        </tr>`;
    })
    .join('\n');

  return `
    <div style="margin-bottom: 12px;">
      <div class="sub-q-header"><span>Page ${lesson.wbLeft} &bull; Verso 5-Stage Enquiry Notes Answer Key</span><span class="tariff-chip">5 Stages</span></div>
      <table class="level-table">
        <thead><tr><th>Stage</th><th>Stage Question</th><th>Teacher Answer Key</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function renderLessonMarkScheme(unitId, lesson) {
  const qBlocks = lesson.rectoQuestions
    .map((q) => {
      const srcHtml =
        q.sources && q.sources[0]
          ? `<div class="passage-ref"><strong>Printed Extract:</strong> ${esc(q.sources[0].title)}</div>`
          : '';
      return `
        <div class="sub-q-block">
          <div class="sub-q-header">
            <span>Page ${lesson.wbRight} &bull; ${esc(q.q_number)} [${q.marks} Marks]</span>
            <span class="tariff-chip">OCR Level-5 Benchmark</span>
          </div>
          ${srcHtml}
          <div class="stem-line">${esc(q.question).replace(/\n/g, '<br>')}</div>
          ${q.examiner_tip ? `<div class="clue-box"><strong>Examiner Marking Guidance:</strong> ${esc(q.examiner_tip)}</div>` : ''}
          <div class="model-box">
            <div class="wagoll-label">Full-Mark Model Answer &amp; Green-Quoted Evidence (${q.marks} / ${q.marks} Marks):</div>
            ${formatModelAnswer(q.model_answer)}
          </div>
        </div>`;
    })
    .join('\n');

  return `
    <div class="q-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook Pages ${lesson.wbLeft}–${lesson.wbRight}</span>
        <span class="spec-pill">${esc(lesson.code)} &bull; Textbook ${esc(lesson.textbookPages)}</span>
      </div>
      <div class="q-title">${esc(lesson.title)}</div>
      <div style="font-size: 0.86rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question:</strong> ${esc(lesson.inquiryQuestion)}
      </div>
      ${renderStageAnswersSection(unitId, lesson)}
      ${qBlocks}
    </div>`;
}

function renderCentrefoldKey(booklet) {
  const nodes = [...booklet.centrefold.leftNodes, ...booklet.centrefold.rightNodes];
  const rows = nodes
    .map(
      (n) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap;">Node ${n.nodeNum}</td>
        <td style="font-weight: 700;">${esc(n.date)}<br><span style="color:#0369a1;">${esc(n.title)}</span> (${esc(n.specCode)})</td>
        <td>${esc(n.teacherLeft)}</td>
        <td>${esc(n.teacherRight)}</td>
      </tr>`
    )
    .join('\n');

  return `
    <div class="q-card" style="border-color: #0284c7;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0284c7;">Printed Centrefold Pages 6–7</span>
        <span class="spec-pill">Key Topic ${booklet.ktMeta.ktNum} Dual-Pathway Mind-Map Key (Nodes 1–6)</span>
      </div>
      <div class="q-title">Teacher Key &bull; Centrefold Turning-Point Spine (${esc(booklet.ktMeta.dateRange)})</div>
      <table class="level-table">
        <thead><tr><th>Node</th><th>Turning Point</th><th>Left Branch (Causes, Actors &amp; Evidence)</th><th>Right Branch (Direct Consequences)</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function renderWorkoutAndMockKey(booklet) {
  const { workout, miniMock, uCfg } = booklet;
  const sorted = [...workout.chronologyItems].sort((a, b) => a.chronOrder - b.chronOrder);
  const quickSeq = sorted.map((it) => `<strong>${it.chronOrder}. ${it.letter}</strong> (${esc(it.year)})`).join(' &rarr; ');

  const seqRows = workout.chronologyItems
    .map(
      (it) => `
      <tr>
        <td style="font-weight: 800; text-align: center;">${it.letter}</td>
        <td>${esc(it.event)}</td>
        <td style="font-weight: 700; white-space: nowrap;">${esc(it.year)}</td>
        <td style="font-weight: 800; text-align: center;">${it.chronOrder}</td>
      </tr>`
    )
    .join('\n');

  const chainRows = workout.causeChains
    .map(
      (c) => `
      <tr>
        <td style="font-weight: 700; width: 36%;">${esc(c.cause)}</td>
        <td>${esc(c.answer)}</td>
      </tr>`
    )
    .join('\n');

  const isPeriod = uCfg.studyType === 'period';
  const mockMarks = isPeriod ? '20 Marks + 5 SPaG = 25 Marks' : '20 Marks (10 AO1/AO2 + 10 AO3 Set Sources)';

  return `
    <div class="q-card" style="border-color: #334155;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Workbook Page 10 &bull; Consolidation Workout</span>
        <span class="spec-pill">12 Marks Total (Task A: 6m &bull; Task B: 6m)</span>
      </div>
      <div class="q-title">Chronological Sequencing &amp; Causal Consequence Key</div>
      <div class="clue-box"><strong>Task A Quick-Mark Sequence (1 &rarr; 6):</strong> ${quickSeq}</div>
      <table class="level-table" style="margin-bottom: 10px;">
        <thead><tr><th>ID</th><th>Specification Turning Point</th><th>Date (BC)</th><th>Correct Order</th></tr></thead>
        <tbody>${seqRows}</tbody>
      </table>
      <div class="sub-q-header"><span>Page 10 &bull; Task B: Consequence Chains [6 Marks]</span></div>
      <table class="level-table">
        <thead><tr><th>Turning Point</th><th>Model Causal Explanation</th></tr></thead>
        <tbody>${chainRows}</tbody>
      </table>
    </div>

    <div class="q-card" style="border: 2px solid #0f766e;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #0f766e;">Printed Workbook Page 11 &bull; Closed-Book Mini-Mock</span>
        <span class="spec-pill">${mockMarks}</span>
      </div>
      <div class="q-title">End-of-Topic Evaluative Essay Mark Scheme &amp; Level-5 WAGOLL</div>
      <div class="stem-line">${esc(miniMock?.q_number || 'Essay')} &nbsp;${esc(miniMock?.question || '')}</div>
      ${miniMock?.examiner_tip ? `<div class="clue-box"><strong>OCR Examiner Guidance:</strong> ${esc(miniMock.examiner_tip)}</div>` : ''}
      <div class="model-box">
        <div class="wagoll-label">Level 5 Model Essay (${mockMarks}):</div>
        ${formatModelAnswer(miniMock?.model_answer || '')}
      </div>
    </div>`;
}

function renderBookletMarkSchemeBody(booklet) {
  return `
    <div class="banner">
      <div style="font-size: 0.76rem; text-transform: uppercase; letter-spacing: 0.08em; color: #a7f3d0; font-weight: 800;">
        The History Revision Hub &bull; Page-Matched Teacher Mark Scheme &amp; Green-Quoted WAGOLLs
      </div>
      <h1 style="margin: 4px 0; font-size: 1.42rem;">
        ${esc(booklet.uCfg.courseTitle)} — Key Topic ${booklet.ktMeta.ktNum}: ${esc(booklet.ktMeta.title)}
      </h1>
      <div style="font-size: 0.88rem; color: #ecfdf5;">
        Matches 12-Page Printed Pupil Workbook Page-for-Page (Pages 1–12) &bull; ${esc(booklet.uCfg.paperHeaderRight)}
      </div>
    </div>

    <div class="q-card" style="padding: 12px 16px;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Cover Page 1</span>
        <span class="spec-pill">${esc(booklet.ktMeta.cover.title)} (${esc(booklet.ktMeta.cover.date)})</span>
      </div>
      <div style="font-size: 0.86rem;"><strong>Cover Class Discussion Prompt:</strong> <em>${esc(booklet.ktMeta.cover.discussion)}</em></div>
    </div>

    ${renderLessonMarkScheme(booklet.unitId, booklet.lessons[0])}
    ${renderLessonMarkScheme(booklet.unitId, booklet.lessons[1])}
    ${renderCentrefoldKey(booklet)}
    ${renderLessonMarkScheme(booklet.unitId, booklet.lessons[2])}
    ${renderWorkoutAndMockKey(booklet)}`;
}

function wrapHtml(docTitle, unitId, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(docTitle)}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 22px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #065f46 0%, #047857 100%); color: #ffffff; padding: 20px 24px; border-radius: 10px; margin-bottom: 18px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 16px 18px; margin-bottom: 16px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 7px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 5px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; font-weight: 800; color: #047857; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 1px 7px; border-radius: 4px; font-size: 0.7rem; font-weight: 700; text-transform: none; }
    .passage-ref { font-size: 0.78rem; color: #475569; margin-bottom: 4px; }
    .stem-line { font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-bottom: 7px; }
    .clue-box { background: #f0fdf4; border-left: 4px solid #059669; padding: 7px 11px; border-radius: 4px; font-size: 0.81rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 11px 13px; border-radius: 6px; font-size: 0.88rem; line-height: 1.58; color: #0f172a; }
    .model-box p { margin: 0 0 8px 0; }
    .model-box p:last-child { margin-bottom: 0; }
    .ocr-quote-green, mark.ocr-quote-green { background: #dcfce7; color: #065f46; font-weight: 700; padding: 0 3px; border-radius: 2px; }
    .wagoll-label { font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #047857; margin-bottom: 5px; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 0.8rem; line-height: 1.42; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: #047857; color: #ffffff; border: none; padding: 8px 15px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.84rem; }
    @page { size: A4 portrait; margin: 11mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=${esc(unitId)}&view=lessons" style="color: #047857; text-decoration: none; font-weight: 700; font-size: 0.88rem;">&larr; Back to Course Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Mark Scheme &amp; WAGOLLs</button>
  </div>
  ${bodyHtml}
  <footer style="margin-top: 20px; padding-top: 8px; border-top: 1px solid #cbd5e1; font-size: 0.72rem; color: #64748b; text-align: center; line-height: 1.45;">
    Aligned to Cambridge OCR GCSE (9–1) Ancient History (J198). The History Revision Hub is an independent educational publisher and is not affiliated with or endorsed by Cambridge OCR.
  </footer>
</body>
</html>`;
}

async function compileUnitMarkSchemes(unitId, browser) {
  const pubUnitDir = path.join(PUBLIC_DIR, 'units', unitId);
  const srcUnitDir = path.join(ROOT, 'units', unitId);
  fs.mkdirSync(pubUnitDir, { recursive: true });
  fs.mkdirSync(srcUnitDir, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const masterBodies = [];
  const pdfJobs = [];

  for (const ktId of ['KT1', 'KT2', 'KT3', 'KT4']) {
    const booklet = buildBookletConfig(unitId, ktId);
    const body = renderBookletMarkSchemeBody(booklet);
    masterBodies.push(body);

    const html = wrapHtml(`Teacher Mark Scheme & WAGOLLs — ${booklet.uCfg.courseTitle} (${ktId})`, unitId, body);
    const pubPath = path.join(pubUnitDir, `pupil_workbook_${ktId}_markscheme.html`);
    const srcPath = path.join(srcUnitDir, `pupil_workbook_${ktId}_markscheme.html`);
    fs.writeFileSync(pubPath, html, 'utf8');
    fs.writeFileSync(srcPath, html, 'utf8');

    pdfJobs.push({
      htmlPath: pubPath,
      pdfPath: path.join(PDFS_DIR, `${unitId}_pupil_workbook_${ktId}_markscheme.pdf`),
    });
  }

  const masterHtml = wrapHtml(
    `Complete Teacher Mark Scheme & WAGOLLs — ${OCR_WORKBOOK_UNITS[unitId].courseTitle} (KT1–KT4)`,
    unitId,
    masterBodies.join('\n<hr style="border:none;border-top:3px solid #0f172a;margin:24px 0;">\n')
  );
  const pubMaster = path.join(pubUnitDir, 'pupil_workbook_master_markscheme.html');
  const srcMaster = path.join(srcUnitDir, 'pupil_workbook_master_markscheme.html');
  fs.writeFileSync(pubMaster, masterHtml, 'utf8');
  fs.writeFileSync(srcMaster, masterHtml, 'utf8');
  pdfJobs.push({
    htmlPath: pubMaster,
    pdfPath: path.join(PDFS_DIR, `${unitId}_pupil_workbook_master_markscheme.pdf`),
  });

  for (const job of pdfJobs) {
    const page = await browser.newPage();
    await page.goto('file:///' + job.htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.pdf({
      path: job.pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
    });
    await page.close();
  }
  console.log(`✅ Compiled 5 Mark Scheme & Green-Quoted WAGOLL PDFs for ${unitId} (KT1–KT4 + Master)`);
}

async function main() {
  const arg = process.argv[2] || 'all';
  const targets = arg === 'all' ? Object.keys(OCR_WORKBOOK_UNITS) : [arg];

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files'],
  });

  try {
    for (const u of targets) {
      await compileUnitMarkSchemes(u, browser);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { compileUnitMarkSchemes };
