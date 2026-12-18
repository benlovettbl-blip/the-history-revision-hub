#!/usr/bin/env node
/**
 * Builds HistoryStep TES Wave 3 bundles & upgrades strictly inside exports/tes/:
 *  1) 10_PAID_GCSE_Edexcel_Medicine_and_Western_Front_Complete_Unit_Bundle
 *  2) 11_PAID_KS3_Cold_War_Complete_Unit_Bundle
 *  3) 01_GCSE_Edexcel_Weimar_Retrieval_Companion (upgrades with Lesson 1 Sample Spread + 1923 Note thumbnail + previews)
 *  4) branding/historystep_tes_avatar_512x512_v3.png (fresh 512x512 PNG for CloudFront cache-bust)
 *
 * Strictly zero URLs, zero .co.uk domains, zero school identifiers on any image.
 * Never modifies live files in public/pdfs/ or data/.
 */

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const TES_DIR = path.join(ROOT, 'exports', 'tes');
const BRANDING_DIR = path.join(TES_DIR, 'branding');

const PDFJS_PATH = require.resolve('pdf-parse/lib/pdf.js/v1.10.100/build/pdf.js');
const PDFJS_WORKER_PATH = require.resolve('pdf-parse/lib/pdf.js/v1.10.100/build/pdf.worker.js');

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toDataUri(absPath, mime) {
  const b64 = fs.readFileSync(absPath).toString('base64');
  return `data:${mime};base64,${b64}`;
}

const FONT_LINKS = `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&display=swap" rel="stylesheet">
`;

async function htmlFileToPdfBuffer(browser, htmlAbsPath) {
  const page = await browser.newPage();
  try {
    const fileUrl = pathToFileURL(htmlAbsPath).href;
    await page.goto(fileUrl, { waitUntil: 'networkidle0', timeout: 45000 }).catch(() => {});
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    });
    await new Promise((r) => setTimeout(r, 600));
    const buf = await page.pdf({
      printBackground: true,
      preferCSSPageSize: true,
    });
    return Buffer.from(buf);
  } finally {
    await page.close();
  }
}

async function mergePdfBuffers(buffers) {
  const merged = await PDFDocument.create();
  for (const buf of buffers) {
    const src = await PDFDocument.load(buf);
    const pages = await merged.copyPages(src, src.getPageIndices());
    for (const p of pages) {
      merged.addPage(p);
    }
  }
  const bytes = await merged.save({ useObjectStreams: true });
  return Buffer.from(bytes);
}

async function getPdfPageCount(bufOrPath) {
  const buf = Buffer.isBuffer(bufOrPath) ? bufOrPath : fs.readFileSync(bufOrPath);
  const parsed = await pdfParse(buf);
  return parsed.numpages;
}

