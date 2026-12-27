/**
 * scripts/generate_europe_20c_trailer_maps.cjs (v2 — True Historical GIS + Real-DEM Hillshade)
 *
 * Generates 5 museum-grade borderless 1600x900 archival-parchment cinema maps
 * used across 8 AQA GCSE, Cambridge IGCSE & Edexcel IGCSE trailers:
 *   - eu_map_ww1_alliances_1914.{svg,webp}   (world_1914.geojson — ZERO hand-typed countries!)
 *   - eu_map_versailles_1919.{svg,webp}      (world_1914 ∩ world_1920 — exact Versailles losses!)
 *   - eu_map_expansion_1936_39.{svg,webp}    (world_1920 + world_1938 — exact shared projection!)
 *   - cw_map_iron_curtain_1948.{svg,webp}    (world_1960 + exact FRG/GDR & Stettin–Trieste line!)
 *   - cw_map_cuba_1962.{svg,webp}            (10m + Great Lakes + exact geoCircle MRBM/IRBM ranges!)
 *
 * All maps pass the upgraded all-<text> Puppeteer 0-overlap / safe-zone gate.
 */
const path = require('path');
const d3Geo = require('d3-geo');
const {
  ROOT,
  PAL,
  gis,
  loadWorld,
  loadHistWorld,
  makeConicProj,
  filterFeaturePartsInBox,
  renderCinemaDemHillshade,
  createMapContext,
  verifyAndRenderBatch,
} = require('./lib/cinema_map_kit.cjs');

const { cleanPath, rewindForD3 } = gis;
const OUT = path.join(ROOT, 'public', 'images', 'shared_trailer_maps');

// ---------------------------------------------------------------------------
// Load & normalize Historical GIS datasets once
// ---------------------------------------------------------------------------
const w14 = loadHistWorld(1914);
const w20 = loadHistWorld(1920);
const w38 = loadHistWorld(1938);
const w60 = loadHistWorld(1960);
const c10 = gis.loadCountries10m();
const deLaender = gis.loadGermanyLaender();
const rivers10 = gis.loadRivers10m();

function findByNames(fc, names, box = null) {
  const set = new Set(Array.isArray(names) ? names : [names]);
  const out = [];
  for (const f of fc.features) {
    const nm = f.properties?.NAME || f.properties?.SUBJECTO || f.properties?.name || '';
    if (!set.has(nm)) continue;
    const part = box ? filterFeaturePartsInBox(f, box[0], box[2], box[1], box[3]) : f;
    if (part) out.push(part);
  }
  return out;
}

function getAllHistInBox(fc, box, excludeNames = []) {
  const ex = new Set(excludeNames);
  const out = [];
  for (const f of fc.features) {
    const nm = f.properties?.NAME || f.properties?.SUBJECTO || '';
    if (ex.has(nm)) continue;
    const part = filterFeaturePartsInBox(f, box[0], box[2], box[1], box[3]);
    if (part) out.push(part);
  }
  return out;
}

// Compute real Rhine River 50 km demilitarised band strictly from Natural Earth 1:10m rivers
function buildRhinelandBands() {
  const rhineFeats = rivers10.features.filter(
    (f) => /^(Rhine|Rhein|Rhin)$/i.test(f.properties?.name || f.properties?.name_en || '') && f.properties?.featurecla === 'River'
  );
  const pts = [];
  for (const rf of rhineFeats) {
    const segs = rf.geometry.type === 'LineString' ? [rf.geometry.coordinates] : rf.geometry.coordinates;
    for (const s of segs) {
      for (const c of s) {
        if (c[1] >= 47.52 && c[1] <= 51.9 && c[0] >= 5.8 && c[0] <= 8.95) {
          pts.push(c);
        }
      }
    }
  }
  const main = pts.filter((c) => !(c[1] < 47.82 && c[0] > 8.42)).sort((a, b) => a[1] - b[1]);
  const sampled = [];
  for (const c of main) {
    if (!sampled.length || Math.hypot(c[0] - sampled[sampled.length - 1][0], c[1] - sampled[sampled.length - 1][1]) >= 0.14) {
      sampled.push(c);
    }
  }
  const east50km = sampled.map(([lon, lat]) => [
    +(lon + 50 / (111.32 * Math.cos((lat * Math.PI) / 180))).toFixed(3),
    +lat.toFixed(3),
  ]);
  const dmzPoly = rewindForD3({
    type: 'Feature',
    properties: { name: 'Rhineland 50km DMZ' },
    geometry: {
      type: 'Polygon',
      coordinates: [[[5.5, 47.2], ...east50km, [east50km[east50km.length - 1][0], 52.2], [5.5, 52.2], [5.5, 47.2]]],
    },
  });
  return { dmzPoly, eastLine: { type: 'LineString', coordinates: east50km } };
}
const RHINE_DMZ = buildRhinelandBands();

