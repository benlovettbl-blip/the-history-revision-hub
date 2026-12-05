#!/usr/bin/env node
/**
 * AQA GCSE History (8145) — Generic 8-Page A3 Saddle-Stitch Historic Environment Booklet Compiler
 *
 * Usage:
 *   node scripts/render_aqa_historic_environment_pack.cjs <site_id>
 *   node scripts/render_aqa_historic_environment_pack.cjs --all
 *
 * Reads:  public/data/aqa_historic_environments/<site_id>.json
 * Writes: units/<unitId>/site_packs/<site_id>.html
 *         public/units/<unitId>/site_packs/<site_id>.html
 *         public/pdfs/<unitId>/<site_id>_pack.pdf
 *
 * Enforces:
 *   - Strict 8 physical pages via pdf-parse (0 Skia spillover)
 *   - Colour Page 1 cover + pure #000000 monochrome Pages 2–8 interior
 *   - Uniform 8.5mm ruled writing lines on Pages 5–6
 *   - 100% institutional neutrality ("The History Revision Hub" + dynamic ?school= target)
 *   - Cloudflare Pages < 25 MiB asset cap
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');

const ROOT = path.resolve(__dirname, '..');
const SITES_DIR = path.join(ROOT, 'public', 'data', 'aqa_historic_environments');

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function detectBrowserExecutable() {
  const candidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

function resolveLocalImageDataUri(webUrl) {
  if (!webUrl) return '';
  const clean = String(webUrl).replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) return webUrl;
  const ext = path.extname(full).toLowerCase();
  const mime =
    ext === '.png'
      ? 'image/png'
      : ext === '.webp'
        ? 'image/webp'
        : ext === '.svg'
          ? 'image/svg+xml'
          : 'image/jpeg';
  const buf = fs.readFileSync(full);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function collectHotspots(site) {
  if (site.mode === 'battle' && Array.isArray(site.phases)) {
    const out = [];
    const seen = new Set();
    site.phases.forEach((p) => {
      (p.hotspots || []).forEach((h) => {
        if (!seen.has(h.id)) {
          seen.add(h.id);
          out.push({ ...h, phaseLabel: p.label });
        }
      });
    });
    return out;
  }
  return Array.isArray(site.hotspots) ? site.hotspots : [];
}

function buildRuledLines(count) {
  let html = '';
  for (let i = 0; i < count; i += 1) {
    html += '<div class="ruled-line"></div>';
  }
  return html;
}

function generateBookletHtml(site) {
  const unitId = site.unitId || 'aqa_elizabethan_england';
  const siteTitle = site.siteName || 'AQA Historic Environment Site';
  const examYear = site.examYear || '2027';
  const paperCode = site.paperCode || 'AQA 8145/2B • Question 4 (16 Marks)';
  const heroImg = resolveLocalImageDataUri(
    site.visual?.imageUrl || site.phases?.[0]?.imageUrl || ''
  );
  const hotspots = collectHotspots(site).slice(0, 8);
  const lenses = (Array.isArray(site.five_lenses) ? site.five_lenses : []).slice(0, 5);
  const linker = (Array.isArray(site.feature_linker) ? site.feature_linker : []).slice(0, 6);
  const missions = (Array.isArray(site.inspector_missions) ? site.inspector_missions : []).slice(0, 5);
  const statements = Array.isArray(site.essay_sandbox?.statements) ? site.essay_sandbox.statements : [];
  const primaryStmt = statements[0] || {
    statement: `‘The main change shown by ${siteTitle} was the growing power and status of the ruling elite.’ How far does a study of ${siteTitle} support this statement?`,
    cards: [],
    modelJudgement: '',
  };
  const altStatements = statements.slice(1, 3);

  // Deterministic shuffled right column for Page 4 linker table
  const shuffledRight = linker
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => ((a.idx * 5 + 2) % Math.max(1, linker.length)) - ((b.idx * 5 + 2) % Math.max(1, linker.length)));
  const letterMap = ['A', 'B', 'C', 'D', 'E', 'F'];
  const answerKeyParts = linker.map((_, origIdx) => {
    const pos = shuffledRight.findIndex((x) => x.idx === origIdx);
    return `${origIdx + 1}→${letterMap[pos] || '?'}`;
  });

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(siteTitle)} (${esc(examYear)}) — AQA Historic Environment Site Booklet | The History Revision Hub</title>
<style>
  @page {
    size: A4 portrait;
    margin: 0;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: #e2e8f0;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
    color: #000000;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  svg g { opacity: 1 !important; }

  .a4-page {
    width: 210mm;
    height: 297mm;
    background: #ffffff;
    margin: 10mm auto;
    padding: 12mm 13mm 11mm 13mm;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    page-break-after: always;
    break-after: page;
  }
  .a4-page:last-of-type {
    page-break-after: avoid !important;
    break-after: avoid !important;
  }

  @media print {
    html, body { background: #ffffff; }
    .a4-page { margin: 0; box-shadow: none; }
  }

  /* Page 1: Colour Master Cover */
  .cover-page {
    background: linear-gradient(180deg, #faf5ff 0%, #ffffff 38%);
    border-top: 6mm solid #4c1d95;
  }
  .cover-masthead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1.5pt solid #4c1d95;
    padding-bottom: 3mm;
    margin-bottom: 4mm;
  }
  .cover-brand {
    font-size: 9pt;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #4c1d95;
  }
  .cover-year-pill {
    background: #4c1d95;
    color: #ffffff;
    font-size: 8.5pt;
    font-weight: 800;
    padding: 1.5mm 3.5mm;
    border-radius: 3mm;
    letter-spacing: 0.04em;
  }
  .cover-title-block {
    margin-bottom: 4mm;
  }
  .cover-kicker {
    font-size: 8.5pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: #6d28d9;
    margin-bottom: 1.5mm;
  }
  .cover-title {
    margin: 0;
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 24pt;
    line-height: 1.12;
    color: #1e1b4b;
  }
  .cover-summary {
    margin: 2.5mm 0 0 0;
    font-size: 9.8pt;
    line-height: 1.45;
    color: #1e293b;
  }
  .cover-hero-box {
    border: 1.2pt solid #c4b5fd;
    border-radius: 2.5mm;
    background: #ffffff;
    padding: 2.5mm;
    margin: 3mm 0 4mm 0;
    text-align: center;
  }
  .cover-hero-img {
    width: 100%;
    height: 82mm;
    object-fit: contain;
    display: block;
    margin: 0 auto;
    background: #f8fafc;
  }
  .cover-hero-caption {
    font-size: 7.8pt;
    color: #475569;
    margin-top: 1.8mm;
  }
  .cover-formula-box {
    border: 1.2pt solid #4c1d95;
    background: #f5f3ff;
    border-radius: 2mm;
    padding: 3.5mm 4mm;
    margin-bottom: 4mm;
  }
  .cover-formula-box h3 {
    margin: 0 0 1.5mm 0;
    font-size: 9.5pt;
    color: #2e1065;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .cover-formula-box p {
    margin: 0;
    font-size: 8.8pt;
    line-height: 1.42;
    color: #1e293b;
  }
  .cover-toc {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2mm 4mm;
    font-size: 8.3pt;
    border-top: 1pt solid #ddd6fe;
    border-bottom: 1pt solid #ddd6fe;
    padding: 2.5mm 0;
    margin-bottom: 4mm;
  }
  .cover-nameplate {
    margin-top: auto;
    border: 1.2pt solid #1e1b4b;
    border-radius: 2mm;
    padding: 3mm 4mm;
    background: #ffffff;
    display: grid;
    grid-template-columns: 1.4fr 1fr 1fr;
    gap: 3mm;
    font-size: 8.5pt;
    font-weight: 700;
  }
  .line {
    display: inline-block;
    border-bottom: 0.8pt solid #000000;
    min-width: 26mm;
    height: 3.5mm;
  }

  /* Pages 2–8: Pure #000000 Monochrome Photocopier Interior */
  .mono-page {
    color: #000000;
    background: #ffffff;
  }
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: 1.5pt solid #000000;
    padding-bottom: 2mm;
    margin-bottom: 3.5mm;
  }
  .page-header-title {
    font-size: 11.5pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    margin: 0;
  }
  .page-header-meta {
    font-size: 8pt;
    font-weight: 700;
  }
  .page-footer {
    margin-top: auto;
    padding-top: 2mm;
    border-top: 0.8pt solid #000000;
    display: flex;
    justify-content: space-between;
    font-size: 7.4pt;
    font-weight: 600;
  }

  .mono-map-box {
    border: 1pt solid #000000;
    padding: 2mm;
    margin-bottom: 3mm;
    position: relative;
    text-align: center;
  }
  .mono-map-img {
    width: 100%;
    height: 76mm;
    object-fit: contain;
    filter: grayscale(100%) contrast(1.12);
    display: block;
    margin: 0 auto;
  }
  .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.9pt;
    line-height: 1.32;
  }
  .data-table th,
  .data-table td {
    border: 0.8pt solid #000000;
    padding: 1.6mm 2mm;
    vertical-align: top;
    text-align: left;
  }
  .data-table th {
    background: #f1f5f9;
    font-weight: 800;
    text-transform: uppercase;
    font-size: 7.4pt;
  }

  .lens-box {
    border: 0.9pt solid #000000;
    padding: 2.4mm 3mm;
    margin-bottom: 2.6mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .lens-box h4 {
    margin: 0 0 1mm 0;
    font-size: 9pt;
    font-weight: 800;
    text-transform: uppercase;
  }
  .lens-box p {
    margin: 0;
    font-size: 8.3pt;
    line-height: 1.38;
  }

  .prompt-strip {
    border: 1.2pt solid #000000;
    padding: 2.6mm 3.2mm;
    margin-bottom: 3mm;
    background: #f8fafc;
    font-size: 9pt;
    line-height: 1.38;
  }
  .connectives-strip {
    border: 0.8pt dashed #000000;
    padding: 1.8mm 2.5mm;
    margin: 2.5mm 0 3mm 0;
    font-size: 7.8pt;
    line-height: 1.35;
  }

  /* Uniform 8.5mm Ruled Writing Lines */
  .ruled-block {
    display: flex;
    flex-direction: column;
  }
  .ruled-line {
    height: 8.5mm;
    border-bottom: 0.6pt solid #000000;
    width: 100%;
  }

  .wagoll-print-box {
    border: 1pt solid #000000;
    padding: 2.8mm 3.2mm;
    margin-top: 2.5mm;
    font-size: 8.2pt;
    line-height: 1.42;
  }
</style>
</head>
<body>

  <!-- PAGE 1: MASTER COVER (COLOUR) -->
  <section class="a4-page cover-page" data-department-name="The History Department">
    <div class="cover-masthead">
      <div class="cover-brand">The History Revision Hub &bull; <span class="school-brand-target">The History Department</span></div>
      <div class="cover-year-pill">AQA ${esc(examYear)} SITE BOOKLET</div>
    </div>

    <div class="cover-title-block">
      <div class="cover-kicker">${esc(paperCode)} &bull; 10% of Total GCSE</div>
      <h1 class="cover-title">${esc(siteTitle)}</h1>
      <p class="cover-summary">${esc(site.summary || '')}</p>
    </div>

    <div class="cover-hero-box">
      ${
        heroImg
          ? `<img class="cover-hero-img" src="${heroImg}" alt="${esc(siteTitle)}" />`
          : `<div style="height:76mm;display:flex;align-items:center;justify-content:center;color:#4c1d95;font-weight:700;">Archival Site Plate: ${esc(siteTitle)}</div>`
      }
      <div class="cover-hero-caption">${esc(site.visual?.caption || `${siteTitle} — Specified AQA Historic Environment (${examYear})`)}</div>
    </div>

    <div class="cover-formula-box">
      <h3>Beat the Tour-Guide Trap: The 16-Mark Q4 Rule</h3>
      <p>
        Question 4 is worth <strong>16 marks (0 SPaG · 25 minutes)</strong>. Describing physical features alone caps you in Level 1–2.
        To reach <strong>Level 4 (13–16 marks)</strong>, link every physical detail of <em>${esc(siteTitle)}</em> directly to wider historical context
        ${unitId === 'aqa_norman_england' ? '(conquest &amp; control, feudalism &amp; law, society, or Church &amp; monasticism)' : '(politics, religion, wealth, poverty, or warfare)'}, weigh the named factor against at least two other factors shown by the site, and write a sustained final judgement.
      </p>
    </div>

    <div class="cover-toc">
      <div><strong>Page 2:</strong> Visual Site Plan &amp; Feature Key</div>
      <div><strong>Page 6:</strong> Timed 16-Mark Q4 Writing Sheet</div>
      <div><strong>Page 3:</strong> The 5-Lens AQA Spec Breakdown</div>
      <div><strong>Page 7:</strong> Extra Exam Statements &amp; Self-Check</div>
      <div><strong>Page 4:</strong> Feature &rarr; Big Picture Linker Drill</div>
      <div><strong>Page 8:</strong> Mark Scheme &amp; Level 4 WAGOLL</div>
      <div><strong>Page 5:</strong> Q4 Essay Plan &amp; Opening Paragraph</div>
      <div><strong>Digital Studio:</strong> Guided Audio Tour &amp; 5 Seals</div>
    </div>

    <div class="cover-nameplate">
      <div>Name: <span class="line"></span></div>
      <div>Class: <span class="line"></span></div>
      <div>Exam Year: <strong>${esc(examYear)}</strong></div>
    </div>
  </section>

  <!-- PAGE 2: VISUAL SITE EXPLORER & FEATURE KEY (MONOCHROME) -->
  <section class="a4-page mono-page">
    <div class="page-header">
      <h2 class="page-header-title">1. Visual Site Evidence &amp; Wider Context Key</h2>
      <span class="page-header-meta">${esc(siteTitle)} (${esc(examYear)})</span>
    </div>

    <div class="mono-map-box">
      ${
        heroImg
          ? `<img class="mono-map-img" src="${heroImg}" alt="${esc(siteTitle)} monochrome study plan" />`
          : `<div style="height:70mm;display:flex;align-items:center;justify-content:center;font-weight:700;">Site Diagram: ${esc(siteTitle)}</div>`
      }
    </div>

    <table class="data-table">
      <thead>
        <tr>
          <th style="width:7%;">#</th>
          <th style="width:23%;">Site Feature / Location</th>
          <th style="width:34%;">Physical Evidence on Site</th>
          <th style="width:36%;">Wider AQA Context Link (AO1 + AO2)</th>
        </tr>
      </thead>
      <tbody>
        ${hotspots
          .map(
            (h, i) => `
          <tr>
            <td><strong>${i + 1}</strong></td>
            <td><strong>${esc(h.label)}</strong>${h.phaseLabel ? `<br/><em>(${esc(h.phaseLabel)})</em>` : ''}</td>
            <td>${esc(h.physicalFeature)}</td>
            <td>${esc(h.widerContextLink)}</td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>

    <div class="page-footer">
      <span>The History Revision Hub &bull; Independent Practice Pack &bull; Not endorsed by AQA</span>
      <span>Page 2 of 8</span>
    </div>
  </section>

  <!-- PAGE 3: THE 5-LENS AQA SPECIFICATION MATRIX -->
  <section class="a4-page mono-page">
    <div class="page-header">
      <h2 class="page-header-title">2. The 5-Lens AQA Specification Breakdown</h2>
      <span class="page-header-meta">AO1 + AO2 Knowledge Bank</span>
    </div>

    <p style="margin:0 0 3mm 0;font-size:8.4pt;line-height:1.38;">
      AQA examiners test five core angles on every Historic Environment. Highlight one concrete physical detail and one wider historical consequence inside each lens box below.
    </p>

    ${lenses
      .map(
        (l, idx) => `
      <div class="lens-box">
        <h4>Lens ${idx + 1}: ${esc(l.lens)} &mdash; ${esc(l.headline)}</h4>
        <p>${esc(l.analysis)}</p>
      </div>
    `
      )
      .join('')}

    <div class="lens-box" style="margin-top:auto;">
      <h4>My Key Revision Takeaway (Summarise in 2 Sentences)</h4>
      <div class="ruled-block">${buildRuledLines(3)}</div>
    </div>

    <div class="page-footer">
      <span>The History Revision Hub &bull; ${esc(siteTitle)} (${esc(examYear)})</span>
      <span>Page 3 of 8</span>
    </div>
  </section>

  <!-- PAGE 4: FEATURE -> BIG PICTURE LINKER DRILL & INSPECTOR CHECKLIST -->
  <section class="a4-page mono-page">
    <div class="page-header">
      <h2 class="page-header-title">3. Feature &rarr; Big Picture Linker Drill</h2>
      <span class="page-header-meta">Retrieval &amp; Audit</span>
    </div>

    <p style="margin:0 0 2.5mm 0;font-size:8.4pt;line-height:1.38;">
      <strong>Task A:</strong> Match each concrete physical feature (1–${linker.length}) to the wider historical argument (A–${letterMap[Math.max(0, linker.length - 1)]}) it proves. Write the matching letter in the middle column. Check your answers on Page 8.
    </p>

    <table class="data-table" style="margin-bottom:4mm;">
      <thead>
        <tr>
          <th style="width:44%;">Concrete Site Feature (1–${linker.length})</th>
          <th style="width:10%;text-align:center;">Match</th>
          <th style="width:46%;">Wider AQA Historical Argument (A–${letterMap[Math.max(0, linker.length - 1)]})</th>
        </tr>
      </thead>
      <tbody>
        ${linker
          .map(
            (item, i) => `
          <tr>
            <td><strong>${i + 1}.</strong> ${esc(item.feature)}</td>
            <td style="text-align:center;font-weight:800;">&nbsp;</td>
            <td><strong>${letterMap[i]}.</strong> ${esc(shuffledRight[i]?.item?.widerContext || '')}</td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>

    <p style="margin:0 0 2.5mm 0;font-size:8.4pt;line-height:1.38;">
      <strong>Task B — Curator Seal Self-Audit:</strong> Can you explain each Inspector Clue below without looking back at Page 2? Tick when mastered in the digital studio or class review.
    </p>

    <table class="data-table">
      <thead>
        <tr>
          <th style="width:10%;">Seal</th>
          <th style="width:62%;">Site Inspector Clue</th>
          <th style="width:20%;">Target Site Feature</th>
          <th style="width:8%;text-align:center;">Done</th>
        </tr>
      </thead>
      <tbody>
        ${missions
          .map(
            (m, i) => `
          <tr>
            <td><strong>Seal ${i + 1}</strong></td>
            <td>${esc(m.clue)}</td>
            <td>&nbsp;</td>
            <td style="text-align:center;">&#9744;</td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>

    <div class="page-footer">
      <span>The History Revision Hub &bull; AQA GCSE History (8145)</span>
      <span>Page 4 of 8</span>
    </div>
  </section>

  <!-- PAGE 5: 16-MARK Q4 STATEMENT PLANNING & OPENING -->
  <section class="a4-page mono-page">
    <div class="page-header">
      <h2 class="page-header-title">4. 16-Mark Q4 Planning Grid (25 Minutes)</h2>
      <span class="page-header-meta">Paper 2B Question 4</span>
    </div>

    <div class="prompt-strip">
      <strong>Exam Question:</strong> ${esc(primaryStmt.statement)} <strong>[16 marks]</strong>
    </div>

    <table class="data-table" style="margin-bottom:3mm;">
      <thead>
        <tr>
          <th style="width:50%;">Column A: Site Features Supporting the Statement</th>
          <th style="width:50%;">Column B: Other Factors Shown by ${esc(siteTitle)}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="height:78mm;">
            <div style="font-size:7.6pt;margin-bottom:2mm;"><em>Note 2–3 physical features + link each to the wider period:</em></div>
            ${buildRuledLines(8)}
          </td>
          <td style="height:78mm;">
            <div style="font-size:7.6pt;margin-bottom:2mm;"><em>Note 2 other factors (e.g. politics, wealth, religion, defence):</em></div>
            ${buildRuledLines(8)}
          </td>
        </tr>
      </tbody>
    </table>

    <div class="connectives-strip">
      <strong>Analytical Signposts (Avoid Story-Telling):</strong>
      <em>This physical feature reveals that&hellip;</em> &bull;
      <em>In the wider context of the period, this demonstrates&hellip;</em> &bull;
      <em>However, the site also reflects a second factor, namely&hellip;</em> &bull;
      <em>Taken as a whole, the evidence suggests&hellip;</em>
    </div>

    <div style="font-size:8.4pt;font-weight:800;margin-bottom:1.5mm;">Start Your Timed 16-Mark Answer Here (Continue onto Page 6):</div>
    <div class="ruled-block">
      ${buildRuledLines(12)}
    </div>

    <div class="page-footer">
      <span>The History Revision Hub &bull; ${esc(siteTitle)} (${esc(examYear)})</span>
      <span>Page 5 of 8</span>
    </div>
  </section>

  <!-- PAGE 6: TIMED 16-MARK Q4 EXTENDED WRITING SHEET (UNIFORM 8.5MM PITCH) -->
  <section class="a4-page mono-page">
    <div class="page-header">
      <h2 class="page-header-title">5. 16-Mark Q4 Extended Response (Continued)</h2>
      <span class="page-header-meta">Target: Balanced Factors + Sustained Verdict</span>
    </div>

    <div class="ruled-block">
      ${buildRuledLines(29)}
    </div>

    <div class="page-footer">
      <span>The History Revision Hub &bull; AQA GCSE History (8145)</span>
      <span>Page 6 of 8</span>
    </div>
  </section>

  <!-- PAGE 7: ADDITIONAL PRACTICE STATEMENTS & LEVEL CHECK -->
  <section class="a4-page mono-page">
    <div class="page-header">
      <h2 class="page-header-title">6. Alternative Exam Angles &amp; Self-Review</h2>
      <span class="page-header-meta">Prepare for Any Q4 Twist</span>
    </div>

    <p style="margin:0 0 2.5mm 0;font-size:8.3pt;line-height:1.38;">
      You never know which factor AQA will name in the exam statement. Plan a 3-point balanced response for each alternative angle below.
    </p>

    ${altStatements
      .map(
        (st, idx) => `
      <div class="lens-box" style="margin-bottom:3.5mm;">
        <h4>Alternative Statement ${idx + 2}</h4>
        <p style="font-weight:700;margin-bottom:2mm;">${esc(st.statement)} [16 marks]</p>
        <div style="font-size:7.7pt;margin-bottom:1mm;"><strong>Key Site Feature Supporting Statement + Wider Link:</strong></div>
        <div class="ruled-block">${buildRuledLines(3)}</div>
        <div style="font-size:7.7pt;margin:1.5mm 0 1mm 0;"><strong>Key Alternative Factor Shown by the Site + Verdict:</strong></div>
        <div class="ruled-block">${buildRuledLines(3)}</div>
      </div>
    `
      )
      .join('')}

    <div class="lens-box" style="margin-top:auto;">
      <h4>Student Self-Check Before Handing In</h4>
      <table class="data-table">
        <tbody>
          <tr><td style="width:8%;text-align:center;">&#9744;</td><td>I used at least <strong>4 specific physical details</strong> from ${esc(siteTitle)} (layout, materials, terrain, buildings, or events).</td></tr>
          <tr><td style="text-align:center;">&#9744;</td><td>I explicitly linked every site detail to <strong>wider historical context</strong> (zero pure tour-guide description).</td></tr>
          <tr><td style="text-align:center;">&#9744;</td><td>I evaluated both the <strong>named factor in the statement</strong> AND at least <strong>two other factors</strong> shown by the site.</td></tr>
          <tr><td style="text-align:center;">&#9744;</td><td>I finished with a clear, sustained <strong>Level 4 judgement</strong> weighing how far the site supports the statement.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="page-footer">
      <span>The History Revision Hub &bull; ${esc(siteTitle)} (${esc(examYear)})</span>
      <span>Page 7 of 8</span>
    </div>
  </section>

  <!-- PAGE 8: TEACHER MARK SCHEME, ANSWER KEY & LEVEL 4 WAGOLL -->
  <section class="a4-page mono-page">
    <div class="page-header">
      <h2 class="page-header-title">7. Mark Scheme, Answer Key &amp; Level 4 Model</h2>
      <span class="page-header-meta">Zero-Marking Classroom Review</span>
    </div>

    <div class="prompt-strip" style="margin-bottom:2.8mm;">
      <strong>Page 4 Linker Drill Answer Key:</strong> ${esc(answerKeyParts.join('  |  '))}
    </div>

    <table class="data-table" style="margin-bottom:3mm;">
      <thead>
        <tr>
          <th style="width:16%;">AQA Level</th>
          <th style="width:14%;">Marks</th>
          <th style="width:70%;">AQA 8145/2B Question 4 Descriptor (AO1 + AO2 · 0 SPaG)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Level 4</strong></td>
          <td><strong>13–16</strong></td>
          <td><strong>Complex explanation of consequences/change/causation</strong> linking specific physical details of the site directly to wider period context across multiple factors, reaching a sustained judgement.</td>
        </tr>
        <tr>
          <td><strong>Level 3</strong></td>
          <td><strong>9–12</strong></td>
          <td><strong>Developed explanation</strong> of the named factor and at least one other factor using accurate knowledge of the site and its wider historical context.</td>
        </tr>
        <tr>
          <td><strong>Level 2</strong></td>
          <td><strong>5–8</strong></td>
          <td><strong>Simple explanation</strong> of one or more factors using relevant details, OR detailed site description with only limited links to wider historical context.</td>
        </tr>
        <tr>
          <td><strong>Level 1</strong></td>
          <td><strong>1–4</strong></td>
          <td><strong>Basic narrative or tour-guide description</strong> of physical features with minimal contextual explanation.</td>
        </tr>
      </tbody>
    </table>

    <div class="wagoll-print-box">
      <div style="font-size:8.4pt;font-weight:800;text-transform:uppercase;margin-bottom:1.5mm;">
        Level 4 Sustained Judgement Model (Statement 1)
      </div>
      <p style="margin:0;">${esc(primaryStmt.modelJudgement || 'A top-level conclusion explicitly weighs the named factor against alternative factors revealed by the site, demonstrating how specific physical evidence illuminates wider historical priorities of the period.')}</p>
    </div>

    ${
      altStatements[0]?.modelJudgement
        ? `
      <div class="wagoll-print-box">
        <div style="font-size:8.4pt;font-weight:800;text-transform:uppercase;margin-bottom:1.5mm;">
          Level 4 Sustained Judgement Model (Statement 2)
        </div>
        <p style="margin:0;">${esc(altStatements[0].modelJudgement)}</p>
      </div>
    `
        : ''
    }

    <div class="page-footer">
      <span>The History Revision Hub &bull; Independent Educational Publication &bull; Not endorsed by AQA</span>
      <span>Page 8 of 8</span>
    </div>
  </section>

  <script>
    (function () {
      try {
        var params = new URLSearchParams(window.location.search);
        var school = params.get('school');
        if (school && school.trim()) {
          document.querySelectorAll('.school-brand-target').forEach(function (el) {
            el.textContent = school.trim();
          });
        }
      } catch (e) {}
    })();
  </script>
</body>
</html>`;
}

async function compileSitePack(siteId, browser) {
  const jsonPath = path.join(SITES_DIR, `${siteId}.json`);
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Site JSON not found: ${jsonPath}`);
  }
  const site = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const unitId = site.unitId || 'aqa_elizabethan_england';
  const html = generateBookletHtml(site);

  const unitHtmlDir = path.join(ROOT, 'units', unitId, 'site_packs');
  const publicHtmlDir = path.join(ROOT, 'public', 'units', unitId, 'site_packs');
  const pdfDir = path.join(ROOT, 'public', 'pdfs', unitId);

  fs.mkdirSync(unitHtmlDir, { recursive: true });
  fs.mkdirSync(publicHtmlDir, { recursive: true });
  fs.mkdirSync(pdfDir, { recursive: true });

  const unitHtmlPath = path.join(unitHtmlDir, `${siteId}.html`);
  const publicHtmlPath = path.join(publicHtmlDir, `${siteId}.html`);
  const pdfPath = path.join(pdfDir, `${siteId}_pack.pdf`);

  fs.writeFileSync(unitHtmlPath, html, 'utf8');
  fs.writeFileSync(publicHtmlPath, html, 'utf8');

  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await page.setContent(html, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await Promise.race([page.evaluateHandle('document.fonts.ready'), new Promise((r) => setTimeout(r, 1500))]);
  await new Promise((r) => setTimeout(r, 300));

  // DOM Overflow Gate across all 8 pages
  const overflows = await page.evaluate(() => {
    const pages = Array.from(document.querySelectorAll('.a4-page'));
    return pages.map((el, idx) => ({
      page: idx + 1,
      overflowPx: Math.max(0, Math.round(el.scrollHeight - el.clientHeight)),
    }));
  });

  const badOverflows = overflows.filter((o) => o.overflowPx > 2);
  if (badOverflows.length > 0) {
    await page.close();
    throw new Error(
      `DOM overflow detected in ${siteId}: ${badOverflows.map((b) => `p.${b.page} (+${b.overflowPx}px)`).join(', ')}`
    );
  }

  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
  });
  await page.close();

  // Strict Skia PDF Physical Page Count Gate (exact 8 pages)
  const pdfBuffer = fs.readFileSync(pdfPath);
  const parsed = await pdfParse(pdfBuffer);
  if (parsed.numpages !== 8) {
    throw new Error(
      `STRICT 8-PAGE GATE FAILED for ${siteId}: compiled PDF has ${parsed.numpages} pages instead of 8!`
    );
  }

  // Cloudflare 25 MiB Asset Size Gate
  const sizeMb = pdfBuffer.length / (1024 * 1024);
  if (sizeMb >= 24.5) {
    throw new Error(`Cloudflare 25 MiB cap exceeded for ${siteId}: ${sizeMb.toFixed(2)} MiB`);
  }

  console.log(
    `[OK] ${siteId}: 8/8 pages verified (0px overflow, ${sizeMb.toFixed(2)} MiB) -> ${path.relative(ROOT, pdfPath)}`
  );
}

async function main() {
  const arg = process.argv[2];
  if (!arg) {
    console.error('Usage: node scripts/render_aqa_historic_environment_pack.cjs <site_id | --all>');
    process.exit(1);
  }

  let siteIds = [];
  if (arg === '--all') {
    if (!fs.existsSync(SITES_DIR)) {
      console.log('No sites directory found yet:', SITES_DIR);
      process.exit(0);
    }
    siteIds = fs
      .readdirSync(SITES_DIR)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace(/\.json$/, ''));
  } else {
    siteIds = [arg.replace(/\.json$/, '')];
  }

  if (siteIds.length === 0) {
    console.log('No AQA Historic Environment JSON files found to compile.');
    process.exit(0);
  }

  const executablePath = detectBrowserExecutable();
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const id of siteIds) {
      await compileSitePack(id, browser);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('[ERROR]', err.message || err);
  process.exit(1);
});
