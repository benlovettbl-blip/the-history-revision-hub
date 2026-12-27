/**
 * scripts/generate_ocr_ancient_trailer_maps.cjs (v2 — Historical GIS + Real-DEM)
 * Generates 5 borderless 1600x900 museum-grade archival-parchment d3-geo cinema maps for
 * OCR Ancient History (J198): Alexander the Great, Persian Empire, Cleopatra.
 */
const path = require('path');
const {
  PAL,
  ROOT,
  loadHistWorld,
  makeConicProj,
  smoothClosedRing,
  smoothOpenLine,
  renderCinemaDemHillshade,
  createMapContext,
  verifyAndRenderBatch,
} = require('./lib/cinema_map_kit.cjs');

const OUT = path.join(ROOT, 'public', 'images', 'ocr_ancient', 'maps');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave3_maps_qa';

function byNames(fc, names) {
  const set = new Set(names);
  return fc.features.filter((f) => set.has(f.properties?.NAME));
}

// Historic 4th c. BC Aral Sea footprint (smoothed organic curve)
const ARAL_SEA = [[58.6, 43.5], [59.2, 44.6], [60.2, 45.7], [61.4, 46.2], [61.8, 45.1], [61.1, 44.1], [59.9, 43.4], [58.6, 43.5]];

// Subtle Nile Delta branches (natural delta fork)
const NILE_WEST_DELTA = [[31.22, 30.08], [30.85, 30.55], [30.42, 31.12]];
const NILE_EAST_DELTA = [[31.22, 30.08], [31.52, 30.65], [31.82, 31.46]];

async function buildAlexWest() {
  const bbox = [19.5, 27.5, 47.0, 43.0];
  const proj = makeConicProj(bbox, -33.2, [30, 40]);
  const m = createMapContext({ id: 'alx1', title: 'Alexander’s Western Campaign, 334–331 BC', proj });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 5, zFactor: 2.3, outW: 1280, outH: 720, refLat: 36.0, smoothPasses: 2,
  });

  // Use world_bc500 Achaemenid Empire & Greek city-states for authentic organic ancient boundaries
  // (world_bc323 already has Alexander unified across Persia!)
  const w500 = loadHistWorld('bc500');
  const persiaFeats = byNames(w500, ['Achaemenid Empire']);
  const greekFeats = byNames(w500, ['Greek city-states']);

  // Organic Macedon & Thessaly homeland polygon (no ruler rectangle)
  const macedonOrganic = smoothClosedRing([
    [19.8, 41.9], [21.8, 42.1], [24.2, 41.8], [26.0, 41.2], [25.8, 40.3],
    [24.3, 39.8], [22.9, 39.6], [22.5, 38.6], [23.8, 37.9], [23.2, 36.9],
    [21.8, 36.7], [20.4, 37.9], [19.8, 39.8], [19.8, 41.9],
  ], 2);

  // Smooth historic campaign march (zero harsh zigzag angles)
  const mainRoute = smoothOpenLine([
    [22.52, 40.76], [24.8, 40.85], [26.42, 40.15], [27.3, 40.2], [29.4, 40.1],
    [31.98, 39.65], [33.8, 38.4], [34.8, 37.25], [36.15, 36.86], [35.8, 34.9],
    [35.2, 33.27], [34.45, 31.5], [32.3, 31.05], [29.92, 31.2], [31.25, 29.85],
    [34.45, 31.5], [36.2, 33.6], [37.9, 36.3], [40.8, 36.9], [43.4, 36.35],
    [44.2, 34.3], [44.42, 32.54],
  ], 2);
  const siwahRoute = smoothOpenLine([[29.92, 31.2], [27.4, 31.1], [25.52, 29.2]], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.56,
    territoriesSvg:
      m.featureFill(persiaFeats, PAL.terracotta, 0.34, PAL.terracottaStroke, 1.2) +
      m.featureFill(greekFeats, PAL.sapphire, 0.36, PAL.sapphireStroke, 0.9) +
      m.polyTint(macedonOrganic, PAL.sapphire, 0.34, PAL.sapphireStroke, 1.0),
    inlandWaterSvg: m.neLakesSvg({ bbox, minAreaDeg: 0.04 }),
    riversSvg:
      m.neRiversSvg({ bbox, maxScaleRank: 6, width: 1.55, opacity: 0.78 }) +
      m.river(NILE_WEST_DELTA, 1.4, true) + m.river(NILE_EAST_DELTA, 1.4, true),
    overlaySvg: [
      m.route(mainRoute, PAL.navyStroke, 3.6, '', 'arr-navy', false, true),
      m.route(siwahRoute, PAL.goldDash, 2.7, '6,5', 'arr-gold', false, true),
      m.regionText(33.2, 38.6, 'ANATOLIA', { color: '#6b2e1c', fontSize: 16, letterSpacing: 3.4 }),
      m.regionText(29.8, 34.1, 'Mediterranean Sea', { color: '#3b607a', fontSize: 19.5, italic: true, letterSpacing: 1.4, halo: false }),
      m.regionText(22.6, 39.2, 'MACEDON', { color: '#1b3859', fontSize: 12.8, letterSpacing: 1.8 }),
      m.pin(22.52, 40.76, 'Pella', -16, -28, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14.5 }),
      m.pin(26.42, 40.15, 'Hellespont (334 BC)', -28, -46, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14 }),
      m.pin(27.3, 40.2, 'Granicus', 68, -14, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14 }),
      m.pin(31.98, 39.65, 'Gordium', 0, -30, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14 }),
      m.pin(36.15, 36.86, 'Issus (333 BC)', 82, -8, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(35.2, 33.27, 'Tyre (332 BC)', -92, -6, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(29.92, 31.2, 'Alexandria (331 BC)', -108, -22, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14 }),
      m.pin(25.52, 29.2, 'Siwah Oasis', -76, -8, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pin(43.4, 36.35, 'Gaugamela (331 BC)', -20, -38, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(44.42, 32.54, 'Babylon (331 BC)', -92, 22, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14.5 }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1120, y: 660, w: 410, h: 176,
      eyebrow: 'OCR ANCIENT HISTORY • J198/01',
      yearTitle: 'Alexander, 334–331 BC',
      subtitle: 'Crossing the Hellespont to Babylon',
      swatches: [
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, label: 'Macedon & Greece' },
        { color: PAL.terracotta, stroke: PAL.terracottaStroke, label: 'Persian Empire' },
        { type: 'line', color: PAL.navyStroke, label: 'Main campaign' },
        { type: 'line', color: PAL.goldDash, dash: '5,4', label: 'To Siwah Oasis' },
      ],
    }),
    compassPos: [1480, 128, 28],
  });
}

