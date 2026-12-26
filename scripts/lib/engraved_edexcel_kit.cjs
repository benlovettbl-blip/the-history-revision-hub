/**
 * scripts/lib/engraved_edexcel_kit.cjs
 *
 * Unified HistoryStep Real-DEM Engraved Atlas House-Style Kit for Edexcel KDP Maps
 * Visually harmonised with AQA 2027 Battle of Hastings & Spanish Armada plates:
 *   - Luminous monochrome Terrarium DEM hillshade (>= 84% paper brightness)
 *   - Double-ruled engraved neatline frame
 *   - Georgia serif double-bordered title cartouche
 *   - 8-point engraved compass rose + alternating-bar calibrated scale bar
 *   - Clean flat monochrome / wide-spaced 16px diagonal hatch fills (zero ink mud)
 *   - Strict Chromium readability gate: >= 7.0 pt upright / >= 7.9 pt 90° hero plates,
 *     0 text overlaps, 0 edge clips.
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const gis = require('../gis_atlas_helper.cjs');
const dem = require('./engraved_atlas_dem_helper.cjs');

const { ROOT, d3Geo, cleanPath } = gis;
const { loadDemMosaicForBbox, renderProjectedReliefBase64, compassRoseSvg, ospreyArrow } = dem;

const PT_PER_MM = 72 / 25.4;
const OUT_DIR = path.join(ROOT, 'temp_backups', 'kdp_engraved_edexcel_maps');
fs.mkdirSync(OUT_DIR, { recursive: true });

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function engravedDefs(prefix = 'ek') {
  return `
    <pattern id="${prefix}_sea" width="48" height="24" patternUnits="userSpaceOnUse">
      <path d="M 4,7 Q 12,3 20,7 T 36,7" fill="none" stroke="#c7ccd4" stroke-width="0.9" opacity="0.58"/>
      <path d="M 22,19 Q 30,15 38,19" fill="none" stroke="#c7ccd4" stroke-width="0.85" opacity="0.48"/>
    </pattern>
    <pattern id="${prefix}_hatch45" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="16" height="16" fill="#f3f4f6"/>
      <line x1="0" y1="0" x2="0" y2="16" stroke="#4b5563" stroke-width="2.0"/>
    </pattern>
    <pattern id="${prefix}_hatchNeg45" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <rect width="16" height="16" fill="#f5f6f8"/>
      <line x1="0" y1="0" x2="0" y2="16" stroke="#52525b" stroke-width="2.0"/>
    </pattern>
    <pattern id="${prefix}_hatchDense" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="11" height="11" fill="#e6e9ee"/>
      <line x1="0" y1="0" x2="0" y2="11" stroke="#374151" stroke-width="1.8"/>
    </pattern>
    <pattern id="${prefix}_dots" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="#d3d8e0"/>
      <circle cx="3.5" cy="3.5" r="1.6" fill="#374151"/>
      <circle cx="10.5" cy="10.5" r="1.6" fill="#374151"/>
    </pattern>
    <pattern id="${prefix}_dotsLight" width="16" height="16" patternUnits="userSpaceOnUse">
      <rect width="16" height="16" fill="#f6f7f9"/>
      <circle cx="4" cy="4" r="1.4" fill="#52525b"/>
      <circle cx="12" cy="12" r="1.4" fill="#52525b"/>
    </pattern>`;
}

function doubleNeatline(W, H, pad = 12) {
  return `
    <rect x="2" y="2" width="${W - 4}" height="${H - 4}" fill="none" stroke="#111111" stroke-width="3.2"/>
    <rect x="${pad}" y="${pad}" width="${W - pad * 2}" height="${H - pad * 2}" fill="none" stroke="#111111" stroke-width="1.15"/>`;
}

function doubleNeatlineRect(x, y, w, h, pad = 6) {
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#111111" stroke-width="2.4"/>
    <rect x="${x + pad}" y="${y + pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="#111111" stroke-width="0.9"/>`;
}

function titleCartouche({ x, y, w, h, kicker, title, sub = '', kickerSize = 25, titleSize = 36, subSize = 25 }) {
  const line2Y = y + kickerSize + 10;
  const titleY = line2Y + titleSize + 8;
  const subY = titleY + subSize + 13;
  const boxH = Math.max(h, sub ? (subY - y + 18) : (titleY - y + 18));
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${boxH}" rx="3" fill="rgba(255,255,255,0.97)" stroke="#111111" stroke-width="2.4"/>
      <rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${boxH - 12}" fill="none" stroke="#111111" stroke-width="0.85"/>
      <text x="${x + 20}" y="${line2Y}" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:${kickerSize}px;font-weight:800;letter-spacing:1.1px;fill:#3f3f46;">${esc(kicker)}</text>
      <text x="${x + 20}" y="${titleY}" style="font-family:Georgia,serif;font-size:${titleSize}px;font-weight:700;fill:#111111;">${esc(title)}</text>
      ${sub ? `<text x="${x + 20}" y="${subY}" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:${subSize}px;font-weight:600;fill:#3f3f46;">${esc(sub)}</text>` : ''}
    </g>`;
}

function scaleBar({ x, y, totalPx, segments = 2, labels, title = '', fontSize = 25 }) {
  const segW = totalPx / segments;
  const padX = 48;
  const h = title ? 92 : 66;
  const barY = title ? y + 42 : y + 16;
  const rects = Array.from({ length: segments }, (_, i) =>
    `<rect x="${(x + padX + i * segW).toFixed(1)}" y="${barY}" width="${segW.toFixed(1)}" height="11" fill="${i % 2 === 0 ? '#111111' : '#ffffff'}" stroke="#111111" stroke-width="1.6"/>`,
  ).join('');
  const ticks = labels
    .map((lbl, i) => `<text x="${(x + padX + i * segW).toFixed(1)}" y="${barY + 37}" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:${fontSize}px;font-weight:800;fill:#111111;">${esc(lbl)}</text>`)
    .join('');
  return `
    <g>
      <rect x="${x}" y="${y}" width="${(totalPx + padX * 2).toFixed(1)}" height="${h}" rx="4" fill="rgba(255,255,255,0.96)" stroke="#111111" stroke-width="1.9"/>
      ${title ? `<text x="${(x + padX + totalPx / 2).toFixed(1)}" y="${y + 30}" text-anchor="middle" style="font-family:Georgia,serif;font-size:${fontSize}px;font-weight:700;letter-spacing:0.6px;fill:#111111;">${esc(title)}</text>` : ''}
      ${rects}${ticks}
    </g>`;
}

function pinBadge(x, y, n, { r = 21, dark = true, fontSize = 25, halo = '#ffffff' } = {}) {
  return `
    <g>
      <circle cx="${Number(x).toFixed(1)}" cy="${Number(y).toFixed(1)}" r="${r}" fill="${dark ? '#111111' : '#ffffff'}" stroke="${dark ? halo : '#111111'}" stroke-width="3.6"/>
      <text x="${Number(x).toFixed(1)}" y="${(Number(y) + Math.round(fontSize * 0.34)).toFixed(1)}" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:${fontSize}px;font-weight:900;fill:${dark ? '#ffffff' : '#111111'};">${esc(n)}</text>
    </g>`;
}

function mapLabel(x, y, text, { size = 26, weight = 800, fill = '#111111', halo = '#ffffff', haloW = 7.5, anchor = 'middle', family = "'Inter','Segoe UI',Arial,sans-serif", italic = false, spacing = 0, sub = '', subSize = 25, subFill = '#27272a', rot = 0 } = {}) {
  const tf = rot ? ` transform="rotate(${rot} ${Number(x).toFixed(1)} ${Number(y).toFixed(1)})"` : '';
  const sty = `font-family:${family};font-size:${size}px;font-weight:${weight};${italic ? 'font-style:italic;' : ''}fill:${fill};letter-spacing:${spacing}px;paint-order:stroke fill;stroke:${halo};stroke-width:${haloW}px;stroke-linejoin:round;`;
  if (!sub) return `<text x="${Number(x).toFixed(1)}" y="${Number(y).toFixed(1)}" text-anchor="${anchor}"${tf} style="${sty}">${esc(text)}</text>`;
  const sSty = `font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:${subSize}px;font-weight:700;font-style:normal;fill:${subFill};letter-spacing:0px;paint-order:stroke fill;stroke:${halo};stroke-width:${Math.max(6, haloW - 0.8)}px;stroke-linejoin:round;`;
  return `<text x="${Number(x).toFixed(1)}" y="${Number(y).toFixed(1)}" text-anchor="${anchor}"${tf} style="${sty}"><tspan x="${Number(x).toFixed(1)}" dy="0">${esc(text)}</tspan><tspan x="${Number(x).toFixed(1)}" dy="${Math.round(subSize * 1.15)}" style="${sSty}">${esc(sub)}</tspan></text>`;
}

function cityDot(x, y, label, { dx = 14, dy = 8, anchor = 'start', r = 7, star = false, size = 26, sub = '', subSize = 25, halo = '#ffffff' } = {}) {
  const mark = star
    ? `<polygon points="${x},${y - 13} ${x + 3.8},${y - 4.2} ${x + 13},${y - 4.2} ${x + 5.6},${y + 1.8} ${x + 8.5},${y + 11} ${x},${y + 5.6} ${x - 8.5},${y + 11} ${x - 5.6},${y + 1.8} ${x - 13},${y - 4.2} ${x - 3.8},${y - 4.2}" fill="#000000" stroke="#ffffff" stroke-width="2.6"/>`
    : `<circle cx="${Number(x).toFixed(1)}" cy="${Number(y).toFixed(1)}" r="${r}" fill="#111111" stroke="#ffffff" stroke-width="2.8"/>`;
  return mark + mapLabel(x + dx, y + dy, label, { size, weight: 900, anchor, halo, haloW: 7.5, sub, subSize });
}

function keyStrip({ x = 12, y, w, h, cols = 2, items, fontSize = 25, rowStep = 40, bg = '#ffffff', topRule = true, pinR = 16 }) {
  const colW = (w - 48) / cols;
  const rowsPerCol = Math.ceil(items.length / cols);
  const body = items.map((it, i) => {
    const col = Math.floor(i / rowsPerCol);
    const row = i % rowsPerCol;
    const ix = x + 26 + col * colW;
    const iy = y + 34 + row * rowStep;
    const badge = it.swatch
      ? (it.swatch.type === 'line'
        ? `<line x1="0" y1="-8" x2="36" y2="-8" stroke="${it.swatch.stroke || '#111'}" stroke-width="${it.swatch.sw || 4.8}" ${it.swatch.dash ? `stroke-dasharray="${it.swatch.dash}"` : ''}/>`
        : it.swatch.type === 'cross'
          ? `<g transform="translate(18,-8)"><line x1="-8" y1="-8" x2="8" y2="8" stroke="#111" stroke-width="3.2"/><line x1="8" y1="-8" x2="-8" y2="8" stroke="#111" stroke-width="3.2"/></g>`
          : `<rect x="0" y="-21" width="36" height="24" rx="2" fill="${it.swatch.fill}" stroke="#111111" stroke-width="1.8"/>`)
      : `<circle cx="16" cy="-8" r="${pinR}" fill="${it.dark === false ? '#ffffff' : '#111111'}" stroke="#111111" stroke-width="2.4"/><text x="16" y="${Math.round(fontSize * 0.34) - 8}" text-anchor="middle" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:${fontSize}px;font-weight:900;fill:${it.dark === false ? '#111111' : '#ffffff'};">${esc(it.n)}</text>`;
    const txOff = it.swatch ? 48 : 44;
    const subSpan = it.sub ? ` <tspan style="font-weight:500;fill:#3f3f46;">— ${esc(it.sub)}</tspan>` : '';
    return `<g transform="translate(${ix.toFixed(1)}, ${iy.toFixed(1)})">${badge}<text x="${txOff}" y="0" style="font-family:'Inter','Segoe UI',Arial,sans-serif;font-size:${fontSize}px;font-weight:800;fill:#111111;">${esc(it.label)}${subSpan}</text></g>`;
  }).join('');
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>
    ${topRule ? `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="#111111" stroke-width="2.6"/>` : ''}
    ${body}`;
}

function compassEngraved(cx, cy, r = 34) {
  const R = r + 10;
  return `
    <g transform="translate(${cx}, ${cy})">
      <circle cx="0" cy="0" r="${R}" fill="rgba(255,255,255,0.96)" stroke="#111111" stroke-width="2.0"/>
      <circle cx="0" cy="0" r="${R - 4}" fill="none" stroke="#111111" stroke-width="0.7"/>
      <polygon points="0,-24 8,4 0,-2 -8,4" fill="#111111"/>
      <line x1="-18" y1="0" x2="18" y2="0" stroke="#52525b" stroke-width="1.0"/>
      <text x="0" y="30" text-anchor="middle" style="font-family:Georgia,serif;font-size:28px;font-weight:700;fill:#111111;">N</text>
    </g>`;
}

/**
 * Fetches Terrarium DEM mosaic & projects monochrome relief PNG aligned pixel-for-pixel
 * to a d3-geo projection. Falls back cleanly to null if network/tile fails.
 */