async function renderPdfPagesToDataUris(browser, pdfPath, pageNumbers, scale = 2.0) {
  const pdfB64 = fs.readFileSync(pdfPath).toString('base64');
  const pdfJsCode = fs.readFileSync(PDFJS_PATH, 'utf8');
  const workerCode = fs.readFileSync(PDFJS_WORKER_PATH, 'utf8');

  const page = await browser.newPage();
  try {
    await page.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><script>window.PDFJS = { disableWorker: true };</script></head><body></body></html>`);
    await page.addScriptTag({ content: workerCode });
    await page.addScriptTag({ content: pdfJsCode });

    const dataUris = await page.evaluate(
      async (b64, wCode, pages, renderScale) => {
        const raw = atob(b64);
        const uint8 = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) uint8[i] = raw.charCodeAt(i);
        const blobUrl = URL.createObjectURL(new Blob([wCode], { type: 'application/javascript' }));
        const lib = window.pdfjsLib || window['pdfjs-dist/build/pdf'] || window.pdfjsDistBuildPdf;
        if (!lib) throw new Error('pdf.js global not found');
        if (window.PDFJS) {
          window.PDFJS.workerSrc = blobUrl;
          window.PDFJS.disableWorker = true;
        }
        if (lib.PDFJS) {
          lib.PDFJS.workerSrc = blobUrl;
          lib.PDFJS.disableWorker = true;
        }
        if (lib.GlobalWorkerOptions) {
          lib.GlobalWorkerOptions.workerSrc = blobUrl;
        }
        const loadingTask = lib.getDocument({ data: uint8, disableWorker: true });
        const doc = await (loadingTask.promise || loadingTask);
        const out = [];
        for (const pNum of pages) {
          const pdfPage = await doc.getPage(pNum);
          const viewport = pdfPage.getViewport(renderScale);
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          const renderTask = pdfPage.render({ canvasContext: ctx, viewport });
          await (renderTask.promise || renderTask);
          out.push(canvas.toDataURL('image/png'));
        }
        URL.revokeObjectURL(blobUrl);
        return out;
      },
      pdfB64,
      workerCode,
      pageNumbers,
      scale
    );
    return dataUris;
  } finally {
    await page.close();
  }
}

function renderCoverThumbHtml(cfg, svgMarkup, imgDataUri) {
  const isPaid = cfg.kind === 'paid';
  const pillColor = isPaid ? '#b45309' : '#047857';
  const pillLabel = isPaid ? 'Complete Unit Bundle' : 'Free Resource';

  const bulletsHtml = cfg.bullets
    .map(
      (b) => `
      <div class="bullet">
        <span class="bullet-dot"></span>
        <span>${esc(b)}</span>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
${FONT_LINKS}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 900px;
    overflow: hidden;
    font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
    background: #0b132b;
    color: #0f172a;
  }
  .canvas {
    position: relative;
    width: 1200px;
    height: 900px;
    background: linear-gradient(145deg, #f8fafc 0%, #eef2ff 56%, #e2e8f0 100%);
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    border: 14px solid #0b132b;
  }
  .gold-frame {
    position: absolute;
    inset: 14px;
    border: 2px solid rgba(217, 119, 6, 0.55);
    pointer-events: none;
    z-index: 10;
  }
  .left {
    padding: 52px 44px 46px 52px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .badge-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .top-pill {
    background: ${pillColor};
    color: #ffffff;
    font-size: 14px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 7px 14px;
    border-radius: 6px;
  }
  .stage-pill {
    background: #1e3a8a;
    color: #fde68a;
    font-size: 14px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 7px 14px;
    border-radius: 6px;
  }
  .title {
    margin-top: 22px;
    font-family: 'Playfair Display', Georgia, serif;
    font-size: ${cfg.titleSize || '44px'};
    font-weight: 900;
    line-height: 1.09;
    color: #0b132b;
    letter-spacing: -0.015em;
  }
  .subtitle {
    margin-top: 14px;
    font-size: 19.5px;
    font-weight: 600;
    line-height: 1.4;
    color: #334155;
  }
  .panel {
    margin-top: 24px;
    background: #ffffff;
    border: 1.5px solid #cbd5e1;
    border-left: 6px solid #d97706;
    border-radius: 12px;
    padding: 20px 22px;
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.07);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .panel-head {
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #b45309;
  }
  .bullet {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    font-size: 17.5px;
    font-weight: 600;
    line-height: 1.33;
    color: #0f172a;
  }
  .bullet-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #1e3a8a;
    margin-top: 7px;
    flex-shrink: 0;
  }
  .brand-footer {
    margin-top: 22px;
    display: flex;
    align-items: center;
    gap: 14px;
    padding-top: 16px;
    border-top: 1.5px solid rgba(15, 23, 42, 0.12);
  }
  .brand-icon {
    width: 48px;
    height: 48px;
    border-radius: 11px;
    overflow: hidden;
    flex-shrink: 0;
    box-shadow: 0 4px 10px rgba(15, 23, 42, 0.18);
  }
  .brand-icon svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  .brand-text-main {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 26px;
    font-weight: 900;
    color: #0b132b;
    line-height: 1.05;
  }
  .brand-text-sub {
    font-size: 14px;
    font-weight: 700;
    color: #475569;
    margin-top: 2px;
  }
  .right {
    background: linear-gradient(165deg, #0b132b 0%, #172a66 100%);
    padding: 46px 46px 46px 36px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: stretch;
  }
  .plate-card {
    flex: 1;
    background: #ffffff;
    border-radius: 14px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    box-shadow: 0 24px 44px rgba(0, 0, 0, 0.42);
    border: 2px solid rgba(251, 191, 36, 0.65);
    overflow: hidden;
  }
  .plate-img-wrap {
    position: relative;
    flex: 1;
    border-radius: 8px;
    overflow: hidden;
    background: #0f172a;
  }
  .plate-img-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: ${esc(cfg.imgPosition || 'center center')};
    display: block;
  }
  .plate-tag {
    position: absolute;
    top: 14px;
    left: 14px;
    background: rgba(11, 19, 43, 0.9);
    color: #fbbf24;
    border: 1.5px solid rgba(251, 191, 36, 0.7);
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 6px 12px;
    border-radius: 6px;
  }
  .plate-caption {
    padding: 14px 6px 4px 6px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .plate-cap-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 20px;
    font-weight: 800;
    color: #0b132b;
    line-height: 1.2;
  }
  .plate-cap-meta {
    font-size: 13px;
    font-weight: 600;
    color: #475569;
  }
  .right-footer {
    margin-top: 22px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #e2e8f0;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.04em;
  }
  .right-footer-pill {
    background: rgba(251, 191, 36, 0.16);
    border: 1px solid rgba(251, 191, 36, 0.5);
    color: #fde68a;
    padding: 6px 14px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.07em;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="gold-frame"></div>
    <div class="left">
      <div>
        <div class="badge-row">
          <span class="top-pill">${esc(pillLabel)}</span>
          <span class="stage-pill">${esc(cfg.stageBadge)}</span>
        </div>
        <h1 class="title">${esc(cfg.title)}</h1>
        <p class="subtitle">${esc(cfg.subtitle)}</p>
        <div class="panel">
          <div class="panel-head">${esc(cfg.panelHead || 'Included In This Download')}</div>
          ${bulletsHtml}
        </div>
      </div>
      <div class="brand-footer">
        <div class="brand-icon">${svgMarkup}</div>
        <div>
          <div class="brand-text-main">HistoryStep</div>
          <div class="brand-text-sub">${esc(cfg.footerNote)}</div>
        </div>
      </div>
    </div>
    <div class="right">
      <div class="plate-card">
        <div class="plate-img-wrap">
          <img src="${imgDataUri}" alt="${esc(cfg.plateTitle)}" />
          <div class="plate-tag">${esc(cfg.plateTag)}</div>
        </div>
        <div class="plate-caption">
          <div class="plate-cap-title">${esc(cfg.plateTitle)}</div>
          <div class="plate-cap-meta">${esc(cfg.plateMeta)}</div>
        </div>
      </div>
      <div class="right-footer">
        <span>${esc(cfg.specLabel)}</span>
        <span class="right-footer-pill">${esc(cfg.pagesBadge)}</span>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function renderPreviewCardHtml(opts, svgMarkup) {
  const {
    topLeftPill,
    topRightPill,
    heading,
    mode, // 'spread' | 'dual'
    leftImgUri,
    rightImgUri,
    leftLabel,
    rightLabel,
    chips,
  } = opts;

  const watermarkHtml = `
    <div class="watermark-band">
      <span>SAMPLE PREVIEW · HISTORYSTEP</span>
    </div>
  `;

  const bodyHtml =
    mode === 'spread'
      ? `
      <div class="spread-frame">
        <div class="spread-pages">
          <div class="spread-half">
            <img src="${leftImgUri}" alt="Left Page" />
            ${watermarkHtml}
          </div>
          <div class="spread-gutter"></div>
          <div class="spread-half">
            <img src="${rightImgUri}" alt="Right Page" />
            ${watermarkHtml}
          </div>
        </div>
      </div>`
      : `
      <div class="dual-frame">
        <div class="dual-col">
          <div class="dual-tag">${esc(leftLabel)}</div>
          <div class="dual-card">
            <img src="${leftImgUri}" alt="${esc(leftLabel)}" />
            ${watermarkHtml}
          </div>
        </div>
        <div class="dual-col">
          <div class="dual-tag">${esc(rightLabel)}</div>
          <div class="dual-card">
            <img src="${rightImgUri}" alt="${esc(rightLabel)}" />
            ${watermarkHtml}
          </div>
        </div>
      </div>`;

  const chipsHtml = chips.map((c) => `<span class="foot-chip">${esc(c)}</span>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
${FONT_LINKS}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 900px;
    overflow: hidden;
    font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
    background: #0b132b;
  }
  .outer {
    width: 1200px;
    height: 900px;
    display: flex;
    flex-direction: column;
    background: #0b132b;
  }
  .header {
    background: #f8fafc;
    padding: 20px 38px 18px 38px;
    border-bottom: 3px solid #d97706;
  }
  .pill-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  .pill-left {
    background: #b45309;
    color: #ffffff;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 5px 12px;
    border-radius: 5px;
  }
  .pill-right {
    background: #1e3a8a;
    color: #fde68a;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 5px 12px;
    border-radius: 5px;
  }
  .heading {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 31px;
    font-weight: 900;
    color: #0b132b;
    line-height: 1.15;
  }
  .stage {
    flex: 1;
    min-height: 0;
    background: radial-gradient(circle at 50% 45%, #172a66 0%, #0b132b 82%);
    padding: 22px 40px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .spread-frame {
    height: 100%;
    max-height: 675px;
    aspect-ratio: 297 / 210;
    background: #ffffff;
    border-radius: 10px;
    padding: 6px;
    box-shadow: 0 24px 54px rgba(0, 0, 0, 0.58);
    display: flex;
  }
  .spread-pages {
    flex: 1;
    display: flex;
    position: relative;
    overflow: hidden;
    border-radius: 6px;
    background: #ffffff;
  }
  .spread-half {
    flex: 1;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ffffff;
  }
  .spread-half img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }
  .spread-gutter {
    width: 8px;
    background: linear-gradient(90deg, rgba(15,23,42,0.14), rgba(15,23,42,0.03), rgba(15,23,42,0.14));
    flex-shrink: 0;
  }
  .dual-frame {
    width: 100%;
    height: 100%;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    align-items: center;
    padding: 0 28px;
  }
  .dual-col {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 0;
  }
  .dual-tag {
    background: rgba(15, 23, 42, 0.85);
    border: 1.5px solid rgba(251, 191, 36, 0.75);
    color: #fde68a;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 6px 14px;
    border-radius: 6px;
  }
  .dual-card {
    position: relative;
    flex: 1;
    min-height: 0;
    aspect-ratio: 210 / 297;
    background: #ffffff;
    border-radius: 8px;
    padding: 4px;
    box-shadow: 0 20px 44px rgba(0, 0, 0, 0.55);
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .dual-card img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }
  .watermark-band {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    overflow: hidden;
  }
  .watermark-band span {
    transform: rotate(-22deg);
    font-size: 20px;
    font-weight: 800;
    letter-spacing: 0.16em;
    color: rgba(15, 23, 42, 0.22);
    border: 1.5px solid rgba(15, 23, 42, 0.18);
    background: rgba(255, 255, 255, 0.48);
    padding: 8px 20px;
    white-space: nowrap;
  }
  .footer {
    background: #f8fafc;
    border-top: 2px solid #e2e8f0;
    padding: 12px 38px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .foot-brand {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .foot-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    overflow: hidden;
  }
  .foot-icon svg { width: 100%; height: 100%; display: block; }
  .foot-name {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 21px;
    font-weight: 900;
    color: #0b132b;
  }
  .foot-chips {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .foot-chip {
    background: #e0e7ff;
    color: #1e3a8a;
    border: 1px solid #c7d2fe;
    font-size: 13px;
    font-weight: 700;
    padding: 6px 14px;
    border-radius: 999px;
  }
</style>
</head>
<body>
  <div class="outer">
    <div class="header">
      <div class="pill-row">
        <span class="pill-left">${esc(topLeftPill)}</span>
        <span class="pill-right">${esc(topRightPill)}</span>
      </div>
      <h1 class="heading">${esc(heading)}</h1>
    </div>
    <div class="stage">${bodyHtml}</div>
    <div class="footer">
      <div class="foot-brand">
        <div class="foot-icon">${svgMarkup}</div>
        <div class="foot-name">HistoryStep</div>
      </div>
      <div class="foot-chips">${chipsHtml}</div>
    </div>
  </div>
</body>
</html>`;
}

async function renderHtmlToPng(browser, html, outPngPath) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1200, height: 900, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'networkidle0', timeout: 30000 }).catch(() => {});
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    });
    await page.screenshot({ path: outPngPath, type: 'png' });
  } finally {
    await page.close();
  }
}

