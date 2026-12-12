/**
 * scripts/render_aqa_migration_empires_teacher_guide.cjs
 *
 * Compiles the 17-Page Walk-In Teacher Guide & Scheme of Work (SOW) for
 * AQA GCSE (9–1) History Paper 2 Section A Option AC (8145/2A/C):
 * Britain: Migration, empires and the people: c790 to the present day.
 *
 * Outputs:
 *   - public/units/aqa_migration_empires/aqa_migration_empires_scheme_of_work.html
 *   - public/pdfs/aqa_migration_empires_scheme_of_work.pdf (exact 17 pages)
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_migration_empires';
const TARGET_PAGES = 17;
const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));

function esc(s) {
  return String(s ?? '')
    .replace(/&(?!(?:amp|lt|gt|quot|rsquo|ldquo|rdquo|lsquo|ndash|mdash|bull|#\d+);)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function splitDeliveryPlan(dpVal) {
  if (dpVal && typeof dpVal === 'object' && dpVal.lesson_1 && dpVal.lesson_2) {
    const fmt = (lObj) =>
      (lObj.phases || [])
        .map((p) => `${p.label || 'Phase'} (${p.time || '15m'}): ${String(p.instruction || '').replace(/\bHinge\s+Question\b/gi, 'Class Discussion')}`)
        .join('; ');
    return {
      lessonA: fmt(dpVal.lesson_1) || 'Hook, Narrative Blocks 1–3, and source inference.',
      lessonB: fmt(dpVal.lesson_2) || 'Narrative Blocks 4–5, organiser synthesis, and AQA Paper 2A writing.',
    };
  }
  const clean = String(dpVal || '').replace(/\bHinge\s+Question\b/gi, 'Class Discussion');
  const mA = clean.match(/Lesson\s*A:\s*([\s\S]*?)(?=Lesson\s*B:|$)/i);
  const mB = clean.match(/Lesson\s*B:\s*([\s\S]*)$/i);
  return {
    lessonA: (mA ? mA[1] : clean).trim(),
    lessonB: (mB ? mB[1] : 'Complete analytical organiser, source critique, and timed AQA Paper 2A writing.').trim(),
  };
}

const CSS = `
  <style>
    *, *:before, *:after { box-sizing: border-box; }
    @page { size: A4 portrait; margin: 0; }
    body { margin: 0; padding: 0; font-family: 'Inter', sans-serif; color: #0f172a; background: #ffffff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .tg-page {
      width: 210mm; height: 297mm; max-height: 297mm;
      overflow: hidden; page-break-after: always; break-after: page;
      padding: 8mm 10mm 7mm 10mm; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff;
    }
    .tg-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .tg-card { border: 1.2px solid #cbd5e1; border-radius: 4px; overflow: hidden; margin-bottom: 5px; background: #ffffff; }
    .tg-bar { background: #0f284e; color: #fff; padding: 2.5px 8px; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.35px; display: flex; justify-content: space-between; }
    .tg-bar.red { background: #991b1b; }
    .tg-body { padding: 5px 8px; font-size: 7.5pt; line-height: 1.32; color: #1e293b; }
    .tg-footer { border-top: 0.8px solid #cbd5e1; padding-top: 3px; font-size: 7.2pt; color: #475569; display: flex; justify-content: space-between; }
  </style>
`;

function renderFooter(p) {
  return `<div class="tg-footer"><span>HistoryStep &bull; Walk-In Teacher Guide &amp; SOW (AQA 8145/2A/C) &bull; Not endorsed by AQA</span><span style="font-weight:900;color:#0f172a;">Page ${p} / ${TARGET_PAGES}</span></div>`;
}

function renderCover() {
  const rows = UNIT_DATA.lessons
    .map((l, i) => {
      const span = l.part ? l.part.replace(/^Part\s*\d+:\s*/i, '') : '';
      return `
      <tr>
        <td style="padding:2.5px 5px;border:1px solid #cbd5e1;font-weight:900;color:#0f284e;width:16mm;">${esc(l.key_topic)}</td>
        <td style="padding:2.5px 5px;border:1px solid #cbd5e1;font-weight:700;">${esc(l.title.replace(/^KT\s*\d+\.\d+:\s*/i, ''))}</td>
        <td style="padding:2.5px 5px;border:1px solid #cbd5e1;width:36mm;color:#475569;">${esc(span.slice(0, 26))}</td>
        <td style="padding:2.5px 5px;border:1px solid #cbd5e1;text-align:center;width:14mm;font-weight:800;">p. ${i + 2}</td>
      </tr>`;
    })
    .join('\n');

  return `
  <div class="tg-page" data-department-name="The History Department">
    <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div style="border-bottom:2.4px solid #0f284e;padding-bottom:4px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:8.6pt;font-weight:900;text-transform:uppercase;color:#0f284e;"><span class="school-brand-target">The History Department</span> &bull; Hub</span>
          <span style="background:#b91c1c;color:#fff;font-size:7.8pt;font-weight:900;padding:2px 8px;border-radius:3px;">32-Lesson Sequence (16 &times; 2)</span>
        </div>
        <div style="text-align:center;margin-bottom:8px;">
          <div style="font-size:8pt;font-weight:900;text-transform:uppercase;color:#b91c1c;">Walk-In Teacher Guidance &amp; Departmental Scheme of Work</div>
          <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:18.5pt;font-weight:900;color:#0f284e;margin:2px 0;">Britain: Migration, empires and the people: c790 to the present day</h1>
          <div style="font-size:9.2pt;color:#475569;">AQA GCSE (9–1) History Paper 2 Section A Option AC (8145/2A/C)</div>
        </div>
        <div class="tg-card">
          <div class="tg-bar"><span>Four-Layer Architecture &amp; Pedagogical Contract</span><span>AQA 8145/2A/C</span></div>
          <div class="tg-body">
            Every enquiry pairs a 2-hour dual-lesson cycle (50m + 50m): <strong>Lesson A</strong> anchors chronological sequence via the Pure-Narrative Textbook and All-5-at-Top Open Cornell Verso Notes; <strong>Lesson B</strong> interrogates multi-perspective Layer 3 sources and culminates in timed Paper 2A Question 1, 2, 3, or 4 writing inside the Era Pupil Workbook.
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:7.3pt;">
          <thead>
            <tr style="background:#0f284e;color:#fff;">
              <th style="text-align:left;padding:3.5px 5px;border:1px solid #cbd5e1;">Code</th>
              <th style="text-align:left;padding:3.5px 5px;border:1px solid #cbd5e1;">Canonical Enquiry Title</th>
              <th style="text-align:left;padding:3.5px 5px;border:1px solid #cbd5e1;">Part</th>
              <th style="text-align:center;padding:3.5px 5px;border:1px solid #cbd5e1;">Guide</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div style="border:1.2px solid #0f284e;background:#f8fafc;border-radius:4px;padding:6px 9px;font-size:7.6pt;">
        <strong>Curriculum Assessment Map:</strong> 7 AQA thematic factors (War, Religion, Government, Economic Resources, Science &amp; Technology, Ideas — Imperialism, Social Darwinism, Civilisation — and Role of Individuals) spiral across all four chronological Parts.
      </div>
    </div>
    ${renderFooter(1)}
  </div>`;
}

