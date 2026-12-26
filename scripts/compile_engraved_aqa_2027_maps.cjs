#!/usr/bin/env node
/**
 * scripts/compile_engraved_aqa_2027_maps.cjs
 *
 * Compiles ALL 6 AQA GCSE (8145/2B) 2027 Historic Environment Tactical Phase Maps
 * in the HistoryStep Real-DEM Engraved Parchment Military Atlas style:
 *   - Battle of Hastings Phases 1–3 (`public/images/aqa_norman_england/hastings_phase*.svg`)
 *   - Spanish Armada Phases 1–3     (`public/images/aqa_elizabethan_england/armada_phase*.svg`)
 *
 * Per phase outputs:
 *   - `<phase>.svg`       (Archival Colour Real-DEM Engraved Atlas for live website)
 *   - `<phase>.webp`      (1400px WebP twin)
 *   - `<phase>_quiz.svg`  (Unlabelled Quiz Mode colour atlas)
 *   - `<phase>_quiz.webp` (1400px WebP twin)
 *   - `<phase>_mono.svg`  (Dedicated luminous >=82% B&W atlas for Amazon KDP 60p paperbacks!)
 *
 * Writes exact projected pin coordinates (`xPct`, `yPct`) to
 * `temp_backups/engraved_aqa_2027_pins.json` so Studio JSONs sync with ZERO audio edits ($0.00 TTS).
 */

const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const sharp = require('sharp');
const puppeteer = require('puppeteer');
const gis = require('./gis_atlas_helper.cjs');
const dem = require('./lib/engraved_atlas_dem_helper.cjs');

const { ROOT, d3Geo, rewindForD3, cleanPath } = gis;
const {
  lonLatToWorldPx,
  worldPxToLonLat,
  loadDemMosaicForBbox,
  renderProjectedReliefBase64,
  ospreyArrow,
  compassRoseSvg,
  engravedNeatline,
} = dem;

const OUT_HASTINGS = path.join(ROOT, 'public', 'images', 'aqa_norman_england');
const OUT_ARMADA = path.join(ROOT, 'public', 'images', 'aqa_elizabethan_england');
const RENDER_DIR = path.join(ROOT, 'temp_backups', 'engraved_renders_2027');
fs.mkdirSync(OUT_HASTINGS, { recursive: true });
fs.mkdirSync(OUT_ARMADA, { recursive: true });
fs.mkdirSync(RENDER_DIR, { recursive: true });

const W = 1400;
const H = 840;
const PAD_L = 18;
const PAD_R = 18;
const PAD_T = 18;
const PAD_B = 18;
const MAP_W = W - PAD_L - PAD_R; // 1364
const MAP_H = H - PAD_T - PAD_B; // 804

const landTopo10m = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'node_modules', 'world-atlas', 'land-10m.json'), 'utf8'),
);
const land10m = rewindForD3(topojson.feature(landTopo10m, landTopo10m.objects.land));

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeMercProj(lonMin, latMin, lonMax, latMax) {
  const focus = {
    type: 'Feature',
    geometry: {
      type: 'MultiPoint',
      coordinates: [[lonMin, latMax], [lonMax, latMax], [lonMin, latMin], [lonMax, latMin]],
    },
  };
  return d3Geo
    .geoMercator()
    .fitExtent([[PAD_L + 4, PAD_T + 4], [PAD_L + MAP_W - 4, PAD_T + MAP_H - 4]], focus)
    .clipExtent([[PAD_L - 8, PAD_T - 8], [PAD_L + MAP_W + 8, PAD_T + MAP_H + 8]]);
}

function geoMilesToPx(proj, lon, lat, miles) {
  const rad = miles / 3958.8;
  const dLon = (rad / Math.cos((lat * Math.PI) / 180)) * (180 / Math.PI);
  const [x1, y1] = proj([lon, lat]);
  const [x2, y2] = proj([lon + dLon, lat]);
  return Math.hypot(x2 - x1, y2 - y1);
}

function scaleBarSvg(x, y, totalPx, segments, labels, title, mono) {
  const ink = mono ? '#111111' : '#262018';
  const segW = totalPx / segments;
  const rects = Array.from({ length: segments }, (_, i) =>
    `<rect x="${(x + i * segW).toFixed(1)}" y="${y}" width="${segW.toFixed(1)}" height="7" fill="${i % 2 === 0 ? ink : '#ffffff'}" stroke="${ink}" stroke-width="1"/>`,
  ).join('');
  const ticks = labels
    .map((lbl, i) => `<text x="${(x + i * segW).toFixed(1)}" y="${y + 22}" text-anchor="middle" style="font-family:'Inter',Arial,sans-serif;font-size:13px;font-weight:700;fill:${ink};">${esc(lbl)}</text>`)
    .join('');
  return `
    <g>
      <rect x="${x - 22}" y="${y - 24}" width="${(totalPx + 44).toFixed(1)}" height="54" rx="2.5" fill="rgba(255,254,250,0.95)" stroke="${ink}" stroke-width="1.15"/>
      <text x="${(x + totalPx / 2).toFixed(1)}" y="${y - 8}" text-anchor="middle" style="font-family:Georgia,serif;font-size:11.5px;font-weight:700;fill:${ink};letter-spacing:0.7px;">${esc(title)}</text>
      ${rects}${ticks}
    </g>`;
}

function titleCartouche({ x, y, w, h, kicker, title, sub, mono }) {
  const ink = mono ? '#111111' : '#262018';
  const bg = mono ? 'rgba(255,255,255,0.96)' : 'rgba(252,248,238,0.96)';
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${bg}" stroke="${ink}" stroke-width="1.5"/>
      <rect x="${x + 3.5}" y="${y + 3.5}" width="${w - 7}" height="${h - 7}" fill="none" stroke="${ink}" stroke-width="0.55"/>
      <text x="${x + 14}" y="${y + 22}" style="font-family:'Inter',Arial,sans-serif;font-size:11.5px;font-weight:800;letter-spacing:0.8px;fill:${mono ? '#333333' : '#7c2d12'};">${esc(kicker)}</text>
      <text x="${x + 14}" y="${y + 46}" style="font-family:Georgia,serif;font-size:21px;font-weight:700;fill:${ink};">${esc(title)}</text>
      ${sub ? `<text x="${x + 14}" y="${y + 66}" style="font-family:'Inter',Arial,sans-serif;font-size:13px;font-weight:600;fill:#3f3f46;">${esc(sub)}</text>` : ''}
    </g>`;
}

function cityMark(x, y, label, opts = {}) {
  const { dx = 10, dy = 5, anchor = 'start', r = 5, color = '#111111', halo = '#ffffff', size = 16.5, sub = '', subDy = 17, fontFamily = "Georgia,serif", italic = false } = opts;
  return `
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${color}" stroke="#ffffff" stroke-width="1.8"/>
    <text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" style="font-family:${fontFamily};font-size:${size}px;font-weight:700;${italic ? 'font-style:italic;' : ''}fill:${color};paint-order:stroke fill;stroke:${halo};stroke-width:5px;stroke-linejoin:round;">${esc(label)}</text>
    ${sub ? `<text x="${(x + dx).toFixed(1)}" y="${(y + dy + subDy).toFixed(1)}" text-anchor="${anchor}" style="font-family:'Inter',Arial,sans-serif;font-size:13.2px;font-weight:600;fill:#27272a;paint-order:stroke fill;stroke:${halo};stroke-width:4.5px;stroke-linejoin:round;">${esc(sub)}</text>` : ''}`;
}

function pinBadge(x, y, n, bg, r = 13) {
  return `
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${bg}" stroke="#ffffff" stroke-width="2.2"/>
    <text x="${x.toFixed(1)}" y="${(y + 1).toFixed(1)}" text-anchor="middle" dominant-baseline="central" style="font-family:'Inter',Arial,sans-serif;font-size:14.5px;font-weight:900;fill:#ffffff;">${n}</text>`;
}

function seaWavePatterns(mono) {
  const st = mono ? '#c7cbd1' : '#8cb3c7';
  const dot = mono ? '#b8bdc4' : '#7ea5ba';
  return `
    <pattern id="pat_sea_engr" width="36" height="20" patternUnits="userSpaceOnUse">
      <path d="M 3,6 Q 9,3 15,6 T 27,6" fill="none" stroke="${st}" stroke-width="0.65" opacity="0.55"/>
      <path d="M 18,16 Q 24,13 30,16" fill="none" stroke="${st}" stroke-width="0.65" opacity="0.45"/>
    </pattern>
    <pattern id="pat_shoals" width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.15" fill="${mono ? '#52525b' : '#b45309'}" opacity="0.72"/>
      <circle cx="9" cy="8.5" r="1.15" fill="${mono ? '#52525b' : '#b45309'}" opacity="0.72"/>
      <circle cx="9" cy="2.5" r="0.7" fill="${mono ? '#71717a' : '#d97706'}" opacity="0.6"/>
    </pattern>
    <pattern id="pat_weald" width="22" height="18" patternUnits="userSpaceOnUse">
      <circle cx="6" cy="7" r="2.7" fill="none" stroke="${mono ? '#6b7280' : '#4f6d43'}" stroke-width="0.7" stroke-dasharray="4.5,2"/>
      <circle cx="16" cy="13" r="2.3" fill="none" stroke="${mono ? '#71717a' : '#5e7d50'}" stroke-width="0.65" stroke-dasharray="4,2"/>
      <circle cx="15" cy="4" r="0.85" fill="${dot}" opacity="0.7"/>
    </pattern>`;
}

function renderRegionalGraticule({ proj, lons, lats, mono }) {
  const stroke = mono ? '#cbd5e1' : '#a8c2ce';
  const lines = [];
  for (const lo of lons) {
    const line = { type: 'LineString', coordinates: Array.from({ length: 24 }, (_, i) => [lo, 30 + i * 1.6]) };
    const d = cleanPath(d3Geo.geoPath(proj)(line), 0.7);
    if (d) lines.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="0.55" stroke-dasharray="4,4" opacity="0.55"/>`);
  }
  for (const la of lats) {
    const line = { type: 'LineString', coordinates: Array.from({ length: 30 }, (_, i) => [-20 + i * 1.4, la]) };
    const d = cleanPath(d3Geo.geoPath(proj)(line), 0.7);
    if (d) lines.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="0.55" stroke-dasharray="4,4" opacity="0.55"/>`);
  }
  return lines.join('');
}

async function renderSvgToPngAndWebp(browser, svgPath, pngPath, webpPath) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1.5 });
  await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;background:#fff;">${fs.readFileSync(svgPath, 'utf8')}</body></html>`, { waitUntil: 'load' });
  const svgEl = await page.$('svg');
  await svgEl.screenshot({ path: pngPath });
  await page.close();
  if (webpPath) {
    await sharp(pngPath)
      .resize({ width: 1400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 88 })
      .toFile(webpPath);
  }
}

