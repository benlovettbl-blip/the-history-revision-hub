/**
 * Shared Parameterized Mastery Exam Pack Compiler (3 Full Cambridge 0470/0977 Depth Study Mocks + MS + FULL Pack)
 * Usage: node scripts/generate_cie_depth_mastery_pack.cjs <unit_id>
 *   - Mock 1: Paper 1 Sec B Focuses 1–2 (20m: 4/6/10m, Zero SPaG)
 *   - Mock 2: Paper 1 Sec B Focuses 3–4 (20m: 4/6/10m, Zero SPaG)
 *   - Mock 3: Paper 4 Alternative to Coursework (40m: 15m Account + 25m Discussion, Zero SPaG)
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = process.argv[2];
if (!UNIT_ID) { console.error('Usage: node scripts/generate_cie_depth_mastery_pack.cjs <unit_id>'); process.exit(1); }

const UNIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const OUT_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', UNIT_ID);
const HTML_DIR = path.join(ROOT, 'public', 'units', UNIT_ID, 'mocks');
const FULL_PDF = path.join(ROOT, 'public', 'pdfs', `${UNIT_ID}_mastery_pack_FULL.pdf`);
const ACCENT = UNIT.color && UNIT.color !== '#0f766e' ? UNIT.color : '#991b1b';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lines = (n) => `<div class="lines">${'<div class="line"></div>'.repeat(n)}</div>`;

const CSS = `
  @page { size: A4; margin: 12mm 13mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Lora', Georgia, serif; color: #0f172a; margin: 0; font-size: 9.8pt; line-height: 1.45; }
  .cover { border: 2px solid #0f172a; border-top: 8px solid ${ACCENT}; padding: 16px 20px; border-radius: 4px; page-break-after: always; }
  .kicker { font-family: 'Inter', Arial, sans-serif; font-size: 8pt; font-weight: 900; color: ${ACCENT}; text-transform: uppercase; letter-spacing: 0.7px; }
  h1 { font-family: 'Playfair Display', Georgia, serif; font-size: 20pt; margin: 6px 0 4px; color: #0f172a; }
  h2 { font-family: 'Inter', Arial, sans-serif; font-size: 11.5pt; color: ${ACCENT}; border-bottom: 1.5px solid ${ACCENT}; padding-bottom: 3px; margin: 14px 0 6px; page-break-after: avoid; }
  .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; font-family: 'Inter', Arial, sans-serif; font-size: 8.5pt; }
  .meta-box { border: 1px solid #cbd5e1; border-radius: 3px; padding: 7px 10px; background: #f8fafc; }
  .meta-box strong { display: block; color: ${ACCENT}; font-size: 7.4pt; text-transform: uppercase; }
  .notice { border-left: 3px solid #b45309; background: #fffbeb; padding: 7px 10px; font-family: 'Inter', Arial, sans-serif; font-size: 7.8pt; color: #78350f; margin-top: 12px; }
  .q-block { border: 1px solid #cbd5e1; border-left: 4px solid #0f172a; border-radius: 3px; padding: 9px 12px; margin: 8px 0 12px; page-break-inside: avoid; }
  .q-head { display: flex; justify-content: space-between; font-family: 'Inter', Arial, sans-serif; font-size: 8.4pt; font-weight: 800; color: #0f172a; margin-bottom: 4px; gap: 8px; }
  .mark-pill { background: ${ACCENT}; color: #fff; padding: 1px 7px; border-radius: 2px; font-size: 7.8pt; white-space: nowrap; flex-shrink: 0; }
  .lines { margin-top: 6px; }
  .line { height: 7.5mm; border-bottom: 0.9px solid #64748b; }
  .ms-card { border: 1px solid #cbd5e1; border-left: 4px solid ${ACCENT}; padding: 8px 12px; margin: 8px 0; page-break-inside: avoid; background: #f8fafc; }
  .ms-card p { margin: 4px 0; font-size: 9.1pt; }
  .pb { page-break-before: always; }
  .ftr { margin-top: 14px; border-top: 1px solid #cbd5e1; padding-top: 4px; font-family: 'Inter', Arial, sans-serif; font-size: 7.2pt; color: #64748b; display: flex; justify-content: space-between; }
`;

function buildP1Mock(mockId, title, lesson, numLabel) {
  const qs = lesson.exam_practice.questions;
  const paperBody = `<h2>${esc(numLabel)}: ${esc(lesson.title.replace(/^KT\s*\d+\.\d+:\s*/, ''))}</h2>` + qs.map((q, qi) => `
    <div class="q-block"><div class="q-head"><span>(${'abc'[qi]}) ${esc(q.question_type)}</span><span class="mark-pill">[${q.marks} marks]</span></div><div>${esc(q.question.replace(/\s*\[\d+\s*marks?\]\s*$/i, ''))}</div>${lines(q.marks === 4 ? 5 : q.marks === 6 ? 8 : 13)}</div>`).join('');
  const msBody = `<h2>Mark Scheme — ${esc(numLabel)}</h2>` + qs.map((q, qi) => `
    <div class="ms-card"><div class="q-head"><span>(${'abc'[qi]}) &bull; ${esc(q.question.replace(/\s*\[\d+\s*marks?\]\s*$/i, ''))}</span><span class="mark-pill">${q.marks}m • 0 SPaG</span></div><p><strong>Indicative Top-Band Exemplar:</strong></p><div>${q.model}</div></div>`).join('');
  return { id: mockId, title, subtitle: `${UNIT.title} • Cambridge Paper 1 Sec B Structured Set • Zero SPaG Marks`, marks: '20 Marks', time: '30 mins', series: 'Practice Paper 1 Sec B (2027–2029)', paperBody, msBody };
}

function buildP4Mock(lesson) {
  const qA = lesson.exam_practice.questions[1];
  const qB = lesson.exam_practice.questions[2];
  const cleanTopic = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  const promptA = `Write an account of ${cleanTopic}.`;
  const promptB = `Discuss the impact and significance of ${cleanTopic} within ${UNIT.title}.`;
  const paperBody = `<h2>Paper 4 Alternative to Coursework • ${esc(UNIT.title)}</h2>
    <div class="q-block"><div class="q-head"><span>(a) Cambridge Paper 4 (a): Write an Account (AO1, 15m)</span><span class="mark-pill">[15 marks]</span></div><div>${esc(promptA)}</div>${lines(16)}</div>
    <div class="q-block"><div class="q-head"><span>(b) Cambridge Paper 4 (b): Discuss the Extent / Impact (AO2, 25m)</span><span class="mark-pill">[25 marks]</span></div><div>${esc(promptB)}</div>${lines(22)}</div>`;
  const msBody = `<h2>Mark Scheme — Paper 4 Alternative to Coursework (40 Marks • Zero SPaG)</h2>
    <div class="ms-card"><div class="q-head"><span>(a) 15m Write an Account (AO1)</span><span class="mark-pill">15m • 0 SPaG</span></div><div>${qA.model}</div></div>
    <div class="ms-card"><div class="q-head"><span>(b) 25m Discuss the Extent / Impact (AO2)</span><span class="mark-pill">25m • 0 SPaG</span></div><div>${qB.model}</div></div>`;
  return { id: 'mock_3', title: 'Mock 3 — Paper 4 Alternative to Coursework', subtitle: `${UNIT.title} • (a) 15m Account (AO1) + (b) 25m Discussion (AO2) • Zero SPaG Marks`, marks: '40 Marks', time: '1 hr', series: 'Practice Paper 4 (2027–2029)', paperBody, msBody };
}

function wrapDoc(mock, isMs) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(mock.title)}${isMs ? ' Mark Scheme' : ''}</title><style>${CSS}</style></head><body>
    <div class="cover"><div class="kicker">HistoryStep &bull; ${esc(UNIT.subtitle)}</div><h1>${esc(mock.title)}${isMs ? ' — Mark Scheme' : ''}</h1><p>${esc(mock.subtitle)}</p>
      <div class="meta-grid"><div class="meta-box"><strong>Total Marks</strong>${esc(mock.marks)} (Zero SPaG)</div><div class="meta-box"><strong>Suggested Time</strong>${esc(mock.time)}</div><div class="meta-box"><strong>Cycle</strong>${esc(mock.series)}</div></div>
      <div class="notice"><strong>Independence Notice:</strong> ${esc(UNIT.non_endorsement_notice)}</div></div>
    ${isMs ? mock.msBody : mock.paperBody}
    <div class="ftr"><span>HistoryStep &bull; Aligned to Cambridge IGCSE (0470/0977)</span><span>Zero SPaG Marks</span></div>
  </body></html>`;
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(HTML_DIR, { recursive: true });
  const mocks = [
    buildP1Mock('mock_1', 'Mock 1 — Paper 1 Sec B (Focuses 1–2)', UNIT.lessons[4], 'Question 1 (Focus 2)'),
    buildP1Mock('mock_2', 'Mock 2 — Paper 1 Sec B (Focuses 3–4)', UNIT.lessons[7], 'Question 1 (Focus 3)'),
    buildP4Mock(UNIT.lessons[11]),
  ];
  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: 'new', executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const combinedSections = [];
    for (const m of mocks) {
      for (const [suffix, isMs] of [['paper', false], ['markscheme', true]]) {
        const html = wrapDoc(m, isMs);
        const hPath = path.join(HTML_DIR, `${UNIT_ID}_${m.id}_${suffix}.html`);
        const pPath = path.join(OUT_DIR, `${UNIT_ID}_${m.id}_${suffix}.pdf`);
        fs.writeFileSync(hPath, html, 'utf8');
        const page = await browser.newPage();
        await page.goto('file:///' + hPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
        await page.pdf({ path: pPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
        await page.close();
        const parsed = await pdfParse(fs.readFileSync(pPath));
        console.log(`✅ ${UNIT_ID}_${m.id}_${suffix}.pdf (${parsed.numpages}p, ${(fs.statSync(pPath).size / 1048576).toFixed(2)} MB)`);
      }
      combinedSections.push(`<div class="pb">${m.paperBody}</div><div class="pb">${m.msBody}</div>`);
    }
    const fullHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(UNIT.title)} Mastery Exam Pack</title><style>${CSS}</style></head><body>
      <div class="cover"><div class="kicker">HistoryStep &bull; Complete Mock Exam Pack</div><h1>${esc(UNIT.title)}</h1><p>3 Full Cambridge IGCSE (0470/0977) Depth Study Mocks + Mark Schemes &amp; Exemplars (Zero SPaG)</p>
      <div class="meta-grid"><div class="meta-box"><strong>Mock 1</strong>Paper 1 Sec B (20m)</div><div class="meta-box"><strong>Mock 2</strong>Paper 1 Sec B (20m)</div><div class="meta-box"><strong>Mock 3</strong>Paper 4 (40m: 15m + 25m)</div></div>
      <div class="notice"><strong>Independence Notice:</strong> ${esc(UNIT.non_endorsement_notice)}</div></div>
      ${combinedSections.join('\n')}
    </body></html>`;
    const fhPath = path.join(HTML_DIR, `${UNIT_ID}_mastery_pack_FULL.html`);
    fs.writeFileSync(fhPath, fullHtml, 'utf8');
    const page = await browser.newPage();
    await page.goto('file:///' + fhPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
    await page.pdf({ path: FULL_PDF, format: 'A4', printBackground: true, preferCSSPageSize: true });
    await page.close();
    const fp = await pdfParse(fs.readFileSync(FULL_PDF));
    console.log(`✅ ${UNIT_ID}_mastery_pack_FULL.pdf (${fp.numpages}p, ${(fs.statSync(FULL_PDF).size / 1048576).toFixed(2)} MB)`);
  } finally { await browser.close(); }
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
