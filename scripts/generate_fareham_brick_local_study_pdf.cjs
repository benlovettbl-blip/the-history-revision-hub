/**
 * Museum-Grade 4-Page A4 Local Study PDF Generator
 * "Fareham Red Brick, Clay Pits & Tallboy Chimneys (c. 1780–1914)"
 *
 * Paired with KS3 Industrial Revolution Lesson 3 (Solent & South Hampshire Regional Pack).
 * Enforces:
 *   - Zero external font/image network calls (100% local self-hosted fonts & base64 plates)
 *   - Strict 0px DOM overflow gate per page
 *   - Strict physical PDF page count gate (exactly 4 A4 pages via pdf-lib)
 *   - Optional high-DPI PNG page screenshot export (`--screenshots=<dir>`)
 */

const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require('puppeteer');
const { PDFDocument } = require('pdf-lib');

const ROOT = path.resolve(__dirname, '..');
const OUT_PDF = path.join(ROOT, 'public', 'pdfs', 'fareham_red_brick_chimneys_local_study.pdf');

function toDataUri(relPath, mime) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing local asset: ${full}`);
  }
  const b64 = fs.readFileSync(full).toString('base64');
  return `data:${mime};base64,${b64}`;
}

function buildFontFaceCss() {
  const fonts = [
    { family: 'Playfair Display', file: 'public/fonts/playfair-display-normal-latin-anPXDTzYgA.woff2', weight: '400 900', style: 'normal' },
    { family: 'Playfair Display', file: 'public/fonts/playfair-display-italic-latin-PXDTnogkk7.woff2', weight: '400 800', style: 'italic' },
    { family: 'Lora', file: 'public/fonts/lora-normal-latin-_JOuMwr7Iw.woff2', weight: '400 700', style: 'normal' },
    { family: 'Lora', file: 'public/fonts/lora-italic-latin-OuMw_LIftL.woff2', weight: '400 700', style: 'italic' },
    { family: 'Inter', file: 'public/fonts/inter-normal-latin-50SjIa1ZL7.woff2', weight: '400 800', style: 'normal' },
  ];
  return fonts
    .map(
      (f) => `@font-face {
        font-family: '${f.family}';
        font-style: ${f.style};
        font-weight: ${f.weight};
        src: url('${toDataUri(f.file, 'font/woff2')}') format('woff2');
      }`,
    )
    .join('\n');
}

function buildDocumentHtml() {
  const fontCss = buildFontFaceCss();

  const imgAlbert = toDataUri('public/images/fareham_brick/royal_albert_hall_fareham_reds.jpg', 'image/jpeg');
  const imgViaduct = toDataUri('public/images/fareham_brick/fareham_viaduct_1848.jpg', 'image/jpeg');
  const imgPots = toDataUri('public/images/funtley/fareham_tallboy_chimney_pots.jpg', 'image/jpeg');
  const imgKnowle = toDataUri('public/images/fareham_brick/knowle_chapel_fareham_red.jpg', 'image/jpeg');
  const imgBursledon = toDataUri('public/images/fareham_brick/bursledon_brickworks_drying_room.jpg', 'image/jpeg');
  const imgClayPit = toDataUri('public/images/fareham_brick/fareham_clay_pit_reserve.jpg', 'image/jpeg');

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8" />
<title>Fareham Red Brick, Clay Pits &amp; Tallboy Chimneys (1780–1914) | HistoryStep</title>
<style>
  ${fontCss}

  @page {
    size: A4 portrait;
    margin: 0;
  }

  * { box-sizing: border-box; }

  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #0f172a;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .a4-page {
    width: 210mm;
    height: 297mm;
    padding: 9mm 10.5mm 8.5mm 10.5mm;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: #ffffff;
    page-break-after: always;
    break-after: page;
  }

  .a4-page:last-of-type {
    page-break-after: avoid !important;
    break-after: avoid !important;
  }

  .page-main {
    display: flex;
    flex-direction: column;
    gap: 3mm;
    flex: 1;
    min-height: 0;
  }

  /* Running Header */
  .top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1.5pt solid #9a3412;
    padding-bottom: 1.8mm;
    margin-bottom: 0.4mm;
  }
  .top-brand {
    font-size: 7.4pt;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #7c2d12;
  }
  .top-pill {
    font-size: 6.9pt;
    font-weight: 700;
    background: #fff7ed;
    color: #9a3412;
    border: 0.7pt solid #fdba74;
    padding: 0.8mm 2.6mm;
    border-radius: 999px;
    letter-spacing: 0.03em;
  }

  /* Hero Cover Banner (Page 1) */
  .cover-hero {
    background: linear-gradient(135deg, #431407 0%, #7c2d12 58%, #9a3412 100%);
    color: #ffffff;
    border-radius: 2.5mm;
    padding: 4.5mm 5.5mm;
    position: relative;
  }
  .cover-kicker {
    font-size: 7.2pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #fed7aa;
    margin-bottom: 1.4mm;
  }
  .cover-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 19.5pt;
    font-weight: 800;
    line-height: 1.12;
    margin: 0 0 1.8mm 0;
    letter-spacing: -0.01em;
  }
  .cover-sub {
    font-family: 'Lora', Georgia, serif;
    font-size: 9.2pt;
    line-height: 1.38;
    color: #ffedd5;
    margin: 0;
  }

  /* Section Headings */
  .sec-head {
    display: flex;
    align-items: baseline;
    gap: 2mm;
    border-bottom: 1pt solid #fed7aa;
    padding-bottom: 1mm;
    margin-bottom: 1.2mm;
  }
  .sec-num {
    font-size: 7.4pt;
    font-weight: 800;
    background: #9a3412;
    color: #ffffff;
    padding: 0.5mm 1.8mm;
    border-radius: 1mm;
    letter-spacing: 0.04em;
    flex-shrink: 0;
  }
  .sec-title {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 11.4pt;
    font-weight: 800;
    color: #1e293b;
    margin: 0;
    line-height: 1.15;
  }

  /* Narrative & Body Text */
  .prose {
    font-family: 'Lora', Georgia, serif;
    font-size: 8.85pt;
    line-height: 1.42;
    color: #1e293b;
    margin: 0;
  }
  .prose + .prose {
    margin-top: 1.7mm;
  }
  .prose strong {
    color: #0f172a;
    font-weight: 700;
  }

  /* Photo Plates */
  .plate-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3mm;
    align-items: start;
  }
  .plate-card {
    border: 0.8pt solid #cbd5e1;
    border-radius: 2mm;
    overflow: hidden;
    background: #fafaf9;
    display: flex;
    flex-direction: column;
  }
  .plate-img {
    width: 100%;
    height: 41mm;
    object-fit: cover;
    display: block;
    background: #e2e8f0;
  }
  .plate-img.tall-focus {
    height: 39mm;
    object-position: center 22%;
  }
  .plate-img.wide-sm {
    height: 43mm;
  }
  .plate-img.trail-plate {
    height: 48mm;
  }
  .plate-cap {
    padding: 1.8mm 2.4mm;
    font-size: 7.25pt;
    line-height: 1.34;
    color: #334155;
    border-top: 0.6pt solid #e2e8f0;
  }
  .plate-cap strong {
    color: #7c2d12;
  }

  /* Myth-Buster / Callout Box */
  .callout-box {
    background: #fff7ed;
    border: 0.9pt solid #fdba74;
    border-left: 3pt solid #9a3412;
    border-radius: 1.8mm;
    padding: 2.4mm 3.2mm;
  }
  .callout-label {
    font-size: 7.1pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #9a3412;
    margin-bottom: 0.9mm;
  }
  .callout-body {
    font-family: 'Lora', Georgia, serif;
    font-size: 8.3pt;
    line-height: 1.38;
    color: #1e293b;
    margin: 0;
  }

  /* Two-Column Utilities */
  .two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3.2mm;
  }
  .two-col-asym {
    display: grid;
    grid-template-columns: 1.28fr 0.72fr;
    gap: 3.2mm;
    align-items: start;
  }
  .two-col-leftplate {
    display: grid;
    grid-template-columns: 0.78fr 1.22fr;
    gap: 3.2mm;
    align-items: start;
  }

  /* Tables */
  table.arch-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.45pt;
    line-height: 1.31;
  }
  table.arch-table th {
    background: #1e293b;
    color: #ffffff;
    text-align: left;
    padding: 1.55mm 2.1mm;
    font-weight: 700;
    font-size: 7.1pt;
    letter-spacing: 0.03em;
  }
  table.arch-table td {
    padding: 1.45mm 2.1mm;
    border-bottom: 0.6pt solid #cbd5e1;
    vertical-align: top;
    color: #1e293b;
  }
  table.arch-table tr:nth-child(even) td {
    background: #f8fafc;
  }
  table.arch-table td strong {
    color: #7c2d12;
  }

  /* 3-Stage Supply Chain Strip */
  .pipeline-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 2.6mm;
  }
  .pipe-card {
    border: 0.8pt solid #cbd5e1;
    border-top: 2.4pt solid #9a3412;
    border-radius: 1.8mm;
    padding: 2.2mm 2.5mm;
    background: #ffffff;
  }
  .pipe-step {
    font-size: 6.7pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #9a3412;
    margin-bottom: 0.7mm;
  }
  .pipe-title {
    font-size: 8.3pt;
    font-weight: 800;
    color: #0f172a;
    margin: 0 0 1mm 0;
    line-height: 1.2;
  }
  .pipe-text {
    font-family: 'Lora', Georgia, serif;
    font-size: 7.75pt;
    line-height: 1.35;
    color: #334155;
    margin: 0;
  }

  /* Scale Stat Strip */
  .stat-strip {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 2.2mm;
  }
  .stat-box {
    background: #f8fafc;
    border: 0.7pt solid #cbd5e1;
    border-radius: 1.6mm;
    padding: 1.8mm 2.2mm;
    text-align: center;
  }
  .stat-num {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 11pt;
    font-weight: 800;
    color: #9a3412;
    line-height: 1.1;
  }
  .stat-lbl {
    font-size: 6.7pt;
    font-weight: 700;
    color: #334155;
    margin-top: 0.6mm;
    line-height: 1.22;
  }

  /* Primary Source Cards */
  .src-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.8mm;
  }
  .src-card {
    border: 0.8pt solid #cbd5e1;
    border-radius: 1.8mm;
    padding: 2.6mm 3mm;
    background: #fafaf9;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.5mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .src-card.full-span {
    grid-column: 1 / -1;
    background: #fff7ed;
    border-color: #fdba74;
  }
  .src-meta {
    font-size: 7.2pt;
    font-weight: 800;
    color: #7c2d12;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-bottom: 0.7mm;
  }
  .src-quote {
    font-family: 'Lora', Georgia, serif;
    font-style: italic;
    font-size: 8.25pt;
    line-height: 1.38;
    color: #0f172a;
    margin: 0;
    border-left: 2pt solid #fdba74;
    padding-left: 2.2mm;
  }
  .src-cite {
    font-size: 6.95pt;
    color: #475569;
    line-height: 1.28;
  }
  .src-q {
    font-size: 7.45pt;
    color: #0f172a;
    background: #ffffff;
    border: 0.6pt solid #e2e8f0;
    border-radius: 1.2mm;
    padding: 1.3mm 2mm;
    line-height: 1.32;
  }
  .src-q strong {
    color: #1e3a8a;
  }

  /* Fieldwork Trail Grid */
  .trail-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2mm 3mm;
  }
  .trail-item {
    border-left: 2.2pt solid #15803d;
    background: #f0fdf4;
    border-radius: 0 1.4mm 1.4mm 0;
    padding: 1.5mm 2.2mm;
  }
  .trail-item strong {
    display: block;
    font-size: 7.5pt;
    color: #14532d;
    margin-bottom: 0.4mm;
  }
  .trail-item span {
    font-size: 7.1pt;
    line-height: 1.3;
    color: #1e293b;
    display: block;
  }

  /* Verdict Box & Ruled Lines */
  .verdict-panel {
    border: 1pt solid #94a3b8;
    border-radius: 2mm;
    padding: 2.8mm 3.4mm;
    background: #ffffff;
  }
  .verdict-q {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 10pt;
    font-weight: 800;
    color: #0f172a;
    margin: 0 0 2mm 0;
    line-height: 1.25;
  }
  .weigh-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.6mm;
    margin-bottom: 2.2mm;
  }
  .weigh-col {
    background: #f8fafc;
    border: 0.7pt solid #cbd5e1;
    border-radius: 1.4mm;
    padding: 1.8mm 2.3mm;
  }
  .weigh-col h4 {
    margin: 0 0 1mm 0;
    font-size: 7.2pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #7c2d12;
  }
  .weigh-col ul {
    margin: 0;
    padding-left: 3.4mm;
    font-size: 7.2pt;
    line-height: 1.32;
    color: #1e293b;
  }
  .weigh-col li + li {
    margin-top: 0.6mm;
  }
  .ruled-lines {
    margin-top: 1.8mm;
  }
  .ruled-line {
    height: 8.5mm;
    border-bottom: 0.75pt solid #64748b;
  }
  .ruled-prompt {
    font-size: 7.1pt;
    font-weight: 700;
    color: #334155;
    margin-bottom: 0.4mm;
  }

  /* Provenance Footer */
  .prov-box {
    background: #f8fafc;
    border: 0.6pt solid #cbd5e1;
    border-radius: 1.4mm;
    padding: 1.5mm 2.4mm;
    font-size: 6.45pt;
    line-height: 1.32;
    color: #475569;
  }
  .prov-box strong {
    color: #0f172a;
  }

  /* Page Footer */
  .page-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 0.7pt solid #cbd5e1;
    padding-top: 1.5mm;
    margin-top: 2mm;
    font-size: 6.8pt;
    color: #64748b;
    flex-shrink: 0;
  }
  .page-foot strong {
    color: #334155;
  }
</style>
</head>
<body>

<!-- ======================================================================
     PAGE 1: COVER, MYTH-BUSTER & GEOLOGY OF FAREHAM REDS
     ====================================================================== -->
<section class="a4-page" data-page="1">
  <div class="page-main">
    <header class="top-bar">
      <div class="top-brand">HistoryStep &bull; Regional Local Study</div>
      <div class="top-pill">KS3 Industrial Revolution &bull; Lesson 3 Go Deeper &bull; c. 1780–1914</div>
    </header>

    <div class="cover-hero">
      <div class="cover-kicker">Solent &amp; South Hampshire Local History Dossier</div>
      <h1 class="cover-title">Fareham Red Brick, Clay Pits &amp; Tallboy Chimneys</h1>
      <p class="cover-sub">How Hampshire clay built the Royal Albert Hall’s facade, Palmerston’s forts, Victorian railway viaducts, and smoke-lifting chimneys across southern Britain.</p>
    </div>

    <div class="plate-grid-2">
      <figure class="plate-card" style="margin:0;">
        <img class="plate-img" src="${imgAlbert}" alt="The Royal Albert Hall in South Kensington faced in Fareham Red brick and buff terracotta" />
        <figcaption class="plate-cap"><strong>Plate 1: Royal Albert Hall (1867–1871).</strong> Its 3 ft 2 in structural walls of Cowley stocks were faced externally with William Cawte’s hard, weather-resistant Fareham Red bricks.</figcaption>
      </figure>
      <figure class="plate-card" style="margin:0;">
        <img class="plate-img" src="${imgViaduct}" alt="The 1848 Quay Street red-brick railway viaduct spanning tidal Fareham Creek" />
        <figcaption class="plate-cap"><strong>Plate 2: Quay Street Viaduct (1848).</strong> Seventeen red-brick arches carried the London &amp; South Western Railway over tidal Fareham Creek, linking local clay pits to national routes.</figcaption>
      </figure>
    </div>

    <div class="callout-box">
      <div class="callout-label">Archival Myth-Buster &bull; Checking Folklore Against Survey of London Vol. 38</div>
      <p class="callout-body">Local legend often claims that <strong>six million Funtley bricks</strong> built the entire Royal Albert Hall. The archival record in <em>Survey of London</em> (Volume 38, 1975) reveals two sharp corrections: first, the exterior facing contract went to <strong>William Cawte</strong> of <strong>Fareham Common Brickworks</strong> (renamed Holly Grove Brickyard), not Funtley alone; second, the massive main wall was built of economical Cowley stocks and <strong>externally faced</strong> with Cawte’s costly Fareham Reds (priced at <strong>£6 per 1,000</strong>) to give London a weatherproof, rich red skin.</p>
    </div>

    <div>
      <div class="sec-head">
        <span class="sec-num">01</span>
        <h2 class="sec-title">Geology &amp; The Secret of “Fareham Reds”</h2>
      </div>
      <div class="two-col">
        <div>
          <p class="prose">Most textbooks picture the Industrial Revolution as northern cotton mills and coalmines. Yet Victorian cities could not rise without vast southern clayfields. British Geological Survey mapping (Sheet 316) shows that Fareham and Funtley sat directly on the <strong>Reading Beds</strong>—iron-rich, mottled clays resting against the Portsdown chalk ridge—topped by sandy passage beds of <strong>London Clay</strong> and surface brickearth.</p>
          <p class="prose">Pure stiff London Clay shrank and cracked if fired alone, so Hampshire brickmakers blended in natural sand for silica. When iron-rich Fareham clay burned with ample oxygen in the kiln, it fired to a glowing pinkish-red colour—dense, low-absorbing, and tough enough to resist damp sea winds and smoky London air.</p>
        </div>
        <div>
          <p class="prose">When Royal Engineers officer <strong>Lt.-Col. Henry Scott</strong> inspected William Cawte’s bricks for South Kensington, he praised them as <em>“very heavy and hard... little absorbent, and for beauty of tint unsurpassed by any bricks in the kingdom.”</em> Unlike soft “rubber” bricks carved for window arches, prestige Fareham Reds were prized for sheer exterior toughness.</p>
          <p class="prose">Kiln heat also shaped colour: placing bricks closer to the hottest fireholes inside a Scotch kiln produced dark, dense <strong>“Funtley Blues”</strong> prized for heavy-duty paving. Even as mechanised rollers arrived for railway building, Fareham’s reputation rested on specialist craft—Funtley Brickworks stayed hand-made until <strong>1923</strong>.</p>
        </div>
      </div>
    </div>

    <div>
      <table class="arch-table">
        <thead>
          <tr>
            <th style="width:20%;">Production Stage</th>
            <th style="width:26%;">c. 1780–1850 (Traditional Craft)</th>
            <th style="width:27%;">c. 1850–1900 (Victorian Transition)</th>
            <th style="width:27%;">Verified Hampshire Evidence</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Clay &amp; Moulding</strong></td>
            <td>Winter spade-digging; frost weathering in 7 ft heaps; mule pug mills.</td>
            <td>Crushing rollers &amp; powered pug mills; hand-moulding kept for best facing brick.</td>
            <td>Machine bricks made near Fareham for Netley railway; Funtley stayed hand-made to 1923.</td>
          </tr>
          <tr>
            <td><strong>Clamp Firing</strong></td>
            <td>Open-air stacks of green bricks interleaved with fuel (~8 weeks).</td>
            <td>Kept for cheap urban terraces and on-site gasworks or estate builds.</td>
            <td>5M+ clamp bricks burnt on-site at Hilsea Gasworks (1902–05); Pycroft family kept summer clamps.</td>
          </tr>
          <tr>
            <td><strong>Scotch Kilns</strong></td>
            <td>Open-topped rectangular brick walls with side fireholes (updraught).</td>
            <td>Standard Victorian Hampshire commercial kiln; heat zones varied brick tint.</td>
            <td>Funtley Brickworks fired its Fareham Reds and Funtley Blues in two Scotch kilns.</td>
          </tr>
          <tr>
            <td><strong>Hoffmann Kilns</strong></td>
            <td>Not yet invented.</td>
            <td>Continuous multi-chamber coal firing for year-round mass output.</td>
            <td>Selborne fired 40,000–50,000/week; nearby Bursledon (1897) scaled to 18–20M wire-cut/year.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <footer class="page-foot">
    <span><strong>HistoryStep</strong> &bull; Solent &amp; South Hampshire Regional Local Study</span>
    <span>Page 1 of 4</span>
  </footer>
</section>

<!-- ======================================================================
     PAGE 2: SUPPLY CHAIN, BRICKWORKS DIRECTORY & TALLBOY CHIMNEYS
     ====================================================================== -->
<section class="a4-page" data-page="2">
  <div class="page-main" style="gap:2.3mm;">
    <header class="top-bar">
      <div class="top-brand">HistoryStep &bull; Regional Local Study</div>
      <div class="top-pill">Supply Chain, Landmarks &amp; Tallboy Chimneys</div>
    </header>

    <div>
      <div class="sec-head">
        <span class="sec-num">02</span>
        <h2 class="sec-title">Three-Stage Supply Chain: From Clay Pit to Victorian Skyline</h2>
      </div>
      <div class="pipeline-3">
        <div class="pipe-card">
          <div class="pipe-step">Stage 1 &bull; Fareham &amp; Funtley</div>
          <h3 class="pipe-title">Clay Extraction &amp; Kilns</h3>
          <p class="pipe-text">Commercial brickmaking ran in Fareham for over 250 years. Workers dug mottled Reading Beds beside kilns at Fareham Common, Funtley, and North Hill, weathered clay all winter, and coal-fired bricks and pots from spring to autumn.</p>
        </div>
        <div class="pipe-card">
          <div class="pipe-step">Stage 2 &bull; Creek &amp; LSWR (1841–48)</div>
          <h3 class="pipe-title">Tidal Barges &amp; Steam Rail</h3>
          <p class="pipe-text">Fareham Quay shipped heavy, breakable loads cheaply down tidal Fareham Creek. Steam rail reached Fareham in Nov 1841 and Portsmouth in Sept 1848 via two brick viaducts, while Funtley (SU 562083) added a private rail siding.</p>
        </div>
        <div class="pipe-card">
          <div class="pipe-step">Stage 3 &bull; National &amp; Coastal</div>
          <h3 class="pipe-title">Forts, Hospitals &amp; Roofs</h3>
          <p class="pipe-text">Harbour barges served Portsmouth Dockyard and Portsdown’s 1860s Palmerston forts (Fort Nelson, Fort Fareham £104,557, Fort Widley). Rail served South Kensington and St Thomas’s Hospital; ships reached Weymouth, Shoreham &amp; Guernsey.</p>
        </div>
      </div>
    </div>

    <div>
      <div class="sec-head">
        <span class="sec-num">03</span>
        <h2 class="sec-title">Verified Directory of Fareham &amp; Solent Clayworks</h2>
      </div>
      <table class="arch-table">
        <thead>
          <tr>
            <th style="width:24%;">Brickworks / Pottery</th>
            <th style="width:20%;">Confirmed Dates</th>
            <th style="width:22%;">Verified Proprietors</th>
            <th style="width:34%;">Confirmed Products &amp; Archival Record</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Fareham Common Brickworks</strong><br/>(later Holly Grove)</td>
            <td>Trade directories 1865–1875</td>
            <td><strong>William Cawte</strong> (earlier at Maylings &amp; Furze Hall)</td>
            <td>Confirmed supplier of Fareham Red exterior facing bricks for the Royal Albert Hall (£6 per 1,000).</td>
          </tr>
          <tr>
            <td><strong>Funtley (Fontley) Brickworks</strong><br/>(SU 562083 &amp; SU 565077)</td>
            <td>Mid-19th c. – 1967<br/>(mechanised 1923)</td>
            <td><strong>John Thomas Chappell &amp; Elizabeth Chappell</strong> (<em>London Gazette</em>)</td>
            <td>Two Scotch kilns; Fareham Reds for Portsdown forts &amp; St Thomas’s Hospital; private rail siding &amp; paving “Funtley Blues”.</td>
          </tr>
          <tr>
            <td><strong>North Hill Pottery</strong><br/>(1875 OS: Fareham Pottery)</td>
            <td>Claimed 1804; confirmed 1862 – 1966</td>
            <td><strong>Harris family</strong>; bought 1873 by <strong>John Sandy</strong></td>
            <td>Fareham’s largest pottery; hand-thrown 32-inch “Long Fareham” chimney pots, flower pots, and terracotta.</td>
          </tr>
          <tr>
            <td><strong>Wallington &amp; Fareham Common Potteries</strong></td>
            <td>1850s – late 19th c.</td>
            <td>Local craft yards (individual owners unrecorded)</td>
            <td>Stamped rhubarb forcers &amp; domestic wares; Wallington preserves the largest surviving cluster of local chimney pots.</td>
          </tr>
          <tr>
            <td><strong>Bursledon Brickworks</strong><br/>(Lower Swanwick Comparator)</td>
            <td>Founded 1897 (now The Brickworks Museum)</td>
            <td><strong>Mr Ashby</strong> (later Redland Brick Co.)</td>
            <td>Steam-powered wire-cut red bricks; rail siding &amp; River Hamble barges; scaled to 18–20 million bricks/year.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div>
      <div class="sec-head">
        <span class="sec-num">04</span>
        <h2 class="sec-title">“Long Farehams” &amp; Tallboy Chimneys: Fighting Victorian Coal Smoke</h2>
      </div>
      <div class="two-col" style="align-items:start;">
        <div>
          <p class="prose">Fareham’s clay was so smooth and plastic when wet that wheel-throwers at <strong>North Hill Pottery</strong> (run by the Harris family, then <strong>John Sandy</strong> from 1873) could throw unusually tall terracotta chimney pots without collapsing in the kiln. The classic <strong>“Long Fareham”</strong> pot stood <strong>32 inches (810 mm)</strong> high—just four inches short of a modern 36-inch tallboy—while museum records document a giant <strong>5-foot (1,525 mm)</strong> Fareham tallboy joined in two sections.</p>
          <p class="prose">Every authentic pot carried handcraft clues: a gentle curved taper, a white-slipped rim above a pinched <strong>“pie-crust” frill</strong>, and bold wavy lines scored into wet white slip so people could spot the pattern from the street. In cramped Victorian terraces battered by coastal winds, roof eddies pushed choking coal smoke back down chimneys. Lifting the flue opening high above the ridge drew smoke cleanly upward—turning every Fareham chimney stack into everyday evidence of Victorian coal heating and urban air pollution.</p>
        </div>
        <div class="plate-grid-2" style="gap:2.4mm;">
          <figure class="plate-card" style="margin:0;">
            <img class="plate-img tall-focus" src="${imgPots}" alt="Red-brick chimney stack topped with paired terracotta Fareham chimney pots" />
            <figcaption class="plate-cap"><strong>Plate 3: Terracotta Pots.</strong> Tapered red-clay chimney pots raised smoke exits clear of roof eddies.</figcaption>
          </figure>
          <figure class="plate-card" style="margin:0;">
            <img class="plate-img tall-focus" src="${imgKnowle}" alt="Knowle Village Chapel built in handmade Fareham Red brick" />
            <figcaption class="plate-cap"><strong>Plate 4: Knowle Chapel.</strong> Warm handmade Fareham Red brick on the former County Asylum chapel.</figcaption>
          </figure>
        </div>
      </div>
    </div>

    <div class="callout-box" style="padding:2mm 3mm;">
      <div class="callout-label">How Far Did Fareham Pots Travel? &bull; Coastal Trade Reach (Alan H. J. Green, 2009)</div>
      <p class="callout-body">Cheap shipping down Fareham Creek let Fareham beat rivals even inside clay-rich Sussex. Surviving pots still crown roofs in Portsmouth, Winchester, Romsey, <strong>Salisbury (39 miles inland)</strong>, <strong>Shoreham (43 miles east)</strong>, <strong>Weymouth (80 miles west)</strong>, Ryde and Shanklin on the Isle of Wight, and across the Channel in <strong>Guernsey</strong>—with so many surviving in Chichester that locals nicknamed them “Chichester pots.”</p>
    </div>

    <div class="stat-strip">
      <div class="stat-box">
        <div class="stat-num">1,000 / day</div>
        <div class="stat-lbl">Hand moulder’s daily quota for full pay (Isle of Wight / Hants)</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">12k–15k / day</div>
        <div class="stat-lbl">Output of a single Victorian brickmaking machine</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">£6 / 1,000</div>
        <div class="stat-lbl">Price of William Cawte’s rich pink bricks for South Kensington</div>
      </div>
      <div class="stat-box">
        <div class="stat-num">700 Million</div>
        <div class="stat-lbl">London’s yearly brick appetite by 1879 (<em>The Builder</em>)</div>
      </div>
    </div>
  </div>

  <footer class="page-foot">
    <span><strong>HistoryStep</strong> &bull; Craft quality vs mass tonnage: Fareham thrived on specialist facing brick &amp; coastal pottery</span>
    <span>Page 2 of 4</span>
  </footer>
</section>

<!-- ======================================================================
     PAGE 3: HUMAN LIVES IN THE CLAY PITS & PRIMARY SOURCE ARCHIVE
     ====================================================================== -->
<section class="a4-page" data-page="3">
  <div class="page-main">
    <header class="top-bar">
      <div class="top-brand">HistoryStep &bull; Regional Local Study</div>
      <div class="top-pill">Working Lives, 1871 Reform &amp; Primary Sources</div>
    </header>

    <div>
      <div class="sec-head">
        <span class="sec-num">05</span>
        <h2 class="sec-title">Inside the Clay Pits: Seasons, Children &amp; The 1871 Law</h2>
      </div>
      <div class="two-col-asym">
        <div>
          <p class="prose">Unlike indoor northern cotton mills, brickfields obeyed the British weather. From <strong>October to March</strong>, diggers strapped iron plates beneath their boot insteps to drive spades into heavy clay, barrowing it into 7-foot heaps so winter frost broke the clods apart. Rain or hard freeze meant instant unpaid stoppages. From <strong>April to October</strong>, piece-work teams (the <em>stool</em>) raced to mould 1,000 bricks per day, haul green bricks to drying floors, and stoke blistering all-night kilns.</p>
          <p class="prose">Factory Acts began regulating cotton mills from 1802, yet small southern brickyards slipped through a huge loophole: the 1867 Acts exempted workplaces with <strong>fewer than 50 workers</strong>. In July 1871, reformer <strong>George Smith</strong> shocked the House of Lords with evidence of nine-year-olds carrying <strong>40–43 lb</strong> of wet clay on their heads for 13 hours a day. Parliament swiftly passed the <strong>Factory and Workshop Act 1871</strong>, banning <strong>girls under 16</strong> and <strong>boys under 10</strong> from brick and tile yards.</p>
          <p class="prose">Local records reveal both enterprise and hardship: the <em>London Gazette</em> names <strong>Elizabeth Chappell</strong> as co-owner of Funtley Brickworks alongside John Thomas Chappell, while the <strong>1881 Census</strong> records an Alverstoke-born <em>“Brickmaker”</em> inside <strong>Fareham Union Workhouse</strong>—a reminder that injury, old age, or winter layoffs could push skilled clay hands into poverty.</p>
        </div>
        <figure class="plate-card" style="margin:0;">
          <img class="plate-img wide-sm" src="${imgBursledon}" alt="Slatted timber drying room and Victorian brick press inside Bursledon Brickworks" />
          <figcaption class="plate-cap"><strong>Plate 5: Bursledon Drying Room (1897).</strong> Just west of Fareham, this Grade II* steam brickworks preserves the slatted wooden drying floors where green bricks hardened before firing—and an early hand-wheeled brick press.</figcaption>
        </figure>
      </div>
    </div>

    <div>
      <div class="sec-head">
        <span class="sec-num">06</span>
        <h2 class="sec-title">Primary Source Archive: Five Verbatim Victorian Voices</h2>
      </div>
      <div class="src-grid">
        <article class="src-card">
          <div>
            <div class="src-meta">Source A &bull; Architectural Appraisal (c. 1867–1871)</div>
            <p class="src-quote">“very heavy and hard, having... a metallic looking and slightly conchoidal fracture, are little absorbent, and are for beauty of tint unsurpassed by any bricks in the kingdom.”</p>
          </div>
          <div class="src-cite">Lt.-Col. Henry Y. D. Scott, Royal Engineers, assessing William Cawte’s Fareham bricks for the Royal Albert Hall (<em>Survey of London</em>, Vol. 38, pp. 177–195).</div>
          <div class="src-q"><strong>Quick Check:</strong> Why did an engineer building a monument in smoky London care equally about “little absorbent” toughness and “beauty of tint”?</div>
        </article>

        <article class="src-card">
          <div>
            <div class="src-meta">Source B &bull; House of Lords Evidence (11 July 1871)</div>
            <p class="src-quote">“When seven years of age I was employed in making bricks. At nine years of age my employment consisted in continually carrying about 40 lb of clay upon my head from the clay heap to the table... This labour had to be performed, almost without intermission, for 13 hours daily. Sometimes my labours were increased by my having to work all night at the kilns.”</p>
          </div>
          <div class="src-cite">Testimony of brickyard reformer George Smith, quoted in <em>Hansard</em>, HL Deb 11 July 1871, col. 1407 (UK Parliament).</div>
          <div class="src-q"><strong>Quick Check:</strong> How does Smith combine personal memory with exact numbers to pressure Parliament into passing the 1871 Factory Act?</div>
        </article>

        <article class="src-card">
          <div>
            <div class="src-meta">Source C &bull; Hampshire Geologist’s Survey (c. 1885–1899)</div>
            <p class="src-quote">“This upper passage bed is also worked for brick and tile making at Fareham. The stiff London clay mixed with sand was used near Fareham for the manufacture of bricks by machinery, during the construction of the Netley railway. It was also dug at the Funtley brick and tile works which are now closed, and it has been used for brickmaking by convicts.”</p>
          </div>
          <div class="src-cite">T. W. Shore, <em>Papers and Proceedings of the Hampshire Field Club</em>, Vol. 1, Part 4 (1885–1899).</div>
          <div class="src-q"><strong>Quick Check:</strong> What three completely different kinds of Victorian brickmaking appear in this single passage?</div>
        </article>

        <article class="src-card">
          <div>
            <div class="src-meta">Source D &bull; County Survey &amp; Rival Advert (Late 19th c.)</div>
            <p class="src-quote">“Brick-making, which has been carried on in Fareham for at least two and a half centuries, is still a flourishing industry—‘Fareham Reds’ being well-known throughout the south of England.”</p>
          </div>
          <div class="src-cite"><em>Victoria County History of Hampshire</em>, Vol. 3, pp. 209–216. Compare a rival Hampshire yard’s railway advert promising: <em>“RED BRICKS of superior quality, equal to the celebrated Fareham Bricks, put on rail.”</em></div>
          <div class="src-q"><strong>Quick Check:</strong> What does a rival brickyard copying Fareham’s name in a railway advert reveal about Fareham’s national reputation?</div>
        </article>

        <article class="src-card full-span">
          <div>
            <div class="src-meta">Source E &bull; Military Inspection of Fort Fareham (1869 Defence Committee Report)</div>
            <p class="src-quote">“... skilfully constructed as regards stability and permanency and when completed according to the approved plans will be suited to the requirements of modern armaments, and when its ditch was filled with water would afford a fair amount of resistance to any attack to which it may be exposed.”</p>
          </div>
          <div class="src-cite">Report of the 1869 Defence Committee on Fort Fareham (built 1861–1868 at a verified cost of £104,557 as part of Palmerston’s ring of brick-and-flint fortresses guarding Portsmouth Harbour).</div>
          <div class="src-q"><strong>Quick Check:</strong> Why might Victorian taxpayers have mocked these fortresses as “Palmerston’s Follies”, whereas Royal Engineers stressed “stability and permanency”?</div>
        </article>
      </div>
    </div>
  </div>

  <footer class="page-foot">
    <span><strong>HistoryStep</strong> &bull; All extracts reproduced verbatim from published archival and Parliamentary records</span>
    <span>Page 3 of 4</span>
  </footer>
</section>

<!-- ======================================================================
     PAGE 4: DOORSTEP FIELDWORK TRAIL, HISTORIAN'S VERDICT & PROVENANCE
     ====================================================================== -->
<section class="a4-page" data-page="4">
  <div class="page-main">
    <header class="top-bar">
      <div class="top-brand">HistoryStep &bull; Regional Local Study</div>
      <div class="top-pill">Doorstep Fieldwork Trail &amp; Historian’s Verdict</div>
    </header>

    <div>
      <div class="sec-head">
        <span class="sec-num">07</span>
        <h2 class="sec-title">History on Your Doorstep: Surviving Landscape Clues</h2>
      </div>
      <div class="two-col-leftplate">
        <figure class="plate-card" style="margin:0;">
          <img class="plate-img trail-plate" src="${imgClayPit}" alt="Flooded former Victorian brickmaking clay pit now reclaimed as a Hampshire woodland wildlife reserve" />
          <figcaption class="plate-cap"><strong>Plate 6: Reclaimed Clay Pit.</strong> Deep Victorian brickearth hollows flooded once pumps stopped—leaving quiet lakes and wildlife reserves across Hampshire.</figcaption>
        </figure>
        <div class="trail-grid">
          <div class="trail-item">
            <strong>1. 1848 Creek Viaducts</strong>
            <span>Inspect the 17-arch Quay Street and 16-arch Cams Hill red-brick railway viaducts spanning Fareham Creek.</span>
          </div>
          <div class="trail-item">
            <strong>2. Wallington &amp; Wickham Road Roofs</strong>
            <span>Look up for tall tapered terracotta chimney pots with white-slip bands—Wallington holds Fareham’s biggest cluster.</span>
          </div>
          <div class="trail-item">
            <strong>3. Funtley Lake &amp; The Miner’s Arms</strong>
            <span>Funtley Brickworks’ former clay quarry survives as a fishing lake beside a pub named after local extractive workers.</span>
          </div>
          <div class="trail-item">
            <strong>4. Street-Name Fossils</strong>
            <span>Housing estates replaced the kilns, yet <em>Kiln Road</em>, <em>Redlands Lane</em>, <em>Potters Avenue</em>, <em>Kiln Acre</em>, and <em>The Potteries</em> survive.</span>
          </div>
          <div class="trail-item">
            <strong>5. Fort Nelson (Portsdown Hill)</strong>
            <span>Grade I Palmerston fort (free Royal Armouries museum, PO17 6AN) displaying 1860s brick-and-flint defences.</span>
          </div>
          <div class="trail-item">
            <strong>6. The Brickworks Museum (Bursledon)</strong>
            <span>Lower Swanwick (SO31 7HB): the UK’s only surviving Grade II* Victorian steam brickworks. <em>(Note: Westbury Manor closed Nov 2024; Fareham local history folders moved to Fareham Shopping Centre in Jan 2025.)</em></span>
          </div>
        </div>
      </div>
    </div>

    <div class="verdict-panel">
      <div class="sec-head" style="margin-bottom:1.6mm;">
        <span class="sec-num">08</span>
        <h2 class="sec-title">KS3 Historian’s Verdict: Weighing Hidden Southern Industry</h2>
      </div>
      <p class="verdict-q">“Hidden southern clay pits like Fareham’s were just as essential to Britain’s Industrial Revolution as famous northern cotton mills.” How far do you agree?</p>
      <div class="weigh-grid">
        <div class="weigh-col">
          <h4>Evidence Supporting the Claim</h4>
          <ul>
            <li>Victorian towns could not grow without brickfields—London alone needed ~700 million bricks a year by 1879.</li>
            <li>Fareham supplied Royal Albert Hall facing bricks, St Thomas’s Hospital, 1848 viaducts, Portsdown’s Palmerston forts, and smoke-lifting chimneys.</li>
            <li>Brickfields shared harsh child labour (9-year-olds hauling 40–43 lb clay) yet waited until 1871 for legal protection.</li>
          </ul>
        </div>
        <div class="weigh-col">
          <h4>Evidence Challenging the Claim</h4>
          <ul>
            <li>Northern mills pioneered steam mechanisation, year-round factory discipline, and huge global textile exports.</li>
            <li>Fareham yards stayed modest, seasonal, and hand-moulded—Funtley did not mechanise until 1923.</li>
            <li>Cawte’s Fareham Reds were prestige facing bricks (£6/1,000), small in volume beside East Kent or Fletton giants.</li>
          </ul>
        </div>
      </div>
      <div class="ruled-prompt">Write a balanced 4–6 sentence verdict using at least two specific facts from this pack (e.g. <em>William Cawte</em>, <em>Reading Beds</em>, <em>1848 viaducts</em>, <em>Long Fareham pots</em>, or the <em>Factory and Workshop Act 1871</em>):</div>
      <div class="ruled-lines">
        <div class="ruled-line"></div>
        <div class="ruled-line"></div>
        <div class="ruled-line"></div>
        <div class="ruled-line"></div>
        <div class="ruled-line"></div>
        <div class="ruled-line"></div>
        <div class="ruled-line"></div>
        <div class="ruled-line"></div>
        <div class="ruled-line"></div>
      </div>
      <p style="margin:2mm 0 0 0;font-size:7.2pt;color:#7c2d12;font-weight:700;">Class Discussion: Why do history textbooks usually spotlight northern cotton mills while overlooking rural trades like brickmaking that literally built Victorian cities?</p>
    </div>

    <div class="prov-box">
      <strong>Archival Grounding &amp; Image Provenance (100% Commercial Cleared):</strong>
      Text grounded in BGS 1:50,000 Sheet 316 (Hopson &amp; Woods, 1999); <em>Survey of London</em> Vol. 38 (1975); <em>Victoria County History of Hampshire</em> Vol. 3; W. C. F. White, <em>Proc. Hants Field Club</em> Vol. 28 (1971); T. W. Shore (1885–99); Alan H. J. Green, <em>HIAS Journal</em> (2009); and <em>Hansard</em> HL Deb 11 July 1871.
      <strong>Plates:</strong> (1) Royal Albert Hall — Jongleur100, Public Domain (Wikimedia Commons); (2) Fareham Railway Viaduct — Colin Babb, CC BY-SA 2.0 (Geograph); (3) Terracotta Chimney Pots — HistoryStep Fieldwork Archive; (4) Knowle Chapel — Ukexposed, Public Domain (Wikimedia Commons); (5) Bursledon Drying Room — Richard Dorrell, CC BY-SA 2.0 (Geograph); (6) Clay Pit Reserve — Hugh Venables, CC BY-SA 2.0 (Geograph).
    </div>
  </div>

  <footer class="page-foot">
    <span><strong>HistoryStep</strong> &bull; Licensed for classroom reproduction &bull; Solent &amp; South Hampshire Pack</span>
    <span>Page 4 of 4</span>
  </footer>
</section>

</body>
</html>`;
}

