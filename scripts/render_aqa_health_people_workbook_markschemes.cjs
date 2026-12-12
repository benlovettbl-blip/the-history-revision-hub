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

const ROOT = path.resolve(__dirname, '..');
const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_health_people.json'), 'utf8'));

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanStem(q) {
  return String(q || '')
    .replace(/^Q\d+\.\s*/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*SPaG)?\]\s*$/i, '')
    .trim();
}

function buildMarkSchemeHtml(era) {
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

      const stageRows = l.narrative_blocks
        .map((blk, sIdx) => {
          const st = l.workbook_stages[sIdx];
          return `
          <tr>
            <td style="width: 14mm; font-weight: 800; color: #0f284e; vertical-align: top;">Q${sIdx + 1}<br><span style="font-size: 6.5pt; color: #475569;">${esc(st.date)}</span></td>
            <td style="width: 44mm; font-weight: 700; vertical-align: top;">${esc(st.question)}</td>
            <td style="vertical-align: top;">${esc(blk.level_4)}</td>
          </tr>`;
        })
        .join('');

      return `
      <section class="ms-card">
        <div class="ms-card-head">
          <span>${esc(l.prefix)}: ${esc(l.title.replace(/^KT\s*\d+\.\d+:\s*/i, ''))}</span>
          <span>Workbook pp. ${versoPage}&ndash;${rectoPage}</span>
        </div>
        <div class="ms-subhead">Page ${versoPage} (Verso) &mdash; Model Cornell Stage Answers (Q1&ndash;Q5)</div>
        <table class="ms-table">
          <thead><tr><th>Stage</th><th>Stage Question</th><th>Expected Pupil Answer (Grade 7&ndash;9 Standard)</th></tr></thead>
          <tbody>${stageRows}</tbody>
        </table>
        <div class="ms-subhead" style="margin-top: 7px;">Page ${rectoPage} (Recto) &mdash; ${esc(qObj.question_type || 'AQA Paper 2A Exam Practice')} [8 Marks]</div>
        <div class="ms-q-stem"><strong>Question:</strong> ${esc(cleanStem(qObj.question))} [8 marks]</div>
        <div class="ms-wagoll">
          <div class="ms-wagoll-badge">Level 4 Top-Band WAGOLL (8/8 Marks &bull; AQA 8145/2A/A)</div>
          ${qObj.model}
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
        <td style="width: 24mm; font-weight: 800; color: #0f284e;">${esc(c.year)}</td>
        <td>${esc(c.event)}</td>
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
    : `<p><strong>Level 4 Mark Guidance (16 + 4 SPaG):</strong> Award Level 4 (13–16 marks + 4 SPaG) for sustained evaluation weighing <strong>${esc(era.q4NamedFactor)}</strong> directly against <strong>${esc(era.q4Other1)}</strong> and <strong>${esc(era.q4Other2)}</strong> across at least three historical eras (Medieval, Renaissance/Early Modern, 19th Century, Modern), explicitly explaining how factors enabled or blocked one another before reaching a justified overall judgement.</p>`;

  const q3Wagoll = q3FromLesson
    ? q3FromLesson.model
    : `<p><strong>Level 4 Mark Guidance (8/8):</strong> Award Level 4 (7–8 marks) for two developed, explicit cross-era comparisons anchored in exact named dates, individuals, laws, and the broader historical context of both periods.</p>`;

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Teacher Mark Scheme — Britain: Health &amp; the People Part ${era.partNum}: ${esc(era.title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet">
  <style>
    @page { size: A4 portrait; margin: 12mm 11mm 14mm 11mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Inter', sans-serif; font-size: 8.1pt; line-height: 1.38; color: #0f172a; margin: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .ms-header { border-bottom: 2.5px solid #0f284e; padding-bottom: 6px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: flex-end; }
    .ms-kicker { font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.9px; color: #b91c1c; }
    .ms-title { font-family: 'Playfair Display', serif; font-size: 16pt; font-weight: 900; color: #0f284e; margin: 2px 0; }
    .ms-sub { font-size: 7.8pt; color: #475569; font-weight: 600; }
    .ms-notice { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 3.5px solid #b91c1c; padding: 5px 8px; font-size: 7.2pt; margin-bottom: 10px; }
    .ms-card { border: 1.2px solid #cbd5e1; border-radius: 4px; margin-bottom: 11px; break-inside: avoid; page-break-inside: avoid; overflow: hidden; }
    .ms-card-head { background: #0f284e; color: #ffffff; padding: 5px 9px; font-weight: 900; font-size: 8.4pt; display: flex; justify-content: space-between; }
    .ms-subhead { background: #f1f5f9; color: #0f284e; font-weight: 900; font-size: 7.5pt; text-transform: uppercase; letter-spacing: 0.35px; padding: 3.5px 9px; border-bottom: 1px solid #cbd5e1; }
    .ms-table { width: 100%; border-collapse: collapse; font-size: 7.5pt; }
    .ms-table th { background: #e2e8f0; color: #0f172a; text-align: left; padding: 3.5px 6px; font-size: 6.9pt; text-transform: uppercase; border-bottom: 1px solid #94a3b8; }
    .ms-table td { padding: 4px 6px; border-bottom: 0.8px solid #e2e8f0; line-height: 1.32; }
    .ms-q-stem { padding: 5px 9px 2px 9px; font-size: 8.0pt; }
    .ms-wagoll { padding: 5px 9px 7px 9px; font-family: 'Georgia', serif; font-size: 8.3pt; line-height: 1.42; color: #1e293b; }
    .ms-wagoll p { margin: 0 0 5px 0; }
    .ms-wagoll p:last-child { margin-bottom: 0; }
    .ms-wagoll-badge { font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; text-transform: uppercase; color: #047857; margin-bottom: 4px; letter-spacing: 0.4px; }
    .page-break { page-break-before: always; break-before: page; }
  </style>
</head>
<body>
  <div class="ms-header">
    <div>
      <div class="ms-kicker">Teacher Mark Scheme &amp; Level 4 WAGOLL Companion &bull; AQA GCSE 8145/2A/A</div>
      <h1 class="ms-title">Part ${era.partNum}: ${esc(era.title)} (${esc(era.period)})</h1>
      <div class="ms-sub">Page-Matched to the 16-Page Pupil Workbook &bull; Britain: Health and the People, c1000&ndash;Present</div>
    </div>
    <div style="text-align: right;">
      <div style="font-size: 8.8pt; font-weight: 900; color: #0f284e; text-transform: uppercase;"><span class="school-brand-target">The History Department</span></div>
      <div style="font-size: 7.0pt; color: #475569; font-weight: 700;">The History Revision Hub</div>
    </div>
  </div>

  <div class="ms-notice">
    <strong>Independent Practice Resource &bull; Not endorsed by AQA.</strong> Aligned to AQA GCSE (9&ndash;1) History Paper 2 Section A Option AA (8145/2A/A). Award marks using AQA&rsquo;s 4-level best-fit bands: Q1 Utility (8m), Q2 Significance (8m), Q3 Comparison (8m), Q4 Factor Essay (16m + 4 SPaG).
  </div>

  ${lessonSections}

  <section class="ms-card page-break">
    <div class="ms-card-head">
      <span>Page 12 Consolidation Workout &mdash; Exact Chronology &amp; Factor Answer Key</span>
      <span>Workbook p. 12</span>
    </div>
    <div class="ms-subhead">Task 1: Exact Chronological Order (1 Earliest &rarr; 8 Latest)</div>
    <table class="ms-table">
      <thead><tr><th style="text-align:center;">Order</th><th style="text-align:center;">Ref</th><th>Date / Year</th><th>Key Medical / Public Health Milestone</th></tr></thead>
      <tbody>${chronoRows}</tbody>
    </table>
    <div class="ms-subhead" style="margin-top: 6px;">Task 2: AQA 7-Factor Causal Prompts (1–2 Marks per Developed Factor Point)</div>
    <table class="ms-table">
      <tbody>
        ${era.factorRows.map((f, i) => `<tr><td style="width:36mm; font-weight:800; color:#0f284e;">${i + 1}. ${esc(f.factor)}</td><td>${esc(f.prompt)} <em>(Credit exact dates, named individuals, and explicit link to change or continuity in ${esc(era.period)}.)</em></td></tr>`).join('')}
      </tbody>
    </table>
  </section>

  <section class="ms-card">
    <div class="ms-card-head">
      <span>Pages 13&ndash;14 Dedicated Essay Spread &mdash; Q4 Factor Evaluation Essay [16m + 4 SPaG]</span>
      <span>Workbook pp. 13&ndash;14</span>
    </div>
    <div class="ms-q-stem"><strong>Question:</strong> Q4. ${esc(era.q4Question)} [16 marks + 4 SPaG]</div>
    <div class="ms-wagoll">
      <div class="ms-wagoll-badge">Level 4 Top-Band WAGOLL (16/16 + 4/4 SPaG)</div>
      ${q4Wagoll}
    </div>
  </section>

  <section class="ms-card">
    <div class="ms-card-head">
      <span>Page 15 Closed-Book Check &mdash; Q3 Cross-Era Comparison [8 Marks]</span>
      <span>Workbook p. 15</span>
    </div>
    <div class="ms-q-stem"><strong>Question:</strong> Q3. ${esc(era.q3CloseQuestion)} [8 marks]</div>
    <div class="ms-wagoll">
      <div class="ms-wagoll-badge">Level 4 Top-Band WAGOLL (8/8 Marks)</div>
      ${q3Wagoll}
    </div>
  </section>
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
      await page.goto('file://' + htmlPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'] });
      await page.evaluateHandle('document.fonts.ready');

      const pdfPath = path.join(pdfDir, `aqa_health_people_pupil_workbook_${era.slug}_markscheme.pdf`);
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate: `<div style="width:100%; font-family:Inter,sans-serif; font-size:7pt; color:#64748b; padding:0 11mm; display:flex; justify-content:space-between;"><span>The History Revision Hub &bull; Part ${era.partNum} Teacher Mark Scheme (Independent Practice Resource &bull; Not endorsed by AQA)</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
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
