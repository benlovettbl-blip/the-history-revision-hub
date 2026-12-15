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
 *   - 100% institutional neutrality ("HistoryStep" + dynamic ?school= target)
 *   - Cloudflare Pages < 25 MiB asset cap
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const QRCode = require('qrcode');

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

function embedLocalFontDataUri(fileName) {
  const full = path.join(ROOT, 'public', 'fonts', fileName);
  if (!fs.existsSync(full)) return '';
  return `data:font/woff2;base64,${fs.readFileSync(full).toString('base64')}`;
}

function buildPublisherFontFacesCss() {
  const specs = [
    { family: 'Cinzel', weight: '600 900', style: 'normal', file: 'cinzel-normal-latin-Vu7gt79mT7.woff2' },
    { family: 'Playfair Display', weight: '400 900', style: 'normal', file: 'playfair-display-normal-latin-anPXDTzYgA.woff2' },
    { family: 'Playfair Display', weight: '400 900', style: 'italic', file: 'playfair-display-italic-latin-PXDTnogkk7.woff2' },
    { family: 'Lora', weight: '400 700', style: 'normal', file: 'lora-normal-latin-_JOuMwr7Iw.woff2' },
    { family: 'Lora', weight: '400 700', style: 'italic', file: 'lora-italic-latin-OuMw_LIftL.woff2' },
    { family: 'Inter', weight: '400 900', style: 'normal', file: 'inter-normal-latin-50SjIa1ZL7.woff2' },
  ];
  return specs
    .map((s) => {
      const uri = embedLocalFontDataUri(s.file);
      if (!uri) return '';
      return `@font-face { font-family: '${s.family}'; font-style: ${s.style}; font-weight: ${s.weight}; font-display: swap; src: url('${uri}') format('woff2'); }`;
    })
    .filter(Boolean)
    .join('\n  ');
}

