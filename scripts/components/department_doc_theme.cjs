/**
 * Shared Museum-Editorial Design System & Verified PDF Compiler
 * for Official Department Documentation (The History Revision Hub).
 *
 * Enforces:
 *  - Self-hosted local fonts (/fonts/editorial-fonts.css via 127.0.0.1 HTTP server)
 *  - Deep Archival Navy (#0f2440) + Burnished Brass (#b45309 / #c89b3c) + Warm Parchment (#faf8f5)
 *  - Zero chunky yellow borders, zero emojis in print headers, crisp inline SVG icons
 *  - Multi-school white-label customizer (?school= & SCHOOL_NAME env var)
 *  - Mandatory 0px DOM overflow gate + pdf-parse physical page count assertion + optional PNG screenshots
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const pdfParse = require('pdf-parse');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
};

/**
 * Starts an ephemeral static HTTP server on 127.0.0.1 serving `publicDir`
 * so Puppeteer loads /fonts/editorial-fonts.css and /images/... 100% offline.
 */
function startLocalStaticServer(publicDir) {
  return new Promise((resolve, reject) => {
    const resolvedRoot = path.resolve(publicDir);
    const server = http.createServer((req, res) => {
      try {
        const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
        let rel = urlPath.replace(/^\/+/, '');
        if (!rel) rel = 'index.html';
        const filePath = path.resolve(resolvedRoot, rel);
        if (!filePath.startsWith(resolvedRoot)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end(err.message);
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        port: addr.port,
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

function getChromeExecutablePath() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH) return process.env.PUPPETEER_EXECUTABLE_PATH;
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function getDefaultSchoolName() {
  const envName = (process.env.SCHOOL_NAME || '').trim();
  return envName || 'The History Department';
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Minimalist monochrome inline SVG icons for print headers and callouts.
 */
function svgIcon(name, size = 13, className = 'ed-icon') {
  const s = Number(size) || 13;
  const common = `width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${className}" style="display:inline-block; vertical-align:-2px; flex-shrink:0;" aria-hidden="true"`;
  const paths = {
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    ruler: '<path d="M21.3 8.7 8.7 21.3c-1 1-2.5 1-3.4 0l-2.6-2.6c-1-1-1-2.5 0-3.4L15.3 2.7c1-1 2.5-1 3.4 0l2.6 2.6c1 1 1 2.5 0 3.4Z"/><path d="m7.5 10.5 2 2"/><path d="m10.5 7.5 2 2"/><path d="m13.5 4.5 2 2"/><path d="m4.5 13.5 2 2"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3z"/><path d="M20 14v3h-3"/><path d="M14 20h7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
  };
  return `<svg ${common}>${paths[name] || paths.book}</svg>`;
}

/**
 * Shared Museum-Editorial CSS tokens and layout primitives.
 */
function getDepartmentThemeCss({
  pageSize = 'A4 portrait',
  margin = '0mm',
  accent = '#0f2440',
  accentDark = '#09182c',
  brass = '#b45309',
  brassLight = '#c89b3c',
  accentSoft = '#f8fafc',
} = {}) {
  return `
    @import url('/fonts/editorial-fonts.css');

    :root {
      --ed-navy: ${accent};
      --ed-navy-dark: ${accentDark};
      --ed-brass: ${brass};
      --ed-brass-light: ${brassLight};
      --ed-parchment: #faf8f5;
      --ed-soft: ${accentSoft};
      --ed-ink: #1e293b;
      --ed-ink-strong: #0f172a;
      --ed-muted: #475569;
      --ed-border: #cbd5e1;
      --ed-border-soft: #e2e8f0;
    }

    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    @page {
      size: ${pageSize};
      margin: ${margin};
    }

    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: var(--ed-ink);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 8.4pt;
      line-height: 1.36;
    }

    @media screen {
      body.ed-screen-preview {
        background: #e2e8f0;
        padding: 12px 0 28px 0;
      }
      body.ed-screen-preview .ed-page {
        margin: 0 auto 14px auto;
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.16);
      }
    }

    svg g { opacity: 1 !important; }

    h1, h2, h3, h4, .ed-serif {
      font-family: 'Playfair Display', Georgia, serif;
      color: var(--ed-navy);
      margin: 0;
    }

    .ed-prose {
      font-family: 'Lora', Georgia, serif;
    }

    .ed-mono, code {
      font-family: 'JetBrains Mono', Consolas, monospace;
    }

    code {
      background: #f1f5f9;
      color: var(--ed-navy);
      padding: 0.5px 4px;
      border-radius: 3px;
      font-size: 0.9em;
      border: 1px solid #e2e8f0;
    }

    .ed-page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      padding: 9mm 11mm 8mm 11mm;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      position: relative;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
    }

    .ed-page.ed-landscape {
      width: 297mm;
      height: 210mm;
      max-height: 210mm;
      padding: 8mm 10mm 7mm 10mm;
    }

    .ed-page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }

    .ed-page-body {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }

    /* Double-rule Archival Masthead */
    .ed-masthead {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      border-top: 2px solid var(--ed-navy);
      border-bottom: 1px solid var(--ed-brass-light);
      padding: 3.5px 0;
      margin-bottom: 6px;
    }
    .ed-masthead-brand {
      font-family: 'Inter', sans-serif;
      font-size: 7.6pt;
      font-weight: 800;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: var(--ed-navy);
      white-space: nowrap;
    }
    .ed-masthead-meta {
      font-size: 6.5pt;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--ed-muted);
      white-space: nowrap;
    }

    /* Hero Banner */
    .ed-hero {
      background: linear-gradient(135deg, var(--ed-navy-dark) 0%, var(--ed-navy) 100%);
      color: #ffffff;
      padding: 8px 12px;
      border-radius: 4px;
      border-bottom: 2.5px solid var(--ed-brass-light);
      margin-bottom: 8px;
    }
    .ed-hero-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      margin-bottom: 3px;
    }
    .ed-hero-kicker {
      font-size: 6.8pt;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #f3d078;
    }
    .ed-hero-pill {
      font-size: 6.8pt;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(200, 155, 60, 0.55);
      color: #f8fafc;
      padding: 1.5px 7px;
      border-radius: 3px;
      white-space: nowrap;
    }
    .ed-hero h1 {
      color: #ffffff;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 16pt;
      font-weight: 800;
      line-height: 1.15;
      margin-bottom: 2px;
    }
    .ed-hero-sub {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 8.2pt;
      color: #e2e8f0;
      line-height: 1.3;
    }

    /* Museum-Editorial Cover Frame (replaces chunky yellow borders) */
    .ed-cover {
      background: var(--ed-parchment);
      border: 1.5px solid var(--ed-navy);
      padding: 6mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .ed-cover-inner {
      flex: 1;
      border: 1px solid var(--ed-brass-light);
      background: #ffffff;
      padding: 14mm 14mm 10mm 14mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
    }
    .ed-cover-kicker {
      display: inline-block;
      border: 1px solid var(--ed-brass);
      color: var(--ed-brass);
      background: var(--ed-parchment);
      font-size: 8pt;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      padding: 4px 12px;
      border-radius: 2px;
    }
    .ed-cover-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 32pt;
      font-weight: 800;
      color: var(--ed-navy);
      line-height: 1.12;
      margin: 12px 0 10px 0;
    }
    .ed-cover-sub {
      font-family: 'Lora', Georgia, serif;
      font-style: italic;
      font-size: 13pt;
      color: var(--ed-brass);
      margin-bottom: 14px;
    }
    .ed-cover-rule {
      width: 68px;
      height: 2px;
      background: var(--ed-brass-light);
      margin: 0 auto 14px auto;
    }

    /* Grids & Editorial Cards */
    .ed-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px; }
    .ed-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 7px; margin-bottom: 8px; }
    .ed-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 8px; }

    .ed-card {
      border: 1px solid var(--ed-border);
      border-top: 2.5px solid var(--ed-navy);
      border-radius: 3px;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .ed-card.brass { border-top-color: var(--ed-brass); }
    .ed-card.emerald { border-top-color: #065f46; }
    .ed-card.slate { border-top-color: #334155; }
    .ed-card.crimson { border-top-color: #9f1239; }
    .ed-card.teal { border-top-color: #0f766e; }
    .ed-card.indigo { border-top-color: #3730a3; }

    .ed-card-head {
      padding: 5px 8px 4px 8px;
      background: #f8fafc;
      border-bottom: 1px solid var(--ed-border-soft);
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 800;
      font-size: 7.7pt;
      letter-spacing: 0.02em;
      color: var(--ed-navy);
    }
    .ed-num-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 17px;
      height: 17px;
      padding: 0 4px;
      border-radius: 2px;
      background: var(--ed-navy);
      color: #ffffff;
      font-size: 6.8pt;
      font-weight: 800;
      flex-shrink: 0;
    }
    .ed-card.brass .ed-num-pill { background: var(--ed-brass); }
    .ed-card.emerald .ed-num-pill { background: #065f46; }
    .ed-card.crimson .ed-num-pill { background: #9f1239; }
    .ed-card.teal .ed-num-pill { background: #0f766e; }
    .ed-card.indigo .ed-num-pill { background: #3730a3; }
    .ed-card.slate .ed-num-pill { background: #334155; }

    .ed-card-body {
      padding: 6px 8px;
      font-size: 7.5pt;
      line-height: 1.34;
      color: var(--ed-ink);
      flex: 1;
    }
    .ed-card-body ul, .ed-card-body ol {
      margin: 3px 0 0 0;
      padding-left: 14px;
    }
    .ed-card-body li { margin-bottom: 2px; }

    .ed-citation {
      margin-top: 5px;
      padding-top: 4px;
      border-top: 1px dashed var(--ed-border);
      font-size: 6.8pt;
      color: var(--ed-muted);
    }
    .ed-citation a {
      color: var(--ed-navy);
      text-decoration: underline;
      font-weight: 600;
    }

    /* Callouts & Section Headings */
    .ed-callout {
      background: var(--ed-parchment);
      border: 1px solid #e2ddd5;
      border-left: 3.5px solid var(--ed-brass);
      padding: 6px 10px;
      border-radius: 3px;
      margin-bottom: 8px;
      font-size: 7.9pt;
      line-height: 1.36;
      color: var(--ed-ink);
    }
    .ed-callout.navy {
      background: #f8fafc;
      border-color: var(--ed-border);
      border-left-color: var(--ed-navy);
    }
    .ed-callout.emerald {
      background: #f0fdf4;
      border-color: #bbf7d0;
      border-left-color: #065f46;
      color: #14532d;
    }

    .ed-section-title {
      font-family: 'Inter', sans-serif;
      font-weight: 800;
      font-size: 8.1pt;
      color: var(--ed-navy);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      border-bottom: 1.5px solid var(--ed-navy);
      padding-bottom: 2px;
      margin: 6px 0 5px 0;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .ed-section-title span.ed-section-sub {
      font-size: 6.9pt;
      font-weight: 700;
      color: var(--ed-brass);
    }

    .ed-code-box {
      background: #0f172a;
      color: #f8fafc;
      padding: 7px 11px;
      border-radius: 3px;
      border-left: 3px solid var(--ed-brass-light);
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 7.2pt;
      line-height: 1.46;
      margin-bottom: 7px;
    }
    .ed-code-box code {
      background: rgba(255,255,255,0.1);
      color: #fde68a;
      border-color: rgba(255,255,255,0.2);
    }

    /* Tables */
    .ed-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid var(--ed-border);
      font-size: 7.4pt;
      margin-bottom: 7px;
    }
    .ed-table th {
      background: var(--ed-navy);
      color: #ffffff;
      text-align: left;
      padding: 4.5px 7px;
      font-weight: 700;
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      border-bottom: 2px solid var(--ed-brass-light);
    }
    .ed-table td {
      padding: 4.5px 7px;
      border-bottom: 1px solid var(--ed-border-soft);
      border-right: 1px solid var(--ed-border-soft);
      vertical-align: top;
      color: var(--ed-ink);
      line-height: 1.3;
    }
    .ed-table tr:nth-child(even) td {
      background: #f8fafc;
    }

    .ed-svg-box {
      background: var(--ed-parchment);
      border: 1px solid var(--ed-border);
      border-radius: 3px;
      padding: 6px 8px;
      margin-bottom: 7px;
    }

    /* Footer */
    .ed-footer {
      border-top: 1px solid var(--ed-navy);
      padding-top: 4px;
      margin-top: 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 6.8pt;
      color: var(--ed-muted);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      flex-shrink: 0;
    }
    .ed-page-pill {
      background: var(--ed-navy);
      color: #ffffff;
      padding: 1.5px 6px;
      border-radius: 2px;
      font-size: 6.7pt;
      font-weight: 800;
    }
  `;
}

/**
 * Browser runtime script supporting ?school= multi-school white-label customization.
 */
function renderSchoolCustomizerScript() {
  return `<script>
  (function () {
    try {
      var params = new URLSearchParams(window.location.search);
      var school = (params.get('school') || '').trim();
      if (school) {
        document.querySelectorAll('.school-brand-target').forEach(function (el) {
          el.textContent = school;
        });
        document.querySelectorAll('[data-department-name]').forEach(function (el) {
          el.setAttribute('data-department-name', school);
        });
      }
    } catch (_) {}
  })();
</script>`;
}

/**
 * Writes `html` to `htmlOutPath`, loads it over the local HTTP server (`baseUrl`),
 * waits for self-hosted fonts, audits DOM overflow, exports `pdfOutPath`, asserts
 * `pdf-parse` page count, and optionally saves PNG screenshots for visual QA.
 */
async function renderHtmlToVerifiedPdf({
  browser,
  publicDir,
  baseUrl,
  html,
  htmlOutPath,
  pdfOutPath,
  expectedPages,
  pageSelector = '.ed-page',
  viewport = { width: 794, height: 1123, deviceScaleFactor: 2 },
  pdfOptions = { format: 'A4', landscape: false, printBackground: true, margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' } },
  screenshotDir = null,
  screenshotPrefix = 'doc',
  screenshotPages = [],
  allowZeroPageCheck = false,
}) {
  fs.mkdirSync(path.dirname(htmlOutPath), { recursive: true });
  fs.mkdirSync(path.dirname(pdfOutPath), { recursive: true });
  fs.writeFileSync(htmlOutPath, html, 'utf8');

  const resolvedPublic = path.resolve(publicDir);
  const relHtml = path.relative(resolvedPublic, path.resolve(htmlOutPath)).replace(/\\/g, '/');
  const pageUrl = `${baseUrl}/${relHtml}`;

  const page = await browser.newPage();
  try {
    await page.setViewport(viewport);
    await page.goto(pageUrl, { waitUntil: 'networkidle0' });
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    });

    if (pageSelector) {
      const domAudit = await page.evaluate((sel) => {
        return Array.from(document.querySelectorAll(sel)).map((el, i) => ({
          page: i + 1,
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight,
          overflowPx: Math.max(0, el.scrollHeight - el.clientHeight),
        }));
      }, pageSelector);

      for (const item of domAudit) {
        if (item.overflowPx > 1) {
          throw new Error(
            `DOM overflow on ${path.basename(pdfOutPath)} Page ${item.page}: +${item.overflowPx}px (${item.scrollHeight} > ${item.clientHeight})`,
          );
        }
      }
    }

    if (screenshotDir && screenshotPages && screenshotPages.length > 0) {
      fs.mkdirSync(screenshotDir, { recursive: true });
      const elements = pageSelector ? await page.$$(pageSelector) : [];
      for (const pageNum of screenshotPages) {
        const idx = pageNum - 1;
        const shotPath = path.join(screenshotDir, `${screenshotPrefix}_p${pageNum}.png`);
        if (elements[idx]) {
          await elements[idx].scrollIntoView();
          await elements[idx].screenshot({ path: shotPath });
        } else {
          await page.screenshot({ path: shotPath, fullPage: idx === 0 });
        }
      }
    }

    await page.pdf({
      path: pdfOutPath,
      printBackground: true,
      margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' },
      ...pdfOptions,
    });

    const buf = fs.readFileSync(pdfOutPath);
    const parsed = await pdfParse(buf);
    if (!allowZeroPageCheck && expectedPages != null && parsed.numpages !== expectedPages) {
      throw new Error(
        `Skia PDF page-count mismatch on ${path.basename(pdfOutPath)}: expected ${expectedPages}, got ${parsed.numpages}`,
      );
    }

    return {
      numpages: parsed.numpages,
      bytes: buf.length,
    };
  } finally {
    await page.close();
  }
}

module.exports = {
  startLocalStaticServer,
  getChromeExecutablePath,
  getDefaultSchoolName,
  escapeHtml,
  svgIcon,
  getDepartmentThemeCss,
  renderSchoolCustomizerScript,
  renderHtmlToVerifiedPdf,
};
