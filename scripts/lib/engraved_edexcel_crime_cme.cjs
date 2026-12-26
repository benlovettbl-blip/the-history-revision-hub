/**
 * scripts/lib/engraved_edexcel_crime_cme.cjs
 * 5 Engraved Print-First KDP Plates:
 *   - crime_whitechapel  (1820x1060, upright 182mm)
 *   - cme_1947           (1740x1840, upright 174mm, Levant DEM hillshade)
 *   - cme_1949           (1740x1840, upright 174mm, Levant DEM hillshade)
 *   - cme_1967           (1740x1840, upright 174mm, Sinai/Levant DEM hillshade, pins 1-5)
 *   - cme_1995           (1740x1840, upright 174mm, West Bank/Jordan Rift DEM hillshade)
 */

const fs = require('fs');
const path = require('path');
const kit = require('./engraved_edexcel_kit.cjs');
const {
  ROOT, d3Geo, engravedDefs, doubleNeatline, titleCartouche, scaleBar,
  pinBadge, mapLabel, cityDot, keyStrip, compassEngraved, safeReliefBase64,
  stripTextAndChrome, geoKmToPx, esc,
} = kit;

// Helper to re-colour an extracted CME SVG fragment into crisp unified engraved monochrome
function cmeInnerToMono(rawSvg, { mapKey }) {
  let s = stripTextAndChrome(rawSvg);
  // Extract inner content between <svg ...> and </svg>
  const defsMatch = s.match(/<defs[^>]*>([\s\S]*?)<\/defs>/i);
  const defsInner = defsMatch ? defsMatch[1] : '';
  // Remove ALL bare <g class="callout-card">...</g> groups (empty callout cards + shadows + colored headers + leaders)
  const removeCalloutGroups = (str) => {
    let cur = str;
    while (true) {
      const m = cur.match(/<g\s+class="callout-card"[^>]*>/i);
      if (!m) break;
      const start = m.index;
      let depth = 0;
      const re = /<\/?g(?:\s[^>]*)?>/gi;
      re.lastIndex = start;
      let t;
      let end = -1;
      while ((t = re.exec(cur)) !== null) {
        if (t[0].startsWith('</')) {
          depth--;
          if (depth === 0) { end = t.index + t[0].length; break; }
        } else if (!t[0].endsWith('/>')) {
          depth++;
        }
      }
      if (end === -1) break;
      cur = cur.slice(0, start) + cur.slice(end);
    }
    return cur;
  };
  let body = s
    .replace(/<svg[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .replace(/<defs[^>]*>[\s\S]*?<\/defs>/i, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  body = removeCalloutGroups(body);
  // Strip orphaned source-SVG leader lines, graticules, outer neatline frames & chrome
  body = body.replace(/<g\s+stroke="#334155"\s+stroke-width="1\.15"\s+fill="none"[^>]*>[\s\S]*?<\/g>/gi, '');
  body = body.replace(/<g[^>]*stroke-opacity="0\.1[5-9]"[^>]*>[\s\S]*?<\/g>/gi, '');
  body = body.replace(/<rect[^>]*x="0\.5"[^>]*width="859"[^>]*\/>/gi, '');
  body = body.replace(/<rect[^>]*x="0\.75"[^>]*\/>/gi, '');
  if (mapKey === '1967') {
    body = body.replace(/<line\s+x1="428\.5"\s+y1="870\.7"\s+x2="450\.5"\s+y2="902\.7"[^>]*\/>/gi, '');
  }
  // Strip leftover duplicate city circles & empty rounded label-pill rects (our overlays render crisp verified dots & labels)
  body = body.replace(/<circle[^>]*\/>/gi, '');
  body = body.replace(/<rect[^>]*rx="(?:4|6|7|8)"[^>]*\/>/gi, '');
  // On 1995, also strip the faint dashed Gaza-Jericho connector arc & orphaned Gaza/Jerusalem leaders
  if (mapKey === '1995') {
    body = body.replace(/<path\s+d="M\s*272\.8,638\.3[\s\S]*?\/>/gi, '');
    body = body.replace(/<line\s+x1="173"\s+y1="612"\s+x2="225"\s+y2="628"[^>]*\/>/gi, '');
    body = body.replace(/<polyline\s+points="564\.5,491\.0[^>]*\/>/gi, '');
  }

  // Clean monochrome swaps (preserve distinct hatch vs flat vs dark grey hierarchy!)
  let out = body;
  const swaps = mapKey === '1947'
    ? [
        ['#f59e0b', '#e2e6ec'], ['#fbbf24', '#e2e6ec'], ['#fed7aa', '#e2e6ec'], ['#fdba74', '#e2e6ec'],
        ['#10b981', 'url(#cme_hatch45)'], ['#34d399', 'url(#cme_hatch45)'], ['#059669', '#1f2937'], ['#16a34a', 'url(#cme_hatch45)'], ['#22c55e', 'url(#cme_hatch45)'],
        ['#8b5cf6', '#3f4652'], ['#7c3aed', '#3f4652'], ['#a78bfa', '#3f4652'], ['#6d28d9', '#111827'],
        ['#cbd5e1', '#ffffff'], ['#e2e8f0', '#f5f6f8'], ['#bae6fd', 'url(#cme_sea)'], ['#cbe7f9', 'url(#cme_sea)'], ['#7dd3fc', '#d9dde3'], ['#93c5fd', '#d9dde3'],
        ['#b45309', '#111827'], ['#d97706', '#374151'], ['#047857', '#111827'], ['#065f46', '#111827'], ['#dc2626', '#111827'], ['#1d4ed8', '#111827'], ['#1e40af', '#111827'], ['#0284c7', '#4b5563'], ['#0369a1', '#374151'],
      ]
    : mapKey === '1949'
      ? [
          ['#f7b733', '#e2e6ec'], ['#f59e0b', '#e2e6ec'], ['#fbbf24', '#e2e6ec'], ['#fed7aa', '#e2e6ec'],
          ['#34c38f', 'url(#cme_hatch45)'], ['#10b981', 'url(#cme_hatch45)'], ['#34d399', 'url(#cme_hatch45)'], ['#059669', '#111827'], ['#16a34a', 'url(#cme_hatch45)'], ['#22c55e', 'url(#cme_hatch45)'],
          ['#fb7a8e', '#3f4652'], ['#f43f5e', '#3f4652'], ['#e11d48', '#3f4652'], ['#fb7185', '#3f4652'], ['#be123c', '#111827'],
          ['#cbd5e1', '#ffffff'], ['#e2e8f0', '#f5f6f8'], ['#bae6fd', 'url(#cme_sea)'], ['#cbe7f9', 'url(#cme_sea)'], ['#7dd3fc', '#d9dde3'], ['#93c5fd', '#d9dde3'],
          ['#b45309', '#111827'], ['#d97706', '#374151'], ['#047857', '#111827'], ['#065f46', '#111827'], ['#dc2626', '#111827'], ['#1d4ed8', '#111827'], ['#1e40af', '#111827'], ['#0284c7', '#4b5563'], ['#0369a1', '#374151'],
          ['#15803d', '#111827'],
        ]
      : mapKey === '1967'
        ? [
            ['#dbeafe', '#e4e8ee'], ['#93c5fd', '#dfe4ea'], ['#fed7aa', 'url(#cme_hatch45)'], ['#fdba74', 'url(#cme_hatch45)'], ['#fb923c', 'url(#cme_hatch45)'], ['#f59e0b', 'url(#cme_hatch45)'], ['#ea580c', '#111827'], ['#c2410c', '#111827'], ['#9a3412', '#111827'],
            ['#ede9fe', '#f1f3f6'], ['#e2e8f0', '#f5f6f8'], ['#f1f5f9', '#f7f8fa'], ['#cbd5e1', '#ffffff'], ['#bae6fd', 'url(#cme_sea)'], ['#cbe7f9', 'url(#cme_sea)'], ['#7dd3fc', '#d9dde3'],
            ['#1d4ed8', '#111827'], ['#1e40af', '#111827'], ['#dc2626', '#000000'], ['#ef4444', '#000000'], ['#b91c1c', '#000000'], ['#059669', '#111827'], ['#0369a1', '#374151'], ['#0284c7', '#4b5563'], ['#16a34a', '#111827'], ['#b45309', '#111827'],
          ]
        : [
            ['#15803d', '#3a404a'], ['#16a34a', '#3a404a'], ['#22c55e', '#3a404a'], ['#059669', '#3a404a'],
            ['#facc15', 'url(#cme_hatchNeg45)'], ['#eab308', 'url(#cme_hatchNeg45)'], ['#f59e0b', 'url(#cme_hatchNeg45)'], ['#fbbf24', 'url(#cme_hatchNeg45)'],
            ['#fca5a5', '#e4e8ee'], ['#f87171', '#e4e8ee'], ['#fb7185', '#e4e8ee'], ['#fecaca', '#e4e8ee'],
            ['#8b5cf6', '#7b8391'], ['#7c3aed', '#7b8391'], ['#a78bfa', '#7b8391'],
            ['#f8fafc', '#ffffff'], ['#f1f5f9', '#f6f7f9'], ['#e2e8f0', '#f3f4f6'], ['#cbd5e1', '#ffffff'], ['#bae6fd', 'url(#cme_sea)'], ['#cbe7f9', 'url(#cme_sea)'], ['#7dd3fc', '#d9dde3'],
            ['#1e40af', '#111827'], ['#1d4ed8', '#111827'], ['#dc2626', '#000000'], ['#b45309', '#111827'], ['#0f766e', '#111827'], ['#0369a1', '#374151'], ['#0284c7', '#4b5563'], ['#047857', '#111827'],
          ];

  for (const [from, to] of swaps) {
    out = out.replace(new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), to);
  }
  // Remove dark navy bg rects or thick outer frames from original SVGs
  out = out.replace(/<rect[^>]*fill="#0f172a"[^>]*\/>/gi, '');
  out = out.replace(/<rect[^>]*fill="#f8fafc"[^>]*\/>/gi, '');
  // Convert any stray saturated strokes to dark ink
  out = out.replace(/fill="#fef3c7"/gi, 'fill="#f3f4f6"').replace(/fill="#fff7ed"/gi, 'fill="#f5f6f8"').replace(/fill="#ecfdf5"/gi, 'fill="#f3f4f6"').replace(/fill="#fef2f2"/gi, 'fill="#f3f4f6"');
  // Replace inline #0ea5e9 / blue sea rectangles with engraved wave pattern
  out = out.replace(/fill="#(?:e0f2fe|dbeafe|a5d8ff|bfdbfe|d8ecf8)"/gi, 'fill="url(#cme_sea)"');
  // Neutralize leftover hex fills in neighbouring states inside 1967/1995 (like #ece7dc, #f6efe2, #efe7d6, #f4efe6, #faf5eb)
  out = out.replace(/fill="#(?:ece7dc|f6efe2|efe7d6|f4efe6|faf5eb|ede7d9|f7f1e3|e8dfd0)"/gi, 'fill="#f5f6f8"');
  out = out.replace(/fill="#(?:e5d7c1|d9cbb5|dfcfb7|fde68a|fef08a)"/gi, 'fill="#eceff3"');
  out = out.replace(/fill="#(?:64748b|475569)"/gi, 'fill="#52525b"');
  out = out.replace(/stroke="#(?:334155|1e293b|0f172a)"/gi, 'stroke="#111111"');
  out = out.replace(/stroke="#(?:94a3b8|64748b)"/gi, 'stroke="#6b7280"');
  // Clean stray opaque marker colors inside <defs>
  const cleanDefs = defsInner
    .replace(/fill="#(?:dc2626|be123c|b91c1c|ef4444|ea580c|c2410c|1d4ed8|1e40af|059669|b45309|d97706)"/gi, 'fill="#111111"')
    .replace(/stroke="#(?:dc2626|be123c|b91c1c|ef4444|ea580c|c2410c|1d4ed8|1e40af|059669|b45309|d97706)"/gi, 'stroke="#111111"')
    .replace(/<filter[\s\S]*?<\/filter>/gi, '');

  return { defs: cleanDefs, body: out };
}

// =========================================================================
// 1. CRIME & PUNISHMENT — WHITECHAPEL (1820×1060, Upright 182mm)
// =========================================================================
async function buildCrimeWhitechapel() {
  const W = 1820, H = 1060, MAP_TOP = 12, MAP_BOT = 820;
  const focusBox = {
    type: 'Feature',
    geometry: { type: 'MultiPoint', coordinates: [[-0.0845, 51.5230], [-0.0565, 51.5230], [-0.0845, 51.5062], [-0.0565, 51.5062]] },
  };
  const srcProj = d3Geo.geoMercator().fitExtent([[24, 74], [1376, 776]], focusBox);
  const wcLines = fs.readFileSync(path.join(ROOT, 'public/images/crime_punishment/atlas/cp_whitechapel_street_atlas.svg'), 'utf8').split(/\r?\n/);
  const boroughPaths = [...wcLines[9].matchAll(/<path[^>]*>/g)].map((m) => m[0]);
  const restyledBoroughs = boroughPaths.map((tag) => {
    if (tag.includes('stroke="#dc2626"')) {
      return tag
        .replace(/fill="[^"]*"/, 'fill="#e9edf2"')
        .replace(/stroke="[^"]*"/, 'stroke="#000000"')
        .replace(/stroke-width="[^"]*"/, 'stroke-width="3.6"')
        .replace(/stroke-dasharray="[^"]*"/, 'stroke-dasharray="10 5"');
    }
    if (tag.includes('fill="#f7f1e3"')) {
      return tag
        .replace(/fill="[^"]*"/, 'fill="#ffffff"')
        .replace(/stroke="[^"]*"/, 'stroke="#9ca3af"')
        .replace(/stroke-width="[^"]*"/, 'stroke-width="1.2"');
    }
    return tag
      .replace(/fill="[^"]*"/, 'fill="#f4f5f7"')
      .replace(/stroke="[^"]*"/, 'stroke="#9ca3af"')
      .replace(/stroke-width="[^"]*"/, 'stroke-width="1.0"');
  }).join('\n');

  const vx = 250, vy = 112, vw = 880, vh = 640;
  const scale = Math.min((W - 24) / vw, (MAP_BOT - MAP_TOP) / vh);
  const offX = (W - vw * scale) / 2 - vx * scale;
  const offY = MAP_TOP + ((MAP_BOT - MAP_TOP) - vh * scale) / 2 - vy * scale;
  const tx = (lon, lat) => {
    const [sx, sy] = srcProj([lon, lat]);
    return [sx * scale + offX, sy * scale + offY];
  };
  const polyD = (ring) => `M${ring.map(([lo, la]) => tx(lo, la).map((v) => v.toFixed(1)).join(',')).join('L')}Z`;
  const lineD = (coords) => `M${coords.map(([lo, la]) => tx(lo, la).map((v) => v.toFixed(1)).join(',')).join('L')}`;

  const urbanBlocks = [
    [[-0.0754, 51.5202], [-0.0720, 51.5202], [-0.0720, 51.5186], [-0.0754, 51.5186]],
    [[-0.0746, 51.5183], [-0.0716, 51.5183], [-0.0716, 51.5169], [-0.0746, 51.5169]],
    [[-0.0762, 51.5174], [-0.0748, 51.5174], [-0.0748, 51.5156], [-0.0762, 51.5156]],
    [[-0.0712, 51.5218], [-0.0665, 51.5218], [-0.0665, 51.5194], [-0.0712, 51.5194]],
    [[-0.0712, 51.5188], [-0.0662, 51.5188], [-0.0662, 51.5172], [-0.0712, 51.5172]],
    [[-0.0658, 51.5216], [-0.0598, 51.5216], [-0.0598, 51.5196], [-0.0658, 51.5196]],
    [[-0.0652, 51.5190], [-0.0585, 51.5190], [-0.0585, 51.5174], [-0.0652, 51.5174]],
    [[-0.0725, 51.5152], [-0.0668, 51.5152], [-0.0668, 51.5138], [-0.0725, 51.5138]],
    [[-0.0722, 51.5134], [-0.0665, 51.5134], [-0.0665, 51.5112], [-0.0722, 51.5112]],
    [[-0.0660, 51.5165], [-0.0595, 51.5165], [-0.0595, 51.5145], [-0.0660, 51.5145]],
    [[-0.0658, 51.5136], [-0.0595, 51.5136], [-0.0595, 51.5114], [-0.0658, 51.5114]],
    [[-0.0808, 51.5168], [-0.0774, 51.5168], [-0.0774, 51.5146], [-0.0808, 51.5146]],
    [[-0.0815, 51.5140], [-0.0776, 51.5140], [-0.0776, 51.5116], [-0.0815, 51.5116]],
  ];
  const rookeryQuarter = [[-0.0748, 51.5191], [-0.0715, 51.5191], [-0.0715, 51.5169], [-0.0748, 51.5169]];
  const thamesPoly = [[-0.0865, 51.5086], [-0.0825, 51.5082], [-0.0775, 51.5076], [-0.0735, 51.5067], [-0.0680, 51.5056], [-0.0615, 51.5048], [-0.0545, 51.5044], [-0.0545, 51.5020], [-0.0865, 51.5020]];
  const docks = [
    [[-0.0736, 51.5089], [-0.0706, 51.5089], [-0.0706, 51.5073], [-0.0736, 51.5073]],
    [[-0.0694, 51.5094], [-0.0638, 51.5094], [-0.0638, 51.5076], [-0.0694, 51.5076]],
    [[-0.0632, 51.5092], [-0.0585, 51.5092], [-0.0585, 51.5078], [-0.0632, 51.5078]],
  ];
  const majorStreets = [
    [[-0.0815, 51.5136], [-0.0772, 51.5142], [-0.0725, 51.5156], [-0.0660, 51.5178], [-0.0560, 51.5208]],
    [[-0.0758, 51.5232], [-0.0748, 51.5195], [-0.0728, 51.5157]],
    [[-0.0728, 51.5157], [-0.0706, 51.5132], [-0.0695, 51.5105]],
    [[-0.0715, 51.5151], [-0.0642, 51.5140], [-0.0560, 51.5128]],
    [[-0.0816, 51.5138], [-0.0796, 51.5188], [-0.0780, 51.5234]],
    [[-0.0812, 51.5172], [-0.0772, 51.5142]],
    [[-0.0758, 51.5104], [-0.0695, 51.5105], [-0.0620, 51.5107], [-0.0560, 51.5110]],
  ];
  const minorStreets = [
    [[-0.0712, 51.5160], [-0.0716, 51.5196], [-0.0718, 51.5234]],
    [[-0.0715, 51.5159], [-0.0713, 51.5172]],
    [[-0.0770, 51.5145], [-0.0761, 51.5174], [-0.0775, 51.5198]],
    [[-0.0750, 51.5152], [-0.0755, 51.5175]],
    [[-0.0764, 51.5166], [-0.0735, 51.5168], [-0.0713, 51.5170]],
    [[-0.0743, 51.5173], [-0.0714, 51.5173]],
    [[-0.0745, 51.5178], [-0.0715, 51.5178]],
    [[-0.0746, 51.5184], [-0.0715, 51.5184]],
    [[-0.0749, 51.5190], [-0.0722, 51.5190]],
    [[-0.0785, 51.5192], [-0.0748, 51.5193]],
    [[-0.0749, 51.5204], [-0.0710, 51.5204], [-0.0665, 51.5204]],
    [[-0.0716, 51.5183], [-0.0665, 51.5189]],
    [[-0.0713, 51.5170], [-0.0655, 51.5181]],
    [[-0.0642, 51.5181], [-0.0630, 51.5220]],
    [[-0.0640, 51.5201], [-0.0596, 51.5204]],
    [[-0.0616, 51.5185], [-0.0578, 51.5189]],
    [[-0.0642, 51.5140], [-0.0642, 51.5112]],
    [[-0.0772, 51.5142], [-0.0762, 51.5116], [-0.0758, 51.5096]],
    [[-0.0756, 51.5145], [-0.0744, 51.5114]],
  ];
  const railway = [[-0.0818, 51.5186], [-0.0760, 51.5210], [-0.0705, 51.5222], [-0.0620, 51.5226], [-0.0560, 51.5228]];

  const pins = [
    { n: 1, lon: -0.0734, lat: 51.5179, dark: true, label: 'Flower & Dean / Dorset St', sub: '4d doss-houses & rookery' },
    { n: 2, lon: -0.0717, lat: 51.5198, dark: true, label: 'Brick Lane & Spitalfields', sub: 'Jewish refugees & sweatshops' },
    { n: 3, lon: -0.0672, lat: 51.5208, dark: true, label: 'Hanbury St (8 Sept 1888)', sub: 'Lodging quarter off Brick Lane' },
    { n: 4, lon: -0.0616, lat: 51.5204, dark: true, label: 'Buck’s Row (31 Aug 1888)', sub: 'Vigilance patrols formed' },
    { n: 5, lon: -0.0604, lat: 51.5182, dark: true, label: 'Whitechapel Workhouse', sub: 'Casual wards & 11 a.m. lock-in' },
    { n: 6, lon: -0.0706, lat: 51.5135, dark: true, label: 'Leman St (H Div. HQ)', sub: '575 officers · Abberline' },
    { n: 7, lon: -0.0642, lat: 51.5122, dark: true, label: 'Berner St Socialist Club', sub: 'Arbeter Fraint & tensions' },
    { n: 8, lon: -0.0754, lat: 51.5156, dark: false, label: 'Goulston St Graffito', sub: 'Met side · erased by Warren' },
    { n: 9, lon: -0.0785, lat: 51.5137, dark: false, label: 'Mitre Sq. (30 Sept 1888)', sub: 'City Police side · rivalry' },
    { n: 10, lon: -0.0715, lat: 51.5105, dark: true, label: 'Peabody Estate (1881)', sub: '286 flats (3s–6s rent)' },
  ];

  const [saX] = tx(-0.0805, 51.5092);
  const [sbX] = tx(-0.0805 + 500 / (111320 * Math.cos(51.515 * Math.PI / 180)), 51.5092);
  const sc500 = Math.round(sbX - saX);
  const [cityX, cityY] = tx(-0.0805, 51.5174);
  const [whX, whY] = tx(-0.0642, 51.5162);
  const [thX, thY] = tx(-0.0752, 51.5071);
  const [dkX, dkY] = tx(-0.0650, 51.5085);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('wc')}
    <clipPath id="wc_clip"><rect x="12" y="${MAP_TOP}" width="${W - 24}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="12" y="${MAP_TOP}" width="${W - 24}" height="${MAP_BOT - MAP_TOP}" fill="#f4f5f7"/>
  <g clip-path="url(#wc_clip)">
    <g transform="translate(${offX.toFixed(2)}, ${offY.toFixed(2)}) scale(${scale.toFixed(5)})">${restyledBoroughs}</g>
    ${urbanBlocks.map((b) => `<path d="${polyD(b)}" fill="#f0f2f5" stroke="#cbd5e1" stroke-width="1.4"/>`).join('')}
    <path d="${polyD(rookeryQuarter)}" fill="url(#wc_hatchNeg45)" stroke="#111111" stroke-width="3.6" stroke-dasharray="10,5"/>
    <path d="${polyD(thamesPoly)}" fill="url(#wc_sea)" stroke="#475569" stroke-width="2.2"/>
    <path d="${polyD(thamesPoly)}" fill="#d7dce3" fill-opacity="0.55" stroke="none"/>
    ${docks.map((d) => `<path d="${polyD(d)}" fill="#d7dce3" stroke="#64748b" stroke-width="1.8"/>`).join('')}
    ${minorStreets.map((s) => `<path d="${lineD(s)}" fill="none" stroke="#9ca3af" stroke-width="4.2" stroke-linecap="round"/>`).join('')}
    <path d="${lineD(railway)}" fill="none" stroke="#3f3f46" stroke-width="5.2" stroke-linecap="round"/>
    <path d="${lineD(railway)}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-dasharray="10,10"/>
    ${majorStreets.map((s) => `<path d="${lineD(s)}" fill="none" stroke="#475569" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="${lineD(s)}" fill="none" stroke="#ffffff" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}

    ${mapLabel(cityX - 36, cityY, 'CITY OF', { size: 28, weight: 700, family: 'Georgia,serif', spacing: 1.2, fill: '#27272a', halo: '#e9edf2', haloW: 6 })}
    ${mapLabel(cityX - 36, cityY + 32, 'LONDON', { size: 28, weight: 700, family: 'Georgia,serif', spacing: 1.2, fill: '#27272a', halo: '#e9edf2', haloW: 6 })}
    ${mapLabel(cityX - 36, cityY + 70, '(City Police)', { size: 25, weight: 700, fill: '#3f3f46', halo: '#e9edf2', haloW: 5.5 })}
    ${mapLabel(whX, whY, 'WHITECHAPEL', { size: 32, weight: 700, family: 'Georgia,serif', spacing: 2.2, fill: '#4b5563', halo: '#ffffff', haloW: 6 })}
    ${mapLabel(thX, thY, 'River Thames', { size: 27, weight: 700, family: 'Georgia,serif', italic: true, spacing: 1.4, fill: '#334155', halo: '#d7dce3', haloW: 4 })}
    ${mapLabel(dkX, dkY, 'London Docks', { size: 25, weight: 800, fill: '#334155', halo: '#d7dce3', haloW: 3.5 })}

    ${mapLabel(...tx(-0.0642, 51.5184), 'WHITECHAPEL RD', { size: 26, weight: 900, fill: '#27272a', spacing: 1.1, rot: -20 })}
    ${mapLabel(...tx(-0.0748, 51.5145), 'HIGH ST', { size: 25, weight: 900, fill: '#27272a', spacing: 1.1, rot: -18 })}
    ${mapLabel(...tx(-0.0754, 51.5198), 'COMMERCIAL ST', { size: 25, weight: 900, fill: '#27272a', spacing: 1.0, rot: 78 })}
    ${mapLabel(...tx(-0.0604, 51.5136), 'COMMERCIAL RD', { size: 25, weight: 900, fill: '#27272a', spacing: 1.0, rot: 8 })}
    ${mapLabel(...tx(-0.0714, 51.5177), 'BRICK LANE', { size: 25, weight: 900, fill: '#27272a', spacing: 1.0, rot: 88 })}
    ${mapLabel(...tx(-0.0699, 51.5117), 'LEMAN ST', { size: 25, weight: 900, fill: '#27272a', spacing: 1.0, rot: 72 })}

    ${pins.map((p) => { const [px, py] = tx(p.lon, p.lat); return pinBadge(px, py, p.n, { r: 22, dark: p.dark, fontSize: 25 }); }).join('')}

    ${titleCartouche({ x: 32, y: 30, w: 500, h: 122, kicker: 'PAPER 1 · OPTION 10 (c1870–c1900)', title: 'Whitechapel Atlas', sub: 'H Division & City Police border (1888)', titleSize: 34 })}
    ${scaleBar({ x: 32, y: 716, totalPx: sc500, segments: 2, labels: ['0', '250', '500 m'], fontSize: 25 })}
    ${compassEngraved(W - 78, 76, 34)}
  </g>
  ${keyStrip({ y: MAP_BOT, w: W - 24, h: H - MAP_BOT - 12, cols: 2, rowStep: 42, items: pins.map((p) => ({ n: p.n, dark: p.dark, label: p.label, sub: p.sub })) })}
  ${doubleNeatline(W, H)}
</svg>`;

  return { id: 'crime_whitechapel', svg, W, H, printWMm: 182, minPtReq: 7.0 };
}

// Shared CME helper to extract exact vector base + project Levant DEM relief underneath
async function buildCmePlate({ id, srcFile, srcVbW, srcVbH, cropTop, cropBot, mapKey, cartouche, demSpec, overlays, scaleSpec, keyItems, keyRows = 2, keyH = 148 }) {
  const W = 1740, H = 1840;
  const MAP_TOP = 12, MAP_BOT = H - 12 - keyH;
  const raw = fs.readFileSync(path.join(ROOT, srcFile), 'utf8');
  const inner = cmeInnerToMono(raw, { mapKey });

  // Fit cropped source SVG region cleanly into [12..W-12, MAP_TOP..MAP_BOT] preserving exact aspect ratio!
  const srcCropH = cropBot - cropTop;
  const boxW = W - 24, boxH = MAP_BOT - MAP_TOP;
  const sc = Math.min(boxW / srcVbW, boxH / srcCropH);
  const drawW = srcVbW * sc, drawH = srcCropH * sc;
  const ox = 12 + (boxW - drawW) / 2;
  const oy = MAP_TOP + (boxH - drawH) / 2 - cropTop * sc;
  const pt = (sx, sy) => [ox + sx * sc, oy + sy * sc];

  // Fetch Levant/Sinai real-DEM hillshade matched to geographic bbox inside the visible map box
  const reliefProj = d3Geo.geoMercator().fitExtent([[ox, oy + cropTop * sc], [ox + drawW, oy + cropBot * sc]], {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [[demSpec.lonMin, demSpec.latMax], [demSpec.lonMax, demSpec.latMax], [demSpec.lonMin, demSpec.latMin], [demSpec.lonMax, demSpec.latMin]],
    },
  });
  const reliefB64 = await safeReliefBase64({
    z: demSpec.z,
    lonMin: demSpec.lonMin, latMin: demSpec.latMin, lonMax: demSpec.lonMax, latMax: demSpec.latMax,
    proj: reliefProj,
    boxX: Math.round(ox), boxY: Math.round(MAP_TOP), boxW: Math.round(drawW), boxH: Math.round(boxH),
    outW: 720, outH: Math.max(400, Math.round(720 * (boxH / drawW))),
    zFactor: demSpec.zFactor || 2.2, refLat: (demSpec.latMin + demSpec.latMax) / 2,
    seaMaskLand: false,
  });

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('cme')}
    <clipPath id="cme_frame_clip"><rect x="12" y="${MAP_TOP}" width="${W - 24}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    ${inner.defs}
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="12" y="${MAP_TOP}" width="${W - 24}" height="${MAP_BOT - MAP_TOP}" fill="url(#cme_sea)"/>
  <g clip-path="url(#cme_frame_clip)">
    <g transform="translate(${ox.toFixed(2)}, ${oy.toFixed(2)}) scale(${sc.toFixed(5)})">
      ${inner.body}
    </g>
    ${reliefB64 ? `<image href="data:image/png;base64,${reliefB64}" x="${ox.toFixed(1)}" y="${MAP_TOP}" width="${drawW.toFixed(1)}" height="${boxH.toFixed(1)}" preserveAspectRatio="none" opacity="0.22" style="mix-blend-mode:multiply;"/>` : ''}
    ${overlays(pt)}
    ${titleCartouche(cartouche)}
    ${scaleBar(scaleSpec)}
    ${compassEngraved(W - 86, 86, 36)}
  </g>
  ${keyItems && keyItems.length ? keyStrip({ y: MAP_BOT, w: W - 24, h: keyH, cols: keyItems.length <= 4 ? 2 : (keyRows === 2 ? 2 : 3), rowStep: Math.min(48, Math.floor((keyH - 22) / Math.ceil(keyItems.length / (keyItems.length <= 4 ? 2 : (keyRows === 2 ? 2 : 3))))), items: keyItems }) : ''}
  ${doubleNeatline(W, H)}
</svg>`;
  return { id, svg, W, H, printWMm: 174, minPtReq: 7.0 };
}

async function buildCme1947() {
  return buildCmePlate({
    id: 'cme_1947',
    srcFile: 'public/images/cme_gcse_map_1947_partition.svg',
    srcVbW: 860, srcVbH: 980, cropTop: 68, cropBot: 896,
    mapKey: '1947',
    demSpec: { z: 6, lonMin: 32.2, latMin: 29.2, lonMax: 37.3, latMax: 33.8, zFactor: 2.0 },
    cartouche: { x: 34, y: 34, w: 600, h: 128, kicker: '29 NOV 1947 · UNGA RESOLUTION 181', title: 'UN Partition Plan', sub: 'Proposed 2 states + UN Jerusalem', titleSize: 38 },
    scaleSpec: { x: 1290, y: 1584, totalPx: 260, segments: 2, labels: ['0', '25', '50 km'], fontSize: 25 },
    keyH: 112,
    keyItems: [
      { swatch: { fill: '#e2e6ec' }, label: 'Jewish State (56%)', sub: '~1/3 pop.' },
      { swatch: { fill: 'url(#cme_hatch45)' }, label: 'Arab State (43%)', sub: '~2/3 pop.' },
      { swatch: { fill: '#3f4652' }, label: 'UN Jerusalem (1%)' },
      { swatch: { type: 'line', stroke: '#111111', dash: '10,5' }, label: 'International Borders' },
    ],
    overlays: (pt) => [
      mapLabel(...pt(190, 290), 'MEDITERRANEAN', { size: 30, family: 'Georgia,serif', italic: true, fill: '#334155', halo: '#f3f5f8', haloW: 5 }),
      mapLabel(...pt(190, 314), 'SEA', { size: 28, family: 'Georgia,serif', italic: true, fill: '#334155', halo: '#f3f5f8', haloW: 5 }),
      mapLabel(...pt(592, 114), 'LEBANON', { size: 25, weight: 700, fill: '#52525b', halo: '#f5f6f8' }),
      mapLabel(...pt(698, 250), 'SYRIA', { size: 30, weight: 800, fill: '#52525b', halo: '#f5f6f8' }),
      mapLabel(...pt(698, 496), 'TRANSJORDAN', { size: 28, weight: 800, fill: '#52525b', halo: '#f5f6f8' }),
      mapLabel(...pt(210, 678), 'EGYPT (SINAI)', { size: 28, weight: 800, fill: '#52525b', halo: '#f5f6f8' }),
      cityDot(...pt(668.0, 96.0), 'Damascus', { dx: 16, dy: 8, anchor: 'start', size: 25 }),
      cityDot(...pt(611.7, 379.3), 'Amman', { dx: 16, dy: 8, anchor: 'start', size: 25 }),
      cityDot(...pt(470.1, 188.0), 'Acre', { dx: -16, dy: -6, anchor: 'end', size: 25 }),
      cityDot(...pt(464.5, 205.0), 'Haifa', { dx: -16, dy: 12, anchor: 'end', size: 26 }),
      cityDot(...pt(549.5, 218.5), 'Tiberias', { dx: 16, dy: 4, anchor: 'start', size: 25 }),
      cityDot(...pt(515.0, 226.0), 'Nazareth', { dx: -16, dy: 30, anchor: 'end', size: 25 }),
      cityDot(...pt(417.6, 349.0), 'Tel Aviv', { dx: -16, dy: -4, anchor: 'end', size: 25 }),
      cityDot(...pt(412.8, 362.5), 'Jaffa', { dx: -16, dy: 20, anchor: 'end', size: 25 }),
      cityDot(...pt(500.5, 338.0), 'Nablus', { dx: 16, dy: 6, anchor: 'start', size: 25 }),
      cityDot(...pt(499.0, 427.5), 'Jerusalem', { dx: 30, dy: -4, anchor: 'start', size: 27, sub: '(UN Zone)', subSize: 25 }),
      cityDot(...pt(497.5, 441.5), 'Bethlehem', { dx: -16, dy: 16, anchor: 'end', size: 25 }),
      cityDot(...pt(484.0, 474.5), 'Hebron', { dx: -16, dy: 14, anchor: 'end', size: 25 }),
      cityDot(...pt(359.3, 469.0), 'Gaza', { dx: -16, dy: 8, anchor: 'end', size: 26 }),
      cityDot(...pt(422.5, 519.8), 'Beersheba', { dx: -22, dy: 10, anchor: 'end', size: 25 }),
      mapLabel(...pt(455, 646), 'NEGEV', { size: 28, weight: 900, halo: '#e2e6ec', haloW: 7 }),
      mapLabel(...pt(455, 672), 'DESERT', { size: 25, weight: 800, halo: '#e2e6ec', haloW: 6 }),
      cityDot(...pt(444.5, 862.5), 'Umm al-Rashrash / Aqaba', { dx: 16, dy: 8, anchor: 'start', size: 25 }),
    ].join(''),
  });
}

async function buildCme1949() {
  return buildCmePlate({
    id: 'cme_1949',
    srcFile: 'public/images/cme_gcse_map_1949_green_line.svg',
    srcVbW: 860, srcVbH: 980, cropTop: 68, cropBot: 896,
    mapKey: '1949',
    demSpec: { z: 6, lonMin: 32.2, latMin: 29.2, lonMax: 37.3, latMax: 33.8, zFactor: 2.0 },
    cartouche: { x: 34, y: 34, w: 600, h: 128, kicker: 'FEB–JULY 1949 · RHODES ARMISTICES', title: '1949 Armistice Lines', sub: 'Temporary ceasefire (“Green Line”)', titleSize: 38 },
    scaleSpec: { x: 1290, y: 1584, totalPx: 260, segments: 2, labels: ['0', '25', '50 km'], fontSize: 25 },
    keyH: 112,
    keyItems: [
      { swatch: { fill: '#e2e6ec' }, label: 'Israel (≈78%)', sub: 'of Mandate' },
      { swatch: { fill: 'url(#cme_hatch45)' }, label: 'West Bank (≈21%)', sub: 'Jordan' },
      { swatch: { fill: '#3f4652' }, label: 'Gaza Strip (≈1%)', sub: 'Egypt' },
      { swatch: { type: 'line', stroke: '#111111', dash: '10,5' }, label: '1949 Green Line' },
    ],
    overlays: (pt) => [
      // Mask phantom 1947 Beersheba enclave circle inherited inside source 1949 SVG polygon
      `<circle cx="${pt(422.5, 519.8)[0].toFixed(1)}" cy="${pt(422.5, 519.8)[1].toFixed(1)}" r="22" fill="#e2e6ec" stroke="none"/>`,
      mapLabel(...pt(190, 290), 'MEDITERRANEAN', { size: 30, family: 'Georgia,serif', italic: true, fill: '#334155', halo: '#f3f5f8', haloW: 5 }),
      mapLabel(...pt(190, 314), 'SEA', { size: 28, family: 'Georgia,serif', italic: true, fill: '#334155', halo: '#f3f5f8', haloW: 5 }),
      mapLabel(...pt(592, 114), 'LEBANON', { size: 25, weight: 700, fill: '#52525b', halo: '#f5f6f8' }),
      mapLabel(...pt(698, 250), 'SYRIA', { size: 30, weight: 800, fill: '#52525b', halo: '#f5f6f8' }),
      mapLabel(...pt(698, 496), 'JORDAN', { size: 30, weight: 800, fill: '#52525b', halo: '#f5f6f8' }),
      mapLabel(...pt(210, 678), 'EGYPT (SINAI)', { size: 28, weight: 800, fill: '#52525b', halo: '#f5f6f8' }),
      cityDot(...pt(668.0, 96.0), 'Damascus', { dx: 16, dy: 8, anchor: 'start', size: 25 }),
      cityDot(...pt(611.7, 379.3), 'Amman', { dx: 16, dy: 8, anchor: 'start', size: 25 }),
      cityDot(...pt(464.5, 205.0), 'Haifa', { dx: -16, dy: 8, anchor: 'end', size: 26 }),
      mapLabel(...pt(508, 192), 'GALILEE', { size: 25, weight: 900, halo: '#e2e6ec', haloW: 6 }),
      cityDot(...pt(417.6, 349.0), 'Tel Aviv', { dx: -16, dy: 8, anchor: 'end', size: 26 }),
      mapLabel(...pt(502, 356), 'WEST BANK', { size: 26, weight: 900, halo: '#f3f4f6', haloW: 7, sub: '(Jordan-held)', subSize: 25 }),
      cityDot(...pt(499.0, 427.5), 'Jerusalem', { dx: 26, dy: 4, anchor: 'start', size: 27, sub: '(Divided)', subSize: 25 }),
      cityDot(...pt(484.0, 474.5), 'Hebron', { dx: -16, dy: 12, anchor: 'end', size: 25 }),
      cityDot(...pt(359.3, 469.0), 'Gaza Strip', { dx: -24, dy: 8, anchor: 'end', size: 26, sub: '(Egypt admin.)', subSize: 25 }),
      cityDot(...pt(422.5, 519.8), 'Beersheba', { dx: -16, dy: 10, anchor: 'end', size: 25 }),
      mapLabel(...pt(456, 650), 'STATE OF ISRAEL', { size: 28, weight: 900, halo: '#e2e6ec', haloW: 7, sub: '≈78% of Mandate', subSize: 25 }),
      cityDot(...pt(444.5, 862.5), 'Eilat (Israel)', { dx: -18, dy: 8, anchor: 'end', size: 26 }),
    ].join(''),
  });
}

async function buildCme1967() {
  const keyItems = [
    { n: 1, dark: true, label: 'Air Strikes (5 Jun, 07:45)', sub: '~300 Egyptian jets destroyed' },
    { n: 2, dark: true, label: 'Gaza & Sinai (5–8 Jun)', sub: 'Captured from Egypt' },
    { n: 3, dark: true, label: 'W. Bank & E. Jerusalem (5–7 Jun)', sub: 'From Jordan' },
    { n: 4, dark: true, label: 'Golan Heights (9–10 Jun)', sub: 'From Syria' },
    { n: 5, dark: false, label: 'Straits of Tiran Blockade (22 May)', sub: 'War trigger' },
    { swatch: { fill: 'url(#cme_hatch45)' }, label: 'Occupied in June 1967' },
  ];
  return buildCmePlate({
    id: 'cme_1967',
    srcFile: 'public/images/cme_gcse_map_1967_six_day_war.svg',
    srcVbW: 860, srcVbH: 960, cropTop: 68, cropBot: 948,
    mapKey: '1967',
    demSpec: { z: 5, lonMin: 30.8, latMin: 27.2, lonMax: 37.5, latMax: 34.0, zFactor: 2.3 },
    cartouche: { x: 34, y: 34, w: 540, h: 128, kicker: '5–10 JUNE 1967', title: 'The Six-Day War', sub: 'Four territories captured in 6 days', titleSize: 38 },
    scaleSpec: { x: 1290, y: 1528, totalPx: 260, segments: 2, labels: ['0', '50', '100 km'], fontSize: 25 },
    keyH: 158,
    keyItems,
    overlays: (pt) => [
      mapLabel(...pt(280, 210), 'MEDITERRANEAN SEA', { size: 30, family: 'Georgia,serif', italic: true, fill: '#334155', halo: '#f3f5f8', haloW: 5 }),
      mapLabel(...pt(718, 226), 'SYRIA', { size: 30, weight: 800, fill: '#52525b', halo: '#f5f6f8' }),
      mapLabel(...pt(704, 520), 'JORDAN', { size: 30, weight: 800, fill: '#52525b', halo: '#f5f6f8' }),
      mapLabel(...pt(125, 670), 'EGYPT', { size: 32, weight: 800, fill: '#52525b', halo: '#f5f6f8' }),
      mapLabel(...pt(374, 678), 'SINAI', { size: 29, weight: 900, halo: '#f3f4f6', haloW: 7, sub: 'PENINSULA', subSize: 25 }),
      mapLabel(...pt(515, 474), 'ISRAEL', { size: 27, weight: 900, halo: '#e4e8ee', haloW: 6, sub: '(Pre-67)', subSize: 25 }),
      cityDot(...pt(70.8, 596.0), 'Cairo', { dx: 14, dy: 28, anchor: 'start', size: 26 }),
      cityDot(...pt(205.5, 418.4), 'Port Said', { dx: -16, dy: -6, anchor: 'end', size: 25 }),
      cityDot(...pt(235.9, 606.7), 'Suez', { dx: -16, dy: 10, anchor: 'end', size: 25 }),
      cityDot(...pt(704.8, 84.1), 'Damascus', { dx: -16, dy: 24, anchor: 'end', size: 25 }),
      cityDot(...pt(659.5, 316.8), 'Amman', { dx: 16, dy: 8, anchor: 'start', size: 25 }),
      cityDot(...pt(515.5, 297.2), 'Tel Aviv', { dx: -18, dy: 6, anchor: 'end', size: 25 }),
      cityDot(...pt(541.6, 188.1), 'Haifa', { dx: -18, dy: 6, anchor: 'end', size: 25 }),
      cityDot(...pt(454.5, 908.7), 'Sharm el-Sheikh', { dx: -18, dy: 6, anchor: 'end', size: 25 }),
      // Clean bold numbered pins snapped to exact operational targets
      pinBadge(...pt(232, 342), '1', { r: 24, dark: true, fontSize: 26 }),
      pinBadge(...pt(396, 480), '2', { r: 24, dark: true, fontSize: 26 }),
      pinBadge(...pt(584, 336), '3', { r: 24, dark: true, fontSize: 26 }),
      pinBadge(...pt(644, 168), '4', { r: 24, dark: true, fontSize: 26 }),
      pinBadge(...pt(490, 868), '5', { r: 24, dark: false, fontSize: 26 }),
    ].join(''),
  });
}

async function buildCme1995() {
  return buildCmePlate({
    id: 'cme_1995',
    srcFile: 'public/images/cme_gcse_map_1995_oslo_accords.svg',
    srcVbW: 860, srcVbH: 980, cropTop: 68, cropBot: 896,
    mapKey: '1995',
    demSpec: { z: 7, lonMin: 34.0, latMin: 31.0, lonMax: 36.0, latMax: 32.8, zFactor: 2.0 },
    cartouche: { x: 34, y: 34, w: 560, h: 128, kicker: '28 SEPT 1995 · OSLO II (TABA)', title: 'Oslo II: Areas A, B & C', sub: 'Interim 5-year West Bank split', titleSize: 36 },
    scaleSpec: { x: 1290, y: 1580, totalPx: 260, segments: 2, labels: ['0', '15', '30 km'], fontSize: 25 },
    keyH: 112,
    keyItems: [
      { swatch: { fill: '#3a404a' }, label: 'Area A (18%)', sub: 'Full PA control' },
      { swatch: { fill: 'url(#cme_hatchNeg45)' }, label: 'Area B (22%)', sub: 'Shared security' },
      { swatch: { fill: '#e4e8ee' }, label: 'Area C (60%) & Gaza blocs', sub: 'Israeli control' },
      { swatch: { fill: '#7b8391' }, label: 'Jerusalem', sub: 'Deferred issue' },
    ],
    overlays: (pt) => [
      mapLabel(...pt(180, 355), 'MEDITERRANEAN', { size: 30, family: 'Georgia,serif', italic: true, fill: '#334155', halo: '#f3f5f8', haloW: 5 }),
      mapLabel(...pt(180, 379), 'SEA', { size: 28, family: 'Georgia,serif', italic: true, fill: '#334155', halo: '#f3f5f8', haloW: 5 }),
      mapLabel(...pt(358, 412), 'ISRAEL', { size: 32, weight: 800, fill: '#52525b', halo: '#ffffff', haloW: 7 }),
      mapLabel(...pt(760, 488), 'JORDAN', { size: 32, weight: 800, fill: '#52525b', halo: '#f5f6f8', haloW: 7 }),
      mapLabel(...pt(770, 262), '1994 Peace Treaty', { size: 25, weight: 800, fill: '#111111', halo: '#ffffff', haloW: 6, sub: '(26 Oct 1994)', subSize: 25 }),
      cityDot(...pt(403.3, 348.8), 'Tel Aviv', { dx: -16, dy: 8, anchor: 'end', size: 25 }),
      cityDot(...pt(837.1, 409.4), 'Amman', { dx: -16, dy: -10, anchor: 'end', size: 25 }),
      cityDot(...pt(603.0, 175.1), 'Jenin', { dx: 16, dy: 4, anchor: 'start', size: 25 }),
      cityDot(...pt(498.5, 244.5), 'Tulkarm', { dx: -16, dy: 6, anchor: 'end', size: 25 }),
      cityDot(...pt(588.4, 285.3), 'Nablus', { dx: -16, dy: 14, anchor: 'end', size: 26 }),
      cityDot(...pt(566.1, 433.1), 'Ramallah', { dx: -18, dy: 4, anchor: 'end', size: 25 }),
      cityDot(...pt(662.8, 454.8), 'Jericho', { dx: 18, dy: 8, anchor: 'start', size: 25 }),
      cityDot(...pt(574.5, 491.0), 'Jerusalem', { dx: -20, dy: 4, anchor: 'end', size: 26, sub: '(Deferred)', subSize: 25 }),
      cityDot(...pt(565.7, 525.7), 'Bethlehem', { dx: -18, dy: 24, anchor: 'end', size: 25 }),
      cityDot(...pt(525.8, 604.9), 'Hebron', { dx: -18, dy: 10, anchor: 'end', size: 26 }),
      cityDot(...pt(278.9, 617.0), 'Gaza City', { dx: 18, dy: 8, anchor: 'start', size: 26 }),
      cityDot(...pt(221.4, 691.1), 'Khan Yunis', { dx: 18, dy: 10, anchor: 'start', size: 25 }),
      mapLabel(...pt(120, 626), 'GAZA STRIP', { size: 25, weight: 900, halo: '#f3f5f8', haloW: 6, sub: '(May 1994)', subSize: 25 }),
      `<line x1="${pt(166, 704)[0].toFixed(1)}" y1="${pt(166, 704)[1].toFixed(1)}" x2="${pt(200, 692)[0].toFixed(1)}" y2="${pt(200, 692)[1].toFixed(1)}" stroke="#374151" stroke-width="2.2"/><circle cx="${pt(200, 692)[0].toFixed(1)}" cy="${pt(200, 692)[1].toFixed(1)}" r="4.5" fill="#374151" stroke="#ffffff" stroke-width="1.5"/>`,
      mapLabel(...pt(158, 704), 'Israeli Gaza blocs', { size: 25, weight: 800, anchor: 'end', halo: '#f3f5f8', haloW: 6, sub: '(kept until 2005)', subSize: 25 }),
      cityDot(...pt(407.5, 734.6), 'Beersheba', { dx: -16, dy: 10, anchor: 'end', size: 25 }),
    ].join(''),
  });
}

module.exports = { buildCrimeWhitechapel, buildCme1947, buildCme1949, buildCme1967, buildCme1995 };