const PUBLISHER_COVER_CONFIG = {
  aqa_he_elizabeth_2027_spanish_armada: {
    courseLabel: 'AQA GCSE History (8145) · Paper 2B: Elizabethan England, c1568–1603',
    displayTitle: 'The Spanish Armada',
    subtitle: '2027 Historic Environment Study & 16-Mark Exam Pack',
    placeDate: 'English Channel & North Sea · July–September 1588',
    accent: '#4a154b',
    accentSoft: '#faf5ff',
    coverImage: '/images/aqa_elizabethan_england/l12_banner_spanish_armada.jpg',
    coverPos: 'center 45%',
    coverCaption: 'Sixteenth-century naval painting of the Spanish Armada in the English Channel, 1588 (Public Domain).',
  },
  aqa_he_elizabeth_2028_kenilworth_castle: {
    courseLabel: 'AQA GCSE History (8145) · Paper 2B: Elizabethan England, c1568–1603',
    displayTitle: 'Kenilworth Castle',
    subtitle: '2028 Historic Environment Study & 16-Mark Exam Pack',
    placeDate: 'Warwickshire · 1563–1575 Royal Progress',
    accent: '#4a154b',
    accentSoft: '#faf5ff',
    coverImage: '/images/aqa_elizabethan_england/he_2028_kenilworth_leicesters_building.jpg',
    coverPos: 'center 18%',
    coverCaption: 'Leicester’s Building, Kenilworth Castle: warm red Warwickshire sandstone pierced by Elizabethan bay windows (CC BY-SA).',
  },
  aqa_he_elizabeth_2029_burghleys_almshouses: {
    courseLabel: 'AQA GCSE History (8145) · Paper 2B: Elizabethan England, c1568–1603',
    displayTitle: 'Lord Burghley’s Almshouses',
    subtitle: '2029 Historic Environment Study & 16-Mark Exam Pack',
    placeDate: 'Stamford, Lincolnshire · Founded 1597',
    accent: '#4a154b',
    accentSoft: '#faf5ff',
    coverImage: '/images/aqa_elizabethan_england/he_2029_burghleys_almshouses_exterior.jpg',
    coverPos: 'center 40%',
    coverCaption: 'Lord Burghley’s Hospital beside Stamford Bridge: Barnack limestone range and six tall stone chimneys, 1597 (CC BY-SA 4.0).',
  },
  aqa_he_norman_2027_battle_of_hastings: {
    courseLabel: 'AQA GCSE History (8145) · Paper 2B: Norman England, c1066–c1100',
    displayTitle: 'The Battle of Hastings',
    subtitle: '2027 Historic Environment Study & 16-Mark Exam Pack',
    placeDate: 'Senlac Ridge, Sussex · 14 October 1066',
    accent: '#1a365d',
    accentSoft: '#f0f5fa',
    coverImage: '/images/aqa_norman_england/l02_bayeux_infantry_cavalry.jpg',
    coverPos: 'center 45%',
    coverCaption: 'The Bayeux Tapestry (c1077): Anglo-Saxon housecarls in the shieldwall meeting charging Norman cavalry (Public Domain).',
  },
  aqa_he_norman_2028_white_tower: {
    courseLabel: 'AQA GCSE History (8145) · Paper 2B: Norman England, c1066–c1100',
    displayTitle: 'The White Tower',
    subtitle: '2028 Historic Environment Study & 16-Mark Exam Pack',
    placeDate: 'Tower of London · Begun c1078',
    accent: '#1a365d',
    accentSoft: '#f0f5fa',
    coverImage: '/images/aqa_norman_england/he_2028_white_tower_thames.jpg',
    coverPos: 'center 28%',
    coverCaption: 'The White Tower rising above London’s riverside defences beside the River Thames, begun c1078 (CC BY-SA).',
  },
  aqa_he_norman_2029_castle_acre_priory: {
    courseLabel: 'AQA GCSE History (8145) · Paper 2B: Norman England, c1066–c1100',
    displayTitle: 'Castle Acre Priory',
    subtitle: '2029 Historic Environment Study & 16-Mark Exam Pack',
    placeDate: 'River Nar Valley, Norfolk · Founded c1089',
    accent: '#1a365d',
    accentSoft: '#f0f5fa',
    coverImage: '/images/aqa_norman_england/he_2029_castle_acre_west_front.jpg',
    coverPos: 'center 45%',
    coverCaption: 'Castle Acre Priory, Norfolk: pale Barnack limestone Romanesque West Front and Prior’s Lodging (CC BY 3.0).',
  },
};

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

