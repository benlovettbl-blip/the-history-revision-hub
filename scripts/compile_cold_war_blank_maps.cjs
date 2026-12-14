/**
 * scripts/compile_cold_war_blank_maps.cjs
 *
 * Extracts clean d3-geo country polygons from Cold War L3 Europe and L5 Asia SVG atlases
 * into 100% blank monochrome outline SVGs for Core KS3 Edition v2 Workbook (pp. 7 & 13).
 *
 * Rules per SKILL.md:
 *  - Pure #ffffff land fills, #000000 border strokes, #eef2f6 sea background
 *  - ZERO text labels, ZERO pins, ZERO dots, ZERO legend/title boxes
 *  - ZERO outer <svg> box border stroke
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const MAPS_DIR = path.join(ROOT, 'public', 'images', 'cold_war', 'maps');
const SCRATCH_DIR = 'C:\\Users\\fives\\.gemini\\antigravity\\brain\\a7b0cd01-1a5e-4f9d-ad94-ebf5c743348b\\scratch';

function extractBlankMap({ srcFile, outFile, vx, vy, vw, vh, ariaLabel, polyIndices, extraPolyIndices = [] }) {
  const lines = fs.readFileSync(path.join(MAPS_DIR, srcFile), 'utf8').split('\n');
  const polyPaths = [];
  [...polyIndices, ...extraPolyIndices].forEach((idx) => {
    const ln = lines[idx] || '';
    const m = ln.match(/d="([^"]+)"/);
    if (m) {
      polyPaths.push(`    <path d="${m[1]}" fill="#ffffff" stroke="#000000" stroke-width="1.35" stroke-linejoin="round" />`);
    }
  });

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${vw}" height="${vh}" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${ariaLabel}">
  <defs>
    <style type="text/css"><![CDATA[svg, svg g { opacity: 1 !important; }]]></style>
  </defs>
  <rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#eef2f6" />
  <g>
${polyPaths.join('\n')}
  </g>
</svg>
`;
  const outPath = path.join(MAPS_DIR, outFile);
  fs.writeFileSync(outPath, svg, 'utf8');
  console.log(`[OK] Wrote ${outFile} (${polyPaths.length} polygons, 0 labels, 0 outer border)`);
  return { outPath, svg, vw, vh };
}

(async () => {
  // L3 Europe: lines 61..129 => 0-based indices 60..128 (polygons only; exclude line 127 duplicate if border stroke, inspect cleanly)
  const l3Indices = [];
  for (let i = 60; i <= 125; i++) l3Indices.push(i);
  const eur = extractBlankMap({
    srcFile: 'ks3_cw_map_l3_iron_curtain_berlin_airlift_1946_49.svg',
    outFile: 'ks3_cw_map_l3_europe_blank_outline_mono.svg',
    vx: 145,
    vy: 165,
    vw: 555,
    vh: 410,
    ariaLabel: 'Blank monochrome outline map of Post-War Europe 1946 to 1955',
    polyIndices: l3Indices,
  });

  // L5 Asia: lines 59..96 => 0-based indices 58..95, plus index 97 (unified Vietnam outline)
  const l5Indices = [];
  for (let i = 58; i <= 95; i++) l5Indices.push(i);
  const asia = extractBlankMap({
    srcFile: 'ks3_cw_map_l5_asia_proxy_wars_korea_vietnam_1950_75.svg',
    outFile: 'ks3_cw_map_l5_asia_blank_outline_mono.svg',
    vx: 155,
    vy: 120,
    vw: 530,
    vh: 520,
    ariaLabel: 'Blank monochrome outline map of East and South-East Asia 1949 to 1975',
    polyIndices: l5Indices,
    extraPolyIndices: [97],
  });

  const chromePath = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
    ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    : undefined;
  const browser = await puppeteer.launch({ headless: 'new', executablePath: chromePath, args: ['--no-sandbox'] });
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });
  for (const [name, obj] of [['europe_blank_check.png', eur], ['asia_blank_check.png', asia]]) {
    const page = await browser.newPage();
    await page.setViewport({ width: obj.vw, height: obj.vh, deviceScaleFactor: 2 });
    await page.setContent(`<html><body style="margin:0;background:#fff;">${obj.svg}</body></html>`);
    await page.screenshot({ path: path.join(SCRATCH_DIR, name) });
    await page.close();
  }
  await browser.close();
  console.log('[OK] Saved PNG map checks to scratch directory');
})();
