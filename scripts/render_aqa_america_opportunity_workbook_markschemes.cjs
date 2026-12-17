/**
 * scripts/render_aqa_america_opportunity_workbook_markschemes.cjs
 *
 * Compiles the Page-Matched Teacher Mark Scheme & Level 4 Grade 9 WAGOLL Booklet
 * for the 32-Page AQA GCSE (9–1) History Paper 1A (8145/1A/D) Pupil Workbook:
 *  - public/units/aqa_america_opportunity/pupil_workbook_markscheme.html
 *  - units/aqa_america_opportunity/pupil_workbook_markscheme.html
 *  - public/pdfs/aqa_america_opportunity_pupil_workbook_markscheme.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { buildWorkbookData } = require('./render_aqa_america_opportunity_workbooks.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_america_opportunity');
const UNIT_DIR = path.join(ROOT, 'units', 'aqa_america_opportunity');
const PDFS_DIR = path.join(ROOT, 'public', 'pdfs');

function getAqaRubric(taskCode) {
  if (taskCode.includes('Q1')) {
    return '<strong>AQA Paper 1A Q1 Tariff (4 Marks — AO4):</strong> Level 1 (1–2m): Simple analysis of difference based on content. <strong>Level 2 (3–4m): Developed analysis of how Interpretation B differs from Interpretation A using explicit content detail from BOTH (zero provenance, zero own knowledge).</strong>';
  }
  if (taskCode.includes('Q2')) {
    return '<strong>AQA Paper 1A Q2 Tariff (4 Marks — AO4):</strong> Level 1 (1–2m): Simple provenance comment. <strong>Level 2 (3–4m): Developed explanation linking author background, date, status, audience, or purpose of BOTH interpretations directly to why their views differ.</strong>';
  }
  if (taskCode.includes('Q3')) {
    return '<strong>AQA Paper 1A Q3 Tariff (8 Marks — AO4):</strong> Level 1 (1–2m): Basic comment without proof. Level 2 (3–4m): One interpretation evaluated OR omits outside contextual knowledge (max 4/8 ceiling). Level 3 (5–6m): Tests BOTH interpretations against contextual knowledge. <strong>Level 4 (7–8m): Complex contextual evaluation of BOTH interpretations reaching a sustained judgement on which is more convincing (zero provenance).</strong>';
  }
  if (taskCode.includes('Q4')) {
    return '<strong>AQA Paper 1A Q4 Tariff (4 Marks — AO1):</strong> Mark each point out of 2 (1m valid problem/feature + 1m accurate supporting factual detail). <strong>4/4 requires two distinct, well-evidenced points.</strong>';
  }
  if (taskCode.includes('Q5')) {
    return '<strong>AQA Paper 1A Q5 Tariff (8 Marks — AO1/AO2):</strong> Level 2 (3–4m): Simple explanation of one change. Level 3 (5–6m): Developed explanation of multiple changes. <strong>Level 4 (7–8m): Complex explanation of how different groups or periods were affected across time with precise knowledge.</strong>';
  }
  return '<strong>AQA Paper 1A Q6 Two-Bullet Tariff (12 Marks — AO1/AO2; 0 SPaG):</strong> Level 1 (1–3m): Basic statements. Level 2 (4–6m): Explains one printed bullet (max 6/12 ceiling if second bullet ignored). Level 3 (7–9m): Developed explanation of BOTH printed bullets. <strong>Level 4 (10–12m): Complex analysis of BOTH printed bullets, explicit interaction links, and decisive sustained verdict (0 SPaG).</strong>';
}

function renderLessonSection(l) {
  const interpSummary =
    l.interpretations && l.interpretations.length >= 2
      ? `<div class="clue-box" style="background: #f8fafc; border-left-color: #1e3a5f;">
          <strong>Printed Interpretations (Page ${l.rightPage}):</strong><br>
          &bull; <strong>${cleanEsc(l.interpretations[0].label)} (${cleanEsc(l.interpretations[0].author)}):</strong> <em>${cleanEsc(l.interpretations[0].provenance)}</em><br>
          &bull; <strong>${cleanEsc(l.interpretations[1].label)} (${cleanEsc(l.interpretations[1].author)}):</strong> <em>${cleanEsc(l.interpretations[1].provenance)}</em>
        </div>`
      : '';

  const stageCribHtml = renderGcseStageCribTable(
    'aqa_america_opportunity',
    { code: l.code, subTitle: l.subTitle, num: l.num, id: l.id, slug: l.slug },
    l.leftPage,
    '#1e3a5f',
  );

  return `
    <div class="q-card lesson-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook Pages ${l.leftPage}–${l.rightPage}</span>
        <span class="spec-pill">${cleanEsc(l.code)} &bull; Enquiry ${String(l.num).padStart(2, '0')} &bull; Textbook ${cleanEsc(l.textbookPages)}</span>
      </div>
      <div class="q-title">${cleanEsc(l.subTitle)}</div>
      <div style="font-size: 0.88rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${l.leftPage}):</strong> ${cleanEsc(l.inquiryQuestion)}
      </div>
      ${stageCribHtml}
      ${interpSummary}

      <div class="sub-q-block">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>Page ${l.rightPage} &bull; ${cleanEsc(l.task1.header)}</span>
            <span class="tariff-chip">${l.task1.marks} Marks</span>
          </div>
          <div class="stem-line">${cleanEsc(l.task1.stem)}</div>
        </div>
        <div class="clue-box">${getAqaRubric(l.task1.codeLabel)}</div>
        <div class="model-box">
          <div class="wagoll-label">Full-Mark / Top-Band Model Answer (${l.task1.marks} / ${l.task1.marks} Marks):</div>
          ${formatSpacedModelHtml(l.task1.wagoll, '#1e3a5f', 'short')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>Page ${l.rightPage} &bull; ${cleanEsc(l.task2.header)}</span>
            <span class="tariff-chip">${l.task2.marks} Marks</span>
          </div>
          <div class="stem-line">${cleanEsc(l.task2.stem)}</div>
        </div>
        ${
          Array.isArray(l.task2.stimulus) && l.task2.stimulus.length >= 2
            ? `<div style="font-size: 0.82rem; color: #475569; margin-bottom: 6px;"><strong>Printed AQA Bullets:</strong> &bull; ${cleanEsc(l.task2.stimulus[0])} &bull; ${cleanEsc(l.task2.stimulus[1])}</div>`
            : ''
        }
        <div class="clue-box">${getAqaRubric(l.task2.codeLabel)}</div>
        <div class="model-box">
          <div class="wagoll-label">Level 4 / Grade 9 Model Answer (${l.task2.marks} / ${l.task2.marks} Marks):</div>
          ${formatSpacedModelHtml(l.task2.wagoll, '#1e3a5f', l.task2.marks >= 12 ? 'explain_why_12' : 'short')}
        </div>
      </div>
    </div>`;
}

function renderCentrefoldKey(cf) {
  const allNodes = [...cf.leftNodes, ...cf.rightNodes];
  const rows = allNodes
    .map(
      (b) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 64px;">Node ${b.num}</td>
        <td style="font-weight: 700; width: 170px;">${cleanEsc(b.date)}<br><span style="color: #1e3a5f;">${cleanEsc(b.title)}</span> (${cleanEsc(b.part)})</td>
        <td><strong>&#9666; ${cleanEsc(b.leftCue)}:</strong><br>${cleanEsc(b.teacherLeft)}</td>
        <td><strong>${cleanEsc(b.rightCue)} &#9656;:</strong><br>${cleanEsc(b.teacherRight)}</td>
      </tr>`,
    )
    .join('');

  return `
    <div class="q-card break-page" style="border-color: #1e3a5f;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #1e3a5f;">Printed Pages 26–27 &bull; Open Center-Spine Mind-Map Canvas</span>
        <span class="spec-pill">12 Turning Points Across 1920–1973</span>
      </div>
      <div class="q-title">Teacher Key &bull; Master Revision Mind-Map Spine (Nodes 1–12)</div>
      <table class="level-table">
        <thead>
          <tr><th>Node</th><th>Turning Point</th><th>Left Branch (Causes &amp; Key Details)</th><th>Right Branch (Direct Consequences)</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function renderWorkoutKey(wk) {
  const sorted = [...wk.chronologyItems].sort((a, b) => a.order - b.order);
  const seqSummary = sorted.map((it) => `<strong>${it.order}. ${it.letter}</strong> (${it.year})`).join(' &rarr; ');

  const seqRows = wk.chronologyItems
    .map(
      (it) => `
      <tr>
        <td style="font-weight: 800; text-align: center; width: 40px;">${it.letter}</td>
        <td>${cleanEsc(it.event)}</td>
        <td style="font-weight: 700; white-space: nowrap; width: 92px;">${cleanEsc(it.year)}</td>
        <td style="font-weight: 800; text-align: center; width: 58px;">${it.order}</td>
      </tr>`,
    )
    .join('');

  const causeRows = wk.causeRows
    .map(
      (r) => `
      <tr>
        <td style="font-weight: 700; width: 38%;">${cleanEsc(r.cause)}<div style="font-weight: 400; font-style: italic; color: #475569; margin-top: 2px;">${cleanEsc(r.prompt)}</div></td>
        <td>${cleanEsc(r.answer)}</td>
      </tr>`,
    )
    .join('');

  return `
    <div class="q-card break-page" style="border-color: #475569;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Pages 28–29 &bull; Master Consolidation Workout</span>
        <span class="spec-pill">30 Marks Total (p. 28: 14m &bull; p. 29: 16m)</span>
      </div>
      <div class="q-title">Chronology, Causation &amp; AQA Q4 / Q5 Consolidation Key</div>
      <div class="clue-box"><strong>Task A Quick-Mark Sequence (1 &rarr; 10):</strong> ${seqSummary}</div>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead><tr><th>ID</th><th>Specification Turning Point</th><th>Date</th><th>Order</th></tr></thead>
        <tbody>${seqRows}</tbody>
      </table>
      <div class="sub-q-header" style="margin-top: 10px;"><span>Page 28 &bull; Task B: Cause &rarr; Direct Consequence Chain [4 Marks]</span></div>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead><tr><th>Cause &amp; Prompt</th><th>Model Historical Explanation</th></tr></thead>
        <tbody>${causeRows}</tbody>
      </table>
      <div class="sub-q-block">
        <div class="sub-q-header"><span>Page 29 &bull; Q4 Drill 1 [4 Marks]</span><span class="tariff-chip">2 &times; 2m</span></div>
        <div class="stem-line">${cleanEsc(wk.q4Drill1.question)}</div>
        <div class="model-box" style="margin-bottom: 10px;"><div class="wagoll-label">Model Answer (4 / 4 Marks):</div>${formatSpacedModelHtml(wk.q4Drill1.wagoll, '#1e3a5f', 'short')}</div>

        <div class="sub-q-header"><span>Page 29 &bull; Q4 Drill 2 [4 Marks]</span><span class="tariff-chip">2 &times; 2m</span></div>
        <div class="stem-line">${cleanEsc(wk.q4Drill2.question)}</div>
        <div class="model-box" style="margin-bottom: 10px;"><div class="wagoll-label">Model Answer (4 / 4 Marks):</div>${formatSpacedModelHtml(wk.q4Drill2.wagoll, '#1e3a5f', 'short')}</div>

        <div class="sub-q-header"><span>Page 29 &bull; Q5 In What Ways Drill [8 Marks]</span><span class="tariff-chip">Level 4</span></div>
        <div class="stem-line">${cleanEsc(wk.q5Drill.question)}</div>
        <div class="model-box"><div class="wagoll-label">Level 4 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(wk.q5Drill.wagoll, '#1e3a5f', 'short')}</div>
      </div>
    </div>`;
}

function renderMiniMockKey(mm) {
  return `
    <div class="q-card break-page" style="border: 2px solid #991b1b;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #991b1b;">Printed Pages 30–31 &bull; Closed-Book Mini-Mock</span>
        <span class="spec-pill">20 Marks Total (Q1: 4m + Q2: 4m + Q6: 12m &bull; 0 SPaG) &bull; Record on Page 32</span>
      </div>
      <div class="q-title">${cleanEsc(mm.title)}</div>

      <div class="sub-q-block">
        <div class="sub-q-header"><span>Page 30 &bull; Q1: How Does Interpretation B Differ From A? [4 Marks]</span><span class="tariff-chip">Content Only</span></div>
        <div class="stem-line">${cleanEsc(mm.q1.stem)}</div>
        <div class="clue-box">${getAqaRubric('Q1')}</div>
        <div class="model-box"><div class="wagoll-label">Level 2 Model Answer (4 / 4 Marks):</div>${formatSpacedModelHtml(mm.q1.wagoll, '#991b1b', 'short')}</div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header"><span>Page 30 &bull; Q2: Why Might Authors Have a Different Interpretation? [4 Marks]</span><span class="tariff-chip">Provenance Only</span></div>
        <div class="stem-line">${cleanEsc(mm.q2.stem)}</div>
        <div class="clue-box">${getAqaRubric('Q2')}</div>
        <div class="model-box"><div class="wagoll-label">Level 2 Model Answer (4 / 4 Marks):</div>${formatSpacedModelHtml(mm.q2.wagoll, '#991b1b', 'short')}</div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header"><span>Page 31 &bull; Q6: Two-Bullet Evaluative Essay [12 Marks &bull; 0 SPaG]</span><span class="tariff-chip">Level 4</span></div>
        <div class="stem-line">${cleanEsc(mm.q6.stem)} &bull; ${cleanEsc(mm.q6.bullets[0])} &bull; ${cleanEsc(mm.q6.bullets[1])} [12 marks]</div>
        <div class="clue-box">${getAqaRubric('Q6')}</div>
        <div class="model-box"><div class="wagoll-label">Level 4 Grade 9 Model Answer (12 / 12 Marks):</div>${formatSpacedModelHtml(mm.q6.wagoll, '#991b1b', 'explain_why_12')}</div>
      </div>
    </div>`;
}

async function run() {
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const wb = buildWorkbookData();
  const overviewItems = wb.lessons.map((l) => ({
    spread: `pp. ${l.leftPage}–${l.rightPage}`,
    title: `${l.code}: ${l.subTitle}`,
    hint: { code: l.code, subTitle: l.subTitle, num: l.num, id: l.id, slug: l.slug },
  }));
  let innerHtml = `
    <div class="gcse-p1-wrap">
      <div class="banner" data-department-name="The History Department">
        <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fcd34d; font-weight: 800;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep Page-Matched Teacher Mark Scheme &amp; Level 4 WAGOLLs &bull; Independent Practice Paper &bull; Not Endorsed by AQA
        </div>
        <h1 style="margin: 5px 0 4px 0; font-size: 1.44rem;">America, 1920–1973: Opportunity and Inequality (AQA 8145/1A/D)</h1>
        <div style="font-size: 0.9rem; color: #e2e8f0;">
          Matches 32-Page GCSE Pupil Workbook Page-for-Page (Pages 1–32) &bull; All 12 Enquiries, Mind-Map Key, Workout &amp; Closed-Book Mini-Mock
        </div>
      </div>
      ${renderGcsePage1OverviewCard('aqa_america_opportunity', overviewItems, {
        coverLabel: 'Printed Front Cover Page 1',
        coverCredit: 'March on Washington for Jobs and Freedom (August 1963)',
        coverPrompt: 'Why did America’s promise of opportunity widen dramatically for some groups between 1920 and 1973 while others had to fight so hard to claim it?',
        yearBadge: '32p Master Booklet • AQA 8145/1A/D',
        accentHex: '#1e3a5f',
        howToUse: 'Each of the 12 enquiries begins on a fresh printable page matching its printed workbook spread, pairing <strong>5-Stage Verso factual cribs</strong> with Level 4 Grade 9 WAGOLLs, followed by the <strong>Master Mind-Map Key (pp. 26–27)</strong>, <strong>Workout Key (pp. 28–29)</strong>, and <strong>Mini-Mock (pp. 30–31)</strong>.',
      })}
    </div>`;

  wb.lessons.forEach((l) => {
    innerHtml += renderLessonSection(l);
  });
  innerHtml += renderCentrefoldKey(wb.centrefold);
  innerHtml += renderWorkoutKey(wb.workout);
  innerHtml += renderMiniMockKey(wb.miniMock);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>America, 1920–1973 (AQA 8145/1A/D) — Page-Matched Workbook Mark Scheme &amp; Level 4 WAGOLLs</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #ffffff; padding: 22px 26px; border-radius: 10px; margin-bottom: 20px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 18px 20px; margin-bottom: 18px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.74rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.1rem; color: #0f172a; margin-bottom: 6px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; font-weight: 800; color: #1e3a5f; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; padding: 1px 7px; border-radius: 4px; font-size: 0.72rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-bottom: 8px; }
    .clue-box { background: #f0f9ff; border-left: 4px solid #0284c7; padding: 8px 12px; border-radius: 4px; font-size: 0.82rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 11px 14px; border-radius: 6px; font-size: 0.88rem; line-height: 1.58; color: #0f172a; }
    .wagoll-label { font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #1e3a5f; margin-bottom: 4px; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 0.8rem; line-height: 1.42; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; }
      .q-card { break-inside: avoid; page-break-inside: avoid; }
    }
    ${buildGcseNqtPrintCss('#1e3a5f')}
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=aqa_america_opportunity&view=lessons" style="color: #1e3a5f; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to America 1920–1973 Hub</a>
    <button onclick="window.print()" style="background: #1e3a5f; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700;">Print Mark Scheme &amp; WAGOLLs</button>
  </div>
  ${innerHtml}
  <footer style="margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.74rem; color: #64748b; text-align: center; line-height: 1.5;">
    AQA is a registered trademark of AQA Education. Independent Practice Paper &bull; Not endorsed by AQA. All practice questions, mark-scheme guidance, and model answers are original works authored by HistoryStep.
  </footer>
  ${GCSE_PAGE1_AUTOFIT_SCRIPT}
</body>
</html>`;

  const pubHtml = path.join(PUBLIC_UNIT_DIR, 'pupil_workbook_markscheme.html');
  const srcHtml = path.join(UNIT_DIR, 'pupil_workbook_markscheme.html');
  const pdfPath = path.join(PDFS_DIR, 'aqa_america_opportunity_pupil_workbook_markscheme.pdf');
  fs.writeFileSync(pubHtml, html, 'utf8');
  fs.writeFileSync(srcHtml, html, 'utf8');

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
    await page.setViewport({ width: 718, height: 1055, deviceScaleFactor: 1 });
    await page.emulateMediaType('print');
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => window.__autoFitGcsePage1 && window.__autoFitGcsePage1());
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
    await page.close();
  } finally {
    await browser.close();
  }

  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Compiled Page-Matched Workbook Mark Scheme (${parsed.numpages}p, ${mb} MB) -> ${pdfPath}`);
}

if (require.main === module) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