async function generateBookletHtml(site) {
  const unitId = site.unitId || 'aqa_elizabethan_england';
  const siteId = site.siteId || 'aqa_he_site';
  const siteTitle = site.siteName || 'AQA Historic Environment Site';
  const examYear = site.examYear || '2027';
  const paperCode = site.paperCode || 'AQA 8145/2B • Question 4 (16 Marks)';
  const coverCfg = PUBLISHER_COVER_CONFIG[siteId] || {
    courseLabel: `AQA GCSE History (8145) · ${unitId === 'aqa_norman_england' ? 'Norman England, c1066–c1100' : 'Elizabethan England, c1568–1603'}`,
    displayTitle: siteTitle,
    subtitle: `${examYear} Historic Environment Study & 16-Mark Exam Pack`,
    placeDate: paperCode,
    accent: unitId === 'aqa_norman_england' ? '#1a365d' : '#4a154b',
    accentSoft: unitId === 'aqa_norman_england' ? '#f0f5fa' : '#faf5ff',
    coverImage: site.visual?.imageUrl || site.phases?.[0]?.imageUrl || '',
    coverPos: 'center center',
    coverCaption: site.visual?.caption || `${siteTitle} — Specified AQA Historic Environment (${examYear})`,
  };
  const studioDeepLink = `https://historystep.co.uk/?unit=${encodeURIComponent(unitId)}&lesson=lesson_13&site=${encodeURIComponent(examYear)}`;
  const qrDataUri = await QRCode.toDataURL(studioDeepLink, {
    width: 240,
    margin: 0,
    color: { dark: '#0b0f19', light: '#ffffff' },
  });
  const coverPlateImg = resolveLocalImageDataUri(coverCfg.coverImage);
  const heroImg = resolveLocalImageDataUri(
    site.visual?.imageUrl || site.phases?.[0]?.imageUrl || ''
  );
  const fontFacesCss = buildPublisherFontFacesCss();
  const titleFontPt = coverCfg.displayTitle.length > 22 ? 27 : 31;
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
<title>${esc(siteTitle)} (${esc(examYear)}) — AQA Historic Environment Site Booklet | HistoryStep</title>
<style>
  ${fontFacesCss}
  :root {
    --accent: ${coverCfg.accent};
    --accent-soft: ${coverCfg.accentSoft};
    --gold: #b08d3c;
  }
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

  /* Page 1: HistoryStep Museum-Publisher Book-Jacket Cover */
  .cover-page {
    padding: 0;
    background: #ffffff;
  }
  .cv-mast {
    background: var(--accent);
    color: #ffffff;
    padding: 6.5mm 14mm 5.2mm 14mm;
    border-bottom: 1.6mm solid var(--gold);
    flex-shrink: 0;
  }
  .cv-mast-in {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 6mm;
  }
  .cv-brand {
    font-family: 'Cinzel', Georgia, serif;
    font-weight: 700;
    font-size: 11.5pt;
    letter-spacing: 3.2px;
  }
  .cv-series {
    font-size: 7.8pt;
    font-weight: 700;
    letter-spacing: 1.8px;
    text-transform: uppercase;
    color: #f3e6c4;
    text-align: right;
  }
  .cv-body {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    padding: 6mm 14mm 0 14mm;
  }
  .cv-top {
    flex-shrink: 0;
  }
  .cv-eyebrow {
    font-size: 7.9pt;
    font-weight: 800;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 1.8mm;
  }
  .cv-title {
    margin: 0;
    font-family: 'Playfair Display', Georgia, serif;
    font-weight: 800;
    font-size: ${titleFontPt}pt;
    line-height: 1.06;
    color: #0b0f19;
    letter-spacing: -0.3px;
  }
  .cv-sub {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 1.5mm 4.5mm;
    margin: 2.2mm 0 0 0;
  }
  .cv-subtitle {
    font-family: 'Lora', Georgia, serif;
    font-style: italic;
    font-weight: 600;
    font-size: 11.5pt;
    color: var(--accent);
  }
  .cv-placedate {
    font-size: 8.4pt;
    font-weight: 600;
    color: #4b5563;
  }
  .cv-plate {
    flex: 0 0 auto;
    display: flex;
    flex-direction: column;
    margin: 4.5mm -14mm 0 -14mm;
  }
  .cv-mat {
    background: #14110d;
    padding: 4.5mm 14mm;
    border-top: 0.7mm solid var(--gold);
    border-bottom: 0.7mm solid var(--gold);
  }
  .cv-frame {
    border: 0.45mm solid rgba(176, 141, 60, 0.88);
    padding: 1.2mm;
    width: 100%;
    height: 82mm;
    overflow: hidden;
    background: #1c1917;
  }
  .cv-frame img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .cv-plate figcaption {
    font-family: 'Lora', Georgia, serif;
    font-style: italic;
    font-size: 8.4pt;
    line-height: 1.38;
    color: #374151;
    margin-top: 2mm;
    padding: 0 14mm;
  }
  .cv-enq {
    flex-shrink: 0;
    margin-top: 4mm;
    background: linear-gradient(90deg, var(--accent-soft) 0%, #fcfbf8 100%);
    border-left: 1.8mm solid var(--accent);
    border-top: 0.5pt solid var(--gold);
    border-bottom: 0.5pt solid var(--gold);
    border-radius: 0 1.4mm 1.4mm 0;
    padding: 3mm 4.5mm;
  }
  .cv-enq-k {
    display: block;
    font-size: 7.8pt;
    font-weight: 800;
    letter-spacing: 1.7px;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 1.2mm;
  }
  .cv-enq p {
    margin: 0;
    font-size: 8.8pt;
    line-height: 1.44;
    color: #111827;
  }
  .cv-toc-wrap {
    flex-shrink: 0;
    margin-top: 4mm;
  }
  .cv-toc-k {
    font-size: 7.4pt;
    font-weight: 800;
    letter-spacing: 1.6px;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 1.6mm;
  }
  .cv-toc-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.4mm 6mm;
  }
  .cv-toc-row {
    display: flex;
    align-items: baseline;
    gap: 2mm;
    font-size: 8.4pt;
    line-height: 1.32;
    color: #1f2937;
    border-bottom: 0.5pt dotted #cbd5e1;
    padding-bottom: 1mm;
  }
  .cv-toc-row b {
    color: var(--accent);
    font-weight: 800;
    min-width: 5.5mm;
  }
  .cv-toc-row i {
    margin-left: auto;
    font-style: normal;
    font-size: 7.4pt;
    font-weight: 700;
    color: #6b7280;
  }
  .cv-stats {
    flex-shrink: 0;
    margin-top: 4mm;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    border-top: 0.6pt solid #d1d5db;
    border-bottom: 0.6pt solid #d1d5db;
  }
  .cv-stat {
    padding: 2.3mm 2.5mm;
    border-right: 0.6pt solid #e5e7eb;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .cv-stat:last-child {
    border-right: 0;
  }
  .cv-stat b {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 14.5pt;
    font-weight: 800;
    color: var(--accent);
    line-height: 1.05;
  }
  .cv-stat span {
    font-size: 7.1pt;
    font-weight: 700;
    color: #4b5563;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    margin-top: 0.9mm;
  }
  .cv-name {
    flex-shrink: 0;
    margin-top: auto;
    display: grid;
    grid-template-columns: 2fr 1.1fr 1.1fr;
    gap: 5mm;
    padding: 4.5mm 0 4.5mm 0;
  }
  .cv-field {
    display: flex;
    align-items: flex-end;
    gap: 2mm;
    font-size: 8.8pt;
    font-weight: 700;
    color: #1f2937;
  }
  .cv-field .line {
    flex: 1;
    border-bottom: 0.9pt solid #111827;
    height: 5.5mm;
    min-width: 0;
  }
  .cv-foot {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 4.5mm;
    padding: 3.6mm 14mm 5.2mm 14mm;
    border-top: 0.6pt solid #d1d5db;
    background: #fcfbf9;
  }
  .cv-qr {
    width: 18.5mm;
    height: 18.5mm;
    flex-shrink: 0;
    border: 0.5pt solid #d1d5db;
    padding: 0.8mm;
    background: #ffffff;
  }
  .cv-qr img {
    width: 100%;
    height: 100%;
    display: block;
  }
  .cv-foot-txt {
    flex: 1;
  }
  .cv-issued {
    font-size: 8.6pt;
    font-weight: 700;
    color: #111827;
  }
  .school-brand-target {
    font-weight: 800;
    color: var(--accent);
  }
  .cv-url {
    font-size: 7.6pt;
    color: #4b5563;
    margin-top: 0.8mm;
    line-height: 1.35;
  }
  .cv-ed {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 1.4px;
    color: var(--gold);
    white-space: nowrap;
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
    padding: 2.4mm 3mm;
    margin-top: 2.2mm;
    font-size: 7.9pt;
    line-height: 1.38;
  }
  .trap-print-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.5mm;
    margin-top: 2.2mm;
  }
  .trap-print-col {
    border: 0.9pt solid #000000;
    padding: 2.2mm 2.6mm;
    font-size: 7.7pt;
    line-height: 1.34;
  }
  .trap-print-col.is-upgrade {
    border-width: 1.3pt;
    background: #f8fafc;
  }
