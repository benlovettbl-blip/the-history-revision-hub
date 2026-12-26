/**
 * scripts/lib/engraved_edexcel_eee.cjs
 * 4 Engraved Print-First KDP Plates for Early Elizabethan England (1558–88):
 *   - eee_1558     (1820x1120, upright 182mm, W. Europe DEM hillshade)
 *   - eee_1569     (1820x1120, upright 182mm, Northern England/Pennines DEM hillshade)
 *   - eee_1588     (1820x1120, upright 182mm, British Isles/Channel DEM hillshade)
 *   - eee_virginia (2500x1720, 90° ROTATED Hero Plate 250×172mm, min >= 28px = 7.94pt)
 */

const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const gis = require('../gis_atlas_helper.cjs');
const kit = require('./engraved_edexcel_kit.cjs');

const { ROOT, d3Geo, cleanPath, engravedDefs, doubleNeatline, titleCartouche, scaleBar, pinBadge, mapLabel, cityDot, keyStrip, compassEngraved, safeReliefBase64, stripTextAndChrome, ospreyArrow } = kit;
const { loadWorld50mWith1991Crimea, rewindForD3 } = gis;

let _cachedTudorIreland = null;
function splitUkToGb(ukFeat) {
  if (!ukFeat || !ukFeat.geometry) return ukFeat;
  const polys = ukFeat.geometry.type === 'Polygon' ? [ukFeat.geometry.coordinates] : ukFeat.geometry.coordinates;
  const gbPolys = polys.filter((poly) => {
    const ring = poly[0];
    const maxLon = Math.max(...ring.map((p) => p[0]));
    const maxLat = Math.max(...ring.map((p) => p[1]));
    return !(maxLon < -5.2 && maxLat < 55.45);
  });
  return { type: 'Feature', properties: { name: 'Great Britain' }, geometry: { type: 'MultiPolygon', coordinates: gbPolys } };
}
function getTudorIrelandFeat() {
  if (_cachedTudorIreland) return _cachedTudorIreland;
  const landTopo = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/land-50m.json'), 'utf8'));
  const land = rewindForD3(topojson.feature(landTopo, landTopo.objects.land));
  const geoms = land.features ? land.features.map((f) => f.geometry) : [land.geometry];
  const irPolys = [];
  for (const g of geoms) {
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    for (const poly of polys) {
      const ring = poly[0];
      const lons = ring.map((p) => p[0]);
      const lats = ring.map((p) => p[1]);
      if (Math.min(...lons) > -11.5 && Math.max(...lons) < -5.2 && Math.min(...lats) > 51.0 && Math.max(...lats) < 55.6) {
        irPolys.push(poly);
      }
    }
  }
  _cachedTudorIreland = rewindForD3({ type: 'Feature', properties: { name: 'Ireland (16th c.)' }, geometry: { type: 'MultiPolygon', coordinates: irPolys } });
  return _cachedTudorIreland;
}

