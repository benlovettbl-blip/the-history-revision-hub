#!/usr/bin/env node
/**
 * scripts/compile_gcse_cold_war_mastery_pack.cjs
 *
 * Compiles the 4 Edexcel Paper 2 Option P4 (1HI0/P4) Cold War Mock Papers
 * (A, B, C, Radar) and their 4 paired Teacher Mark Schemes from
 * `public/units/cold_war/cold_war_mock_*` into branded `HistoryStep`
 * HTMLs + PDFs under `public/units/gcse_cold_war/` and
 * `public/pdfs/mocks/gcse_cold_war/`, then merges all 8 PDFs behind a
 * clean HistoryStep cover page into:
 *   `public/pdfs/gcse_cold_war_mastery_pack_FULL.pdf`
 */

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'public', 'units', 'cold_war');
const OUT_HTML_DIR = path.join(ROOT, 'public', 'units', 'gcse_cold_war');
const OUT_MOCK_PDF_DIR = path.join(ROOT, 'public', 'pdfs', 'mocks', 'gcse_cold_war');
const OUT_FULL_PDF = path.join(ROOT, 'public', 'pdfs', 'gcse_cold_war_mastery_pack_FULL.pdf');

fs.mkdirSync(OUT_HTML_DIR, { recursive: true });
fs.mkdirSync(OUT_MOCK_PDF_DIR, { recursive: true });

const ITEMS = [
  { src: 'cold_war_mock_a.html', out: 'gcse_cold_war_mock_a', label: 'Mock Paper A — Grand Alliance & Origins', isMs: false },
  { src: 'cold_war_mock_a_mark_scheme.html', out: 'gcse_cold_war_mock_a_mark_scheme', label: 'Mock Paper A — Teacher Mark Scheme', isMs: true },
  { src: 'cold_war_mock_b.html', out: 'gcse_cold_war_mock_b', label: 'Mock Paper B — Crises & Flashpoints', isMs: false },
  { src: 'cold_war_mock_b_mark_scheme.html', out: 'gcse_cold_war_mock_b_mark_scheme', label: 'Mock Paper B — Teacher Mark Scheme', isMs: true },
  { src: 'cold_war_mock_c.html', out: 'gcse_cold_war_mock_c', label: 'Mock Paper C — Détente & Summit Diplomacy', isMs: false },
  { src: 'cold_war_mock_c_mark_scheme.html', out: 'gcse_cold_war_mock_c_mark_scheme', label: 'Mock Paper C — Teacher Mark Scheme', isMs: true },
  { src: 'cold_war_mock_radar.html', out: 'gcse_cold_war_mock_radar', label: 'Predicted Radar Mock — Spec Gaps & Forecast', isMs: false },
  { src: 'cold_war_mock_radar_mark_scheme.html', out: 'gcse_cold_war_mock_radar_mark_scheme', label: 'Predicted Radar Mock — Teacher Mark Scheme', isMs: true },
];

