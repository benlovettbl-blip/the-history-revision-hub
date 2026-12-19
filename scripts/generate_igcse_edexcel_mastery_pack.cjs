/**
 * Shared Parameterized Mastery Exam Pack Compiler
 * (3 Full Timed Pearson Edexcel International GCSE 4HI1 Mocks + MS + FULL Pack)
 * Usage: node scripts/generate_igcse_edexcel_mastery_pack.cjs <unit_id>
 *
 * Parameterized by paperFormat detected from unit JSON / registry:
 *   - P1  (4HI1/01 Depth Study):   (a) 6m Extract impression + (b) 8m Two effects + (c) 16m Essay = 30m / 45 mins / 0 SPaG
 *   - P2A (4HI1/02 Investigation): (a) 6m Two features + (b) 8m Cross-ref support + (c) 16m Interp = 30m / 45 mins / 0 SPaG
 *   - P2B (4HI1/02 Breadth Study): (a) 6m Compare two periods + (b) 8m Two causes + (c) 16m Essay = 30m / 45 mins / 0 SPaG
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = process.argv[2];
if (!UNIT_ID) {
  console.error('Usage: node scripts/generate_igcse_edexcel_mastery_pack.cjs <unit_id>');
  process.exit(1);
}

const UNIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const OUT_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', UNIT_ID);
const HTML_DIR = path.join(ROOT, 'public', 'units', UNIT_ID, 'mocks');
const FULL_PDF = path.join(ROOT, 'public', 'pdfs', `${UNIT_ID}_mastery_pack_FULL.pdf`);
const ACCENT = UNIT.color || '#1d4ed8';

const REG = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'specifications', 'spec_unit_registry.json'), 'utf8'));
const REG_CODE = REG.units?.[UNIT_ID]?.code || '4HI1/01';
const PAPER_FORMAT = /02.*A\d/i.test(REG_CODE) ? 'P2A' : /02.*B\d/i.test(REG_CODE) ? 'P2B' : 'P1';
const PAPER_LABEL = PAPER_FORMAT === 'P2A' ? 'Paper 2 Section A Investigation' : PAPER_FORMAT === 'P2B' ? 'Paper 2 Section B Breadth Study' : 'Paper 1 Depth Study';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lines = (n) => `<div class="lines">${'<div class="line"></div>'.repeat(n)}</div>`;

const CSS = `
  @page { size: A4; margin: 12mm 13mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Lora', Georgia, serif; color: #0f172a; margin: 0; font-size: 9.7pt; line-height: 1.44; }
  .cover { border: 2px solid #0f172a; border-top: 8px solid ${ACCENT}; padding: 16px 20px; border-radius: 4px; page-break-after: always; }
  .kicker { font-family: 'Inter', Arial, sans-serif; font-size: 8pt; font-weight: 900; color: ${ACCENT}; text-transform: uppercase; letter-spacing: 0.7px; }
  h1 { font-family: 'Playfair Display', Georgia, serif; font-size: 20pt; margin: 6px 0 4px; color: #0f172a; }
  h2 { font-family: 'Inter', Arial, sans-serif; font-size: 11.5pt; color: ${ACCENT}; border-bottom: 1.5px solid ${ACCENT}; padding-bottom: 3px; margin: 14px 0 6px; page-break-after: avoid; }
  .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; font-family: 'Inter', Arial, sans-serif; font-size: 8.5pt; }
  .meta-box { border: 1px solid #cbd5e1; border-radius: 3px; padding: 7px 10px; background: #f8fafc; }
  .meta-box strong { display: block; color: ${ACCENT}; font-size: 7.4pt; text-transform: uppercase; }
  .notice { border-left: 3px solid #1d4ed8; background: #eff6ff; padding: 7px 10px; font-family: 'Inter', Arial, sans-serif; font-size: 7.8pt; color: #1e3a8a; margin-top: 12px; }
  .extract { border: 1px solid #475569; background: #f8fafc; padding: 8px 12px; margin: 6px 0 8px; font-size: 9pt; border-radius: 3px; }
  .q-block { border: 1px solid #cbd5e1; border-left: 4px solid #0f172a; border-radius: 3px; padding: 9px 12px; margin: 8px 0 12px; page-break-inside: avoid; }
  .q-head { display: flex; justify-content: space-between; font-family: 'Inter', Arial, sans-serif; font-size: 8.4pt; font-weight: 800; color: #0f172a; margin-bottom: 4px; gap: 8px; }
  .mark-pill { background: ${ACCENT}; color: #fff; padding: 1px 7px; border-radius: 2px; font-size: 7.8pt; white-space: nowrap; flex-shrink: 0; }
  .stim-list { margin: 5px 0 6px 18px; padding: 0; font-size: 9pt; }
  .lines { margin-top: 6px; }
  .line { height: 7.3mm; border-bottom: 0.9px solid #64748b; }
  .ms-card { border: 1px solid #cbd5e1; border-left: 4px solid ${ACCENT}; padding: 8px 12px; margin: 8px 0; page-break-inside: avoid; background: #f8fafc; }
  .ms-card p { margin: 4px 0; font-size: 9pt; }
  .pb { page-break-before: always; }
  .ftr { margin-top: 14px; border-top: 1px solid #cbd5e1; padding-top: 4px; font-family: 'Inter', Arial, sans-serif; font-size: 7.2pt; color: #64748b; display: flex; justify-content: space-between; }
`;

function renderQuestionStimulus(q) {
  let out = '';
  if (Array.isArray(q.sources) && q.sources.length) {
    out += q.sources.map((s) => `<div class="extract"><strong>${esc(s.label || 'Source')}:</strong> ${esc(s.text || '')}${s.provenance ? `<div style="font-size:7.6pt;color:#475569;margin-top:3px;"><em>${esc(s.provenance)}</em></div>` : ''}</div>`).join('');
  }
  if (q.source_extract) {
    out += `<div class="extract"><strong>${esc(q.source_extract.label || 'Extract A')}:</strong> ${esc(q.source_extract.text || q.source_extract)}</div>`;
  }
  if (Array.isArray(q.stimulus) && q.stimulus.length) {
    out += `<div style="font-size:8.4pt;margin-top:4px;"><em>You may use the following in your answer:</em><ul class="stim-list">${q.stimulus.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>You must also use information of your own.</div>`;
  }
  return out;
}

function buildMock(mockId, title, lesson, numLabel) {
  const qs = lesson.exam_practice.questions;
  const paperBody = `<h2>${esc(numLabel)}: ${esc(lesson.title.replace(/^KT\s*\d+\.\d+:\s*/, ''))}</h2>` + qs.map((q, qi) => `
    <div class="q-block">
      <div class="q-head"><span>(${'abc'[qi]}) ${esc(q.question_type)}</span><span class="mark-pill">[${q.marks} marks]</span></div>
      <div>${esc(q.question.replace(/\s*\[\d+\s*marks?\]\s*$/i, ''))}</div>
      ${renderQuestionStimulus(q)}
      ${lines(q.marks === 6 ? 7 : q.marks === 8 ? 10 : 18)}
    </div>`).join('');
  const msBody = `<h2>Mark Scheme — ${esc(numLabel)}</h2>` + qs.map((q, qi) => `
    <div class="ms-card">
      <div class="q-head"><span>(${'abc'[qi]}) &bull; ${esc(q.question.replace(/\s*\[\d+\s*marks?\]\s*$/i, ''))}</span><span class="mark-pill">${q.marks}m • 0 SPaG</span></div>
      <p><strong>Indicative Top-Band Exemplar:</strong></p>
      <div>${q.model}</div>
    </div>`).join('');
  return {
    id: mockId,
    title,
    subtitle: `${UNIT.title} • Pearson Edexcel ${REG_CODE} (${PAPER_LABEL}) • Zero SPaG Marks`,
    marks: '30 Marks',
    time: '45 mins',
    series: `Practice ${REG_CODE} (2027–2029)`,
    paperBody,
    msBody,
  };
}

function wrapDoc(mock, isMs) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(mock.title)}${isMs ? ' Mark Scheme' : ''}</title><style>${CSS}</style></head><body>
    <div class="cover"><div class="kicker">HistoryStep &bull; ${esc(UNIT.subtitle)}</div><h1>${esc(mock.title)}${isMs ? ' — Mark Scheme' : ''}</h1><p>${esc(mock.subtitle)}</p>
      <div class="meta-grid"><div class="meta-box"><strong>Total Marks</strong>${esc(mock.marks)} (Zero SPaG)</div><div class="meta-box"><strong>Suggested Time</strong>${esc(mock.time)}</div><div class="meta-box"><strong>Cycle</strong>${esc(mock.series)}</div></div>
      <div class="notice"><strong>Independence Notice:</strong> ${esc(UNIT.non_endorsement_notice)}</div></div>
    ${isMs ? mock.msBody : mock.paperBody}
    <div class="ftr"><span>HistoryStep &bull; Aligned to Pearson Edexcel International GCSE (4HI1)</span><span>Zero SPaG Marks</span></div>
  </body></html>`;
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(HTML_DIR, { recursive: true });
  const mocks = [
    buildMock('mock_1', `Mock 1 — ${REG_CODE} (Early Enquiries)`, UNIT.lessons[2], 'Option Question Set A'),
    buildMock('mock_2', `Mock 2 — ${REG_CODE} (Middle Enquiries)`, UNIT.lessons[6], 'Option Question Set B'),
    buildMock('mock_3', `Mock 3 — ${REG_CODE} (Late Enquiries)`, UNIT.lessons[10], 'Option Question Set C'),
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
        await page.pdf({ path: pPath, format: 'A4', printBackground: true });
        await page.close();
        const parsed = await pdfParse(fs.readFileSync(pPath));
        console.log(`  ✅ ${path.basename(pPath)} (${parsed.numpages}p, ${(fs.statSync(pPath).size / 1048576).toFixed(2)} MB)`);
        combinedSections.push(`<section class="pb">${isMs ? m.msBody : m.paperBody}</section>`);
      }
    }
    const fullHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${UNIT_ID} Complete Mastery Exam Pack</title><style>${CSS}</style></head><body>
      <div class="cover"><div class="kicker">HistoryStep &bull; ${esc(UNIT.subtitle)}</div><h1>Complete ${esc(REG_CODE)} Mastery Exam Pack</h1><p>3 Timed Practice Option Sets (30m each, 45 mins each) + Full Top-Band Mark Schemes &bull; Zero SPaG Marks</p>
        <div class="meta-grid"><div class="meta-box"><strong>Total Assessments</strong>3 Sets + 3 Mark Schemes</div><div class="meta-box"><strong>Format</strong>6m / 8m / 16m (0 SPaG)</div><div class="meta-box"><strong>Cycle</strong>2027–2029 Syllabus</div></div>
        <div class="notice"><strong>Independence Notice:</strong> ${esc(UNIT.non_endorsement_notice)}</div></div>
      ${combinedSections.join('\n')}
    </body></html>`;
    const fullHPath = path.join(HTML_DIR, `${UNIT_ID}_mastery_pack_FULL.html`);
    fs.writeFileSync(fullHPath, fullHtml, 'utf8');
    const page = await browser.newPage();
    await page.goto('file:///' + fullHPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
    await page.pdf({ path: FULL_PDF, format: 'A4', printBackground: true });
    await page.close();
    const fp = await pdfParse(fs.readFileSync(FULL_PDF));
    console.log(`✅ Combined Mastery Pack FULL (${fp.numpages}p, ${(fs.statSync(FULL_PDF).size / 1048576).toFixed(2)} MB) -> ${FULL_PDF}`);
  } finally {
    await browser.close();
  }
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