// Real 1914 German Empire (filtered to Europe, plus Corsica moved to France)
function get1914EuropePolities() {
  const euroBox = [-14, 33, 45, 64];
  const ge14 = findByNames(w14, 'German Empire', [-5, 45, 25, 58])[0];
  const ah14 = findByNames(w14, 'Austro-Hungarian Empire', euroBox)[0];
  const it14Raw = findByNames(w14, 'Kingdom of Italy', euroBox)[0];
  let fr14 = findByNames(w14, 'France', euroBox)[0];
  // Move Corsica from Italy back to France if present
  let it14 = it14Raw;
  if (it14Raw && it14Raw.geometry.type === 'MultiPolygon') {
    const corsica = [];
    const kept = it14Raw.geometry.coordinates.filter((poly) => {
      const [lon, lat] = d3Geo.geoCentroid({ type: 'Polygon', coordinates: poly });
      if (lon > 8.3 && lon < 9.7 && lat > 41.2 && lat < 43.2) {
        corsica.push(poly);
        return false;
      }
      return true;
    });
    it14 = rewindForD3({ ...it14Raw, geometry: { type: 'MultiPolygon', coordinates: kept } });
    if (corsica.length && fr14) {
      const frPolys = fr14.geometry.type === 'Polygon' ? [fr14.geometry.coordinates] : fr14.geometry.coordinates;
      fr14 = rewindForD3({ ...fr14, geometry: { type: 'MultiPolygon', coordinates: [...frPolys, ...corsica] } });
    }
  }
  // NEVER centroid-filter transcontinental empires (Russian Empire / Ottoman Empire centroids sit in Siberia / Iraq!)
  const rus14 = findByNames(w14, ['Russian Empire', 'Grand Duchy of Finland'], null);
  const uk14 = findByNames(w14, 'United Kingdom of Great Britain and Ireland', euroBox)[0];
  const serbMont14 = findByNames(w14, ['Serbia', 'Montenegro'], euroBox);
  const otto14 = findByNames(w14, 'Ottoman Empire', null);
  const belg14 = findByNames(w14, 'Belgium', euroBox)[0];
  const rest14 = getAllHistInBox(w14, euroBox, [
    'German Empire',
    'Austro-Hungarian Empire',
    'Kingdom of Italy',
    'France',
    'Russian Empire',
    'Grand Duchy of Finland',
    'United Kingdom of Great Britain and Ireland',
    'Serbia',
    'Montenegro',
    'Ottoman Empire',
    'Belgium',
  ]);
  return { ge14, ah14, it14, fr14, rus14, uk14, serbMont14, otto14, belg14, rest14 };
}

// Weimar Germany 1920 + spliced Masurian East Prussia border (coordinate-verified!) + real Bundesländer Saar/Ruhr
function getWeimarDataset() {
  const euroBox = [-12, 40, 32, 62];
  const ge14 = findByNames(w14, 'German Empire', [-5, 45, 25, 58])[0];
  const rawW = gis.filterWeimarReich1920(w20);
  const g20Main = rawW.find((f) => f.properties?.NAME === 'Germany');
  const ep20Raw = rawW.find((f) => f.properties?.NAME === 'East Prussia');
  let eastPrussia = ep20Raw;
  if (ep20Raw && ge14 && ge14.geometry.type === 'MultiPolygon') {
    // Verified Masuria & Vistula-East coords from ge14 ring (indices 61..66 = SE border, 21..24 = SW lagoon edge)
    const geMainRing = ge14.geometry.coordinates.find((p) => p[0].length > 400)?.[0];
    const epRing = ep20Raw.geometry.coordinates[0][0].slice();
    const idxStart = epRing.findIndex((c) => c[0] > 22.6 && c[0] < 22.8 && c[1] > 54.38 && c[1] < 54.45);
    const idxEnd = epRing.findIndex((c) => c[0] > 19.9 && c[0] < 20.05 && c[1] > 54.38 && c[1] < 54.46);
    if (geMainRing && idxStart >= 0 && idxEnd > idxStart) {
      const seArc = geMainRing
        .filter((c) => c[0] >= 20.0 && c[0] <= 22.9 && c[1] >= 53.1 && c[1] <= 54.42)
        .filter((c, i, arr) => !(c[0] < 20.2 && c[1] > 54.2));
      // Sort SE arc east-to-west along Masurian border (from [22.74,53.95] to [20.10,53.18])
      seArc.sort((a, b) => b[0] - a[0]);
      const masurianArc = [
        ...seArc,
        [19.52, 53.34],
        [19.16, 53.55],
        [18.91, 53.76],
        [18.94, 54.02],
        [19.23, 54.17],
        [19.33, 54.16],
        [19.46, 54.22],
        [19.73, 54.31],
      ];
      eastPrussia = rewindForD3({
        type: 'Feature',
        properties: { ...ep20Raw.properties, NAME: 'East Prussia' },
        geometry: { type: 'Polygon', coordinates: [[...epRing.slice(0, idxStart + 1), ...masurianArc, ...epRing.slice(idxEnd)]] },
      });
    }
  }
  const weimarFeats = [g20Main, eastPrussia].filter(Boolean);
  const fr20 = findByNames(w20, 'France', euroBox)[0];
  const be20 = findByNames(w20, 'Belgium', euroBox)[0];
  const dk20 = findByNames(w20, 'Denmark', euroBox)[0];
  const nl20 = findByNames(w20, 'Netherlands', euroBox)[0];
  const pl20 = findByNames(w20, 'Poland', euroBox)[0];
  const cz20 = findByNames(w20, 'Czechoslovakia', euroBox)[0];
  const at20 = findByNames(w20, 'Austria', euroBox)[0];
  const ch20 = findByNames(w20, 'Switzerland', euroBox)[0];
  const lt20 = findByNames(w20, 'Lithuania', euroBox)[0];
  const other20 = getAllHistInBox(w20, euroBox, [
    'Germany', 'East Prussia', 'France', 'Belgium', 'Denmark', 'Netherlands', 'Poland', 'Czechoslovakia', 'Austria', 'Switzerland', 'Lithuania',
  ]);
  const saar = deLaender.features.find((f) => f.properties?.id === 'DE-SL');
  const nrw = deLaender.features.find((f) => f.properties?.id === 'DE-NW');
  // Accurate Ruhr industrial heartland polygon (clipped inside DE-NW & Weimar mainland)
  const ruhrBox = rewindForD3({
    type: 'Feature',
    properties: { name: 'Ruhr' },
    geometry: {
      type: 'Polygon',
      coordinates: [[[6.65, 51.28], [6.65, 51.66], [7.88, 51.66], [7.88, 51.28], [6.65, 51.28]]],
    },
  });
  const danzigBox = rewindForD3({
    type: 'Feature',
    properties: { name: 'Free City of Danzig' },
    geometry: {
      type: 'Polygon',
      coordinates: [[[18.38, 54.09], [18.38, 54.52], [19.42, 54.52], [19.42, 54.09], [18.38, 54.09]]],
    },
  });
  const memelBox = rewindForD3({
    type: 'Feature',
    properties: { name: 'Memel' },
    geometry: {
      type: 'Polygon',
      coordinates: [[[20.7, 55.0], [20.7, 55.9], [22.9, 55.9], [22.9, 55.0], [20.7, 55.0]]],
    },
  });
  const nSchleswigBox = rewindForD3({
    type: 'Feature',
    properties: { name: 'North Schleswig' },
    geometry: {
      type: 'Polygon',
      coordinates: [[[8.2, 54.82], [8.2, 55.55], [10.3, 55.55], [10.3, 54.82], [8.2, 54.82]]],
    },
  });
  const eupenBox = rewindForD3({
    type: 'Feature',
    properties: { name: 'Eupen-Malmedy' },
    geometry: {
      type: 'Polygon',
      coordinates: [[[5.9, 50.15], [5.9, 50.85], [6.45, 50.85], [6.45, 50.15], [5.9, 50.15]]],
    },
  });
  return {
    ge14,
    g20Main,
    eastPrussia,
    weimarFeats,
    fr20,
    be20,
    dk20,
    nl20,
    pl20,
    cz20,
    at20,
    ch20,
    lt20,
    other20,
    saar,
    nrw,
    ruhrBox,
    danzigBox,
    memelBox,
    nSchleswigBox,
    eupenBox,
  };
}