function brandClean(html) {
  return html
    .replace(/The History Revision Hub/gi, 'HistoryStep')
    .replace(/History Revision Hub/gi, 'HistoryStep')
    .replace(/historyrevisionhub\.co\.uk/gi, 'historystep.co.uk')
    .replace(/https?:\/\/fonts\.googleapis\.com[^\s"']*/gi, '');
}

function resolveBrowser() {
  const candidates = [
    'C:\\Program Files\\Google\\Application\\chrome.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function buildCoverHtml(summaryRows) {
  const rowsHtml = summaryRows
    .map(
      (r) => `
      <tr>
        <td style="padding:7px 10px;border-bottom:1px solid #e2e8f0;font-weight:${r.isMs ? '500' : '700'};color:${r.isMs ? '#475569' : '#0f172a'};">${r.label}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #e2e8f0;text-align:center;color:#334155;">${r.isMs ? 'Teacher Key' : 'Pupil Paper'}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#0f172a;">${r.pages} pp</td>
      </tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Superpower Relations &amp; the Cold War (1941–91) — Mastery Exam Pack</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; color: #0f172a; background: #ffffff; }
  .cover {
    width: 210mm; height: 297mm; padding: 18mm 18mm 16mm;
    display: flex; flex-direction: column; justify-content: space-between;
    border-top: 8mm solid #0f172a;
    position: relative;
  }
  .badge {
    display: inline-block; background: #fef3c7; color: #92400e;
    border: 1px solid #f59e0b; border-radius: 999px;
    padding: 5px 14px; font-size: 9pt; font-weight: 800;
    letter-spacing: 0.06em; text-transform: uppercase;
  }
  h1 {
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 31pt; line-height: 1.12; margin: 16px 0 10px; color: #0f172a;
  }
  .sub { font-size: 13pt; color: #334155; line-height: 1.45; margin: 0 0 22px; }
  .meta-grid {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 14px 0 24px;
  }
  .meta-card {
    background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 10px 12px;
  }
  .meta-k { font-size: 7.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; }
  .meta-v { font-size: 11.5pt; font-weight: 800; color: #0f172a; margin-top: 3px; }
  table { width: 100%; border-collapse: collapse; font-size: 9.5pt; border: 1.5px solid #cbd5e1; }
  th { background: #0f172a; color: #ffffff; text-align: left; padding: 8px 10px; font-size: 8.5pt; letter-spacing: 0.04em; text-transform: uppercase; }
  .box {
    margin-top: 18px; padding: 12px 14px; border-left: 4px solid #0284c7;
    background: #f0f9ff; border-radius: 0 8px 8px 0; font-size: 9.5pt; line-height: 1.5; color: #0c4a6e;
  }
  .foot {
    border-top: 1px solid #cbd5e1; padding-top: 10px;
    display: flex; justify-content: space-between; font-size: 8pt; color: #64748b;
  }
</style>
</head>
<body>
  <div class="cover">
    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:26px;">
        <span class="badge">Edexcel GCSE (9–1) &bull; Paper 2 Option P4 (1HI0/P4)</span>
        <span style="font-weight:800;font-size:10pt;color:#0f172a;letter-spacing:0.04em;">HISTORYSTEP</span>
      </div>
      <h1>Superpower Relations &amp;<br>the Cold War, 1941–91</h1>
      <p class="sub">Complete Mastery Exam Pack — 4 Full 32-Mark Summative Mock Papers (Papers A, B, C &amp; Predicted Radar) with Paired Teacher Mark Schemes &amp; Grade 9 WAGOLL Models.</p>
      <div class="meta-grid">
        <div class="meta-card"><div class="meta-k">Exam Board</div><div class="meta-v">Pearson Edexcel 1HI0/P4</div></div>
        <div class="meta-card"><div class="meta-k">Paper Tariff</div><div class="meta-v">32 Marks (0 SPaG)</div></div>
        <div class="meta-card"><div class="meta-k">Contents</div><div class="meta-v">4 Mocks + 4 Mark Schemes</div></div>
      </div>
      <div style="font-size:8.5pt;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-bottom:8px;">Pack Contents &amp; Page Breakdown</div>
      <table>
        <thead>
          <tr><th>Component</th><th style="text-align:center;">Type</th><th style="text-align:right;">Length</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="box">
        <strong>Option P4 Question Structure:</strong><br>
        &bull; <strong>Q1(a) &amp; Q1(b)</strong> — Explain two consequences (4 + 4 marks, 10 mins)<br>
        &bull; <strong>Q2</strong> — Write a narrative account analysing key events (8 marks, 15 mins)<br>
        &bull; <strong>Q3</strong> — Explain the importance of two events (choose 2 of 3; 8 + 8 marks, 25 mins)
      </div>
    </div>
    <div class="foot">
      <span>HistoryStep &bull; Independent Practice Pack &bull; Not endorsed by Pearson Education Ltd</span>
      <span>historystep.co.uk</span>
    </div>
  </div>
</body>
</html>`;
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: resolveBrowser(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const compiledPaths = [];
  const summaryRows = [];

  try {
    for (const item of ITEMS) {
      const srcPath = path.join(SRC_DIR, item.src);
      if (!fs.existsSync(srcPath)) throw new Error(`Missing source HTML: ${srcPath}`);
      const cleanedHtml = brandClean(fs.readFileSync(srcPath, 'utf8'));
      const outHtmlPath = path.join(OUT_HTML_DIR, `${item.out}.html`);
      const outPdfPath = path.join(OUT_MOCK_PDF_DIR, `${item.out}.pdf`);
      fs.writeFileSync(outHtmlPath, cleanedHtml, 'utf8');

      const page = await browser.newPage();
      try {
        await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1 });
        await page.goto(pathToFileURL(outHtmlPath).href, { waitUntil: 'networkidle0', timeout: 30000 });
        await page.evaluate(async () => {
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
        });

        await page.pdf({
          path: outPdfPath,
          format: 'A4',
          printBackground: true,
          preferCSSPageSize: true,
          margin: item.isMs
            ? { top: '12mm', right: '12mm', bottom: '12mm', left: '12mm' }
            : { top: '0', right: '0', bottom: '0', left: '0' },
        });
      } finally {
        await page.close();
      }

      const parsed = await pdfParse(fs.readFileSync(outPdfPath));
      if (!item.isMs && parsed.numpages < 8) {
        throw new Error(`${item.out}.pdf unexpectedly short (${parsed.numpages} pages)`);
      }
      compiledPaths.push(outPdfPath);
      summaryRows.push({ label: item.label, isMs: item.isMs, pages: parsed.numpages });
      console.log(`  [OK] ${item.out}.pdf (${parsed.numpages} pages)`);
    }

    // Build cover page PDF
    const coverHtmlPath = path.join(OUT_HTML_DIR, 'gcse_cold_war_mastery_cover.html');
    const coverPdfPath = path.join(OUT_MOCK_PDF_DIR, '_cover.pdf');
    fs.writeFileSync(coverHtmlPath, buildCoverHtml(summaryRows), 'utf8');

    const cPage = await browser.newPage();
    try {
      await cPage.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1 });
      await cPage.goto(pathToFileURL(coverHtmlPath).href, { waitUntil: 'networkidle0', timeout: 20000 });
      await cPage.pdf({
        path: coverPdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: '0', right: '0', bottom: '0', left: '0' },
      });
    } finally {
      await cPage.close();
    }

    // Merge Cover + 8 PDFs
    const merged = await PDFDocument.create();
    for (const p of [coverPdfPath, ...compiledPaths]) {
      const doc = await PDFDocument.load(fs.readFileSync(p));
      const pages = await merged.copyPages(doc, doc.getPageIndices());
      pages.forEach((pg) => merged.addPage(pg));
    }
    const mergedBytes = await merged.save();
    fs.writeFileSync(OUT_FULL_PDF, mergedBytes);
    fs.unlinkSync(coverPdfPath);

    const fullParsed = await pdfParse(fs.readFileSync(OUT_FULL_PDF));
    console.log(
      `\n✅ Compiled ${OUT_FULL_PDF}: ${fullParsed.numpages} pages (${(mergedBytes.length / 1024 / 1024).toFixed(2)} MiB)`,
    );
  } finally {
    await browser.close();
  }
})();
