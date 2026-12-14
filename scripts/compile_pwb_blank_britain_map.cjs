/**
 * scripts/compile_pwb_blank_britain_map.cjs
 *
 * Extracts the exact d3-geo Great Britain + Ireland coastal silhouettes from
 * `ks3_pwb_map_l5_protest_rights_nuclear_britain_1958_83.svg` into a 100% blank
 * monochrome outline SVG for Year 9 Pupil Workbook Enquiry 4 (p. 9).
 * Strictly ZERO text labels, ZERO pins, ZERO dots, ZERO legend boxes.
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const SRC_SVG = path.join(ROOT, 'public', 'images', 'post_war_britain', 'maps', 'ks3_pwb_map_l5_protest_rights_nuclear_britain_1958_83.svg');
const OUT_SVG = path.join(ROOT, 'public', 'images', 'post_war_britain', 'maps', 'pwb_enq4_bristol_westminster_mono.svg');
const CHECK_PNG = 'C:\\Users\\fives\\.gemini\\antigravity\\brain\\af438d95-87bd-4f0a-ab8f-68e83b3e9e5c\\scratch\\pwb_blank_map_check.png';

(async () => {
  const srcLines = fs.readFileSync(SRC_SVG, 'utf8').split('\n');
  // Line 54 (idx 53) = graticule; Lines 55..61 (idx 54..60) = country/land paths in main Great Britain panel
  const gratLine = srcLines[53].trim().replace(/stroke="[^"]*"/, 'stroke="#cbd5e1"').replace(/stroke-opacity="[^"]*"/, 'stroke-opacity="0.7"');
  const polyPaths = [];
  for (let i = 54; i <= 58; i++) {
    const line = srcLines[i] || '';
    const m = line.match(/<path\s+d="([^"]+)"/);
    if (m) {
      polyPaths.push(`    <path d="${m[1]}" fill="#ffffff" stroke="#000000" stroke-width="1.35" stroke-linejoin="round" />`);
    }
  }
  const riverPaths = [];
  for (let i = 59; i <= 61; i++) {
    const line = srcLines[i] || '';
    const m = line.match(/<path\s+d="([^"]+)"/);
    if (m) {
      riverPaths.push(`    <path d="${m[1]}" fill="none" stroke="#64748b" stroke-width="1.05" stroke-linecap="round" />`);
    }
  }

  // Tight crop across Great Britain (England, Wales, Scotland + eastern Ireland edge)
  const VX = 60;
  const VY = 74;
  const VW = 420;
  const VH = 532;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="${VX} ${VY} ${VW} ${VH}" role="img" aria-label="Blank monochrome outline map of Great Britain for pupils to locate post-war protest and Westminster">
  <defs>
    <style type="text/css"><![CDATA[svg, svg g { opacity: 1 !important; }]]></style>
    <clipPath id="pwb-blank-clip"><rect x="${VX + 1.5}" y="${VY + 1.5}" width="${VW - 3}" height="${VH - 3}" /></clipPath>
  </defs>
  <g clip-path="url(#pwb-blank-clip)">
    <rect x="${VX}" y="${VY}" width="${VW}" height="${VH}" fill="#eef2f6" />
    ${gratLine}
${polyPaths.join('\n')}
${riverPaths.join('\n')}
  </g>
</svg>
`;
  fs.mkdirSync(path.dirname(OUT_SVG), { recursive: true });
  fs.writeFileSync(OUT_SVG, svg, 'utf8');
  console.log('[OK] Wrote 100% blank Great Britain outline SVG:', OUT_SVG, 'polygons:', polyPaths.length);

  const chromePath = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
    ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
    : undefined;
  const browser = await puppeteer.launch({ headless: 'new', executablePath: chromePath, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: VW, height: VH, deviceScaleFactor: 2 });
  await page.setContent(`<html><body style="margin:0;background:#fff;">${svg}</body></html>`);
  fs.mkdirSync(path.dirname(CHECK_PNG), { recursive: true });
  await page.screenshot({ path: CHECK_PNG });
  await browser.close();
  console.log('[OK] Screenshotted blank map to:', CHECK_PNG);
})();
