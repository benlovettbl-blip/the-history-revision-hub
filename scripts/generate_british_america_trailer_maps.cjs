/**
 * scripts/generate_british_america_trailer_maps.cjs (v2 — Cinema Map Kit + Real-DEM)
 *
 * Compiles 3 bespoke borderless 1600x900 d3-geo archival-parchment cinema maps
 * for the British America (1713–83) Gen-2 Unit Trailer:
 *   1. ba_trailer_map_1713.{svg,webp} — 12 coastal colonies, New France, Indigenous Nations, Spanish Florida
 *   2. ba_trailer_map_1763.{svg,webp} — France erased, Proclamation Line, Pontiac / Fort Detroit, Spanish Louisiana
 *   3. ba_trailer_map_1783.{svg,webp} — United States vs British North America, Loyalist exiles, Indigenous lands exposed
 *
 * Exact shared projection & bounding box across all 3 maps for seamless trailer continuity.
 * Powered by cinema_map_kit.cjs v2 (Real-DEM Appalachians + NE 1:10m Great Lakes & Rivers + 0-overlap gate).
 */
const path = require('path');
const {
  PAL,
  ROOT,
  W,
  H,
  makeConicProj,
  smoothClosedRing,
  smoothOpenLine,
  renderCinemaDemHillshade,
  createMapContext,
  verifyAndRenderBatch,
} = require('./lib/cinema_map_kit.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'british_america', 'maps');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave3_maps_qa';

// Shared projection & bbox across all 3 cinema maps
const BBOX = [-96.5, 24.5, -55.0, 51.5];
const PROJ = makeConicProj(BBOX, 77, [30, 45]);

// British America custom historical palette extensions
const BA = {
  britain: PAL.crimson,
  britainStroke: PAL.crimsonStroke,
  france: '#4a739c',
  franceStroke: '#315170',
  indig: '#7b9468',
  indigStroke: '#4c633c',
  spain: PAL.ochre,
  spainStroke: PAL.ochreStroke,
  us: '#335482',
  usStroke: '#213a5d',
  goldDash: PAL.goldDash,
  appalachian: '#6b4e31',
};

// Shared Appalachian ridge spine (south-to-north)
const APPALACHIAN_SPINE = smoothOpenLine([
  [-84.5, 34.4], [-83.4, 35.1], [-82.5, 35.9], [-81.3, 36.9], [-80.1, 37.9],
  [-79.1, 38.8], [-78.2, 39.7], [-77.1, 40.5], [-75.7, 41.3], [-74.3, 42.1],
  [-73.3, 43.0], [-72.1, 44.1], [-70.5, 45.2], [-69.1, 45.8],
], 1);

// 1713: 12 British coastal colonies (NO Georgia yet — stops near Savannah River ~32.1°N)
const POLY_1713_BRITISH_12 = smoothClosedRing([
  [-66.5, 45.5], [-67.5, 44.5], [-69.2, 43.5], [-70.0, 41.2], [-73.2, 39.8],
  [-74.6, 37.0], [-75.0, 34.5], [-78.2, 32.5], [-80.8, 31.85], [-81.6, 32.55],
  [-82.4, 33.4], [-83.2, 34.25], [-83.8, 34.9], [-82.5, 35.9], [-81.3, 36.9],
  [-80.1, 37.9], [-79.1, 38.8], [-78.2, 39.7], [-77.1, 40.5], [-75.7, 41.3],
  [-74.3, 42.1], [-73.3, 43.0], [-72.1, 44.1], [-70.5, 45.2], [-68.0, 46.2],
  [-66.5, 45.5],
], 1);

// 1713: British Acadia (mainland Nova Scotia, ceded 1713) & Newfoundland — Cape Breton / Louisbourg stays French!
const POLY_1713_BRITISH_ACADIA = [
  [-66.6, 44.0], [-65.0, 43.0], [-61.3, 44.2], [-61.3, 45.65], [-62.5, 46.2],
  [-64.5, 46.3], [-66.6, 45.4], [-66.6, 44.0],
];
const POLY_1713_NEWFOUNDLAND = [
  [-59.8, 46.2], [-51.5, 46.2], [-51.5, 52.8], [-59.8, 52.8], [-59.8, 46.2],
];

// 1713: New France (includes Cape Breton / Louisbourg, excludes Newfoundland & mainland NS)
const POLY_1713_NEW_FRANCE = smoothClosedRing([
  [-112.0, 62.0], [-59.8, 62.0], [-59.8, 51.5], [-60.5, 47.4], [-58.8, 45.8],
  [-61.3, 45.65], [-61.3, 46.3], [-64.5, 46.2], [-66.6, 45.5], [-68.0, 46.2],
  [-70.5, 45.2], [-72.1, 44.1], [-73.3, 43.0], [-74.3, 42.1], [-75.7, 41.3],
  [-76.8, 41.9], [-79.2, 42.2], [-81.0, 41.2], [-83.8, 40.5], [-86.8, 39.6],
  [-89.5, 39.2], [-91.5, 39.8], [-94.0, 42.0], [-112.0, 46.0], [-112.0, 62.0],
], 1);

// 1713: Sovereign Indigenous Nations interior
const POLY_1713_INDIGENOUS = smoothClosedRing([
  [-84.5, 34.4], [-83.2, 34.25], [-82.4, 33.4], [-81.6, 32.55], [-80.8, 31.85],
  [-82.0, 30.85], [-85.2, 30.85], [-89.5, 30.6], [-93.2, 30.8], [-94.0, 42.0],
  [-91.5, 39.8], [-89.5, 39.2], [-86.8, 39.6], [-83.8, 40.5], [-81.0, 41.2],
  [-79.2, 42.2], [-76.8, 41.9], [-75.7, 41.3], [-77.1, 40.5], [-78.2, 39.7],
  [-79.1, 38.8], [-80.1, 37.9], [-81.3, 36.9], [-82.5, 35.9], [-83.4, 35.1],
  [-84.5, 34.4],
], 1);

// 1713: Spanish Florida & Gulf edge
const POLY_1713_SPANISH_FLORIDA = [
  [-89.5, 30.85], [-82.0, 30.85], [-80.6, 30.85], [-79.2, 29.0], [-79.2, 23.0],
  [-84.5, 23.0], [-89.5, 28.5], [-89.5, 30.85],
];

// 1763: British Thirteen Colonies + Nova Scotia/Quebec/Florida
const POLY_1763_BRITISH_EAST = [
  [-66.5, 45.5], [-67.5, 44.5], [-69.2, 43.5], [-70.0, 41.2], [-73.2, 39.8],
  [-74.6, 37.0], [-75.0, 34.5], [-78.2, 32.5], [-80.5, 30.6], [-84.5, 34.4],
  [-83.4, 35.1], [-82.5, 35.9], [-81.3, 36.9], [-80.1, 37.9], [-79.1, 38.8],
  [-78.2, 39.7], [-77.1, 40.5], [-75.7, 41.3], [-74.3, 42.1], [-73.3, 43.0],
  [-72.1, 44.1], [-70.5, 45.2], [-69.1, 45.8], [-66.5, 45.5],
];

const POLY_1763_BRITISH_CANADA = [
  [-96.0, 62.0], [-48.0, 62.0], [-48.0, 42.0], [-66.0, 42.0], [-66.5, 45.5],
  [-69.1, 45.8], [-70.5, 45.2], [-72.1, 44.1], [-73.3, 43.0], [-74.3, 42.1],
  [-75.7, 41.3], [-78.5, 42.5], [-82.8, 43.8], [-88.0, 46.5], [-94.2, 46.5],
  [-96.0, 52.0], [-96.0, 62.0],
];

const POLY_1763_INDIAN_RESERVE = [
  [-84.5, 34.4], [-80.5, 30.9], [-89.6, 30.9], [-91.4, 30.9],
  [-91.55, 31.25], [-91.1, 33.2], [-90.05, 35.14], [-89.15, 37.0],
  [-90.2, 38.62], [-91.3, 40.3], [-91.2, 43.0], [-93.2, 44.95], [-94.2, 46.5],
  [-88.0, 46.5], [-82.8, 43.8], [-78.5, 42.5], [-75.7, 41.3], [-77.1, 40.5],
  [-78.2, 39.7], [-79.1, 38.8], [-80.1, 37.9], [-81.3, 36.9], [-82.5, 35.9],
  [-83.4, 35.1], [-84.5, 34.4],
];

const POLY_1763_BRITISH_FLORIDA = [
  [-89.6, 30.9], [-80.5, 30.9], [-79.2, 29.0], [-79.2, 23.0], [-84.5, 23.0],
  [-89.6, 28.5], [-89.6, 30.9],
];

// 1763 Spanish Louisiana (stops at 46.5..52°N line matching Canada)
const POLY_1763_SPANISH_LOUISIANA = [
  [-116.0, 62.0], [-96.0, 62.0], [-96.0, 52.0], [-94.2, 46.5], [-93.2, 44.95],
  [-92.0, 44.1], [-91.2, 43.0], [-90.6, 41.6], [-91.3, 40.3], [-90.2, 38.62],
  [-89.5, 37.8], [-89.15, 37.0], [-89.55, 36.1], [-90.05, 35.14], [-90.6, 34.1],
  [-91.1, 33.2], [-91.2, 32.3], [-91.55, 31.25], [-91.2, 30.45], [-90.1, 29.95],
  [-89.3, 29.25], [-89.3, 22.0], [-116.0, 22.0], [-116.0, 62.0],
];

// 1783 Spanish Louisiana — strictly clipped at 49°N to eliminate ANY dark-orange overlap with BNA!
const POLY_1783_SPANISH_LOUISIANA = [
  [-116.0, 49.0], [-95.2, 49.0], [-94.5, 47.0], [-93.2, 44.95],
  [-92.0, 44.1], [-91.2, 43.0], [-90.6, 41.6], [-91.3, 40.3], [-90.2, 38.62],
  [-89.5, 37.8], [-89.15, 37.0], [-89.55, 36.1], [-90.05, 35.14], [-90.6, 34.1],
  [-91.1, 33.2], [-91.2, 32.3], [-91.55, 31.25], [-91.2, 30.45], [-90.1, 29.95],
  [-89.3, 29.25], [-89.3, 22.0], [-116.0, 22.0], [-116.0, 49.0],
];

// 1783: United States
const POLY_1783_USA = [
  [-67.0, 45.2], [-69.2, 43.5], [-70.0, 41.2], [-73.2, 39.8], [-74.6, 37.0],
  [-75.0, 34.5], [-78.2, 32.5], [-80.5, 30.7], [-81.4, 30.72], [-84.8, 30.72],
  [-85.0, 31.0], [-91.5, 31.0], [-91.2, 32.3], [-91.1, 33.2], [-90.6, 34.1],
  [-90.05, 35.14], [-89.55, 36.1], [-89.15, 37.0], [-89.5, 37.8], [-90.2, 38.62],
  [-91.3, 40.3], [-90.6, 41.6], [-91.2, 43.0], [-92.0, 44.1], [-93.2, 44.95],
  [-94.5, 47.0], [-91.0, 47.4], [-88.0, 47.5], [-84.2, 46.2], [-82.5, 44.0],
  [-82.4, 42.3], [-79.0, 42.9], [-76.2, 44.2], [-74.7, 45.0], [-71.5, 45.0],
  [-69.0, 46.8], [-67.0, 46.5], [-67.0, 45.2],
];

// 1783: British North America (meets Spanish Louisiana cleanly at 49°N — zero overlap!)
const POLY_1783_BNA = [
  [-116.0, 62.0], [-48.0, 62.0], [-48.0, 42.0], [-66.0, 42.0], [-67.0, 45.2],
  [-67.0, 46.5], [-69.0, 46.8], [-71.5, 45.0], [-74.7, 45.0], [-76.2, 44.2],
  [-79.0, 42.9], [-82.4, 42.3], [-82.5, 44.0], [-84.2, 46.2], [-88.0, 47.5],
  [-91.0, 47.4], [-94.5, 47.0], [-95.2, 49.0], [-116.0, 49.0], [-116.0, 62.0],
];

const POLY_1783_SPANISH_FLORIDA = [
  [-91.5, 31.0], [-85.0, 31.0], [-84.8, 30.72], [-81.4, 30.72], [-80.5, 30.7],
  [-79.2, 29.0], [-79.2, 23.0], [-84.5, 23.0], [-90.2, 28.5], [-91.5, 31.0],
];

const MISSISSIPPI_BORDER_1783 = [
  [-93.2, 44.95], [-92.0, 44.1], [-91.2, 43.0], [-90.6, 41.6], [-91.3, 40.3],
  [-90.2, 38.62], [-89.5, 37.8], [-89.15, 37.0], [-89.55, 36.1], [-90.05, 35.14],
  [-90.6, 34.1], [-91.1, 33.2], [-91.2, 32.3], [-91.55, 31.25], [-91.2, 30.45],
  [-90.1, 29.95], [-89.3, 29.25],
];

const sharedCartoucheOpts = { x: 1122, y: 608, w: 344, h: 178 };
const sharedCompassPos = [1375, 250, 30];

let _sharedDemPromise = null;
function getSharedDem() {
  if (!_sharedDemPromise) {
    _sharedDemPromise = renderCinemaDemHillshade({
      bbox: BBOX, proj: PROJ, z: 5, zFactor: 2.6, outW: 1280, outH: 720, refLat: 39.0, smoothPasses: 2,
    });
  }
  return _sharedDemPromise;
}

function extraStLawrenceOhioRivers(m) {
  return (
    m.neRiversSvg({ bbox: BBOX, maxScaleRank: 6, width: 1.55, opacity: 0.76 }) +
    m.river([[-76.35, 44.12], [-75.55, 44.52], [-74.75, 45.0], [-73.58, 45.5], [-72.55, 46.32], [-71.22, 46.81], [-70.25, 47.28], [-69.1, 47.92], [-67.8, 48.72], [-66.3, 49.2]], 2.2)
  );
}

async function buildMap1713() {
  const m = createMapContext({ id: 'm1713', title: 'North America in 1713 — Twelve British Coastal Colonies & Rival Frontiers', proj: PROJ });
  const demBase64 = await getSharedDem();

  const bostonPt = m.pt(-71.06, 42.36);
  const charlestonPt = m.pt(-79.93, 32.78);
  console.log(`📍 1713 12-Colony Midpoint: x=${(((bostonPt[0] + charlestonPt[0]) / 2 / W) * 100).toFixed(1)}%, y=${(((bostonPt[1] + charlestonPt[1]) / 2 / H) * 100).toFixed(1)}%`);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.56,
    territoriesSvg:
      m.polyTint(POLY_1713_NEW_FRANCE, BA.france, 0.34) +
      m.polyTint(POLY_1713_INDIGENOUS, BA.indig, 0.36) +
      m.polyTint(POLY_1713_SPANISH_FLORIDA, BA.spain, 0.42) +
      m.polyTint(POLY_1713_BRITISH_12, BA.britain, 0.42) +
      m.polyTint(POLY_1713_BRITISH_ACADIA, BA.britain, 0.36) +
      m.polyTint(POLY_1713_NEWFOUNDLAND, BA.britain, 0.36),
    inlandWaterSvg: m.neLakesSvg({ bbox: BBOX, minAreaDeg: 0.08 }),
    riversSvg: extraStLawrenceOhioRivers(m),
    overlaySvg: [
      m.route(APPALACHIAN_SPINE, BA.appalachian, 4.0, '9,6', '', false, true),
      m.regionText(-81.2, 48.6, 'NEW FRANCE', { color: '#27425d', fontSize: 20, letterSpacing: 3.6 }),
      // Clean non-colliding INDIGENOUS NATIONS stack + sub-label below
      m.regionText(-86.8, 35.4, '', { lines: ['INDIGENOUS', 'NATIONS'], color: '#2e4221', fontSize: 17.5, letterSpacing: 2.6 }),
      m.regionText(-86.8, 32.8, 'Haudenosaunee · Cherokee · Creek', { color: '#2e4221', fontSize: 12.2, italic: true, letterSpacing: 0.4, opacity: 0.92 }),
      m.regionText(-81.6, 27.6, '', { lines: ['SPANISH', 'FLORIDA'], color: '#6b490c', fontSize: 13.8, letterSpacing: 2.0 }),
      m.regionText(-62.5, 36.8, 'Atlantic Ocean', { color: '#466780', fontSize: 23, italic: true, letterSpacing: 1.4, opacity: 0.78, halo: false }),
      m.pill(m.pt(-63.0, 34.8)[0], m.pt(-63.0, 34.8)[1], '3,000 miles to Britain →', {
        bg: 'rgba(245, 250, 253, 0.9)', stroke: '#5b7e98', color: '#2d4c63', fontSize: 14.5, padX: 12, padY: 5,
      }),
      `<line x1="${m.pt(-78.6, 39.4)[0].toFixed(1)}" y1="${m.pt(-78.6, 39.4)[1].toFixed(1)}" x2="${(m.pt(-79.8, 40.3)[0] - 90).toFixed(1)}" y2="${(m.pt(-79.8, 40.3)[1] - 12).toFixed(1)}" stroke="${BA.appalachian}" stroke-width="1.35" stroke-dasharray="3,2.5" opacity="0.88"/>`,
      m.pill(m.pt(-79.8, 40.3)[0] - 90, m.pt(-79.8, 40.3)[1] - 12, 'Appalachian Mts.', {
        bg: 'rgba(250, 243, 229, 0.95)', stroke: BA.appalachian, color: '#523a22', fontSize: 14.8,
      }),
      m.pin(-71.21, 46.81, 'Quebec', 12, -32, { stroke: BA.franceStroke, color: '#24415e', dotColor: BA.france, fontSize: 15.5 }),
      m.pin(-59.98, 45.90, 'Louisbourg', -12, -34, { stroke: BA.franceStroke, color: '#24415e', dotColor: BA.france, fontSize: 15.2 }),
      m.pill(m.pt(-85.8, 39.2)[0], m.pt(-85.8, 39.2)[1] + 22, 'Ohio Valley', {
        bg: 'rgba(235, 243, 250, 0.95)', stroke: BA.franceStroke, color: '#24415e', fontSize: 14.8,
      }),
      m.pin(-81.31, 29.89, 'St. Augustine', 102, 2, { stroke: BA.spainStroke, color: '#6e4c0e', dotColor: BA.spain, fontSize: 15.2 }),
      m.pin(-71.06, 42.36, 'Boston', 76, -8, { stroke: BA.britainStroke, color: '#6f2418', dotColor: BA.britain, fontSize: 15.5 }),
      m.pin(-74.01, 40.71, 'New York', 88, 12, { stroke: BA.britainStroke, color: '#6f2418', dotColor: BA.britain, fontSize: 15.5 }),
      m.pin(-75.16, 39.95, 'Philadelphia', 108, 36, { stroke: BA.britainStroke, color: '#6f2418', dotColor: BA.britain, fontSize: 15.5 }),
      m.pin(-76.71, 37.27, 'Williamsburg', 106, 12, { stroke: BA.britainStroke, color: '#6f2418', dotColor: BA.britain, fontSize: 15.2 }),
      m.pin(-79.93, 32.78, 'Charleston', 92, 6, { stroke: BA.britainStroke, color: '#6f2418', dotColor: BA.britain, fontSize: 15.5 }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      ...sharedCartoucheOpts,
      eyebrow: 'BRITISH AMERICA • ATLAS I',
      yearTitle: 'North America, 1713',
      subtitle: 'Twelve coastal colonies & rival frontiers',
      swatches: [
        { color: BA.britain, stroke: BA.britainStroke, label: '12 British Colonies' },
        { color: BA.france, stroke: BA.franceStroke, label: 'New France' },
        { color: BA.indig, stroke: BA.indigStroke, label: 'Indigenous Nations' },
        { color: BA.spain, stroke: BA.spainStroke, label: 'Spanish Florida' },
      ],
    }),
    compassPos: sharedCompassPos,
  });
}

