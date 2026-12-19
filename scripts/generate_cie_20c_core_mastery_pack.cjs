/**
 * scripts/generate_cie_20c_core_mastery_pack.cjs
 *
 * Compiles 3 Full Cambridge IGCSE History (0470/0977) Option B Core Mock Exams
 * + Mark Schemes + Combined Mastery Pack PDF (`< 25 MiB`):
 *  - Mock 1: Paper 1 Core Option B (60 Marks: 3 x 20m [a] 4m / [b] 6m / [c] 10m — Zero SPaG)
 *  - Mock 2: Paper 2 June 2027 Prescribed Topic — KT6 Eastern Europe, 1948–c.1989 (40m — Zero SPaG)
 *  - Mock 3: Paper 2 Nov 2027 Prescribed Topic — KT1 Was the Treaty of Versailles fair? (40m — Zero SPaG)
 *
 * Zero Cambridge trade dress. Explicit non-endorsement notice on every cover & footer.
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'cie_20c_core';
const UNIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const OUT_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', UNIT_ID);
const HTML_DIR = path.join(ROOT, 'public', 'units', UNIT_ID, 'mocks');
const FULL_PDF = path.join(ROOT, 'public', 'pdfs', `${UNIT_ID}_mastery_pack_FULL.pdf`);
const SCRATCH_PREVIEWS = 'C:\\Users\\fives\\.gemini\\antigravity\\brain\\fc0eacf3-170c-4629-8dd7-1e7f0c9e55c8\\scratch\\print_previews';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const CSS = `
  @page { size: A4; margin: 12mm 13mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Lora', Georgia, serif; color: #0f172a; margin: 0; font-size: 9.8pt; line-height: 1.45; }
  .cover { border: 2px solid #0f172a; border-top: 8px solid #0f766e; padding: 16px 20px; border-radius: 4px; page-break-after: always; }
  .kicker { font-family: 'Inter', Arial, sans-serif; font-size: 8pt; font-weight: 900; color: #0f766e; text-transform: uppercase; letter-spacing: 0.7px; }
  h1 { font-family: 'Playfair Display', Georgia, serif; font-size: 20pt; margin: 6px 0 4px; color: #0f172a; }
  h2 { font-family: 'Inter', Arial, sans-serif; font-size: 11.5pt; color: #0f766e; border-bottom: 1.5px solid #0f766e; padding-bottom: 3px; margin: 14px 0 6px; page-break-after: avoid; }
  .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; font-family: 'Inter', Arial, sans-serif; font-size: 8.5pt; }
  .meta-box { border: 1px solid #cbd5e1; border-radius: 3px; padding: 7px 10px; background: #f8fafc; }
  .meta-box strong { display: block; color: #0f766e; font-size: 7.4pt; text-transform: uppercase; }
  .notice { border-left: 3px solid #b45309; background: #fffbeb; padding: 7px 10px; font-family: 'Inter', Arial, sans-serif; font-size: 7.8pt; color: #78350f; margin-top: 12px; }
  .q-block { border: 1px solid #cbd5e1; border-left: 4px solid #0f172a; border-radius: 3px; padding: 9px 12px; margin: 8px 0 12px; page-break-inside: avoid; }
  .q-head { display: flex; justify-content: space-between; font-family: 'Inter', Arial, sans-serif; font-size: 8.4pt; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
  .mark-pill { background: #0f766e; color: #fff; padding: 1px 7px; border-radius: 2px; font-size: 7.8pt; }
  .lines { margin-top: 6px; }
  .line { height: 7.5mm; border-bottom: 0.9px solid #64748b; }
  .src-box { border: 1px solid #94a3b8; background: #f8fafc; padding: 8px 11px; margin: 7px 0; border-radius: 3px; page-break-inside: avoid; }
  .src-box .src-title { font-family: 'Inter', Arial, sans-serif; font-size: 8.3pt; font-weight: 900; color: #0f172a; text-transform: uppercase; }
  .src-box .src-prov { font-family: 'Inter', Arial, sans-serif; font-size: 7.6pt; color: #475569; font-style: italic; margin-top: 2px; }
  .ms-card { border: 1px solid #cbd5e1; border-left: 4px solid #0f766e; padding: 8px 12px; margin: 8px 0; page-break-inside: avoid; background: #f0fdfa; }
  .ms-card p { margin: 4px 0; font-size: 9.1pt; }
  .pb { page-break-before: always; }
  .ftr { margin-top: 14px; border-top: 1px solid #cbd5e1; padding-top: 4px; font-family: 'Inter', Arial, sans-serif; font-size: 7.2pt; color: #64748b; display: flex; justify-content: space-between; }
`;

function buildLines(n) {
  return `<div class="lines">${'<div class="line"></div>'.repeat(n)}</div>`;
}

function buildMock1() {
  const l1 = UNIT.lessons[0]; // KT1 Versailles
  const l6 = UNIT.lessons[5]; // KT3 Munich/WWII
  const l9 = UNIT.lessons[8]; // KT5 Korea/Cuba
  const sets = [
    { num: 1, label: 'Section A • Key Topic 1: Treaty of Versailles', qs: l1.exam_practice.questions },
    { num: 2, label: 'Section B • Key Topic 3: Collapse of Peace & Outbreak of War', qs: l6.exam_practice.questions },
    { num: 3, label: 'Section C • Key Topic 5: US Containment (Korea & Cuba)', qs: l9.exam_practice.questions },
  ];
  const paperBody = sets.map((s) => `
    <h2>Question ${s.num}: ${esc(s.label)}</h2>
    ${s.qs.map((q, qi) => `
      <div class="q-block">
        <div class="q-head"><span>${s.num}(${'abc'[qi]}) ${esc(q.question_type)}</span><span class="mark-pill">[${q.marks} marks]</span></div>
        <div>${esc(q.question.replace(/\s*\[\d+\s*marks?\]\s*$/i, ''))}</div>
        ${buildLines(q.marks === 4 ? 5 : q.marks === 6 ? 8 : 13)}
      </div>`).join('')}
  `).join('');

  const msBody = sets.map((s) => `
    <h2>Mark Scheme — Question ${s.num}: ${esc(s.label)}</h2>
    ${s.qs.map((q, qi) => `
      <div class="ms-card">
        <div class="q-head"><span>${s.num}(${'abc'[qi]}) &bull; ${esc(q.question.replace(/\s*\[\d+\s*marks?\]\s*$/i, ''))}</span><span class="mark-pill">${q.marks}m • 0 SPaG</span></div>
        <p><strong>Indicative Top-Band Exemplar:</strong></p>
        <div>${q.model}</div>
      </div>`).join('')}
  `).join('');

  return {
    id: 'mock_1',
    title: 'Mock 1 — Paper 1 Core Option B (Structured Questions)',
    subtitle: '20th Century International Relations since 1919 • 3 × 20-Mark Sets • Zero SPaG Marks',
    marks: '60 Marks',
    time: '1 hr 30 mins',
    series: 'Practice Paper 1 (2027–2029)',
    paperBody,
    msBody,
  };
}

function buildPaper2Mock(mockId, seriesLabel, topicTitle, sourceLessonA, sourceLessonB, hypothesis) {
  const srcs = [
    ...sourceLessonA.sources.slice(0, 3),
    ...sourceLessonB.sources.slice(0, 2),
  ].map((s, i) => ({ ...s, letter: 'ABCDE'[i] }));

  const sourceBoxes = srcs.map((s) => `
    <div class="src-box">
      <div class="src-title">Source ${s.letter}: ${esc(s.title)}</div>
      <div class="src-prov">${esc(s.provenance)}</div>
      <p style="margin:5px 0 0;">${esc(s.quote || s.context)}</p>
    </div>`).join('');

  const qList = [
    { num: 1, marks: 7, stem: `Study Source A. What is the message or main purpose of Source A? Explain your answer using Source A and your contextual knowledge.`, ans: srcs[0].model_answer },
    { num: 2, marks: 8, stem: `Study Sources B and C. How far do these two sources agree or support similar views? Explain using details from both sources.`, ans: `${srcs[1].model_answer} ${srcs[2].model_answer}` },
    { num: 3, marks: 8, stem: `Study Source D. How useful is this source to a historian studying ${topicTitle}? Explain using Source D and your own knowledge.`, ans: srcs[3].model_answer },
    { num: 4, marks: 8, stem: `Study Source E. Are you surprised by this source given what you know about the period? Explain using Source E and your own knowledge.`, ans: srcs[4].model_answer },
    { num: 5, marks: 9, stem: `Study all the sources (A–E). ‘${hypothesis}’ How far do these sources support this view? Explain your answer using details from ALL five sources.`, ans: `A strong top-band response groups sources supporting the hypothesis against those challenging it, tests provenance and purpose, and ends with a direct, balanced judgement across all five sources (Zero SPaG marks).` },
  ];

  const paperBody = `
    <h2>Source Booklet — ${esc(topicTitle)}</h2>
    ${sourceBoxes}
    <div class="pb"></div>
    <h2>Document Questions (Answer ALL Five Questions — 40 Marks • Zero SPaG)</h2>
    ${qList.map((q) => `
      <div class="q-block">
        <div class="q-head"><span>Question ${q.num}</span><span class="mark-pill">[${q.marks} marks]</span></div>
        <div>${esc(q.stem)}</div>
        ${buildLines(q.marks <= 7 ? 8 : q.marks === 8 ? 10 : 13)}
      </div>`).join('')}
  `;

  const msBody = `
    <h2>Mark Scheme — ${esc(topicTitle)} (40 Marks • Zero SPaG)</h2>
    ${qList.map((q) => `
      <div class="ms-card">
        <div class="q-head"><span>Question ${q.num}</span><span class="mark-pill">${q.marks}m • AO3 • 0 SPaG</span></div>
        <p>${esc(q.ans)}</p>
      </div>`).join('')}
  `;

  return {
    id: mockId,
    title: `${seriesLabel} — Paper 2 Document Questions`,
    subtitle: `Prescribed Topic: ${topicTitle}`,
    marks: '40 Marks',
    time: '1 hr 45 mins',
    series: seriesLabel,
    paperBody,
    msBody,
  };
}

function wrapDoc(mock, isMs) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(mock.title)}${isMs ? ' — Mark Scheme' : ''}</title><style>${CSS}</style></head><body>
    <div class="cover">
      <div class="kicker">HistoryStep &bull; Independent Mock Assessment &bull; Cambridge IGCSE (0470/0977) Option B</div>
      <h1>${esc(mock.title)}${isMs ? ' — Mark Scheme' : ''}</h1>
      <p style="font-family:'Inter',Arial,sans-serif; font-size:10pt; color:#334155; margin:4px 0 0;">${esc(mock.subtitle)}</p>
      <div class="meta-grid">
        <div class="meta-box"><strong>Total Marks</strong>${esc(mock.marks)} (Zero SPaG)</div>
        <div class="meta-box"><strong>Time Allowed</strong>${esc(mock.time)}</div>
        <div class="meta-box"><strong>Cycle</strong>${esc(mock.series)}</div>
      </div>
      <div class="meta-box" style="margin-top:8px;"><strong>Candidate Details</strong>Name: _______________________________ &nbsp;&nbsp; Class: _______________ &nbsp;&nbsp; Score: ______ / ${esc(mock.marks.split(' ')[0])}</div>
      <div class="notice"><strong>Independence &amp; Non-Endorsement Notice:</strong> Cambridge IGCSE is a registered trademark of Cambridge University Press &amp; Assessment. This original HistoryStep practice assessment is independently authored and is <strong>not endorsed by Cambridge International Education</strong>. Zero live exam paper wording is reproduced.</div>
    </div>
    ${isMs ? mock.msBody : mock.paperBody}
    <div class="ftr"><span>HistoryStep &bull; ${esc(mock.title)}</span><span>Independent Resource (Not Endorsed by Cambridge) &bull; Zero SPaG</span></div>
  </body></html>`;
}

async function renderPdf(browser, htmlStr, htmlPath, pdfPath, previewPng) {
  fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  fs.writeFileSync(htmlPath, htmlStr, 'utf8');
  const page = await browser.newPage();
  await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
  await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
  if (previewPng) {
    await page.setViewport({ width: 1000, height: 1414, deviceScaleFactor: 2 });
    await page.screenshot({ path: previewPng, fullPage: false });
  }
  await page.close();
  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  const mb = fs.statSync(pdfPath).size / 1048576;
  if (mb > 25) throw new Error(`${pdfPath} exceeds 25 MiB (${mb.toFixed(2)} MB)`);
  console.log(`  ✅ ${path.basename(pdfPath)} (${parsed.numpages}p, ${mb.toFixed(2)} MB)`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(HTML_DIR, { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  const mocks = [
    buildMock1(),
    buildPaper2Mock('mock_2', 'Mock 2 (June 2027 Prescribed Topic)', 'How secure was the USSR’s control over Eastern Europe, 1948–c.1989?', UNIT.lessons[10], UNIT.lessons[11], 'Soviet policy alone ended control over Eastern Europe in 1989.'),
    buildPaper2Mock('mock_3', 'Mock 3 (Nov 2027 Prescribed Topic)', 'Was the Treaty of Versailles fair?', UNIT.lessons[0], UNIT.lessons[1], 'The Treaty of Versailles could not be justified.'),
  ];

  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: 'new', executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    for (const m of mocks) {
      await renderPdf(browser, wrapDoc(m, false), path.join(HTML_DIR, `${m.id}_paper.html`), path.join(OUT_DIR, `${UNIT_ID}_${m.id}_paper.pdf`), m.id === 'mock_1' ? path.join(SCRATCH_PREVIEWS, `${UNIT_ID}_mock1_p01.png`) : null);
      await renderPdf(browser, wrapDoc(m, true), path.join(HTML_DIR, `${m.id}_markscheme.html`), path.join(OUT_DIR, `${UNIT_ID}_${m.id}_markscheme.pdf`), null);
    }
    const combinedHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Cambridge IGCSE 0470/0977 — Complete Mastery Exam Pack</title><style>${CSS}</style></head><body>` +
      mocks.map((m, i) => `${i > 0 ? '<div class="pb"></div>' : ''}${wrapDoc(m, false).replace(/[\s\S]*<body>|<\/body>[\s\S]*/g, '')}<div class="pb"></div>${wrapDoc(m, true).replace(/[\s\S]*<body>|<\/body>[\s\S]*/g, '')}`).join('') +
      `</body></html>`;
    await renderPdf(browser, combinedHtml, path.join(HTML_DIR, 'mastery_pack_FULL.html'), FULL_PDF, null);
  } finally {
    await browser.close();
  }
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