async function main() {
  const screenshotArg = process.argv.find((a) => a.startsWith('--screenshots='));
  const screenshotDir = screenshotArg ? screenshotArg.slice('--screenshots='.length) : '';

  const html = buildDocumentHtml();
  const chromeCandidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  const executablePath = chromeCandidates.find((p) => fs.existsSync(p));

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);

    const budget = await page.evaluate(() => {
      const pages = Array.from(document.querySelectorAll('.a4-page'));
      return pages.map((el, idx) => {
        const overflow = Math.max(0, Math.ceil(el.scrollHeight - el.clientHeight));
        const main = el.querySelector('.page-main');
        const foot = el.querySelector('.page-foot');
        const lastChild = main?.lastElementChild;
        let gapPx = 0;
        if (lastChild && foot) {
          gapPx = Math.round(foot.getBoundingClientRect().top - lastChild.getBoundingClientRect().bottom);
        }
        const utilPct = Math.min(100, Math.round(((el.clientHeight - Math.max(0, gapPx)) / el.clientHeight) * 100));
        return { page: idx + 1, overflow, gapPx, utilPct };
      });
    });

    console.log('PAGE BUDGET AUDIT:');
    let failedOverflow = false;
    for (const b of budget) {
      const bad = b.overflow > 0 || b.gapPx < 6;
      const flag = bad ? '❌ OVERFLOW/COLLISION' : '✅ OPTIMAL';
      console.log(`  Page ${b.page}: overflow=${b.overflow}px | footerGap=${b.gapPx}px | util=${b.utilPct}% ${flag}`);
      if (bad) failedOverflow = true;
    }

    if (screenshotDir) {
      fs.mkdirSync(screenshotDir, { recursive: true });
      const pageHandles = await page.$$('.a4-page');
      for (let i = 0; i < pageHandles.length; i++) {
        const outPng = path.join(screenshotDir, `fareham_brick_pdf_p${i + 1}.png`);
        await pageHandles[i].screenshot({ path: outPng });
      }
      console.log(`Saved ${pageHandles.length} page screenshots to ${screenshotDir}`);
    }

    fs.mkdirSync(path.dirname(OUT_PDF), { recursive: true });
    const pdfBuf = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
    });
    fs.writeFileSync(OUT_PDF, pdfBuf);

    const pdfDoc = await PDFDocument.load(pdfBuf);
    const numPages = pdfDoc.getPageCount();
    console.log(`PDF WRITTEN: ${OUT_PDF} (${(pdfBuf.length / 1024).toFixed(1)} KB, ${numPages} pages)`);

    if (failedOverflow) {
      throw new Error('Overflow gate failed: one or more pages overflowed 0px!');
    }
    if (numPages !== 4) {
      throw new Error(`Physical page count gate failed: expected 4 pages, got ${numPages}!`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
