/**
 * scripts/compile_cold_war_mark_schemes.cjs
 *
 * Compiles all 4 Superpower Relations & the Cold War (1HI0/P4) Teacher Mark Schemes
 * from public/units/cold_war/cold_war_mock_{a,b,c,radar}_mark_scheme.html
 * into A4 print PDFs under public/pdfs/mocks/cold_war/, checking:
 *  - 0px horizontal overflow
 *  - Non-endorsement footer present
 *  - < 24 MiB file size
 *  - Wires paper_pdf_url + model_answers_pdf_url into data/gcse_cold_war.json & mirrors
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH =
  process.env.PUPPETEER_EXECUTABLE_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const KEYS = ['a', 'b', 'c', 'radar'];

async function main() {
  const htmlDir = path.join(ROOT, 'public', 'units', 'cold_war');
  const pdfDir = path.join(ROOT, 'public', 'pdfs', 'mocks', 'cold_war');
  fs.mkdirSync(pdfDir, { recursive: true });

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });

    for (const k of KEYS) {
      const htmlPath = path.join(htmlDir, `cold_war_mock_${k}_mark_scheme.html`);
      const pdfPath = path.join(pdfDir, `cold_war_mock_${k}_mark_scheme.pdf`);
      const packPdfPath = path.join(pdfDir, `cold_war_mock_${k}.pdf`);

      if (!fs.existsSync(htmlPath)) {
        throw new Error(`Missing Cold War mark scheme HTML: ${htmlPath}`);
      }
      if (!fs.existsSync(packPdfPath)) {
        throw new Error(`Missing Cold War paper PDF: ${packPdfPath}`);
      }

      const rawHtml = fs.readFileSync(htmlPath, 'utf8');
      if (!/not endorsed by|not affiliated with/i.test(rawHtml)) {
        throw new Error(`Missing non-endorsement disclaimer in ${htmlPath}`);
      }

      await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await new Promise((r) => setTimeout(r, 350));

      const overflowPx = await page.evaluate(() => {
        return Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
      });
      if (overflowPx > 0) {
        throw new Error(`Horizontal overflow (${overflowPx}px) detected in ${htmlPath}`);
      }

      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '12mm', right: '12mm', bottom: '15mm', left: '12mm' },
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate:
          '<div style="width:100%;font-family:Arial,sans-serif;font-size:7pt;color:#475569;padding:0 12mm;display:flex;justify-content:space-between;align-items:center;"><span>The History Revision Hub &bull; Independent Practice Material &bull; Not endorsed by Pearson Education Ltd</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>',
      });

      const buf = fs.readFileSync(pdfPath);
      const sizeMb = (buf.length / (1024 * 1024)).toFixed(2);
      if (buf.length >= 24 * 1024 * 1024) {
        throw new Error(`PDF exceeds 24 MiB Cloudflare cap: ${pdfPath} (${sizeMb} MiB)`);
      }

      const parsed = await pdfParse(buf);
      if (parsed.numpages < 2) {
        throw new Error(`Unexpectedly short mark scheme PDF (${parsed.numpages}p): ${pdfPath}`);
      }
      if (!/not endorsed by|not affiliated with/i.test(parsed.text)) {
        throw new Error(`Missing non-endorsement text in compiled PDF: ${pdfPath}`);
      }

      console.log(`✅ Compiled cold_war_mock_${k}_mark_scheme.pdf (${parsed.numpages} pages, ${sizeMb} MiB, 0px overflow)`);
    }
  } finally {
    await browser.close();
  }

  // Wire paper_pdf_url and model_answers_pdf_url into data/gcse_cold_war.json & mirrors
  const dataPath = path.join(ROOT, 'data', 'gcse_cold_war.json');
  const pubDataPath = path.join(ROOT, 'public', 'data', 'gcse_cold_war.json');
  const unitData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  unitData.mock_exams = (unitData.mock_exams || []).map((mk) => {
    const id = String(mk.id || '');
    return {
      ...mk,
      has_mark_scheme: true,
      paper_pdf_url: `/pdfs/mocks/cold_war/${id}.pdf`,
      model_answers_pdf_url: `/pdfs/mocks/cold_war/${id}_mark_scheme.pdf`,
    };
  });

  const formattedJson = JSON.stringify(unitData, null, 2) + '\n';
  fs.writeFileSync(dataPath, formattedJson, 'utf8');
  fs.writeFileSync(pubDataPath, formattedJson, 'utf8');

  // Preserve export default wrapper on units/gcse_cold_war/data.js & public/units/gcse_cold_war/data.js
  const jsPayload = `export default ${JSON.stringify(unitData, null, 2)};\n`;
  for (const rel of ['units/gcse_cold_war/data.js', 'public/units/gcse_cold_war/data.js']) {
    const abs = path.join(ROOT, rel);
    if (fs.existsSync(abs)) {
      fs.writeFileSync(abs, jsPayload, 'utf8');
      console.log(`✅ Synced ${rel}`);
    }
  }

  // Note: units/cold_war/mock_exams.js and public/units/cold_war/mock_exams.js check
  for (const rel of ['units/cold_war/mock_exams.js', 'public/units/cold_war/mock_exams.js']) {
    const abs = path.join(ROOT, rel);
    if (fs.existsSync(abs)) {
      console.log(`ℹ️ Checked existing helper file: ${rel}`);
    }
  }
}

main().catch((err) => {
  console.error('❌ Cold War mark scheme compilation failed:', err);
  process.exit(1);
});