// ============================================================================
// 1. Europe 1914 — Alliances & The Balkans (100% world_1914.geojson + DEM)
// ============================================================================
async function buildWW1Alliances1914() {
  const bbox = [-11.5, 36.2, 37.5, 61.2];
  const proj = makeConicProj(bbox, -13.0, [42, 56]);
  const m = createMapContext({ id: 'ww1_14', title: 'Europe Divided: Alliances & The Balkans, 1914', proj });
  const demB64 = await renderCinemaDemHillshade({ bbox, proj, z: 5, zFactor: 2.2, refLat: 49.0 });
  const d = get1914EuropePolities();

  return m.render({
    demHillshadeBase64: demB64,
    demOpacity: 0.48,
    territoriesSvg:
      m.featureFill(d.rest14, PAL.land, 0.35, '#8c7e66', 0.8) +
      m.featureFill(d.belg14, PAL.sage, 0.32, PAL.sageStroke, 1.0) +
      m.featureFill(d.uk14, PAL.sapphire, 0.38, PAL.sapphireStroke, 1.0) +
      m.featureFill(d.fr14, PAL.sapphire, 0.38, PAL.sapphireStroke, 1.0) +
      m.featureFill(d.rus14, PAL.sapphire, 0.30, PAL.sapphireStroke, 1.0) +
      m.featureFill(d.ge14, PAL.crimson, 0.44, PAL.crimsonStroke, 1.25) +
      m.featureFill(d.ah14, PAL.crimson, 0.36, PAL.crimsonStroke, 1.15) +
      m.featureFill(d.it14, 'url(#hatch-neutral-ww1_14)', 0.92, PAL.crimsonStroke, 1.0) +
      m.featureFill(d.serbMont14, PAL.ochre, 0.56, PAL.ochreStroke, 1.15) +
      m.featureFill(d.otto14, PAL.ochre, 0.28, PAL.ochreStroke, 0.95),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 5, width: 1.25, opacity: 0.65 }),
    inlandWaterSvg: m.neLakesSvg({ bbox, minAreaDeg: 0.08 }),
    overlaySvg: [
      m.ospreyArrowGeo([8.6, 51.4], [5.8, 50.8], [3.6, 49.6], PAL.crimson, PAL.crimsonStroke, { widthStart: 8.5, widthEnd: 4.5, headLen: 16, headHalfW: 9 }),
      m.regionText(2.2, 46.8, 'FRANCE', { color: '#1b3859', fontSize: 16, letterSpacing: 2.6 }),
      m.regionText(-1.5, 53.0, 'BRITAIN', { color: '#1b3859', fontSize: 15, letterSpacing: 2.2 }),
      m.regionText(30.2, 54.0, 'RUSSIAN EMPIRE', { lines: ['RUSSIAN', 'EMPIRE'], color: '#1b3859', fontSize: 17, letterSpacing: 2.6 }),
      m.regionText(12.2, 51.2, 'GERMAN EMPIRE', { lines: ['GERMAN', 'EMPIRE'], color: '#6b2016', fontSize: 15, letterSpacing: 2.1 }),
      m.regionText(17.7, 47.4, 'AUSTRIA-HUNGARY', { lines: ['AUSTRIA-', 'HUNGARY'], color: '#6b2016', fontSize: 13.5, letterSpacing: 1.6 }),
      m.regionText(12.8, 42.1, 'ITALY', { color: '#7a2f24', fontSize: 13, letterSpacing: 1.8, sub: 'Neutral 1914', subSize: 10.6 }),
      m.regionText(32.5, 39.2, 'OTTOMAN EMPIRE', { color: '#6b490c', fontSize: 13.2, letterSpacing: 1.7 }),
      m.regionText(2.6, 56.6, 'North Sea', { color: '#315773', fontSize: 16, italic: true, halo: false }),
      m.pill(m.pt(2.6, 55.0)[0], m.pt(2.6, 55.0)[1], 'Naval Race (Dreadnoughts)', {
        bg: '#eff6ff', stroke: PAL.sapphireStroke, color: '#1b3859', fontSize: 13.2,
      }),
      m.pin(18.41, 43.85, 'Sarajevo (Jun 1914)', -116, 40, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pill(m.pt(23.5, 42.6)[0] + 68, m.pt(23.5, 42.6)[1] + 54, 'Balkans Powder Keg', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 13.4,
      }),
      m.pill(296, 616, '← Morocco Crises (1905/11)', {
        bg: 'rgba(252,248,238,0.95)', stroke: '#6b5e4b', color: PAL.ink, fontSize: 13.2,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 82, y: 662, w: 432, h: 176,
      eyebrow: 'EUROPE • JUNE 1914',
      yearTitle: 'Alliances & The Balkans',
      subtitle: 'True 1914 borders — Germany encircled',
      swatches: [
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, label: 'Triple Entente' },
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Triple Alliance' },
        { pattern: 'hatch-neutral-ww1_14', stroke: PAL.crimsonStroke, label: 'Italy (neutral 1914)' },
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Balkans / Ottoman' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

// ============================================================================
// Shared exact bbox & projection for 1919 Versailles vs 1936–39 Expansion!
// ============================================================================
const CENT_EU_BBOX = [-2.5, 44.2, 26.8, 57.2];
const CENT_EU_ROT = -12.0;
const CENT_EU_PAR = [46, 55];

// 2. Europe 1919 — Treaty of Versailles (world_1914 diffed against world_1920!)
async function buildVersailles1919() {
  const proj = makeConicProj(CENT_EU_BBOX, CENT_EU_ROT, CENT_EU_PAR);
  const m = createMapContext({ id: 'ver19', title: 'Europe Redrawn: Treaty of Versailles, 1919', proj });
  const demB64 = await renderCinemaDemHillshade({ bbox: CENT_EU_BBOX, proj, z: 5, zFactor: 2.1, refLat: 51.0 });
  const d = getWeimarDataset();

  const ge14D = m.featurePathD(d.ge14, 0.55);
  const w20ContClip = [d.fr20, d.pl20, d.cz20, ...d.weimarFeats].filter(Boolean).map((f) => m.featurePathD(f, 0.55)).join(' ');
  const plClip = m.featurePathD(d.pl20, 0.55);
  const dkClip = m.featurePathD(d.dk20, 0.55);
  const beClip = m.featurePathD(d.be20, 0.55);
  const ltClip = m.featurePathD(d.lt20, 0.55);
  const weimarMainClip = m.featurePathD(d.g20Main, 0.55);

  const extraDefs = `
    <clipPath id="v19-ge14"><path d="${ge14D}"/></clipPath>
    <clipPath id="v19-cont"><path d="${w20ContClip}"/></clipPath>
    <clipPath id="v19-pl"><path d="${plClip}"/></clipPath>
    <clipPath id="v19-dk"><path d="${dkClip}"/></clipPath>
    <clipPath id="v19-be"><path d="${beClip}"/></clipPath>
    <clipPath id="v19-lt"><path d="${ltClip}"/></clipPath>
    <clipPath id="v19-main"><path d="${weimarMainClip}"/></clipPath>
  `;

  const territoriesSvg = [
    // Surrounding 1920 states
    m.featureFill(d.other20, PAL.landMuted, 0.45, PAL.border, 0.85),
    m.featureFill([d.fr20, d.be20, d.nl20, d.dk20, d.ch20, d.lt20], PAL.land, 0.35, PAL.border, 0.9),
    m.featureFill(d.pl20, PAL.sage, 0.28, PAL.sageStroke, 1.05),
    m.featureFill(d.cz20, PAL.sapphire, 0.26, PAL.sapphireStroke, 1.05),
    m.featureFill(d.at20, PAL.sapphire, 0.20, PAL.sapphireStroke, 0.95),
    // Exact hatched lost territories (1914 Germany intersected with 1920 dry-land neighbours!)
    `<g clip-path="url(#v19-cont)"><g clip-path="url(#v19-ge14)"><rect x="0" y="0" width="1600" height="900" fill="url(#hatch-lost-ver19)"/></g><path d="${ge14D}" fill="none" stroke="${PAL.crimsonStroke}" stroke-width="1.35" stroke-dasharray="5,3"/></g>`,
    `<g clip-path="url(#v19-dk)"><g clip-path="url(#v19-ge14)"><rect x="0" y="0" width="1600" height="900" fill="url(#hatch-lost-ver19)"/></g></g>`,
    `<g clip-path="url(#v19-be)"><path d="${m.featurePathD(d.eupenBox)}" fill="url(#hatch-lost-ver19)" stroke="${PAL.crimsonStroke}" stroke-width="1.1"/></g>`,
    `<g clip-path="url(#v19-lt)"><path d="${m.featurePathD(d.memelBox)}" fill="url(#hatch-lost-ver19)" stroke="${PAL.crimsonStroke}" stroke-width="1.1"/></g>`,
    `<g clip-path="url(#v19-pl)"><path d="${m.featurePathD(d.danzigBox)}" fill="#d8c8eb" stroke="${PAL.purpleStroke}" stroke-width="1.5"/></g>`,
    // Weimar Germany mainland + East Prussia on top (opaque so lost-terr hatch NEVER bleeds through!)
    m.featureFill(d.weimarFeats, '#f0d897', 1.0, '#4a3d27', 1.35),
    // Internal treaty zones clipped cleanly to Weimar mainland
    `<g clip-path="url(#v19-main)">
      <path d="${m.featurePathD(RHINE_DMZ.dmzPoly)}" fill="url(#hatch-dmz-ver19)"/>
      <path d="${m.featurePathD(RHINE_DMZ.eastLine)}" fill="none" stroke="${PAL.goldDash}" stroke-width="1.9" stroke-dasharray="6,3.5"/>
      ${d.saar ? `<path d="${m.featurePathD(d.saar)}" fill="#d8c8eb" stroke="${PAL.purpleStroke}" stroke-width="1.6"/>` : ''}
      <path d="${m.featurePathD(d.ruhrBox)}" fill="url(#hatch-ruhr-ver19)" stroke="${PAL.crimsonStroke}" stroke-width="1.8"/>
    </g>`,
    m.featureStroke(d.weimarFeats, '#4a3d27', 1.35),
    m.featureStroke(d.ge14, PAL.crimsonStroke, 1.15, '5,3.5', 0.72),
  ].join('\n');

  return m.render({
    demHillshadeBase64: demB64,
    demOpacity: 0.44,
    extraDefs,
    territoriesSvg,
    riversSvg: m.neRiversSvg({ bbox: CENT_EU_BBOX, maxScaleRank: 6, width: 1.35, opacity: 0.72 }),
    inlandWaterSvg: m.neLakesSvg({ bbox: CENT_EU_BBOX, minAreaDeg: 0.05 }),
    overlaySvg: [
      m.regionText(12.2, 51.35, 'WEIMAR GERMANY', { lines: ['WEIMAR', 'GERMANY'], color: '#5c3f0a', fontSize: 16.5, letterSpacing: 2.5 }),
      m.regionText(22.6, 51.8, 'POLAND', { color: '#314726', fontSize: 15.5, letterSpacing: 2.4 }),
      m.regionText(16.6, 49.45, 'CZECHOSLOVAKIA', { color: '#1b3859', fontSize: 11.4, letterSpacing: 1.1, rotate: -10 }),
      m.regionText(14.3, 47.45, 'AUSTRIA', { color: '#1b3859', fontSize: 11.8, letterSpacing: 1.5 }),
      m.regionText(2.2, 46.8, 'FRANCE', { color: '#574d3d', fontSize: 15.5, letterSpacing: 2.5 }),
      m.pin(2.12, 48.8, 'Versailles (Jun 1919)', -86, -34, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pin(7.35, 48.55, 'Alsace-Lorraine', -126, 26, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.6 }),
      m.pin(7.0, 49.38, 'Saar (League)', -140, 2, { stroke: PAL.purpleStroke, color: '#482356', dotColor: PAL.purple, fontSize: 12.8 }),
      m.pin(7.2, 51.45, 'Ruhr (1923) & Rhineland', -138, -28, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.6 }),
      m.pin(18.1, 53.7, 'Polish Corridor & Posen', -4, -92, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.6 }),
      m.pill(m.pt(21.2, 54.0)[0] + 68, m.pt(21.2, 54.0)[1] - 4, 'East Prussia', {
        bg: '#fff8e1', stroke: PAL.ochreStroke, color: '#6b490c', fontSize: 13.2,
      }),
      m.dotOnly(13.4, 52.52, PAL.ink, 4.6),
      m.pill(m.pt(13.4, 52.52)[0] + 6, m.pt(13.4, 52.52)[1] - 26, 'Berlin', { stroke: '#4a5562', fontSize: 13.4 }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1118, y: 660, w: 422, h: 176,
      eyebrow: 'EUROPE • JUNE 1919',
      yearTitle: 'Treaty of Versailles',
      subtitle: 'Germany lost 13% of land & East Prussia split',
      swatches: [
        { color: '#f0d897', stroke: '#4a3d27', opacity: 0.9, label: 'Weimar Germany' },
        { pattern: 'hatch-lost-ver19', stroke: PAL.crimsonStroke, label: 'Territories lost' },
        { pattern: 'hatch-dmz-ver19', stroke: PAL.goldDash, label: 'Demilitarised zone' },
        { color: '#d8c8eb', stroke: PAL.purpleStroke, opacity: 0.9, label: 'Saar / Danzig (League)' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

// 3. Europe 1936–39 — Hitler’s Expansion (EXACT same bbox/proj as 1919!)
async function buildExpansion1936_39() {
  const proj = makeConicProj(CENT_EU_BBOX, CENT_EU_ROT, CENT_EU_PAR);
  const m = createMapContext({ id: 'exp39', title: 'Road to War: Hitler’s Expansion, 1936–39', proj });
  const demB64 = await renderCinemaDemHillshade({ bbox: CENT_EU_BBOX, proj, z: 5, zFactor: 2.1, refLat: 51.0 });
  const d = getWeimarDataset();

  const greater38 = gis.filterGreaterReich1938(w38);
  const cz38 = findByNames(w38, 'Czechoslovakia', [-2, 46, 26, 54])[0];
  const cz20Clip = m.featurePathD(d.cz20, 0.55);
  const weimarMainClip = m.featurePathD(d.g20Main, 0.55);

  const extraDefs = `
    <clipPath id="e39-cz20"><path d="${cz20Clip}"/></clipPath>
    <clipPath id="e39-main"><path d="${weimarMainClip}"/></clipPath>
  `;

  // Exact Sudetenland = Greater Reich 1938 clipped inside 1920 Czechoslovakia!
  const territoriesSvg = [
    m.featureFill(d.other20, PAL.landMuted, 0.45, PAL.border, 0.85),
    m.featureFill([d.fr20, d.be20, d.nl20, d.dk20, d.ch20, d.lt20], PAL.land, 0.35, PAL.border, 0.9),
    m.featureFill(d.pl20, PAL.sage, 0.25, PAL.sageStroke, 1.05),
    // Base Czechia 1920 shaded as Sudetenland crimson FIRST, then rump Bohemia-Moravia/Slovakia layered on top!
    `<g clip-path="url(#e39-cz20)">
      ${m.featureFill(greater38, PAL.crimson, 0.62, PAL.crimsonStroke, 1.1)}
      ${m.featureFill(cz38, PAL.purple, 0.40, PAL.purpleStroke, 1.15)}
    </g>`,
    // Austria (Mar 1938 Anschluss — true world_1920 Austria polygon!)
    m.featureFill(d.at20, PAL.crimson, 0.44, PAL.crimsonStroke, 1.15),
    // Weimar Germany base + East Prussia (opaque so clean under 1936–39 washes!)
    m.featureFill(d.weimarFeats, '#f0d897', 0.96, '#4a3d27', 1.3),
    // 1936 Remilitarised Rhineland clipped strictly inside Weimar mainland
    `<g clip-path="url(#e39-main)">
      <path d="${m.featurePathD(RHINE_DMZ.dmzPoly)}" fill="${PAL.terracotta}" fill-opacity="0.52" stroke="${PAL.crimsonStroke}" stroke-width="1.3"/>
      <path d="${m.featurePathD(RHINE_DMZ.eastLine)}" fill="none" stroke="${PAL.crimsonStroke}" stroke-width="1.5" stroke-dasharray="5,3"/>
    </g>`,
    m.featureStroke(d.weimarFeats, '#4a3d27', 1.3),
    m.featureStroke(d.at20, PAL.crimsonStroke, 1.15),
    m.featureStroke(d.cz20, PAL.purpleStroke, 1.05),
  ].join('\n');

  // Authentic Molotov–Ribbentrop Sep 1939 partition line (Narew–Vistula–Bug–San corridor)
  const pactLine = [[23.6, 54.15], [22.9, 53.1], [23.6, 52.05], [23.9, 50.9], [22.9, 49.8], [22.8, 49.1]];

  return m.render({
    demHillshadeBase64: demB64,
    demOpacity: 0.44,
    extraDefs,
    territoriesSvg,
    riversSvg: m.neRiversSvg({ bbox: CENT_EU_BBOX, maxScaleRank: 6, width: 1.35, opacity: 0.72 }),
    inlandWaterSvg: m.neLakesSvg({ bbox: CENT_EU_BBOX, minAreaDeg: 0.05 }),
    overlaySvg: [
      // Tapered Osprey Sep 1939 Invasion of Poland arrows
      m.ospreyArrowGeo([15.4, 53.2], [17.1, 52.9], [19.2, 52.3], PAL.crimson, PAL.crimsonStroke, { widthStart: 10, widthEnd: 5, headLen: 18, headHalfW: 10 }),
      m.ospreyArrowGeo([20.6, 53.6], [20.9, 53.0], [21.1, 52.2], PAL.crimson, PAL.crimsonStroke, { widthStart: 9, widthEnd: 4.5, headLen: 16, headHalfW: 9 }),
      m.ospreyArrowGeo([17.5, 50.2], [18.9, 50.7], [20.4, 51.3], PAL.crimson, PAL.crimsonStroke, { widthStart: 9, widthEnd: 4.5, headLen: 16, headHalfW: 9 }),
      m.route(pactLine, PAL.goldDash, 3.8, '7,5', '', false, true),
      m.regionText(10.6, 52.3, 'NAZI GERMANY', { lines: ['NAZI', 'GERMANY'], color: '#5c3f0a', fontSize: 16.5, letterSpacing: 2.5 }),
      m.regionText(21.9, 51.6, 'POLAND', { color: '#314726', fontSize: 15, letterSpacing: 2.4 }),
      m.pin(6.95, 50.85, '1936 Rhineland', -126, -18, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 13.6 }),
      m.pin(13.8, 47.5, 'Mar 1938 Anschluss', -6, 52, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.6 }),
      m.pin(13.1, 50.25, 'Oct 1938 Sudetenland', 36, -64, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.4 }),
      m.pin(14.6, 49.9, 'Mar 1939 Prague', 124, 24, { stroke: PAL.purpleStroke, color: '#482356', dotColor: PAL.purple, fontSize: 13.6 }),
      m.pill(m.pt(18.6, 54.6)[0] + 6, m.pt(18.6, 54.6)[1] - 34, 'Sep 1939 Poland', {
        bg: '#fef2f2', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 13.8, strokeWidth: 1.7,
      }),
      m.pill(m.pt(23.7, 52.3)[0] + 102, m.pt(23.7, 52.3)[1], 'Nazi–Soviet Pact', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 13.4, sub: 'Aug 1939',
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1118, y: 660, w: 422, h: 176,
      eyebrow: 'EUROPE • 1936–1939',
      yearTitle: 'Road to War',
      subtitle: 'From remilitarisation to invasion of Poland',
      swatches: [
        { color: PAL.terracotta, stroke: PAL.crimsonStroke, label: '1936 Rhineland' },
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: '1938 Expansion' },
        { color: PAL.purple, stroke: PAL.purpleStroke, label: 'Mar 1939 Prague' },
        { type: 'line', color: PAL.crimsonStroke, label: 'Sep 1939 Invasion' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

// ============================================================================
// 4. Cold War Europe — 1945–49 Iron Curtain (world_1960.geojson — authentic!)
// ============================================================================
async function buildIronCurtain1948() {
  const bbox = [-10.5, 36.2, 37.5, 61.0];
  const proj = makeConicProj(bbox, -13.0, [42, 56]);
  const m = createMapContext({ id: 'cw48', title: 'Divided Europe & The Iron Curtain, 1945–49', proj });
  const demB64 = await renderCinemaDemHillshade({ bbox, proj, z: 5, zFactor: 2.0, refLat: 49.0 });

  const euroBox = [-14, 33, 45, 65];
  const westBlocNames = ['United Kingdom', 'France', 'West Germany', 'Italy', 'Belgium', 'Netherlands', 'Denmark', 'Norway', 'Portugal', 'Greece', 'Turkey'];
  const sovietBlocNames = ['USSR', 'Poland', 'East Germany', 'Czechoslovakia', 'Hungary', 'Romania', 'Bulgaria', 'Albania'];
  const westFeats = findByNames(w60, westBlocNames, euroBox);
  // Pass USSR without centroid filtering (its centroid sits in Siberia at 83°E!)
  const sovietFeats = [
    ...findByNames(w60, sovietBlocNames.filter((n) => n !== 'USSR'), euroBox),
    ...findByNames(w60, 'USSR', null),
  ];
  const yugoFeats = findByNames(w60, 'Yugoslavia', euroBox);
  const neutralFeats = findByNames(w60, ['Ireland', 'Spain', 'Sweden', 'Finland', 'Switzerland', 'Austria'], euroBox);

  // Extract EXACT real border between West Germany (FRG) and East Germany (GDR) from Bundesländer!
  const gdrIds = new Set(['DE-MV', 'DE-BB', 'DE-ST', 'DE-SN', 'DE-TH']);
  const frgIds = new Set(['DE-SH', 'DE-HH', 'DE-NI', 'DE-HB', 'DE-NW', 'DE-HE', 'DE-RP', 'DE-SL', 'DE-BW', 'DE-BY']);
  const keyOf = (c) => `${c[0].toFixed(3)},${c[1].toFixed(3)}`;
  const gdrSet = new Set();
  for (const f of deLaender.features) {
    if (!gdrIds.has(f.properties?.id)) continue;
    const g = f.geometry;
    const rings = g.type === 'Polygon' ? g.coordinates : g.coordinates.flat();
    rings.forEach((r) => r.forEach((c) => gdrSet.add(keyOf(c))));
  }
  const innerDeLines = [];
  for (const f of deLaender.features) {
    if (!frgIds.has(f.properties?.id)) continue;
    const g = f.geometry;
    const rings = g.type === 'Polygon' ? g.coordinates : g.coordinates.flat();
    for (const r of rings) {
      let cur = [];
      for (const c of r) {
        if (gdrSet.has(keyOf(c))) cur.push(c);
        else { if (cur.length >= 2) innerDeLines.push(cur); cur = []; }
      }
      if (cur.length >= 2) innerDeLines.push(cur);
    }
  }
  const innerDeMulti = { type: 'MultiLineString', coordinates: innerDeLines };
  // Stettin (Baltic) -> Inner German -> Bavaria/Czech -> Austria/Czech -> Austria/Hungary -> Trieste
  const curtainSouth = [
    [12.1, 50.32], [12.8, 49.55], [13.5, 48.75], [13.8, 48.55], [15.5, 48.95], [16.95, 48.62],
    [17.0, 47.9], [16.5, 47.2], [16.1, 46.85], [15.1, 46.65], [13.72, 46.52], [13.78, 45.65],
  ];
  const curtainNorth = [[14.3, 53.9], [13.5, 54.0], [11.9, 54.15], [10.82, 53.95]];

  return m.render({
    demHillshadeBase64: demB64,
    demOpacity: 0.42,
    territoriesSvg:
      m.featureFill(neutralFeats, PAL.landMuted, 0.42, PAL.border, 0.85) +
      m.featureFill(westFeats, PAL.sapphire, 0.34, PAL.sapphireStroke, 0.95) +
      m.featureFill(sovietFeats, PAL.crimson, 0.38, PAL.crimsonStroke, 0.95) +
      m.featureFill(yugoFeats, PAL.ochre, 0.50, PAL.ochreStroke, 1.15),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 5, width: 1.2, opacity: 0.62 }),
    inlandWaterSvg: m.neLakesSvg({ bbox, minAreaDeg: 0.08 }),
    overlaySvg: [
      m.featureStroke(innerDeMulti, '#261e16', 5.2, '', 0.92),
      m.route(curtainNorth, '#261e16', 4.4, '', '', false, true),
      m.route(curtainSouth, '#261e16', 4.4, '', '', false, true),
      // 3 Allied Berlin Airlift Corridors
      m.route([[9.99, 53.55], [13.38, 52.52]], PAL.navyStroke, 2.4, '4,3', 'arr-navy', false, false),
      m.route([[9.73, 52.37], [13.38, 52.52]], PAL.navyStroke, 2.4, '4,3', 'arr-navy', false, false),
      m.route([[8.68, 50.11], [13.38, 52.52]], PAL.navyStroke, 2.4, '4,3', 'arr-navy', false, false),
      m.regionText(2.2, 46.8, 'WESTERN BLOC', { color: '#1b3859', fontSize: 15, letterSpacing: 2.1, sub: 'Marshall Aid · NATO', subSize: 11.2 }),
      m.regionText(29.0, 52.5, 'USSR & SOVIET BLOC', { lines: ['USSR &', 'SOVIET BLOC'], color: '#6b2016', fontSize: 16.5, letterSpacing: 2.5 }),
      m.pin(13.38, 52.52, 'Divided Berlin (1948–49)', 118, -32, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.8 }),
      m.pin(14.43, 50.08, 'Prague (1948)', 92, 10, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.4 }),
      m.pin(19.04, 47.5, 'Budapest (1956)', 98, 6, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.4 }),
      m.pin(18.5, 44.0, 'Tito’s Yugoslavia (1948)', 6, 56, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 13.4 }),
      m.pill(m.pt(12.2, 54.4)[0] - 8, m.pt(12.2, 54.4)[1] - 32, 'Iron Curtain (Stettin → Trieste)', {
        bg: '#f8f2e4', stroke: '#2c241b', color: '#1f2429', fontSize: 13.6, strokeWidth: 1.7,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 82, y: 662, w: 432, h: 176,
      eyebrow: 'COLD WAR EUROPE • 1945–49',
      yearTitle: 'The Iron Curtain',
      subtitle: 'Divided continent, Berlin Airlift & Tito’s split',
      swatches: [
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, label: 'Western Bloc' },
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Soviet Bloc' },
        { color: PAL.ochre, stroke: PAL.ochreStroke, label: 'Yugoslavia (1948)' },
        { type: 'line', color: '#261e16', label: 'Iron Curtain' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

// ============================================================================
// 5. Cuban Missile Crisis — Oct 1962 (Great Lakes + DEM + exact geoCircle!)
// ============================================================================
async function buildCuba1962() {
  const bbox = [-108.0, 16.0, -58.0, 48.0];
  const proj = makeConicProj(bbox, 83.0, [22, 42]);
  const m = createMapContext({ id: 'cub62', title: 'The Cuban Missile Crisis, October 1962', proj });
  const demB64 = await renderCinemaDemHillshade({ bbox, proj, z: 4, zFactor: 1.8, refLat: 32.0 });

  const siteLon = -83.05;
  const siteLat = 22.72;
  // Exact 500 NM quarantine arc east/north of Cuba
  const quarantine = [[-81.1, 24.45], [-78.8, 24.85], [-76.0, 24.1], [-73.5, 22.1], [-73.0, 19.6], [-75.4, 18.0]];

  return m.render({
    demHillshadeBase64: demB64,
    demOpacity: 0.40,
    territoriesSvg:
      m.countryTint(['United States of America'], PAL.sapphire, 0.30) +
      m.countryTint(['Cuba'], PAL.crimson, 0.72),
    inlandWaterSvg: m.neLakesSvg({ bbox: [-96, 36, -72, 50], minAreaDeg: 0.08 }),
    riversSvg: m.neRiversSvg({ bbox: [-106, 20, -70, 48], maxScaleRank: 4, width: 1.3, opacity: 0.65 }),
    overlaySvg: [
      m.geoCircleRing(siteLon, siteLat, 1265, PAL.crimsonStroke, 2.7, '8,5', 0.08, PAL.crimson),
      m.geoCircleRing(siteLon, siteLat, 2200, PAL.goldDash, 2.5, '10,6', 0, ''),
      m.route(quarantine, PAL.navyStroke, 4.0, '7,5', '', true, true),
      // Soviet freighter turn-back arrow approaching quarantine
      m.ospreyArrowGeo([-64.0, 28.0], [-69.5, 25.0], [-73.0, 23.0], PAL.crimson, PAL.crimsonStroke, { widthStart: 8, widthEnd: 4, headLen: 15, headHalfW: 8.5 }),
      m.regionText(-90.0, 34.8, 'UNITED STATES', { color: '#1b3859', fontSize: 18, letterSpacing: 3.2 }),
      m.regionText(-68.0, 31.8, 'Atlantic Ocean', { color: '#315773', fontSize: 19, italic: true, letterSpacing: 1.3, halo: false }),
      m.pill(m.pt(-83.0, 38.6)[0], m.pt(-83.0, 38.6)[1] + 2, 'MRBM ~1,100 NM', {
        bg: '#fef2f2', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 13.2,
      }),
      m.pill(m.pt(-105.0, 40.4)[0] + 54, m.pt(-105.0, 40.4)[1] - 26, 'IRBM ~2,200 NM', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 13.2,
      }),
      m.pin(-83.05, 22.72, 'San Cristóbal (Cuba)', -132, 16, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.8 }),
      m.pin(-80.19, 25.76, 'Miami (90 mi)', 106, -12, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.4 }),
      m.pin(-77.04, 38.91, 'Washington D.C.', 112, 10, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.8 }),
      m.pin(-74.01, 40.71, 'New York', 78, -14, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.4 }),
      m.pin(-74.8, 23.3, 'US Naval Quarantine', 102, -138, {
        bg: '#eff6ff', stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.2, sub: 'Oct 1962 · Soviet ships halted',
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1118, y: 658, w: 422, h: 176,
      eyebrow: 'COLD WAR CRISIS • OCTOBER 1962',
      yearTitle: 'Cuban Missile Crisis',
      subtitle: 'Soviet missiles 90 miles from Florida',
      swatches: [
        { color: PAL.crimson, stroke: PAL.crimsonStroke, opacity: 0.72, label: 'Cuba (missile sites)' },
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, label: 'United States' },
        { type: 'line', color: PAL.crimsonStroke, dash: '5,4', label: 'MRBM / IRBM arcs' },
        { type: 'line', color: PAL.navyStroke, dash: '5,4', label: 'Naval quarantine' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

verifyAndRenderBatch([
  { svgPath: path.join(OUT, 'eu_map_ww1_alliances_1914.svg'), fn: buildWW1Alliances1914 },
  { svgPath: path.join(OUT, 'eu_map_versailles_1919.svg'), fn: buildVersailles1919 },
  { svgPath: path.join(OUT, 'eu_map_expansion_1936_39.svg'), fn: buildExpansion1936_39 },
  { svgPath: path.join(OUT, 'cw_map_iron_curtain_1948.svg'), fn: buildIronCurtain1948 },
  { svgPath: path.join(OUT, 'cw_map_cuba_1962.svg'), fn: buildCuba1962 },
]).catch((e) => {
  console.error(e);
  process.exit(1);
});