async function buildAlexEmpire() {
  const bbox = [18.0, 21.5, 78.5, 44.5];
  const proj = makeConicProj(bbox, -48.0, [26, 40]);
  const m = createMapContext({ id: 'alx2', title: 'Alexander’s Empire: Macedon to India, 334–323 BC', proj });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 4, zFactor: 2.5, outW: 1280, outH: 720, refLat: 34.0, smoothPasses: 2,
  });

  // Authentic world_bc323 Empire of Alexander — NO centroid box filtering!
  const w323 = loadHistWorld('bc323');
  const alexFeats = byNames(w323, ['Empire of Alexander']);
  const greekFeats = byNames(w323, ['Greek city-states']);

  // Authentic waypoints via Ecbatana -> Caspian Gates -> Herat -> Bactra -> Maracanda -> Taxila -> Hydaspes -> Hyphasis
  const outbound = smoothOpenLine([
    [22.52, 40.76], [26.42, 40.15], [31.98, 39.65], [36.15, 36.86], [35.2, 33.27],
    [39.8, 35.8], [43.4, 36.35], [44.42, 32.54], [48.25, 32.19], [52.89, 29.93],
    [48.5, 34.8], [52.4, 35.3], [57.8, 36.1], [62.2, 34.35], [66.9, 36.75],
    [66.96, 39.65], [69.2, 34.55], [72.8, 33.75], [73.55, 32.7], [75.4, 31.3],
  ], 2);
  const gedrosiaReturn = smoothOpenLine([
    [75.4, 31.3], [70.8, 29.4], [67.35, 25.1], [62.5, 25.5], [56.5, 27.1],
    [51.5, 28.8], [48.25, 32.19], [44.42, 32.54],
  ], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.56,
    territoriesSvg:
      m.featureFill(alexFeats, PAL.sapphire, 0.30, PAL.sapphireStroke, 1.35) +
      m.featureFill(greekFeats, PAL.sapphire, 0.22, PAL.sapphireStroke, 0.9),
    inlandWaterSvg: m.neLakesSvg({ bbox, minAreaDeg: 0.08 }) + m.lake(ARAL_SEA),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 5, width: 1.4, opacity: 0.76 }),
    overlaySvg: [
      m.route(outbound, PAL.navyStroke, 3.3, '', 'arr-navy', false, true),
      m.route(gedrosiaReturn, PAL.crimsonStroke, 3.0, '7,5', 'arr-crimson', false, true),
      m.regionText(56.2, 33.2, 'PERSIAN HEARTLAND', { color: '#1b3859', fontSize: 15.5, letterSpacing: 2.5 }),
      m.regionText(60.5, 22.0, 'Arabian Sea', { color: '#3b607a', fontSize: 18, italic: true, letterSpacing: 1.4, halo: false }),
      m.regionText(26.5, 34.4, 'Mediterranean', { color: '#3b607a', fontSize: 14.5, italic: true, letterSpacing: 1.0, halo: false }),
      m.pin(22.52, 40.76, 'Pella', -16, -24, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14.2 }),
      m.pin(43.4, 36.35, 'Gaugamela', -10, -28, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.8 }),
      m.pin(44.42, 32.54, 'Babylon (323 BC)', -92, 22, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pin(48.25, 32.19, 'Susa', 50, -10, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 13.8 }),
      m.pin(52.89, 29.93, 'Persepolis', 66, 24, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 13.8 }),
      m.pin(66.96, 39.65, 'Maracanda', 0, -28, { stroke: PAL.purpleStroke, color: '#482356', dotColor: PAL.purple, fontSize: 13.8 }),
      m.pin(73.55, 32.7, 'Hydaspes (326 BC)', -12, -40, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(75.4, 31.3, 'Hyphasis (Mutiny)', 6, 46, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pill(m.pt(61.5, 25.4)[0] + 6, m.pt(61.5, 25.4)[1] + 38, 'Gedrosian Desert (325 BC)', {
        bg: '#fff7ed', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 13.6,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 112, y: 648, w: 420, h: 176,
      eyebrow: 'OCR ANCIENT HISTORY • J198/01',
      yearTitle: 'Macedon to India, 323 BC',
      subtitle: '3,000 miles of conquest & fragile unity',
      swatches: [
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, opacity: 0.42, label: 'Alexander’s Empire' },
        { type: 'line', color: PAL.navyStroke, label: 'Outbound march' },
        { type: 'line', color: PAL.crimsonStroke, dash: '6,4', label: 'Gedrosian return' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

async function buildPersiaEmpire() {
  const bbox = [19.5, 22.0, 75.0, 44.5];
  const proj = makeConicProj(bbox, -47.0, [26, 40]);
  const m = createMapContext({ id: 'per1', title: 'The Achaemenid Persian Empire, c.500 BC', proj });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 4, zFactor: 2.5, outW: 1280, outH: 720, refLat: 34.0, smoothPasses: 2,
  });

  const w500 = loadHistWorld('bc500');
  const persiaFeats = byNames(w500, ['Achaemenid Empire']);
  const greekFeats = byNames(w500, ['Greek city-states']);

  const royalRoad = smoothOpenLine([
    [28.04, 38.49], [31.5, 39.2], [34.6, 38.9], [38.2, 37.6], [41.2, 37.3],
    [44.1, 35.8], [46.5, 34.4], [48.25, 32.19],
  ], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.56,
    territoriesSvg:
      m.featureFill(persiaFeats, PAL.terracotta, 0.34, PAL.terracottaStroke, 1.35) +
      m.featureFill(greekFeats, PAL.sapphire, 0.42, PAL.sapphireStroke, 1.1),
    inlandWaterSvg: m.neLakesSvg({ bbox, minAreaDeg: 0.08 }) + m.lake(ARAL_SEA),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 5, width: 1.4, opacity: 0.76 }),
    overlaySvg: [
      m.route(royalRoad, PAL.goldDash, 4.2, '', '', false, true),
      m.regionText(56.5, 36.8, 'ACHAEMENID EMPIRE', { color: '#5d2415', fontSize: 17, letterSpacing: 2.8 }),
      m.regionText(58.4, 29.2, 'PERSIS', { color: '#5d2415', fontSize: 13.5, letterSpacing: 2.2 }),
      m.regionText(24.8, 30.8, 'EGYPT', { color: '#5d2415', fontSize: 13.5, letterSpacing: 2.2 }),
      m.regionText(65.8, 38.4, 'BACTRIA', { color: '#5d2415', fontSize: 13, letterSpacing: 2.0 }),
      m.regionText(21.8, 39.2, 'GREECE', { color: '#1b3859', fontSize: 13.2, letterSpacing: 1.8 }),
      m.pill(m.pt(37.6, 38.2)[0], m.pt(37.6, 38.2)[1] - 44, 'Royal Road (c.1,600 mi)', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 14.2, strokeWidth: 1.8,
      }),
      m.pin(28.04, 38.49, 'Sardis (Lydia)', -78, -14, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14 }),
      m.pin(31.25, 29.85, 'Memphis (525 BC)', -104, -14, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14 }),
      m.pin(44.42, 32.54, 'Babylon (539 BC)', -92, 22, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pin(47.44, 34.39, 'Bisitun (522 BC)', -8, -42, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(48.25, 32.19, 'Susa', 52, -4, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pin(53.17, 30.19, 'Pasargadae', 66, -34, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 13.8 }),
      m.pin(52.89, 29.93, 'Persepolis', 66, 26, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pill(m.pt(70.5, 27.5)[0] - 16, m.pt(70.5, 27.5)[1] + 24, 'Indus Satrapy', {
        bg: 'rgba(252,248,238,0.94)', stroke: PAL.terracottaStroke, color: '#5f2516', fontSize: 13.6,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 112, y: 648, w: 416, h: 176,
      eyebrow: 'OCR ANCIENT HISTORY • J198/01',
      yearTitle: 'Persian Empire, c.500 BC',
      subtitle: 'Darius I’s satrapies & the Royal Road',
      swatches: [
        { color: PAL.terracotta, stroke: PAL.terracottaStroke, label: 'Persian Empire' },
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, label: 'Greek City-States' },
        { type: 'line', color: PAL.goldDash, label: 'Royal Road' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

async function buildPersiaAegean() {
  const bbox = [19.5, 34.8, 30.8, 42.0];
  const proj = makeConicProj(bbox, -25.1, [36, 41]);
  const m = createMapContext({ id: 'per2', title: 'The Persian Wars: Ionia to Salamis, 499–479 BC', proj });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 5, zFactor: 2.2, outW: 1280, outH: 720, refLat: 38.5, smoothPasses: 2,
  });

  // Authentic organic world_bc500 Achaemenid Empire (includes vassal Thrace!) + Greek City-States
  const w500 = loadHistWorld('bc500');
  const persiaFeats = byNames(w500, ['Achaemenid Empire']);
  const greekFeats = byNames(w500, ['Greek city-states']);

  const fleet490 = smoothOpenLine([
    [27.15, 38.2], [26.25, 37.92], [25.25, 37.65], [24.45, 37.9], [24.0, 38.14],
  ], 2);
  const xerxes480 = smoothOpenLine([
    [27.9, 39.0], [26.85, 39.8], [26.42, 40.15], [26.0, 40.82], [24.3, 40.9],
    [22.8, 40.42], [22.55, 39.3], [22.54, 38.8], [23.38, 38.22], [23.72, 37.98],
  ], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.56,
    territoriesSvg:
      m.featureFill(persiaFeats, PAL.terracotta, 0.34, PAL.terracottaStroke, 1.2) +
      m.featureFill(greekFeats, PAL.sapphire, 0.34, PAL.sapphireStroke, 1.0),
    inlandWaterSvg: m.neLakesSvg({ bbox, minAreaDeg: 0.03 }),
    riversSvg: m.neRiversSvg({ bbox, maxScaleRank: 7, width: 1.25, opacity: 0.72 }),
    overlaySvg: [
      m.route(fleet490, PAL.goldDash, 3.3, '7,5', 'arr-gold', false, true),
      m.route(xerxes480, PAL.crimsonStroke, 3.6, '', 'arr-crimson', false, true),
      m.regionText(24.9, 38.9, 'Aegean Sea', { color: '#3b607a', fontSize: 22, italic: true, letterSpacing: 1.5, halo: false }),
      m.regionText(28.9, 39.9, 'LYDIA / IONIA', { color: '#5d2415', fontSize: 16, letterSpacing: 2.8 }),
      m.regionText(21.4, 39.5, 'GREECE', { color: '#1b3859', fontSize: 16.5, letterSpacing: 2.8 }),
      m.pin(28.04, 38.49, 'Sardis', 68, 4, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14.5 }),
      m.pin(26.42, 40.15, 'Hellespont Bridges (480 BC)', 26, -48, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(22.54, 38.8, 'Thermopylae (480 BC)', -118, -8, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(23.97, 38.14, 'Marathon (490 BC)', 106, -16, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pin(23.72, 37.98, 'Athens', 68, 22, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14.2 }),
      m.pin(23.51, 37.95, 'Salamis (480 BC)', -100, 22, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pin(22.43, 37.07, 'Sparta', -70, 12, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14.5 }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 1126, y: 656, w: 408, h: 176,
      eyebrow: 'OCR ANCIENT HISTORY • J198/01',
      yearTitle: 'Persian Wars, 490–479 BC',
      subtitle: 'Darius’s fleet & Xerxes’ invasion',
      swatches: [
        { color: PAL.sapphire, stroke: PAL.sapphireStroke, label: 'Greek City-States' },
        { color: PAL.terracotta, stroke: PAL.terracottaStroke, label: 'Persian Empire' },
        { type: 'line', color: PAL.goldDash, dash: '5,4', label: 'Darius fleet (490)' },
        { type: 'line', color: PAL.crimsonStroke, label: 'Xerxes march (480)' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

async function buildCleoMed() {
  const bbox = [9.5, 24.6, 40.5, 44.0];
  const proj = makeConicProj(bbox, -25.0, [30, 41]);
  const m = createMapContext({ id: 'cleo1', title: 'Cleopatra & Rome: The Eastern Mediterranean, 48–30 BC', proj });

  const demBase64 = await renderCinemaDemHillshade({
    bbox, proj, z: 4, zFactor: 2.3, outW: 1280, outH: 720, refLat: 35.0, smoothPasses: 2,
  });

  // Authentic world_bc1 Roman Empire footprint clipped cleanly into Octavian's West vs Antony's East vs Ptolemaic Egypt
  const w1 = loadHistWorld('bc1');
  const romanFeats = byNames(w1, ['Roman Empire']);
  const romanClipD = romanFeats.map((f) => m.featurePathD(f, 0.7)).filter(Boolean).map((d) => `<path d="${d}"/>`).join('');

  const westMask = smoothClosedRing([
    [5.0, 46.5], [19.4, 46.5], [19.8, 41.2], [19.6, 38.6], [19.0, 35.0],
    [16.0, 32.0], [11.0, 30.0], [5.0, 30.0], [5.0, 46.5],
  ], 1);
  const eastMask = smoothClosedRing([
    [19.4, 46.5], [42.0, 46.5], [42.0, 31.2], [35.2, 31.2], [34.1, 32.2],
    [32.5, 34.4], [25.5, 35.2], [19.6, 37.8], [19.8, 41.2], [19.4, 46.5],
  ], 1);
  // Organic Ptolemaic Egypt (Nile Valley, Delta, Cyrenaica, Sinai — NO harsh deep-Sahara box)
  const ptolemaicEgypt = smoothClosedRing([
    [22.5, 32.8], [26.0, 31.8], [30.5, 31.6], [34.2, 31.3], [35.0, 29.5],
    [35.8, 25.5], [33.5, 24.0], [29.8, 24.0], [27.5, 25.5], [24.8, 28.0],
    [22.5, 30.8], [22.5, 32.8],
  ], 2);

  // Smooth open-water Actium escape curve south of Crete
  const actiumEscape = smoothOpenLine([
    [20.75, 38.94], [19.8, 37.7], [20.7, 36.1], [22.9, 34.5], [26.8, 33.25], [29.92, 31.2],
  ], 2);

  return m.render({
    demHillshadeBase64: demBase64,
    demOpacity: 0.56,
    extraDefs: romanClipD ? `<clipPath id="roman-only-cleo">${romanClipD}</clipPath>` : '',
    territoriesSvg:
      (romanClipD
        ? `<g clip-path="url(#roman-only-cleo)">${m.polyTint(westMask, PAL.crimson, 0.34)}${m.polyTint(eastMask, PAL.purple, 0.28)}</g>` +
          m.featureStroke(romanFeats, '#6f614c', 1.0, '', 0.65)
        : m.polyTint(westMask, PAL.crimson, 0.32) + m.polyTint(eastMask, PAL.purple, 0.28)) +
      m.polyTint(ptolemaicEgypt, PAL.emerald, 0.34, PAL.ochreStroke, 1.3),
    inlandWaterSvg: m.neLakesSvg({ bbox, minAreaDeg: 0.06 }),
    riversSvg:
      m.neRiversSvg({ bbox, maxScaleRank: 6, width: 1.55, opacity: 0.78 }) +
      m.river(NILE_WEST_DELTA, 1.4, true) + m.river(NILE_EAST_DELTA, 1.4, true),
    overlaySvg: [
      m.route(actiumEscape, PAL.emeraldStroke, 3.6, '7,5', 'arr-emerald', false, true),
      m.regionText(17.1, 35.6, 'Mediterranean Sea', { color: '#3b607a', fontSize: 19, italic: true, letterSpacing: 1.2, halo: false }),
      m.regionText(14.6, 41.2, 'ROME / WEST', { color: '#6b2016', fontSize: 14.5, letterSpacing: 2.2 }),
      m.regionText(31.2, 39.2, 'ANTONY’S EAST', { color: '#422052', fontSize: 14.5, letterSpacing: 2.2 }),
      m.regionText(29.0, 27.5, '', { lines: ['PTOLEMAIC', 'EGYPT'], color: '#0e4735', fontSize: 13.8, letterSpacing: 2.0 }),
      m.pin(12.5, 41.9, 'Rome (Octavian)', -86, -24, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(20.75, 38.94, 'Actium (31 BC)', -98, -8, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(34.64, 36.92, 'Tarsus (41 BC)', 72, -16, { stroke: PAL.purpleStroke, color: '#482356', dotColor: PAL.purple, fontSize: 14 }),
      m.pin(29.92, 31.2, 'Alexandria (30 BC)', -104, -18, { stroke: PAL.emeraldStroke, color: '#0e4735', dotColor: PAL.emerald, fontSize: 14.5 }),
      m.pin(32.67, 26.17, 'Dendera / Nile', 98, -34, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14 }),
      m.pill(m.pt(23.2, 33.4)[0] + 6, m.pt(23.2, 33.4)[1] + 24, 'Cleopatra’s 60 ships escape', {
        bg: '#ecfdf5', stroke: PAL.emeraldStroke, color: '#0e4735', fontSize: 13.5,
      }),
    ].join('\n'),
    cartoucheSvg: m.cartouche({
      x: 112, y: 648, w: 422, h: 176,
      eyebrow: 'OCR ANCIENT HISTORY • J198/02',
      yearTitle: 'Cleopatra & Rome, 48–30 BC',
      subtitle: 'Donations of Alexandria & Actium blockade',
      swatches: [
        { color: PAL.crimson, stroke: PAL.crimsonStroke, label: 'Octavian / West' },
        { color: PAL.purple, stroke: PAL.purpleStroke, label: 'Antony’s East' },
        { color: PAL.emerald, stroke: PAL.ochreStroke, label: 'Ptolemaic Egypt' },
        { type: 'line', color: PAL.emeraldStroke, dash: '5,4', label: 'Actium escape (31)' },
      ],
    }),
    compassPos: [1484, 128, 28],
  });
}

verifyAndRenderBatch([
  { svgPath: path.join(OUT, 'ocr_alex_map_1_west_334_331.svg'), fn: buildAlexWest },
  { svgPath: path.join(OUT, 'ocr_alex_map_2_empire_323.svg'), fn: buildAlexEmpire },
  { svgPath: path.join(OUT, 'ocr_persia_map_1_empire_500.svg'), fn: buildPersiaEmpire },
  { svgPath: path.join(OUT, 'ocr_persia_map_2_aegean_490_480.svg'), fn: buildPersiaAegean },
  { svgPath: path.join(OUT, 'ocr_cleo_map_med_48_30.svg'), fn: buildCleoMed },
], { qaDir: QA_DIR }).catch((e) => {
  console.error(e);
  process.exit(1);
});
