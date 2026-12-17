/**
 * scripts/render_aqa_health_people_workbook_markschemes.cjs
 *
 * Compiles 4 Page-Matched Teacher Mark Schemes & Level 4 WAGOLL Companions for the
 * 4 x 16p AQA GCSE 8145/2A/A Era Pupil Workbooks:
 *   - public/pdfs/aqa_health_people_pupil_workbook_medieval_markscheme.pdf
 *   - public/pdfs/aqa_health_people_pupil_workbook_renaissance_markscheme.pdf
 *   - public/pdfs/aqa_health_people_pupil_workbook_nineteenth_markscheme.pdf
 *   - public/pdfs/aqa_health_people_pupil_workbook_modern_markscheme.pdf
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { ERA_WORKBOOKS } = require('./render_aqa_health_people_workbooks.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');
const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_health_people.json'), 'utf8'));

function cleanStem(q) {
  return String(q || '')
    .replace(/^Q\d+\.\s*/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*SPaG)?\]\s*$/i, '')
    .trim();
}

function buildMarkSchemeHtml(era) {
  const overviewItems = era.lessonIndices.map((li, localIdx) => {
    const l = UNIT_DATA.lessons[li];
    const versoPage = 4 + localIdx * 2;
    return {
      spread: `pp. ${versoPage}–${versoPage + 1}`,
      title: `${l.prefix}: ${l.title.replace(/^KT\s*\d+\.\d+:\s*/i, '')}`,
      hint: { id: l.id, code: l.prefix, title: l.title },
    };
  });

  const lessonSections = era.lessonIndices
    .map((li, localIdx) => {
      const l = UNIT_DATA.lessons[li];
      const versoPage = 4 + localIdx * 2;
      const rectoPage = versoPage + 1;
      const desired = era.rectoPick[localIdx] || 'q1';
      const epList = Array.isArray(l.exam_practice) ? l.exam_practice : l.exam_practice?.questions || [];
      const qObj =
        epList.find((q) =>
          desired === 'q1'
            ? /^Q1\./i.test(q.question)
            : desired === 'q2'
              ? /^Q2\./i.test(q.question)
              : /^Q3\./i.test(q.question),
        ) || epList[0];

      const stageCribHtml = renderGcseStageCribTable(
        'aqa_health_people',
        { id: l.id, code: l.prefix, title: l.title },
        versoPage,
        '#0f284e',
      );

      return `
      <section class="q-card lesson-card">
        <div class="page-pill-row">
          <span class="page-pill">Printed Workbook Pages ${versoPage}&ndash;${rectoPage}</span>
          <span class="spec-pill">${cleanEsc(l.prefix)} &bull; Part ${era.partNum} Enquiry</span>
        </div>
        <div class="q-title">${cleanEsc(l.title.replace(/^KT\s*\d+\.\d+:\s*/i, ''))}</div>
        ${stageCribHtml}
        <div class="sub-q-block">
          <div class="sub-q-head-wrap">
            <div class="sub-q-header">
              <span>Page ${rectoPage} (Recto) &bull; ${cleanEsc(qObj.question_type || 'AQA Paper 2A Exam Practice')}</span>
              <span class="tariff-chip">8 Marks</span>
            </div>
            <div class="stem-line">${cleanEsc(cleanStem(qObj.question))} [8 marks]</div>
          </div>
          <div class="model-box">
            <div class="wagoll-label">Level 4 Top-Band WAGOLL (8 / 8 Marks &bull; AQA 8145/2A/A):</div>
            ${formatSpacedModelHtml(qObj.model, '#0f284e', 'short')}
          </div>
        </div>
      </section>`;
    })
    .join('\n');

  const chronoSorted = [...era.chronology].sort((a, b) => a.order - b.order);
  const chronoRows = chronoSorted
    .map(
      (c) => `
      <tr>
        <td style="width: 12mm; text-align: center; font-weight: 900;">${c.order}</td>
        <td style="width: 12mm; text-align: center; font-weight: 800;">${c.letter}</td>
        <td style="width: 24mm; font-weight: 800; color: #0f284e;">${cleanEsc(c.year)}</td>
        <td>${cleanEsc(c.event)}</td>
      </tr>`,
    )
    .join('');

  // Pull Q4 WAGOLL from the corresponding lesson or mock exam bank
  const q4Lesson = UNIT_DATA.lessons[era.q4SourceLessonIdx];
  const q4FromLesson = (Array.isArray(q4Lesson.exam_practice) ? q4Lesson.exam_practice : q4Lesson.exam_practice?.questions || []).find((q) => /Q4\./i.test(q.question));
  const q3Lesson = UNIT_DATA.lessons[era.q3SourceLessonIdx];
  const q3FromLesson = (Array.isArray(q3Lesson.exam_practice) ? q3Lesson.exam_practice : q3Lesson.exam_practice?.questions || []).find((q) => /Q3\./i.test(q.question));

  const q4Wagoll = q4FromLesson
    ? q4FromLesson.model
    : `<p><strong>Level 4 Mark Guidance (16 + 4 SPaG):</strong> Award Level 4 (13–16 marks + 4 SPaG) for sustained evaluation weighing <strong>${cleanEsc(era.q4NamedFactor)}</strong> directly against <strong>${cleanEsc(era.q4Other1)}</strong> and <strong>${cleanEsc(era.q4Other2)}</strong> across at least three historical eras (Medieval, Renaissance/Early Modern, 19th Century, Modern), explicitly explaining how factors enabled or blocked one another before reaching a justified overall judgement.</p>`;

  const q3Wagoll = q3FromLesson
    ? q3FromLesson.model
    : `<p><strong>Level 4 Mark Guidance (8/8):</strong> Award Level 4 (7–8 marks) for two developed, explicit cross-era comparisons anchored in exact named dates, individuals, laws, and the broader historical context of both periods.</p>`;

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Teacher Mark Scheme — Britain: Health &amp; the People Part ${era.partNum}: ${cleanEsc(era.title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Inter', sans-serif; font-size: 9.2pt; line-height: 1.44; color: #0f172a; margin: 0 auto; padding: 20px; max-width: 940px; background: #f8fafc; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .ms-header { border-bottom: 2.5px solid #0f284e; padding-bottom: 6px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: flex-end; }
    .ms-kicker { font-size: 7.5pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.9px; color: #b91c1c; }
    .ms-title { font-family: 'Playfair Display', serif; font-size: 16pt; font-weight: 900; color: #0f284e; margin: 2px 0; }
    .ms-sub { font-size: 8.2pt; color: #475569; font-weight: 600; }
    .ms-notice { background: #ffffff; border: 1px solid #cbd5e1; border-left: 3.5px solid #b91c1c; padding: 6px 9px; font-size: 8.1pt; margin-bottom: 8px; border-radius: 4px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 14px 16px; margin-bottom: 16px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; }
    .page-pill { background: #0f284e; color: #ffffff; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.74rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 8px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 9px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; font-weight: 800; color: #0f284e; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #e0f2fe; color: #0f284e; border: 1px solid #bae6fd; padding: 1px 7px; border-radius: 4px; font-size: 0.72rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 9.5pt; color: #0f172a; margin-bottom: 7px; }
    .clue-box { background: #f0f9ff; border-left: 4px solid #0f284e; padding: 7px 11px; border-radius: 4px; font-size: 8.4pt; line-height: 1.42; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px 12px; border-radius: 6px; font-size: 9.15pt; line-height: 1.45; color: #0f172a; }
    .wagoll-label { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; color: #047857; margin-bottom: 4px; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 8.95pt; line-height: 1.36; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    ${buildGcseNqtPrintCss('#0f284e')}
    @page { size: A4 portrait; margin: 12mm 11mm 15mm 11mm; }
  </style>
</head>
<body>
  <div class="gcse-p1-wrap" data-p1-max-h="960">
    <div class="ms-header" data-department-name="The History Department">
      <div>
        <div class="ms-kicker">Teacher Mark Scheme &amp; Level 4 WAGOLL Companion &bull; AQA GCSE 8145/2A/A</div>
        <h1 class="ms-title">Part ${era.partNum}: ${cleanEsc(era.title)} (${cleanEsc(era.period)})</h1>
        <div class="ms-sub">Page-Matched to the 16-Page Pupil Workbook &bull; Britain: Health and the People, c1000&ndash;Present</div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 8.8pt; font-weight: 900; color: #0f284e; text-transform: uppercase;"><span class="school-brand-target">The History Department</span></div>
        <div style="font-size: 7.4pt; color: #475569; font-weight: 700;">HistoryStep</div>
      </div>
    </div>

    <div class="ms-notice">
      <strong>Independent Practice Resource &bull; Not endorsed by AQA.</strong> Aligned to AQA GCSE (9&ndash;1) History Paper 2 Section A Option AA (8145/2A/A). Award marks using AQA&rsquo;s 4-level best-fit bands: Q1 Utility (8m), Q2 Significance (8m), Q3 Comparison (8m), Q4 Factor Essay (16m + 4 SPaG).
    </div>

    ${renderGcsePage1OverviewCard('aqa_health_people', overviewItems, {
      coverLabel: `Part ${era.partNum} Teacher Map`,
      coverCredit: `${era.title} (${era.period})`,
      yearBadge: `16p Era Booklet • AQA 8145/2A/A`,
      accentHex: '#0f284e',
      howToUse: 'Each enquiry begins on a fresh printable page matching its pupil workbook spread, pairing <strong>5-Stage Verso factual cribs</strong> with Grade 9 WAGOLLs, followed by the <strong>Workout Key (p. 12)</strong>, <strong>Factor Essay Key (pp. 13–14)</strong>, and <strong>Cross-Era Check (p. 15)</strong>.',
    })}
  </div>

  ${lessonSections}

  <section class="q-card break-page">
    <div class="page-pill-row">
      <span class="page-pill">Printed Workbook Page 12 &bull; Consolidation Workout</span>
      <span class="spec-pill">Exact Chronology &amp; AQA 7-Factor Key</span>
    </div>
    <div class="q-title">Page 12 Consolidation Workout &mdash; Exact Chronology &amp; Factor Answer Key</div>
    <div class="sub-q-block">
      <div class="sub-q-header"><span>Task 1: Exact Chronological Order (1 Earliest &rarr; 8 Latest)</span><span class="tariff-chip">8 Marks</span></div>
      <table class="level-table" style="margin-bottom: 10px;">
        <thead><tr><th style="text-align:center;">Order</th><th style="text-align:center;">Ref</th><th>Date / Year</th><th>Key Medical / Public Health Milestone</th></tr></thead>
        <tbody>${chronoRows}</tbody>
      </table>
    </div>
    <div class="sub-q-block">
      <div class="sub-q-header"><span>Task 2: AQA 7-Factor Causal Prompts</span><span class="tariff-chip">1–2m per Factor</span></div>
      <table class="level-table">
        <tbody>
          ${era.factorRows.map((f, i) => `<tr><td style="width:36mm; font-weight:800; color:#0f284e;">${i + 1}. ${cleanEsc(f.factor)}</td><td>${cleanEsc(f.prompt)} <em>(Credit exact dates, named individuals, and explicit link to change or continuity in ${cleanEsc(era.period)}.)</em></td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  </section>

  <section class="q-card break-page">
    <div class="page-pill-row">
      <span class="page-pill">Printed Workbook Pages 13&ndash;14 &bull; Dedicated Factor Essay Spread</span>
      <span class="spec-pill">16 Marks + 4 SPaG = 20 Marks</span>
    </div>
    <div class="q-title">Pages 13&ndash;14 &bull; Q4 Factor Evaluation Essay</div>
    <div class="stem-line">Q4. ${cleanEsc(era.q4Question)} [16 marks + 4 SPaG]</div>
    <div class="model-box">
      <div class="wagoll-label">Level 4 Top-Band WAGOLL (16/16 + 4/4 SPaG):</div>
      ${formatSpacedModelHtml(q4Wagoll, '#0f284e', 'evaluative_essay_16m')}
    </div>
  </section>

  <section class="q-card break-page">
    <div class="page-pill-row">
      <span class="page-pill">Printed Workbook Page 15 &bull; Closed-Book Check</span>
      <span class="spec-pill">8 Marks &bull; Q3 Cross-Era Comparison</span>
    </div>
    <div class="q-title">Page 15 Closed-Book Check &mdash; Q3 Cross-Era Comparison</div>
    <div class="stem-line">Q3. ${cleanEsc(era.q3CloseQuestion)} [8 marks]</div>
    <div class="model-box">
      <div class="wagoll-label">Level 4 Top-Band WAGOLL (8 / 8 Marks):</div>
      ${formatSpacedModelHtml(q3Wagoll, '#0f284e', 'short')}
    </div>
  </section>
  ${GCSE_PAGE1_AUTOFIT_SCRIPT}
</body>
</html>`;
}

async function main() {
  console.log('======================================================================');
  console.log('📝 COMPILING 4 PAGE-MATCHED ERA WORKBOOK MARK SCHEMES (AQA 8145/2A/A)');
  console.log('======================================================================\n');

  const pdfDir = path.join(ROOT, 'public', 'pdfs');
  const htmlDir = path.join(ROOT, 'public', 'units', 'aqa_health_people');
  fs.mkdirSync(pdfDir, { recursive: true });
  fs.mkdirSync(htmlDir, { recursive: true });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files'],
  });

  try {
    for (const era of ERA_WORKBOOKS) {
      const html = buildMarkSchemeHtml(era);
      const htmlPath = path.join(htmlDir, `pupil_workbook_${era.slug}_markscheme.html`);
      fs.writeFileSync(htmlPath, html, 'utf8');

      const page = await browser.newPage();
      await page.setViewport({ width: 718, height: 1055, deviceScaleFactor: 1 });
      await page.emulateMediaType('print');
      await page.goto('file://' + htmlPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'] });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => window.__autoFitGcsePage1 && window.__autoFitGcsePage1());

      const pdfPath = path.join(pdfDir, `aqa_health_people_pupil_workbook_${era.slug}_markscheme.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate: `<div style="width:100%; font-family:Inter,sans-serif; font-size:7pt; color:#64748b; padding:0 11mm; display:flex; justify-content:space-between;"><span>HistoryStep &bull; Part ${era.partNum} Teacher Mark Scheme (Independent Practice Resource &bull; Not endorsed by AQA)</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
        margin: { top: '12mm', right: '11mm', bottom: '15mm', left: '11mm' },
      });
      await page.close();

      const parsed = await pdfParse(fs.readFileSync(pdfPath));
      const kb = Math.round(fs.statSync(pdfPath).size / 1024);
      console.log(`✅ Compiled Mark Scheme [${era.slug}]: ${parsed.numpages}p (${kb} KB) -> ${pdfPath}`);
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