function wrapAtlasSvg({ clipId, mono, reliefB64, landPathD, extraDefs = '', seaBody = '', body, seaBg }) {
  const coastInk = mono ? '#27272a' : '#4a3d2d';
  const sea = seaBg || (mono ? '#f3f4f6' : '#cfe2ec');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <clipPath id="${clipId}_frame"><rect x="${PAD_L}" y="${PAD_T}" width="${MAP_W}" height="${MAP_H}"/></clipPath>
    <clipPath id="${clipId}_land"><path d="${landPathD}"/></clipPath>
    ${seaWavePatterns(mono)}
    ${extraDefs}
  </defs>
  <rect width="${W}" height="${H}" fill="${mono ? '#fafafa' : '#f4eedf'}"/>
  ${engravedNeatline(PAD_L, PAD_T, MAP_W, MAP_H, mono)}
  <g clip-path="url(#${clipId}_frame)">
    <rect x="${PAD_L}" y="${PAD_T}" width="${MAP_W}" height="${MAP_H}" fill="${sea}"/>
    <rect x="${PAD_L}" y="${PAD_T}" width="${MAP_W}" height="${MAP_H}" fill="url(#pat_sea_engr)"/>
    ${seaBody}
    <path d="${landPathD}" fill="${mono ? '#f1f1f1' : '#ece4cf'}"/>
    ${reliefB64 ? `<g clip-path="url(#${clipId}_land)"><image href="data:image/png;base64,${reliefB64}" x="${PAD_L}" y="${PAD_T}" width="${MAP_W}" height="${MAP_H}" preserveAspectRatio="none"/></g>` : ''}
    <path d="${landPathD}" fill="none" stroke="${coastInk}" stroke-width="1.35" stroke-linejoin="round"/>
    ${body}
  </g>
  <text x="${W - PAD_R - 4}" y="${H - 4}" text-anchor="end" style="font-family:'Inter',Arial,sans-serif;font-size:10px;fill:#52525b;">HistoryStep · Real-DEM Engraved Atlas (SRTM/Copernicus &amp; Natural Earth PD)</text>
</svg>`;
}

// =========================================================================
// 1. HASTINGS PHASE 1 — STRATEGIC APPROACH & LANDING (Sept–13 Oct 1066)
// =========================================================================
async function buildHastingsPhase1(browser) {
  const proj = makeMercProj(-4.4, 49.0, 4.1, 54.65);
  const landD = cleanPath(d3Geo.geoPath(proj)(land10m), 0.7);
  const mosaic = await loadDemMosaicForBbox({ z: 6, lonMin: -7.5, latMin: 47.0, lonMax: 9.5, latMax: 56.5, smoothPasses: 2 });
  const reliefCol = await renderProjectedReliefBase64({ mosaic, proj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 900, outH: 530, mode: 'colour', zFactor: 5.5, refLat: 52.0 });
  const reliefMono = await renderProjectedReliefBase64({ mosaic, proj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 900, outH: 530, mode: 'mono', zFactor: 4.5, refLat: 52.0 });

  const pins = [
    { id: 'pevensey_landing', lon: 0.33, lat: 50.82, n: '1', col: '#991b1b' },
    { id: 'stamford_march', lon: -0.95, lat: 53.99, n: '2', col: '#1e3a8a' },
    { id: 'senlac_bottleneck', lon: 0.49, lat: 50.92, n: '3', col: '#b45309' },
  ];

  function svgFor(mode, isQuiz) {
    const mono = mode === 'mono';
    const saxCol = mono ? '#111111' : '#1e3a8a';
    const norCol = mono ? '#4b5563' : '#9f1239';
    const senCol = mono ? '#000000' : '#b45309';
    const halo = mono ? '#f8f8f8' : '#f4eedf';
    const pathFn = d3Geo.geoPath(proj);
    const haroldNorthD = cleanPath(pathFn({ type: 'LineString', coordinates: [[-0.12, 51.5], [-0.25, 52.1], [-0.45, 52.75], [-0.72, 53.4], [-0.95, 53.99]] }));
    const haroldSouthD = cleanPath(pathFn({ type: 'LineString', coordinates: [[-0.88, 53.93], [-0.60, 53.25], [-0.30, 52.5], [-0.15, 51.9], [-0.12, 51.5], [0.16, 51.2], [0.49, 50.92]] }));
    const [sx1, sy1] = proj([1.64, 50.19]);
    const [sx2, sy2] = proj([0.33, 50.82]);
    const sc100 = geoMilesToPx(proj, -0.5, 51.5, 100);
    const [engX, engY] = proj([-2.2, 52.55]);
    const [frX, frY] = proj([1.2, 49.45]);
    const [chX, chY] = proj([-1.65, 50.05]);
    const [lonX, lonY] = proj([-0.12, 51.5]);
    const [stX, stY] = proj([-0.95, 53.99]);
    const [peX, peY] = proj([0.33, 50.82]);
    const [haX, haY] = proj([0.58, 50.85]);
    const [seX, seY] = proj([0.49, 50.92]);
    const [svX, svY] = proj([1.64, 50.19]);

    const body = `
      ${renderRegionalGraticule({ proj, lons: [-4, -2, 0, 2, 4], lats: [50, 52, 54], mono })}
      <!-- Routes -->
      <path d="${haroldNorthD}" fill="none" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/>
      <path d="${haroldNorthD}" fill="none" stroke="${saxCol}" stroke-width="3.6" stroke-dasharray="10,6" stroke-linecap="round"/>
      <path d="${haroldSouthD}" fill="none" stroke="#ffffff" stroke-width="7.5" stroke-linecap="round"/>
      <path d="${haroldSouthD}" fill="none" stroke="${saxCol}" stroke-width="4.4" stroke-linecap="round"/>
      ${ospreyArrow(sx1, sy1, (sx1 + sx2) / 2 - 10, (sy1 + sy2) / 2 + 26, sx2 + 4, sy2 + 4, norCol, mono ? '#000' : '#4c0519', 15, 6, 22, 12.5)}

      <!-- Regions -->
      <text x="${engX.toFixed(1)}" y="${engY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:21px;font-weight:700;letter-spacing:2.4px;fill:${mono ? '#222' : '#3a3022'};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">ENGLAND</text>
      <text x="${frX.toFixed(1)}" y="${frY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:19px;font-weight:700;letter-spacing:2px;fill:${mono ? '#222' : '#3a3022'};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">NORMANDY</text>
      <text x="${chX.toFixed(1)}" y="${chY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:17px;font-style:italic;letter-spacing:2px;fill:${mono ? '#3f3f46' : '#2a5875'};paint-order:stroke fill;stroke:${mono ? '#f3f4f6' : '#cfe2ec'};stroke-width:4px;">English Channel</text>

      <!-- Cities & Stops -->
      ${cityMark(lonX, lonY, 'London', { dx: -14, dy: 5, anchor: 'end', color: mono ? '#000' : '#0f172a', halo, sub: '6–11 Oct', subDy: 18 })}
      ${cityMark(svX, svY, 'St-Valéry', { dx: 12, dy: 8, anchor: 'start', color: norCol, halo, sub: '27 Sept embark', subDy: 18 })}
      ${isQuiz ? '' : `
        ${cityMark(stX, stY, 'Stamford Bridge', { dx: 36, dy: -2, anchor: 'start', color: saxCol, halo, sub: '25 Sept victory · ~190 mi N', subDy: 18 })}
        ${cityMark(peX, peY, 'Pevensey', { dx: -20, dy: 24, anchor: 'end', color: norCol, halo, sub: '28 Sept landing', subDy: 18 })}
        <line x1="${(haX + 6).toFixed(1)}" y1="${(haY + 3).toFixed(1)}" x2="${(haX + 38).toFixed(1)}" y2="${(haY + 13).toFixed(1)}" stroke="${norCol}" stroke-width="1.3"/>
        ${cityMark(haX, haY, 'Hastings Fort', { dx: 42, dy: 18, anchor: 'start', color: norCol, halo })}
        ${cityMark(seX, seY, 'Senlac Ridge', { dx: 24, dy: -26, anchor: 'start', color: senCol, halo, sub: '13 Oct · ~250 mi S', subDy: 17 })}
        ${pinBadge(peX, peY - 2, '1', norCol, 12.5)}
        ${pinBadge(stX + 18, stY - 2, '2', saxCol, 12.5)}
        ${pinBadge(seX, seY - 14, '3', senCol, 12.5)}
      `}

      <!-- Engraved Title Cartouche -->
      ${titleCartouche({
        x: 38, y: 36, w: 500, h: 78,
        kicker: isQuiz ? 'AQA 2027 · SITE QUIZ MODE' : 'PHASE 1 · 25 SEPT – 13 OCT 1066',
        title: 'Two Invasions & Forced March',
        sub: isQuiz ? 'Identify Stops 1, 2 & 3 on the map' : 'Stamford Bridge, Pevensey & race to Senlac',
        mono,
      })}

      <!-- Compact GCSE Key -->
      <g transform="translate(38, ${H - 182})">
        <rect x="0" y="0" width="382" height="142" rx="2" fill="rgba(255,254,250,0.96)" stroke="${mono ? '#111' : '#262018'}" stroke-width="1.35"/>
        <text x="14" y="24" style="font-family:Georgia,serif;font-size:13.5px;font-weight:700;fill:#111;letter-spacing:0.6px;">CAMPAIGN KEY</text>
        <line x1="14" y1="31" x2="368" y2="31" stroke="#333" stroke-width="0.6"/>
        <line x1="14" y1="52" x2="54" y2="52" stroke="${saxCol}" stroke-width="3.6" stroke-dasharray="8,5"/>
        <text x="64" y="57" style="font-family:'Inter',Arial,sans-serif;font-size:14.2px;font-weight:700;fill:#111;">Harold north (~190 mi to York)</text>
        <line x1="14" y1="80" x2="54" y2="80" stroke="${saxCol}" stroke-width="4.4"/>
        <text x="64" y="85" style="font-family:'Inter',Arial,sans-serif;font-size:14.2px;font-weight:700;fill:#111;">Forced march south (~250 mi)</text>
        <line x1="14" y1="108" x2="54" y2="108" stroke="${norCol}" stroke-width="6"/>
        <text x="64" y="113" style="font-family:'Inter',Arial,sans-serif;font-size:14.2px;font-weight:700;fill:#111;">William crossing (28 Sept 1066)</text>
      </g>

      ${scaleBarSvg(452, H - 96, sc100, 2, ['0', '50', '100 mi'], 'TRUE GROUND SCALE', mono)}
      ${compassRoseSvg(W - 68, 76, 22, mono)}
    `;
    return wrapAtlasSvg({ clipId: `has1_${mode}_${isQuiz ? 'q' : 'm'}`, mono, reliefB64: mono ? reliefMono : reliefCol, landPathD: landD, body });
  }

  const base = path.join(OUT_HASTINGS, 'hastings_phase1_landing_march');
  fs.writeFileSync(`${base}.svg`, svgFor('colour', false));
  fs.writeFileSync(`${base}_quiz.svg`, svgFor('colour', true));
  fs.writeFileSync(`${base}_mono.svg`, svgFor('mono', false));
  await renderSvgToPngAndWebp(browser, `${base}.svg`, path.join(RENDER_DIR, 'hastings_p1_col.png'), `${base}.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_quiz.svg`, path.join(RENDER_DIR, 'hastings_p1_quiz.png'), `${base}_quiz.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_mono.svg`, path.join(RENDER_DIR, 'hastings_p1_mono.png'), null);
  return pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; });
}

// =========================================================================
// 2. HASTINGS PHASE 2 — SENLAC RIDGE TOPOGRAPHIC BATTLEFIELD (Pilot v2 Upgraded!)
//    Real Zoom-14 Sussex DEM, seam-smoothed, Caldbec Hill clear of top neatline!
// =========================================================================
async function buildHastingsPhase2(browser) {
  const Z = 14;
  const mosaic = await loadDemMosaicForBbox({ z: Z, lonMin: 0.460, latMin: 50.892, lonMax: 0.526, latMax: 50.930, smoothPasses: 2, seamHalfWidth: 5 });
  const cropH = 446;
  const cropW = Math.round(cropH * (MAP_W / MAP_H)); // ~756
  const [cWx, cWy] = lonLatToWorldPx(0.4935, 50.9102, Z);
  const cx0 = Math.max(2, Math.min(mosaic.gridW - cropW - 2, Math.round(cWx - mosaic.originWx - cropW / 2)));
  const cy0 = Math.max(2, Math.min(mosaic.gridH - cropH - 2, Math.round(cWy - mosaic.originWy - cropH / 2)));

  // Extract crop & compute true ground resolution
  const crop = new Float32Array(cropW * cropH);
  for (let y = 0; y < cropH; y++) {
    for (let x = 0; x < cropW; x++) {
      crop[y * cropW + x] = mosaic.elev[(cy0 + y) * mosaic.gridW + (cx0 + x)];
    }
  }
  const mPerCropPx = (156543.03392 * Math.cos((50.9125 * Math.PI) / 180)) / Math.pow(2, Z);

  const toSvg = (lo, la) => {
    const [wx, wy] = lonLatToWorldPx(lo, la, Z);
    return [PAD_L + ((wx - mosaic.originWx - cx0) / cropW) * MAP_W, PAD_T + ((wy - mosaic.originWy - cy0) / cropH) * MAP_H];
  };
  const gToSvg = (gx, gy) => [PAD_L + (gx / cropW) * MAP_W, PAD_T + (gy / cropH) * MAP_H];
  const sampleCrop = (gx, gy) => {
    const x = Math.max(0, Math.min(cropW - 1.001, gx));
    const y = Math.max(0, Math.min(cropH - 1.001, gy));
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = x - x0, fy = y - y0;
    return (crop[y0 * cropW + x0] * (1 - fx) + crop[y0 * cropW + x0 + 1] * fx) * (1 - fy) +
           (crop[(y0 + 1) * cropW + x0] * (1 - fx) + crop[(y0 + 1) * cropW + x0 + 1] * fx) * fy;
  };

  // Fake proj wrapper using exact Web Mercator crop mapping
  const cropProj = (ll) => toSvg(ll[0], ll[1]);
  cropProj.invert = (xy) => {
    const gx = ((xy[0] - PAD_L) / MAP_W) * cropW;
    const gy = ((xy[1] - PAD_T) / MAP_H) * cropH;
    return worldPxToLonLat(mosaic.originWx + cx0 + gx, mosaic.originWy + cy0 + gy, Z);
  };

  const reliefCol = await renderProjectedReliefBase64({
    mosaic, proj: cropProj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 1100, outH: 648,
    mode: 'colour', zFactor: 2.8, refLat: 50.9125, dxMetersOverride: mPerCropPx * (cropW / 1100),
    elevStopsColour: [[25, [198, 214, 190]], [48, [220, 228, 202]], [66, [238, 233, 212]], [82, [242, 229, 198]], [96, [232, 209, 174]], [112, [217, 185, 145]]],
  });
  const reliefMono = await renderProjectedReliefBase64({
    mosaic, proj: cropProj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 1100, outH: 648,
    mode: 'mono', zFactor: 3.1, refLat: 50.9125, dxMetersOverride: mPerCropPx * (cropW / 1100),
    elevStopsMono: [[25, [216, 216, 216]], [52, [229, 229, 229]], [74, [241, 241, 241]], [92, [248, 248, 248]], [112, [253, 253, 253]]],
  });

  // Marching squares contours (10m interval)
  function contourPath(level) {
    const segs = [];
    const interp = (a, b) => (Math.abs(b - a) < 1e-6 ? 0.5 : Math.max(0, Math.min(1, (level - a) / (b - a))));
    for (let y = 0; y < cropH - 1; y++) {
      for (let x = 0; x < cropW - 1; x++) {
        const v0 = crop[y * cropW + x], v1 = crop[y * cropW + x + 1], v2 = crop[(y + 1) * cropW + x + 1], v3 = crop[(y + 1) * cropW + x];
        const m = (v0 >= level ? 8 : 0) | (v1 >= level ? 4 : 0) | (v2 >= level ? 2 : 0) | (v3 >= level ? 1 : 0);
        if (m === 0 || m === 15) continue;
        const T = [x + interp(v0, v1), y], R = [x + 1, y + interp(v1, v2)], B = [x + interp(v3, v2), y + 1], L = [x, y + interp(v0, v3)];
        switch (m) {
          case 1: case 14: segs.push([L, B]); break; case 2: case 13: segs.push([B, R]); break;
          case 3: case 12: segs.push([L, R]); break; case 4: case 11: segs.push([T, R]); break;
          case 5: segs.push([L, T], [B, R]); break; case 6: case 9: segs.push([T, B]); break;
          case 7: case 8: segs.push([L, T]); break; case 10: segs.push([T, R], [L, B]); break;
        }
      }
    }
    const key = (p) => `${Math.round(p[0] * 100)},${Math.round(p[1] * 100)}`;
    const adj = new Map();
    segs.forEach((s, i) => s.forEach((p) => { const k = key(p); if (!adj.has(k)) adj.set(k, []); adj.get(k).push(i); }));
    const used = new Uint8Array(segs.length);
    let d = '';
    for (let i = 0; i < segs.length; i++) {
      if (used[i]) continue; used[i] = 1;
      const pts = [segs[i][0], segs[i][1]];
      for (const dir of [1, -1]) {
        let go = true;
        while (go) {
          go = false;
          const end = dir === 1 ? pts[pts.length - 1] : pts[0];
          for (const ci of adj.get(key(end)) || []) {
            if (used[ci]) continue; used[ci] = 1;
            const [a, b] = segs[ci]; const nxt = key(a) === key(end) ? b : a;
            if (dir === 1) pts.push(nxt); else pts.unshift(nxt);
            go = true; break;
          }
        }
      }
      if (pts.length < 5) continue;
      for (let j = 0; j < pts.length; j += 2) {
        const [sx, sy] = gToSvg(pts[j][0], pts[j][1]);
        d += `${j === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`;
      }
    }
    return d;
  }
  const contours = [30, 40, 50, 60, 70, 80, 90, 100].map((lv) => ({ lv, major: lv % 20 === 0, d: contourPath(lv) }));

  // Compute real Telham Hill peak elevation once so profile inset & map label always match
  const profileWps = [[0.4870, 50.9188], [0.4870, 50.9148], [0.4870, 50.9070], [0.5095, 50.9030]];
  const profileSegLen = []; let profileTotLen = 0;
  for (let i = 0; i < profileWps.length - 1; i++) {
    const a = lonLatToWorldPx(...profileWps[i], Z), b = lonLatToWorldPx(...profileWps[i + 1], Z);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); profileSegLen.push(l); profileTotLen += l;
  }
  const profilePts = [];
  for (let i = 0; i <= 80; i++) {
    const dt = (i / 80) * profileTotLen; let acc = 0, si = 0;
    while (si < profileSegLen.length - 1 && acc + profileSegLen[si] < dt) { acc += profileSegLen[si]; si++; }
    const lt = profileSegLen[si] > 0 ? Math.max(0, Math.min(1, (dt - acc) / profileSegLen[si])) : 0;
    const lo = profileWps[si][0] + (profileWps[si + 1][0] - profileWps[si][0]) * lt;
    const la = profileWps[si][1] + (profileWps[si + 1][1] - profileWps[si][1]) * lt;
    const [wx, wy] = lonLatToWorldPx(lo, la, Z);
    profilePts.push({ t: i / 80, e: sampleCrop(wx - mosaic.originWx - cx0, wy - mosaic.originWy - cy0) });
  }
  const profileSenlacPeak = profilePts.slice(8, 28).reduce((b, p) => (p.e > b.e ? p : b), profilePts[16]);
  const profileValleyLow = profilePts.slice(30, 56).reduce((b, p) => (p.e < b.e ? p : b), profilePts[42]);
  const profileTelhamPeak = profilePts.slice(68).reduce((b, p) => (p.e > b.e ? p : b), profilePts[76]);
  const telhamFt = Math.round(profileTelhamPeak.e * 3.28084);

  // Elevation profile inset (real N -> S -> Telham DEM sample!)
  function profileInset(mono) {
    const pts = profilePts;
    const ix = 936, iy = 34, iw = 432, ih = 198;
    const px0 = ix + 52, py0 = iy + 40, pw = iw - 70, ph = ih - 80;
    const toXY = (t, e) => [px0 + t * pw, py0 + ph - ((e - 28) / 100) * ph];
    const lineD = `M ${pts.map((p) => { const [x, y] = toXY(p.t, p.e); return `${x.toFixed(1)},${y.toFixed(1)}`; }).join(' L ')}`;
    const areaD = `${lineD} L ${px0 + pw},${py0 + ph} L ${px0},${py0 + ph} Z`;
    const sp = profileSenlacPeak;
    const vl = profileValleyLow;
    const tp = profileTelhamPeak;
    const [sx, sy] = toXY(sp.t, sp.e), [vx, vy] = toXY(vl.t, vl.e), [tx, ty] = toXY(tp.t, tp.e);
    const ink = mono ? '#111' : '#262018';
    const bCol = mono ? '#111' : '#1e3a8a';
    const rCol = mono ? '#333' : '#9f1239';
    return `
      <g>
        <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="2" fill="rgba(255,254,250,0.97)" stroke="${ink}" stroke-width="1.35"/>
        <text x="${ix + 12}" y="${iy + 21}" style="font-family:Georgia,serif;font-size:12.5px;font-weight:700;fill:${ink};">SLOPE PROFILE (N → S → TELHAM)</text>
        <line x1="${ix + 12}" y1="${iy + 27}" x2="${ix + iw - 12}" y2="${iy + 27}" stroke="${ink}" stroke-width="0.6"/>
        ${[40, 80, 120].map((m) => { const [, gy] = toXY(0, m); return `<line x1="${px0}" y1="${gy.toFixed(1)}" x2="${px0 + pw}" y2="${gy.toFixed(1)}" stroke="#d4d4d8" stroke-width="0.7" stroke-dasharray="3,2"/><text x="${px0 - 6}" y="${(gy + 4).toFixed(1)}" text-anchor="end" style="font-family:'Inter',Arial,sans-serif;font-size:11.5px;font-weight:700;fill:#52525b;">${Math.round(m * 3.28084)}ft</text>`; }).join('')}
        <path d="${areaD}" fill="${mono ? '#e2e2e2' : '#dfd4ba'}"/>
        <path d="${lineD}" fill="none" stroke="${ink}" stroke-width="1.8"/>
        <rect x="${(sx - 10).toFixed(1)}" y="${(sy - 5).toFixed(1)}" width="20" height="5" fill="${bCol}"/>
        <text x="${(sx - 2).toFixed(1)}" y="${(sy - 11).toFixed(1)}" text-anchor="middle" style="font-family:'Inter',Arial,sans-serif;font-size:12px;font-weight:800;fill:${bCol};">Senlac ${Math.round(sp.e * 3.28084)}ft</text>
        <circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="3.5" fill="${rCol}" stroke="#fff" stroke-width="1"/>
        <text x="${vx.toFixed(1)}" y="${(vy + 16).toFixed(1)}" text-anchor="middle" style="font-family:'Inter',Arial,sans-serif;font-size:11.8px;font-weight:800;fill:${rCol};">Valley ${Math.round(vl.e * 3.28084)}ft</text>
        <polygon points="${tx.toFixed(1)},${(ty - 7).toFixed(1)} ${(tx - 5).toFixed(1)},${ty.toFixed(1)} ${(tx + 5).toFixed(1)},${ty.toFixed(1)}" fill="${rCol}"/>
        <text x="${(tx - 6).toFixed(1)}" y="${(ty - 10).toFixed(1)}" text-anchor="end" style="font-family:'Inter',Arial,sans-serif;font-size:12px;font-weight:800;fill:${rCol};">Telham ${telhamFt}ft</text>
        <text x="${ix + iw / 2}" y="${iy + ih - 9}" text-anchor="middle" style="font-family:Georgia,serif;font-size:11.5px;font-style:italic;fill:#52525b;">Real East Sussex DEM · 1:1 horiz. · ×6 vert.</text>
      </g>`;
  }

  const pins = [
    { id: 'senlac_shieldwall', lon: 0.4876, lat: 50.9144 },
    { id: 'marshy_flanks', lon: 0.4755, lat: 50.9095 },
    { id: 'breton_rumour', lon: 0.4806, lat: 50.9096 },
  ];

  function svgFor(mode, isQuiz) {
    const mono = mode === 'mono';
    const ink = mono ? '#111111' : '#262018';
    const saxCol = mono ? '#111111' : '#1e3a8a';
    const norCol = mono ? '#4b5563' : '#9f1239';
    const norStr = mono ? '#000000' : '#4c0519';
    const watCol = mono ? '#52525b' : '#2b6cb0';
    const halo = mono ? '#f0f0f0' : '#f4eedf';

    const swPts = [[0.4810, 50.9162], [0.4846, 50.9154], [0.4876, 50.9144], [0.4910, 50.9136], [0.4936, 50.9129]].map(([lo, la]) => toSvg(lo, la));
    const swD = `M ${swPts[0][0].toFixed(1)},${swPts[0][1].toFixed(1)} Q ${swPts[1][0].toFixed(1)},${swPts[1][1].toFixed(1)} ${swPts[2][0].toFixed(1)},${swPts[2][1].toFixed(1)} T ${swPts[4][0].toFixed(1)},${swPts[4][1].toFixed(1)}`;
    const roadD = `M ` + [[0.476, 50.921], [0.478, 50.920], [0.4865, 50.9155], [0.494, 50.9115], [0.502, 50.907], [0.509, 50.903], [0.518, 50.897]].map(([lo, la]) => toSvg(lo, la).map((v) => v.toFixed(1)).join(',')).join(' L ');
    const [rdLX, rdLY] = toSvg(0.5015, 50.9078);
    const wStr = [[0.4768, 50.9165], [0.4765, 50.9135], [0.4748, 50.9102], [0.4770, 50.9070], [0.4762, 50.9020], [0.4782, 50.8980]].map(([lo, la]) => toSvg(lo, la));
    const eStr = [[0.4945, 50.9125], [0.4922, 50.9095], [0.4916, 50.9074], [0.4936, 50.9045], [0.4968, 50.8995]].map(([lo, la]) => toSvg(lo, la));
    const smoothLine = (pts) => `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)} ` + pts.slice(1).map((p) => `L ${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

    // Cohesive northern Weald woodland belt
    const wealdEdge = [[0.461, 50.9195], [0.470, 50.9205], [0.479, 50.9196], [0.489, 50.9203], [0.499, 50.9195], [0.512, 50.9204], [0.525, 50.9198]].map(([lo, la]) => toSvg(lo, la));
    const wealdD = `M ${PAD_L},${PAD_T} L ${PAD_L + MAP_W},${PAD_T} L ${wealdEdge[wealdEdge.length - 1][0].toFixed(1)},${wealdEdge[wealdEdge.length - 1][1].toFixed(1)} ` + wealdEdge.slice(0, -1).reverse().map((p) => `L ${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + ' Z';

    const [abbX, abbY] = toSvg(0.4876, 50.9144);
    const [brX, brY] = toSvg(0.4806, 50.9096);
    const [noX, noY] = toSvg(0.4860, 50.9082);
    const [ffX, ffY] = toSvg(0.4910, 50.9068);
    const [telX, telY] = toSvg(0.5095, 50.9030);
    // Nudged SOUTH inside the top frame (lat 50.9192 instead of 50.922x edge clip!)
    const [calX, calY] = toSvg(0.4860, 50.9188);
    const [malX, malY] = toSvg(0.4755, 50.9095);
    const sc750 = (750 / mPerCropPx) * (MAP_W / cropW);

    const body = `
      <image href="data:image/png;base64,${mono ? reliefMono : reliefCol}" x="${PAD_L}" y="${PAD_T}" width="${MAP_W}" height="${MAP_H}" preserveAspectRatio="none"/>
      <path d="${wealdD}" fill="url(#pat_weald)" stroke="${mono ? '#6b7280' : '#4f6d43'}" stroke-width="0.8" stroke-dasharray="4,2"/>
      ${contours.map((c) => `<path d="${c.d}" fill="none" stroke="${c.major ? (mono ? '#52525b' : '#63533d') : (mono ? '#8a8a8a' : '#8c7a5f')}" stroke-width="${c.major ? 1.15 : 0.6}" opacity="0.82"/>`).join('')}
      <path d="${roadD}" fill="none" stroke="${mono ? '#3f3f46' : '#574631'}" stroke-width="1.8" stroke-dasharray="6,4" opacity="0.45"/>
      <text x="${rdLX.toFixed(1)}" y="${(rdLY - 9).toFixed(1)}" text-anchor="middle" transform="rotate(31 ${rdLX.toFixed(1)} ${(rdLY - 9).toFixed(1)})" style="font-family:Georgia,serif;font-size:12.5px;font-style:italic;font-weight:700;fill:${mono ? '#3f3f46' : '#574631'};paint-order:stroke fill;stroke:${halo};stroke-width:4px;">London–Hastings Road</text>
      <path d="${smoothLine(wStr)}" fill="none" stroke="${watCol}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="${smoothLine(eStr)}" fill="none" stroke="${watCol}" stroke-width="3.2" stroke-linecap="round"/>

      <!-- Saxon shieldwall crest -->
      <path d="${swD}" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round" opacity="0.82"/>
      <path d="${swD}" fill="none" stroke="${saxCol}" stroke-width="9" stroke-linecap="round"/>

      <!-- Tilted Norman divisions parallel to Senlac crest (-19 deg) -->
      <g transform="translate(${brX.toFixed(1)},${brY.toFixed(1)}) rotate(-19)"><rect x="-34" y="-9" width="68" height="18" rx="2" fill="${norCol}" stroke="${norStr}" stroke-width="1.3"/></g>
      <g transform="translate(${noX.toFixed(1)},${noY.toFixed(1)}) rotate(-19)"><rect x="-40" y="-9" width="80" height="18" rx="2" fill="${norCol}" stroke="${norStr}" stroke-width="1.3"/></g>
      <g transform="translate(${ffX.toFixed(1)},${ffY.toFixed(1)}) rotate(-19)"><rect x="-36" y="-9" width="72" height="18" rx="2" fill="${norCol}" stroke="${norStr}" stroke-width="1.3"/></g>

      ${ospreyArrow(brX + 4, brY - 12, brX + 4, brY - 56, swPts[0][0] + 22, swPts[0][1] + 22, norCol, norStr, 11, 5, 17, 9.5)}
      ${ospreyArrow(noX + 4, noY - 12, noX + 6, noY - 62, abbX, abbY + 22, norCol, norStr, 13, 5.5, 19, 11)}
      ${ospreyArrow(ffX + 4, ffY - 12, ffX + 10, ffY - 54, swPts[4][0] - 12, swPts[4][1] + 20, norCol, norStr, 11, 5, 17, 9.5)}
      ${ospreyArrow(telX - 24, telY - 6, (telX + noX) / 2 + 40, (telY + noY) / 2 + 24, ffX + 62, ffY + 26, mono ? '#6b7280' : '#b45309', norStr, 9, 4.5, 15, 8.5)}

      ${isQuiz ? '' : `
        <text x="${(PAD_L + 30).toFixed(1)}" y="${(PAD_T + 148).toFixed(1)}" style="font-family:Georgia,serif;font-size:16.5px;font-weight:700;font-style:italic;fill:${mono ? '#222' : '#3a4f2f'};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">Anderida Weald (Woodland)</text>
        <text x="${(calX - 18).toFixed(1)}" y="${(calY + 28).toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:16.5px;font-weight:700;fill:${ink};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">Caldbec Hill (Dawn Muster)</text>
        <rect x="${(abbX - 156).toFixed(1)}" y="${(abbY - 56).toFixed(1)}" width="312" height="25" rx="3" fill="${mono ? '#ffffff' : '#f4eedf'}" opacity="0.92" stroke="${mono ? '#d4d4d8' : '#d6c8ac'}" stroke-width="0.8"/>
        <text x="${abbX.toFixed(1)}" y="${(abbY - 38).toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:17.5px;font-weight:700;fill:${saxCol};">Housecarl Shieldwall · Senlac Ridge</text>
        <text x="${(malX - 18).toFixed(1)}" y="${(malY + 4).toFixed(1)}" text-anchor="end" style="font-family:'Inter',Arial,sans-serif;font-size:14.5px;font-weight:800;fill:${watCol};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">Marshy Stream</text>
        <text x="${(brX - 4).toFixed(1)}" y="${(brY + 34).toFixed(1)}" text-anchor="end" style="font-family:'Inter',Arial,sans-serif;font-size:14.5px;font-weight:800;fill:${norStr};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">Bretons</text>
        <text x="${(noX).toFixed(1)}" y="${(noY + 36).toFixed(1)}" text-anchor="middle" style="font-family:'Inter',Arial,sans-serif;font-size:15px;font-weight:800;fill:${norStr};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">Normans (William)</text>
        <text x="${(ffX + 42).toFixed(1)}" y="${(ffY + 8).toFixed(1)}" text-anchor="start" style="font-family:'Inter',Arial,sans-serif;font-size:14.5px;font-weight:800;fill:${norStr};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">Franco-Flemings</text>
        <text x="${(telX - 8).toFixed(1)}" y="${(telY + 34).toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:17px;font-weight:700;fill:${norStr};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">Telham Hill (${telhamFt} ft)</text>
        <text x="${(telX - 8).toFixed(1)}" y="${(telY + 53).toFixed(1)}" text-anchor="middle" style="font-family:'Inter',Arial,sans-serif;font-size:13px;font-weight:700;fill:#27272a;paint-order:stroke fill;stroke:${halo};stroke-width:4.5px;">Dawn march from Hastings</text>
        ${pinBadge(abbX, abbY, '1', saxCol, 12.5)}
        ${pinBadge(malX, malY - 2, '2', watCol, 12.5)}
        ${pinBadge(brX - 18, brY - 2, '3', norStr, 12.5)}
      `}

      ${titleCartouche({
        x: 34, y: 34, w: 500, h: 78,
        kicker: isQuiz ? 'AQA 2027 · SITE QUIZ MODE' : 'PHASE 2 · 14 OCT 1066 · MORNING',
        title: 'Senlac Ridge & Shieldwall',
        sub: isQuiz ? 'Identify Stops 1, 2 & 3 on the ridge plan' : 'High ground, flanking bogs & uphill assault',
        mono,
      })}

      ${profileInset(mono)}
      ${scaleBarSvg(56, H - 92, sc750, 3, ['0', '250', '500', '750 m'], 'TRUE GROUND SCALE (METRES)', mono)}
      ${compassRoseSvg(W - 68, H - 72, 22, mono)}
    `;
    // Pass landPathD covering full frame so no clipping drops relief!
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
  <defs>
    <clipPath id="has2_clip_${mode}"><rect x="${PAD_L}" y="${PAD_T}" width="${MAP_W}" height="${MAP_H}"/></clipPath>
    ${seaWavePatterns(mono)}
  </defs>
  <rect width="${W}" height="${H}" fill="${mono ? '#fafafa' : '#f4eedf'}"/>
  ${engravedNeatline(PAD_L, PAD_T, MAP_W, MAP_H, mono)}
  <g clip-path="url(#has2_clip_${mode})">${body}</g>
  <text x="${W - PAD_R - 4}" y="${H - 4}" text-anchor="end" style="font-family:'Inter',Arial,sans-serif;font-size:10px;fill:#52525b;">HistoryStep · Real-DEM Engraved Atlas (SRTM/Copernicus &amp; OS Terrain 50)</text>
</svg>`;
  }

  const base = path.join(OUT_HASTINGS, 'hastings_phase2_senlac_shieldwall');
  fs.writeFileSync(`${base}.svg`, svgFor('colour', false));
  fs.writeFileSync(`${base}_quiz.svg`, svgFor('colour', true));
  fs.writeFileSync(`${base}_mono.svg`, svgFor('mono', false));
  await renderSvgToPngAndWebp(browser, `${base}.svg`, path.join(RENDER_DIR, 'hastings_p2_col.png'), `${base}.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_quiz.svg`, path.join(RENDER_DIR, 'hastings_p2_quiz.png'), `${base}_quiz.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_mono.svg`, path.join(RENDER_DIR, 'hastings_p2_mono.png'), null);
  return pins.map((p) => { const [px, py] = toSvg(p.lon, p.lat); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; });
}