async function buildMap1763() {
  const m = createMapContext({ id: 'm1763', title: 'North America in 1763 — Treaty of Paris & Royal Proclamation Line', proj: PROJ });
  const demBase64 = await getSharedDem();

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.56,
    territoriesSvg:
      m.polyTint(POLY_1763_SPANISH_LOUISIANA, BA.spain, 0.36) +
      m.polyTint(POLY_1763_BRITISH_CANADA, BA.britain, 0.34) +
      m.polyTint(POLY_1763_INDIAN_RESERVE, BA.britain, 0.16) +
      m.polyTint(POLY_1763_BRITISH_FLORIDA, BA.britain, 0.34) +
      m.polyTint(POLY_1763_BRITISH_EAST, BA.britain, 0.42),
    inlandWaterSvg: m.neLakesSvg({ bbox: BBOX, minAreaDeg: 0.08 }),
    riversSvg: extraStLawrenceOhioRivers(m),
    overlaySvg: [
      m.route(APPALACHIAN_SPINE, BA.goldDash, 4.6, '10,6', '', false, true),
      m.regionText(-79.0, 48.3, 'BRITISH CANADA', { color: '#6b2317', fontSize: 19, letterSpacing: 3.2 }),
      m.regionText(-93.2, 38.6, '', { lines: ['SPANISH', 'LOUISIANA'], color: '#6b490c', fontSize: 17.5, letterSpacing: 2.5 }),
      m.regionText(-62.5, 36.8, 'Atlantic Ocean', { color: '#466780', fontSize: 23, italic: true, letterSpacing: 1.4, opacity: 0.78, halo: false }),
      m.regionText(-81.6, 27.6, '', { lines: ['BRITISH', 'FLORIDA'], color: '#6b2317', fontSize: 13.5, letterSpacing: 1.9 }),
      `<line x1="${m.pt(-79.8, 38.2)[0].toFixed(1)}" y1="${m.pt(-79.8, 38.2)[1].toFixed(1)}" x2="${(m.pt(-75.0, 35.6)[0] + 54).toFixed(1)}" y2="${(m.pt(-75.0, 35.6)[1] + 24).toFixed(1)}" stroke="${BA.goldDash}" stroke-width="1.5" stroke-dasharray="3,2.5" opacity="0.9"/>`,
      m.pill(m.pt(-75.0, 35.6)[0] + 54, m.pt(-75.0, 35.6)[1] + 24, '1763 Proclamation Line', {
        bg: '#fff8e1', stroke: BA.goldDash, color: '#6f4807', fontSize: 15.2, strokeWidth: 2, sub: 'Settlement barred west of ridge',
      }),
      m.pill(m.pt(-72.8, 39.2)[0] + 82, m.pt(-72.8, 39.2)[1] + 6, 'Thirteen Colonies', {
        bg: 'rgba(252, 245, 241, 0.95)', stroke: BA.britainStroke, color: '#6f2418', fontSize: 15.2,
      }),
      m.pill(m.pt(-85.0, 37.2)[0] - 12, m.pt(-85.0, 37.2)[1] + 18, 'Ohio Valley', {
        bg: 'rgba(252, 248, 238, 0.95)', stroke: '#8a5948', color: '#5a2d1f', fontSize: 15, sub: 'Indian Reserve (1763)',
      }),
      m.pin(-71.21, 46.81, 'Quebec (British, 1759)', 106, -24, { stroke: BA.britainStroke, color: '#6f2418', dotColor: BA.britain, fontSize: 15 }),
      m.pin(-73.57, 45.50, 'Montreal (1760)', -116, -22, { stroke: BA.britainStroke, color: '#6f2418', dotColor: BA.britain, fontSize: 15 }),
      m.pin(-83.05, 42.33, 'Fort Detroit (Pontiac, 1763)', -112, -48, { stroke: BA.goldDash, color: '#6f4807', dotColor: '#b45309', fontSize: 14.8 }),
      m.pin(-79.99, 40.44, 'Fort Pitt', -82, 18, { stroke: BA.britainStroke, color: '#6f2418', dotColor: BA.britain, fontSize: 15 }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      ...sharedCartoucheOpts,
      eyebrow: 'BRITISH AMERICA • ATLAS II',
      yearTitle: 'North America, 1763',
      subtitle: 'New France erased · crisis on the frontier',
      swatches: [
        { color: BA.britain, stroke: BA.britainStroke, opacity: 0.50, label: 'British Colonies' },
        { color: BA.britain, stroke: BA.britainStroke, opacity: 0.22, label: 'Indian Reserve' },
        { color: BA.spain, stroke: BA.spainStroke, label: 'Spanish Louisiana' },
        { type: 'line', color: BA.goldDash, dash: '6,4', label: 'Proclamation Line' },
      ],
    }),
    compassPos: sharedCompassPos,
  });
}