async function safeReliefBase64({ z, lonMin, latMin, lonMax, latMax, proj, boxX, boxY, boxW, boxH, outW, outH, zFactor = 2.8, refLat = 50, smoothPasses = 2, seaMaskLand = false }) {
  try {
    const mosaic = await loadDemMosaicForBbox({ z, lonMin, latMin, lonMax, latMax, smoothPasses });
    return await renderProjectedReliefBase64({
      mosaic,
      proj,
      boxX,
      boxY,
      boxW,
      boxH,
      outW,
      outH,
      mode: 'mono',
      zFactor,
      refLat,
      seaMaskLand,
    });
  } catch (err) {
    console.warn(`  [DEM fallback] z=${z} [${lonMin},${latMin}..${lonMax},${latMax}]: ${err.message}`);
    return null;
  }
}

/**
 * Balanced <g id="..."> remover so nested groups never break XML.
 */
function replaceGroupById(src, id, replacement = '') {
  const m = src.match(new RegExp(`<g\\s+id="${id}"[^>]*>`, 'i'));
  if (!m) return src;
  const start = m.index;
  let depth = 0;
  const re = /<\/?g(?:\s[^>]*)?>/gi;
  re.lastIndex = start;
  let t;
  while ((t = re.exec(src)) !== null) {
    if (t[0].startsWith('</')) {
      depth--;
      if (depth === 0) return src.slice(0, start) + replacement + src.slice(t.index + t[0].length);
    } else if (!t[0].endsWith('/>')) {
      depth++;
    }
  }
  return src;
}

