/**
 * scripts/compile_gw1_blank_europe_map.cjs
 *
 * Extracts the exact d3-geo 1914 Europe + Balkans silhouettes from
 * `gw1_map_l4_alliances_balkan_powder_keg_1914.svg` into a 100% blank monochrome
 * outline SVG for Year 9 Pupil Workbook Enquiry 4 (p. 11).
 * Strictly ZERO text labels, ZERO pins, ZERO dots, ZERO legend boxes.
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const SRC_SVG = path.join(ROOT, 'public', 'images', 'great_war', 'maps', 'gw1_map_l4_alliances_balkan_powder_keg_1914.svg');
const OUT_SVG = path.join(ROOT, 'public', 'images', 'great_war', 'maps', 'gw1_map_l4_europe_blank_outline_mono.svg');
const CHECK_PNG = 'C:\\Users\\fives\\.gemini\\antigravity\\brain\\42c799be-339f-409e-a5f2-2b76beb8b6da\\scratch\\gw1_blank_map_check.png';

(async () => {
  const srcLines = fs.readFileSync(SRC_SVG, 'utf8').split('\n');
  // Line 63 = index 62 (graticule), lines 64..124 = indices 63..123 (country polygons),
  // line 126 = index 125 (Bosnia-Herzegovina 1908 polygon), line 128 = index 127 (Austria-Hungary outline)
  const gratLine = srcLines[62].trim().replace(/stroke="[^"]*"/, 'stroke="#cbd5e1"').replace(/stroke-opacity="[^"]*"/, 'stroke-opacity="0.65"');
  const polyPaths = [];
  for (let i = 63; i <= 123; i++) {
    const m = srcLines[i].match(/d="([^"]+)"/);
    if (m) {
      polyPaths.push(`    <path d="${m[1]}" fill="#ffffff" stroke="#000000" stroke-width="1.35" stroke-linejoin="round" />`);
    }
  }
  const bihMatch = srcLines[125].match(/d="([^"]+)"/);
  const ahMatch = srcLines[127].match(/d="([^"]+)"/);

  // Tight crop across Europe from UK/France/Belgium through Germany/Italy/Austria-Hungary/Balkans/W.Russia
  const VX = 180;
  const VY = 92;
  const VW = 760;
  const VH = 568;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="${VX} ${VY} ${VW} ${VH}" role="img" aria-label="Blank monochrome outline map of Europe and the Balkans in 1914">
  <defs>
    <style type="text/css"><![CDATA[svg, svg g { opacity: 1 !important; }]]></style>
    <clipPath id="gw1-blank-clip"><rect x="${VX + 1.5}" y="${VY + 1.5}" width="${VW - 3}" height="${VH - 3}" /></clipPath>
  </defs>
  <g clip-path="url(#gw1-blank-clip)">
    <rect x="${VX}" y="${VY}" width="${VW}" height="${VH}" fill="#eef2f6" />
    ${gratLine}
${polyPaths.join('\n')}
${bihMatch ? `    <path d="${bihMatch[1]}" fill="#ffffff" stroke="#000000" stroke-width="1.15" stroke-dasharray="4.5,3" stroke-linejoin="round" />` : ''}
${ahMatch ? `    <path d="${ahMatch[1]}" fill="none" stroke="#000000" stroke-width="1.4" stroke-linejoin="round" />` : ''}
  </g>
  <rect x="${VX + 1.2}" y="${VY + 1.2}" width="${VW - 2.4}" height="${VH - 2.4}" fill="none" stroke="#000000" stroke-width="2.2" />
</svg>
`;
  fs.mkdirSync(path.dirname(OUT_SVG), { recursive: true });
  fs.writeFileSync(OUT_SVG, svg, 'utf8');
  console.log('[OK] Wrote blank Europe 1914 SVG:', OUT_SVG, 'polygons:', polyPaths.length);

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