function renderLessonGuidePage(lesson, idx) {
  const p = idx + 2;
  const tn = lesson.teacher_notes || {};
  const dp = splitDeliveryPlan(tn.delivery_plan);
  const objs = (tn.objectives || []).slice(0, 3);
  const srcCtxObj = tn.source_context || {};

  const srcCtx = (lesson.sources || [])
    .slice(0, 5)
    .map((s, si) => {
      const label = `Source ${String.fromCharCode(65 + si)}`;
      const rawCtx = srcCtxObj[label] || s.caption || s.title || '';
      const ctx = String(rawCtx).replace(/\bHinge\s+Question\b/gi, 'Class Discussion');
      return `<div style="margin-bottom:2.2px;"><strong>${esc(label)} (${esc(s.title || '')}):</strong> ${esc(ctx.slice(0, 200))}${ctx.length > 200 ? '...' : ''}</div>`;
    })
    .join('');

  return `
  <div class="tg-page">
    <div style="flex:1;min-height:0;display:flex;flex-direction:column;">
      <div style="border-bottom:2px solid #0f284e;padding-bottom:3px;margin-bottom:5px;display:flex;justify-content:space-between;align-items:baseline;">
        <div>
          <div style="font-size:7.3pt;font-weight:900;color:#b91c1c;text-transform:uppercase;">${esc(lesson.key_topic)} Teacher Briefing &bull; ${esc(lesson.part || '')}</div>
          <h2 style="font-family:'Playfair Display',Georgia,serif;font-size:13.2pt;font-weight:900;color:#0f284e;margin:1px 0 0 0;">${esc(lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, ''))}</h2>
        </div>
        <span style="font-size:7.4pt;font-weight:900;color:#0f284e;">2 &times; 50 Min Cycle</span>
      </div>

      <div class="tg-card">
        <div class="tg-bar"><span>Subject Knowledge Primer &amp; Spec Alignment</span><span>AQA 8145/2A/C</span></div>
        <div class="tg-body">
          <div style="margin-bottom:3px;"><strong>Enquiry:</strong> ${esc(lesson.key_enquiry)}</div>
          <div>${esc(String(tn.primer || '').replace(/\bHinge\s+Question\b/gi, 'Class Discussion'))}</div>
        </div>
      </div>

      <div class="tg-card">
        <div class="tg-bar"><span>Core Learning Objectives &amp; Class Discussion Questions</span><span>Differentiated</span></div>
        <div class="tg-body">
          ${objs
            .map(
              (o, oi) => `<div style="margin-bottom:3px;"><strong>Objective ${oi + 1}:</strong> ${esc(o.objective)} &mdash; <em>Class Discussion:</em> ${esc(String(o.question || '').replace(/\bHinge\s+Question\b/gi, 'Class Discussion'))}</div>`,
            )
            .join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:5px;">
        <div class="tg-card" style="margin-bottom:0;">
          <div class="tg-bar"><span>Lesson A (50m) &bull; Narrative &amp; Notes</span><span>Verso</span></div>
          <div class="tg-body" style="font-size:7.2pt;line-height:1.28;">${esc(dp.lessonA)}</div>
        </div>
        <div class="tg-card" style="margin-bottom:0;">
          <div class="tg-bar red"><span>Lesson B (50m) &bull; Sources &amp; Exam</span><span>Recto</span></div>
          <div class="tg-body" style="font-size:7.2pt;line-height:1.28;">${esc(dp.lessonB)}</div>
        </div>
      </div>

      <div class="tg-card" style="flex:1;margin-bottom:0;">
        <div class="tg-bar"><span>Sources A–E Briefing &amp; Class Discussion Focus</span><span>Multi-Perspective</span></div>
        <div class="tg-body" style="font-size:6.85pt;line-height:1.24;">${srcCtx}</div>
      </div>
    </div>
    ${renderFooter(p)}
  </div>`;
}