async function buildMap1783() {
  const m = createMapContext({ id: 'm1783', title: 'North America in 1783 — Peace of Paris, United States & Loyalist Exile', proj: PROJ });
  const demBase64 = await getSharedDem();

  // Separated, smooth 100% open-water Loyalist evacuation arcs from New York (zero land cuts or crossings!)
  const routeHalifax = smoothOpenLine([[-74.01, 40.71], [-69.5, 39.8], [-65.0, 41.1], [-62.6, 43.0], [-63.57, 44.65]], 2);
  const routeBirchtown = smoothOpenLine([[-74.01, 40.71], [-70.4, 40.8], [-67.5, 42.0], [-65.32, 43.75]], 2);
  const routeNiagara = smoothOpenLine([[-74.01, 40.71], [-75.6, 42.0], [-77.3, 42.9], [-79.07, 43.25]], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.56,
    territoriesSvg:
      m.polyTint(POLY_1783_SPANISH_LOUISIANA, BA.spain, 0.36) +
      m.polyTint(POLY_1783_SPANISH_FLORIDA, BA.spain, 0.42) +
      m.polyTint(POLY_1783_BNA, BA.britain, 0.40) +
      m.polyTint(POLY_1783_USA, BA.us, 0.32),
    inlandWaterSvg: m.neLakesSvg({ bbox: BBOX, minAreaDeg: 0.08 }),
    riversSvg: extraStLawrenceOhioRivers(m),
    overlaySvg: [
      m.route(MISSISSIPPI_BORDER_1783, BA.goldDash, 4.4, '9,5', '', false, true),
      m.route(routeHalifax, PAL.navyStroke, 3.4, '7,5', 'arr-navy', false, true),
      m.route(routeBirchtown, PAL.emeraldStroke, 3.4, '', 'arr-emerald', false, true),
      m.route(routeNiagara, PAL.purpleStroke, 3.5, '', 'arr-purple', false, true),
      m.regionText(-79.2, 48.3, 'BRITISH NORTH AMERICA', { color: '#6b2317', fontSize: 18.5, letterSpacing: 2.6 }),
      m.regionText(-79.8, 37.3, '', { lines: ['UNITED STATES', '(1783)'], color: '#1b3556', fontSize: 20, letterSpacing: 2.8 }),
      // Shifted west clear of the dashed Mississippi Border line
      m.regionText(-93.8, 39.2, '', { lines: ['SPANISH', 'LOUISIANA'], color: '#6b490c', fontSize: 17, letterSpacing: 2.4 }),
      m.regionText(-81.6, 27.6, '', { lines: ['SPANISH', 'FLORIDA'], color: '#6b490c', fontSize: 13.8, letterSpacing: 2.0 }),
      m.regionText(-62.5, 36.8, 'Atlantic Ocean', { color: '#466780', fontSize: 23, italic: true, letterSpacing: 1.4, opacity: 0.78, halo: false }),
      m.pill(m.pt(-89.9, 34.4)[0] + 4, m.pt(-89.9, 34.4)[1], 'Mississippi Border (1783)', {
        bg: '#fff8e1', stroke: BA.goldDash, color: '#6f4807', fontSize: 14.8, strokeWidth: 2,
      }),
      m.pill(m.pt(-84.5, 33.1)[0] + 24, m.pt(-84.5, 33.1)[1] + 6, 'Indigenous Lands Exposed', {
        bg: 'rgba(249, 243, 251, 0.95)', stroke: PAL.purpleStroke, color: '#512058', fontSize: 14.8, sub: 'Allies excluded from peace treaty',
      }),
      m.pin(-63.57, 44.65, 'Halifax (~35k Loyalists)', -22, -46, { stroke: PAL.navyStroke, color: '#1b3556', dotColor: PAL.navy, fontSize: 15 }),
      m.pin(-65.32, 43.75, 'Birchtown (Black Loyalists)', 82, 52, { stroke: PAL.emeraldStroke, color: '#0c4d37', dotColor: PAL.emerald, fontSize: 15 }),
      m.pin(-79.07, 43.25, 'Niagara / Grand River', -126, -34, { stroke: PAL.purpleStroke, color: '#512058', dotColor: PAL.purple, fontSize: 15, sub: 'Mohawk & Loyalist exiles' }),
      m.pin(-74.01, 40.71, 'New York (1783 Exit)', 110, 26, { stroke: BA.britainStroke, color: '#6f2418', dotColor: BA.britain, fontSize: 15 }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      ...sharedCartoucheOpts,
      eyebrow: 'BRITISH AMERICA • ATLAS III',
      yearTitle: 'North America, 1783',
      subtitle: 'Empire split in two · treaty & exile',
      swatches: [
        { color: BA.us, stroke: BA.usStroke, opacity: 0.44, label: 'United States (1783)' },
        { color: BA.britain, stroke: BA.britainStroke, label: 'British N. America' },
        { color: BA.spain, stroke: BA.spainStroke, label: 'Spanish Territory' },
        { type: 'line', color: BA.goldDash, dash: '6,4', label: '1783 US Border' },
      ],
    }),
    compassPos: sharedCompassPos,
  });
}

verifyAndRenderBatch([
  { svgPath: path.join(OUT_DIR, 'ba_trailer_map_1713.svg'), fn: buildMap1713 },
  { svgPath: path.join(OUT_DIR, 'ba_trailer_map_1763.svg'), fn: buildMap1763 },
  { svgPath: path.join(OUT_DIR, 'ba_trailer_map_1783.svg'), fn: buildMap1783 },
], { qaDir: QA_DIR }).catch((err) => {
  console.error(err);
  process.exit(1);
});