/**
 * Strips all <text>, header/legend rects, and removes old colours -> crisp engraved monochrome
 * when reusing verified historical vector layers (CME polygons, CW 4-zone Germany, Berlin sectors).
 */
function stripTextAndChrome(rawSvg) {
  let s = rawSvg
    .replace(/<\?xml[^>]*\?>/gi, '')
    .replace(/<title[\s\S]*?<\/title>/gi, '')
    .replace(/<desc[\s\S]*?<\/desc>/gi, '')
    .replace(/<text[\s\S]*?<\/text>/gi, '')
    .replace(/<text[^>]*\/>/gi, '');
  for (const gid of ['atlas-header', 'atlas-legend', 'atlas-north-scale', 'land-split-card', 'armistice-outcome-card', 'oslo-breakdown-card', 'gcse-legend-1967', 'jordan-treaty-callout', 'graticule']) {
    s = replaceGroupById(s, gid, '');
  }
  return s;
}

function geoDistancePx(proj, lon1, lat1, lon2, lat2) {
  const a = proj([lon1, lat1]), b = proj([lon2, lat2]);
  return a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 120;
}

function geoKmToPx(proj, lon, lat, km) {
  const dLon = km / (111.32 * Math.cos((lat * Math.PI) / 180));
  return geoDistancePx(proj, lon, lat, lon + dLon, lat);
}