// =========================================================================
// 3. HASTINGS PHASE 3 — FEIGNED RETREATS & MARCH TO CORONATION (Oct–Dec 1066)
// =========================================================================
async function buildHastingsPhase3(browser) {
  const proj = makeMercProj(-2.05, 50.52, 1.95, 52.12);
  const landD = cleanPath(d3Geo.geoPath(proj)(land10m), 0.7);
  const mosaic = await loadDemMosaicForBbox({ z: 7, lonMin: -3.2, latMin: 49.8, lonMax: 3.6, latMax: 53.0, smoothPasses: 2 });
  const reliefCol = await renderProjectedReliefBase64({ mosaic, proj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 900, outH: 530, mode: 'colour', zFactor: 6.5, refLat: 51.3 });
  const reliefMono = await renderProjectedReliefBase64({ mosaic, proj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 900, outH: 530, mode: 'mono', zFactor: 5.5, refLat: 51.3 });

  const pins = [
    { id: 'feigned_retreats', lon: 0.45, lat: 50.86 },
    { id: 'battle_abbey_altar', lon: 0.49, lat: 50.93 },
    { id: 'berkhamsted_coronation', lon: -0.56, lat: 51.76 },
  ];

  function svgFor(mode, isQuiz) {
    const mono = mode === 'mono';
    const norCol = mono ? '#111111' : '#9f1239';
    const winCol = mono ? '#52525b' : '#047857';
    const corCol = mono ? '#000000' : '#1e3a8a';
    const halo = mono ? '#f8f8f8' : '#f4eedf';
    const pathFn = d3Geo.geoPath(proj);
    const marchD = cleanPath(pathFn({
      type: 'LineString',
      coordinates: [[0.49, 50.92], [0.94, 50.99], [1.31, 51.13], [1.08, 51.28], [0.40, 51.39], [-0.09, 51.49], [-0.58, 51.24], [-1.12, 51.60], [-0.90, 51.72], [-0.56, 51.76], [-0.13, 51.50]],
    }));
    const winD = cleanPath(pathFn({ type: 'LineString', coordinates: [[-0.58, 51.24], [-1.31, 51.06]] }));
    const sc50 = geoMilesToPx(proj, -0.5, 51.0, 50);

    const pt = (lo, la) => proj([lo, la]);
    const [doX, doY] = pt(1.31, 51.13), [caX, caY] = pt(1.08, 51.28), [soX, soY] = pt(-0.09, 51.49);
    const [waX, waY] = pt(-1.12, 51.60), [wiX, wiY] = pt(-1.31, 51.06), [beX, beY] = pt(-0.56, 51.76);
    const [weX, weY] = pt(-0.13, 51.50), [seX, seY] = pt(0.49, 50.92), [chX, chY] = pt(-0.1, 50.70);

    // Compact Malfosse / Feigned Retreat tactical inset (upper-right open North Sea, below compass rose!)
    const ix = 956, iy = 128, iw = 406, ih = 222;
    const inset = `
      <g>
        <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="2" fill="rgba(255,254,250,0.97)" stroke="${mono ? '#111' : '#262018'}" stroke-width="1.4"/>
        <text x="${ix + 14}" y="${iy + 24}" style="font-family:Georgia,serif;font-size:13.5px;font-weight:700;fill:#111;">TACTICAL INSET · FEIGNED RETREAT</text>
        <line x1="${ix + 14}" y1="${iy + 31}" x2="${ix + iw - 14}" y2="${iy + 31}" stroke="#333" stroke-width="0.6"/>
        <rect x="${ix + 68}" y="${iy + 52}" width="268" height="15" rx="2" fill="${corCol}"/>
        <text x="${ix + 202}" y="${iy + 46}" text-anchor="middle" style="font-family:'Inter',Arial,sans-serif;font-size:12.5px;font-weight:800;fill:${corCol};">Senlac Shieldwall Crest</text>
        ${ospreyArrow(ix + 138, iy + 72, ix + 130, iy + 114, ix + 106, iy + 144, mono ? '#52525b' : '#b45309', '#111', 9, 4, 14, 8)}
        ${ospreyArrow(ix + 256, iy + 150, ix + 274, iy + 112, ix + 264, iy + 74, norCol, '#111', 11, 4.5, 16, 9)}
        <text x="${ix + 110}" y="${iy + 168}" text-anchor="middle" style="font-family:'Inter',Arial,sans-serif;font-size:12px;font-weight:800;fill:#111;">1. Fyrd chases downhill</text>
        <text x="${ix + 284}" y="${iy + 168}" text-anchor="middle" style="font-family:'Inter',Arial,sans-serif;font-size:12px;font-weight:800;fill:${norCol};">2. Cavalry wheels &amp; cuts</text>
        <text x="${ix + iw / 2}" y="${iy + 202}" text-anchor="middle" style="font-family:Georgia,serif;font-size:12.2px;font-style:italic;fill:#3f3f46;">Combined arms broke the wall; Harold fell late afternoon.</text>
      </g>`;

    const marchChev = (p1, p2) => {
      const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
      const ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * 180 / Math.PI;
      return `<g transform="translate(${mx.toFixed(1)},${my.toFixed(1)}) rotate(${ang.toFixed(1)})"><polygon points="8,0 -6,-6 -3,0 -6,6" fill="${norCol}" stroke="#ffffff" stroke-width="1.4"/></g>`;
    };
    const body = `
      ${renderRegionalGraticule({ proj, lons: [-2, -1, 0, 1], lats: [51, 52], mono })}
      <path d="${winD}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
      <path d="${winD}" fill="none" stroke="${winCol}" stroke-width="3.2" stroke-dasharray="8,5" stroke-linecap="round"/>
      <path d="${marchD}" fill="none" stroke="#fff" stroke-width="7.5" stroke-linecap="round"/>
      <path d="${marchD}" fill="none" stroke="${norCol}" stroke-width="4.2" stroke-linecap="round"/>
      ${marchChev(pt(-0.58, 51.24), pt(-1.12, 51.60))}
      ${marchChev(pt(-0.90, 51.72), pt(-0.56, 51.76))}

      <text x="${chX.toFixed(1)}" y="${chY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:18px;font-style:italic;letter-spacing:2.4px;fill:${mono ? '#3f3f46' : '#2a5875'};">English Channel</text>

      ${isQuiz ? '' : `
        ${cityMark(doX, doY, 'Dover (Fort)', { dx: 12, dy: 5, anchor: 'start', color: norCol, halo })}
        ${cityMark(caX, caY, 'Canterbury', { dx: 12, dy: -10, anchor: 'start', color: '#111', halo })}
        ${cityMark(soX, soY, 'Southwark', { dx: -20, dy: -4, anchor: 'end', color: norCol, halo, sub: 'burned', subDy: 15 })}
        ${cityMark(waX, waY, 'Wallingford', { dx: -14, dy: 4, anchor: 'end', color: norCol, halo, sub: 'Thames crossing', subDy: 17 })}
        ${cityMark(wiX, wiY, 'Winchester', { dx: -14, dy: 6, anchor: 'end', color: winCol, halo, sub: 'royal treasury', subDy: 17 })}
        ${cityMark(beX, beY, 'Berkhamsted', { dx: 16, dy: -10, anchor: 'start', color: winCol, halo, sub: 'surrender', subDy: 17 })}
        ${cityMark(weX, weY, 'Westminster', { dx: 18, dy: -20, anchor: 'start', color: corCol, halo, sub: 'crowned 25 Dec', subDy: 16 })}
        ${cityMark(seX, seY, 'Battle / Senlac', { dx: -22, dy: -16, anchor: 'end', color: mono ? '#000' : '#b45309', halo, sub: 'Abbey altar (trad.)', subDy: 17 })}
        ${pinBadge(seX - 18, seY + 26, '1', norCol, 12.5)}
        ${pinBadge(seX + 8, seY - 8, '2', mono ? '#333' : '#b45309', 12.5)}
        ${pinBadge(beX, beY + 14, '3', winCol, 12.5)}
      `}
      ${isQuiz ? `
        ${cityMark(doX, doY, 'Dover', { dx: 12, dy: 5, anchor: 'start', color: norCol, halo })}
        ${cityMark(waX, waY, 'Wallingford', { dx: -14, dy: 4, anchor: 'end', color: norCol, halo })}
        ${cityMark(weX, weY, 'Westminster', { dx: 16, dy: -10, anchor: 'start', color: corCol, halo })}
      ` : ''}

      ${titleCartouche({
        x: 34, y: 34, w: 500, h: 78,
        kicker: isQuiz ? 'AQA 2027 · SITE QUIZ MODE' : 'PHASE 3 · OCT – DEC 1066',
        title: 'Victory & March to Coronation',
        sub: isQuiz ? 'Identify Stops 1, 2 & 3 on the campaign' : 'Dover, Winchester, Wallingford & Westminster',
        mono,
      })}
      ${inset}
      ${scaleBarSvg(790, H - 92, sc50, 2, ['0', '25', '50 mi'], 'TRUE GROUND SCALE', mono)}
      ${compassRoseSvg(W - 68, 76, 22, mono)}
    `;
    return wrapAtlasSvg({ clipId: `has3_${mode}_${isQuiz ? 'q' : 'm'}`, mono, reliefB64: mono ? reliefMono : reliefCol, landPathD: landD, body });
  }

  const base = path.join(OUT_HASTINGS, 'hastings_phase3_feigned_retreat_victory');
  fs.writeFileSync(`${base}.svg`, svgFor('colour', false));
  fs.writeFileSync(`${base}_quiz.svg`, svgFor('colour', true));
  fs.writeFileSync(`${base}_mono.svg`, svgFor('mono', false));
  await renderSvgToPngAndWebp(browser, `${base}.svg`, path.join(RENDER_DIR, 'hastings_p3_col.png'), `${base}.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_quiz.svg`, path.join(RENDER_DIR, 'hastings_p3_quiz.png'), `${base}_quiz.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_mono.svg`, path.join(RENDER_DIR, 'hastings_p3_mono.png'), null);
  return pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; });
}

