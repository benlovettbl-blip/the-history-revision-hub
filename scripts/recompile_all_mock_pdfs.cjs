/**
 * scripts/recompile_all_mock_pdfs.cjs
 *
 * Recompiles all 212 mock PDFs in `public/pdfs/` from their cleaned, de-Pearsoned
 * source HTMLs using a single headless Chrome instance, and captures PNG previews
 * of representative covers & interior pages for visual verification.
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function resolveBrowserExecutable() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH && fs.existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
    return process.env.PUPPETEER_EXECUTABLE_PATH;
  }
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function mapPdfToHtml(pdfAbs) {
  const rel = path.relative(ROOT, pdfAbs).replace(/\\/g, '/');
  if (rel.startsWith('public/pdfs/mocks/')) {
    const parts = rel.split('/'); // public/pdfs/mocks/<unit>/<file>.pdf
    const unit = parts[3];
    const htmlName = parts[4].replace(/\.pdf$/i, '.html');
    const cand = path.join(ROOT, 'public', 'units', unit, htmlName);
    if (fs.existsSync(cand)) return cand;
  } else {
    // Root crime_punishment_mock_*.pdf -> public/units/crime_punishment/mock_*_2026_predict*.html
    const base = path.basename(rel);
    const m = base.match(/^crime_punishment_mock_(a|b|c|radar)(_mark_scheme)?\.pdf$/i);
    if (m) {
      const target = `mock_${m[1]}_2026_predict${m[2] || ''}.html`;
      const cand = path.join(ROOT, 'public', 'units', 'crime_punishment', target);
      if (fs.existsSync(cand)) return cand;
    }
  }
  return null;
}

async function compileOne(browser, htmlAbs, pdfAbs) {
  const htmlTxt = fs.readFileSync(htmlAbs, 'utf8');
  const hasFixedPages = /\.page\s*\{/.test(htmlTxt) && /@page\s*\{[^}]*margin:\s*0/.test(htmlTxt);

  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1.5 });
    await page.goto(pathToFileURL(htmlAbs).href, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});

    const pdfBuf = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: hasFixedPages,
      margin: hasFixedPages
        ? { top: 0, right: 0, bottom: 0, left: 0 }
        : { top: '12mm', right: '12mm', bottom: '12mm', left: '12mm' },
    });

    fs.mkdirSync(path.dirname(pdfAbs), { recursive: true });
    const tmpAbs = pdfAbs + '.tmp';
    fs.writeFileSync(tmpAbs, pdfBuf);
    try { fs.unlinkSync(pdfAbs); } catch {}
    fs.renameSync(tmpAbs, pdfAbs);
    if (pdfBuf.length <= 5120) {
      throw new Error(`Compiled PDF too small (${pdfBuf.length} bytes): ${pdfAbs}`);
    }
  } finally {
    await page.close();
  }
}

async function capturePreviews(browser) {
  const previewDir = path.join(ROOT, 'temp_backups', 'phase3_ip_hardening', 'previews');
  fs.mkdirSync(previewDir, { recursive: true });

  const targets = [
    {
      html: path.join(ROOT, 'public', 'units', 'weimar_nazi_germany', 'mock_notebook_1.html'),
      name: 'weimar_mock_notebook_1',
    },
    {
      html: path.join(ROOT, 'public', 'units', 'american_west', 'american_west_mock_a.html'),
      name: 'american_west_mock_a',
    },
  ];

  for (const t of targets) {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1.5 });
    await page.goto(pathToFileURL(t.html).href, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});

    const pages = await page.$$('.page');
    for (let idx = 0; idx < Math.min(2, pages.length); idx++) {
      const outPng = path.join(previewDir, `${t.name}_p${idx + 1}.png`);
      await pages[idx].screenshot({ path: outPng });
      console.log(`📸 Captured preview: ${path.relative(ROOT, outPng).replace(/\\/g, '/')}`);
    }
    await page.close();
  }
}

async function main() {
  const allMockPdfs = walk(path.join(ROOT, 'public', 'pdfs')).filter(
    (f) => /mock/i.test(f) && f.endsWith('.pdf'),
  );

  const pairs = [];
  const unmapped = [];
  for (const pdfAbs of allMockPdfs) {
    const htmlAbs = mapPdfToHtml(pdfAbs);
    if (htmlAbs) pairs.push({ htmlAbs, pdfAbs });
    else unmapped.push(path.relative(ROOT, pdfAbs).replace(/\\/g, '/'));
  }

  console.log(`Mapped ${pairs.length}/${allMockPdfs.length} mock PDFs to source HTMLs.`);
  if (unmapped.length > 0) {
    console.error('❌ Unmapped PDFs:', unmapped);
    process.exit(1);
  }

  const executablePath = resolveBrowserExecutable();
  if (!executablePath) {
    console.error('❌ Chrome/Edge executable not found.');
    process.exit(1);
  }
  console.log(`Using browser: ${executablePath}`);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const failed = [];
  const CONCURRENCY = 4;
  let completed = 0;

  try {
    for (let i = 0; i < pairs.length; i += CONCURRENCY) {
      const batch = pairs.slice(i, i + CONCURRENCY);
      await Promise.all(
        batch.map(async (item) => {
          try {
            await compileOne(browser, item.htmlAbs, item.pdfAbs);
          } catch (err) {
            failed.push({
              pdf: path.relative(ROOT, item.pdfAbs).replace(/\\/g, '/'),
              err: err.message,
            });
          } finally {
            completed++;
          }
        }),
      );
      if (completed % 40 === 0 || completed === pairs.length) {
        console.log(`  Progress: ${completed}/${pairs.length} mock PDFs compiled...`);
      }
    }

    await capturePreviews(browser);
  } finally {
    await browser.close();
  }

  if (failed.length > 0) {
    console.error('❌ Failed mock PDFs:', failed);
    process.exit(1);
  }

  console.log(`✅ Successfully recompiled all ${pairs.length} mock PDFs (> 5 KB each, 0 failures).`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Fatal mock PDF compile error:', err);
  process.exit(1);
});
