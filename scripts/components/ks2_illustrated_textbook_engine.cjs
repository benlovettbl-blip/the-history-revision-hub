/**
 * scripts/components/ks2_illustrated_textbook_engine.cjs
 *
 * HISTORYSTEP — KS2 ILLUSTRATED CLASSROOM TEXTBOOK ENGINE v4 (16-Page / 4 A3 Sheets)
 *
 * Shared, unit-agnostic compiler for Key Stage 2 Illustrated Classroom Textbooks:
 *  - Self-hosted Lexend (400..700) variable font embedded inline (zero external font calls,
 *    zero Cinzel, zero uppercase display headings, zero italic reading prose or prompts)
 *  - Page 1: Illustrated Front Cover ("Stone Age to Iron Age Britain", 72mm hero plate, Big Question, 2x3 contents)
 *  - Pages 2-13: 6 Facing 2-Page Lesson Spreads (mirrored spine margins, unboxed Left Page editorial opener,
 *    12.5-13.0pt Lexend prose, Pause & Check questions placed cleanly BELOW each paragraph,
 *    print-native vector diagrams for dense infographics, sharp header-cropped large print maps,
 *    uncropped portrait frames, and single-row Words to Spot)
 *  - Page 14: Visual Consolidation Spread — "How Britain Changed: Four Ages at a Glance" + "6 Quick Partner Checks" (>= 10pt)
 *  - Page 15: Illustrated Glossary — "Picture Word Bank" (12 Dual-Coded artefact/place cards >= 10pt)
 *  - Page 16: Outside Back Cover — Chronological Timeline Spine w/ spread pills & Two Big Ideas (>= 10pt)
 */

'use strict';

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const d3Geo = require('d3-geo');
const topojson = require('topojson-client');
const { normalizeUnitLessonEnquiries } = require('./resolve_unit_enquiries.cjs');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const DEFAULT_THEME = {
  primary: '#78350f',
  dark: '#292524',
  ink: '#0f172a',
  accent: '#d97706',
  tint: '#fffbeb',
  tintBorder: '#fde68a',
  surface: '#fafaf9',
  border: '#d6d3d1',
  muted: '#57534e',
};

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getImageDimensions(absPath) {
  if (!absPath || !fs.existsSync(absPath)) return { width: 0, height: 0, aspectRatio: 1.5, ext: '' };
  const ext = path.extname(absPath).toLowerCase();
  const buf = fs.readFileSync(absPath);
  if (ext === '.png' && buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    return { width, height, aspectRatio: height ? width / height : 1.5, ext };
  }
  if ((ext === '.jpg' || ext === '.jpeg') && buf.length > 4) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) break;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        const height = buf.readUInt16BE(i + 5);
        const width = buf.readUInt16BE(i + 7);
        return { width, height, aspectRatio: height ? width / height : 1.5, ext };
      }
      if (len < 2) break;
      i += 2 + len;
    }
  }
  return { width: 0, height: 0, aspectRatio: 1.5, ext };
}

async function resolveImageSrc(relUrl, embedAssets = 'inline', maxDim = 1400) {
  if (!relUrl) return '';
  if (String(relUrl).startsWith('data:')) return relUrl;
  const clean = String(relUrl).replace(/^\//, '');
  const abs = path.join(PUBLIC_DIR, clean);
  if (!fs.existsSync(abs)) {
    throw new Error(`Missing visual asset: ${abs} (from ${relUrl})`);
  }
  if (embedAssets === 'web') {
    return '/' + clean.replace(/\\/g, '/');
  }
  const ext = path.extname(abs).toLowerCase();
  if (ext === '.svg') {
    return `data:image/svg+xml;base64,${fs.readFileSync(abs).toString('base64')}`;
  }
  const pipeline = sharp(abs)
    .rotate()
    .resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true });
  if (ext === '.png') {
    const outBuf = await pipeline.png({ compressionLevel: 9 }).toBuffer();
    return `data:image/png;base64,${outBuf.toString('base64')}`;
  }
  const outBuf = await pipeline.jpeg({ quality: 86, mozjpeg: true }).toBuffer();
  return `data:image/jpeg;base64,${outBuf.toString('base64')}`;
}

async function prepareGraphicDataUri(relUrl, cropRegion = null, embedAssets = 'inline') {
  const clean = String(relUrl || '').replace(/^\//, '');
  const abs = path.join(PUBLIC_DIR, clean);
  if (!fs.existsSync(abs)) {
    throw new Error(`Missing graphic asset: ${abs} (from ${relUrl})`);
  }
  if (cropRegion) {
    const croppedBuf = await sharp(abs)
      .extract(cropRegion)
      .resize({ width: 280, height: 224, fit: 'cover' })
      .jpeg({ quality: 86, mozjpeg: true })
      .toBuffer();
    return {
      dataUri: `data:image/jpeg;base64,${croppedBuf.toString('base64')}`,
      width: 280,
      height: 224,
      aspectRatio: 280 / 224,
    };
  }
  const dims = getImageDimensions(abs);
  return {
    dataUri: await resolveImageSrc(relUrl, embedAssets),
    width: dims.width,
    height: dims.height,
    aspectRatio: dims.aspectRatio,
  };
}

function getLexendFontCss(embedAssets = 'inline') {
  const latinPath = path.join(PUBLIC_DIR, 'fonts', 'lexend-normal-latin-doq2_v-6QU.woff2');
  const extPath = path.join(PUBLIC_DIR, 'fonts', 'lexend-normal-latin-ext-2_v9aQU4Wc.woff2');
  if (!fs.existsSync(latinPath) || !fs.existsSync(extPath)) {
    throw new Error(`Self-hosted Lexend .woff2 fonts missing in ${path.join(PUBLIC_DIR, 'fonts')}`);
  }
  if (embedAssets === 'web') {
    return `
    @font-face {
      font-family: 'Lexend';
      font-style: normal;
      font-weight: 400 700;
      font-display: swap;
      src: url('/fonts/lexend-normal-latin-ext-2_v9aQU4Wc.woff2') format('woff2');
      unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
    }
    @font-face {
      font-family: 'Lexend';
      font-style: normal;
      font-weight: 400 700;
      font-display: swap;
      src: url('/fonts/lexend-normal-latin-doq2_v-6QU.woff2') format('woff2');
      unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
    }
  `;
  }
  const latinB64 = fs.readFileSync(latinPath).toString('base64');
  const extB64 = fs.readFileSync(extPath).toString('base64');
  return `
    @font-face {
      font-family: 'Lexend';
      font-style: normal;
      font-weight: 400 700;
      font-display: block;
      src: url(data:font/woff2;base64,${extB64}) format('woff2');
      unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
    }
    @font-face {
      font-family: 'Lexend';
      font-style: normal;
      font-weight: 400 700;
      font-display: block;
      src: url(data:font/woff2;base64,${latinB64}) format('woff2');
      unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
    }
  `;
}

function cleanLessonDisplayTitle(rawTitle) {
  const withoutPrefix = String(rawTitle || '')
    .replace(/^(?:Enquiry|Lesson)\s*\d+\s*:\s*/i, '')
    .trim();
  const dateMatch = withoutPrefix.match(/\(([^)]+)\)\s*$/);
  const dateLabel = dateMatch ? dateMatch[1].trim() : '';
  const cleanTitle = withoutPrefix.replace(/\s*\([^)]+\)\s*$/, '').trim();
  return { cleanTitle, dateLabel };
}

function cleanBlockDisplayTitle(rawTitle, stageDate = '') {
  let title = String(rawTitle || '')
    .replace(/^\[\d+\.\d+\]\s*/, '')
    .trim();
  let dateChip = '';

  const leadMatch = title.match(
    /^((?:c\.?\s*)?(?:AD\s*)?\d[\d,\s–\-]*s?(?:\s*(?:BC|AD))?(?:\s*(?:[–\-]|&)\s*(?:(?:c\.?\s*)?(?:AD\s*)?(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+)?\d[\d,\s]*s?(?:\s*(?:BC|AD))?|Today|Present))?)\s*:\s*(.+)$/i
  );
  if (leadMatch) {
    dateChip = leadMatch[1].trim();
    title = leadMatch[2].trim();
  }

  const trailMatch = title.match(/\(([^)]*(?:BC|AD|\d{3,4})[^)]*)\)\s*$/i);
  if (trailMatch) {
    if (!dateChip) dateChip = trailMatch[1].trim();
    title = title.replace(/\s*\([^)]*\)\s*$/, '').trim();
  }

  // Only accept stageDate if it actually contains a numeric date (avoids non-date labels on Lesson 5)
  if (!dateChip && stageDate && /\d/.test(String(stageDate))) {
    dateChip = String(stageDate).trim();
  }

  return { title, dateChip };
}