async function main() {
  fs.mkdirSync(BRANDING_DIR, { recursive: true });
  const svgMarkup = fs.readFileSync(path.join(ROOT, 'public', 'icon-512.svg'), 'utf8');

  // 4. Fresh 512x512 avatar PNG for cache-busting
  const avatarSrc = path.join(ROOT, 'public', 'icon-512.png');
  const avatarV3 = path.join(BRANDING_DIR, 'historystep_tes_avatar_512x512_v3.png');
  await sharp(avatarSrc).resize(512, 512).png({ compressionLevel: 9 }).toFile(avatarV3);

  const executablePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    ].find((p) => fs.existsSync(p));

  const browser = await puppeteer.launch({
    headless: 'new',
    ...(executablePath ? { executablePath } : {}),
    args: ['--allow-file-access-from-files', '--disable-web-security', '--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'],
  });

  const summary = {
    avatar: { path: path.relative(ROOT, avatarV3), bytes: fs.statSync(avatarV3).size },
    bundles: {},
  };

  try {
    // =========================================================================
    // 1. LISTING 10 (PAID): Edexcel GCSE Medicine & Western Front (£6.99)
    // =========================================================================
    const medDir = path.join(TES_DIR, '10_PAID_GCSE_Edexcel_Medicine_and_Western_Front_Complete_Unit_Bundle');
    fs.mkdirSync(medDir, { recursive: true });

    const medEraHtmls = [
      { key: 'medieval', expected: 12 },
      { key: 'renaissance', expected: 12 },
      { key: '18th_19th', expected: 12 },
      { key: 'modern', expected: 12 },
      { key: 'western_front', expected: 16 },
    ];
    const medTextbookBufs = [];
    for (const era of medEraHtmls) {
      const htmlPath = path.join(ROOT, 'public', 'units', 'edexcel_medicine', `textbook_${era.key}.html`);
      const buf = await htmlFileToPdfBuffer(browser, htmlPath);
      const pg = await getPdfPageCount(buf);
      if (pg !== era.expected) {
        throw new Error(`Medicine textbook_${era.key}.html rendered ${pg} pages, expected ${era.expected}`);
      }
      medTextbookBufs.push(buf);
    }
    const medTextbookMerged = await mergePdfBuffers(medTextbookBufs);
    const medTextbookOut = path.join(medDir, 'HistoryStep_Edexcel_GCSE_Medicine_and_Western_Front_64p_Master_Textbook.pdf');
    fs.writeFileSync(medTextbookOut, medTextbookMerged);
    const medTextbookPages = await getPdfPageCount(medTextbookOut);

    const medWbBufs = ['medieval', 'renaissance', '18th_19th', 'modern'].map((k) =>
      fs.readFileSync(path.join(ROOT, 'public', 'units', 'edexcel_medicine', `pupil_workbook_${k}.pdf`))
    );
    const medWbMerged = await mergePdfBuffers(medWbBufs);
    const medWbOut = path.join(medDir, 'HistoryStep_Edexcel_GCSE_Medicine_in_Britain_80p_Pupil_Workbook.pdf');
    fs.writeFileSync(medWbOut, medWbMerged);
    const medWbPages = await getPdfPageCount(medWbOut);

    const wfWbOut = path.join(medDir, 'HistoryStep_Edexcel_GCSE_Western_Front_28p_Pupil_Workbook.pdf');
    fs.copyFileSync(path.join(ROOT, 'public', 'units', 'edexcel_medicine', 'pupil_workbook_western_front.pdf'), wfWbOut);
    const wfWbPages = await getPdfPageCount(wfWbOut);

    const medMsOut = path.join(medDir, 'HistoryStep_Edexcel_GCSE_Medicine_Master_Workbook_Mark_Scheme.pdf');
    fs.copyFileSync(path.join(ROOT, 'public', 'pdfs', 'edexcel_medicine_pupil_workbook_master_markscheme.pdf'), medMsOut);
    const medMsPages = await getPdfPageCount(medMsOut);

    const medSowBuf = await htmlFileToPdfBuffer(
      browser,
      path.join(ROOT, 'public', 'units', 'edexcel_medicine', 'edexcel_medicine_scheme_of_work.html')
    );
    const medSowOut = path.join(medDir, 'HistoryStep_Edexcel_GCSE_Medicine_Scheme_of_Work.pdf');
    fs.writeFileSync(medSowOut, medSowBuf);
    const medSowPages = await getPdfPageCount(medSowOut);

    const medTotalPages = medTextbookPages + medWbPages + wfWbPages + medMsPages + medSowPages;

    const medCoverHtml = renderCoverThumbHtml(
      {
        kind: 'paid',
        stageBadge: 'Edexcel GCSE (9–1) · 1HI0',
        title: 'Medicine in Britain & Western Front Complete Unit Bundle',
        titleSize: '42px',
        subtitle: 'Full Classroom Textbooks, Pupil Workbooks, Teacher Mark Scheme & Scheme of Work (c1250–Present).',
        panelHead: 'Included In This Download (5 Print-Ready PDFs)',
        bullets: [
          `${medTextbookPages}-Page Pure-Narrative Master Textbook (All 5 Key Topics)`,
          `${medWbPages}-Page Medicine in Britain + ${wfWbPages}-Page Western Front Workbooks`,
          `${medMsPages}-Page Master Teacher Mark Scheme (All 26 Lessons)`,
          `${medSowPages}-Page Medium-Term Scheme of Work (Full 1HI0 Spec)`,
        ],
        footerNote: 'Print-Ready PDF Suite · BDA-Friendly Typography',
        imgPosition: 'center 35%',
        plateTag: 'Rembrandt · 1632',
        plateTitle: 'The Anatomy Lesson of Dr. Nicolaes Tulp',
        plateMeta: 'Mauritshuis, The Hague (Public Domain)',
        specLabel: 'Paper 1 · c1250–Present + WW1',
        pagesBadge: `${medTotalPages} Pages Total`,
      },
      svgMarkup,
      toDataUri(path.join(ROOT, 'public', 'images', 'med_era_banner_renaissance_tulp.jpg'), 'image/jpeg')
    );
    await renderHtmlToPng(browser, medCoverHtml, path.join(medDir, 'cover_thumbnail.png'));

    // Medicine Previews
    const [medTbP4, medTbP5, medWfP4] = await renderPdfPagesToDataUris(browser, medTextbookOut, [4, 5, 52], 2.0);
    const [medWbP4, medWbP5] = await renderPdfPagesToDataUris(browser, medWbOut, [4, 5], 2.0);
    const [medMsP3] = await renderPdfPagesToDataUris(browser, medMsOut, [3], 2.0);

    await renderHtmlToPng(
      browser,
      renderPreviewCardHtml(
        {
          topLeftPill: `Inside The ${medTextbookPages}-Page Master Classroom Textbook`,
          topRightPill: 'Preview 1 of 3 · Edexcel GCSE 1HI0',
          heading: 'Pure-Narrative Double-Page Spreads (KT1.2 · Galen & The Four Humours)',
          mode: 'spread',
          leftImgUri: medTbP4,
          rightImgUri: medTbP5,
          chips: ['Lora 11.5pt+ Serif · 2 Balanced Columns', 'Zero Clutter · Pure Academic Narrative', 'All 5 Key Topics Included'],
        },
        svgMarkup
      ),
      path.join(medDir, 'preview_01_textbook_spread.png')
    );

    await renderHtmlToPng(
      browser,
      renderPreviewCardHtml(
        {
          topLeftPill: `Inside The ${medWbPages}-Page + ${wfWbPages}-Page Pupil Workbooks`,
          topRightPill: 'Preview 2 of 3 · Edexcel GCSE 1HI0',
          heading: 'Monochrome Double-Page Lesson Spreads (KT1.1 · pp. 4–5)',
          mode: 'spread',
          leftImgUri: medWbP4,
          rightImgUri: medWbP5,
          chips: ['Crisp #000000 Monochrome · Zero-Bleed Print', '5-Stage Lesson Notes Spine', '8.5mm Open-Canvas Exam Practice'],
        },
        svgMarkup
      ),
      path.join(medDir, 'preview_02_workbook_spread.png')
    );

    await renderHtmlToPng(
      browser,
      renderPreviewCardHtml(
        {
          topLeftPill: `Teacher Mark Scheme (${medMsPages}p) + Western Front Textbook (16p)`,
          topRightPill: 'Preview 3 of 3 · Edexcel GCSE 1HI0',
          heading: 'Examiner-Calibrated Models & WW1 Western Front Sector',
          mode: 'dual',
          leftImgUri: medMsP3,
          rightImgUri: medWfP4,
          leftLabel: 'Teacher Mark Scheme · Page 3',
          rightLabel: 'Western Front Textbook · Page 4',
          chips: ['Page-Matched Grade 9 Models', '1914–18 Historic Environment Included', `+ ${medSowPages}-Page Scheme of Work`],
        },
        svgMarkup
      ),
      path.join(medDir, 'preview_03_markscheme_and_western_front.png')
    );

    summary.bundles.medicine_paid = {
      dir: path.relative(ROOT, medDir),
      totalPages: medTotalPages,
      pdfs: [medTextbookOut, medWbOut, wfWbOut, medMsOut, medSowOut].map((p) => ({
        file: path.basename(p),
        mb: Number((fs.statSync(p).size / (1024 * 1024)).toFixed(2)),
      })),
    };
    summary.bundles.medicine_paid.pdfs[0].pages = medTextbookPages;
    summary.bundles.medicine_paid.pdfs[1].pages = medWbPages;
    summary.bundles.medicine_paid.pdfs[2].pages = wfWbPages;
    summary.bundles.medicine_paid.pdfs[3].pages = medMsPages;
    summary.bundles.medicine_paid.pdfs[4].pages = medSowPages;

    // =========================================================================
    // 2. LISTING 11 (PAID): KS3 The Cold War (1945–91) Complete Unit (£4.99)
    // =========================================================================
    const cwDir = path.join(TES_DIR, '11_PAID_KS3_Cold_War_Complete_Unit_Bundle');
    fs.mkdirSync(cwDir, { recursive: true });

    const cwTbOut = path.join(cwDir, 'HistoryStep_KS3_Cold_War_20p_Master_Textbook.pdf');
    fs.copyFileSync(path.join(ROOT, 'public', 'pdfs', 'cold_war_textbook.pdf'), cwTbOut);
    const cwTbPages = await getPdfPageCount(cwTbOut);

    const cwWbOut = path.join(cwDir, 'HistoryStep_KS3_Cold_War_20p_Pupil_Workbook.pdf');
    fs.copyFileSync(path.join(ROOT, 'public', 'pdfs', 'cold_war_pupil_workbook.pdf'), cwWbOut);
    const cwWbPages = await getPdfPageCount(cwWbOut);

    const cwMsOut = path.join(cwDir, 'HistoryStep_KS3_Cold_War_15p_Workbook_Mark_Scheme.pdf');
    fs.copyFileSync(path.join(ROOT, 'public', 'pdfs', 'cold_war_pupil_workbook_markscheme.pdf'), cwMsOut);
    const cwMsPages = await getPdfPageCount(cwMsOut);

    const cwSowBuf = await htmlFileToPdfBuffer(
      browser,
      path.join(ROOT, 'public', 'units', 'cold_war', 'cold_war_scheme_of_work.html')
    );
    const cwSowOut = path.join(cwDir, 'HistoryStep_KS3_Cold_War_Scheme_of_Work.pdf');
    fs.writeFileSync(cwSowOut, cwSowBuf);
    const cwSowPages = await getPdfPageCount(cwSowOut);

    const cwTotalPages = cwTbPages + cwWbPages + cwMsPages + cwSowPages;

    const cwCoverHtml = renderCoverThumbHtml(
      {
        kind: 'paid',
        stageBadge: 'Key Stage 3 · Year 9',
        title: 'The Cold War (1945–91) Complete Unit Bundle',
        titleSize: '45px',
        subtitle: 'Full Classroom Textbook, Pupil Workbook, Teacher Mark Scheme & Scheme of Work (7 Enquiries).',
        panelHead: 'Included In This Download (4 Print-Ready PDFs)',
        bullets: [
          `${cwTbPages}-Page Pure-Narrative Master Classroom Textbook`,
          `${cwWbPages}-Page Full-Unit Pupil Workbook (7 Double-Page Spreads)`,
          `${cwMsPages}-Page Page-Matched Teacher Mark Scheme & WAGOLLs`,
          `${cwSowPages}-Page Medium-Term Scheme of Work (Year 9 Sequencing)`,
        ],
        footerNote: 'Print-Ready PDF Suite · BDA-Friendly Typography',
        imgPosition: 'center 40%',
        plateTag: 'Berlin · Nov 1989',
        plateTitle: 'Fall of the Berlin Wall',
        plateMeta: 'Brandenburg Gate, November 1989 (CC BY-SA)',
        specLabel: 'KS3 Modern World · 1945–91',
        pagesBadge: `${cwTotalPages} Pages Total`,
      },
      svgMarkup,
      toDataUri(path.join(ROOT, 'public', 'images', 'cold_war', 'berlin_wall_fall_1989.jpg'), 'image/jpeg')
    );
    await renderHtmlToPng(browser, cwCoverHtml, path.join(cwDir, 'cover_thumbnail.png'));

    const [cwTbP4, cwTbP5] = await renderPdfPagesToDataUris(browser, cwTbOut, [4, 5], 2.0);
    const [cwWbP2, cwWbP3] = await renderPdfPagesToDataUris(browser, cwWbOut, [2, 3], 2.0);
    const [cwMsP2] = await renderPdfPagesToDataUris(browser, cwMsOut, [2], 2.0);
    const [cwSowP2] = await renderPdfPagesToDataUris(browser, cwSowOut, [2], 2.0);

    await renderHtmlToPng(
      browser,
      renderPreviewCardHtml(
        {
          topLeftPill: `Inside The ${cwTbPages}-Page Master Classroom Textbook`,
          topRightPill: 'Preview 1 of 3 · KS3 Year 9',
          heading: 'Pure-Narrative Double-Page Spreads (Enquiry 1 · pp. 4–5)',
          mode: 'spread',
          leftImgUri: cwTbP4,
          rightImgUri: cwTbP5,
          chips: ['High-Legibility Serif Prose', 'Zero Clutter · Pure Academic Narrative', '7 Enquiries · 1945–1991'],
        },
        svgMarkup
      ),
      path.join(cwDir, 'preview_01_textbook_spread.png')
    );

    await renderHtmlToPng(
      browser,
      renderPreviewCardHtml(
        {
          topLeftPill: `Inside The ${cwWbPages}-Page Full-Unit Pupil Workbook`,
          topRightPill: 'Preview 2 of 3 · KS3 Year 9',
          heading: 'Monochrome Double-Page Enquiry Spreads (Enquiry 1 · pp. 2–3)',
          mode: 'spread',
          leftImgUri: cwWbP2,
          rightImgUri: cwWbP3,
          chips: ['Crisp #000000 Monochrome · Zero-Bleed Print', '5-Stage Lesson Notes Spine', 'Borderless 8.5mm Writing Canvas'],
        },
        svgMarkup
      ),
      path.join(cwDir, 'preview_02_workbook_spread.png')
    );

    await renderHtmlToPng(
      browser,
      renderPreviewCardHtml(
        {
          topLeftPill: `Teacher Mark Scheme (${cwMsPages}p) + Scheme of Work (${cwSowPages}p)`,
          topRightPill: 'Preview 3 of 3 · KS3 Year 9',
          heading: 'Page-Matched Model Answers & Medium-Term Scheme of Work',
          mode: 'dual',
          leftImgUri: cwMsP2,
          rightImgUri: cwSowP2,
          leftLabel: 'Teacher Mark Scheme · Page 2',
          rightLabel: 'Scheme of Work · Page 2',
          chips: ['Page-Matched Tiered WAGOLLs', 'Substantive & Disciplinary Sequencing', 'Ready for Instant Print'],
        },
        svgMarkup
      ),
      path.join(cwDir, 'preview_03_markscheme_and_sow.png')
    );

    summary.bundles.cold_war_paid = {
      dir: path.relative(ROOT, cwDir),
      totalPages: cwTotalPages,
      pdfs: [
        { file: path.basename(cwTbOut), pages: cwTbPages, mb: Number((fs.statSync(cwTbOut).size / (1024 * 1024)).toFixed(2)) },
        { file: path.basename(cwWbOut), pages: cwWbPages, mb: Number((fs.statSync(cwWbOut).size / (1024 * 1024)).toFixed(2)) },
        { file: path.basename(cwMsOut), pages: cwMsPages, mb: Number((fs.statSync(cwMsOut).size / (1024 * 1024)).toFixed(2)) },
        { file: path.basename(cwSowOut), pages: cwSowPages, mb: Number((fs.statSync(cwSowOut).size / (1024 * 1024)).toFixed(2)) },
      ],
    };

    // =========================================================================
    // 3. UPGRADE FREE LISTING 1: Weimar & Nazi Germany (TES ID 13731644)
    // =========================================================================
    const weimarDir = path.join(TES_DIR, '01_GCSE_Edexcel_Weimar_Retrieval_Companion');
    const weimarKt1Src = path.join(ROOT, 'public', 'pdfs', 'weimar_nazi_germany_pupil_workbook_KT1.pdf');
    const weimarSpreadOut = path.join(weimarDir, 'HistoryStep_Edexcel_GCSE_Weimar_Lesson1_Sample_Workbook_Spread.pdf');

    const srcDoc = await PDFDocument.load(fs.readFileSync(weimarKt1Src));
    const sampleDoc = await PDFDocument.create();
    const copied = await sampleDoc.copyPages(srcDoc, [3, 4]); // Pages 4 & 5
    for (const p of copied) sampleDoc.addPage(p);
    fs.writeFileSync(weimarSpreadOut, Buffer.from(await sampleDoc.save({ useObjectStreams: true })));
    const weimarSpreadPages = await getPdfPageCount(weimarSpreadOut);
    if (weimarSpreadPages !== 2) {
      throw new Error(`Expected 2 pages for Weimar sample spread, got ${weimarSpreadPages}`);
    }

    const weimarRetPath = path.join(weimarDir, 'HistoryStep_Edexcel_GCSE_Weimar_and_Nazi_Germany_Retrieval_Companion.pdf');
    const weimarKeyPath = path.join(weimarDir, 'HistoryStep_Edexcel_GCSE_Weimar_and_Nazi_Germany_Answer_Key.pdf');
    const weimarRetPages = await getPdfPageCount(weimarRetPath);
    const weimarKeyPages = await getPdfPageCount(weimarKeyPath);
    const weimarTotalPages = weimarRetPages + weimarKeyPages + weimarSpreadPages;

    const weimarCoverHtml = renderCoverThumbHtml(
      {
        kind: 'free',
        stageBadge: 'Edexcel GCSE (9–1) · 1HI0',
        title: 'Weimar & Nazi Germany, 1918–39 Pack + Workbook Sample',
        titleSize: '42px',
        subtitle: 'Spaced-retrieval companion, printable answer key & Lesson 1 Pupil Workbook double-page spread.',
        panelHead: 'Included In This Download (3 Print-Ready PDFs)',
        bullets: [
          `${weimarRetPages}-Page Pupil Retrieval Companion (Key Topics 1–4)`,
          `${weimarKeyPages}-Page Full Printable Answer Key (8pt+ untruncated)`,
          `NEW: ${weimarSpreadPages}-Page Lesson 1 Sample Workbook Spread (Verso + Recto)`,
          'QR codes to open interactive answer keys (no login)',
        ],
        footerNote: 'Print-Ready PDF Pack · BDA-Friendly Typography',
        imgPosition: 'center center',
        plateTag: 'Reichsbank · 1923',
        plateTitle: 'One Billion Mark Overprint',
        plateMeta: '1,000-Mark note stamped "Eine Milliarde Mark", 1923 (PD)',
        specLabel: 'Paper 3 · Key Topics 1–4',
        pagesBadge: `${weimarTotalPages} Pages Total`,
      },
      svgMarkup,
      toDataUri(path.join(ROOT, 'public', 'images', 'weimar_hyperinflation_note.jpg'), 'image/jpeg')
    );
    await renderHtmlToPng(browser, weimarCoverHtml, path.join(weimarDir, 'cover_thumbnail.png'));

    const [wmSp1, wmSp2] = await renderPdfPagesToDataUris(browser, weimarSpreadOut, [1, 2], 2.0);
    const [wmRetP3] = await renderPdfPagesToDataUris(browser, weimarRetPath, [3], 2.0);
    const [wmKeyP1] = await renderPdfPagesToDataUris(browser, weimarKeyPath, [1], 2.0);

    await renderHtmlToPng(
      browser,
      renderPreviewCardHtml(
        {
          topLeftPill: `Included Sample: ${weimarSpreadPages}-Page Lesson 1 Workbook Spread`,
          topRightPill: 'Preview 1 of 2 · Edexcel GCSE 1HI0',
          heading: 'Monochrome Lesson 1 Workbook Spread (KT1.1 · Origins of the Republic)',
          mode: 'spread',
          leftImgUri: wmSp1,
          rightImgUri: wmSp2,
          chips: ['5-Stage Chronological Notes Spine', 'Paper 3 Q2 12-Mark Exam Practice', 'Crisp #000000 Zero-Bleed Print'],
        },
        svgMarkup
      ),
      path.join(weimarDir, 'preview_01_workbook_spread.png')
    );

    await renderHtmlToPng(
      browser,
      renderPreviewCardHtml(
        {
          topLeftPill: `Retrieval Companion (${weimarRetPages}p) + Printable Answer Key (${weimarKeyPages}p)`,
          topRightPill: 'Preview 2 of 2 · Edexcel GCSE 1HI0',
          heading: 'Tiered Spaced-Retrieval Booklet & Untruncated Answer Key',
          mode: 'dual',
          leftImgUri: wmRetP3,
          rightImgUri: wmKeyP1,
          leftLabel: 'Retrieval Companion · Page 3',
          rightLabel: 'Printable Answer Key · Page 1',
          chips: ['Core · Challenge · Synthesis Pips', 'Built-In Spaced Throwbacks', 'Per-Lesson QR Answer Keys'],
        },
        svgMarkup
      ),
      path.join(weimarDir, 'preview_02_retrieval_and_key.png')
    );

    summary.bundles.weimar_upgraded = {
      dir: path.relative(ROOT, weimarDir),
      totalPages: weimarTotalPages,
      pdfs: [
        { file: path.basename(weimarRetPath), pages: weimarRetPages, mb: Number((fs.statSync(weimarRetPath).size / (1024 * 1024)).toFixed(2)) },
        { file: path.basename(weimarKeyPath), pages: weimarKeyPages, mb: Number((fs.statSync(weimarKeyPath).size / (1024 * 1024)).toFixed(2)) },
        { file: path.basename(weimarSpreadOut), pages: weimarSpreadPages, mb: Number((fs.statSync(weimarSpreadOut).size / (1024 * 1024)).toFixed(2)) },
      ],
    };

    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('Wave 3 build failed:', err);
  process.exit(1);
});