// =========================================================================
// 4. ARMADA PHASE 1 — CHANNEL APPROACH & 7-MILE CRESCENT (29 Jul–4 Aug 1588)
// =========================================================================
async function buildArmadaPhase1(browser) {
  const proj = makeMercProj(-10.5, 42.2, 2.2, 52.0);
  const landD = cleanPath(d3Geo.geoPath(proj)(land10m), 0.7);
  const mosaic = await loadDemMosaicForBbox({ z: 5, lonMin: -14.0, latMin: 39.5, lonMax: 7.0, latMax: 54.5, smoothPasses: 2 });
  const reliefCol = await renderProjectedReliefBase64({ mosaic, proj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 900, outH: 530, mode: 'colour', zFactor: 6.5, refLat: 47.0 });
  const reliefMono = await renderProjectedReliefBase64({ mosaic, proj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 900, outH: 530, mode: 'mono', zFactor: 5.5, refLat: 47.0 });

  const pins = [
    { id: 'plymouth_breakout', lon: -4.14, lat: 50.32 },
    { id: 'crescent_formation', lon: -3.25, lat: 49.95 },
    { id: 'isle_of_wight', lon: -1.30, lat: 50.56 },
  ];

  function svgFor(mode, isQuiz) {
    const mono = mode === 'mono';
    const spCol = mono ? '#111111' : '#9f1239';
    const enCol = mono ? '#52525b' : '#1e3a8a';
    const halo = mono ? '#f8f8f8' : '#f4eedf';
    const seaHalo = mono ? '#f3f4f6' : '#cfe2ec';
    const pathFn = d3Geo.geoPath(proj);
    const armadaD = cleanPath(pathFn({
      type: 'LineString',
      coordinates: [[-8.41, 43.37], [-6.8, 46.8], [-5.20, 49.96], [-4.14, 50.24], [-2.45, 50.45], [-1.30, 50.52], [0.8, 50.8], [1.85, 50.98]],
    }));
    const sc150 = geoMilesToPx(proj, -4.0, 47.0, 150);
    const pt = (lo, la) => proj([lo, la]);
    const [coX, coY] = pt(-8.41, 43.37), [liX, liY] = pt(-5.20, 49.96), [plX, plY] = pt(-4.14, 50.32);
    const [poX, poY] = pt(-2.45, 50.52), [iwX, iwY] = pt(-1.30, 50.56), [crX, crY] = pt(-3.25, 49.95);
    const [spX, spY] = pt(-4.2, 42.9), [frX, frY] = pt(0.2, 47.4), [enX, enY] = pt(-2.0, 51.35);
    const [biX, biY] = pt(-4.9, 45.6);

    // 7-Mile Crescent Formation tactical inset (open Atlantic left!)
    const ix = 34, iy = 148, iw = 382, ih = 216;
    const inset = `
      <g>
        <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="2" fill="rgba(255,254,250,0.97)" stroke="${mono ? '#111' : '#262018'}" stroke-width="1.35"/>
        <text x="${ix + 14}" y="${iy + 24}" style="font-family:Georgia,serif;font-size:13.5px;font-weight:700;fill:#111;">TACTICAL INSET · 7-MILE CRESCENT</text>
        <line x1="${ix + 14}" y1="${iy + 31}" x2="${ix + iw - 14}" y2="${iy + 31}" stroke="#333" stroke-width="0.6"/>
        <!-- Outer Spanish fighting crescent -->
        <path d="M ${ix + 185},${iy + 58} C ${ix + 310},${iy + 78} ${ix + 310},${iy + 150} ${ix + 185},${iy + 170}" fill="none" stroke="${spCol}" stroke-width="12" stroke-linecap="round"/>
        <!-- Inner supply hulks -->
        <circle cx="${ix + 225}" cy="${iy + 100}" r="7" fill="${mono ? '#9ca3af' : '#d97706'}" stroke="#111" stroke-width="1"/>
        <circle cx="${ix + 242}" cy="${iy + 118}" r="7" fill="${mono ? '#9ca3af' : '#d97706'}" stroke="#111" stroke-width="1"/>
        <circle cx="${ix + 224}" cy="${iy + 132}" r="7" fill="${mono ? '#9ca3af' : '#d97706'}" stroke="#111" stroke-width="1"/>
        <!-- Windward English ships holding weather gauge -->
        ${ospreyArrow(ix + 54, iy + 114, ix + 98, iy + 96, ix + 152, iy + 92, enCol, '#111', 9, 4, 14, 8)}
        ${ospreyArrow(ix + 54, iy + 138, ix + 98, iy + 144, ix + 154, iy + 146, enCol, '#111', 9, 4, 14, 8)}
        <text x="${ix + 20}" y="${iy + 52}" style="font-family:'Inter',Arial,sans-serif;font-size:12.5px;font-weight:800;fill:${enCol};">SW Wind &amp; Weather Gauge ↗</text>
        <text x="${ix + 236}" y="${iy + 195}" text-anchor="middle" style="font-family:'Inter',Arial,sans-serif;font-size:12px;font-weight:700;fill:#27272a;">Outer galleons shield inner hulks</text>
      </g>`;

    const body = `
      ${renderRegionalGraticule({ proj, lons: [-10, -8, -6, -4, -2, 0, 2], lats: [44, 46, 48, 50], mono })}
      <path d="${armadaD}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
      <path d="${armadaD}" fill="none" stroke="${spCol}" stroke-width="4.4" stroke-linecap="round"/>
      ${ospreyArrow(plX - 18, plY + 12, crX - 24, crY + 26, crX + 18, crY + 12, enCol, '#111', 8, 4, 13, 7.5)}

      <text x="${spX.toFixed(1)}" y="${spY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:20px;font-weight:700;letter-spacing:2.4px;fill:${mono ? '#222' : '#3a3022'};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">SPAIN</text>
      <text x="${frX.toFixed(1)}" y="${frY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:20px;font-weight:700;letter-spacing:2.4px;fill:${mono ? '#222' : '#3a3022'};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">FRANCE</text>
      <text x="${enX.toFixed(1)}" y="${enY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:19px;font-weight:700;letter-spacing:2px;fill:${mono ? '#222' : '#3a3022'};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">ENGLAND</text>
      <text x="${biX.toFixed(1)}" y="${biY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:18px;font-style:italic;letter-spacing:1.8px;fill:${mono ? '#3f3f46' : '#2a5875'};paint-order:stroke fill;stroke:${seaHalo};stroke-width:4px;">Bay of Biscay</text>

      ${isQuiz ? '' : `
        ${cityMark(coX, coY, 'Corunna', { dx: 12, dy: 6, anchor: 'start', color: spCol, halo, sub: '22 Jul · ~130 ships', subDy: 17 })}
        ${cityMark(liX, liY, 'Lizard Pt', { dx: -16, dy: -6, anchor: 'end', color: spCol, halo, sub: '29 Jul sighted', subDy: 17 })}
        ${cityMark(plX, plY, 'Plymouth', { dx: -18, dy: -26, anchor: 'end', color: enCol, halo, sub: '30 Jul breakout', subDy: 16 })}
        ${cityMark(poX, poY, 'Portland Bill', { dx: -10, dy: -42, anchor: 'middle', color: enCol, halo, sub: '2 Aug', subDy: 16 })}
        ${cityMark(iwX, iwY, 'Isle of Wight', { dx: 10, dy: -46, anchor: 'start', color: enCol, halo, sub: '3–4 Aug repulse', subDy: 16 })}
        ${pinBadge(plX, plY + 4, '1', enCol, 12.5)}
        ${pinBadge(crX, crY + 4, '2', spCol, 12.5)}
        ${pinBadge(iwX, iwY + 4, '3', enCol, 12.5)}
      `}

      ${titleCartouche({
        x: 34, y: 34, w: 492, h: 78,
        kicker: isQuiz ? 'AQA 2027 · SITE QUIZ MODE' : 'PHASE 1 · 29 JUL – 4 AUG 1588 (NS)',
        title: 'Channel Approach & Crescent',
        sub: isQuiz ? 'Identify Stops 1, 2 & 3 on the Channel' : 'Corunna to Isle of Wight · weather gauge',
        mono,
      })}
      ${inset}
      ${scaleBarSvg(44, H - 92, sc150, 3, ['0', '50', '100', '150 mi'], 'TRUE GROUND SCALE', mono)}
      ${compassRoseSvg(W - 68, 76, 22, mono)}
    `;
    return wrapAtlasSvg({ clipId: `arm1_${mode}_${isQuiz ? 'q' : 'm'}`, mono, reliefB64: mono ? reliefMono : reliefCol, landPathD: landD, body });
  }

  const base = path.join(OUT_ARMADA, 'armada_phase1_channel_crescent');
  fs.writeFileSync(`${base}.svg`, svgFor('colour', false));
  fs.writeFileSync(`${base}_quiz.svg`, svgFor('colour', true));
  fs.writeFileSync(`${base}_mono.svg`, svgFor('mono', false));
  await renderSvgToPngAndWebp(browser, `${base}.svg`, path.join(RENDER_DIR, 'armada_p1_col.png'), `${base}.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_quiz.svg`, path.join(RENDER_DIR, 'armada_p1_quiz.png'), `${base}_quiz.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_mono.svg`, path.join(RENDER_DIR, 'armada_p1_mono.png'), null);
  return pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; });
}