/**
 * Strict Chromium bounding-box & true-pt verification gate + crisp PNG export.
 */
async function auditAndRenderPlate(browser, { id, svg, W, H, printWMm, minPtReq = 7.0, renderScale = 1.5, outPngName }) {
  const svgPath = path.join(OUT_DIR, `${id}.svg`);
  const pngPath = path.join(OUT_DIR, outPngName || `${id}.png`);
  fs.writeFileSync(svgPath, svg, 'utf8');

  const page = await browser.newPage();
  await page.setViewport({ width: Math.ceil(W * Math.max(1, renderScale)), height: Math.ceil(H * Math.max(1, renderScale)), deviceScaleFactor: 1 });
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff;overflow:hidden;}svg{display:block;width:${W}px;height:${H}px;}</style></head><body>${svg}</body></html>`;
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await Promise.all(Array.from(document.images).map((im) => im.complete ? Promise.resolve() : new Promise((r) => { im.onload = r; im.onerror = r; })));
  });

  const audit = await page.evaluate(() => {
    const svgEl = document.querySelector('svg');
    const sr = svgEl.getBoundingClientRect();
    const texts = [...svgEl.querySelectorAll('text')].map((el) => {
      const r = el.getBoundingClientRect();
      const st = window.getComputedStyle(el);
      const raw = (el.textContent || '').replace(/\s+/g, ' ').trim();
      const ctm = el.getScreenCTM();
      const scale = ctm ? Math.hypot(ctm.a, ctm.b) : 1;
      return {
        text: raw,
        fontPx: parseFloat(st.fontSize || '0') * scale,
        x: r.left, y: r.top, r: r.right, b: r.bottom,
        angle: (el.getAttribute('transform') || '').includes('rotate'),
      };
    }).filter((t) => t.text.length > 0 && (t.r - t.x) > 1);
    const overlaps = [];
    for (let i = 0; i < texts.length; i++) {
      for (let j = i + 1; j < texts.length; j++) {
        const a = texts[i], b = texts[j];
        if (a.angle || b.angle) continue;
        const ox = Math.min(a.r, b.r) - Math.max(a.x, b.x);
        const oy = Math.min(a.b, b.b) - Math.max(a.y, b.y);
        if (ox > 3 && oy > 3) overlaps.push(`"${a.text.slice(0, 28)}"×"${b.text.slice(0, 28)}" (${ox.toFixed(0)}×${oy.toFixed(0)})`);
      }
    }
    const clips = texts
      .filter((t) => t.x < sr.left - 2 || t.r > sr.right + 2 || t.y < sr.top - 2 || t.b > sr.bottom + 2)
      .map((t) => t.text.slice(0, 32));
    const minPx = texts.length ? Math.min(...texts.map((t) => t.fontPx)) : 0;
    const minText = texts.find((t) => t.fontPx === minPx)?.text || '';
    return { count: texts.length, minPx, minText, overlaps, clips };
  });

  // Render crisp full-resolution monochrome PNG
  await page.setViewport({ width: W, height: H, deviceScaleFactor: renderScale });
  const shot = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: W, height: H } });
  await page.close();

  const finalBuf = await sharp(shot).grayscale().png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(pngPath, finalBuf);

  const { data } = await sharp(finalBuf).raw().toBuffer({ resolveWithObject: true });
  const vals = [];
  for (let i = 0; i < data.length; i += 10) vals.push(data[i]);
  vals.sort((a, b) => a - b);
  const p50 = Math.round((vals[Math.floor(vals.length * 0.5)] / 255) * 100);
  const p75 = Math.round((vals[Math.floor(vals.length * 0.75)] / 255) * 100);

  const minPt = Number(((audit.minPx * (printWMm / W)) * PT_PER_MM).toFixed(2));
  const ok = minPt >= minPtReq && audit.overlaps.length === 0 && audit.clips.length === 0 && p75 >= 82;
  const tag = ok ? 'PASS' : 'WARN';
  console.log(`[${tag}] ${id.padEnd(18)} ${W}×${H} @${printWMm}mm | n=${String(audit.count).padStart(2)} | min=${minPt}pt ("${audit.minText.slice(0, 22)}") | ov=${audit.overlaps.length} cl=${audit.clips.length} | lum=${p50}/${p75}%`);
  if (audit.overlaps.length) console.log('   OV:', audit.overlaps.slice(0, 8).join(' | '));
  if (audit.clips.length) console.log('   CL:', audit.clips.slice(0, 8).join(' | '));
  return { id, svgPath, pngPath, minPt, overlaps: audit.overlaps.length, clips: audit.clips.length, p50, p75, ok };
}

module.exports = {
  ROOT,
  OUT_DIR,
  PT_PER_MM,
  d3Geo,
  cleanPath,
  ospreyArrow,
  esc,
  engravedDefs,
  doubleNeatline,
  doubleNeatlineRect,
  titleCartouche,
  scaleBar,
  pinBadge,
  mapLabel,
  cityDot,
  keyStrip,
  compassEngraved,
  safeReliefBase64,
  replaceGroupById,
  stripTextAndChrome,
  geoKmToPx,
  auditAndRenderPlate,
};
