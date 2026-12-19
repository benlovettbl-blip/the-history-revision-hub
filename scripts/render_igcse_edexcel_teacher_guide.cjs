/**
 * Shared Parameterized 13-Page Walk-In Teacher Guide & Scheme of Work Compiler
 * for Pearson Edexcel International GCSE History (4HI1).
 * Usage: node scripts/render_igcse_edexcel_teacher_guide.cjs <unit_id>
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = process.argv[2];
if (!UNIT_ID) {
  console.error('Usage: node scripts/render_igcse_edexcel_teacher_guide.cjs <unit_id>');
  process.exit(1);
}

const UNIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const ACCENT = UNIT.color || '#1d4ed8';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const CSS = `
  @page { size: A4; margin: 11mm 12mm; }
  body { font-family: 'Inter', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 8.6pt; line-height: 1.4; }
  .sheet { page-break-after: always; }
  .sheet:last-child { page-break-after: avoid; }
  .hdr { background: #0f172a; color: #fff; padding: 10px 14px; border-left: 6px solid ${ACCENT}; border-radius: 3px; margin-bottom: 10px; }
  .hdr .k { font-size: 7.4pt; font-weight: 800; color: #bfdbfe; text-transform: uppercase; letter-spacing: 0.6px; }
  .hdr h1 { margin: 2px 0 0; font-size: 14pt; }
  .box { border: 1px solid #cbd5e1; border-radius: 3px; padding: 7px 10px; margin-bottom: 8px; background: #f8fafc; }
  .box h3 { margin: 0 0 3px; font-size: 8.4pt; color: ${ACCENT}; text-transform: uppercase; }
  table { width: 100%; border-collapse: collapse; margin-top: 4px; font-size: 8pt; }
  th, td { border: 1px solid #cbd5e1; padding: 4px 6px; vertical-align: top; text-align: left; }
  th { background: ${ACCENT}; color: #fff; }
`;

async function main() {
  const overview = `<div class="sheet">
    <div class="hdr"><div class="k">HistoryStep Staff Edition &bull; ${esc(UNIT.subtitle)}</div><h1>Walk-In Teacher Guide &amp; 12-Enquiry Scheme of Work</h1></div>
    <div class="box"><h3>Course Architecture (2027–2029 Cycle)</h3><p>${esc(UNIT.desc)} Zero SPaG marks apply on Pearson Edexcel International GCSE History (4HI1) Papers 1 and 2.</p></div>
    <div class="box"><h3>Curriculum Map</h3><table><thead><tr><th>Enquiry</th><th>Key Topic</th><th>Title</th><th>Exam Assessment Focus</th></tr></thead><tbody>
      ${UNIT.lessons.map((l) => `<tr><td><strong>${esc(l.prefix)}</strong></td><td>${esc(l.key_topic)}</td><td>${esc(l.title.replace(/^KT\s*\d+\.\d+:\s*/, ''))}</td><td>${esc(l.exam_practice.tariff_summary)}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="box"><h3>Independence &amp; Anonymity</h3><p>${esc(UNIT.non_endorsement_notice)}</p></div>
  </div>`;
  const pages = UNIT.lessons.map((l, i) => `<div class="sheet">
    <div class="hdr"><div class="k">Lesson ${i + 1} of 12 &bull; ${esc(l.prefix)} &bull; 2-Lesson Sequence (50 mins each)</div><h1>${esc(l.title.replace(/^KT\s*\d+\.\d+:\s*/, ''))}</h1></div>
    <div class="box"><h3>Enquiry &amp; Specification Anchor</h3><p><strong>${esc(l.enquiry)}</strong><br>${esc(l.specification_anchor)}</p></div>
    <div class="box"><h3>Common Misconceptions</h3>${(l.teacher_notes.misconceptions || []).map((m) => `<p><strong>Misconception:</strong> ${esc(m.misconception)}<br><strong>Correction:</strong> ${esc(m.correction)}</p>`).join('')}</div>
    <div class="box"><h3>Sources A–E &amp; Class Discussion Prompts</h3><table><thead><tr><th>Source</th><th>Title</th><th>Context &amp; Class Discussion</th></tr></thead><tbody>
      ${l.sources.map((s) => `<tr><td><strong>${s.letter}</strong></td><td>${esc(s.title)}</td><td>${esc(l.teacher_notes.source_context['Source ' + s.letter] || s.context)}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="box"><h3>SEND Adaptation &amp; Stretch</h3><p><strong>Support:</strong> ${esc(l.teacher_notes.send_adaptation)}<br><strong>Stretch:</strong> ${esc(l.teacher_notes.stretch_challenge)}</p></div>
  </div>`).join('');
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${UNIT_ID} Teacher Guide</title><style>${CSS}</style></head><body>${overview}${pages}</body></html>`;
  const pubHtml = path.join(ROOT, 'public', 'units', UNIT_ID, `${UNIT_ID}_scheme_of_work.html`);
  const pdfPath = path.join(ROOT, 'public', 'pdfs', `${UNIT_ID}_scheme_of_work.pdf`);
  fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
  fs.writeFileSync(pubHtml, html, 'utf8');
  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: 'new', executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
    await page.close();
  } finally {
    await browser.close();
  }
  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  console.log(`✅ Compiled Teacher Guide & SOW (${parsed.numpages}p, ${(fs.statSync(pdfPath).size / 1048576).toFixed(2)} MB) -> ${pdfPath}`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