// =========================================================================
// 5. ARMADA PHASE 2 — CALAIS FIRESHIPS & FLEMISH SHOALS (6–8 Aug 1588)
// =========================================================================
async function buildArmadaPhase2(browser) {
  const proj = makeMercProj(0.55, 50.65, 3.65, 51.72);
  const landD = cleanPath(d3Geo.geoPath(proj)(land10m), 0.7);
  const mosaic = await loadDemMosaicForBbox({ z: 8, lonMin: 0.2, latMin: 50.4, lonMax: 4.0, latMax: 52.0, smoothPasses: 2 });
  const reliefCol = await renderProjectedReliefBase64({ mosaic, proj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 900, outH: 530, mode: 'colour', zFactor: 8.0, refLat: 51.1 });
  const reliefMono = await renderProjectedReliefBase64({ mosaic, proj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 900, outH: 530, mode: 'mono', zFactor: 6.5, refLat: 51.1 });

  const pins = [
    { id: 'calais_fireships', lon: 1.85, lat: 50.98 },
    { id: 'dutch_blockade', lon: 2.52, lat: 51.12 },
  ];

  function svgFor(mode, isQuiz) {
    const mono = mode === 'mono';
    const spCol = mono ? '#111111' : '#9f1239';
    const enCol = mono ? '#52525b' : '#1e3a8a';
    const duCol = mono ? '#374151' : '#b45309';
    const halo = mono ? '#f8f8f8' : '#f4eedf';
    const seaHalo = mono ? '#f3f4f6' : '#cfe2ec';
    const pt = (lo, la) => proj([lo, la]);
    const pathFn = d3Geo.geoPath(proj);
    const shoalsPoly = {
      type: 'Polygon',
      coordinates: [[[1.96, 51.05], [2.25, 51.24], [2.98, 51.42], [3.12, 51.28], [2.72, 51.08], [2.36, 51.01], [1.96, 51.05]]],
    };
    const shoalsD = cleanPath(pathFn(shoalsPoly));
    const fireshipArrow = [pt(1.52, 51.02), pt(1.85, 50.99)];
    const scatterArrow = [pt(1.90, 50.99), pt(2.15, 51.12)];
    const sc20 = geoMilesToPx(proj, 1.5, 51.0, 20);
    const [calX, calY] = pt(1.85, 50.96), [grX, grY] = pt(2.13, 51.00), [duX, duY] = pt(2.38, 51.04);
    const [niX, niY] = pt(2.75, 51.13), [doX, doY] = pt(1.31, 51.13), [keX, keY] = pt(0.95, 51.15);
    const [flX, flY] = pt(2.90, 50.85), [stX, stY] = pt(1.98, 51.40);

    // Flemish Shoals Cross-Section Inset (top-left open Strait!)
    const ix = 34, iy = 148, iw = 420, ih = 200;
    const inset = `
      <g>
        <rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="2" fill="rgba(255,254,250,0.97)" stroke="${mono ? '#111' : '#262018'}" stroke-width="1.35"/>
        <text x="${ix + 14}" y="${iy + 24}" style="font-family:Georgia,serif;font-size:13.2px;font-weight:700;fill:#111;">FLEMISH SHOALS · DRAFT CROSS-SECTION</text>
        <line x1="${ix + 14}" y1="${iy + 31}" x2="${ix + iw - 14}" y2="${iy + 31}" stroke="#333" stroke-width="0.6"/>
        <!-- Waterline -->
        <rect x="${ix + 22}" y="${iy + 78}" width="${iw - 44}" height="74" fill="${mono ? '#eceef1' : '#cfe2ec'}"/>
        <line x1="${ix + 22}" y1="${iy + 78}" x2="${ix + iw - 22}" y2="${iy + 78}" stroke="#111" stroke-width="1.2"/>
        <!-- Rising sandbank -->
        <path d="M ${ix + 22},${iy + 152} L ${ix + 22},${iy + 142} Q ${ix + 170},${iy + 142} ${ix + 240},${iy + 106} L ${ix + iw - 22},${iy + 102} L ${ix + iw - 22},${iy + 152} Z" fill="url(#pat_shoals)" stroke="#111" stroke-width="1"/>
        <!-- Deep-draft Spanish galleon (grounded risk!) -->
        <path d="M ${ix + 58},${iy + 78} L ${ix + 132},${iy + 78} L ${ix + 118},${iy + 116} L ${ix + 70},${iy + 116} Z" fill="${spCol}"/>
        <rect x="${ix + 92}" y="${iy + 46}" width="5" height="32" fill="${spCol}"/>
        <text x="${ix + 95}" y="${iy + 131}" text-anchor="middle" style="font-family:'Inter',Arial,sans-serif;font-size:12px;font-weight:800;fill:${spCol};paint-order:stroke fill;stroke:#fff;stroke-width:4.5px;">Galleon (deep draft)</text>
        <!-- Shallow-draft Dutch flyboat -->
        <path d="M ${ix + 258},${iy + 78} L ${ix + 332},${iy + 78} L ${ix + 322},${iy + 94} L ${ix + 266},${iy + 94} Z" fill="${duCol}"/>
        <rect x="${ix + 292}" y="${iy + 52}" width="4" height="26" fill="${duCol}"/>
        <text x="${ix + 295}" y="${iy + 122}" text-anchor="middle" style="font-family:'Inter',Arial,sans-serif;font-size:12px;font-weight:800;fill:${duCol};paint-order:stroke fill;stroke:#fff;stroke-width:4.5px;">Dutch flyboat (shallow)</text>
        <text x="${ix + iw / 2}" y="${iy + 180}" text-anchor="middle" style="font-family:Georgia,serif;font-size:12px;font-style:italic;fill:#3f3f46;">No deep-water port: Parma’s barges trapped ashore.</text>
      </g>`;

    const seaBody = `<path d="${shoalsD}" fill="url(#pat_shoals)" stroke="${duCol}" stroke-width="1.3" stroke-dasharray="6,4"/>`;
    const body = `
      ${renderRegionalGraticule({ proj, lons: [1, 2, 3], lats: [51, 51.5], mono })}
      ${ospreyArrow(fireshipArrow[0][0], fireshipArrow[0][1], (fireshipArrow[0][0] + fireshipArrow[1][0]) / 2, fireshipArrow[0][1] - 18, fireshipArrow[1][0] - 8, fireshipArrow[1][1] - 2, mono ? '#111' : '#ea580c', '#111', 12, 5, 17, 10)}
      ${ospreyArrow(scatterArrow[0][0] + 6, scatterArrow[0][1] - 6, scatterArrow[0][0] + 55, scatterArrow[0][1] - 48, scatterArrow[1][0] + 24, scatterArrow[1][1] - 58, spCol, '#111', 11, 4.5, 16, 9.5)}

      <text x="${keX.toFixed(1)}" y="${keY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:20px;font-weight:700;letter-spacing:2.2px;fill:${mono ? '#222' : '#3a3022'};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">KENT</text>
      <text x="${flX.toFixed(1)}" y="${flY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:18px;font-weight:700;letter-spacing:1.8px;fill:${mono ? '#222' : '#3a3022'};paint-order:stroke fill;stroke:${halo};stroke-width:5px;">SPANISH FLANDERS</text>
      <text x="${stX.toFixed(1)}" y="${stY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:19px;font-style:italic;letter-spacing:2px;fill:${mono ? '#3f3f46' : '#2a5875'};paint-order:stroke fill;stroke:${seaHalo};stroke-width:4px;">Strait of Dover</text>

      ${isQuiz ? '' : `
        ${cityMark(doX, doY, 'Dover', { dx: -14, dy: -6, anchor: 'end', color: enCol, halo })}
        <text x="${(calX - 18).toFixed(1)}" y="${(calY + 42).toFixed(1)}" text-anchor="end" style="font-family:Georgia,serif;font-size:16.5px;font-weight:700;fill:${spCol};paint-order:stroke fill;stroke:${halo};stroke-width:5px;stroke-linejoin:round;">Calais Roads</text>
        <text x="${(calX - 18).toFixed(1)}" y="${(calY + 60).toFixed(1)}" text-anchor="end" style="font-family:'Inter',Arial,sans-serif;font-size:13.2px;font-weight:600;fill:#27272a;paint-order:stroke fill;stroke:${halo};stroke-width:4.5px;stroke-linejoin:round;">8 fireships · 7–8 Aug</text>
        ${cityMark(grX, grY, 'Gravelines', { dx: 12, dy: 26, anchor: 'start', color: enCol, halo, sub: '8 Aug broadsides', subDy: 17 })}
        ${cityMark(duX, duY, 'Dunkirk', { dx: 14, dy: 4, anchor: 'start', color: duCol, halo, sub: 'Parma trapped (~17,000)', subDy: 17 })}
        ${cityMark(niX, niY, 'Nieuport', { dx: 12, dy: 6, anchor: 'start', color: duCol, halo, sub: 'Sea Beggars blockade', subDy: 17 })}
        ${pinBadge(calX, calY - 6, '1', mono ? '#000' : '#ea580c', 12.5)}
        ${pinBadge(pt(2.52, 51.18)[0], pt(2.52, 51.18)[1], '2', duCol, 12.5)}
      `}

      ${titleCartouche({
        x: 34, y: 34, w: 500, h: 78,
        kicker: isQuiz ? 'AQA 2027 · SITE QUIZ MODE' : 'PHASE 2 · 6 – 8 AUG 1588 (NS)',
        title: 'Calais Fireships & Blockade',
        sub: isQuiz ? 'Identify Stops 1 & 2 off Flanders' : 'No deep-water port · crescent shattered',
        mono,
      })}
      ${inset}
      ${scaleBarSvg(44, H - 92, sc20, 2, ['0', '10', '20 mi'], 'TRUE GROUND SCALE', mono)}
      ${compassRoseSvg(W - 68, 76, 22, mono)}
    `;
    return wrapAtlasSvg({ clipId: `arm2_${mode}_${isQuiz ? 'q' : 'm'}`, mono, reliefB64: mono ? reliefMono : reliefCol, landPathD: landD, seaBody, body });
  }

  const base = path.join(OUT_ARMADA, 'armada_phase2_calais_fireships');
  fs.writeFileSync(`${base}.svg`, svgFor('colour', false));
  fs.writeFileSync(`${base}_quiz.svg`, svgFor('colour', true));
  fs.writeFileSync(`${base}_mono.svg`, svgFor('mono', false));
  await renderSvgToPngAndWebp(browser, `${base}.svg`, path.join(RENDER_DIR, 'armada_p2_col.png'), `${base}.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_quiz.svg`, path.join(RENDER_DIR, 'armada_p2_quiz.png'), `${base}_quiz.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_mono.svg`, path.join(RENDER_DIR, 'armada_p2_mono.png'), null);
  return pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; });
}