</style>
</head>
<body>

  <!-- PAGE 1: HISTORYSTEP MUSEUM-PUBLISHER BOOK-JACKET COVER -->
  <section class="a4-page cover-page" data-department-name="The History Department">
    <div class="cv-mast">
      <div class="cv-mast-in">
        <div class="cv-brand">HISTORYSTEP</div>
        <div class="cv-series">AQA ${esc(examYear)} EXAM EDITION &middot; PAPER 2B</div>
      </div>
    </div>

    <div class="cv-body">
      <div class="cv-top">
        <div class="cv-eyebrow">${esc(coverCfg.courseLabel)}</div>
        <h1 class="cv-title">${esc(coverCfg.displayTitle)}</h1>
        <div class="cv-sub">
          <span class="cv-subtitle">${esc(coverCfg.subtitle)}</span>
          <span class="cv-placedate">&bull; ${esc(coverCfg.placeDate)}</span>
        </div>
      </div>

      <figure class="cv-plate">
        <div class="cv-mat">
          <div class="cv-frame">
            ${
              coverPlateImg
                ? `<img src="${coverPlateImg}" alt="${esc(coverCfg.displayTitle)}" style="object-position:${esc(coverCfg.coverPos || 'center center')};" />`
                : `<div style="height:100%;display:flex;align-items:center;justify-content:center;color:#f3e6c4;font-weight:700;">Archival Site Plate: ${esc(coverCfg.displayTitle)}</div>`
            }
          </div>
        </div>
        <figcaption>${esc(coverCfg.coverCaption)}</figcaption>
      </figure>

      <div class="cv-enq">
        <span class="cv-enq-k">Question 4 Strategy &middot; Beat the Tour-Guide Trap</span>
        <p>
          Describing physical details alone caps answers in Level 1&ndash;2. To hit <strong>Level 4 (13&ndash;16 marks)</strong>, link every feature of <em>${esc(coverCfg.displayTitle)}</em> directly to wider period themes
          ${unitId === 'aqa_norman_england' ? '(conquest &amp; control, feudalism, law, or Church reform)' : '(court politics, religion, wealth, poverty, or defence)'}, weigh the named factor against two alternatives, and write a sustained verdict.
        </p>
      </div>

      <div class="cv-toc-wrap">
        <div class="cv-toc-k">Inside This 8-Page Study &amp; Exam Booklet</div>
        <div class="cv-toc-grid">
          <div class="cv-toc-row"><b>01</b><span>Visual Site Evidence &amp; Key</span><i>p. 2</i></div>
          <div class="cv-toc-row"><b>05</b><span>Timed 16-Mark Q4 Writing Sheet</span><i>p. 6</i></div>
          <div class="cv-toc-row"><b>02</b><span>The 5-Lens AQA Spec Matrix</span><i>p. 3</i></div>
          <div class="cv-toc-row"><b>06</b><span>Alternative Exam Angles &amp; Check</span><i>p. 7</i></div>
          <div class="cv-toc-row"><b>03</b><span>Feature &rarr; Big Picture Drill</span><i>p. 4</i></div>
          <div class="cv-toc-row"><b>07</b><span>Mark Scheme &amp; L2&rarr;L4 Upgrade</span><i>p. 8</i></div>
          <div class="cv-toc-row"><b>04</b><span>Q4 Planning Grid &amp; Opening</span><i>p. 5</i></div>
          <div class="cv-toc-row"><b>08</b><span>British Historian Audio Guide</span><i>QR</i></div>
        </div>
      </div>

      <div class="cv-stats">
        <div class="cv-stat"><b>16 Marks</b><span>Paper 2B Q4 (0 SPaG)</span></div>
        <div class="cv-stat"><b>10%</b><span>Of Total GCSE</span></div>
        <div class="cv-stat"><b>All 7</b><span>AQA Spec Criteria</span></div>
        <div class="cv-stat"><b>8 Pages</b><span>Print + Audio Guide</span></div>
      </div>

      <div class="cv-name">
        <div class="cv-field"><span>Name:</span><span class="line"></span></div>
        <div class="cv-field"><span>Class:</span><span class="line"></span></div>
        <div class="cv-field"><span>Target:</span><span class="line"></span></div>
      </div>
    </div>

    <div class="cv-foot">
      <div class="cv-qr">
        <img src="${qrDataUri}" alt="QR code to Studio Audio Guide" />
      </div>
      <div class="cv-foot-txt">
        <div class="cv-issued">Issued by <span class="school-brand-target">The History Department</span> &bull; Independent Practice Pack</div>
        <div class="cv-url">Scan with any phone or tablet for the <strong>Full British Historian Audio Guide</strong>, clickable site pins &amp; 16-mark Essay Sandbox.</div>
      </div>
      <div class="cv-ed">${esc(examYear)} EDITION</div>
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
      <span>HistoryStep &bull; Independent Practice Pack &bull; Not endorsed by AQA</span>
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
      <span>HistoryStep &bull; ${esc(siteTitle)} (${esc(examYear)})</span>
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
      <span>HistoryStep &bull; AQA GCSE History (8145)</span>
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
      <span>HistoryStep &bull; ${esc(siteTitle)} (${esc(examYear)})</span>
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
      <span>HistoryStep &bull; AQA GCSE History (8145)</span>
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
      <span>HistoryStep &bull; ${esc(siteTitle)} (${esc(examYear)})</span>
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
      <div style="font-size:8pt;font-weight:800;text-transform:uppercase;margin-bottom:1.2mm;">
        Level 4 Sustained Judgement Model (Statement 1)
      </div>
      <p style="margin:0;">${esc(primaryStmt.modelJudgement || 'A top-level conclusion explicitly weighs the named factor against alternative factors revealed by the site, demonstrating how specific physical evidence illuminates wider historical priorities of the period.')}</p>
    </div>

    ${
      site.trap_vs_upgrade
        ? `
      <div class="trap-print-grid">
        <div class="trap-print-col">
          <div style="font-size:7.6pt;font-weight:800;text-transform:uppercase;margin-bottom:1mm;">&#9888; ${esc(site.trap_vs_upgrade.level2Title || 'The Tour-Guide Trap (Level 2)')}</div>
          <p style="margin:0 0 1.2mm 0;">${esc(site.trap_vs_upgrade.level2Paragraph)}</p>
          <div style="font-size:7.4pt;border-top:0.6pt dashed #000000;padding-top:1mm;"><strong>Why capped:</strong> ${esc(site.trap_vs_upgrade.level2WhyCapped)}</div>
        </div>
        <div class="trap-print-col is-upgrade">
          <div style="font-size:7.6pt;font-weight:800;text-transform:uppercase;margin-bottom:1mm;">&#10003; ${esc(site.trap_vs_upgrade.level4Title || 'Level 4 Analytical Upgrade')}</div>
          <p style="margin:0 0 1.2mm 0;">${esc(site.trap_vs_upgrade.level4Paragraph)}</p>
          <div style="font-size:7.4pt;border-top:0.6pt dashed #000000;padding-top:1mm;"><strong>Why Level 4:</strong> ${esc(site.trap_vs_upgrade.level4WhyTopBand)}</div>
        </div>
      </div>
    `
        : altStatements[0]?.modelJudgement
          ? `
      <div class="wagoll-print-box">
        <div style="font-size:8pt;font-weight:800;text-transform:uppercase;margin-bottom:1.2mm;">
          Level 4 Sustained Judgement Model (Statement 2)
        </div>
        <p style="margin:0;">${esc(altStatements[0].modelJudgement)}</p>
      </div>
    `
          : ''
    }

    <div class="page-footer">
      <span>HistoryStep &bull; Independent Educational Publication &bull; Not endorsed by AQA</span>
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
  const html = await generateBookletHtml(site);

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
