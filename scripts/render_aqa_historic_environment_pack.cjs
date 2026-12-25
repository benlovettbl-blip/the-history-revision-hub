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
 *   - Colour Page 1 cover + full-colour Page 2 site photos + pure #000000 monochrome typography/tables across Pages 2–8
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
    placeDate: 'English Channel · Jul–Sept 1588',
    accent: '#4a154b',
    accentSoft: '#faf5ff',
    coverImage: '/images/aqa_elizabethan_england/l12_banner_spanish_armada.jpg',
    coverPos: 'center 45%',
    coverCaption: 'Early 17th-century Dutch marine painting by Cornelis Claesz van Wieringen depicting the Spanish Armada in the English Channel, 1588 (Rijksmuseum, Public Domain).',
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
  const hotspots = collectHotspots(site);
  const galleryItems = (() => {
    if (hotspots.length === 9) {
      // For 9-stop Battle of Hastings, feature the 6 crisp photographic/Bayeux tiles with original numbers
      return [0, 1, 3, 5, 6, 7]
        .filter((idx) => hotspots[idx])
        .map((idx) => ({ num: idx + 1, hotspot: hotspots[idx] }));
    }
    if (hotspots.length === 8) {
      // For 8-stop Spanish Armada, feature the 6 crisp historical paintings/engravings (skipping 2 phase maps)
      return [0, 1, 3, 4, 5, 6]
        .filter((idx) => hotspots[idx])
        .map((idx) => ({ num: idx + 1, hotspot: hotspots[idx] }));
    }
    return hotspots.map((h, idx) => ({ num: idx + 1, hotspot: h }));
  })().map(({ num, hotspot }) => ({
    num,
    label: String(hotspot.label || '').replace(/\s*\([^)]*\)\s*$/, ''),
    isContain: /\.(svg|webp|png)$/i.test(String(hotspot.closeupImage || '')) || /l12_elizabeth_tilbury_speech/i.test(String(hotspot.closeupImage || '')),
    isBayeuxTop: /l02_bayeux_harold_death/i.test(String(hotspot.closeupImage || '')),
    isPineCrop: /l12_pine_armada_/i.test(String(hotspot.closeupImage || '')),
    dataUri: resolveLocalImageDataUri(hotspot.closeupImage || site.visual?.imageUrl || ''),
  }));
  const isDenseTable = hotspots.length >= 8;
  const galleryCols = 3;
  const keyEventsStrip = (Array.isArray(site.keyEventsStrip) ? site.keyEventsStrip : []).slice(0, 4);
  const quickRecallChecks = (Array.isArray(site.quickRecallChecks) ? site.quickRecallChecks : []).slice(0, 6);
  const tourGuideFixes = (Array.isArray(site.tourGuideFixes) ? site.tourGuideFixes : []).slice(0, 4);
  const lenses = (Array.isArray(site.five_lenses) ? site.five_lenses : []).slice(0, 5);
  const linker = (Array.isArray(site.feature_linker) ? site.feature_linker : []).slice(0, 6);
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
    height: 97mm;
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
    margin-top: 4.5mm;
    background: linear-gradient(90deg, var(--accent-soft) 0%, #fcfbf8 100%);
    border-left: 1.8mm solid var(--accent);
    border-top: 0.5pt solid var(--gold);
    border-bottom: 0.5pt solid var(--gold);
    border-radius: 0 1.4mm 1.4mm 0;
    padding: 3.4mm 4.6mm;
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
    margin-top: 4.5mm;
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
    margin-top: 4.5mm;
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
    margin-top: 4.5mm;
    display: grid;
    grid-template-columns: 2fr 1.1fr 1.1fr;
    gap: 5mm;
    padding: 3mm 0 4.5mm 0;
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

  /* Page 2: Full-Colour Labelled Photo Strip (copier-safe monochrome borders/type) */
  .mono-photo-grid {
    display: grid;
    grid-template-columns: repeat(${galleryCols}, minmax(0, 1fr));
    gap: 2mm;
    margin-bottom: ${hotspots.length >= 9 ? '2.4mm' : '3.2mm'};
  }
  .mono-photo-tile {
    border: 0.9pt solid #000000;
    background: #ffffff;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .mono-photo-frame {
    position: relative;
    height: ${hotspots.length >= 9 ? '26mm' : hotspots.length === 8 ? '28.5mm' : '28mm'};
    background: #ffffff;
    overflow: hidden;
    border-bottom: 0.7pt solid #000000;
  }
  .mono-photo-frame img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: contrast(1.04) saturate(1.04);
    display: block;
  }
  .mono-photo-frame img.is-contain {
    object-fit: contain;
    background: #ffffff;
    padding: 0.5mm;
  }
  .mono-photo-frame img.is-pine-crop {
    transform: scale(1.28);
    filter: contrast(1.24) brightness(0.95);
  }
  .mono-photo-frame img.is-bayeux-top {
    object-position: center 15%;
  }
  .mono-photo-note {
    margin: -1.2mm 0 2mm 0;
    font-size: 6.7pt;
    font-style: italic;
    color: #374151;
  }
  .mono-photo-badge {
    position: absolute;
    top: 0;
    left: 0;
    background: #000000;
    color: #ffffff;
    font-size: 7.2pt;
    font-weight: 800;
    padding: 0.5mm 1.8mm;
    line-height: 1.15;
  }
  .mono-photo-cap {
    padding: 1mm 1.5mm;
    font-size: 6.85pt;
    font-weight: 800;
    line-height: 1.18;
    min-height: 6.2mm;
    display: flex;
    align-items: center;
  }
  .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: ${hotspots.length >= 9 ? '7.8pt' : isDenseTable ? '8.05pt' : '8.05pt'};
    line-height: ${hotspots.length >= 9 ? '1.30' : isDenseTable ? '1.32' : '1.34'};
  }
  .data-table th,
  .data-table td {
    border: 0.8pt solid #000000;
    padding: ${hotspots.length >= 9 ? '1.35mm 1.75mm' : isDenseTable ? '1.6mm 1.9mm' : '1.7mm 2mm'};
    vertical-align: top;
    text-align: left;
  }
  .data-table th {
    background: #f1f5f9;
    font-weight: 800;
    text-transform: uppercase;
    font-size: ${isDenseTable ? '7.35pt' : '7.4pt'};
  }

  /* Page 3: Criterion 7 Timeline, 5 Lenses & Quick Recall */
  .events-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 2.2mm;
    margin-bottom: 3.2mm;
  }
  .event-card {
    border: 0.9pt solid #000000;
    padding: 2.2mm 2.5mm;
    background: #f8fafc;
  }
  .event-date {
    font-size: 7.9pt;
    font-weight: 800;
    text-transform: uppercase;
    border-bottom: 0.6pt solid #000000;
    padding-bottom: 0.8mm;
    margin-bottom: 1.1mm;
  }
  .event-text {
    font-size: 7.9pt;
    line-height: 1.33;
  }
  .lens-box {
    border: 0.9pt solid #000000;
    padding: 2.15mm 3mm;
    margin-bottom: 2.1mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .lens-box h4 {
    margin: 0 0 0.8mm 0;
    font-size: 8.65pt;
    font-weight: 800;
    text-transform: uppercase;
  }
  .lens-box p {
    margin: 0;
    font-size: 8.3pt;
    line-height: 1.36;
  }
  .recall-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.8mm 4.5mm;
    margin-top: 1.4mm;
  }
  .recall-item {
    font-size: 7.95pt;
    line-height: 1.28;
  }
  .recall-item .ruled-line {
    height: 8.8mm;
  }

  /* Page 4: Task A & Task B Fix the Tour-Guide Trap */
  .p4-linker-table {
    font-size: 8pt !important;
    line-height: 1.32 !important;
    margin-bottom: 3.2mm;
  }
  .p4-linker-table th,
  .p4-linker-table td {
    padding: 1.5mm 1.9mm !important;
  }
  .fix-card {
    border: 0.9pt solid #000000;
    padding: 2.3mm 2.8mm 2.1mm;
    margin-bottom: 2.8mm;
  }
  .fix-weak {
    font-size: 8.2pt;
    line-height: 1.32;
    margin-bottom: 0.9mm;
  }
  .fix-lbl {
    font-size: 7.3pt;
    font-weight: 800;
    text-transform: uppercase;
  }
  .fix-card .ruled-line {
    height: 9.4mm;
  }

  /* Page 5: Factor Ranking & Verdict Box */
  .verdict-box {
    border: 1pt solid #000000;
    padding: 2.2mm 2.8mm;
    margin-bottom: 2.4mm;
    background: #f8fafc;
  }
  .rank-row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 3mm;
    font-size: 7.8pt;
    font-weight: 700;
    margin-bottom: 1.4mm;
  }
  .rank-slot {
    display: flex;
    align-items: flex-end;
    gap: 1.5mm;
  }
  .rank-line {
    flex: 1;
    border-bottom: 0.7pt solid #000000;
    height: 4.5mm;
  }

  .prompt-strip {
    border: 1.2pt solid #000000;
    padding: 2.4mm 3mm;
    margin-bottom: 2.6mm;
    background: #f8fafc;
    font-size: 8.8pt;
    line-height: 1.36;
  }
  .connectives-strip {
    border: 0.8pt dashed #000000;
    padding: 1.8mm 2.6mm;
    margin: 2.2mm 0 2.6mm 0;
    font-size: 7.8pt;
    line-height: 1.34;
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

  /* Page 8 Full-Legibility Answer Bank & Level 4 Model */
  .key-split-grid {
    display: grid;
    grid-template-columns: 1.45fr 1fr;
    gap: 2.6mm;
    margin-bottom: 2.3mm;
  }
  .key-card {
    border: 0.9pt solid #000000;
    padding: 2mm 2.5mm;
    background: #f8fafc;
    font-size: 7.7pt;
    line-height: 1.32;
  }
  .key-card-title {
    font-size: 7.8pt;
    font-weight: 800;
    text-transform: uppercase;
    margin-bottom: 1.1mm;
    border-bottom: 0.6pt solid #000000;
    padding-bottom: 0.7mm;
  }
  .fixes-key-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.6mm 3mm;
    margin-top: 1.1mm;
  }
  table.p8-ms-table {
    font-size: 7.7pt;
    line-height: 1.31;
    margin-bottom: 2.3mm;
  }
  table.p8-ms-table th,
  table.p8-ms-table td {
    padding: 1.4mm 1.8mm;
  }
  .wagoll-print-box {
    border: 1pt solid #000000;
    padding: 2.1mm 2.6mm;
    margin-top: 0;
    margin-bottom: 2.3mm;
    font-size: 7.75pt;
    line-height: 1.33;
  }
  .trap-print-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.6mm;
    margin-top: 0;
  }
  .trap-print-col {
    border: 0.9pt solid #000000;
    padding: 2.1mm 2.5mm;
    font-size: 7.65pt;
    line-height: 1.32;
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
          <div class="cv-toc-row"><b>01</b><span>Labelled Photo Key &amp; Site Evidence</span><i>p. 2</i></div>
          <div class="cv-toc-row"><b>05</b><span>Timed 16-Mark Q4 Writing Sheet</span><i>p. 6</i></div>
          <div class="cv-toc-row"><b>02</b><span>All 7 AQA Criteria &amp; Rapid Recall</span><i>p. 3</i></div>
          <div class="cv-toc-row"><b>06</b><span>Alternative Exam Angles &amp; Check</span><i>p. 7</i></div>
          <div class="cv-toc-row"><b>03</b><span>Linker &amp; Tour-Guide Trap Fix</span><i>p. 4</i></div>
          <div class="cv-toc-row"><b>07</b><span>Full Answer Key &amp; L4 Model</span><i>p. 8</i></div>
          <div class="cv-toc-row"><b>04</b><span>Q4 Plan, Ranking &amp; Opening</span><i>p. 5</i></div>
          <div class="cv-toc-row"><b>08</b><span>Guided Photo Tour (Online)</span><i>QR</i></div>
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
        <div class="cv-url">Scan with any phone or tablet for the <strong>Guided Photo Tour</strong>, British Historian Audio Guide &amp; 16-Mark Exam Lab.</div>
      </div>
      <div class="cv-ed">${esc(examYear)} EDITION</div>
    </div>
  </section>

  <!-- PAGE 2: LABELLED PHOTO KEY & WIDER CONTEXT TABLE (MONOCHROME) -->
  <section class="a4-page mono-page">
    <div class="page-header">
      <h2 class="page-header-title">1. Labelled Site Photo Key &amp; Evidence</h2>
      <span class="page-header-meta">${esc(siteTitle)} (${esc(examYear)})</span>
    </div>

    <div class="mono-photo-grid">
      ${galleryItems
        .map(
          (g) => `
        <div class="mono-photo-tile">
          <div class="mono-photo-frame">
            ${
              g.dataUri
                ? `<img src="${g.dataUri}" alt="${esc(g.label)}" class="${[g.isContain ? 'is-contain' : '', g.isPineCrop ? 'is-pine-crop' : '', g.isBayeuxTop ? 'is-bayeux-top' : ''].filter(Boolean).join(' ')}" />`
                : `<div style="height:100%;display:flex;align-items:center;justify-content:center;font-size:7pt;font-weight:700;">Feature ${g.num}</div>`
            }
            <span class="mono-photo-badge">${g.num}</span>
          </div>
          <div class="mono-photo-cap">${g.num}. ${esc(g.label)}</div>
        </div>
      `
        )
        .join('')}
    </div>
    ${
      hotspots.length === 8
        ? `<div class="mono-photo-note">Showing the 6 historical artworks &amp; engravings above (map-only stops 3 &amp; 8 appear in the online interactive tour &amp; table below).</div>`
        : hotspots.length === 9
          ? `<div class="mono-photo-note">Showing the 6 key museum/Bayeux plates above (map-only stops 3, 5 &amp; 9 appear in the online interactive tour &amp; table below).</div>`
          : ''
    }

    <table class="data-table">
      <thead>
        <tr>
          <th style="width:5%;">#</th>
          <th style="width:23%;">Site Feature / Location</th>
          <th style="width:35%;">Physical Evidence on Site</th>
          <th style="width:37%;">Wider AQA Context Link (AO1 + AO2)</th>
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

  <!-- PAGE 3: ALL 7 AQA SPEC CRITERIA, EVENTS TIMELINE & RAPID RECALL -->
  <section class="a4-page mono-page">
    <div class="page-header">
      <h2 class="page-header-title">2. All 7 AQA Criteria &amp; Site Timeline</h2>
      <span class="page-header-meta">AO1 + AO2 Knowledge &amp; Recall</span>
    </div>

    ${
      keyEventsStrip.length > 0
        ? `
      <div style="font-size:7.3pt;font-weight:800;text-transform:uppercase;margin-bottom:1.2mm;">
        Criterion 7: Depth-Study Events Connected to ${esc(siteTitle)}
      </div>
      <div class="events-grid">
        ${keyEventsStrip
          .map(
            (ev) => `
          <div class="event-card">
            <div class="event-date">${esc(ev.date)}</div>
            <div class="event-text">${esc(ev.event)}</div>
          </div>
        `
          )
          .join('')}
      </div>
    `
        : ''
    }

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

    <div class="lens-box" style="margin-top:0.6mm;margin-bottom:0;padding:2.5mm 3mm;">
      <h4>Quick-Fire Site Recall Check (Check Answers on Page 8)</h4>
      <div class="recall-grid">
        ${quickRecallChecks
          .map(
            (rc, idx) => `
          <div class="recall-item">
            <div><strong>Q${idx + 1}.</strong> ${esc(rc.q)}</div>
            <div class="ruled-line"></div>
          </div>
        `
          )
          .join('')}
      </div>
    </div>

    <div class="page-footer">
      <span>HistoryStep &bull; ${esc(siteTitle)} (${esc(examYear)})</span>
      <span>Page 3 of 8</span>
    </div>
  </section>

  <!-- PAGE 4: LINKER DRILL & FIX THE TOUR-GUIDE TRAP -->
  <section class="a4-page mono-page">
    <div class="page-header">
      <h2 class="page-header-title">3. Linker &amp; Tour-Guide Trap Fix</h2>
      <span class="page-header-meta">Beat Level 2 Description</span>
    </div>

    <p style="margin:0 0 2mm 0;font-size:8pt;line-height:1.32;">
      <strong>Task A — Feature &rarr; Big Picture Linker:</strong> Match each physical feature (1–${linker.length}) to the wider argument (A–${letterMap[Math.max(0, linker.length - 1)]}) it proves. Write the letter in the centre box (answers on Page 8).
    </p>

    <table class="data-table p4-linker-table">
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

    <p style="margin:0 0 2mm 0;font-size:8.1pt;line-height:1.34;">
      <strong>Task B — Fix the Tour-Guide Trap (Upgrade Level 2 &rarr; Level 4):</strong> Each weak sentence below only describes the site. Rewrite it in 1–2 sentences linking the feature directly to wider historical context and a key exam factor (compare models on Page 8).
    </p>

    <div>
      ${tourGuideFixes
        .map(
          (fx, idx) => `
        <div class="fix-card">
          <div class="fix-weak"><strong>${idx + 1}. Weak L2:</strong> &ldquo;${esc(fx.weak)}&rdquo;</div>
          <div class="fix-lbl">Your L4 Upgrade (Feature &rarr; Context &rarr; Factor):</div>
          <div class="ruled-block">${buildRuledLines(2)}</div>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="page-footer">
      <span>HistoryStep &bull; AQA GCSE History (8145)</span>
      <span>Page 4 of 8</span>
    </div>
  </section>

  <!-- PAGE 5: 16-MARK Q4 PLANNING, FACTOR RANKING & TIMED OPENING -->
  <section class="a4-page mono-page">
    <div class="page-header">
      <h2 class="page-header-title">4. 16-Mark Q4 Planning, Ranking &amp; Opening</h2>
      <span class="page-header-meta">Paper 2B Question 4 (25 Mins)</span>
    </div>

    <div class="prompt-strip">
      <strong>Exam Question:</strong> ${esc(String(primaryStmt.statement || '').replace(/\s*\[16\s*marks\]\s*$/i, '').trim())} <strong>[16 marks]</strong>
    </div>

    <table class="data-table" style="margin-bottom:2.4mm;">
      <thead>
        <tr>
          <th style="width:50%;">Column A: Site Features Supporting the Statement</th>
          <th style="width:50%;">Column B: Other Factors Shown by ${esc(siteTitle)}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="height:54mm;">
            <div style="font-size:7.3pt;margin-bottom:1.2mm;"><em>Note 2–3 physical features + link each to the wider period:</em></div>
            ${buildRuledLines(5)}
          </td>
          <td style="height:54mm;">
            <div style="font-size:7.3pt;margin-bottom:1.2mm;"><em>Note 2 other factors (e.g. politics, wealth, religion, defence):</em></div>
            ${buildRuledLines(5)}
          </td>
        </tr>
      </tbody>
    </table>

    <div class="verdict-box">
      <div style="font-size:7.5pt;font-weight:800;text-transform:uppercase;margin-bottom:1.4mm;">
        Step 2 — Lock In Your Sustained Judgement (Do Not Sit on the Fence!)
      </div>
      <div class="rank-row">
        <div class="rank-slot"><span>1st (Decisive):</span><span class="rank-line"></span></div>
        <div class="rank-slot"><span>2nd Factor:</span><span class="rank-line"></span></div>
        <div class="rank-slot"><span>3rd Factor:</span><span class="rank-line"></span></div>
      </div>
      <div style="font-size:7.3pt;font-weight:700;margin-top:1mm;">My 1-Sentence Core Thesis (weighing named factor vs top alternative):</div>
      <div class="ruled-block">${buildRuledLines(2)}</div>
    </div>

    <div class="connectives-strip">
      <strong>Analytical Signposts:</strong>
      <em>This physical feature reveals that&hellip;</em> &bull;
      <em>In the wider context of the period, this proves&hellip;</em> &bull;
      <em>Whilst [Factor A] was significant, ultimately [Factor B] was decisive because&hellip;</em>
    </div>

    <div style="font-size:8.2pt;font-weight:800;margin-bottom:1mm;">Start Your Timed 16-Mark Answer Here (Continue onto Page 6):</div>
    <div class="ruled-block">
      ${buildRuledLines(13)}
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
      ${buildRuledLines(30)}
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

    <p style="margin:0 0 3mm 0;font-size:8.5pt;line-height:1.4;">
      You never know which factor AQA will name in the exam statement. Plan a balanced multi-factor response for each alternative angle below.
    </p>

    ${altStatements
      .map(
        (st, idx) => `
      <div class="lens-box alt-card" style="margin-bottom:3.2mm;padding:2.5mm 3mm;">
        <h4>Alternative Statement ${idx + 2}</h4>
        <p style="font-weight:700;margin-bottom:2mm;">${esc(String(st.statement || '').replace(/\s*\[16\s*marks\]\s*$/i, '').trim())} [16 marks]</p>
        <div style="font-size:7.9pt;margin-bottom:0.8mm;"><strong>Key Site Features Supporting Statement + Wider Links:</strong></div>
        <div class="ruled-block">${buildRuledLines(3)}</div>
        <div style="font-size:7.9pt;margin:1.8mm 0 0.8mm 0;"><strong>Key Alternative Factors Shown by Site + Verdict:</strong></div>
        <div class="ruled-block">${buildRuledLines(4)}</div>
      </div>
    `
      )
      .join('')}

    <div class="lens-box" style="margin-top:0;margin-bottom:0;padding:2.5mm 3mm;">
      <h4>Student Self-Check Before Handing In</h4>
      <table class="data-table" style="font-size:8pt;line-height:1.34;">
        <tbody>
          <tr><td style="width:7%;text-align:center;">&#9744;</td><td>I used at least <strong>4 specific physical details</strong> from ${esc(siteTitle)} (layout, materials, terrain, buildings, or events).</td></tr>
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
      <h2 class="page-header-title">7. Full Answer Key, Mark Scheme &amp; Level 4 Model</h2>
      <span class="page-header-meta">Zero-Marking Classroom Review</span>
    </div>

    <div class="key-split-grid">
      <div class="key-card">
        <div class="key-card-title">Page 3 Recall Answers (Q1–Q6)</div>
        ${quickRecallChecks
          .map((rc, i) => `<div><strong>Q${i + 1}:</strong> ${esc(rc.a)}</div>`)
          .join('')}
      </div>
      <div class="key-card">
        <div class="key-card-title">Page 4 Task A Linker Key</div>
        <div style="font-weight:700;margin-bottom:2mm;font-size:8.4pt;">${esc(answerKeyParts.join('  |  '))}</div>
        <div style="font-size:7.4pt;border-top:0.5pt dashed #000000;padding-top:1.4mm;">Match each concrete physical detail on Page 4 to the wider AQA theme it proves before drafting your essay.</div>
      </div>
    </div>

    ${
      tourGuideFixes.length > 0
        ? `
      <div class="key-card" style="margin-bottom:2.6mm;background:#ffffff;">
        <div class="key-card-title">Page 4 Task B — Model Level 4 Upgrades (Feature &rarr; Context &rarr; Factor)</div>
        <div class="fixes-key-grid">
          ${tourGuideFixes
            .map((fx, i) => `<div><strong>${i + 1}:</strong> ${esc(fx.upgrade)}</div>`)
            .join('')}
        </div>
      </div>
    `
        : ''
    }

    <table class="data-table p8-ms-table">
      <thead>
        <tr>
          <th style="width:14%;">AQA Level</th>
          <th style="width:12%;">Marks</th>
          <th style="width:74%;">AQA 8145/2B Question 4 Descriptor (AO1 + AO2 · 0 SPaG)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Level 4</strong></td>
          <td><strong>13–16</strong></td>
          <td><strong>Complex explanation of consequences/change/causation</strong> linking specific physical details directly to wider context across multiple factors, reaching a sustained judgement.</td>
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
      <div style="font-size:8pt;font-weight:800;text-transform:uppercase;margin-bottom:1.1mm;">
        Level 4 Sustained Judgement Model (Statement 1)
      </div>
      <p style="margin:0;">${esc(primaryStmt.modelJudgement || 'A top-level conclusion explicitly weighs the named factor against alternative factors revealed by the site, demonstrating how specific physical evidence illuminates wider historical priorities of the period.')}</p>
    </div>

    ${
      site.trap_vs_upgrade
        ? `
      <div class="trap-print-grid">
        <div class="trap-print-col">
          <div style="font-size:7.8pt;font-weight:800;text-transform:uppercase;margin-bottom:1mm;">&#9888; ${esc(site.trap_vs_upgrade.level2Title || 'The Tour-Guide Trap (Level 2)')}</div>
          <p style="margin:0 0 1.3mm 0;">${esc(site.trap_vs_upgrade.level2Paragraph)}</p>
          <div style="font-size:7.4pt;border-top:0.6pt dashed #000000;padding-top:1mm;"><strong>Why capped:</strong> ${esc(site.trap_vs_upgrade.level2WhyCapped)}</div>
        </div>
        <div class="trap-print-col is-upgrade">
          <div style="font-size:7.8pt;font-weight:800;text-transform:uppercase;margin-bottom:1mm;">&#10003; ${esc(site.trap_vs_upgrade.level4Title || 'Level 4 Analytical Upgrade')}</div>
          <p style="margin:0 0 1.3mm 0;">${esc(site.trap_vs_upgrade.level4Paragraph)}</p>
          <div style="font-size:7.4pt;border-top:0.6pt dashed #000000;padding-top:1mm;"><strong>Why Level 4:</strong> ${esc(site.trap_vs_upgrade.level4WhyTopBand)}</div>
        </div>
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

      window.__fitAqaPackPages = function () {
      if (window.__aqaFitDone) return;
      window.__aqaFitDone = true;
      try {
        var pages = Array.from(document.querySelectorAll('.a4-page'));
        function getStats(el) {
          if (!el) return { overflow: 0, gap: 0 };
          var footer = el.querySelector('.page-footer, .cv-foot');
          var children = Array.from(el.children).filter(function (c) {
            return c !== footer;
          });
          var last = children[children.length - 1];
          var fRect = footer ? footer.getBoundingClientRect() : null;
          var lRect = last ? last.getBoundingClientRect() : null;
          return {
            overflow: Math.max(0, Math.round(el.scrollHeight - el.clientHeight)),
            gap: fRect && lRect ? Math.round(fRect.top - lRect.bottom) : 0,
          };
        }

        // Page 2: grow photo frames and table padding cleanly until balanced
        var p2 = pages[1];
        if (p2) {
          var frames = Array.from(p2.querySelectorAll('.mono-photo-frame'));
          var tds = Array.from(p2.querySelectorAll('.data-table th, .data-table td'));
          var frameH = frames[0] ? parseFloat(getComputedStyle(frames[0]).height) : 109;
          var padV = tds[0] ? parseFloat(getComputedStyle(tds[0]).paddingTop) : 6;
          for (var i2 = 0; i2 < 24; i2++) {
            var s2 = getStats(p2);
            if (s2.overflow > 0 || s2.gap <= 38) break;
            var prevH = frameH;
            var prevP = padV;
            frameH += 2.5;
            padV += 0.45;
            frames.forEach(function (f) { f.style.height = frameH + 'px'; });
            tds.forEach(function (c) {
              c.style.paddingTop = padV + 'px';
              c.style.paddingBottom = padV + 'px';
            });
            if (getStats(p2).overflow > 0) {
              frames.forEach(function (f) { f.style.height = prevH + 'px'; });
              tds.forEach(function (c) {
                c.style.paddingTop = prevP + 'px';
                c.style.paddingBottom = prevP + 'px';
              });
              break;
            }
          }
        }

        // Page 3: gently balance recall writing pitch + lens spacing
        var p3 = pages[2];
        if (p3) {
          var p3Lines = Array.from(p3.querySelectorAll('.recall-item .ruled-line'));
          var p3Grid = p3.querySelector('.recall-grid');
          var l3H = p3Lines[0] ? parseFloat(getComputedStyle(p3Lines[0]).height) : 37;
          var g3R = p3Grid ? parseFloat(getComputedStyle(p3Grid).rowGap) : 9;
          for (var i3 = 0; i3 < 16; i3++) {
            var s3 = getStats(p3);
            if (s3.overflow > 0 || s3.gap <= 36) break;
            var prevL3 = l3H;
            var prevG3 = g3R;
            l3H += 1.4;
            g3R += 0.8;
            p3Lines.forEach(function (ln) { ln.style.height = l3H + 'px'; });
            if (p3Grid) p3Grid.style.rowGap = g3R + 'px';
            if (getStats(p3).overflow > 0) {
              p3Lines.forEach(function (ln) { ln.style.height = prevL3 + 'px'; });
              if (p3Grid) p3Grid.style.rowGap = prevG3 + 'px';
              break;
            }
          }
        }

        // Page 4: expand Task B writing height cleanly when Page 4 has spare room
        var p4 = pages[3];
        if (p4) {
          var p4Lines = Array.from(p4.querySelectorAll('.fix-card .ruled-line'));
          var p4Cards = Array.from(p4.querySelectorAll('.fix-card'));
          var l4H = p4Lines[0] ? parseFloat(getComputedStyle(p4Lines[0]).height) : 35.5;
          var m4B = p4Cards[0] ? parseFloat(getComputedStyle(p4Cards[0]).marginBottom) : 10.5;
          for (var i4 = 0; i4 < 18; i4++) {
            var s4 = getStats(p4);
            if (s4.overflow > 0 || s4.gap <= 34) break;
            var prevL4 = l4H;
            var prevM4 = m4B;
            l4H += 1.4;
            m4B += 0.6;
            p4Lines.forEach(function (ln) { ln.style.height = l4H + 'px'; });
            p4Cards.forEach(function (cd) { cd.style.marginBottom = m4B + 'px'; });
            if (getStats(p4).overflow > 0) {
              p4Lines.forEach(function (ln) { ln.style.height = prevL4 + 'px'; });
              p4Cards.forEach(function (cd) { cd.style.marginBottom = prevM4 + 'px'; });
              break;
            }
          }
        }

        // Page 7: balance Alt Statements ruled pitch when gap > 34px
        var p7 = pages[6];
        if (p7) {
          var p7Lines = Array.from(p7.querySelectorAll('.alt-card .ruled-line'));
          var p7Cards = Array.from(p7.querySelectorAll('.alt-card'));
          var l7H = p7Lines[0] ? parseFloat(getComputedStyle(p7Lines[0]).height) : 32;
          var m7B = p7Cards[0] ? parseFloat(getComputedStyle(p7Cards[0]).marginBottom) : 10;
          for (var i7 = 0; i7 < 16; i7++) {
            var s7 = getStats(p7);
            if (s7.overflow > 0 || s7.gap <= 32) break;
            var prevL7 = l7H;
            var prevM7 = m7B;
            l7H += 1.2;
            m7B += 0.8;
            p7Lines.forEach(function (ln) { ln.style.height = l7H + 'px'; });
            p7Cards.forEach(function (cd) { cd.style.marginBottom = m7B + 'px'; });
            if (getStats(p7).overflow > 0) {
              p7Lines.forEach(function (ln) { ln.style.height = prevL7 + 'px'; });
              p7Cards.forEach(function (cd) { cd.style.marginBottom = prevM7 + 'px'; });
              break;
            }
          }
        }

        // Page 8: grow key cards, mark scheme table, WAGOLL & traps cleanly up to max readable size
        var p8 = pages[7];
        if (p8) {
          var boxes = Array.from(p8.querySelectorAll('.key-card, .wagoll-print-box, .trap-print-col'));
          var tbl = p8.querySelector('.p8-ms-table');
          var tCells = tbl ? Array.from(tbl.querySelectorAll('th, td')) : [];
          var mbEls = Array.from(p8.querySelectorAll('.key-split-grid, .p8-ms-table, .wagoll-print-box'));
          var bFont = 7.7;
          var bLine = 1.32;
          var bPad = 2.05;
          var tFont = 7.7;
          var tPad = 1.4;
          var mb = 2.3;
          for (var i8 = 0; i8 < 20; i8++) {
            var s8 = getStats(p8);
            if (s8.overflow > 0 || s8.gap <= 32) break;
            var pBF = bFont, pBL = bLine, pBP = bPad, pTF = tFont, pTP = tPad, pMB = mb;
            bFont += 0.06;
            bLine += 0.012;
            bPad += 0.14;
            tFont += 0.05;
            tPad += 0.1;
            mb += 0.16;
            boxes.forEach(function (b) {
              b.style.fontSize = bFont + 'pt';
              b.style.lineHeight = String(bLine);
              b.style.paddingTop = bPad + 'mm';
              b.style.paddingBottom = bPad + 'mm';
            });
            if (tbl) tbl.style.fontSize = tFont + 'pt';
            tCells.forEach(function (c) {
              c.style.paddingTop = tPad + 'mm';
              c.style.paddingBottom = tPad + 'mm';
            });
            mbEls.forEach(function (m) { m.style.marginBottom = mb + 'mm'; });
            if (getStats(p8).overflow > 0) {
              boxes.forEach(function (b) {
                b.style.fontSize = pBF + 'pt';
                b.style.lineHeight = String(pBL);
                b.style.paddingTop = pBP + 'mm';
                b.style.paddingBottom = pBP + 'mm';
              });
              if (tbl) tbl.style.fontSize = pTF + 'pt';
              tCells.forEach(function (c) {
                c.style.paddingTop = pTP + 'mm';
                c.style.paddingBottom = pTP + 'mm';
              });
              mbEls.forEach(function (m) { m.style.marginBottom = pMB + 'mm'; });
              break;
            }
          }
        }
      } catch (e) {}
      };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { window.__fitAqaPackPages(); });
      } else {
        window.__fitAqaPackPages();
      }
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
  await page.evaluate(() => {
    if (typeof window.__fitAqaPackPages === 'function') window.__fitAqaPackPages();
  });
  await new Promise((r) => setTimeout(r, 80));

  // DOM Overflow + Bottom Gap Telemetry across all 8 pages
  const metrics = await page.evaluate(() => {
    const pages = Array.from(document.querySelectorAll('.a4-page'));
    return pages.map((el, idx) => {
      const footer = el.querySelector('.page-footer, .cv-foot');
      const children = Array.from(el.children).filter((c) => c !== footer);
      const last = children[children.length - 1];
      const fRect = footer ? footer.getBoundingClientRect() : null;
      const lRect = last ? last.getBoundingClientRect() : null;
      return {
        page: idx + 1,
        overflowPx: Math.max(0, Math.round(el.scrollHeight - el.clientHeight)),
        gapPx: fRect && lRect ? Math.round(fRect.top - lRect.bottom) : 0,
      };
    });
  });

  const badOverflows = metrics.filter((o) => o.overflowPx > 2);
  if (badOverflows.length > 0) {
    await page.close();
    throw new Error(
      `DOM overflow detected in ${siteId}: ${badOverflows.map((b) => `p.${b.page} (+${b.overflowPx}px)`).join(', ')}`
    );
  }
  const gapsSummary = metrics.map((m) => `p${m.page}:${m.gapPx}`).join(' ');
  const maxGap = Math.max(...metrics.map((m) => m.gapPx));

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
    `[OK] ${siteId}: 8/8 pages verified (0px overflow, maxGap=${maxGap}px [${gapsSummary}], ${sizeMb.toFixed(2)} MiB) -> ${path.relative(ROOT, pdfPath)}`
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