// =========================================================================
// 1. EEE 1558 — FOREIGN THREATS ON ACCESSION (1820×1120, Upright 182mm)
// =========================================================================
async function buildEee1558() {
  const W = 1820, H = 1120, MAP_BOT = 958;
  const { worldTopo, countriesGeoms, featureCountry } = loadWorld50mWith1991Crimea();
  const rawProj = d3Geo.geoConicConformal().rotate([0.5, 0]).center([0, 49.5]).parallels([42, 57]).scale(2250).translate([920, 490]);
  const proj = d3Geo.geoConicConformal().rotate([0.5, 0]).center([0, 49.5]).parallels([42, 57]).scale(2250).translate([920, 490]).clipExtent([[-20, -20], [W + 20, MAP_BOT + 20]]);
  const pathGen = d3Geo.geoPath(proj);
  const pt = (lo, la) => rawProj([lo, la]);
  const clean = (g, step = 0.7) => cleanPath(pathGen(g), step);

  const gbFeat = splitUkToGb(featureCountry('United Kingdom'));
  const ire = getTudorIrelandFeat();
  const fra = featureCountry('France');
  const esp = featureCountry('Spain');
  const ned = ['Belgium', 'Netherlands', 'Luxembourg'].map((n) => featureCountry(n)).filter(Boolean);
  const skip = new Set(['United Kingdom', 'Ireland', 'France', 'Spain', 'Belgium', 'Netherlands', 'Luxembourg', 'Antarctica']);
  const others = countriesGeoms.filter((g) => !skip.has(g.properties?.name));

  const reliefB64 = await safeReliefBase64({
    z: 4, lonMin: -12, latMin: 36, lonMax: 16, latMax: 60,
    proj: rawProj, boxX: 12, boxY: 12, boxW: W - 24, boxH: MAP_BOT - 12,
    outW: 720, outH: 380, zFactor: 2.3, refLat: 50,
  });

  // Scotland clip polygon (north of Anglo-Scottish border, strictly Great Britain only)
  const scotPoly = rewindForD3({ type: 'Polygon', coordinates: [[[-5.25, 54.6], [-4.8, 54.6], [-2.0, 55.78], [1, 56], [1, 61], [-10, 61], [-10, 55.45], [-5.25, 55.45], [-5.25, 54.6]]] });
  const gbD = gbFeat ? clean(gbFeat, 0.5) : '';

  const pins = [
    { n: 1, lo: -3.19, la: 55.95, dark: true, label: 'Edinburgh & Leith', sub: 'French troops · Jul 1560 Treaty' },
    { n: 2, lo: -2.50, la: 55.10, dark: true, label: 'Anglo-Scottish Border', sub: 'Auld Alliance northern threat' },
    { n: 3, lo: 1.85, la: 50.95, dark: true, label: 'Loss of Calais (Jan 1558)', sub: 'Cateau-Cambrésis (Apr 1559)' },
    { n: 4, lo: 4.40, la: 51.22, dark: false, label: 'Antwerp (Spanish Neth.)', sub: 'Vital English wool trade & loans' },
    { n: 5, lo: -3.70, la: 40.42, dark: true, label: 'Philip II’s Spain', sub: 'Catholic superpower (rival later)' },
  ];

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('e58')}
    <clipPath id="e58_clip"><rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}"/></clipPath>
    <clipPath id="e58_gb"><path d="${gbD}"/></clipPath>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" fill="url(#e58_sea)"/>
  <g clip-path="url(#e58_clip)">
    ${others.map((g) => `<path d="${clean(topojson.feature(worldTopo, g))}" fill="#f7f8fa" stroke="#71717a" stroke-width="1.3"/>`).join('')}
    ${ire ? `<path d="${clean(ire)}" fill="#f1f3f6" stroke="#52525b" stroke-width="1.5"/>` : ''}
    ${fra ? `<path d="${clean(fra)}" fill="url(#e58_hatch45)" stroke="#111111" stroke-width="1.8"/>` : ''}
    ${esp ? `<path d="${clean(esp)}" fill="url(#e58_dotsLight)" stroke="#111111" stroke-width="1.8"/>` : ''}
    ${ned.map((f) => `<path d="${clean(f)}" fill="#cfd5de" stroke="#111111" stroke-width="1.6"/>`).join('')}
    <path d="${gbD}" fill="#dde2e8" stroke="#111111" stroke-width="2.0"/>
    <g clip-path="url(#e58_gb)"><path d="${clean(scotPoly, 0.5)}" fill="url(#e58_hatchNeg45)" stroke="#111111" stroke-width="2.4"/></g>
    <path d="${gbD}" fill="none" stroke="#111111" stroke-width="1.8"/>
    ${reliefB64 ? `<image href="data:image/png;base64,${reliefB64}" x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" preserveAspectRatio="none" opacity="0.22" style="mix-blend-mode:multiply;"/>` : ''}

    <!-- Auld Alliance sea pincer arrow (France -> Leith) -->
    ${ospreyArrow(...pt(1.9, 51.3), ...pt(2.8, 54.0), ...pt(-2.5, 56.0), '#111111', '#000000', 13, 5, 20, 11)}
    <!-- Wool trade route (London -> Antwerp) -->
    <path d="M${pt(-0.1, 51.5)[0].toFixed(1)},${pt(-0.1, 51.5)[1].toFixed(1)} L${pt(4.4, 51.2)[0].toFixed(1)},${pt(4.4, 51.2)[1].toFixed(1)}" fill="none" stroke="#111111" stroke-width="4.2" stroke-dasharray="9,6"/>

    ${mapLabel(...pt(-1.9, 52.8), 'ENGLAND', { size: 28, weight: 900, halo: '#dde2e8' })}
    ${mapLabel(...pt(-5.2, 58.1), 'SCOTLAND', { size: 26, weight: 900, halo: '#f5f6f8', haloW: 8, sub: '(Mary of Guise)', subSize: 25 })}
    ${mapLabel(...pt(-7.8, 53.3), 'IRELAND', { size: 25, weight: 700, fill: '#52525b', halo: '#f1f3f6' })}
    ${mapLabel(...pt(2.4, 46.6), 'FRANCE', { size: 32, weight: 900, halo: '#f3f4f6', haloW: 8, sub: '(Henry II / Guise)', subSize: 25 })}
    ${mapLabel(...pt(-3.9, 41.6), 'SPAIN', { size: 30, weight: 900, halo: '#f6f7f9', haloW: 8 })}
    ${mapLabel(...pt(10.0, 50.6), 'HOLY ROMAN', { size: 25, weight: 700, fill: '#52525b', halo: '#f7f8fa', sub: 'EMPIRE', subSize: 25 })}
    ${mapLabel(...pt(-9.2, 48.0), 'Atlantic Ocean', { size: 28, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}
    ${mapLabel(...pt(3.8, 55.2), 'North Sea', { size: 27, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}

    ${cityDot(...pt(-0.12, 51.51), 'London', { dx: -16, dy: 12, anchor: 'end', size: 25 })}
    ${cityDot(...pt(2.35, 48.86), 'Paris', { dx: 16, dy: 10, anchor: 'start', size: 25 })}
    ${pins.map((p) => pinBadge(...pt(p.lo, p.la), p.n, { r: 21, dark: p.dark, fontSize: 25 })).join('')}

    ${titleCartouche({ x: 34, y: 30, w: 660, h: 122, kicker: '1558–1560 · EARLY ELIZABETHAN ENGLAND', title: 'Foreign Threats on Accession', sub: 'Auld Alliance pincer & Antwerp wool link', titleSize: 33 })}
    ${compassEngraved(W - 78, 78, 34)}
  </g>
  ${keyStrip({ y: MAP_BOT, w: W - 24, h: H - MAP_BOT - 12, cols: 2, rowStep: 44, items: [
    ...pins.map((p) => ({ n: p.n, dark: p.dark, label: p.label, sub: p.sub })),
    { swatch: { type: 'line', stroke: '#111111', sw: 5 }, label: 'Auld Alliance Pincer', sub: 'French sea link to Leith' },
  ] })}
  ${doubleNeatline(W, H)}
</svg>`;
  return { id: 'eee_1558', svg, W, H, printWMm: 182, minPtReq: 7.0 };
}

// =========================================================================
// 2. EEE 1569 — REVOLT OF THE NORTHERN EARLS (1820×1120, Upright 182mm)
// =========================================================================
async function buildEee1569() {
  const W = 1820, H = 1120, MAP_BOT = 958;
  const { worldTopo, featureCountry } = loadWorld50mWith1991Crimea();
  const rawProj = d3Geo.geoMercator().fitExtent([[60, 26], [W - 60, MAP_BOT - 26]], {
    type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[-6.5, 56.1], [2.4, 56.1], [-6.5, 52.0], [2.4, 52.0]] },
  });
  const proj = d3Geo.geoMercator().scale(rawProj.scale()).translate(rawProj.translate()).clipExtent([[-20, -20], [W + 20, MAP_BOT + 20]]);
  const pathGen = d3Geo.geoPath(proj);
  const pt = (lo, la) => rawProj([lo, la]);
  const clean = (g, step = 0.6) => cleanPath(pathGen(g), step);

  const gbFeat = splitUkToGb(featureCountry('United Kingdom'));
  const ire = getTudorIrelandFeat();
  const gbD = gbFeat ? clean(gbFeat, 0.5) : '';
  const scotPoly = rewindForD3({ type: 'Polygon', coordinates: [[[-5.25, 54.6], [-4.8, 54.6], [-2.0, 55.78], [2, 56], [2, 60], [-10, 60], [-10, 55.45], [-5.25, 55.45], [-5.25, 54.6]]] });
  const heartland = rewindForD3({ type: 'Polygon', coordinates: [[[-2.4, 54.95], [-1.0, 54.85], [-0.5, 54.05], [-1.6, 53.75], [-2.35, 54.35], [-2.4, 54.95]]] });

  const reliefB64 = await safeReliefBase64({
    z: 6, lonMin: -6.8, latMin: 51.8, lonMax: 2.6, latMax: 56.4,
    proj: rawProj, boxX: 12, boxY: 12, boxW: W - 24, boxH: MAP_BOT - 12,
    outW: 720, outH: 380, zFactor: 2.5, refLat: 54.2,
  });

  const pins = [
    { n: 1, lo: -1.58, la: 54.78, dark: true, label: 'Durham (14 Nov 1569)', sub: '4,600 rebels restore Latin Mass' },
    { n: 2, lo: -1.21, la: 54.69, dark: true, label: 'Hartlepool Seized', sub: 'Alba’s Spanish troops never land' },
    { n: 3, lo: -1.92, la: 54.54, dark: false, label: 'Barnard Castle (Dec)', sub: 'Bowes holds out 11 days' },
    { n: 4, lo: -1.32, la: 53.87, dark: true, label: 'Bramham Moor (24 Nov)', sub: 'Rebels halt & retreat north' },
    { n: 5, lo: -1.08, la: 53.96, dark: true, label: 'York & Mary Moved', sub: 'Sussex army; Tutbury → Coventry' },
    { n: 6, lo: -2.93, la: 55.20, dark: false, label: 'Flight to Scotland', sub: '~450 executed; Council reshaped' },
  ];

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('e69')}
    <clipPath id="e69_clip"><rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}"/></clipPath>
    <clipPath id="e69_gb"><path d="${gbD}"/></clipPath>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" fill="url(#e69_sea)"/>
  <g clip-path="url(#e69_clip)">
    ${ire ? `<path d="${clean(ire)}" fill="#f7f8fa" stroke="#71717a" stroke-width="1.4"/>` : ''}
    <path d="${gbD}" fill="#dde2e8" stroke="#111111" stroke-width="2.0"/>
    <g clip-path="url(#e69_gb)">
      <path d="${clean(scotPoly, 0.5)}" fill="url(#e69_dotsLight)" stroke="#111111" stroke-width="2.4"/>
      <path d="${clean(heartland, 0.5)}" fill="url(#e69_hatch45)" stroke="#111111" stroke-width="2.2" stroke-dasharray="8,4"/>
    </g>
    <path d="${gbD}" fill="none" stroke="#111111" stroke-width="1.8"/>
    ${reliefB64 ? `<image href="data:image/png;base64,${reliefB64}" x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" preserveAspectRatio="none" opacity="0.24" style="mix-blend-mode:multiply;"/>` : ''}

    <!-- Rebel advance south & royal counter-march north -->
    ${ospreyArrow(...pt(-1.58, 54.78), ...pt(-1.55, 54.3), ...pt(-1.32, 53.95), '#111111', '#000000', 13, 5, 20, 11)}
    ${ospreyArrow(...pt(-1.18, 52.82), ...pt(-1.12, 53.35), ...pt(-1.08, 53.88), '#52525b', '#111111', 12, 4.5, 18, 10)}
    <!-- Mary moved Tutbury -> Coventry -->
    <path d="M${pt(-1.69, 52.86)[0].toFixed(1)},${pt(-1.69, 52.86)[1].toFixed(1)} L${pt(-1.52, 52.41)[0].toFixed(1)},${pt(-1.52, 52.41)[1].toFixed(1)}" fill="none" stroke="#111111" stroke-width="4.5" stroke-dasharray="8,5"/>

    ${mapLabel(...pt(-3.55, 55.60), 'SCOTLAND', { size: 30, weight: 900, halo: '#f6f7f9', haloW: 8, sub: '(Regent Moray)', subSize: 25 })}
    ${mapLabel(...pt(-0.35, 52.85), 'ENGLAND', { size: 29, weight: 900, halo: '#dde2e8', haloW: 8 })}
    ${mapLabel(...pt(-7.4, 53.7), 'IRELAND', { size: 25, weight: 700, fill: '#52525b', halo: '#f7f8fa' })}
    ${mapLabel(...pt(-4.1, 54.05), 'Irish Sea', { size: 28, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}
    ${mapLabel(...pt(0.7, 54.85), 'North Sea', { size: 28, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}
    ${mapLabel(...pt(-2.55, 54.35), 'REBEL', { size: 25, weight: 800, anchor: 'end', halo: '#dde2e8', haloW: 7, sub: 'HEARTLAND', subSize: 25 })}
    ${mapLabel(...pt(-1.36, 54.28), 'Rebels', { size: 25, weight: 800, anchor: 'start', fill: '#111111', halo: '#f3f4f6', haloW: 6 })}
    ${mapLabel(...pt(-0.85, 53.30), 'Royal army', { size: 25, weight: 800, anchor: 'start', fill: '#27272a', halo: '#dde2e8', haloW: 6, sub: '(Sussex)', subSize: 25 })}

    ${cityDot(...pt(-1.69, 52.86), 'Tutbury', { dx: -16, dy: 8, anchor: 'end', size: 25 })}
    ${cityDot(...pt(-1.52, 52.41), 'Coventry', { dx: -16, dy: 8, anchor: 'end', size: 25 })}
    ${cityDot(...pt(-3.19, 55.95), 'Edinburgh', { dx: 16, dy: 8, anchor: 'start', size: 25 })}

    ${pins.map((p) => pinBadge(...pt(p.lo, p.la), p.n, { r: 21, dark: p.dark, fontSize: 25 })).join('')}

    ${titleCartouche({ x: 34, y: 30, w: 540, h: 122, kicker: 'NOV–DEC 1569 · KEY TOPIC 2.1', title: 'Northern Earls’ Revolt', sub: 'Durham, Hartlepool & royal march', titleSize: 34 })}
    ${compassEngraved(W - 78, 78, 34)}
  </g>
  ${keyStrip({ y: MAP_BOT, w: W - 24, h: H - MAP_BOT - 12, cols: 2, rowStep: 44, items: pins.map((p) => ({ n: p.n, dark: p.dark, label: p.label, sub: p.sub })) })}
  ${doubleNeatline(W, H)}
</svg>`;
  return { id: 'eee_1569', svg, W, H, printWMm: 182, minPtReq: 7.0 };
}

// =========================================================================
// 3. EEE 1588 — SPANISH ARMADA CAMPAIGN (1820×1120, Upright 182mm + DEM!)
// =========================================================================
async function buildEee1588() {
  const W = 1820, H = 1120, MAP_BOT = 958;
  const { worldTopo, countriesGeoms, featureCountry } = loadWorld50mWith1991Crimea();
  const rawProj = d3Geo.geoConicConformal().rotate([3.5, 0]).center([0, 51.8]).parallels([44, 59]).scale(1780).translate([920, 490]);
  const proj = d3Geo.geoConicConformal().rotate([3.5, 0]).center([0, 51.8]).parallels([44, 59]).scale(1780).translate([920, 490]).clipExtent([[-20, -20], [W + 20, MAP_BOT + 20]]);
  const pathGen = d3Geo.geoPath(proj);
  const pt = (lo, la) => rawProj([lo, la]);
  const clean = (g, step = 0.7) => cleanPath(pathGen(g), step);

  const gbFeat = splitUkToGb(featureCountry('United Kingdom'));
  const ire = getTudorIrelandFeat();
  const esp = featureCountry('Spain');
  const bel = featureCountry('Belgium');
  const nld = featureCountry('Netherlands');
  const skip = new Set(['United Kingdom', 'Ireland', 'Spain', 'Belgium', 'Netherlands', 'Antarctica']);
  const others = countriesGeoms.filter((g) => !skip.has(g.properties?.name));

  const reliefB64 = await safeReliefBase64({
    z: 4, lonMin: -16, latMin: 40, lonMax: 12, latMax: 62,
    proj: rawProj, boxX: 12, boxY: 12, boxW: W - 24, boxH: MAP_BOT - 12,
    outW: 720, outH: 380, zFactor: 2.3, refLat: 52,
  });

  const advance = { type: 'LineString', coordinates: [[-8.4, 43.4], [-6.2, 47.0], [-5.2, 49.9], [-2.5, 50.3], [2.13, 51.00]] };
  const retreat = { type: 'LineString', coordinates: [[2.13, 51.0], [2.4, 53.5], [1.8, 56.2], [-1.0, 59.5], [-4.5, 60.0], [-8.8, 58.2], [-11.4, 54.8], [-11.8, 51.0], [-9.2, 46.5], [-3.8, 43.46]] };
  const wrecks = [[-8.9, 55.2], [-10.0, 54.2], [-10.5, 52.8], [-9.7, 51.9], [-6.1, 56.4]];

  const pins = [
    { n: 1, lo: -8.4, la: 43.4, dark: true, label: 'Corunna (Jul 1588)', sub: '130 ships & 30,000 men' },
    { n: 2, lo: -4.8, la: 49.9, dark: true, label: 'Lizard & Plymouth', sub: '29–31 Jul · crescent sighted' },
    { n: 3, lo: -1.8, la: 50.4, dark: true, label: 'Portland & IoW (2–4 Aug)', sub: 'Solent blocked; pushed east' },
    { n: 4, lo: 1.55, la: 50.85, dark: true, label: 'Calais & Dunkirk (7–8 Aug)', sub: '8 fireships; Parma trapped' },
    { n: 5, lo: 2.48, la: 51.32, dark: false, label: 'Gravelines (8 Aug 1588)', sub: 'Broadsides shatter fleet' },
    { n: 6, lo: -1.5, la: 59.6, dark: true, label: 'Fair Isle Gales', sub: '“Protestant Wind” north' },
    { n: 7, lo: -12.3, la: 54.4, dark: false, label: '25+ Wrecks (~65 Lost)', sub: 'Scotland & Ireland coasts' },
  ];

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('e88')}
    <clipPath id="e88_clip"><rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}"/></clipPath>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" fill="url(#e88_sea)"/>
  <g clip-path="url(#e88_clip)">
    ${others.map((g) => `<path d="${clean(topojson.feature(worldTopo, g))}" fill="#f7f8fa" stroke="#71717a" stroke-width="1.3"/>`).join('')}
    ${esp ? `<path d="${clean(esp)}" fill="url(#e88_hatch45)" stroke="#111111" stroke-width="1.8"/>` : ''}
    ${bel ? `<path d="${clean(bel)}" fill="url(#e88_hatch45)" stroke="#111111" stroke-width="1.8"/>` : ''}
    ${nld ? `<path d="${clean(nld)}" fill="url(#e88_hatchNeg45)" stroke="#111111" stroke-width="1.6"/>` : ''}
    ${ire ? `<path d="${clean(ire)}" fill="#f1f3f6" stroke="#52525b" stroke-width="1.5"/>` : ''}
    ${gbFeat ? `<path d="${clean(gbFeat)}" fill="#dde2e8" stroke="#111111" stroke-width="2.0"/>` : ''}
    ${reliefB64 ? `<image href="data:image/png;base64,${reliefB64}" x="12" y="12" width="${W - 24}" height="${MAP_BOT - 12}" preserveAspectRatio="none" opacity="0.22" style="mix-blend-mode:multiply;"/>` : ''}

    <path d="${clean(retreat, 0.7)}" fill="none" stroke="#ffffff" stroke-width="9"/>
    <path d="${clean(retreat, 0.7)}" fill="none" stroke="#111111" stroke-width="4.8" stroke-dasharray="12,7"/>
    <path d="${clean(advance, 0.6)}" fill="none" stroke="#ffffff" stroke-width="9"/>
    <path d="${clean(advance, 0.6)}" fill="none" stroke="#000000" stroke-width="5.2"/>
    ${wrecks.map(([lo, la]) => { const [wx, wy] = pt(lo, la); return `<g transform="translate(${wx.toFixed(1)},${wy.toFixed(1)})"><circle r="10" fill="#fff" stroke="#111" stroke-width="2"/><line x1="-6" y1="-6" x2="6" y2="6" stroke="#111" stroke-width="3"/><line x1="6" y1="-6" x2="-6" y2="6" stroke="#111" stroke-width="3"/></g>`; }).join('')}

    ${mapLabel(...pt(-1.8, 53.6), 'ENGLAND', { size: 28, weight: 900, halo: '#dde2e8' })}
    ${mapLabel(...pt(-4.2, 56.9), 'SCOTLAND', { size: 26, weight: 800, halo: '#dde2e8' })}
    ${mapLabel(...pt(-8.4, 52.8), 'IRELAND', { size: 25, weight: 800, halo: '#f1f3f6' })}
    ${mapLabel(...pt(-3.9, 41.2), 'SPAIN (Philip II)', { size: 28, weight: 900, halo: '#f3f4f6', haloW: 8 })}
    ${mapLabel(...pt(2.6, 46.8), 'FRANCE', { size: 28, weight: 700, fill: '#52525b', halo: '#f7f8fa' })}
    ${mapLabel(...pt(4.5, 55.0), 'North Sea', { size: 27, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}
    ${mapLabel(...pt(-14.2, 48.0), 'Atlantic', { size: 28, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4, sub: 'Ocean', subSize: 26 })}
    ${cityDot(...pt(-3.8, 43.46), 'Santander', { dx: 16, dy: -16, anchor: 'start', size: 25, sub: '(~67 return)', subSize: 25 })}

    ${pins.map((p) => pinBadge(...pt(p.lo, p.la), p.n, { r: 21, dark: p.dark, fontSize: 25 })).join('')}

    ${titleCartouche({ x: 34, y: 30, w: 530, h: 122, kicker: 'MAY–OCT 1588 · KEY TOPIC 2.4', title: 'Spanish Armada Campaign', sub: 'Channel, fireships & Atlantic gales', titleSize: 33 })}
    ${compassEngraved(W - 78, 78, 34)}
  </g>
  ${keyStrip({ y: MAP_BOT, w: W - 24, h: H - MAP_BOT - 12, cols: 3, rowStep: 42, fontSize: 25, items: [
    ...pins.map((p) => ({ n: p.n, dark: p.dark, label: p.label })),
    { swatch: { type: 'line', stroke: '#000000', sw: 5 }, label: 'Advance (130 ships)' },
    { swatch: { type: 'line', stroke: '#111111', dash: '10,6', sw: 4.5 }, label: 'Retreat & Wrecks' },
  ] })}
  ${doubleNeatline(W, H)}
</svg>`;
  return { id: 'eee_1588', svg, W, H, printWMm: 182, minPtReq: 7.0 };
}

// =========================================================================
// 4. EEE VIRGINIA / ROANOKE — 90° ROTATED HERO PLATE (2500×1720, 250×172mm)
// =========================================================================
async function buildEeeVirginia() {
  const W = 2500, H = 1720, MAP_TOP = 12, MAP_BOT = 1568;
  const rawFull = fs.readFileSync(path.join(ROOT, 'public/images/eee/kt3/eee_map_l12_raleigh_roanoke_virginia_1584_90.svg'), 'utf8');
  const stripped = stripTextAndChrome(rawFull);
  const defsMatch = stripped.match(/<defs[^>]*>([\s\S]*?)<\/defs>/i);
  const defsInner = defsMatch ? defsMatch[1].replace(/<filter[\s\S]*?<\/filter>/gi, '') : '';
  const body = stripped
    .replace(/<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '')
    .replace(/<defs[^>]*>[\s\S]*?<\/defs>/i, '').replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    // Strip orphaned milestone leaders/dots/star, leftover circles, inset leaders, old chrome & empty inset legend box
    .replace(/<g\s+class="layer-va-milestones"[^>]*>[\s\S]*?<\/g>/gi, '')
    .replace(/<circle[^>]*\/>/gi, '')
    .replace(/<line\s+x1="(?:1010\.2|975\.9|747\.2)"[^>]*\/>/gi, '')
    .replace(/<rect[^>]*x="702"[^>]*y="592"[^>]*width="362"[^>]*height="58"[^>]*\/>/gi, '')
    .replace(/<line\s+x1="702"[^>]*y1="592"[^>]*\/>/gi, '')
    .replace(/<line\s+x1="716"[^>]*y1="(?:610|632)"[^>]*\/>/gi, '')
    .replace(/<rect[^>]*x="0\.75"[^>]*\/>/gi, '')
    .replace(/<rect[^>]*x="0"[^>]*y="0"[^>]*height="58"[^>]*\/>/gi, '')
    .replace(/<line[^>]*y1="(?:58|98|666)"[^>]*\/>/gi, '')
    .replace(/<rect[^>]*x="0"[^>]*y="666"[^>]*height="74"[^>]*\/>/gi, '')
    .replace(/<g\s+transform="translate\(\d+,\s*685\)"[^>]*>[\s\S]*?<\/g>/gi, '')
    .replace(/<rect[^>]*fill="#(?:0f172a|1e293b)"[^>]*\/>/gi, '')
    .replace(/fill="#(?:bfdbfe|dbeafe|cbe7f9|bae6fd|e0f2fe)"/gi, 'fill="url(#ev_sea)"')
    .replace(/fill="#(?:fde68a|fef08a|fed7aa|fef3c7)"/gi, 'fill="#e6e9ee"')
    .replace(/fill="#(?:bbf7d0|86efac|dcfce7|d1fae5)"/gi, 'fill="url(#ev_hatch45)"')
    .replace(/fill="#(?:fecaca|fca5a5|fda4af|fecdd3)"/gi, 'fill="url(#ev_dotsLight)"')
    .replace(/fill="#(?:f1f5f9|f8fafc|e2e8f0)"/gi, 'fill="#f7f8fa"')
    .replace(/stroke="#(?:1d4ed8|1e40af|be123c|dc2626|9f1239|b45309|d97706|059669|047857|7c3aed)"/gi, 'stroke="#111111"')
    .replace(/fill="#(?:1d4ed8|1e40af|be123c|dc2626|9f1239|b45309|d97706|059669|047857|7c3aed)"/gi, 'fill="#111111"');

  const sc = Math.min((W - 24) / 1080, (MAP_BOT - 12) / 608);
  const ox = 12 + ((W - 24) - 1080 * sc) / 2;
  const oy = MAP_TOP + ((MAP_BOT - MAP_TOP) - 608 * sc) / 2 - 58 * sc;
  const pt = (sx, sy) => [ox + sx * sc, oy + sy * sc];

  const pins = [
    { n: 1, tx: 318.2, ty: 155.1, bx: 318.2, by: 155.1, dark: true, label: 'Chesapeake Bay (1587 Target)', sub: 'Deep-water harbour missed' },
    { n: 2, tx: 373.3, ty: 382.3, bx: 398, by: 370, dark: true, label: 'Roanoke Island (1585 & 1587)', sub: 'Lane 108 men · White 115 settlers' },
    { n: 3, tx: 351.3, ty: 384.2, bx: 326, by: 396, dark: false, label: 'Dasamonquepeuc (Jun 1586)', sub: 'Chief Wingina / Pemisapan ambush' },
    { n: 4, tx: 321.4, ty: 540.9, bx: 321.4, by: 540.9, dark: true, label: 'Wokokon / Ocracoke Inlet', sub: 'Tiger grounded (1585), corn ruined' },
    { n: 5, tx: 392.2, ty: 504.3, bx: 392.2, by: 504.3, dark: false, label: 'Croatoan / Hatteras (1590)', sub: '“CROATOAN” carved post found' },
  ];

  const renderEvPins = pins.map((p) => {
    const [tx, ty] = pt(p.tx, p.ty);
    const [bx, by] = pt(p.bx, p.by);
    const dist = Math.hypot(bx - tx, by - ty);
    const tick = dist > 4
      ? `<line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#111111" stroke-width="2.6"/><circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="6" fill="#111111" stroke="#ffffff" stroke-width="2.2"/>`
      : '';
    return tick + pinBadge(bx, by, p.n, { r: 24, dark: p.dark, fontSize: 28 });
  }).join('');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
  <defs>
    ${engravedDefs('ev')}
    <clipPath id="ev_clip"><rect x="12" y="${MAP_TOP}" width="${W - 24}" height="${MAP_BOT - MAP_TOP}"/></clipPath>
    ${defsInner}
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
  <g clip-path="url(#ev_clip)">
    <g transform="translate(${ox.toFixed(2)}, ${oy.toFixed(2)}) scale(${sc.toFixed(5)})">${body}</g>

    <!-- Crisp Right-Panel Header (>= 28px = 7.94pt!) -->
    <rect x="${(ox + 686 * sc).toFixed(1)}" y="${(oy + 64 * sc).toFixed(1)}" width="${(386 * sc).toFixed(1)}" height="54" fill="#111111"/>
    ${mapLabel(ox + 879 * sc, oy + 64 * sc + 36, 'NORTH ATLANTIC TRADE-WIND ROUTE', { size: 28, weight: 900, fill: '#ffffff', halo: '#111111', haloW: 0 })}

    <!-- Left Main Panel Labels (>= 28px!) -->
    ${mapLabel(...pt(166, 200), '“VIRGINIA”', { size: 36, weight: 900, halo: '#f7f8fa', haloW: 8, sub: '(Algonquin Lands)', subSize: 28 })}
    ${mapLabel(...pt(548, 250), 'Western', { size: 30, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4, sub: 'Atlantic Ocean', subSize: 28 })}
    ${mapLabel(...pt(330, 326), 'Albemarle', { size: 28, family: 'Georgia,serif', italic: true, fill: '#475569', halo: '#f3f5f8', haloW: 4 })}
    <line x1="${pt(438, 434)[0].toFixed(1)}" y1="${pt(438, 434)[1].toFixed(1)}" x2="${pt(404, 434)[0].toFixed(1)}" y2="${pt(404, 434)[1].toFixed(1)}" stroke="#27272a" stroke-width="2.6"/>
    <circle cx="${pt(404, 434)[0].toFixed(1)}" cy="${pt(404, 434)[1].toFixed(1)}" r="5.5" fill="#27272a" stroke="#ffffff" stroke-width="2"/>
    ${mapLabel(...pt(410, 260), 'Planned 1587', { size: 28, weight: 800, fill: '#27272a', halo: '#f3f5f8', haloW: 6, anchor: 'start', sub: '(abandoned)', subSize: 28 })}
    ${mapLabel(...pt(444, 434), 'Outer Banks', { size: 28, weight: 800, fill: '#27272a', halo: '#f3f5f8', haloW: 6, anchor: 'start' })}
    ${cityDot(...pt(230.0, 473.4), 'Secotan', { dx: -16, dy: 8, anchor: 'end', size: 28 })}

    <!-- Right Inset Labels (exact verified source-SVG coords, >= 28px = 7.94pt!) -->
    ${cityDot(...pt(1010.2, 165.6), 'Plymouth', { dx: -22, dy: 4, anchor: 'end', size: 28, sub: '(1588 Armada Delay)', subSize: 28 })}
    ${mapLabel(...pt(1022, 232), 'SPAIN', { size: 28, weight: 900, halo: '#f7f8fa' })}
    ${cityDot(...pt(975.9, 268.8), 'Canary Is.', { dx: -20, dy: 6, anchor: 'end', size: 28 })}
    ${cityDot(...pt(931.2, 219.7), 'Azores', { dx: -14, dy: -8, anchor: 'end', size: 28 })}
    ${cityDot(...pt(747.2, 232.9), 'Roanoke', { dx: 16, dy: 24, anchor: 'start', size: 28 })}
    ${mapLabel(...pt(896, 332), '← NE Trade Winds', { size: 28, weight: 800, halo: '#f3f5f8', haloW: 5 })}

    ${renderEvPins}

    ${titleCartouche({ x: 34, y: 34, w: 690, h: 138, kicker: '1584–AUG 1590 · OPTION B4 (KT 3)', title: 'Raleigh’s Virginia Colonies', sub: 'Roanoke, Tiger grounding & “CROATOAN”', kickerSize: 28, titleSize: 40, subSize: 28 })}
    ${compassEngraved(Math.round(ox + 636 * sc), 94, 34)}
  </g>
  ${keyStrip({
    y: MAP_BOT, w: W - 24, h: H - MAP_BOT - 12, cols: 3, fontSize: 28, rowStep: 50,
    items: [
      ...pins.map((p) => ({ n: p.n, dark: p.dark, label: p.label })),
      { swatch: { type: 'line', stroke: '#111111', dash: '10,6', sw: 4.5 }, label: 'Azores Return / 1587 Route' },
    ],
  })}
  ${doubleNeatline(W, H)}
</svg>`;
  return { id: 'eee_virginia', svg, W, H, printWMm: 250, minPtReq: 7.9, renderScale: 1.2 };
}

module.exports = { buildEee1558, buildEee1569, buildEee1588, buildEeeVirginia };