// =========================================================================
// 6. ARMADA PHASE 3 — GRAVELINES, PROTESTANT WIND & WRECKS (Aug–Sept 1588)
// =========================================================================
async function buildArmadaPhase3(browser) {
  const proj = makeMercProj(-14.0, 41.8, 6.2, 60.5);
  const landD = cleanPath(d3Geo.geoPath(proj)(land10m), 0.7);
  const mosaic = await loadDemMosaicForBbox({ z: 5, lonMin: -18.5, latMin: 39.0, lonMax: 16.5, latMax: 63.0, smoothPasses: 2 });
  const reliefCol = await renderProjectedReliefBase64({ mosaic, proj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 900, outH: 530, mode: 'colour', zFactor: 7.0, refLat: 53.0 });
  const reliefMono = await renderProjectedReliefBase64({ mosaic, proj, boxX: PAD_L, boxY: PAD_T, boxW: MAP_W, boxH: MAP_H, outW: 900, outH: 530, mode: 'mono', zFactor: 5.8, refLat: 53.0 });

  const pins = [
    { id: 'gravelines_broadsides', lon: 2.13, lat: 51.00 },
    { id: 'tilbury_militia', lon: 0.37, lat: 51.46 },
    { id: 'irish_storm_wrecks', lon: -9.55, lat: 54.05 },
  ];

  const wrecks = [[-1.65, 59.54], [-6.25, 56.85], [-6.5, 55.25], [-8.4, 55.22], [-9.95, 54.22], [-10.05, 53.6], [-9.55, 52.85], [-10.35, 52.12]];

  function svgFor(mode, isQuiz) {
    const mono = mode === 'mono';
    const spCol = mono ? '#111111' : '#9f1239';
    const enCol = mono ? '#52525b' : '#1e3a8a';
    const wrCol = mono ? '#000000' : '#b45309';
    const halo = mono ? '#f8f8f8' : '#f4eedf';
    const seaHalo = mono ? '#f3f4f6' : '#cfe2ec';
    const pathFn = d3Geo.geoPath(proj);
    const pt = (lo, la) => proj([lo, la]);
    const retreatD = cleanPath(pathFn({
      type: 'LineString',
      coordinates: [[2.13, 51.00], [2.25, 53.0], [1.9, 55.2], [0.8, 57.6], [-0.4, 59.1], [-1.75, 59.75], [-3.8, 59.85], [-6.4, 59.35], [-9.2, 58.2], [-11.3, 56.4], [-12.0, 54.0], [-11.8, 51.8], [-10.4, 49.0], [-8.8, 46.4], [-6.4, 44.3], [-3.80, 43.46]],
    }));
    const sc200 = geoMilesToPx(proj, -4.0, 52.0, 200);
    const wreckMarks = wrecks.map(([lo, la]) => {
      const [wx, wy] = pt(lo, la);
      return `<g transform="translate(${wx.toFixed(1)},${wy.toFixed(1)})"><circle r="6.8" fill="#fff" stroke="${wrCol}" stroke-width="1.4"/><line x1="-4" y1="-4" x2="4" y2="4" stroke="${wrCol}" stroke-width="2.2"/><line x1="4" y1="-4" x2="-4" y2="4" stroke="${wrCol}" stroke-width="2.2"/></g>`;
    }).join('');
    const [grX, grY] = pt(2.13, 51.00), [tiX, tiY] = pt(0.37, 51.46), [saX, saY] = pt(-3.80, 43.46);
    const [irX, irY] = pt(-9.55, 54.05), [scX, scY] = pt(-3.8, 57.0), [enX, enY] = pt(-1.8, 53.35);
    const [nsX, nsY] = pt(4.7, 55.8), [atX, atY] = pt(-6.0, 47.2);

    const body = `
      ${renderRegionalGraticule({ proj, lons: [-12, -8, -4, 0, 4], lats: [44, 48, 52, 56], mono })}
      <path d="${retreatD}" fill="none" stroke="#fff" stroke-width="7.8" stroke-linecap="round"/>
      <path d="${retreatD}" fill="none" stroke="${spCol}" stroke-width="4" stroke-dasharray="11,6" stroke-linecap="round"/>
      ${ospreyArrow(pt(-0.4, 52.8)[0], pt(-0.4, 52.8)[1], pt(0.8, 53.8)[0], pt(0.8, 53.8)[1], pt(1.5, 55.6)[0], pt(1.5, 55.6)[1], mono ? '#6b7280' : '#0369a1', '#111', 9, 4, 14, 8)}
      ${wreckMarks}

      <text x="${enX.toFixed(1)}" y="${enY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:17px;font-weight:700;letter-spacing:1.5px;fill:#222;paint-order:stroke fill;stroke:${halo};stroke-width:4.5px;">ENGLAND</text>
      <text x="${scX.toFixed(1)}" y="${scY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:16.5px;font-weight:700;letter-spacing:1.4px;fill:#222;paint-order:stroke fill;stroke:${halo};stroke-width:4.5px;">SCOTLAND</text>
      <text x="${nsX.toFixed(1)}" y="${nsY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:17px;font-style:italic;fill:${mono ? '#3f3f46' : '#2a5875'};paint-order:stroke fill;stroke:${seaHalo};stroke-width:4px;">North Sea</text>
      <text x="${atX.toFixed(1)}" y="${atY.toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:18px;font-style:italic;fill:${mono ? '#3f3f46' : '#2a5875'};paint-order:stroke fill;stroke:${seaHalo};stroke-width:4px;">Atlantic Ocean</text>

      <text x="${pt(-7.7, 53.15)[0].toFixed(1)}" y="${pt(-7.7, 53.15)[1].toFixed(1)}" text-anchor="middle" style="font-family:Georgia,serif;font-size:14.5px;font-weight:700;letter-spacing:1.2px;fill:#222;paint-order:stroke fill;stroke:${halo};stroke-width:4px;">IRELAND</text>
      ${isQuiz ? '' : `
        ${cityMark(grX, grY, 'Gravelines', { dx: 14, dy: 4, anchor: 'start', color: spCol, halo, sub: '8 Aug broadsides', subDy: 17 })}
        ${cityMark(tiX, tiY, 'Tilbury Fort', { dx: -22, dy: 24, anchor: 'end', color: enCol, halo, sub: '9 Aug OS / 19 Aug NS', subDy: 17 })}
        ${cityMark(saX, saY, 'Santander', { dx: 14, dy: 6, anchor: 'start', color: spCol, halo, sub: '~67 of 130 return', subDy: 17 })}
        ${cityMark(irX, irY, '25+ Shipwrecks', { dx: -24, dy: -8, anchor: 'end', color: wrCol, halo, sub: 'Scotland & Ireland gales', subDy: 17 })}
        <text x="${pt(2.65, 54.2)[0].toFixed(1)}" y="${pt(2.65, 54.2)[1].toFixed(1)}" style="font-family:'Inter',Arial,sans-serif;font-size:13.8px;font-weight:800;fill:${mono ? '#111' : '#0369a1'};paint-order:stroke fill;stroke:${seaHalo};stroke-width:4px;">“Protestant Wind” ↗</text>
        ${pinBadge(grX, grY - 4, '1', spCol, 12.5)}
        ${pinBadge(tiX, tiY - 4, '2', enCol, 12.5)}
        ${pinBadge(irX, irY - 4, '3', wrCol, 12.5)}
      `}

      ${titleCartouche({
        x: 34, y: 34, w: 500, h: 78,
        kicker: isQuiz ? 'AQA 2027 · SITE QUIZ MODE' : 'PHASE 3 · 8 AUG – SEPT 1588 (NS)',
        title: 'Gravelines & Storm Retreat',
        sub: isQuiz ? 'Identify Stops 1, 2 & 3 on the retreat' : 'Broadsides, North Sea gales & ~65 lost',
        mono,
      })}
      ${scaleBarSvg(44, H - 92, sc200, 2, ['0', '100', '200 mi'], 'TRUE GROUND SCALE', mono)}
      ${compassRoseSvg(W - 68, 76, 22, mono)}
    `;
    return wrapAtlasSvg({ clipId: `arm3_${mode}_${isQuiz ? 'q' : 'm'}`, mono, reliefB64: mono ? reliefMono : reliefCol, landPathD: landD, body });
  }

  const base = path.join(OUT_ARMADA, 'armada_phase3_gravelines_storm_route');
  fs.writeFileSync(`${base}.svg`, svgFor('colour', false));
  fs.writeFileSync(`${base}_quiz.svg`, svgFor('colour', true));
  fs.writeFileSync(`${base}_mono.svg`, svgFor('mono', false));
  await renderSvgToPngAndWebp(browser, `${base}.svg`, path.join(RENDER_DIR, 'armada_p3_col.png'), `${base}.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_quiz.svg`, path.join(RENDER_DIR, 'armada_p3_quiz.png'), `${base}_quiz.webp`);
  await renderSvgToPngAndWebp(browser, `${base}_mono.svg`, path.join(RENDER_DIR, 'armada_p3_mono.png'), null);
  return pins.map((p) => { const [px, py] = proj([p.lon, p.lat]); return { id: p.id, xPct: Number(((px / W) * 100).toFixed(1)), yPct: Number(((py / H) * 100).toFixed(1)) }; });
}

(async () => {
  console.log('🗺️ Compiling 6 Real-DEM Engraved Parchment Military Atlas plates (Colour + Quiz + Mono + WebP)...');
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const pinsOut = {
    hastings: {
      phase1: await buildHastingsPhase1(browser),
      phase2: await buildHastingsPhase2(browser),
      phase3: await buildHastingsPhase3(browser),
    },
    armada: {
      phase1: await buildArmadaPhase1(browser),
      phase2: await buildArmadaPhase2(browser),
      phase3: await buildArmadaPhase3(browser),
    },
  };
  await browser.close();
  fs.writeFileSync(path.join(ROOT, 'temp_backups', 'engraved_aqa_2027_pins.json'), JSON.stringify(pinsOut, null, 2));
  console.log('✅ All 6 Real-DEM Engraved Atlas plates compiled! Pins written to temp_backups/engraved_aqa_2027_pins.json');
})();