function formatStoryParagraphs(rawText) {
  if (!rawText) return '';
  let cleaned = String(rawText)
    .replace(/<span\s+class=["'](?:para-ref|para-pill|archival-meta-tag)["'][^>]*>[\s\S]*?<\/span>\s*/gi, '')
    .replace(/^\s*\[\d+\.\d+[A-Z]?\]\s*/gm, '')
    .trim();

  const parts = cleaned.split(/<br\s*\/?>\s*<br\s*\/?>/i).map((p) => p.trim()).filter(Boolean);
  return parts
    .map((p) => {
      let html = p
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/\*\*\*(.*?)\*\*\*/g, '<strong>$1</strong>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '$1')
        .replace(/\[([A-Za-z][A-Za-z\-\s]{1,36})\]/g, '<span class="phonetic-guide">[$1]</span>')
        .replace(/\s+/g, ' ')
        .trim();
      return `<p class="story-p">${html}</p>`;
    })
    .join('\n');
}

const SVG_FLINT_AXE = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3C8.5 7 6.5 11.5 7 16c.3 2.7 2.2 5 5 5s4.7-2.3 5-5c.5-4.5-1.5-9-5-13z"/><path d="M9.5 11.5l2.5 1.5 2.5-1.5"/><path d="M9 15.5l3 1.5 3-1.5"/></svg>`;
const SVG_BRONZE_AXE = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16"/><path d="M7 7h8l3-2v8l-3-2H7z"/><circle cx="13" cy="9" r="1.2"/></svg>`;
const SVG_IRON_PLOUGH = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17h10l5-6-3-2-6 5H4z"/><path d="M9 14L6 6h5"/></svg>`;

function rewindPolygonRingForD3(ring) {
  const a = d3Geo.geoArea({ type: 'Polygon', coordinates: [ring] });
  return a > 2 * Math.PI ? ring.slice().reverse() : ring;
}

let _cachedWorldAtlas = null;
function loadWorldAtlas() {
  if (!_cachedWorldAtlas) {
    const worldPath = path.join(ROOT_DIR, 'node_modules', 'world-atlas', 'countries-50m.json');
    const worldTopo = JSON.parse(fs.readFileSync(worldPath, 'utf8'));
    const byName = new Map();
    for (const g of worldTopo.objects.countries.geometries) {
      if (g.properties && g.properties.name) byName.set(g.properties.name, g);
    }
    const world110Path = path.join(ROOT_DIR, 'node_modules', 'world-atlas', 'countries-110m.json');
    const worldTopo110 = JSON.parse(fs.readFileSync(world110Path, 'utf8'));
    const byName110 = new Map();
    for (const g of worldTopo110.objects.countries.geometries) {
      if (g.properties && g.properties.name) byName110.set(g.properties.name, g);
    }
    _cachedWorldAtlas = { worldTopo, byName, worldTopo110, byName110 };
  }
  return _cachedWorldAtlas;
}

function buildDoggerlandVectorMapSvg() {
  const worldPath = path.join(ROOT_DIR, 'node_modules', 'world-atlas', 'countries-50m.json');
  const worldTopo = JSON.parse(fs.readFileSync(worldPath, 'utf8'));
  const byName = new Map();
  for (const g of worldTopo.objects.countries.geometries) {
    if (g.properties && g.properties.name) byName.set(g.properties.name, g);
  }

  const proj = d3Geo.geoMercator().center([1.2, 53.35]).scale(1160).translate([340, 152]);
  const geoPath = d3Geo.geoPath(proj);

  const europeNames = ['Ireland', 'France', 'Belgium', 'Netherlands', 'Germany', 'Denmark', 'Norway', 'Luxembourg'];
  const europePaths = europeNames
    .map((n) => byName.get(n))
    .filter(Boolean)
    .map((g) => geoPath(topojson.feature(worldTopo, g)))
    .filter(Boolean)
    .join(' ');

  const ukGeom = byName.get('United Kingdom');
  const ukPath = ukGeom ? geoPath(topojson.feature(worldTopo, ukGeom)) : '';

  const doggerRing = rewindPolygonRingForD3([
    [-1.6, 55.3],
    [1.6, 55.9],
    [5.2, 56.1],
    [8.3, 55.6],
    [8.2, 53.8],
    [5.2, 52.8],
    [2.6, 51.1],
    [1.4, 51.1],
    [1.8, 52.7],
    [0.2, 53.6],
    [-0.7, 54.6],
    [-1.6, 55.3],
  ]);
  const doggerPath = geoPath({ type: 'Polygon', coordinates: [doggerRing] });

  const sites = [
    { name: 'Star Carr', coords: [-0.41, 54.21], lx: 204, ly: 112, boxW: 76 },
    { name: 'Creswell Crags', coords: [-1.20, 53.26], lx: 204, ly: 154, boxW: 112 },
    { name: 'Happisburgh', coords: [1.53, 52.82], lx: 320, ly: 196, boxW: 94 },
    { name: 'Cheddar Gorge', coords: [-2.76, 51.28], lx: 222, ly: 224, boxW: 114 },
  ];

  const sitesSvg = sites
    .map((s) => {
      const [dx, dy] = proj(s.coords);
      const pillX = s.lx - s.boxW;
      const pillY = s.ly - 12;
      return `
        <line x1="${s.lx}" y1="${s.ly - 2}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#78350f" stroke-width="1.4" />
        <rect x="${pillX}" y="${pillY}" width="${s.boxW}" height="20" rx="4" fill="#ffffff" fill-opacity="0.94" stroke="#b45309" stroke-width="1" />
        <text x="${s.lx - 6}" y="${s.ly + 2}" text-anchor="end" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#292524">${esc(s.name)}</text>
        <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.8" fill="#b45309" stroke="#ffffff" stroke-width="1.6" />`;
    })
    .join('\n');

  return `
    <svg viewBox="0 0 700 306" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map showing Britain joined to mainland Europe by green Doggerland before melting ice flooded the North Sea">
      <defs>
        <marker id="floodArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,1 L7,4 L0,7 Z" fill="#1d4ed8" />
        </marker>
      </defs>
      <rect x="0" y="0" width="700" height="306" fill="#dbeafe" />
      <g>
        <path d="${doggerPath}" fill="#bbf7d0" stroke="#15803d" stroke-width="2" stroke-dasharray="7 4" />
        <path d="${europePaths}" fill="#f5f5f4" stroke="#78716c" stroke-width="1.1" />
        <path d="${ukPath}" fill="#fef3c7" stroke="#92400e" stroke-width="1.4" />
      </g>
      <g>
        <text x="382" y="34" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af">North Sea</text>
        <text x="252" y="280" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="600" fill="#1e40af">English Channel</text>
        <text x="492" y="254" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#57534e">Mainland Europe</text>

        <text x="436" y="128" text-anchor="middle" font-family="Lexend, sans-serif" font-size="15.5" font-weight="700" fill="#14532d">Doggerland</text>
        <text x="436" y="148" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="600" fill="#166534">(dry land before 6500 BC)</text>

        <path d="M 432 42 Q 440 74 438 104" fill="none" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="5 3" marker-end="url(#floodArrow)" />
        <rect x="456" y="41" width="224" height="50" rx="5" fill="#ffffff" fill-opacity="0.94" stroke="#93c5fd" stroke-width="1.1" />
        <text x="568" y="59" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#1e3a8a">Melting ice flooded</text>
        <text x="568" y="82" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#1e3a8a">Doggerland (c. 6500 BC)</text>

        ${sitesSvg}
      </g>
    </svg>`;
}

const ROMANS_THEME = {
  primary: '#991b1b',
  dark: '#1c1917',
  ink: '#0f172a',
  accent: '#d97706',
  tint: '#fef2f2',
  tintBorder: '#fecaca',
  surface: '#fafaf9',
  border: '#d6d3d1',
  muted: '#57534e',
};

function buildRomanBritainVectorMapSvg() {
  const worldPath = path.join(ROOT_DIR, 'node_modules', 'world-atlas', 'countries-50m.json');
  const worldTopo = JSON.parse(fs.readFileSync(worldPath, 'utf8'));
  const byName = new Map();
  for (const g of worldTopo.objects.countries.geometries) {
    if (g.properties && g.properties.name) byName.set(g.properties.name, g);
  }

  const proj = d3Geo.geoMercator().center([-1.15, 54.1]).scale(855).translate([326, 148]);
  const geoPath = d3Geo.geoPath(proj);

  const europeNames = ['France', 'Belgium', 'Netherlands', 'Germany', 'Luxembourg'];
  const europeGeoms = europeNames.map((n) => byName.get(n)).filter(Boolean);
  const europePaths = europeGeoms.length
    ? geoPath(topojson.merge(worldTopo, europeGeoms))
    : '';

  const irelandGeom = byName.get('Ireland');
  const irelandPath = irelandGeom ? geoPath(topojson.feature(worldTopo, irelandGeom)) : '';

  const ukGeom = byName.get('United Kingdom');
  const ukFeat = ukGeom ? topojson.feature(worldTopo, ukGeom) : null;
  const ukPath = ukFeat ? geoPath(ukFeat) : '';

  // Isolate mainland Britain + Anglesey + Isle of Wight so Northern Ireland stays shaded Outside Roman rule
  let gbPath = ukPath;
  if (ukFeat && ukFeat.geometry && ukFeat.geometry.type === 'MultiPolygon') {
    const gbPolys = ukFeat.geometry.coordinates.filter((poly) => {
      const xs = poly[0].map((c) => c[0]);
      const ys = poly[0].map((c) => c[1]);
      const maxLon = Math.max(...xs);
      const minLat = Math.min(...ys);
      // Exclude Northern Ireland (lon < -5.3, lat 54..55.4) and far northern Scottish islands (lat > 58.7)
      const isNI = maxLon < -5.3 && minLat > 53.8;
      const isFarNorthIsles = minLat > 58.7;
      return !isNI && !isFarNorthIsles;
    });
    gbPath = geoPath({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: gbPolys } });
  }

  const [wx1, wy1] = proj([-3.24, 54.94]);
  const [wx2, wy2] = proj([-1.52, 55.00]);
  const wallMidY = ((wy1 + wy2) / 2).toFixed(1);

  const toLine = (coordsArr) =>
    coordsArr
      .map((c, idx) => {
        const [x, y] = proj(c);
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const watlingPath = toLine([
    [1.35, 51.30],
    [-0.09, 51.51],
    [-0.34, 51.75],
    [-1.45, 52.52],
    [-2.89, 53.19],
  ]);
  const erminePath = toLine([
    [-0.09, 51.51],
    [-0.54, 53.23],
    [-1.08, 53.96],
    [-2.05, 55.00],
  ]);
  const fossePath = toLine([
    [-3.53, 50.72],
    [-2.36, 51.38],
    [-1.97, 51.72],
    [-0.54, 53.23],
  ]);

  const leftSites = [
    { name: "Hadrian's Wall (AD 122)", coords: [-2.45, 54.99], lx: 248, ly: 100, boxW: 168 },
    { name: 'Chester (-chester)', coords: [-2.89, 53.19], lx: 196, ly: 218, boxW: 136 },
    { name: 'Bath (Aquae Sulis)', coords: [-2.36, 51.38], lx: 204, ly: 256, boxW: 148 },
  ];

  const rightSites = [
    { name: 'Lancaster (-caster)', coords: [-2.80, 54.05], rx: 396, ry: 88, boxW: 146 },
    { name: 'York (Eboracum)', coords: [-1.08, 53.96], rx: 396, ry: 126, boxW: 136 },
    { name: 'Colchester', coords: [0.90, 51.89], rx: 396, ry: 164, boxW: 94 },
    { name: 'Londinium (London)', coords: [-0.09, 51.51], rx: 396, ry: 202, boxW: 152 },
    { name: 'Richborough (AD 43)', coords: [1.35, 51.30], rx: 396, ry: 240, boxW: 152 },
  ];

  const leftSvg = leftSites
    .map((s) => {
      const [dx, dy] = proj(s.coords);
      const pillX = s.lx - s.boxW;
      const pillY = s.ly - 11;
      return `
        <line x1="${s.lx}" y1="${s.ly}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#991b1b" stroke-width="1.4" />
        <rect x="${pillX}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.95" stroke="#991b1b" stroke-width="1.1" />
        <text x="${s.lx - 7}" y="${s.ly + 4}" text-anchor="end" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#1c1917">${esc(s.name)}</text>
        <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.3" fill="#991b1b" stroke="#ffffff" stroke-width="1.5" />`;
    })
    .join('\n');

  const rightSvg = rightSites
    .map((s) => {
      const [dx, dy] = proj(s.coords);
      const pillY = s.ry - 11;
      return `
        <line x1="${s.rx}" y1="${s.ry}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#991b1b" stroke-width="1.4" />
        <rect x="${s.rx}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.95" stroke="#991b1b" stroke-width="1.1" />
        <text x="${s.rx + 7}" y="${s.ry + 4}" text-anchor="start" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#1c1917">${esc(s.name)}</text>
        <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.3" fill="#991b1b" stroke="#ffffff" stroke-width="1.5" />`;
    })
    .join('\n');

  return `
    <svg viewBox="0 0 700 306" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of Roman Britannia showing Hadrian's Wall, straight Roman highways, and fortress towns">
      <defs>
        <clipPath id="britanniaSouthOfWall">
          <rect x="240" y="${wallMidY}" width="200" height="190" />
        </clipPath>
      </defs>
      <rect x="0" y="0" width="700" height="306" fill="#dbeafe" />
      <g>
        <path d="${europePaths}" fill="#f1f5f9" stroke="#64748b" stroke-width="1.1" />
        <path d="${irelandPath}" fill="#f1f5f9" stroke="#64748b" stroke-width="1.2" />
        <path d="${ukPath}" fill="#f1f5f9" stroke="#64748b" stroke-width="1.2" />
        <path d="${gbPath}" clip-path="url(#britanniaSouthOfWall)" fill="#fef3c7" stroke="#991b1b" stroke-width="1.4" />
        <path d="${watlingPath}" fill="none" stroke="#b45309" stroke-width="1.8" stroke-dasharray="4 3" />
        <path d="${erminePath}" fill="none" stroke="#b45309" stroke-width="1.8" stroke-dasharray="4 3" />
        <path d="${fossePath}" fill="none" stroke="#b45309" stroke-width="1.8" stroke-dasharray="4 3" />
        <line x1="${wx1.toFixed(1)}" y1="${wy1.toFixed(1)}" x2="${wx2.toFixed(1)}" y2="${wy2.toFixed(1)}" stroke="#991b1b" stroke-width="4.2" stroke-linecap="round" />
      </g>
      <g>
        <text x="196" y="54" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#334155">Caledonia</text>
        <text x="114" y="176" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#334155">Hibernia</text>
        <text x="530" y="42" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af">North Sea</text>
        <text x="184" y="288" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="600" fill="#1e40af">English Channel</text>
        <text x="445" y="286" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#334155">Roman Gaul (France)</text>
        ${leftSvg}
        ${rightSvg}
      </g>
    </svg>`;
}

const ANGLO_SAXONS_THEME = {
  primary: '#1e3a5f',
  dark: '#0f172a',
  ink: '#0f172a',
  accent: '#d97706',
  tint: '#f0f7ff',
  tintBorder: '#bfdbfe',
  surface: '#f8fafc',
  border: '#cbd5e1',
  muted: '#475569',
};

function buildAngloSaxonBritainVectorMapSvg() {
  const worldPath = path.join(ROOT_DIR, 'node_modules', 'world-atlas', 'countries-50m.json');
  const worldTopo = JSON.parse(fs.readFileSync(worldPath, 'utf8'));
  const byName = new Map();
  for (const g of worldTopo.objects.countries.geometries) {
    if (g.properties && g.properties.name) byName.set(g.properties.name, g);
  }

  const proj = d3Geo.geoMercator().center([2.2, 53.55]).scale(1020).translate([360, 155]);
  const geoPath = d3Geo.geoPath(proj);

  const europeNames = ['France', 'Belgium', 'Netherlands', 'Germany', 'Denmark', 'Norway'];
  const europePaths = europeNames
    .map((n) => byName.get(n))
    .filter(Boolean)
    .map((g) => geoPath(topojson.feature(worldTopo, g)))
    .filter(Boolean)
    .join(' ');

  const homelandNames = ['Denmark', 'Germany'];
  const homelandPaths = homelandNames
    .map((n) => byName.get(n))
    .filter(Boolean)
    .map((g) => geoPath(topojson.feature(worldTopo, g)))
    .filter(Boolean)
    .join(' ');

  const irelandGeom = byName.get('Ireland');
  const irelandPath = irelandGeom ? geoPath(topojson.feature(worldTopo, irelandGeom)) : '';

  const ukGeom = byName.get('United Kingdom');
  const ukFeat = ukGeom ? topojson.feature(worldTopo, ukGeom) : null;
  const ukPath = ukFeat ? geoPath(ukFeat) : '';

  // Isolate mainland Britain (exclude Northern Ireland & far northern Scottish isles)
  let gbPath = ukPath;
  if (ukFeat && ukFeat.geometry && ukFeat.geometry.type === 'MultiPolygon') {
    const gbPolys = ukFeat.geometry.coordinates.filter((poly) => {
      const xs = poly[0].map((c) => c[0]);
      const ys = poly[0].map((c) => c[1]);
      const maxLon = Math.max(...xs);
      const minLat = Math.min(...ys);
      const isNI = maxLon < -5.3 && minLat > 53.8;
      const isFarNorthIsles = minLat > 58.7;
      return !isNI && !isFarNorthIsles;
    });
    gbPath = geoPath({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: gbPolys } });
  }

  // Seven Anglo-Saxon kingdoms geographic clip (England south of Tweed/Forth and east of Wales/Cornwall)
  const heptarchyRing = rewindPolygonRingForD3([
    [-2.05, 55.82],
    [2.1, 55.2],
    [2.2, 50.8],
    [-3.75, 50.3],
    [-3.2, 51.35],
    [-2.7, 51.55],
    [-3.05, 52.3],
    [-3.1, 53.35],
    [-3.55, 54.5],
    [-3.4, 54.95],
    [-2.05, 55.82],
  ]);
  const heptarchyClipPath = geoPath({ type: 'Polygon', coordinates: [heptarchyRing] });

  // North Sea Homelands clip (Jutland, Angeln, and coastal Saxony)
  const homelandsRing = rewindPolygonRingForD3([
    [7.4, 57.6],
    [10.8, 57.6],
    [10.8, 54.45],
    [10.1, 52.8],
    [7.1, 52.8],
    [7.4, 57.6],
  ]);
  const homelandsClipPath = geoPath({ type: 'Polygon', coordinates: [homelandsRing] });

  const toLine = (coordsArr) =>
    coordsArr
      .map((c, idx) => {
        const [x, y] = proj(c);
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  // Internal Heptarchy boundary hints
  const borderNorthumbriaMercia = toLine([[-2.9, 53.6], [-0.15, 53.55]]);
  const borderMerciaEastAnglia = toLine([[-0.25, 52.95], [0.25, 52.05]]);
  const borderMerciaWessex = toLine([[-2.6, 51.75], [-0.3, 51.55]]);
  const borderEssexKentSussex = toLine([[0.15, 51.55], [1.1, 51.45]]);

  // Curved North Sea crossing routes (Jutes -> Kent, Angles -> East Anglia/Northumbria, Saxons -> Wessex/Essex)
  const [jx, jy] = proj([8.4, 56.1]);
  const [ax, ay] = proj([8.8, 54.7]);
  const [sx, sy] = proj([8.0, 53.6]);

  const [kX, kY] = proj([1.25, 51.3]);
  const [eaX, eaY] = proj([1.65, 52.45]);
  const [nX, nY] = proj([-1.25, 54.8]);
  const [wsX, wsY] = proj([-0.6, 50.85]);

  const routeJutes = `M ${jx.toFixed(1)},${jy.toFixed(1)} Q 418,162 ${(kX + 4).toFixed(1)},${(kY - 2).toFixed(1)}`;
  const routeAnglesEA = `M ${ax.toFixed(1)},${ay.toFixed(1)} Q 408,144 ${(eaX + 4).toFixed(1)},${eaY.toFixed(1)}`;
  const routeAnglesN = `M ${ax.toFixed(1)},${ay.toFixed(1)} Q 388,92 ${(nX + 6).toFixed(1)},${nY.toFixed(1)}`;
  const routeSaxons = `M ${sx.toFixed(1)},${sy.toFixed(1)} Q 408,214 ${(wsX + 6).toFixed(1)},${(wsY + 2).toFixed(1)}`;

  // Uncluttered callout pills with leader lines
  const leftPills = [
    { name: 'Northumbria', coords: [-1.45, 54.65], lx: 254, ly: 86, boxW: 102 },
    { name: 'Mercia', coords: [-1.45, 52.72], lx: 246, ly: 152, boxW: 66 },
    { name: 'Wessex', coords: [-1.65, 51.05], lx: 246, ly: 244, boxW: 72 },
    { name: 'Sussex', coords: [-0.35, 50.92], lx: 274, ly: 278, boxW: 64 },
  ];

  const rightPills = [
    { name: 'Jutland (Jutes)', coords: [9.2, 56.2], rx: 544, ry: 52, boxW: 124 },
    { name: 'Angeln (Angles)', coords: [9.6, 54.7], rx: 544, ry: 96, boxW: 132 },
    { name: 'Saxony (Saxons)', coords: [8.8, 53.4], rx: 544, ry: 144, boxW: 134 },
    { name: 'East Anglia', coords: [1.1, 52.35], rx: 486, ry: 204, boxW: 96 },
    { name: 'Essex', coords: [0.65, 51.8], rx: 486, ry: 234, boxW: 60 },
    { name: 'Kent', coords: [0.95, 51.25], rx: 486, ry: 264, boxW: 52 },
  ];

  const leftSvg = leftPills
    .map((s) => {
      const [dx, dy] = proj(s.coords);
      const pillX = s.lx - s.boxW;
      const pillY = s.ly - 11;
      return `
        <line x1="${s.lx}" y1="${s.ly}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#92400e" stroke-width="1.4" />
        <rect x="${pillX}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.95" stroke="#92400e" stroke-width="1.1" />
        <text x="${s.lx - 7}" y="${s.ly + 4}" text-anchor="end" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
        <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.1" fill="#92400e" stroke="#ffffff" stroke-width="1.5" />`;
    })
    .join('\n');

  const rightSvg = rightPills
    .map((s) => {
      const [dx, dy] = proj(s.coords);
      const pillY = s.ry - 11;
      const isHomeland = /Jutland|Angeln|Saxony/.test(s.name);
      const strokeCol = isHomeland ? '#15803d' : '#92400e';
      return `
        <line x1="${s.rx}" y1="${s.ry}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="${strokeCol}" stroke-width="1.4" />
        <rect x="${s.rx}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.95" stroke="${strokeCol}" stroke-width="1.1" />
        <text x="${s.rx + 7}" y="${s.ry + 4}" text-anchor="start" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
        <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.1" fill="${strokeCol}" stroke="#ffffff" stroke-width="1.5" />`;
    })
    .join('\n');

  return `
    <svg viewBox="0 0 700 306" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of early medieval Britain showing the North Sea crossing routes of the Angles, Saxons, and Jutes and the seven Anglo-Saxon kingdoms">
      <defs>
        <clipPath id="asvHeptarchyClip">
          <path d="${heptarchyClipPath}" />
        </clipPath>
        <clipPath id="asvHomelandsClip">
          <path d="${homelandsClipPath}" />
        </clipPath>
        <marker id="asvRouteArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,1 L7,4 L0,7 Z" fill="#15803d" />
        </marker>
      </defs>
      <rect x="0" y="0" width="700" height="306" fill="#dbeafe" />
      <g>
        <path d="${europePaths}" fill="#f1f5f9" stroke="#64748b" stroke-width="1.1" />
        <path d="${homelandPaths}" clip-path="url(#asvHomelandsClip)" fill="#bbf7d0" stroke="#15803d" stroke-width="1.3" />
        <path d="${irelandPath}" fill="#f1f5f9" stroke="#64748b" stroke-width="1.2" />
        <path d="${ukPath}" fill="#f1f5f9" stroke="#64748b" stroke-width="1.2" />
        <path d="${gbPath}" clip-path="url(#asvHeptarchyClip)" fill="#fef3c7" stroke="#92400e" stroke-width="1.4" />
        <path d="${borderNorthumbriaMercia}" fill="none" stroke="#b45309" stroke-width="1.2" stroke-dasharray="3 3" />
        <path d="${borderMerciaEastAnglia}" fill="none" stroke="#b45309" stroke-width="1.2" stroke-dasharray="3 3" />
        <path d="${borderMerciaWessex}" fill="none" stroke="#b45309" stroke-width="1.2" stroke-dasharray="3 3" />
        <path d="${borderEssexKentSussex}" fill="none" stroke="#b45309" stroke-width="1.2" stroke-dasharray="3 3" />
        <path d="${routeAnglesN}" fill="none" stroke="#15803d" stroke-width="2.1" stroke-dasharray="5 3" marker-end="url(#asvRouteArrow)" />
        <path d="${routeAnglesEA}" fill="none" stroke="#15803d" stroke-width="2.1" stroke-dasharray="5 3" marker-end="url(#asvRouteArrow)" />
        <path d="${routeJutes}" fill="none" stroke="#15803d" stroke-width="2.1" stroke-dasharray="5 3" marker-end="url(#asvRouteArrow)" />
        <path d="${routeSaxons}" fill="none" stroke="#15803d" stroke-width="2.1" stroke-dasharray="5 3" marker-end="url(#asvRouteArrow)" />
      </g>
      <g>
        <text x="140" y="38" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#334155">Picts &amp; Scots</text>
        <text x="78" y="158" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#334155">Ireland</text>
        <text x="82" y="198" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="600" fill="#475569">Wales (west)</text>
        <text x="406" y="34" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af">North Sea</text>
        <text x="110" y="284" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="600" fill="#1e40af">English Channel</text>
        ${leftSvg}
        ${rightSvg}
      </g>
    </svg>`;
}

function buildVikingLongshipVectorSvg() {
  return `
    <svg viewBox="0 0 700 132" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram of a Viking oak longship showing its carved dragon prow, square woollen sail, clinker hull planks, oars, and 1-metre shallow river draught">
      <rect x="0" y="0" width="700" height="132" fill="#f0f9ff" />
      <!-- Gentle sky & waterline sea -->
      <rect x="0" y="96" width="700" height="36" fill="#bae6fd" />
      <path d="M 0 96 Q 35 91 70 96 T 140 96 T 210 96 T 280 96 T 350 96 T 420 96 T 490 96 T 560 96 T 630 96 T 700 96" fill="none" stroke="#0284c7" stroke-width="2" />

      <!-- Mast & rigging -->
      <line x1="348" y1="8" x2="348" y2="86" stroke="#78350f" stroke-width="5" stroke-linecap="round" />
      <line x1="258" y1="20" x2="438" y2="20" stroke="#78350f" stroke-width="4" stroke-linecap="round" />
      <line x1="348" y1="10" x2="176" y2="76" stroke="#64748b" stroke-width="1.4" />
      <line x1="348" y1="10" x2="520" y2="76" stroke="#64748b" stroke-width="1.4" />

      <!-- Square woollen red & cream sail -->
      <rect x="266" y="22" width="164" height="54" rx="2" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.6" />
      <rect x="299" y="22" width="32" height="54" fill="#fef3c7" />
      <rect x="365" y="22" width="32" height="54" fill="#fef3c7" />
      <rect x="266" y="22" width="164" height="54" rx="2" fill="none" stroke="#7f1d1d" stroke-width="1.6" />

      <!-- Symmetrical clinker-built hull with dragon prow & curved stern -->
      <path d="M 142 64 C 138 42 152 34 166 36 C 174 37 172 47 160 49 L 158 55 C 166 64 176 74 196 78 L 502 78 C 522 74 532 62 536 42 C 538 35 546 37 545 48 C 542 74 522 103 486 105 L 210 105 C 174 103 152 84 142 64 Z" fill="#92400e" stroke="#451a03" stroke-width="2" />
      <!-- Dragon eye & snout detail -->
      <circle cx="155" cy="41" r="2.2" fill="#fef08a" />
      <!-- Overlapping clinker strake lines -->
      <path d="M 176 85 L 520 85" fill="none" stroke="#f59e0b" stroke-width="1.1" stroke-opacity="0.7" />
      <path d="M 186 92 L 510 92" fill="none" stroke="#f59e0b" stroke-width="1.1" stroke-opacity="0.7" />
      <path d="M 200 99 L 496 99" fill="none" stroke="#f59e0b" stroke-width="1.1" stroke-opacity="0.7" />

      <!-- Side steerboard rudder (right / stern) -->
      <path d="M 498 76 L 520 116 L 528 113 L 505 76 Z" fill="#b45309" stroke="#451a03" stroke-width="1.5" />

      <!-- Row of shields & oars -->
      <g>
        <circle cx="222" cy="79" r="7.5" fill="#fbbf24" stroke="#1e3a5f" stroke-width="1.8" />
        <circle cx="250" cy="79" r="7.5" fill="#1e3a5f" stroke="#fbbf24" stroke-width="1.8" />
        <circle cx="278" cy="79" r="7.5" fill="#fbbf24" stroke="#1e3a5f" stroke-width="1.8" />
        <circle cx="306" cy="79" r="7.5" fill="#1e3a5f" stroke="#fbbf24" stroke-width="1.8" />
        <circle cx="334" cy="79" r="7.5" fill="#fbbf24" stroke="#1e3a5f" stroke-width="1.8" />
        <circle cx="362" cy="79" r="7.5" fill="#1e3a5f" stroke="#fbbf24" stroke-width="1.8" />
        <circle cx="390" cy="79" r="7.5" fill="#fbbf24" stroke="#1e3a5f" stroke-width="1.8" />
        <circle cx="418" cy="79" r="7.5" fill="#1e3a5f" stroke="#fbbf24" stroke-width="1.8" />
        <circle cx="446" cy="79" r="7.5" fill="#fbbf24" stroke="#1e3a5f" stroke-width="1.8" />
        <circle cx="474" cy="79" r="7.5" fill="#1e3a5f" stroke="#fbbf24" stroke-width="1.8" />
      </g>
      <g stroke="#78350f" stroke-width="2.4" stroke-linecap="round">
        <line x1="236" y1="88" x2="250" y2="117" />
        <line x1="264" y1="88" x2="278" y2="117" />
        <line x1="292" y1="88" x2="306" y2="117" />
        <line x1="320" y1="88" x2="334" y2="117" />
        <line x1="348" y1="88" x2="362" y2="117" />
        <line x1="376" y1="88" x2="390" y2="117" />
        <line x1="404" y1="88" x2="418" y2="117" />
        <line x1="432" y1="88" x2="446" y2="117" />
        <line x1="460" y1="88" x2="474" y2="117" />
      </g>

      <!-- 1-metre shallow draught gauge on right -->
      <line x1="560" y1="96" x2="582" y2="96" stroke="#1e3a5f" stroke-width="1.8" />
      <line x1="560" y1="106" x2="582" y2="106" stroke="#1e3a5f" stroke-width="1.8" />
      <line x1="571" y1="96" x2="571" y2="106" stroke="#1e3a5f" stroke-width="2" />
      <rect x="588" y="88" width="98" height="24" rx="5" fill="#ffffff" stroke="#1e3a5f" stroke-width="1.2" />
      <text x="637" y="104" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e3a5f">1m draught</text>

      <!-- Numbered Callouts (1..4) with crisp leader ticks in >= 10pt Lexend -->
      <line x1="126" y1="36" x2="148" y2="39" stroke="#1e3a5f" stroke-width="2" />
      <circle cx="116" cy="36" r="12" fill="#1e3a5f" stroke="#ffffff" stroke-width="2" />
      <text x="116" y="41" text-anchor="middle" font-family="Lexend, sans-serif" font-size="14" font-weight="700" fill="#ffffff">1</text>

      <line x1="454" y1="48" x2="430" y2="48" stroke="#1e3a5f" stroke-width="2" />
      <circle cx="462" cy="48" r="12" fill="#1e3a5f" stroke="#ffffff" stroke-width="2" />
      <text x="462" y="53" text-anchor="middle" font-family="Lexend, sans-serif" font-size="14" font-weight="700" fill="#ffffff">2</text>

      <line x1="176" y1="108" x2="196" y2="93" stroke="#1e3a5f" stroke-width="2" />
      <circle cx="166" cy="112" r="12" fill="#1e3a5f" stroke="#ffffff" stroke-width="2" />
      <text x="166" y="117" text-anchor="middle" font-family="Lexend, sans-serif" font-size="14" font-weight="700" fill="#ffffff">3</text>

      <line x1="534" y1="114" x2="518" y2="104" stroke="#1e3a5f" stroke-width="2" />
      <circle cx="536" cy="116" r="12" fill="#1e3a5f" stroke="#ffffff" stroke-width="2" />
      <text x="536" y="121" text-anchor="middle" font-family="Lexend, sans-serif" font-size="14" font-weight="700" fill="#ffffff">4</text>
    </svg>`;
}

const ANCIENT_EGYPT_THEME = {
  primary: '#0f4c5c',
  dark: '#0f172a',
  ink: '#0f172a',
  accent: '#d97706',
  tint: '#f0fdfa',
  tintBorder: '#99f6e4',
  surface: '#fafaf9',
  border: '#cbd5e1',
  muted: '#475569',
};

function buildAncientEgyptNileVectorMapSvg() {
  const worldPath = path.join(ROOT_DIR, 'node_modules', 'world-atlas', 'countries-50m.json');
  const worldTopo = JSON.parse(fs.readFileSync(worldPath, 'utf8'));
  const byName = new Map();
  for (const g of worldTopo.objects.countries.geometries) {
    if (g.properties && g.properties.name) byName.set(g.properties.name, g);
  }

  const proj = d3Geo.geoMercator().center([30.8, 26.8]).scale(1160).translate([350, 154]);
  const geoPath = d3Geo.geoPath(proj);

  const neighborNames = ['Libya', 'Sudan', 'Chad', 'Israel', 'Palestine', 'Jordan', 'Saudi Arabia', 'Syria', 'Lebanon', 'Cyprus'];
  const neighborPaths = neighborNames
    .map((n) => byName.get(n))
    .filter(Boolean)
    .map((g) => geoPath(topojson.feature(worldTopo, g)))
    .filter(Boolean)
    .join(' ');

  const egyptGeom = byName.get('Egypt');
  const egyptPath = egyptGeom ? geoPath(topojson.feature(worldTopo, egyptGeom)) : '';

  const toLine = (coordsArr) =>
    coordsArr
      .map((c, idx) => {
        const [x, y] = proj(c);
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const nileMainCoords = [
    [30.55, 20.0],
    [30.92, 21.35],
    [31.42, 22.15],
    [31.63, 22.34],
    [32.18, 22.85],
    [32.89, 24.09],
    [32.92, 24.55],
    [32.55, 25.30],
    [32.64, 25.69],
    [32.78, 26.16],
    [32.02, 26.20],
    [31.69, 26.56],
    [31.18, 27.18],
    [30.90, 27.65],
    [30.76, 28.25],
    [31.11, 29.07],
    [31.22, 29.87],
    [31.23, 30.08],
  ];
  const nileRosettaCoords = [
    [31.23, 30.08],
    [30.92, 30.58],
    [30.74, 30.95],
    [30.40, 31.44],
  ];
  const nileDamiettaCoords = [
    [31.23, 30.08],
    [31.28, 30.58],
    [31.48, 31.05],
    [31.84, 31.51],
  ];

  const nileMainPath = toLine(nileMainCoords);
  const nileRosettaPath = toLine(nileRosettaCoords);
  const nileDamiettaPath = toLine(nileDamiettaCoords);

  const kemetDeltaRing = rewindPolygonRingForD3([
    [31.23, 30.02],
    [30.15, 31.22],
    [31.05, 31.56],
    [32.22, 31.28],
    [31.23, 30.02],
  ]);
  const kemetDeltaPath = geoPath({ type: 'Polygon', coordinates: [kemetDeltaRing] });

  const leftSites = [
    { name: 'Alexandria', coords: [29.92, 31.20], lx: 218, ly: 52, boxW: 94 },
    { name: 'Giza & Great Sphinx', coords: [31.08, 30.04], lx: 242, ly: 90, boxW: 158 },
    { name: 'Amarna', coords: [30.90, 27.65], lx: 246, ly: 174, boxW: 72 },
    { name: 'Valley of the Kings', coords: [32.54, 25.77], lx: 256, ly: 212, boxW: 148 },
  ];

  const rightSites = [
    { name: 'Lower Egypt (Nile Delta)', coords: [31.12, 30.88], rx: 472, ry: 48, boxW: 186 },
    { name: 'Memphis & Saqqara', coords: [31.26, 29.80], rx: 472, ry: 88, boxW: 162 },
    { name: 'Thebes (Luxor & Karnak)', coords: [32.74, 25.65], rx: 488, ry: 170, boxW: 184 },
    { name: 'Aswan (1st Cataract)', coords: [32.89, 24.09], rx: 488, ry: 210, boxW: 162 },
    { name: 'Abu Simbel', coords: [31.63, 22.34], rx: 488, ry: 250, boxW: 100 },
  ];

  const leftSvg = leftSites
    .map((s) => {
      const [dx, dy] = proj(s.coords);
      const pillX = s.lx - s.boxW;
      const pillY = s.ly - 11;
      return `
        <line x1="${s.lx}" y1="${s.ly}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#0f4c5c" stroke-width="1.4" />
        <rect x="${pillX}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.95" stroke="#0f4c5c" stroke-width="1.1" />
        <text x="${s.lx - 7}" y="${s.ly + 4}" text-anchor="end" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
        <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.2" fill="#b45309" stroke="#ffffff" stroke-width="1.5" />`;
    })
    .join('\n');

  const rightSvg = rightSites
    .map((s) => {
      const [dx, dy] = proj(s.coords);
      const pillY = s.ry - 11;
      return `
        <line x1="${s.rx}" y1="${s.ry}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#0f4c5c" stroke-width="1.4" />
        <rect x="${s.rx}" y="${pillY}" width="${s.boxW}" height="22" rx="4" fill="#ffffff" fill-opacity="0.95" stroke="#0f4c5c" stroke-width="1.1" />
        <text x="${s.rx + 7}" y="${s.ry + 4}" text-anchor="start" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#0f172a">${esc(s.name)}</text>
        <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.2" fill="#b45309" stroke="#ffffff" stroke-width="1.5" />`;
    })
    .join('\n');

  return `
    <svg viewBox="0 0 700 306" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of Ancient Egypt showing the River Nile flowing north from Upper Egypt to Lower Egypt's Nile Delta, fertile Kemet valley, and dry Deshret desert">
      <defs>
        <clipPath id="egyptLandClip">
          <path d="${egyptPath}" />
        </clipPath>
        <marker id="nileFlowArrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M0,1 L7,4 L0,7 Z" fill="#1d4ed8" />
        </marker>
      </defs>
      <rect x="0" y="0" width="700" height="306" fill="#dbeafe" />
      <g>
        <path d="${neighborPaths}" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.1" />
        <path d="${egyptPath}" fill="#fef3c7" stroke="#92400e" stroke-width="1.5" />
        <g clip-path="url(#egyptLandClip)">
          <path d="${kemetDeltaPath}" fill="#bbf7d0" stroke="#15803d" stroke-width="1.2" />
          <path d="${nileMainPath}" fill="none" stroke="#bbf7d0" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
        </g>
        <path d="${nileMainPath}" fill="none" stroke="#0284c7" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
        <path d="${nileRosettaPath}" fill="none" stroke="#0284c7" stroke-width="2.4" stroke-linecap="round" />
        <path d="${nileDamiettaPath}" fill="none" stroke="#0284c7" stroke-width="2.4" stroke-linecap="round" />
        <path d="M 332 238 L 332 186" fill="none" stroke="#1d4ed8" stroke-width="2.4" marker-end="url(#nileFlowArrow)" />
      </g>
      <g>
        <text x="355" y="24" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af">Mediterranean Sea</text>
        <text x="424" y="148" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#1e40af" style="paint-order: stroke; stroke: rgba(255,255,255,0.88); stroke-width: 3.5px;">Red Sea</text>
        <text x="112" y="135" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#92400e">Sahara Desert</text>
        <text x="114" y="256" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13.5" font-weight="700" fill="#0f4c5c">Upper Egypt (South)</text>
        <text x="275" y="286" text-anchor="middle" font-family="Lexend, sans-serif" font-size="13" font-weight="700" fill="#1d4ed8">Nile flows north</text>
        ${leftSvg}
        ${rightSvg}
      </g>
    </svg>`;
}

function buildEgyptianSocialPyramidNativeHtml(captionText) {
  const tiers = [
    {
      num: '1',
      cls: 'eg-tier-1',
      title: 'The Pharaoh',
      desc: 'Living god-king or queen who kept order and led armies.',
    },
    {
      num: '2',
      cls: 'eg-tier-2',
      title: 'Viziers, Priests & Nobles',
      desc: 'Chief ministers ran taxes and judges; priests cared for temples.',
    },
    {
      num: '3',
      cls: 'eg-tier-3',
      title: 'Scribes, Doctors & Officers',
      desc: 'Read and wrote 700+ hieroglyphs on scrolls and stone.',
    },
    {
      num: '4',
      cls: 'eg-tier-4',
      title: 'Skilled Craftworkers & Masons',
      desc: 'Potters, weavers, blue-glaze artists, and paid pyramid builders.',
    },
    {
      num: '5',
      cls: 'eg-tier-5',
      title: 'Peasant Farmers (Over 80%)',
      desc: 'Grew wheat and flax; paid grain taxes; built tombs in flood season.',
    },
  ];
  const tiersHtml = tiers
    .map(
      (t) => `
        <div class="eg-pyramid-tier ${t.cls}">
          <span class="eg-tier-num">${t.num}</span>
          <div class="eg-tier-body">
            <div class="eg-tier-title">${esc(t.title)}</div>
            <div class="eg-tier-desc">${esc(t.desc)}</div>
          </div>
        </div>`
    )
    .join('\n');

  return `
    <figure class="native-graphic-card ng-pyramid-card">
      <div class="ng-banner ng-banner-egypt">
        <span class="ng-banner-title">Who Was Who in Ancient Egypt?</span>
        <span class="ng-banner-sub">The Social Pyramid • Fewer Rulers at Top, Millions Below</span>
      </div>
      <div class="eg-pyramid-stage">
        ${tiersHtml}
      </div>
      <figcaption class="plate-caption">${esc(captionText)}</figcaption>
    </figure>`;
}

const WAVE_1_UNIT_BUNDLES = [
  require('./ks2_units/ks2_ancient_greece.cjs'),
  require('./ks2_units/ks2_early_islamic_baghdad.cjs'),
  require('./ks2_units/ks2_maya_civilisation.cjs'),
  require('./ks2_units/ks2_kingdom_of_benin.cjs'),
  require('./ks2_units/ks2_victorian_britain.cjs'),
  require('./ks2_units/ks2_crime_and_punishment.cjs'),
  require('./ks2_units/ks2_local_history_detective.cjs'),
  require('./ks2_units/ks2_ww2.cjs'),
].map((createUnitBundle) =>
  createUnitBundle({
    esc,
    loadWorldAtlas,
    rewindPolygonRingForD3,
    d3Geo,
    topojson,
  })
);

const EXTRA_UNIT_CSS = WAVE_1_UNIT_BUNDLES.map((b) => b.extraCss || '').join('\n');

const NATIVE_PRINT_GRAPHICS = {
  ...Object.assign({}, ...WAVE_1_UNIT_BUNDLES.map((b) => b.nativePrintGraphics || {})),
  'prehistoric_britain_doggerland_map_ks2.png': (captionText) => `
    <figure class="native-graphic-card d3-native-map d3-doggerland-map">
      <div class="d3-map-svg-wrap">
        ${buildDoggerlandVectorMapSvg()}
      </div>
      <div class="d3-map-key">
        <span class="d3-key-item"><span class="d3-swatch d3-swatch-land"></span>Britain &amp; Europe today</span>
        <span class="d3-key-item"><span class="d3-swatch d3-swatch-dogger"></span>Doggerland (before 6500 BC)</span>
        <span class="d3-key-item"><span class="d3-dot-swatch"></span>Lesson 1 site</span>
      </div>
      <figcaption class="plate-caption">${esc(captionText)}</figcaption>
    </figure>`,
  'roman_britain_map_ks2.png': (captionText) => `
    <figure class="native-graphic-card d3-native-map d3-romans-map">
      <div class="d3-map-svg-wrap">
        ${buildRomanBritainVectorMapSvg()}
      </div>
      <div class="d3-map-key">
        <span class="d3-key-item"><span class="d3-swatch d3-swatch-britannia"></span>Roman Britannia (AD 43–410)</span>
        <span class="d3-key-item"><span class="d3-swatch d3-swatch-outside"></span>Outside Roman rule</span>
        <span class="d3-key-item"><span class="d3-line-swatch"></span>Hadrian’s Wall &amp; Roman roads</span>
      </div>
      <figcaption class="plate-caption">${esc(captionText)}</figcaption>
    </figure>`,
  'stone_bronze_iron_tools_comparison_ks2.png': (captionText) => `
    <figure class="native-graphic-card">
      <div class="ng-banner">
        <span class="ng-banner-title">How Tools Changed Britain</span>
        <span class="ng-banner-sub">From Chipped Flint to Cast Bronze &amp; Hammered Iron</span>
      </div>
      <div class="ng-cols">
        <div class="ng-col ng-col-stone">
          <div class="ng-col-hdr">
            <span class="ng-icon">${SVG_FLINT_AXE}</span>
            <div>
              <div class="ng-col-title">1. Stone Age</div>
              <div class="ng-col-dates">c. 850,000–2500 BC</div>
            </div>
          </div>
          <div class="ng-rows">
            <div class="ng-row"><strong>Made from:</strong> Hard flint stone, antler &amp; wood</div>
            <div class="ng-row"><strong>Made by:</strong> Chipped (knapped) or rubbed smooth</div>
            <div class="ng-row"><strong>Star tools:</strong> Handaxes, sickles &amp; stone axes</div>
          </div>
          <div class="ng-pill">Sharp, but snapped easily</div>
        </div>

        <div class="ng-col ng-col-bronze">
          <div class="ng-col-hdr">
            <span class="ng-icon">${SVG_BRONZE_AXE}</span>
            <div>
              <div class="ng-col-title">2. Bronze Age</div>
              <div class="ng-col-dates">c. 2500–800 BC</div>
            </div>
          </div>
          <div class="ng-rows">
            <div class="ng-row"><strong>Made from:</strong> 9 parts copper + 1 part tin</div>
            <div class="ng-row"><strong>Made by:</strong> Melted (smelted) &amp; poured in moulds</div>
            <div class="ng-row"><strong>Star tools:</strong> Cast axes, daggers &amp; shields</div>
          </div>
          <div class="ng-pill">Could be re-cast, but rare</div>
        </div>

        <div class="ng-col ng-col-iron">
          <div class="ng-col-hdr">
            <span class="ng-icon">${SVG_IRON_PLOUGH}</span>
            <div>
              <div class="ng-col-title">3. Iron Age</div>
              <div class="ng-col-dates">c. 800 BC–AD 43</div>
            </div>
          </div>
          <div class="ng-rows">
            <div class="ng-row"><strong>Made from:</strong> Common reddish iron ore rock</div>
            <div class="ng-row"><strong>Made by:</strong> Heated in furnaces &amp; hammered</div>
            <div class="ng-row"><strong>Star tools:</strong> Heavy ploughs, saws &amp; swords</div>
          </div>
          <div class="ng-pill">Harder &amp; easy to find locally</div>
        </div>
      </div>
      <figcaption class="plate-caption">${esc(captionText)}</figcaption>
    </figure>`,
  'anglo_saxon_viking_britain_map_ks2.png': (captionText) => `
    <figure class="native-graphic-card d3-native-map d3-asv-map">
      <div class="d3-map-svg-wrap">
        ${buildAngloSaxonBritainVectorMapSvg()}
      </div>
      <div class="d3-map-key">
        <span class="d3-key-item"><span class="d3-swatch d3-swatch-heptarchy"></span>Seven Anglo-Saxon Kingdoms (Heptarchy)</span>
        <span class="d3-key-item"><span class="d3-swatch d3-swatch-homelands"></span>North Sea Homelands &amp; Crossing Routes</span>
      </div>
      <figcaption class="plate-caption">${esc(captionText)}</figcaption>
    </figure>`,
  'viking_longship_anatomy_ks2.png': (captionText) => `
    <figure class="native-graphic-card ng-longship-card">
      <div class="ng-banner ng-banner-viking">
        <span class="ng-banner-title">Inside a Clinker-Built Viking Longship</span>
        <span class="ng-banner-sub">Fast at Sea • 1-Metre Shallow River Draught</span>
      </div>
      <div class="ng-ship-diagram">
        ${buildVikingLongshipVectorSvg()}
      </div>
      <div class="ng-ship-grid">
        <div class="ng-ship-cell">
          <div class="ng-ship-cell-hdr"><span class="ng-badge-num">1</span> Dragon Prow &amp; Twin Ends</div>
          <div class="ng-ship-cell-txt">Carved beast head frightened enemies; identical pointed ends let crews reverse fast.</div>
        </div>
        <div class="ng-ship-cell">
          <div class="ng-ship-cell-hdr"><span class="ng-badge-num">2</span> Woven Wool Sail &amp; Oars</div>
          <div class="ng-ship-cell-txt">Wide wool sail caught ocean winds; crews dropped the mast to row up narrow rivers.</div>
        </div>
        <div class="ng-ship-cell">
          <div class="ng-ship-cell-hdr"><span class="ng-badge-num">3</span> Clinker-Built Oak Hull</div>
          <div class="ng-ship-cell-txt">Overlapping split oak planks (strakes) pinned with iron rivets flexed safely over waves.</div>
        </div>
        <div class="ng-ship-cell">
          <div class="ng-ship-cell-hdr"><span class="ng-badge-num">4</span> Steerboard &amp; 1m Draught</div>
          <div class="ng-ship-cell-txt">Right-side rudder ("starboard") and 1-metre keel let ships beach directly on sand.</div>
        </div>
      </div>
      <figcaption class="plate-caption">${esc(captionText)}</figcaption>
    </figure>`,
  'ancient_egypt_nile_map_ks2.png': (captionText) => `
    <figure class="native-graphic-card d3-native-map d3-egypt-map">
      <div class="d3-map-svg-wrap">
        ${buildAncientEgyptNileVectorMapSvg()}
      </div>
      <div class="d3-map-key">
        <span class="d3-key-item"><span class="d3-swatch d3-swatch-kemet"></span>Kemet ("Black Land" fertile Nile &amp; Delta)</span>
        <span class="d3-key-item"><span class="d3-swatch d3-swatch-deshret"></span>Deshret ("Red Land" Sahara Desert)</span>
      </div>
      <figcaption class="plate-caption">${esc(captionText)}</figcaption>
    </figure>`,
  'egyptian_social_pyramid_ks2.png': (captionText) => buildEgyptianSocialPyramidNativeHtml(captionText),
};

async function classifyBlockVisual(relUrl, embedAssets = 'inline', unitConfig = {}) {
  const clean = String(relUrl || '').replace(/^\//, '');
  const abs = path.join(PUBLIC_DIR, clean);
  const filename = path.basename(clean).toLowerCase();

  if (NATIVE_PRINT_GRAPHICS[filename]) {
    return {
      width: 0,
      height: 0,
      aspectRatio: 1.5,
      ext: '.png',
      isGraphic: true,
      isNativeGraphic: true,
      nativeRenderer: NATIVE_PRINT_GRAPHICS[filename],
      isPortrait: false,
      useContain: false,
      imgPos: 'center 45%',
      dataUri: '',
    };
  }

  const dims = getImageDimensions(abs);
  const forcePhotoSet = new Set((unitConfig.forcePhotoImages || []).map((n) => n.toLowerCase()));
  const isGraphic =
    !forcePhotoSet.has(filename) &&
    (dims.ext === '.png' || /(?:map|comparison|chart|timeline|diagram)/i.test(filename));
  const isPortrait = !isGraphic && dims.aspectRatio > 0 && dims.aspectRatio < 0.85;
  const containSet = new Set((unitConfig.containImages || []).map((n) => n.toLowerCase()));
  const useContain = !isGraphic && !isPortrait && containSet.has(filename);
  const imgPos = (unitConfig.imagePositions && unitConfig.imagePositions[filename]) || 'center 45%';
  const containBg = (unitConfig.containBgColors && unitConfig.containBgColors[filename]) || '#ffffff';

  if (isGraphic) {
    const prepped = await prepareGraphicDataUri(relUrl, null, embedAssets);
    return {
      ...dims,
      width: prepped.width || dims.width,
      height: prepped.height || dims.height,
      aspectRatio: prepped.aspectRatio || dims.aspectRatio,
      isGraphic: true,
      isNativeGraphic: false,
      isPortrait: false,
      useContain: false,
      imgPos: 'center center',
      containBg: '#ffffff',
      dataUri: prepped.dataUri,
    };
  }

  return {
    ...dims,
    isGraphic: false,
    isNativeGraphic: false,
    isPortrait,
    useContain,
    imgPos,
    containBg,
    dataUri: await resolveImageSrc(relUrl, embedAssets),
  };
}

const DEFAULT_STONE_AGE_FOUR_AGES = [
  {
    num: 1,
    title: '1. Old & Middle Stone Age',
    dates: 'c. 850,000–4000 BC',
    color: '#78350f',
    bgTint: '#fffbeb',
    image: '/units/ks2_stone_to_iron_age/assets/star_carr_antler_headdress.jpg',
    imagePos: 'center center',
    homes: 'Limestone caves and seasonal lakeside camps.',
    tools: 'Chipped flint handaxes; hunted mammoths and red deer.',
    change: 'Melting ice drowned Doggerland and made Britain an island.',
  },
  {
    num: 2,
    title: '2. New Stone Age (Neolithic)',
    dates: 'c. 4000–2500 BC',
    color: '#3f6212',
    bgTint: '#f7fee7',
    image: '/units/ks2_stone_to_iron_age/assets/skara_brae_orkney_village.jpg',
    imagePos: 'center center',
    homes: 'Permanent stone villages like Skara Brae and thatched farms.',
    tools: 'Polished stone axes and flint sickles; grew wheat and kept sheep.',
    change: 'Farming let families stay in one place and build Stonehenge.',
  },
  {
    num: 3,
    title: '3. The Bronze Age',
    dates: 'c. 2500–800 BC',
    color: '#b45309',
    bgTint: '#fff7ed',
    image: '/units/ks2_stone_to_iron_age/assets/mold_bronze_age_gold_cape.jpg',
    imagePos: 'center center',
    homes: 'Wooden stilt roundhouses built above Fenland rivers (Must Farm).',
    tools: 'Melted copper and tin in stone moulds to cast tough bronze axes.',
    change: 'Metal trade across the Channel created wealthy leaders.',
  },
  {
    num: 4,
    title: '4. The Iron Age',
    dates: 'c. 800 BC–AD 43',
    color: '#1e40af',
    bgTint: '#eff6ff',
    image: '/units/ks2_stone_to_iron_age/assets/castell_henllys_hillfort_roundhouse.jpg',
    imagePos: 'center center',
    homes: 'Cosy wattle-and-daub roundhouses inside giant hilltop forts.',
    tools: 'Hammered local iron ore into heavy ploughs and rotary querns.',
    change: 'Celtic tribes grew stronger until Rome invaded in AD 43.',
  },
];

const DEFAULT_STONE_AGE_PARTNER_CHECKS = [
  { q: 'How did melting ice turn Britain into an island?', page: 'p. 3' },
  { q: 'Why did Skara Brae families make furniture from stone?', page: 'p. 5' },
  { q: "How did builders move Stonehenge's 25-tonne sarsens?", page: 'p. 7' },
  { q: 'Which two metals did smiths melt to cast bronze?', page: 'p. 9' },
  { q: "Why did wet mud save Must Farm's wood and cloth?", page: 'p. 11' },
  { q: 'Why could more villages own iron tools than bronze?', page: 'p. 12' },
];

const DEFAULT_STONE_AGE_PICTURE_WORD_BANK = [
  {
    term: 'Knapping',
    helper: 'Knap-ping',
    def: 'Chipping sharp flakes off flint stone to make handaxes and blades.',
    image: '/units/ks2_stone_to_iron_age/assets/palaeolithic_flint_handaxe.jpg',
    imgStyle: 'object-fit: cover; object-position: 22% center;',
  },
  {
    term: 'Doggerland',
    helper: 'Dog-ger-land',
    def: 'Green land bridge linking Britain to Europe before rising seas flooded it.',
    image: '/units/ks2_stone_to_iron_age/assets/prehistoric_britain_doggerland_map_ks2.png',
    cropRegion: { left: 1080, top: 680, width: 1120, height: 900 },
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Sickle',
    helper: 'Sick-le',
    def: 'Curved sharp flint blade used by early farmers to slice ripe wheat.',
    image: '/units/ks2_stone_to_iron_age/assets/neolithic_flint_sickle_blade.jpg',
    imgStyle: 'object-fit: contain; background: #ffffff;',
  },
  {
    term: 'Long Barrow',
    helper: 'Long Bar-row',
    def: 'Long earth-and-chalk mound with stone chambers built for ancestors.',
    image: '/units/ks2_stone_to_iron_age/assets/west_kennet_long_barrow_stones.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Skara Brae',
    helper: 'Ska-ra Brae',
    def: '5,000-year-old Neolithic stone village on Orkney, uncovered by a storm.',
    image: '/units/ks2_stone_to_iron_age/assets/skara_brae_orkney_village.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Trilithon',
    helper: 'Tri-li-thon',
    def: 'Giant three-stone arch at Stonehenge: two uprights holding one top lintel.',
    image: '/units/ks2_stone_to_iron_age/assets/stonehenge_sarsen_trilithons.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Solstice',
    helper: 'Sol-stice',
    def: 'Longest summer day or shortest winter day, lined up with Stonehenge.',
    image: '/units/ks2_stone_to_iron_age/assets/banner_unit_hero.jpg',
    imgStyle: 'object-fit: cover; object-position: center 75%;',
  },
  {
    term: 'Mould',
    helper: 'Lesson 4',
    isLessonTag: true,
    def: 'Hollow two-piece stone shape used to cast glowing liquid bronze.',
    image: '/units/ks2_stone_to_iron_age/assets/bronze_age_two_piece_axe_mould.jpg',
    imgStyle: 'object-fit: cover; background: #1c1917;',
  },
  {
    term: 'Waterlogged',
    helper: 'Wa-ter-logged',
    def: 'Soaked in airless river mud, stopping ancient wood and pots from rotting.',
    image: '/units/ks2_stone_to_iron_age/assets/must_farm_charred_storage_pot.jpg',
    imgStyle: 'object-fit: cover; object-position: center 20%;',
  },
  {
    term: 'Sewn-plank boat',
    helper: 'Lesson 5',
    isLessonTag: true,
    def: 'Seagoing Bronze Age oak ship stitched together with twisted yew branches.',
    image: '/units/ks2_stone_to_iron_age/assets/dover_bronze_age_oak_boat.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Hillfort',
    helper: 'Hill-fort',
    def: 'Hilltop settlement ringed by giant earth ramparts to guard a Celtic tribe.',
    image: '/units/ks2_stone_to_iron_age/assets/maiden_castle_earth_ramparts.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Torc',
    helper: 'Lesson 6',
    isLessonTag: true,
    def: 'Heavy neck ring twisted from gleaming gold wire and worn by Celtic leaders.',
    image: '/units/ks2_stone_to_iron_age/assets/snettisham_twisted_gold_torc.jpg',
    imgStyle: 'object-fit: cover;',
  },
];

const DEFAULT_STONE_AGE_MILESTONES = [
  {
    date: 'c. 850,000–6500 BC',
    title: 'Ice Age Hunters & Sunken Doggerland',
    pages: 'pp. 2–3',
    desc: 'Early families left footprints at Happisburgh, chipped flint handaxes, and walked green Doggerland before rising meltwaters turned Britain into an island.',
  },
  {
    date: 'c. 4000–2500 BC',
    title: 'First Farmers & Skara Brae',
    pages: 'pp. 4–5',
    desc: 'Boats brought wheat, barley, sheep, and cattle to Britain, letting families build stone tombs and cosy flagstone homes at Skara Brae in Orkney.',
  },
  {
    date: 'c. 3000–2200 BC',
    title: 'Stonehenge & Solstice Feasts',
    pages: 'pp. 6–7',
    desc: 'Teams hauled spotted bluestones from Wales, locked 25-tonne sarsen trilithons together, and aligned the Heel Stone with the Midsummer and Midwinter sun.',
  },
  {
    date: 'c. 2400–1500 BC',
    title: 'Beaker Settlers & Cast Bronze',
    pages: 'pp. 8–9',
    desc: 'Newcomers like the Amesbury Archer brought copper and tin smelting so smiths could pour tough liquid bronze into moulds for sharper axes and shields.',
  },
  {
    date: 'c. 1550–850 BC',
    title: 'Must Farm & Seagoing Oak Boats',
    pages: 'pp. 10–11',
    desc: 'Wet Cambridgeshire mud preserved Must Farm’s burnt stilt roundhouses, porridge bowls, woven cloth, and oldest wheel, while sewn oak boats crossed the Channel.',
  },
  {
    date: 'c. 800 BC–AD 43',
    title: 'Iron Age Celts & Giant Hillforts',
    pages: 'pp. 12–13',
    desc: 'Blacksmiths hammered local iron ore into strong ploughs and tools as Celtic tribes built giant hillforts like Maiden Castle before Rome invaded in AD 43.',
  },
];

const DEFAULT_STONE_AGE_BIG_IDEAS = [
  {
    label: '1. Busting the "Clumsy Caveman" Myth:',
    text: 'Look back at Stonehenge’s mortise-and-tenon joints, Skara Brae’s indoor stone drains, Must Farm’s woven cloth, and Snettisham gold torcs. What evidence best proves prehistoric people were skilled engineers and artists?',
  },
  {
    label: '2. Next Stop — Roman Britain (AD 43):',
    text: 'When Emperor Claudius’s legions arrive in AD 43, Britain has rich iron farms, gold coins, and hilltop forts. Which strengths and weaknesses will Celtic tribes face when they meet the Roman army?',
  },
];

const ROMANS_FOUR_ERAS = [
  {
    num: 1,
    title: '1. Iron Age Celtic Tribes',
    dates: 'c. 500 BC–AD 43',
    color: '#92400e',
    image: '/units/ks2_romans/assets/butser_iron_age_roundhouse.jpg',
    imagePos: 'center center',
    bullets: [
      { label: 'Homes', text: 'Thatched wattle-and-daub roundhouses inside giant earth hillforts.' },
      { label: 'Life & Trade', text: 'Tribes farmed wheat, twisted gold torcs, and traded tin for gold coins.' },
      { label: 'Big Change', text: 'Julius Caesar landed twice (55–54 BC), but Britain stayed independent.' },
    ],
  },
  {
    num: 2,
    title: '2. Roman Conquest & Rebellion',
    dates: 'AD 43–61',
    color: '#991b1b',
    image: '/units/ks2_romans/assets/banner_unit_hero.jpg',
    imagePos: 'center 35%',
    bullets: [
      { label: 'Army & Rule', text: '40,000 Roman legionaries invaded in AD 43 behind locked testudo shields.' },
      { label: 'Resistance', text: 'Queen Boudicca burned three towns before losing at Watling Street.' },
      { label: 'Big Change', text: 'Southern Britain became a Roman province paying heavy taxes.' },
    ],
  },
  {
    num: 3,
    title: '3. Roman Towns, Baths & Frontier',
    dates: 'AD 61–400',
    color: '#b45309',
    image: '/units/ks2_romans/assets/great_bath_aquae_sulis.jpg',
    imagePos: 'center center',
    bullets: [
      { label: 'Towns & Roads', text: '10,000 miles of straight stone roads linked busy forums and steam baths.' },
      { label: 'Frontier', text: "Hadrian's 73-mile stone wall was guarded by soldiers from three continents." },
      { label: 'Countryside', text: 'Rich elites built mosaic villas, while 9 in 10 rural Britons kept roundhouses.' },
    ],
  },
  {
    num: 4,
    title: '4. Legions Leave & Lasting Legacy',
    dates: 'AD 410 & Today',
    color: '#1e40af',
    image: '/units/ks2_romans/assets/wheeldale_roman_road_yorkshire.jpg',
    imagePos: 'center center',
    bullets: [
      { label: 'Leaving Britain', text: 'Coastal raids struck; in AD 410 Honorius told towns to defend themselves.' },
      { label: 'Towns & Hoards', text: 'Bathhouses crumbled while anxious families buried silver hoards.' },
      { label: 'Lasting Legacy', text: 'London, -chester towns, straight A-roads, ABC letters, numerals, and months.' },
    ],
  },
];

const ROMANS_PARTNER_CHECKS = [
  { q: 'Why did roundhouses have a thatched roof with no chimney?', page: 'p. 3' },
  { q: 'How did the Roman testudo ("tortoise") wall protect legionaries?', page: 'p. 5' },
  { q: 'What buried clue in London proves Boudicca burned Roman towns?', page: 'p. 7' },
  { q: 'Why did Emperor Hadrian build milecastles along his 73-mile wall?', page: 'p. 9' },
  { q: 'How did hypocaust heating keep Roman bathhouses and villas warm?', page: 'p. 11' },
  { q: 'Why did rich families bury silver hoards around AD 410?', page: 'p. 13' },
];

const ROMANS_PICTURE_WORD_BANK = [
  {
    term: 'Hillfort',
    helper: 'Hill-fort',
    def: 'Hilltop town ringed with steep earth ramparts, ditches, and wooden fences.',
    image: '/units/ks2_romans/assets/maiden_castle_ramparts.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Roundhouse',
    helper: 'Round-house',
    def: 'Circular Celtic home with woven wattle-and-daub walls and a steep thatched roof.',
    image: '/units/ks2_romans/assets/castell_henllys_roundhouse_interior.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Emperor',
    helper: 'Em-per-or',
    def: 'Supreme ruler of the whole Roman Empire, such as Claudius or Hadrian.',
    image: '/units/ks2_romans/assets/emperor_claudius_bust.jpg',
    imgStyle: 'object-fit: contain; background: #44403c;',
  },
  {
    term: 'Testudo',
    helper: 'Tes-tu-do',
    def: 'Roman "tortoise" wall made by locking curved shields in front and overhead.',
    image: '/units/ks2_romans/assets/roman_testudo_formation.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Chariot',
    helper: 'Char-i-ot',
    def: 'Fast two-wheeled horse cart driven into battle by leaders like Boudicca.',
    image: '/units/ks2_romans/assets/boudicca_chariot_westminster.jpg',
    imgStyle: 'object-fit: cover; object-position: center 20%;',
  },
  {
    term: 'Rebellion',
    helper: 'Re-bel-lion',
    def: "Open armed uprising against rulers, like Boudicca's Iceni revolt in AD 60.",
    image: '/units/ks2_romans/assets/colchester_temple_of_claudius_castle.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Frontier',
    helper: 'Fron-tier',
    def: "Guarded outer border edge of an empire, marked across Britain by Hadrian's Wall.",
    image: '/units/ks2_romans/assets/hadrians_wall_housesteads_crags.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Milecastle',
    helper: 'Mile-cas-tle',
    def: "Small stone gate-fort built every Roman mile along Hadrian's Wall.",
    image: '/units/ks2_romans/assets/milecastle_39_hadrians_wall.jpg',
    imgStyle: 'object-fit: cover; object-position: center 80%;',
  },
  {
    term: 'Hypocaust',
    helper: 'Hy-po-caust',
    def: 'Underfloor heating system where hot furnace air flowed between stone pillars.',
    image: '/units/ks2_romans/assets/chedworth_hypocaust_pilae.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Mosaic',
    helper: 'Mo-sa-ic',
    def: 'Floor picture built by pressing tiny coloured stone cubes (tesserae) into mortar.',
    image: '/units/ks2_romans/assets/fishbourne_cupid_dolphin_mosaic.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Hoard',
    helper: 'Lesson 6',
    isLessonTag: true,
    def: 'Secret buried chest of gold and silver coins, spoons, or dishes hidden for safety.',
    image: '/units/ks2_romans/assets/hoxne_hoard_empress_pepper_pot.jpg',
    imgStyle: 'object-fit: contain; background: #292524;',
  },
  {
    term: 'Castra',
    helper: 'Cas-tra',
    def: 'Latin word for a Roman fort, giving town names like Manchester and Lancaster.',
    image: '/units/ks2_romans/assets/arbeia_roman_gatehouse.jpg',
    imgStyle: 'object-fit: cover;',
  },
];

const ROMANS_MILESTONES = [
  {
    date: 'c. 500 BC–AD 43',
    title: 'Celtic Tribes & Giant Hillforts',
    pages: 'pp. 2–3',
    desc: 'Iron Age tribes lived in smoky thatched roundhouses, guarded cattle inside Maiden Castle, twisted gold torcs, and fought off Julius Caesar in 55–54 BC.',
  },
  {
    date: 'AD 43',
    title: 'Emperor Claudius Invades Britain',
    pages: 'pp. 4–5',
    desc: 'Seeking glory and British metals, Claudius sent 40,000 legionaries to land at Richborough, win at the River Medway, and enter Colchester with war elephants.',
  },
  {
    date: 'AD 60–61',
    title: "Queen Boudicca's Iceni Rebellion",
    pages: 'pp. 6–7',
    desc: 'After Roman officers broke promises to the Iceni, Queen Boudicca burned Colchester, London, and St Albans into red clay before falling at Watling Street.',
  },
  {
    date: 'AD 100–400',
    title: "Hadrian's Wall & Frontier Soldiers",
    pages: 'pp. 8–9',
    desc: 'Vindolanda mud saved wooden ink letters before Hadrian ordered a 73-mile stone wall guarded by auxiliary soldiers from Europe, Syria, and North Africa.',
  },
  {
    date: 'AD 43–400',
    title: 'Roman Roads, Baths & Country Villas',
    pages: 'pp. 10–11',
    desc: 'Romans built 10,000 miles of straight stone roads, busy market forums, hot baths at Aquae Sulis, and mosaic villas—though 9 in 10 rural Britons kept roundhouses.',
  },
  {
    date: 'AD 410 & Beyond',
    title: 'Farewell to the Legions & Legacy',
    pages: 'pp. 12–13',
    desc: 'Facing coastal raids and threats to Italy, legions left and families buried silver hoards. Yet London, -chester towns, ABC letters, and Roman numerals endure.',
  },
];

const ROMANS_BIG_IDEAS = [
  {
    label: '1. How Much Did Britain Really Change?:',
    text: 'Rich town citizens enjoyed stone baths, straight roads, and hypocaust heating, while nine out of ten rural farmers still lived in thatched roundhouses. Which Roman changes reached everyone—and which did not?',
  },
  {
    label: '2. Next Stop — Anglo-Saxons & Scots (AD 410–1066):',
    text: 'When the last Roman legions sailed away in AD 410, stone towns and bathhouses fell into ruins while sea raiders landed on British shores. How will life in Britain change next?',
  },
];

const ANGLO_SAXONS_FOUR_ERAS = [
  {
    num: 1,
    title: '1. Early Saxon Kingdoms',
    dates: 'AD 410–650',
    color: '#1e3a5f',
    image: '/images/upgraded/ks2-ancient/asv_l1_banner_west_stow_village.jpg',
    imagePos: 'center center',
    bullets: [
      { label: 'Homes & Work', text: 'Thatched timber halls and sunken weaving workshops beside river valleys.' },
      { label: 'Rulers', text: 'Warrior kings (cyningas) ruled seven rival kingdoms called the Heptarchy.' },
      { label: 'Big Change', text: 'Settlers brought Old English words and town names ending in -ham and -ton.' },
    ],
  },
  {
    num: 2,
    title: '2. Monasteries & Learning',
    dates: 'AD 597–793',
    color: '#0f766e',
    image: '/units/ks2_anglo_saxons_vikings/assets/lindisfarne_priory_holy_island.jpg',
    imagePos: 'center center',
    bullets: [
      { label: 'Faith', text: 'Missionaries from Rome (Augustine) and Iona (Aidan) spread Christianity.' },
      { label: 'Books & Art', text: 'Monks painted the Lindisfarne Gospels on vellum and Bede wrote history.' },
      { label: 'Big Change', text: 'Unarmed coastal monasteries held gold treasures—tempting future raiders.' },
    ],
  },
  {
    num: 3,
    title: '3. Viking Raids & Danelaw',
    dates: 'AD 793–899',
    color: '#b45309',
    image: '/units/ks2_anglo_saxons_vikings/assets/ribe_viking_longhouse.jpg',
    imagePos: 'center center',
    bullets: [
      { label: 'Invasion', text: 'Shallow-draught longships raided coasts, then the Great Heathen Army stayed.' },
      { label: 'Fighting Back', text: 'King Alfred won at Edington, fortified 33 burhs, and signed the Danelaw treaty.' },
      { label: 'Viking Towns', text: 'Jorvik craftworkers traded furs and amber for silver dirhams and silk.' },
    ],
  },
  {
    num: 4,
    title: '4. One Kingdom & 1066',
    dates: 'AD 900–1066',
    color: '#7c2d12',
    image: '/units/ks2_anglo_saxons_vikings/assets/hastings_1066_shield_wall.jpg',
    imagePos: 'center 35%',
    bullets: [
      { label: 'Uniting England', text: 'Aethelflaed retook Mercia; Athelstan united one Kingdom of England in AD 927.' },
      { label: 'North Sea Rule', text: 'Danish King Cnut ruled England, Denmark, and Norway peacefully until AD 1035.' },
      { label: 'Big Change', text: 'Harold beat Vikings at Stamford Bridge, then fell to Duke William at Hastings.' },
    ],
  },
];

const ANGLO_SAXONS_PARTNER_CHECKS = [
  { q: 'Why did flooded marshes push settlers across the North Sea?', page: 'p. 3' },
  { q: "How do Sutton Hoo's treasures prove early kings traded far afield?", page: 'p. 5' },
  { q: 'Why could Viking longships sail so far up shallow English rivers?', page: 'p. 7' },
  { q: "How did King Alfred's burhs and treaty save Wessex after AD 878?", page: 'p. 9' },
  { q: 'What Coppergate finds show Vikings were traders as well as raiders?', page: 'p. 11' },
  { q: 'How did Athelstan unite England—and why did 1066 end Saxon rule?', page: 'p. 13' },
];

const ANGLO_SAXONS_PICTURE_WORD_BANK = [
  {
    term: 'Mead Hall',
    helper: 'Mead Hall',
    def: 'Grand timber hall where a Saxon ruler feasted and shared honey mead.',
    image: '/images/upgraded/ks2-ancient/asv_l1_src0_west_stow_house.jpg',
    imgStyle: 'object-fit: cover; object-position: 36% center;',
  },
  {
    term: 'Cyning',
    helper: 'Cy-ning',
    def: 'Old English warrior king who toasted loyal fighters with glass claw beakers.',
    image: '/units/ks2_anglo_saxons_vikings/assets/anglo_saxon_claw_beaker.jpg',
    imgStyle: 'object-fit: cover; object-position: center 45%;',
  },
  {
    term: 'Grave Goods',
    helper: 'Grave Goods',
    def: 'Precious weapons, armour, and treasures buried beside a dead ruler.',
    image: '/units/ks2_anglo_saxons_vikings/assets/sutton_hoo_helmet_closeup.jpg',
    imgStyle: 'object-fit: cover; object-position: center 22%;',
  },
  {
    term: 'Vellum',
    helper: 'Vel-lum',
    def: 'Smooth calfskin writing sheets painted by monks for the Lindisfarne Gospels.',
    image: '/images/upgraded/ks2-ancient/asv_l2_src2_lindisfarne_gospels_carpet.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Clinker-Built',
    helper: 'Clink-er-Built',
    def: 'Viking longship hull made from overlapping split oak planks and iron rivets.',
    image: '/units/ks2_anglo_saxons_vikings/assets/gokstad_viking_longship.jpg',
    cropRegion: { left: 50, top: 235, width: 560, height: 448 },
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Great Heathen Army',
    helper: 'Lesson 3',
    isLessonTag: true,
    def: 'Huge Viking army that landed in AD 865 to conquer and settle Saxon lands.',
    image: '/images/upgraded/ks2-ancient/asv_l3_src1_lindisfarne_raider_stone.jpg',
    imgStyle: 'object-fit: cover; object-position: center center;',
  },
  {
    term: 'Shield wall',
    helper: 'Shield wall',
    def: 'Tight battle line where warriors locked round wooden shields side-by-side.',
    image: '/units/ks2_anglo_saxons_vikings/assets/viking_coastal_shield_wall.jpg',
    imgStyle: 'object-fit: cover; object-position: 56% 35%;',
  },
  {
    term: 'Danelaw',
    helper: 'Dane-law',
    def: 'Northern and eastern England where Viking settlers lived under Danish laws.',
    image: '/units/ks2_anglo_saxons_vikings/assets/gosforth_viking_cross_cumbria.jpg',
    imgStyle: 'object-fit: cover; object-position: 50% 45%;',
  },
  {
    term: 'Jorvik',
    helper: 'Jor-vik',
    def: 'Bustling Viking capital and craft port at York (uncovered at Coppergate).',
    image: '/units/ks2_anglo_saxons_vikings/assets/coppergate_helmet_york.jpg',
    imgStyle: 'object-fit: cover; object-position: center 45%;',
  },
  {
    term: 'Dirham',
    helper: 'Dir-ham',
    def: 'Pure silver coin from Islamic cities traded far along Viking river routes.',
    image: '/units/ks2_anglo_saxons_vikings/assets/viking_islamic_dirham_coins.jpg',
    imgStyle: 'object-fit: contain; background: #d4d4d8;',
  },
  {
    term: 'Danegeld',
    helper: 'Dane-geld',
    def: 'Silver pennies taxed from English families to pay Viking fleets to sail away.',
    image: '/units/ks2_anglo_saxons_vikings/assets/king_cnut_silver_penny.jpg',
    imgStyle: 'object-fit: contain; background: #ffffff;',
  },
  {
    term: 'Witan',
    helper: 'Wi-tan',
    def: 'Royal council of bishops and earls that chose Harold Godwinson as king in 1066.',
    image: '/units/ks2_anglo_saxons_vikings/assets/bayeux_harold_coronation_1066.jpg',
    imgStyle: 'object-fit: cover; object-position: 54% center;',
  },
];

const ANGLO_SAXONS_MILESTONES = [
  {
    date: 'c. AD 410–650',
    title: 'North Sea Settlement & Seven Kingdoms',
    pages: 'pp. 2–3',
    desc: 'After Roman legions left, Angles, Saxons, and Jutes crossed the North Sea, built timber villages like West Stow, and formed seven rival kingdoms speaking Old English.',
  },
  {
    date: 'c. AD 597–735',
    title: 'Sutton Hoo & Christian Monasteries',
    pages: 'pp. 4–5',
    desc: "Royal treasures lay beneath Mound 1 at Sutton Hoo as Augustine and Aidan spread Christianity, inspiring stone monasteries, the Lindisfarne Gospels, and Bede's history.",
  },
  {
    date: 'AD 793–877',
    title: 'Viking Longships & Great Heathen Army',
    pages: 'pp. 6–7',
    desc: 'Shallow-draught longships struck Lindisfarne in AD 793 before the Great Heathen Army conquered Northumbria, East Anglia, and Mercia, leaving Wessex alone.',
  },
  {
    date: 'AD 878–899',
    title: 'King Alfred Saves Wessex & Danelaw Peace',
    pages: 'pp. 8–9',
    desc: 'Alfred defeated Guthrum at Edington, agreed the Watling Street Danelaw border, fortified 33 burhs, built warships, and opened English schools.',
  },
  {
    date: 'c. AD 876–1000',
    title: 'Traders, Craftworkers & Life in Jorvik',
    pages: 'pp. 10–11',
    desc: 'Coppergate workshops, Islamic silver dirhams, and Atlantic knarrs show Vikings were skilled artisans, merchants, and Thing law-makers as well as warriors.',
  },
  {
    date: 'AD 911–1066',
    title: 'One Kingdom & Battle of Hastings',
    pages: 'pp. 12–13',
    desc: "Aethelflaed and Athelstan forged one Kingdom of England before Cnut's North Sea empire, Harold's Stamford Bridge victory, and William's Norman Conquest in 1066.",
  },
];

const ANGLO_SAXONS_BIG_IDEAS = [
  {
    label: '1. Raiders, Settlers, or Builders of England?:',
    text: 'Stories often picture Anglo-Saxons and Vikings only as warriors. Look back at Sutton Hoo goldwork, Lindisfarne Gospels, Coppergate combs, and Thing assemblies—what evidence shows they were also skilled builders, traders, and law-makers?',
  },
  {
    label: '2. How Did England Become One Kingdom?:',
    text: 'In AD 600 Britain held seven rival Anglo-Saxon kingdoms; by AD 1066 there was one crown of England. Which ruler—King Alfred, Aethelflaed, King Athelstan, or King Cnut—did most to unite the country?',
  },
];

const ANCIENT_EGYPT_FOUR_ERAS = [
  {
    num: 1,
    title: '1. River Villages & Early Kings',
    dates: 'c. 3500–2686 BC',
    color: '#0f766e',
    image: '/units/ks2_ancient_egypt/assets/egyptian_wooden_river_boat.jpg',
    imagePos: 'center 52%',
    bullets: [
      { label: 'Farming', text: 'Summer Nile floods left rich Kemet mud for wheat, flax, and shadufs.' },
      { label: 'Travel', text: 'Wooden boats drifted north on the current and sailed south with wind.' },
      { label: 'Big Change', text: 'King Narmer united Upper and Lower Egypt around 3100 BC.' },
    ],
  },
  {
    num: 2,
    title: '2. Old Kingdom Pyramid Age',
    dates: 'c. 2686–2181 BC',
    color: '#b45309',
    image: '/units/ks2_ancient_egypt/assets/great_sphinx_giza_khafre.jpg',
    imagePos: 'center center',
    bullets: [
      { label: 'Builders', text: 'Paid skilled workers hauled limestone blocks using wet-sand sledges.' },
      { label: 'Monuments', text: 'Imhotep built the Step Pyramid before Khufu raised Giza’s Great Pyramid.' },
      { label: 'Society', text: 'Pharaohs, viziers, priests, and trained scribes ran taxes and grain stores.' },
    ],
  },
  {
    num: 3,
    title: '3. New Kingdom Golden Age',
    dates: 'c. 1550–1070 BC',
    color: '#0f4c5c',
    image: '/units/ks2_ancient_egypt/assets/abu_simbel_ramesses_temples.jpg',
    imagePos: 'center 35%',
    bullets: [
      { label: 'Rulers', text: 'Hatshepsut traded with Punt; Akhenaten and Nefertiti honoured sun-disc Aten.' },
      { label: 'Power', text: 'Ramesses II raced chariots at Kadesh and signed a lasting peace treaty.' },
      { label: 'Tombs', text: 'Kings cut hidden Valley of the Kings tombs beside Book of the Dead scrolls.' },
    ],
  },
  {
    num: 4,
    title: '4. Ptolemaic Egypt & Rediscovery',
    dates: '332–30 BC & AD 1922',
    color: '#7c2d12',
    image: '/units/ks2_ancient_egypt/assets/cleopatra_silver_coin_alexandria.jpg',
    imgStyle: 'object-fit: contain; background: #292524;',
    bullets: [
      { label: 'Alexandria', text: 'Greek-speaking Ptolemaic pharaohs built Alexandria’s library and lighthouse.' },
      { label: 'Last Pharaoh', text: 'Cleopatra VII spoke nine languages until Rome defeated her fleet in 30 BC.' },
      { label: 'Discovery', text: 'Champollion cracked hieroglyphs (1822); Carter opened KV62 in 1922.' },
    ],
  },
];

const ANCIENT_EGYPT_PARTNER_CHECKS = [
  { q: 'Why did Egypt depend on the summer Nile inundation?', page: 'p. 3' },
  { q: 'How do diggers know paid crews built Giza?', page: 'p. 5' },
  { q: 'How did Champollion crack hieroglyphs in 1822?', page: 'p. 7' },
  { q: 'Why did priests leave the heart inside a mummy?', page: 'p. 9' },
  { q: 'What did Hatshepsut’s ships carry home from Punt?', page: 'p. 11' },
  { q: 'How did rubble protect Tutankhamun’s tomb KV62?', page: 'p. 13' },
];

const ANCIENT_EGYPT_PICTURE_WORD_BANK = [
  {
    term: 'Inundation',
    helper: 'In-un-da-tion',
    def: 'Summer Nile flooding that soaked valley soil and left rich black mud.',
    image: '/units/ks2_ancient_egypt/assets/nile_delta_satellite_space.jpg',
    imgStyle: 'object-fit: cover; object-position: 62% 55%;',
  },
  {
    term: 'Shaduf',
    helper: 'Sha-duf',
    def: 'Wooden lever with a bucket and heavy weight to lift canal water.',
    image: '/units/ks2_ancient_egypt/assets/ipuy_shaduf_garden_painting.jpg',
    imgStyle: 'object-fit: cover; object-position: center 40%;',
  },
  {
    term: 'Pharaoh',
    helper: 'Pha-raoh',
    def: 'Supreme ruler of Egypt, honoured in the Old Kingdom as a living god.',
    image: '/units/ks2_ancient_egypt/assets/seated_statue_pharaoh_khafre.jpg',
    imgStyle: 'object-fit: cover; object-position: center 15%;',
  },
  {
    term: 'Limestone',
    helper: 'Lime-stone',
    def: 'Creamy rock cut in millions of blocks to build Giza’s pyramids.',
    image: '/units/ks2_ancient_egypt/assets/great_pyramid_limestone_blocks.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Scribe',
    helper: 'Lesson 3',
    isLessonTag: true,
    def: 'Trained writer who recorded taxes and laws on papyrus scrolls.',
    image: '/units/ks2_ancient_egypt/assets/seated_scribe_statue_louvre.jpg',
    imgStyle: 'object-fit: cover; object-position: center 22%;',
  },
  {
    term: 'Senet',
    helper: 'Sen-et',
    def: 'Popular thirty-square Egyptian board game played with throwing sticks.',
    image: '/images/upgraded/ks2-world/egypt_l3_srcc_senet_board_amenhotep_iii.jpg',
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Canopic Jars',
    helper: 'Ca-nop-ic Jars',
    def: 'Four carved jars storing lungs, stomach, liver, and intestines.',
    image: '/units/ks2_ancient_egypt/assets/four_limestone_canopic_jars.jpg',
    imgStyle: 'object-fit: cover; object-position: center 25%;',
  },
  {
    term: 'Shabti',
    helper: 'Shab-ti',
    def: 'Small glazed servant statue placed in tombs to farm in the afterlife.',
    image: '/units/ks2_ancient_egypt/assets/blue_faience_shabti_servants.jpg',
    imgStyle: 'object-fit: contain; background: #afa69b;',
  },
  {
    term: 'Expedition',
    helper: 'Ex-pe-di-tion',
    def: 'Planned royal voyage, like Hatshepsut’s ships sailing to Punt.',
    image: '/units/ks2_ancient_egypt/assets/queen_hatshepsut_granite_sphinx.jpg',
    imgStyle: 'object-fit: contain; background: #c2c4c6;',
  },
  {
    term: 'Peace Treaty',
    helper: 'Peace Trea-ty',
    def: 'Written royal promise to end fighting, signed by Ramesses II.',
    image: '/units/ks2_ancient_egypt/assets/kadesh_clay_peace_treaty_tablet.jpg',
    cropRegion: { left: 40, top: 40, width: 1036, height: 840 },
    imgStyle: 'object-fit: cover;',
  },
  {
    term: 'Excavation',
    helper: 'Ex-ca-va-tion',
    def: 'Carefully digging, brushing, and recording buried clues like tomb KV62.',
    image: '/units/ks2_ancient_egypt/assets/howard_carter_opening_shrine_1923.jpg',
    imgStyle: 'object-fit: cover; object-position: center 28%;',
  },
  {
    term: 'Sarcophagus',
    helper: 'Sar-coph-a-gus',
    def: 'Heavy stone outer coffin holding nested gold coffins and royal mask.',
    image: '/units/ks2_ancient_egypt/assets/tutankhamun_golden_death_mask.jpg',
    imgStyle: 'object-fit: cover; object-position: center 10%;',
  },
];

const ANCIENT_EGYPT_MILESTONES = [
  {
    date: 'c. 3500–3100 BC',
    title: 'Four River Cradles & King Narmer',
    pages: 'pp. 2–3',
    desc: 'Summer Nile floods left rich Kemet mud where farmers used shadufs, cut papyrus, sailed boats, and united under King Narmer’s Double Crown.',
  },
  {
    date: 'c. 2670–2500 BC',
    title: 'Imhotep, Giza Pyramids & Great Sphinx',
    pages: 'pp. 4–5',
    desc: 'Paid skilled crews used copper chisels, Nile barges, and wet-sand sledges to build Djoser’s Step Pyramid, Khufu’s Great Pyramid, and the Sphinx.',
  },
  {
    date: 'c. 2500–1200 BC',
    title: 'Social Pyramid, Scribes & Rosetta Stone',
    pages: 'pp. 6–7',
    desc: 'From Pharaoh to farmers, Egyptians lived in cool mud-brick homes, played Senet, and carved 700+ hieroglyphs later cracked by Champollion.',
  },
  {
    date: 'c. 2000–1000 BC',
    title: 'Gods, Mummies & Weighing the Heart',
    pages: 'pp. 8–9',
    desc: 'Priests dried bodies with natron over seventy days and packed Canopic jars and shabtis so souls could pass Anubis’s Weighing of the Heart.',
  },
  {
    date: 'c. 1500–1213 BC',
    title: 'Hatshepsut, Nefertiti & Ramesses II',
    pages: 'pp. 10–11',
    desc: 'Hatshepsut traded with Punt, Akhenaten and Nefertiti worshipped sun-disc Aten at Amarna, and Ramesses II signed the Kadesh peace treaty.',
  },
  {
    date: '1332–30 BC & AD 1922',
    title: 'Tutankhamun’s Tomb & Cleopatra VII',
    pages: 'pp. 12–13',
    desc: 'Rubble hid Tutankhamun’s cliff tomb until 1922; Ptolemaic rule under Cleopatra VII ended in 30 BC when Roman armies conquered Egypt.',
  },
];

const ANCIENT_EGYPT_BIG_IDEAS = [
  {
    label: '1. Why Did Ancient Egypt Last 3,000 Years?:',
    text: 'Look back at the summer Nile floods, shaduf farms, hieroglyph records, and protective desert borders. Which geographical gift or Egyptian invention did most to keep this civilisation strong?',
  },
  {
    label: '2. How Do Archaeologists Prove the Truth?:',
    text: 'Paid workers’ bakeries at Giza, the Rosetta Stone, and Tutankhamun’s untouched tomb KV62 overturned old myths. Which primary source best proves how ordinary and royal Egyptians lived?',
  },
];

const UNIT_CONFIGS = {
  ks2_stone_to_iron_age: {
    theme: DEFAULT_THEME,
    unitTitle: 'Stone Age to Iron Age Britain',
    unitHeaderTitle: 'Stone Age to Iron Age',
    unitSubtitle: 'Hunter-Gatherers to Hillforts • c. 850,000 BC – AD 43',
    periodLabel: 'c. 850,000 BC – AD 43',
    coverImagePosition: 'center 76%',
    lessonDateFallbacks: {},
    containImages: [],
    imagePositions: {},
    refStripPage14Label: 'Page 14: How Britain Changed',
    page14: {
      headLeft: 'The Big Picture • Four Ages',
      headRight: 'How Britain Changed',
      title: 'How Britain Changed',
      subtitle: 'Compare homes, tools, and big breakthroughs across 850,000 years of prehistory.',
      eras: DEFAULT_STONE_AGE_FOUR_AGES,
      partnerChecks: DEFAULT_STONE_AGE_PARTNER_CHECKS,
    },
    page15: {
      headLeft: 'Illustrated Glossary',
      headRight: 'Picture Word Bank',
      title: 'Picture Word Bank',
      subtitle: 'Match each key prehistoric word with its real artefact or place, and clap the syllable parts aloud.',
      cards: DEFAULT_STONE_AGE_PICTURE_WORD_BANK,
    },
    page16: {
      headLeft: 'Prehistoric Britain Timeline',
      title: 'Prehistoric Britain Timeline',
      subtitle: 'Six Big Turning Points from Ice Age Footprints to Roman Britain',
      milestones: DEFAULT_STONE_AGE_MILESTONES,
      bigIdeas: DEFAULT_STONE_AGE_BIG_IDEAS,
    },
  },
  ks2_romans: {
    theme: ROMANS_THEME,
    unitTitle: 'The Romans in Britain',
    unitHeaderTitle: 'The Romans in Britain',
    unitSubtitle: 'Invasion, Resistance & Lasting Legacy • 55 BC – AD 410',
    periodLabel: '55 BC – AD 410',
    coverImagePosition: 'center 35%',
    lessonDateFallbacks: {
      5: 'AD 43–400',
    },
    containImages: ['claudius_de_britann_coin.jpg'],
    containBgColors: {
      'regina_tombstone_south_shields.jpg': '#000000',
    },
    imagePositions: {
      'constantine_statue_york_minster.jpg': 'center 18%',
      'dover_roman_pharos_lighthouse.jpg': 'center 50%',
      'colchester_balkerne_gate_1876.jpg': 'center 48%',
    },
    refStripPage14Label: 'Page 14: How Britain Changed',
    page14: {
      headLeft: 'The Big Picture • Celts to Romans',
      headRight: 'How Britain Changed',
      title: 'How Britain Changed',
      subtitle: 'Compare Celtic hillforts, Roman conquest, towns, and rural life across four centuries.',
      eras: ROMANS_FOUR_ERAS,
      partnerChecks: ROMANS_PARTNER_CHECKS,
    },
    page15: {
      headLeft: 'Illustrated Glossary',
      headRight: 'Picture Word Bank',
      title: 'Picture Word Bank',
      subtitle: 'Match each key Roman Britain word with its real artefact or place, and clap the syllable parts aloud.',
      cards: ROMANS_PICTURE_WORD_BANK,
    },
    page16: {
      headLeft: 'Roman Britain Timeline',
      title: 'Roman Britain Timeline',
      subtitle: 'Six Big Turning Points from Celtic Tribes to Roman Legacy',
      milestones: ROMANS_MILESTONES,
      bigIdeas: ROMANS_BIG_IDEAS,
    },
  },
  ks2_anglo_saxons_vikings: {
    theme: ANGLO_SAXONS_THEME,
    unitTitle: 'Anglo-Saxons & Vikings',
    unitHeaderTitle: 'Anglo-Saxons & Vikings',
    unitSubtitle: 'Struggle for the Kingdom of England • AD 410 – 1066',
    periodLabel: 'AD 410 – 1066',
    coverImagePosition: 'center 42%',
    lessonDateFallbacks: {},
    containImages: ['viking_islamic_dirham_coins.jpg'],
    containBgColors: {
      'viking_islamic_dirham_coins.jpg': '#d4d4d8',
    },
    imagePositions: {
      'nydam_oak_boat_migration.jpg': 'center 52%',
      'west_stow_saxon_hall.jpg': 'center 55%',
      'asv_l2_blk0_sutton_hoo_mounds.jpg': 'center 62%',
      'st_martins_church_canterbury.jpg': 'center 42%',
      'st_pauls_church_jarrow_bede.jpg': 'center 52%',
      'asv_l3_blk0_lindisfarne_priory.jpg': 'center 48%',
      'repton_anglo_saxon_crypt.jpg': 'center 38%',
      'asv_l4_blk0_athelney_monument.jpg': 'center 45%',
      'wareham_saxon_burh_walls.jpg': 'center 58%',
      'ribe_viking_woodshop.jpg': 'center 55%',
      'asv_l5_blk2_tynwald_hill.jpg': 'center 64%',
      'aethelflaed_statue_tamworth.jpg': 'center 22%',
      'asv_l6_blk2_stamford_bridge.jpg': 'center 58%',
    },
    refStripPage14Label: 'Page 14: How England Changed',
    page14: {
      headLeft: 'The Big Picture • Saxons to 1066',
      headRight: 'How England Changed',
      title: 'How England Changed',
      subtitle: 'Compare early Saxon farms, Christian monasteries, Viking towns, and the road to 1066.',
      eras: ANGLO_SAXONS_FOUR_ERAS,
      partnerChecks: ANGLO_SAXONS_PARTNER_CHECKS,
    },
    page15: {
      headLeft: 'Illustrated Glossary',
      headRight: 'Picture Word Bank',
      title: 'Picture Word Bank',
      subtitle: 'Match each key Anglo-Saxon or Viking word with its real artefact or place, and clap the syllables aloud.',
      cards: ANGLO_SAXONS_PICTURE_WORD_BANK,
    },
    page16: {
      headLeft: 'Anglo-Saxon & Viking Timeline',
      title: 'Anglo-Saxon & Viking Timeline',
      subtitle: 'Six Big Turning Points from Post-Roman Settlement to 1066',
      milestones: ANGLO_SAXONS_MILESTONES,
      bigIdeas: ANGLO_SAXONS_BIG_IDEAS,
    },
  },
  ks2_ancient_egypt: {
    theme: ANCIENT_EGYPT_THEME,
    unitTitle: 'Ancient Egypt',
    unitHeaderTitle: 'Ancient Egypt',
    unitSubtitle: 'The River Nile, Pyramids, Pharaohs & Afterlife • c. 3100 – 30 BC',
    periodLabel: 'c. 3100 – 30 BC',
    coverImagePosition: 'center 55%',
    lessonDateFallbacks: {},
    containImages: ['william_blue_faience_hippo.jpg'],
    containBgColors: {
      'william_blue_faience_hippo.jpg': '#d4d4d8',
      'osiris_isis_horus_gold_triad.jpg': '#262320',
      'karnak_giant_hypostyle_columns.jpg': '#f8fafc',
    },
    imagePositions: {
      'nile_black_red_land_luxor.jpg': 'center 48%',
      'sennedjem_tomb_mural_deir.jpg': 'center 42%',
      'step_pyramid_djoser_saqqara.jpg': 'center 55%',
      'khufu_great_pyramid_giza_verified.jpg': 'center 52%',
      'deir_el_medina_workers_village.jpg': 'center 54%',
      'karnak_carved_hieroglyphs.jpg': 'center 35%',
      'gilded_wooden_mummy_coffin.jpg': 'center 40%',
      'dendera_hathor_temple_corridor.jpg': 'center 48%',
      'hatshepsut_temple_deir_el_bahari.jpg': 'center 38%',
      'luxor_avenue_of_sphinxes.jpg': 'center 56%',
      'valley_of_the_kings_cliffs.jpg': 'center 45%',
      'egypt_l6_blk3_philae_temple_of_isis.jpg': 'center 32%',
      'tutankhamun_painted_chariot_chest.jpg': 'center 46%',
    },
    refStripPage14Label: 'Page 14: How Egypt Changed',
    page14: {
      headLeft: 'The Big Picture • River to Empire',
      headRight: 'How Egypt Changed',
      title: 'How Egypt Changed',
      subtitle: 'Compare Nile farming, Giza pyramids, New Kingdom rulers, and Cleopatra’s Alexandria.',
      eras: ANCIENT_EGYPT_FOUR_ERAS,
      partnerChecks: ANCIENT_EGYPT_PARTNER_CHECKS,
    },
    page15: {
      headLeft: 'Illustrated Glossary',
      headRight: 'Picture Word Bank',
      title: 'Picture Word Bank',
      subtitle: 'Match each key Ancient Egypt word with its real artefact or place, and clap the syllables aloud.',
      cards: ANCIENT_EGYPT_PICTURE_WORD_BANK,
    },
    page16: {
      headLeft: 'Ancient Egypt Timeline',
      title: 'Ancient Egypt Timeline',
      subtitle: 'Six Big Turning Points from River Cradles to Cleopatra VII & KV62',
      milestones: ANCIENT_EGYPT_MILESTONES,
      bigIdeas: ANCIENT_EGYPT_BIG_IDEAS,
    },
  },
  ...Object.fromEntries(WAVE_1_UNIT_BUNDLES.map((b) => [b.unitId, b.unitConfig])),
};

const SPEECH_BUBBLE_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;vertical-align:-2px;"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
const ARROW_DOWN_SVG = `<svg width="14" height="12" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v14"/><path d="M6 11l6 6 6-6"/></svg>`;

async function buildKs2IllustratedTextbookHtml(unitData, options = {}) {
  if (!unitData || !Array.isArray(unitData.lessons) || (unitData.lessons.length !== 6 && unitData.lessons.length !== 11)) {
    throw new Error('KS2 Illustrated Textbook requires a 6-lesson (16p) or 11-lesson (28p) unit.');
  }

  normalizeUnitLessonEnquiries(unitData);

  const unitId = unitData.id || options.unitId || 'ks2_stone_to_iron_age';
  const unitConfig = UNIT_CONFIGS[unitId] || UNIT_CONFIGS.ks2_stone_to_iron_age;
  const embedAssets = options.embedAssets || 'inline';
  const theme = { ...unitConfig.theme, ...(options.theme || {}) };
  const fontCss = getLexendFontCss(embedAssets);

  const unitCoverTitle = options.unitTitle || unitConfig.unitTitle || unitData.shortTitle || 'KS2 History';
  const unitHeaderTitle = unitConfig.unitHeaderTitle || unitData.shortTitle || unitCoverTitle;
  const unitSubtitle = options.unitSubtitle || unitConfig.unitSubtitle;
  const periodLabel = options.periodLabel || unitConfig.periodLabel || unitData.period;

  const coverUri = await resolveImageSrc(unitConfig.coverImageOverride || unitData.cover_image, embedAssets);
  const coverPos = unitConfig.coverImagePosition || unitData.cover_image_position || 'center 45%';
  const coverCaption = unitConfig.coverCaptionOverride || unitData.cover_caption || '';

  const lessons = unitData.lessons;
  const totalLessons = lessons.length;
  const is28Page = totalLessons === 11;
  const totalPages = is28Page ? 28 : 16;
  const totalSheets = totalPages / 4;
  const summaryPageNum = 2 + totalLessons * 2;
  const extraSummaryPageNum = is28Page ? summaryPageNum + 1 : null;
  const wordBankPage1Num = extraSummaryPageNum ? extraSummaryPageNum + 1 : summaryPageNum + 1;
  const wordBankPage2Num = is28Page ? wordBankPage1Num + 1 : null;
  const backCoverPageNum = totalPages;
  const wordBankRefLabel = wordBankPage2Num
    ? `pp. ${wordBankPage1Num}–${wordBankPage2Num}`
    : `Page ${wordBankPage1Num}`;

  // Build 6 Facing 2-Page Lesson Spreads (Pages 2..13)
  const spreadHtmlParts = [];
  for (let idx = 0; idx < lessons.length; idx++) {
    const lesson = lessons[idx];
    const lessonNum = idx + 1;
    const leftPageNum = 2 + idx * 2;
    const rightPageNum = leftPageNum + 1;
    const parsedTitle = cleanLessonDisplayTitle(lesson.title);
    const cleanTitle = parsedTitle.cleanTitle;
    const dateLabel =
      parsedTitle.dateLabel ||
      (unitConfig.lessonDateFallbacks && unitConfig.lessonDateFallbacks[lessonNum]) ||
      '';
    const blocks = lesson.narrative_blocks || [];
    if (blocks.length < 3) {
      throw new Error(`Lesson ${lessonNum} has fewer than 3 narrative_blocks.`);
    }

    const wbs = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
    const b1 = blocks[0];
    const b2 = blocks[1];
    const b3 = blocks[2];

    const v1 = await classifyBlockVisual(b1.image, embedAssets, unitConfig);
    const v2 = await classifyBlockVisual(b2.image, embedAssets, unitConfig);
    const v3 = await classifyBlockVisual(b3.image, embedAssets, unitConfig);

    const h1 = cleanBlockDisplayTitle(b1.title, wbs[0]?.date || wbs[0]?.dates);
    const h2 = cleanBlockDisplayTitle(b2.title, wbs[1]?.date || wbs[1]?.dates);
    const h3 = cleanBlockDisplayTitle(b3.title, wbs[2]?.date || wbs[2]?.dates);

    const q1 = stripTags(wbs[0]?.question || '');
    const q2 = stripTags(wbs[1]?.question || '');
    const q3 = stripTags(wbs[2]?.question || '');

    // Crisp single-row Words to Spot chips (term only; Picture Word Bank on p. 15 teaches definitions & syllables)
    const wordsList = (lesson.vocab || [])
      .map((v) => `<span class="spot-pill"><strong>${esc(v.term)}</strong></span>`)
      .join('');

    const hasRightGraphic = v2.isGraphic || v3.isGraphic;

    const renderPartHeader = (partNum, hdrObj) => `
      <div class="part-hdr-row">
        <span class="part-pill">Part ${partNum}</span>
        <h3 class="part-title">${esc(hdrObj.title)}</h3>
        ${hdrObj.dateChip ? `<span class="part-date-tag">${esc(hdrObj.dateChip)}</span>` : ''}
      </div>`;

    const renderPauseCheck = (qText) =>
      qText
        ? `<div class="pause-check">${SPEECH_BUBBLE_SVG}<span class="pause-label">Pause &amp; Check:</span> <span class="pause-q">${esc(qText)}</span></div>`
        : '';

    const renderSideBySideBlock = (partNum, block, hdrObj, visual, qText, imageFirst) => {
      const mediaClass = visual.isPortrait ? 'side-media portrait-media' : 'side-media landscape-media';
      const imgStyle = visual.isPortrait || visual.useContain
        ? `object-fit: contain; background: ${esc(visual.containBg || '#ffffff')};`
        : `object-fit: cover; object-position: ${esc(visual.imgPos || 'center 45%')};`;
      const mediaHtml = `
        <figure class="${mediaClass}">
          <div class="side-img-wrap">
            <img src="${visual.dataUri}" alt="${esc(block.image_alt || block.caption)}" style="${imgStyle}" />
          </div>
          <figcaption class="plate-caption">${esc(block.caption || block.image_caption)}</figcaption>
        </figure>`;
      const proseHtml = `
        <div class="side-prose">
          ${formatStoryParagraphs(block.text || block.content)}
        </div>`;

      const rowClass = visual.isPortrait
        ? imageFirst
          ? 'split-row split-row-portrait split-row-portrait-left'
          : 'split-row split-row-portrait'
        : imageFirst
        ? 'split-row split-row-img-left'
        : 'split-row split-row-img-right';

      return `
        <section class="part-block">
          ${renderPartHeader(partNum, hdrObj)}
          <div class="${rowClass}">
            ${imageFirst ? mediaHtml + proseHtml : proseHtml + mediaHtml}
          </div>
          ${renderPauseCheck(qText)}
        </section>`;
    };

    const renderFullWidthGraphicBlock = (partNum, block, hdrObj, visual, qText) => {
      const cap = block.caption || block.image_caption;
      const graphicHtml = visual.isNativeGraphic
        ? visual.nativeRenderer(cap)
        : `
          <figure class="graphic-feature">
            <div class="graphic-img-wrap">
              <img src="${visual.dataUri}" alt="${esc(block.image_alt || cap)}" style="object-fit: contain;" />
            </div>
            <figcaption class="plate-caption">${esc(cap)}</figcaption>
          </figure>`;

      return `
        <section class="part-block part-block-graphic ${visual.isNativeGraphic ? 'part-block-native' : 'part-block-map'}">
          ${renderPartHeader(partNum, hdrObj)}
          <div class="full-prose">
            ${formatStoryParagraphs(block.text || block.content)}
          </div>
          ${renderPauseCheck(qText)}
          ${graphicHtml}
        </section>`;
    };

    const renderFullWidthPhotoShowcaseBlock = (partNum, block, hdrObj, visual, qText, sizeClass = 'showcase-tall') => {
      const cap = block.caption || block.image_caption;
      const imgStyle = visual.useContain
        ? `object-fit: contain; background: ${esc(visual.containBg || '#ffffff')};`
        : `object-fit: cover; object-position: ${esc(visual.imgPos || 'center 45%')};`;
      return `
        <section class="part-block part-block-photo-showcase ${sizeClass}">
          ${renderPartHeader(partNum, hdrObj)}
          <div class="full-prose">
            ${formatStoryParagraphs(block.text || block.content)}
          </div>
          ${renderPauseCheck(qText)}
          <figure class="showcase-feature">
            <div class="showcase-img-wrap">
              <img src="${visual.dataUri}" alt="${esc(block.image_alt || cap)}" style="${imgStyle}" />
            </div>
            <figcaption class="plate-caption">${esc(cap)}</figcaption>
          </figure>
        </section>`;
    };

    const bigQuestionBridgeHtml = `
      <div class="big-q-bridge">
        <span class="bridge-label">Answer Our Big Question:</span> ${esc(lesson.enquiryQuestion)} <span class="bridge-hint">(Use Parts 1–3!)</span>
      </div>`;

    const rightVoice = unitConfig.rightVoices && unitConfig.rightVoices[lessonNum];
    const rightVoiceHtml = rightVoice
      ? `<div class="right-voice-box"><span class="right-voice-badge">Real Words • ${esc(rightVoice.speaker)}:</span> “${esc(rightVoice.quote)}”</div>`
      : '';

    let rightContentHtml = '';
    if (v2.isGraphic && !v3.isGraphic) {
      rightContentHtml = `
        ${renderFullWidthGraphicBlock(2, b2, h2, v2, q2)}
        <div class="part-divider"></div>
        ${renderSideBySideBlock(3, b3, h3, v3, q3, false)}
        ${bigQuestionBridgeHtml}`;
    } else if (v3.isGraphic && !v2.isGraphic) {
      rightContentHtml = `
        ${renderSideBySideBlock(2, b2, h2, v2, q2, false)}
        <div class="part-divider"></div>
        ${renderFullWidthGraphicBlock(3, b3, h3, v3, q3)}
        ${bigQuestionBridgeHtml}`;
    } else if (unitConfig.alternateSideBySideRightPages) {
      // Alternating natural 4:3/portrait side-by-side rhythm (Part 2 photo-right, Part 3 photo-left) — zero narrow letterbox crops
      rightContentHtml = `
        ${renderSideBySideBlock(2, b2, h2, v2, q2, false)}
        <div class="part-divider"></div>
        ${renderSideBySideBlock(3, b3, h3, v3, q3, true)}
        ${rightVoiceHtml}
        ${bigQuestionBridgeHtml}`;
    } else if ((unitId === 'ks2_ancient_egypt' && v3.useContain && !v2.useContain) || (v2.isPortrait && v3.useContain)) {
      // Paired 4:3 artefacts/cutouts (e.g. Egypt L3 p.7, WW2 L7 p.15): Part 2 image-right, Part 3 image-left with uncropped object-fit: contain
      rightContentHtml = `
        ${renderSideBySideBlock(2, b2, h2, v2, q2, false)}
        <div class="part-divider"></div>
        ${renderSideBySideBlock(3, b3, h3, v3, q3, true)}
        ${bigQuestionBridgeHtml}`;
    } else if (v2.isPortrait && v3.isPortrait) {
      // Paired Portrait Plates (e.g. Baghdad L3 p.7, Maya L2 p.5): Part 2 portrait-right, Part 3 portrait-left
      rightContentHtml = `
        ${renderSideBySideBlock(2, b2, h2, v2, q2, false)}
        <div class="part-divider"></div>
        ${renderSideBySideBlock(3, b3, h3, v3, q3, true)}
        ${bigQuestionBridgeHtml}`;
    } else if (v3.isPortrait) {
      // Portrait Part 3 (Lesson 3 Heel Stone): Part 2 wide panoramic showcase above, enlarged 60mm portrait side-by-side below
      rightContentHtml = `
        ${renderFullWidthPhotoShowcaseBlock(2, b2, h2, v2, q2, 'showcase-pano')}
        <div class="part-divider"></div>
        ${renderSideBySideBlock(3, b3, h3, v3, q3, false)}
        ${bigQuestionBridgeHtml}`;
    } else {
      // Standard 2-photo right page (Lessons 2, 5, 6): Part 2 bigger side-by-side (60mm photo) + Part 3 full-width showcase photo (68mm)
      rightContentHtml = `
        ${renderSideBySideBlock(2, b2, h2, v2, q2, false)}
        <div class="part-divider"></div>
        ${renderFullWidthPhotoShowcaseBlock(3, b3, h3, v3, q3, 'showcase-tall')}
        ${bigQuestionBridgeHtml}`;
    }

    const p1ImgStyle = v1.isGraphic || v1.isPortrait || v1.useContain
      ? `object-fit: contain; background: ${esc(v1.containBg || '#ffffff')};`
      : `object-fit: cover; object-position: ${esc(v1.imgPos || 'center 45%')};`;
    const leadWrapClass = v1.useContain ? 'lead-img-wrap lead-img-contain' : 'lead-img-wrap';
    const leadVisualHtml = v1.isNativeGraphic
      ? `<div class="lead-native-wrap">${v1.nativeRenderer(b1.caption || b1.image_caption)}</div>`
      : `
      <figure class="lead-feature">
        <div class="${leadWrapClass}">
          <img src="${v1.dataUri}" alt="${esc(b1.image_alt || b1.caption)}" style="${p1ImgStyle}" />
        </div>
        <figcaption class="plate-caption">${esc(b1.caption || b1.image_caption)}</figcaption>
      </figure>`;

    const leftCallout = unitConfig.leftCallouts && unitConfig.leftCallouts[lessonNum];
    const leftCalloutHtml = leftCallout
      ? `<div class="left-callout-box"><span class="left-callout-badge">${esc(leftCallout.badge)}</span> <span class="left-callout-text">${esc(leftCallout.text)}</span></div>`
      : '';

    spreadHtmlParts.push(`
  <!-- LESSON ${lessonNum} SPREAD: PAGES ${leftPageNum}–${rightPageNum} -->
  <div class="tb-page page-verso lesson-verso" data-page="${leftPageNum}" id="page-${leftPageNum}">
    <div class="tb-head">
      <span>${esc(unitHeaderTitle)} • ${esc(periodLabel)}</span>
      <span>Lesson ${lessonNum} of ${totalLessons}</span>
    </div>

    <header class="chapter-opener">
      <div class="chapter-meta-row">
        <span class="lesson-kicker">Lesson ${lessonNum} • ${esc(lesson.skill || 'Historical Enquiry')}</span>
        ${dateLabel ? `<span class="lesson-date-pill">${esc(dateLabel)}</span>` : ''}
      </div>
      <h2 class="lesson-title">${esc(cleanTitle)}</h2>
      <div class="lesson-big-q"><strong>Big Question:</strong> ${esc(lesson.enquiryQuestion)}</div>
    </header>

    <section class="part-block part-block-lead">
      ${renderPartHeader(1, h1)}
      <div class="lead-prose">
        ${formatStoryParagraphs(b1.text || b1.content)}
      </div>
      ${renderPauseCheck(q1)}
      ${leadVisualHtml}
      ${leftCalloutHtml}
    </section>

    <div class="words-spot-strip">
      <div class="words-spot-hdr">
        <span>Words to Spot</span>
        <span class="words-spot-ref">Picture Word Bank • ${wordBankRefLabel}</span>
      </div>
      <div class="words-spot-list">${wordsList}</div>
    </div>

    <div class="tb-foot">
      <span>HistoryStep • Key Stage 2 Illustrated Textbook</span>
      <span class="tb-pg-pill">Page ${leftPageNum} of ${totalPages}</span>
    </div>
  </div>

  <div class="tb-page page-recto lesson-recto ${hasRightGraphic ? 'has-right-graphic' : 'has-two-photos'} ${v3.isGraphic ? 'has-map-bottom' : ''} ${v2.isNativeGraphic ? 'has-native-diagram' : ''}" data-page="${rightPageNum}" id="page-${rightPageNum}">
    <div class="tb-head">
      <span>${esc(cleanTitle)}</span>
      <span>Lesson ${lessonNum} • Parts 2 &amp; 3</span>
    </div>

    <div class="recto-body">
      ${rightContentHtml}
    </div>

    <div class="tb-foot">
      <span>HistoryStep • Key Stage 2 Illustrated Textbook</span>
      <span class="tb-pg-pill">Page ${rightPageNum} of ${totalPages}</span>
    </div>
  </div>`);
  }
  const spreadsHtml = spreadHtmlParts.join('\n');

  async function renderSummaryPageHtml({ pageNum, pageSideClass, cfg, eras, partnerChecks }) {
    const fourAgesHtmlParts = [];
    for (let idx = 0; idx < eras.length; idx++) {
      const era = eras[idx];
      const uri = await resolveImageSrc(era.image, embedAssets, 400);
      const arrowHtml =
        idx < eras.length - 1
          ? `<div class="era-arrow-row" aria-hidden="true">${ARROW_DOWN_SVG}</div>`
          : '';
      const bulletsHtml = Array.isArray(era.bullets)
        ? era.bullets
            .map((b) => `<div class="era-bullet"><strong>${esc(b.label)}:</strong> ${esc(b.text)}</div>`)
            .join('\n            ')
        : `<div class="era-bullet"><strong>Homes:</strong> ${esc(era.homes)}</div>
            <div class="era-bullet"><strong>Food &amp; Tools:</strong> ${esc(era.tools)}</div>
            <div class="era-bullet"><strong>Big Change:</strong> ${esc(era.change)}</div>`;

      fourAgesHtmlParts.push(`
      <div class="era-row" style="border-left: 5px solid ${esc(era.color)};">
        <div class="era-thumb">
          <img src="${uri}" alt="${esc(era.title)}" style="${era.imgStyle ? esc(era.imgStyle) : `object-position: ${esc(era.imagePos || 'center center')};`}" />
        </div>
        <div class="era-content">
          <div class="era-hdr">
            <span class="era-title" style="color: ${esc(era.color)};">${esc(era.title)}</span>
            <span class="era-date-pill" style="background: ${esc(era.color)};">${esc(era.dates)}</span>
          </div>
          <div class="era-bullets">
            ${bulletsHtml}
          </div>
        </div>
      </div>
      ${arrowHtml}`);
    }
    const partnerChecksHtml = partnerChecks
      .map(
        (pc, idx) => `
      <div class="pc-item">
        <span class="pc-num">${idx + 1}.</span>
        <span class="pc-text">${esc(pc.q)} <span class="pc-page">(${esc(pc.page)})</span></span>
      </div>`
      )
      .join('\n');
    const checksHeading =
      cfg.partnerChecksTitle || `${partnerChecks.length} Quick Partner Checks (Talk Together — Do Not Write in This Book)`;

    return `
  <div class="tb-page ${pageSideClass} ref-page" data-page="${pageNum}" id="page-${pageNum}">
    <div class="tb-head">
      <span>${esc(cfg.headLeft)}</span>
      <span>${esc(cfg.headRight)}</span>
    </div>

    <div class="ref-hdr-block">
      <h2 class="ref-title">${esc(cfg.title)}</h2>
      <p class="ref-subtitle">${esc(cfg.subtitle)}</p>
    </div>

    <div class="four-ages-wrap">
      ${fourAgesHtmlParts.join('\n')}
    </div>

    <div class="partner-checks-card">
      <div class="pc-hdr">${esc(checksHeading)}</div>
      <div class="pc-grid">
        ${partnerChecksHtml}
      </div>
    </div>

    <div class="tb-foot">
      <span>HistoryStep • Key Stage 2 Illustrated Textbook</span>
      <span class="tb-pg-pill">Page ${pageNum} of ${totalPages}</span>
    </div>
  </div>`;
  }

  async function renderWordBankPageHtml({ pageNum, pageSideClass, cfg, cards }) {
    const wordBankHtmlParts = [];
    for (const item of cards) {
      let uri = '';
      if (item.cropRegion) {
        const prepped = await prepareGraphicDataUri(item.image, item.cropRegion, embedAssets);
        uri = prepped.dataUri;
      } else {
        uri = await resolveImageSrc(item.image, embedAssets, 400);
      }
      const rightClass = item.isLessonTag ? 'pwb-lesson-tag' : 'pwb-syl';
      wordBankHtmlParts.push(`
      <div class="pwb-card">
        <div class="pwb-thumb">
          <img src="${uri}" alt="${esc(item.term)}" style="${esc(item.imgStyle || 'object-fit: cover;')}" />
        </div>
        <div class="pwb-body">
          <div class="pwb-top">
            <span class="pwb-term">${esc(item.term)}</span>
            <span class="${rightClass}">${esc(item.helper)}</span>
          </div>
          <div class="pwb-def">${esc(item.def)}</div>
        </div>
      </div>`);
    }

    return `
  <div class="tb-page ${pageSideClass} ref-page" data-page="${pageNum}" id="page-${pageNum}">
    <div class="tb-head">
      <span>${esc(cfg.headLeft)}</span>
      <span>${esc(cfg.headRight)}</span>
    </div>

    <div class="ref-hdr-block">
      <h2 class="ref-title">${esc(cfg.title)}</h2>
      <p class="ref-subtitle">${esc(cfg.subtitle)}</p>
    </div>

    <div class="pwb-grid">
      ${wordBankHtmlParts.join('\n')}
    </div>

    <div class="tb-foot">
      <span>HistoryStep • Key Stage 2 Illustrated Textbook</span>
      <span class="tb-pg-pill">Page ${pageNum} of ${totalPages}</span>
    </div>
  </div>`;
  }

  // Reference Spreads (pp. 14–15 for 16p, or pp. 24–27 for 28p)
  const page14Cfg = unitConfig.page14 || UNIT_CONFIGS.ks2_stone_to_iron_age.page14;
  const page15Cfg = unitConfig.page15 || UNIT_CONFIGS.ks2_stone_to_iron_age.page15;

  const refPagesParts = [];
  refPagesParts.push(
    await renderSummaryPageHtml({
      pageNum: summaryPageNum,
      pageSideClass: 'page-verso',
      cfg: page14Cfg,
      eras: options.fourAges || page14Cfg.eras,
      partnerChecks: options.partnerChecks || page14Cfg.partnerChecks,
    })
  );
  if (extraSummaryPageNum && unitConfig.page25) {
    refPagesParts.push(
      await renderSummaryPageHtml({
        pageNum: extraSummaryPageNum,
        pageSideClass: 'page-recto',
        cfg: unitConfig.page25,
        eras: unitConfig.page25.eras,
        partnerChecks: unitConfig.page25.partnerChecks,
      })
    );
  }
  refPagesParts.push(
    await renderWordBankPageHtml({
      pageNum: wordBankPage1Num,
      pageSideClass: is28Page ? 'page-verso' : 'page-recto',
      cfg: page15Cfg,
      cards: options.pictureWordBank || page15Cfg.cards,
    })
  );
  if (wordBankPage2Num && unitConfig.page27) {
    refPagesParts.push(
      await renderWordBankPageHtml({
        pageNum: wordBankPage2Num,
        pageSideClass: 'page-recto',
        cfg: unitConfig.page27,
        cards: unitConfig.page27.cards,
      })
    );
  }
  const refPagesHtml = refPagesParts.join('\n');

  // Outside Back Cover Timeline Spine & Big Ideas (p. 16 or p. 28, >= 10pt Lexend everywhere)
  const page16Cfg = unitConfig.page16 || UNIT_CONFIGS.ks2_stone_to_iron_age.page16;
  const milestones = options.milestones || page16Cfg.milestones;
  const bigIdeas = options.bigIdeas || page16Cfg.bigIdeas;

  const milestonesHtml = milestones
    .map(
      (m, idx) => `
      <div class="ms-row">
        <div class="ms-node">${idx + 1}</div>
        <div class="ms-card">
          <div class="ms-top">
            <span class="ms-date-pill">${esc(m.date)}</span>
            <span class="ms-title">${esc(m.title)}</span>
            ${m.pages ? `<span class="ms-pages-pill">${esc(m.pages)}</span>` : ''}
          </div>
          <div class="ms-desc">${esc(m.desc)}</div>
        </div>
      </div>`
    )
    .join('\n');

  const tocItems = lessons.map((lesson, idx) => {
    const lessonNum = idx + 1;
    const parsed = cleanLessonDisplayTitle(lesson.title);
    const cleanTitle =
      (unitConfig.coverChapterTitles && unitConfig.coverChapterTitles[lessonNum]) || parsed.cleanTitle;
    const dateLabel =
      parsed.dateLabel ||
      (unitConfig.lessonDateFallbacks && unitConfig.lessonDateFallbacks[lessonNum]) ||
      '';
    const pStart = 2 + idx * 2;
    const pEnd = pStart + 1;
    return `
      <div class="toc-card">
        <div class="toc-top">
          <span class="toc-num">Lesson ${lessonNum}</span>
          <span class="toc-pages">Pages ${pStart}–${pEnd}</span>
        </div>
        <div class="toc-title">${esc(cleanTitle)}</div>
        ${dateLabel ? `<div class="toc-date">${esc(dateLabel)}</div>` : ''}
      </div>`;
  });
  if (is28Page) {
    tocItems.push(`
      <div class="toc-card toc-card-ref">
        <div class="toc-top">
          <span class="toc-num">Reference</span>
          <span class="toc-pages">Pages 24–28</span>
        </div>
        <div class="toc-title">4 Stages, 24 Key Words &amp; Timeline</div>
        <div class="toc-date">Partner Checks &amp; Big Ideas</div>
      </div>`);
  }
  const tocHtml = tocItems.join('\n');

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>${esc(unitCoverTitle)} • ${totalPages}-Page Illustrated KS2 Classroom Textbook</title>
  <style>
    ${fontCss}

    :root {
      --tb-primary: ${theme.primary};
      --tb-dark: ${theme.dark};
      --tb-ink: ${theme.ink};
      --tb-accent: ${theme.accent};
      --tb-tint: ${theme.tint};
      --tb-tint-border: ${theme.tintBorder};
      --tb-surface: ${theme.surface};
      --tb-border: ${theme.border};
      --tb-muted: ${theme.muted};
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    svg g {
      opacity: 1 !important;
    }

    @page {
      size: 210mm 297mm;
      margin: 0;
    }

    body {
      background: #cbd5e1;
      font-family: 'Lexend', 'Segoe UI', Arial, sans-serif;
      font-style: normal;
      color: var(--tb-ink);
      display: flex;
      flex-direction: column;
      align-items: center;
      letter-spacing: 0.005em;
    }
    .tb-page em, .tb-page i {
      font-style: normal;
    }

    .screen-toolbar {
      width: 100%;
      background: #1c1917;
      color: #ffffff;
      padding: 10px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      border-bottom: 3px solid var(--tb-accent);
      position: sticky;
      top: 0;
      z-index: 50;
      font-size: 10pt;
      font-weight: 600;
    }
    .toolbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .screen-toolbar a {
      background: #44403c;
      color: #ffffff;
      border: 1px solid #78716c;
      padding: 6px 12px;
      border-radius: 6px;
      font-family: 'Lexend', sans-serif;
      font-size: 9pt;
      font-weight: 600;
      text-decoration: none;
    }
    .screen-toolbar button {
      background: var(--tb-accent);
      color: #1c1917;
      border: none;
      padding: 6px 14px;
      border-radius: 6px;
      font-family: 'Lexend', sans-serif;
      font-size: 9.5pt;
      font-weight: 700;
      cursor: pointer;
    }

    .tb-page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      background: #ffffff;
      margin: 8mm auto;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.16);
    }

    .page-cover, .page-back-cover {
      padding: 10mm 12.5mm;
    }
    .page-verso {
      padding: 9mm 14mm 9mm 11mm;
    }
    .page-recto {
      padding: 9mm 11mm 9mm 14mm;
    }

    @media print {
      body { background: #ffffff; }
      .screen-toolbar { display: none !important; }
      .tb-page {
        margin: 0 !important;
        box-shadow: none !important;
      }
      .tb-page:last-of-type {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }

    /* Running Header & Footer */
    .tb-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.5px solid var(--tb-primary);
      padding-bottom: 1.5mm;
      font-size: 8.8pt;
      font-weight: 700;
      color: var(--tb-primary);
      flex-shrink: 0;
    }
    .tb-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid var(--tb-border);
      padding-top: 1.5mm;
      font-size: 8.8pt;
      font-weight: 600;
      color: var(--tb-muted);
      flex-shrink: 0;
    }
    .tb-pg-pill {
      background: var(--tb-primary);
      color: #ffffff;
      padding: 1.5px 8px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 8.8pt;
    }

    .ref-page .tb-head,
    .ref-page .tb-foot,
    .ref-page .tb-pg-pill {
      font-size: 10pt;
    }

    /* ==================== PAGE 1: ILLUSTRATED FRONT COVER ==================== */
    .cover-frame {
      flex: 1;
      border: 2px solid var(--tb-tint-border);
      border-radius: 10px;
      background: linear-gradient(180deg, #fffdf9 0%, #ffffff 55%, var(--tb-tint) 100%);
      padding: 6.5mm 8mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 3.2mm;
    }
    .cover-top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 3px solid var(--tb-primary);
      padding-bottom: 2.8mm;
      gap: 4mm;
    }
    .cover-badge {
      display: inline-block;
      background: var(--tb-primary);
      color: #ffffff;
      font-size: 9.8pt;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 999px;
    }
    .cover-dept {
      font-size: 9.8pt;
      font-weight: 600;
      color: var(--tb-muted);
    }
    .cover-title-block h1 {
      font-size: 24.5pt;
      font-weight: 700;
      line-height: 1.1;
      color: var(--tb-dark);
      margin-bottom: 1.6mm;
      white-space: nowrap;
    }
    .cover-subtitle {
      font-size: 13pt;
      font-weight: 600;
      color: var(--tb-primary);
      line-height: 1.24;
    }
    .cover-hero-figure {
      border: 1.5px solid var(--tb-border);
      border-radius: 8px;
      overflow: hidden;
      background: #f5f5f4;
    }
    .cover-hero-figure img {
      width: 100%;
      height: 72mm;
      display: block;
      object-fit: cover;
    }
    .cover-hero-cap {
      background: #fafaf9;
      border-top: 1px solid var(--tb-border);
      padding: 2mm 3.5mm;
      font-size: 9.5pt;
      font-weight: 500;
      line-height: 1.32;
      color: var(--tb-dark);
    }
    .cover-enquiry-box {
      background: var(--tb-tint);
      border: 1.4px solid var(--tb-tint-border);
      border-left: 5px solid var(--tb-primary);
      border-radius: 7px;
      padding: 2.6mm 3.8mm;
    }
    .cover-enquiry-label {
      font-size: 10pt;
      font-weight: 700;
      color: var(--tb-primary);
      margin-bottom: 0.6mm;
    }
    .cover-enquiry-text {
      font-size: 10.6pt;
      font-weight: 500;
      line-height: 1.36;
      color: var(--tb-ink);
    }
    .cover-toc-wrap {
      display: flex;
      flex-direction: column;
      gap: 2mm;
    }
    .cover-toc-hdr {
      font-size: 10.5pt;
      font-weight: 700;
      color: var(--tb-dark);
    }
    .toc-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2.2mm;
    }
    .toc-card {
      background: #ffffff;
      border: 1.2px solid var(--tb-border);
      border-left: 4px solid var(--tb-accent);
      border-radius: 6px;
      padding: 2mm 3mm;
    }
    .toc-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5mm;
    }
    .toc-num {
      font-size: 9pt;
      font-weight: 700;
      color: var(--tb-primary);
    }
    .toc-pages {
      font-size: 8.8pt;
      font-weight: 700;
      background: var(--tb-tint);
      color: var(--tb-primary);
      border: 1px solid var(--tb-tint-border);
      padding: 1px 6px;
      border-radius: 4px;
    }
    .toc-title {
      font-size: 10pt;
      font-weight: 700;
      line-height: 1.22;
      color: var(--tb-ink);
    }
    .toc-date {
      font-size: 8.6pt;
      font-weight: 500;
      color: var(--tb-muted);
      margin-top: 0.4mm;
    }
    .cover-ref-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--tb-surface);
      border: 1px solid var(--tb-border);
      border-radius: 6px;
      padding: 1.8mm 3mm;
      font-size: 8.9pt;
      font-weight: 600;
      color: var(--tb-dark);
      gap: 1.8mm;
    }
    .cover-ref-item { white-space: nowrap; }
    .cover-ref-sep { color: var(--tb-accent); font-weight: 700; }
    .cover-imprint {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid var(--tb-border);
      padding-top: 1.8mm;
      font-size: 9.2pt;
      font-weight: 600;
      color: var(--tb-muted);
    }
    .cover-sheets-pill {
      background: var(--tb-dark);
      color: #ffffff;
      padding: 2.5px 9px;
      border-radius: 4px;
      font-size: 9pt;
      font-weight: 700;
    }

    /* ==================== LESSON VERSO (LEFT PAGE — EDITORIAL OPENER) ==================== */
    .chapter-opener {
      margin-top: 2.8mm;
      padding-bottom: 2.6mm;
      border-bottom: 1.5px solid var(--tb-tint-border);
      flex-shrink: 0;
    }
    .chapter-meta-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1mm;
      gap: 3mm;
    }
    .lesson-kicker {
      font-size: 9.5pt;
      font-weight: 700;
      color: var(--tb-primary);
    }
    .lesson-date-pill {
      font-size: 9.2pt;
      font-weight: 700;
      background: var(--tb-tint);
      color: var(--tb-primary);
      border: 1px solid var(--tb-tint-border);
      padding: 1.5px 9px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .lesson-title {
      font-size: 18.5pt;
      font-weight: 700;
      line-height: 1.15;
      color: var(--tb-dark);
      margin-bottom: 1.8mm;
    }
    .lesson-big-q {
      font-size: 10.6pt;
      font-weight: 500;
      line-height: 1.34;
      color: var(--tb-primary);
      background: var(--tb-tint);
      border-left: 4.5px solid var(--tb-primary);
      border-radius: 4px;
      padding: 1.5mm 3mm;
    }

    .part-block {
      display: flex;
      flex-direction: column;
      gap: 2mm;
    }
    .part-block-lead {
      flex: 1;
      justify-content: flex-start;
      gap: 2.5mm;
      margin: 2.8mm 0 2mm 0;
      min-height: 0;
    }
    .part-hdr-row {
      display: flex;
      align-items: center;
      gap: 2.2mm;
      flex-shrink: 0;
    }
    .part-pill {
      background: var(--tb-primary);
      color: #ffffff;
      font-size: 9pt;
      font-weight: 700;
      padding: 1.5px 8px;
      border-radius: 4px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .part-title {
      font-size: 11.4pt;
      font-weight: 700;
      line-height: 1.22;
      color: var(--tb-dark);
    }
    .part-date-tag {
      margin-left: auto;
      font-size: 9.2pt;
      font-weight: 600;
      color: var(--tb-muted);
      white-space: nowrap;
      flex-shrink: 0;
    }

    .story-p {
      font-size: 12.8pt;
      font-weight: 400;
      line-height: 1.54;
      color: var(--tb-ink);
      margin-bottom: 2.4mm;
    }
    .story-p:last-child {
      margin-bottom: 0;
    }
    .lead-prose .story-p {
      font-size: 13pt;
      line-height: 1.58;
      margin-bottom: 2.6mm;
    }
    .lead-prose .story-p:last-child {
      margin-bottom: 0;
    }
    .has-right-graphic .story-p {
      font-size: 12.6pt;
      line-height: 1.48;
      margin-bottom: 2mm;
    }
    .has-map-bottom .story-p {
      font-size: 12.5pt;
      line-height: 1.46;
      margin-bottom: 1.6mm;
    }
    .has-right-graphic .story-p:last-child,
    .has-map-bottom .story-p:last-child {
      margin-bottom: 0;
    }
    .phonetic-guide {
      font-size: 0.85em;
      color: #57534e;
      font-weight: 500;
    }

    /* Post-paragraph Pause & Check prompt */
    .pause-check {
      background: var(--tb-tint);
      border-left: 3.5px solid var(--tb-accent);
      border-radius: 4px;
      padding: 1.3mm 2.4mm;
      font-size: 10pt;
      line-height: 1.3;
      color: var(--tb-dark);
      flex-shrink: 0;
    }
    .pause-label {
      font-weight: 700;
      color: var(--tb-primary);
      margin-left: 1mm;
    }
    .pause-q {
      font-weight: 500;
      color: #1e293b;
    }
    .left-callout-box {
      font-size: 9.8pt;
      line-height: 1.32;
      color: #1e293b;
      background: var(--tb-tint);
      border: 1.2px solid var(--tb-tint-border);
      border-left: 4px solid var(--tb-accent);
      border-radius: 6px;
      padding: 1.7mm 2.8mm;
      flex-shrink: 0;
    }
    .left-callout-badge {
      font-weight: 700;
      color: var(--tb-primary);
      margin-right: 0.8mm;
    }
    .right-voice-box {
      font-size: 9.8pt;
      line-height: 1.32;
      font-style: normal;
      color: #1e293b;
      background: #fffbeb;
      border: 1.2px solid #fcd34d;
      border-left: 4px solid var(--tb-accent);
      border-radius: 6px;
      padding: 1.8mm 2.8mm;
      flex-shrink: 0;
    }
    .right-voice-badge {
      font-weight: 700;
      color: #92400e;
      margin-right: 0.8mm;
    }

    .lead-feature {
      border: 1.2px solid var(--tb-border);
      border-radius: 7px;
      overflow: hidden;
      background: var(--tb-surface);
      display: flex;
      flex-direction: column;
      flex: none;
      margin: auto 0;
    }
    .lead-img-wrap {
      width: 100%;
      height: 104mm;
      background: #f5f5f4;
      overflow: hidden;
    }
    .lead-img-wrap.lead-img-contain {
      height: 88mm;
      background: #ffffff;
    }
    .lead-img-wrap img {
      width: 100%;
      height: 100%;
      display: block;
    }
    .plate-caption {
      font-size: 9.5pt;
      font-weight: 500;
      line-height: 1.32;
      color: #1e293b;
      padding: 1.7mm 2.8mm;
      background: var(--tb-surface);
      border-top: 1px solid var(--tb-border);
    }

    .words-spot-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2.5mm;
      background: var(--tb-surface);
      border: 1.2px solid var(--tb-border);
      border-radius: 6px;
      padding: 1.5mm 2.6mm;
      margin-bottom: 1.5mm;
      flex-shrink: 0;
    }
    .words-spot-hdr {
      display: flex;
      flex-direction: column;
      font-size: 8.8pt;
      font-weight: 700;
      color: var(--tb-primary);
      line-height: 1.18;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .words-spot-ref {
      font-size: 8pt;
      font-weight: 600;
      color: var(--tb-muted);
    }
    .words-spot-list {
      display: flex;
      flex-wrap: nowrap;
      justify-content: flex-end;
      align-items: center;
      gap: 1.5mm;
      font-size: 8.8pt;
      line-height: 1.2;
      color: var(--tb-dark);
    }
    .spot-pill {
      background: #ffffff;
      border: 1px solid var(--tb-border);
      border-radius: 4px;
      padding: 0.9mm 2.2mm;
      white-space: nowrap;
    }

    /* ==================== LESSON RECTO (RIGHT PAGE) ==================== */
    .recto-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      margin: 2.4mm 0 2mm 0;
      min-height: 0;
      gap: 3.8mm;
    }
    .has-right-graphic .recto-body {
      gap: 2.2mm;
    }
    .has-map-bottom .recto-body {
      margin: 1.6mm 0 2mm 0;
      gap: 1.4mm;
    }
    .has-map-bottom .part-block {
      gap: 1.4mm;
    }
    .has-map-bottom .pause-check {
      padding: 1.1mm 2.4mm;
      font-size: 10pt;
      line-height: 1.28;
    }
    .part-divider {
      height: 1px;
      background: var(--tb-border);
      flex-shrink: 0;
    }
    .split-row {
      display: grid;
      gap: 4.5mm;
      align-items: start;
    }
    .split-row-img-right {
      grid-template-columns: 100.5mm 80mm;
    }
    .split-row-img-left {
      grid-template-columns: 80mm 100.5mm;
    }
    .split-row-portrait {
      grid-template-columns: 120.5mm 60mm;
    }
    .split-row-portrait-left {
      grid-template-columns: 60mm 120.5mm;
    }
    .has-map-bottom .split-row-img-right {
      grid-template-columns: 129mm 52mm;
      gap: 4mm;
    }
    .has-native-diagram .split-row-img-right {
      grid-template-columns: 114mm 66.5mm;
    }
    .side-media {
      border: 1.2px solid var(--tb-border);
      border-radius: 7px;
      overflow: hidden;
      background: var(--tb-surface);
      display: flex;
      flex-direction: column;
    }
    .landscape-media .side-img-wrap {
      width: 100%;
      height: 60mm;
      background: #f5f5f4;
      overflow: hidden;
    }
    .has-map-bottom .landscape-media .side-img-wrap {
      height: 36mm;
    }
    .has-native-diagram .landscape-media .side-img-wrap {
      height: 52mm;
    }
    .portrait-media .side-img-wrap {
      width: 100%;
      height: 88mm;
      background: #ffffff;
      padding: 0;
      overflow: hidden;
    }
    .side-img-wrap img {
      width: 100%;
      height: 100%;
      display: block;
    }

    /* Full-width Photo Showcase Blocks on Right Pages (pp. 5, 7, 11, 13) */
    .showcase-feature {
      border: 1.2px solid var(--tb-border);
      border-radius: 7px;
      overflow: hidden;
      background: var(--tb-surface);
      display: flex;
      flex-direction: column;
    }
    .showcase-tall .showcase-img-wrap {
      width: 100%;
      height: 68mm;
      background: #f5f5f4;
      overflow: hidden;
    }
    .showcase-pano .showcase-img-wrap {
      width: 100%;
      height: 52mm;
      background: #f5f5f4;
      overflow: hidden;
    }
    .showcase-img-wrap img {
      width: 100%;
      height: 100%;
      display: block;
    }

    /* Native d3-geo Doggerland Map Card (Page 3) */
    .d3-map-svg-wrap {
      width: 100%;
      height: 75mm;
      background: #dbeafe;
      overflow: hidden;
    }
    .d3-map-svg-wrap svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .d3-map-key {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 6mm;
      padding: 1.5mm 3mm;
      background: #ffffff;
      border-top: 1px solid var(--tb-border);
      font-size: 9.6pt;
      font-weight: 600;
      color: var(--tb-dark);
    }
    .d3-key-item {
      display: inline-flex;
      align-items: center;
      gap: 1.8mm;
      white-space: nowrap;
    }
    .d3-swatch {
      width: 4.5mm;
      height: 3.2mm;
      border-radius: 2px;
      display: inline-block;
      flex-shrink: 0;
    }
    .d3-swatch-land {
      background: #fef3c7;
      border: 1.2px solid #92400e;
    }
    .d3-swatch-dogger {
      background: #bbf7d0;
      border: 1.4px dashed #15803d;
    }
    .d3-swatch-britannia {
      background: #fef3c7;
      border: 1.2px solid #991b1b;
    }
    .d3-swatch-outside {
      background: #f1f5f9;
      border: 1.2px solid #64748b;
    }
    .d3-swatch-heptarchy {
      background: #fef3c7;
      border: 1.2px solid #92400e;
    }
    .d3-swatch-homelands {
      background: #bbf7d0;
      border: 1.2px solid #15803d;
    }
    .d3-swatch-kemet {
      background: #bbf7d0;
      border: 1.2px solid #15803d;
    }
    .d3-swatch-deshret {
      background: #fef3c7;
      border: 1.2px solid #92400e;
    }
    .d3-line-swatch {
      width: 5.5mm;
      height: 2.5px;
      background: #991b1b;
      border-radius: 1px;
      display: inline-block;
      flex-shrink: 0;
    }
    .d3-dot-swatch {
      width: 3mm;
      height: 3mm;
      border-radius: 999px;
      background: #b45309;
      border: 1px solid #ffffff;
      box-shadow: 0 0 0 1px #b45309;
      display: inline-block;
      flex-shrink: 0;
    }

    /* Full-width raster Map graphic (Page 3 Doggerland Map) */
    .graphic-feature {
      border: 1.2px solid var(--tb-border);
      border-radius: 7px;
      overflow: hidden;
      background: var(--tb-surface);
      display: flex;
      flex-direction: column;
      width: 149mm;
      margin: 0 auto;
    }
    .graphic-img-wrap {
      width: 100%;
      height: 98mm;
      background: #ffffff;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .graphic-img-wrap img {
      max-width: 100%;
      max-height: 100%;
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }

    /* Simplified Print-Native 3-Column Vector Card Deck (Page 9 Tools Comparison >= 9.6pt) */
    .native-graphic-card {
      border: 1.4px solid var(--tb-border);
      border-radius: 8px;
      overflow: hidden;
      background: #ffffff;
      display: flex;
      flex-direction: column;
    }
    .ng-banner {
      background: linear-gradient(90deg, #431407 0%, #92400e 50%, #1e3a8a 100%);
      color: #ffffff;
      padding: 1.8mm 3.2mm;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 3mm;
    }
    .ng-banner-title {
      font-size: 10.6pt;
      font-weight: 700;
    }
    .ng-banner-sub {
      font-size: 9.6pt;
      font-weight: 500;
      color: #fef3c7;
    }
    .ng-cols {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2.5mm;
      padding: 2.4mm;
      background: #fafaf9;
    }
    .ng-col {
      background: #ffffff;
      border: 1.3px solid var(--tb-border);
      border-radius: 6px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .ng-col-hdr {
      display: flex;
      align-items: center;
      gap: 2mm;
      padding: 1.8mm 2.2mm;
      color: #ffffff;
    }
    .ng-col-stone .ng-col-hdr { background: #78350f; }
    .ng-col-bronze .ng-col-hdr { background: #b45309; }
    .ng-col-iron .ng-col-hdr { background: #1e40af; }
    .ng-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .ng-col-title {
      font-size: 10.2pt;
      font-weight: 700;
      line-height: 1.15;
    }
    .ng-col-dates {
      font-size: 9.6pt;
      font-weight: 500;
      opacity: 0.94;
      line-height: 1.15;
    }
    .ng-rows {
      padding: 1.8mm 2.2mm;
      display: flex;
      flex-direction: column;
      gap: 1.4mm;
      flex: 1;
    }
    .ng-row {
      font-size: 9.6pt;
      line-height: 1.28;
      color: var(--tb-ink);
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 1.1mm;
    }
    .ng-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    .ng-pill {
      margin: 0 2mm 2mm 2mm;
      padding: 1.2mm 2mm;
      border-radius: 4px;
      font-size: 9.6pt;
      font-weight: 700;
      text-align: center;
    }
    .ng-col-stone .ng-pill { background: #fef3c7; color: #78350f; }
    .ng-col-bronze .ng-pill { background: #ffedd5; color: #9a3412; }
    .ng-col-iron .ng-pill { background: #dbeafe; color: #1e3a8a; }

    /* Print-Native Viking Longship Vector Card (Page 7 >= 9.6pt) */
    .ng-banner-viking {
      background: linear-gradient(90deg, #0f172a 0%, #1e3a5f 65%, #b45309 100%);
    }
    .ng-ship-diagram {
      width: 100%;
      height: 31mm;
      background: #f0f9ff;
      border-bottom: 1px solid var(--tb-border);
      overflow: hidden;
    }
    .ng-ship-diagram svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .ng-ship-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2mm;
      padding: 2mm 2.4mm;
      background: #f8fafc;
    }
    .ng-ship-cell {
      background: #ffffff;
      border: 1.2px solid var(--tb-border);
      border-left: 3.5px solid var(--tb-primary);
      border-radius: 5px;
      padding: 1.4mm 2mm;
      display: flex;
      flex-direction: column;
      gap: 0.7mm;
    }
    .ng-ship-cell-hdr {
      display: flex;
      align-items: center;
      gap: 1.5mm;
      font-size: 9.8pt;
      font-weight: 700;
      color: var(--tb-primary);
      line-height: 1.2;
    }
    .ng-badge-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 4.4mm;
      height: 4.4mm;
      border-radius: 999px;
      background: var(--tb-primary);
      color: #ffffff;
      font-size: 9.6pt;
      font-weight: 700;
      flex-shrink: 0;
    }
    .ng-ship-cell-txt {
      font-size: 9.6pt;
      line-height: 1.26;
      color: var(--tb-ink);
    }

    .unit-ks2_anglo_saxons_vikings .words-spot-strip {
      gap: 1.6mm;
      padding: 1.4mm 2mm;
    }
    .unit-ks2_anglo_saxons_vikings .words-spot-hdr {
      font-size: 8.4pt;
    }
    .unit-ks2_anglo_saxons_vikings .words-spot-ref {
      font-size: 7.7pt;
    }
    .unit-ks2_anglo_saxons_vikings .words-spot-list {
      gap: 1mm;
      font-size: 7.85pt;
    }
    .unit-ks2_anglo_saxons_vikings .spot-pill {
      padding: 0.75mm 1.35mm;
    }
    .unit-ks2_anglo_saxons_vikings .has-map-bottom .landscape-media .side-img-wrap {
      height: 44mm;
    }
    .unit-ks2_anglo_saxons_vikings .has-two-photos .recto-body {
      gap: 2.8mm;
    }
    .unit-ks2_anglo_saxons_vikings .has-two-photos .part-block {
      gap: 1.8mm;
    }
    .unit-ks2_anglo_saxons_vikings .has-two-photos .split-row-img-right {
      grid-template-columns: 112mm 69mm;
      gap: 4mm;
    }
    .unit-ks2_anglo_saxons_vikings .has-two-photos .portrait-media .side-img-wrap {
      height: 66mm;
    }
    .unit-ks2_anglo_saxons_vikings .has-two-photos .landscape-media .side-img-wrap {
      height: 58mm;
    }
    .unit-ks2_anglo_saxons_vikings .has-two-photos .showcase-tall .showcase-img-wrap {
      height: 67mm;
    }

    .unit-ks2_romans .has-two-photos .recto-body {
      gap: 2.8mm;
    }
    .unit-ks2_romans .has-two-photos .part-block {
      gap: 1.6mm;
    }
    .unit-ks2_romans .has-two-photos .split-row-img-right {
      grid-template-columns: 112mm 69mm;
      gap: 4mm;
    }
    .unit-ks2_romans .has-two-photos .story-p {
      font-size: 12.6pt;
      line-height: 1.48;
      margin-bottom: 1.8mm;
    }
    .unit-ks2_romans .has-two-photos .story-p:last-child {
      margin-bottom: 0;
    }
    .unit-ks2_romans .has-two-photos .landscape-media .side-img-wrap {
      height: 52mm;
    }
    .unit-ks2_romans .has-two-photos .showcase-tall .showcase-img-wrap {
      height: 56mm;
    }

    /* Ancient Egypt Left-Page Native Social Pyramid, Right-Page Balancing & Single-Row Words to Spot */
    .lead-native-wrap {
      margin: auto 0;
      flex-shrink: 0;
    }
    .ng-banner-egypt {
      background: linear-gradient(90deg, #0f172a 0%, #0f4c5c 62%, #b45309 100%);
    }
    .eg-pyramid-stage {
      padding: 2.2mm 3mm;
      background: linear-gradient(180deg, #f0fdfa 0%, #fffbeb 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.7mm;
    }
    .eg-pyramid-tier {
      display: flex;
      align-items: center;
      gap: 2mm;
      background: #ffffff;
      border: 1.3px solid #cbd5e1;
      border-radius: 5px;
      padding: 1.4mm 2.4mm;
    }
    .eg-tier-1 { width: 58%; border-left: 4.5px solid #b45309; background: #fffbeb; }
    .eg-tier-2 { width: 69%; border-left: 4.5px solid #0f4c5c; }
    .eg-tier-3 { width: 80%; border-left: 4.5px solid #0284c7; }
    .eg-tier-4 { width: 90%; border-left: 4.5px solid #0f766e; }
    .eg-tier-5 { width: 100%; border-left: 4.5px solid #78350f; background: #fafaf9; }
    .eg-tier-num {
      width: 5mm;
      height: 5mm;
      border-radius: 999px;
      background: #0f4c5c;
      color: #ffffff;
      font-size: 9.6pt;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .eg-tier-1 .eg-tier-num { background: #b45309; }
    .eg-tier-5 .eg-tier-num { background: #78350f; }
    .eg-tier-body {
      min-width: 0;
      flex: 1;
    }
    .eg-tier-title {
      font-size: 9.8pt;
      font-weight: 700;
      line-height: 1.18;
      color: #0f172a;
    }
    .eg-tier-desc {
      font-size: 9.6pt;
      font-weight: 400;
      line-height: 1.22;
      color: #334155;
    }

    .unit-ks2_ancient_egypt .words-spot-strip {
      gap: 1.6mm;
      padding: 1.4mm 2mm;
    }
    .unit-ks2_ancient_egypt .words-spot-hdr {
      font-size: 8.4pt;
    }
    .unit-ks2_ancient_egypt .words-spot-ref {
      font-size: 7.7pt;
    }
    .unit-ks2_ancient_egypt .words-spot-list {
      gap: 1.05mm;
      font-size: 8.1pt;
    }
    .unit-ks2_ancient_egypt .spot-pill {
      padding: 0.75mm 1.5mm;
    }
    .unit-ks2_ancient_egypt #page-12 .lead-img-wrap {
      height: 94mm;
    }
    .unit-ks2_ancient_egypt #page-9 .landscape-media .side-img-wrap img {
      transform: scale(1.12);
    }
    .unit-ks2_ancient_egypt .has-map-bottom .landscape-media .side-img-wrap {
      height: 44mm;
    }
    .unit-ks2_ancient_egypt .has-two-photos .recto-body {
      gap: 2.8mm;
    }
    .unit-ks2_ancient_egypt .has-two-photos .part-block {
      gap: 1.7mm;
    }
    .unit-ks2_ancient_egypt .has-two-photos .split-row-img-right {
      grid-template-columns: 112mm 69mm;
      gap: 4mm;
    }
    .unit-ks2_ancient_egypt .has-two-photos .split-row-img-left {
      grid-template-columns: 76mm 105mm;
      gap: 4mm;
    }
    .unit-ks2_ancient_egypt .has-two-photos .portrait-media .side-img-wrap {
      height: 76mm;
    }
    .unit-ks2_ancient_egypt .has-two-photos .landscape-media .side-img-wrap {
      height: 58mm;
    }
    .unit-ks2_ancient_egypt .has-two-photos .showcase-tall .showcase-img-wrap {
      height: 67mm;
    }

    .big-q-bridge {
      margin-top: auto;
      background: var(--tb-tint);
      border: 1.3px solid var(--tb-tint-border);
      border-left: 4.5px solid var(--tb-primary);
      border-radius: 5px;
      padding: 1.7mm 3mm;
      font-size: 10pt;
      font-weight: 500;
      line-height: 1.32;
      color: var(--tb-dark);
      flex-shrink: 0;
    }
    .bridge-label {
      font-weight: 700;
      color: var(--tb-primary);
    }
    .bridge-hint {
      font-weight: 600;
      color: var(--tb-muted);
      white-space: nowrap;
    }

    /* ==================== PAGE 14: HOW BRITAIN CHANGED + 6 PARTNER CHECKS (>= 10pt) ==================== */
    .ref-hdr-block {
      margin: 1.8mm 0 1.4mm 0;
      flex-shrink: 0;
    }
    .ref-title {
      font-size: 16pt;
      font-weight: 700;
      color: var(--tb-dark);
      line-height: 1.18;
      margin-bottom: 0.6mm;
    }
    .ref-subtitle {
      font-size: 10pt;
      font-weight: 500;
      color: #334155;
      line-height: 1.3;
    }

    .four-ages-wrap {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 0.6mm;
      margin: 1mm 0 1.8mm 0;
      min-height: 0;
    }
    .era-row {
      display: grid;
      grid-template-columns: 45mm 1fr;
      gap: 3mm;
      align-items: center;
      background: var(--tb-surface);
      border: 1.2px solid var(--tb-border);
      border-radius: 7px;
      padding: 2mm 2.8mm;
    }
    .era-thumb {
      width: 45mm;
      height: 33mm;
      border-radius: 5px;
      overflow: hidden;
      border: 1px solid var(--tb-border);
      background: #e7e5e4;
    }
    .era-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .era-content {
      display: flex;
      flex-direction: column;
      gap: 1.1mm;
    }
    .era-hdr {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2mm;
    }
    .era-title {
      font-size: 10.8pt;
      font-weight: 700;
      line-height: 1.2;
    }
    .era-date-pill {
      color: #ffffff;
      font-size: 10pt;
      font-weight: 700;
      padding: 0.6mm 2.2mm;
      border-radius: 4px;
      white-space: nowrap;
    }
    .era-bullets {
      display: flex;
      flex-direction: column;
      gap: 0.6mm;
    }
    .era-bullet {
      font-size: 10pt;
      line-height: 1.26;
      color: var(--tb-ink);
    }
    .era-arrow-row {
      display: flex;
      justify-content: center;
      align-items: center;
      color: var(--tb-accent);
      height: 3.4mm;
      flex-shrink: 0;
    }

    .partner-checks-card {
      background: var(--tb-tint);
      border: 1.4px solid var(--tb-tint-border);
      border-left: 5px solid var(--tb-primary);
      border-radius: 7px;
      padding: 2.2mm 3.2mm;
      margin-bottom: 1.6mm;
      flex-shrink: 0;
    }
    .pc-hdr {
      font-size: 10.8pt;
      font-weight: 700;
      color: var(--tb-primary);
      margin-bottom: 1.4mm;
    }
    .pc-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.3mm 3.5mm;
    }
    .pc-item {
      display: flex;
      align-items: baseline;
      gap: 1.4mm;
      font-size: 10pt;
      line-height: 1.28;
      color: var(--tb-ink);
    }
    .pc-num {
      font-weight: 700;
      color: var(--tb-primary);
      flex-shrink: 0;
    }
    .pc-page {
      font-weight: 700;
      color: var(--tb-primary);
      white-space: nowrap;
    }

    /* ==================== PAGE 15: PICTURE WORD BANK (12 DUAL-CODED CARDS >= 10pt) ==================== */
    .pwb-grid {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: repeat(6, 1fr);
      gap: 2.4mm 2.8mm;
      margin: 0.8mm 0 1.6mm 0;
      min-height: 0;
    }
    .pwb-card {
      border: 1.2px solid var(--tb-border);
      border-left: 4px solid var(--tb-primary);
      border-radius: 6px;
      padding: 1.8mm 2.2mm;
      background: #fffdf9;
      display: grid;
      grid-template-columns: 25mm 1fr;
      gap: 2.4mm;
      align-items: center;
      min-height: 0;
    }
    .pwb-thumb {
      width: 25mm;
      height: 29mm;
      border-radius: 4px;
      overflow: hidden;
      border: 1px solid var(--tb-border);
      background: #f5f5f4;
    }
    .pwb-thumb img {
      width: 100%;
      height: 100%;
      display: block;
    }
    .pwb-body {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 1mm;
      min-width: 0;
    }
    .pwb-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 1.5mm;
      flex-wrap: wrap;
    }
    .pwb-term {
      font-size: 10.6pt;
      font-weight: 700;
      color: var(--tb-dark);
      line-height: 1.18;
    }
    .pwb-syl {
      font-size: 10pt;
      font-weight: 600;
      color: var(--tb-primary);
      line-height: 1.18;
    }
    .pwb-lesson-tag {
      font-size: 10pt;
      font-weight: 600;
      color: var(--tb-muted);
      line-height: 1.18;
    }
    .pwb-def {
      font-size: 10pt;
      font-weight: 400;
      line-height: 1.24;
      color: #1e293b;
    }

    /* ==================== PAGE 16: BACK COVER TIMELINE & BIG IDEAS (>= 10pt) ==================== */
    .spine-wrap {
      display: flex;
      flex-direction: column;
      justify-content: center;
      flex: 1;
      margin: 1mm 0 2.5mm 0;
      padding-left: 2mm;
    }
    .spine-list {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 2.8mm;
    }
    .spine-list::before {
      content: '';
      position: absolute;
      left: 3.6mm;
      top: 5mm;
      bottom: 8mm;
      width: 2.5px;
      background: var(--tb-tint-border);
    }
    .ms-row {
      position: relative;
      display: grid;
      grid-template-columns: 7.5mm 1fr;
      gap: 3mm;
      align-items: start;
    }
    .ms-node {
      width: 7.5mm;
      height: 7.5mm;
      border-radius: 999px;
      background: var(--tb-primary);
      color: #ffffff;
      font-size: 10pt;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      z-index: 2;
      margin-top: 1.8mm;
    }
    .ms-card {
      background: var(--tb-surface);
      border: 1.2px solid var(--tb-border);
      border-radius: 6px;
      padding: 2.4mm 3.4mm;
    }
    .ms-top {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 2.2mm;
      margin-bottom: 0.7mm;
    }
    .ms-date-pill {
      background: var(--tb-primary);
      color: #ffffff;
      font-size: 10pt;
      font-weight: 700;
      padding: 1px 7px;
      border-radius: 4px;
    }
    .ms-title {
      font-size: 10.8pt;
      font-weight: 700;
      color: var(--tb-dark);
    }
    .ms-pages-pill {
      margin-left: auto;
      font-size: 10pt;
      font-weight: 700;
      color: var(--tb-primary);
      background: var(--tb-tint);
      border: 1px solid var(--tb-tint-border);
      padding: 0.5px 7px;
      border-radius: 4px;
      white-space: nowrap;
    }
    .ms-desc {
      font-size: 10pt;
      font-weight: 400;
      line-height: 1.32;
      color: #1e293b;
    }
    .big-ideas-box {
      background: var(--tb-tint);
      border: 1.5px solid var(--tb-tint-border);
      border-left: 5px solid var(--tb-primary);
      border-radius: 7px;
      padding: 2.8mm 3.8mm;
      margin-bottom: 2.2mm;
      flex-shrink: 0;
    }
    .big-ideas-hdr {
      font-size: 11pt;
      font-weight: 700;
      color: var(--tb-primary);
      margin-bottom: 1.2mm;
    }
    .big-idea-p {
      font-size: 10pt;
      font-weight: 400;
      line-height: 1.34;
      color: var(--tb-ink);
      margin-bottom: 1.2mm;
    }
    .big-idea-p:last-child {
      margin-bottom: 0;
    }
    .imprint-box {
      background: var(--tb-surface);
      border: 1.2px solid var(--tb-border);
      border-radius: 6px;
      padding: 2.2mm 3.4mm;
      font-size: 10pt;
      font-weight: 500;
      line-height: 1.34;
      color: var(--tb-dark);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 4mm;
      flex-shrink: 0;
    }
    ${EXTRA_UNIT_CSS}
  </style>
</head>
<body class="unit-${esc(unitId)}">
  <div class="screen-toolbar">
    <div>${esc(unitCoverTitle)} • ${totalPages}-Page Illustrated KS2 Classroom Textbook</div>
    <div class="toolbar-actions">
      <a href="/?view=lessons&amp;unit=${esc(unitId)}">← Back to Unit Hub</a>
      <a href="/pdfs/${esc(unitId)}_textbook.pdf" download>⬇ Download PDF</a>
      <button onclick="window.print()">🖨 Print A3 Booklet (${totalSheets} Sheets)</button>
    </div>
  </div>

  <!-- PAGE 1: ILLUSTRATED FRONT COVER -->
  <div class="tb-page page-cover page-recto" data-page="1" id="page-1">
    <div class="cover-frame">
      <div class="cover-top-bar">
        <span class="cover-badge">Key Stage 2 • Illustrated Classroom Textbook</span>
        <span class="cover-dept" data-department-name="The History Department"><span class="school-brand-target">The History Department</span></span>
      </div>

      <div class="cover-title-block">
        <h1>${esc(unitCoverTitle)}</h1>
        <div class="cover-subtitle">${esc(unitSubtitle)}</div>
      </div>

      <figure class="cover-hero-figure">
        <img src="${coverUri}" alt="${esc(coverCaption)}" style="object-position: ${esc(coverPos)};" />
        <figcaption class="cover-hero-cap">${esc(coverCaption)}</figcaption>
      </figure>

      <div class="cover-enquiry-box">
        <div class="cover-enquiry-label">Our Big Question</div>
        <div class="cover-enquiry-text">${esc(unitData.enquiry || unitData.enquiry_question)}</div>
      </div>

      <div class="cover-toc-wrap">
        <div class="cover-toc-hdr">Inside This Textbook</div>
        <div class="toc-grid">
          ${tocHtml}
        </div>
      </div>

      <div class="cover-ref-strip">
        <span class="cover-ref-item">${esc(unitConfig.refStripPage14Label || 'Page 14: How Britain Changed')}</span>
        <span class="cover-ref-sep">•</span>
        <span class="cover-ref-item">${is28Page ? `pp. ${wordBankPage1Num}–${wordBankPage2Num}` : `Page ${wordBankPage1Num}`}: Picture Word Bank</span>
        <span class="cover-ref-sep">•</span>
        <span class="cover-ref-item">Page ${backCoverPageNum}: Timeline &amp; Big Ideas</span>
      </div>

      <div class="cover-imprint">
        <span>HistoryStep • Reusable Classroom Reading Edition</span>
        <span class="cover-sheets-pill">${totalPages} Pages • ${totalSheets} A3 Sheets</span>
      </div>
    </div>
  </div>

  ${spreadsHtml}

  ${refPagesHtml}

  <!-- PAGE ${backCoverPageNum}: OUTSIDE BACK COVER — TIMELINE & BIG IDEAS -->
  <div class="tb-page page-back-cover page-verso ref-page" data-page="${backCoverPageNum}" id="page-${backCoverPageNum}">
    <div class="tb-head">
      <span>${esc(page16Cfg.headLeft)}</span>
      <span>${esc(periodLabel)}</span>
    </div>

    <div class="ref-hdr-block">
      <h2 class="ref-title">${esc(page16Cfg.title)}</h2>
      <p class="ref-subtitle">${esc(page16Cfg.subtitle)}</p>
    </div>

    <div class="spine-wrap">
      <div class="spine-list">
        ${milestonesHtml}
      </div>
    </div>

    <div class="big-ideas-box">
      <div class="big-ideas-hdr">Two Big Ideas to Talk About</div>
      ${bigIdeas
        .map(
          (b) =>
            `<p class="big-idea-p"><strong>${esc(b.label)}</strong> ${esc(b.text)}</p>`
        )
        .join('\n')}
    </div>

    <div class="imprint-box">
      <div>
        <strong>HistoryStep • Key Stage 2 Illustrated Classroom Textbook</strong><br>
        <span data-department-name="The History Department"><span class="school-brand-target">The History Department</span></span> • Reusable Classroom Copy (Please Do Not Write Inside)
      </div>
      <div style="text-align:right; white-space:nowrap;">
        ${totalPages} Pages • ${totalSheets} A3 Sheets<br>
        100% Commercially Cleared
      </div>
    </div>
  </div>
  <script>
    (function () {
      try {
        var params = new URLSearchParams(window.location.search);
        var school = (params.get('school') || '').trim().slice(0, 80);
        if (school) {
          document.querySelectorAll('.school-brand-target').forEach(function (el) {
            el.textContent = school;
          });
        }
      } catch (_) {}
    })();
  </script>
</body>
</html>`;
}

module.exports = {
  buildKs2IllustratedTextbookHtml,
};
