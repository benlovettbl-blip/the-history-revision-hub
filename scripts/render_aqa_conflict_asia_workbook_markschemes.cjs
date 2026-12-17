/**
 * scripts/render_aqa_conflict_asia_workbook_markschemes.cjs
 *
 * Compiles the Page-Matched Teacher Mark Scheme & Level 4 Grade 9 WAGOLL Booklet
 * for the 32-Page AQA GCSE (9–1) History Paper 1B (8145/1B/D) Pupil Workbook:
 *  - public/units/aqa_conflict_asia/pupil_workbook_markscheme.html
 *  - units/aqa_conflict_asia/pupil_workbook_markscheme.html
 *  - public/pdfs/aqa_conflict_asia_pupil_workbook_markscheme.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { buildWorkbookData } = require('./render_aqa_conflict_asia_workbooks.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_conflict_asia');
const UNIT_DIR = path.join(ROOT, 'units', 'aqa_conflict_asia');
const PDFS_DIR = path.join(ROOT, 'public', 'pdfs');

function getAqa1BRubric(taskCode) {
  if (taskCode.includes('Q1')) {
    return '<strong>AQA Paper 1B Q1 Tariff (4 Marks — AO3):</strong> Level 1 (1–2m): Simple analysis identifying a basic source detail or surface inference. <strong>Level 2 (3–4m): Developed analysis linking specific visual/textual details from the source directly to accurate contextual knowledge or provenance (e.g., visual symbols, date, and contemporary Asian Cold War context).</strong>';
  }
  if (taskCode.includes('Q2')) {
    return '<strong>AQA Paper 1B Q2 Utility Tariff (12 Marks — AO3):</strong> Level 2 (4–6m): Simple analysis of content/provenance on one or both sources. Level 3 (7–9m): Developed evaluation of content, provenance, and own knowledge on BOTH sources. <strong>Level 4 (10–12m): Complex evaluation of BOTH sources (Content + Provenance + Contextual Knowledge) reaching a sustained comparative utility judgement—never criticising sources anachronistically for events after their date.</strong>';
  }
  if (taskCode.includes('Q3')) {
    return '<strong>AQA Paper 1B Q3 Write an Account Tariff (8 Marks — AO1/AO2):</strong> Level 2 (3–4m): Simple sequenced narrative of the crisis or turning point. Level 3 (5–6m): Developed causal explanation linking events to escalation or withdrawal. <strong>Level 4 (7–8m): Complex, logically sequenced causal analysis across 2–3 phases showing explicitly how and why events escalated or transformed the conflict in Asia.</strong>';
  }
  return '<strong>AQA Paper 1B Q4 Statement Evaluation Tariff (16 Marks + 4 SPaG = 20 Marks — AO1/AO2):</strong> Level 2 (5–8m): Explains one factor clearly. Level 3 (9–12m): Developed explanation of the named factor plus at least one other factor. <strong>Level 4 (13–16m): Complex multi-factor analysis (named factor + 2+ other factors), explicit links showing how factors interacted, and a sustained overall judgement (+4 SPaG for accurate spelling, punctuation, grammar, and specialist historical vocabulary).</strong>';
}

function renderLessonSection(l) {
  const srcSummary =
    l.printedSources && l.printedSources.length > 0
      ? `<div class="clue-box" style="background: #f8fafc; border-left-color: #1e3a5f;">
          <strong>Printed Primary Source(s) on Workbook Page ${l.rightPage}:</strong><br>
          ${l.printedSources
            .map(
              (s) =>
                `&bull; <strong>Source ${cleanEsc(s.letter)} (${cleanEsc(s.title)}):</strong> <em>${cleanEsc(s.provenance)}</em>`,
            )
            .join('<br>')}
        </div>`
      : '';

  const stageCribHtml = renderGcseStageCribTable(
    'aqa_conflict_asia',
    { code: l.code, subTitle: l.subTitle, num: l.num, id: l.id, slug: l.slug },
    l.leftPage,
    '#1e3a5f',
  );

  const task1Block = l.task1
    ? `
      <div class="sub-q-block">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>Page ${l.rightPage} &bull; ${cleanEsc(l.task1.header)}</span>
            <span class="tariff-chip">${l.task1.marks} Marks</span>
          </div>
          <div class="stem-line">${cleanEsc(l.task1.stem)}</div>
        </div>
        <div class="clue-box">${getAqa1BRubric(l.task1.codeLabel)}</div>
        <div class="model-box">
          <div class="wagoll-label">Level 2 / Full-Mark Model Answer (${l.task1.marks} / ${l.task1.marks} Marks):</div>
          ${formatSpacedModelHtml(l.task1.wagoll, '#1e3a5f', 'short')}
        </div>
      </div>`
    : '';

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
      ${srcSummary}
      ${task1Block}
      <div class="sub-q-block" style="margin-top: ${l.task1 ? '12px' : '4px'};">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>Page ${l.rightPage} &bull; ${cleanEsc(l.task2.header)}</span>
            <span class="tariff-chip">${l.task2.marksDisplay || l.task2.marks} Marks</span>
          </div>
          <div class="stem-line">${cleanEsc(l.task2.stem)}</div>
        </div>
        <div class="clue-box">${getAqa1BRubric(l.task2.codeLabel)}</div>
        <div class="model-box">
          <div class="wagoll-label">Level 4 / Grade 9 Model Answer (${l.task2.marksDisplay || l.task2.marks} Marks):</div>
          ${formatSpacedModelHtml(l.task2.wagoll, '#1e3a5f', (l.task2.marks || 0) >= 16 ? 'evaluative_essay_16m' : (l.task2.marks || 0) >= 12 ? 'utility_8m' : 'short')}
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
        <span class="spec-pill">12 Turning Points Across 1945–1975</span>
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
      <div class="q-title">Chronology, Causation &amp; AQA Q1 Visual / Q3 Account Consolidation Key</div>
      <div class="clue-box"><strong>Task A Quick-Mark Sequence (1 &rarr; 10):</strong> ${seqSummary}</div>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead><tr><th>ID</th><th>Specification Turning Point</th><th>Date</th><th>Order</th></tr></thead>
        <tbody>${seqRows}</tbody>
      </table>
      <div class="sub-q-header" style="margin-top: 10px;"><span>Page 28 &bull; Task B: Cause &rarr; Direct Strategic Consequence Chain [4 Marks]</span></div>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead><tr><th>Cause &amp; Prompt</th><th>Model Historical Explanation</th></tr></thead>
        <tbody>${causeRows}</tbody>
      </table>
      <div class="sub-q-block">
        <div class="sub-q-header"><span>Page 29 &bull; Q1 Visual Drill 1 (${cleanEsc(wk.q1Drill1.sourceTitle)}) [4 Marks]</span><span class="tariff-chip">AO3</span></div>
        <div class="stem-line">${cleanEsc(wk.q1Drill1.question)}</div>
        <div class="model-box" style="margin-bottom: 10px;"><div class="wagoll-label">Level 2 Model Answer (4 / 4 Marks):</div>${formatSpacedModelHtml(wk.q1Drill1.wagoll, '#1e3a5f', 'short')}</div>

        <div class="sub-q-header"><span>Page 29 &bull; Q1 Visual Drill 2 (${cleanEsc(wk.q1Drill2.sourceTitle)}) [4 Marks]</span><span class="tariff-chip">AO3</span></div>
        <div class="stem-line">${cleanEsc(wk.q1Drill2.question)}</div>
        <div class="model-box" style="margin-bottom: 10px;"><div class="wagoll-label">Level 2 Model Answer (4 / 4 Marks):</div>${formatSpacedModelHtml(wk.q1Drill2.wagoll, '#1e3a5f', 'short')}</div>

        <div class="sub-q-header"><span>Page 29 &bull; Q3 Write an Account Drill [8 Marks]</span><span class="tariff-chip">Level 4</span></div>
        <div class="stem-line">${cleanEsc(wk.q3Drill.question)}</div>
        <div class="model-box"><div class="wagoll-label">Level 4 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(wk.q3Drill.wagoll, '#1e3a5f', 'short')}</div>
      </div>
    </div>`;
}

function renderMiniMockKey(mm) {
  return `
    <div class="q-card break-page" style="border: 2px solid #1e3a5f;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #1e3a5f;">Printed Pages 30–31 &bull; Closed-Book Mini-Mock</span>
        <span class="spec-pill">28 + 4 SPaG = 32 Marks Total (Q1: 4m + Q3: 8m + Q4: 16+4 SPaG) &bull; Record on Page 32</span>
      </div>
      <div class="q-title">${cleanEsc(mm.title)}</div>

      <div class="sub-q-block">
        <div class="sub-q-header"><span>Page 30 &bull; Q1: Visual Source Analysis (${cleanEsc(mm.sourceA.title)}) [4 Marks]</span><span class="tariff-chip">AO3</span></div>
        <div class="stem-line">${cleanEsc(mm.q1.stem)}</div>
        <div class="clue-box">${getAqa1BRubric('Q1')}</div>
        <div class="model-box"><div class="wagoll-label">Level 2 Model Answer (4 / 4 Marks):</div>${formatSpacedModelHtml(mm.q1.wagoll, '#1e3a5f', 'short')}</div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header"><span>Page 30 &bull; Q3: Write an Account of an International Crisis [8 Marks]</span><span class="tariff-chip">Level 4</span></div>
        <div class="stem-line">${cleanEsc(mm.q3.stem)}</div>
        <div class="clue-box">${getAqa1BRubric('Q3')}</div>
        <div class="model-box"><div class="wagoll-label">Level 4 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(mm.q3.wagoll, '#1e3a5f', 'short')}</div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header"><span>Page 31 &bull; Q4: Statement Evaluation Essay [16 Marks + 4 SPaG]</span><span class="tariff-chip">Level 4 + 4 SPaG</span></div>
        <div class="stem-line">${cleanEsc(mm.q4.stem)}</div>
        <div class="clue-box">${getAqa1BRubric('Q4')}</div>
        <div class="model-box"><div class="wagoll-label">Level 4 Grade 9 Model Answer (16 / 16 + 4 / 4 SPaG Marks):</div>${formatSpacedModelHtml(mm.q4.wagoll, '#1e3a5f', 'evaluative_essay_16m')}</div>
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
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep Page-Matched Teacher Mark Scheme &amp; Level 4 WAGOLLs
        </div>
        <h1 style="margin: 5px 0 4px 0; font-size: 1.44rem;">Conflict and Tension in Asia, 1950–1975 (AQA 8145/1B/D)</h1>
        <div style="font-size: 0.9rem; color: #e2e8f0;">
          Matches 32-Page GCSE Pupil Workbook Page-for-Page (Pages 1–32) &bull; All 12 Enquiries, Mind-Map Key, Workout &amp; Closed-Book Mini-Mock
        </div>
      </div>
      ${renderGcsePage1OverviewCard('aqa_conflict_asia', overviewItems, {
        coverLabel: 'Printed Front Cover Page 1',
        coverCredit: 'US Marines Scaling the Inchon Seawall, 15 September 1950',
        coverPrompt: 'Why did Cold War confrontation turn into bloody war in Korea (1950–53) and escalate into decades of conflict across Vietnam (1954–75)?',
        yearBadge: '32p Master Booklet • AQA 8145/1B/D',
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
  <title>Conflict and Tension in Asia, 1950–1975 (AQA 8145/1B/D) — Page-Matched Workbook Mark Scheme &amp; Level 4 WAGOLLs</title>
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
    .tariff-chip { background: #eff6ff; color: #1e3a5f; border: 1px solid #bfdbfe; padding: 1px 7px; border-radius: 4px; font-size: 0.72rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-bottom: 8px; }
    .clue-box { background: #eff6ff; border-left: 4px solid #1e3a5f; padding: 8px 12px; border-radius: 4px; font-size: 0.82rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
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
    <a href="/?unit=aqa_conflict_asia&view=lessons" style="color: #1e3a5f; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Conflict &amp; Tension in Asia 1950–1975 Hub</a>
    <button onclick="window.print()" style="background: #1e3a5f; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700;">Print Mark Scheme &amp; WAGOLLs</button>
  </div>
  ${innerHtml}
  <footer style="margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.74rem; color: #64748b; text-align: center; line-height: 1.5;">
    Independent Practice Paper &bull; Not endorsed by AQA. AQA is a registered trademark of AQA Education. HistoryStep is an independent educational publisher and is not affiliated with, endorsed by, or approved by AQA Education. All practice questions, mark-scheme guidance, and model answers are original works authored by HistoryStep.
  </footer>
  ${GCSE_PAGE1_AUTOFIT_SCRIPT}
</body>
</html>`;

  const pubHtml = path.join(PUBLIC_UNIT_DIR, 'pupil_workbook_markscheme.html');
  const srcHtml = path.join(UNIT_DIR, 'pupil_workbook_markscheme.html');
  const pdfPath = path.join(PDFS_DIR, 'aqa_conflict_asia_pupil_workbook_markscheme.pdf');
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