async function main() {
  console.log('======================================================================');
  console.log('👩‍🏫 COMPILING 17-PAGE TEACHER GUIDE & SOW (AQA 8145/2A/C)');
  console.log('======================================================================\n');

  const htmlDir = path.join(ROOT, 'public', 'units', UNIT_ID);
  const pdfPath = path.join(ROOT, 'public', 'pdfs', `${UNIT_ID}_scheme_of_work.pdf`);
  const htmlPath = path.join(htmlDir, `${UNIT_ID}_scheme_of_work.html`);
  fs.mkdirSync(htmlDir, { recursive: true });

  const body = UNIT_DATA.lessons.map((l, i) => renderLessonGuidePage(l, i)).join('\n');
  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="UTF-8"><title>Teacher Guide &amp; SOW — Britain: Migration, Empires &amp; the People</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet">${CSS}</head><body>${renderCover() + body}</body></html>`;
  fs.writeFileSync(htmlPath, html, 'utf8');

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle0' });
    await page.evaluateHandle('document.fonts.ready');

    const over = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.tg-page')).map((el, i) => ({
        page: i + 1,
        vOver: Math.max(0, Math.round(el.scrollHeight - el.clientHeight)),
      })),
    );
    const bad = over.filter((x) => x.vOver > 0);
    if (bad.length > 0) {
      throw new Error(`Overflow in teacher_guide: ${JSON.stringify(bad)}`);
    }

    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    await page.close();
  } finally {
    await browser.close();
  }

  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== TARGET_PAGES) {
    throw new Error(`Teacher Guide page count error: expected ${TARGET_PAGES}, got ${parsed.numpages}`);
  }
  const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Verified Teacher Guide & SOW: ${parsed.numpages}/${TARGET_PAGES}p (${mb} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
