/**
 * scripts/generate_ocr_ancient_trailer_maps.cjs
 * Generates 5 borderless 1600x900 archival-parchment d3-geo cinema maps for
 * OCR Ancient History (J198): Alexander the Great, Persian Empire, Cleopatra.
 */
const path = require('path');
const { ROOT, PAL, makeConicProj, createMapContext, verifyAndRenderBatch } = require('./lib/cinema_map_kit.cjs');

const OUT = path.join(ROOT, 'public', 'images', 'ocr_ancient', 'maps');

// Shared ancient rivers
const RIVERS = {
  nile: [[32.6, 22.0], [32.9, 24.1], [32.65, 25.7], [32.72, 26.17], [31.2, 27.2], [30.7, 28.1], [31.2, 29.85], [30.35, 31.15]],
  nileEast: [[31.2, 29.85], [31.6, 30.8], [31.85, 31.48]],
  tigris: [[40.2, 37.9], [41.5, 37.2], [43.1, 36.35], [43.8, 34.7], [44.4, 33.3], [45.6, 32.5], [47.15, 31.5], [47.45, 31.0], [48.55, 29.95]],
  euphrates: [[38.4, 37.0], [39.0, 35.9], [40.9, 34.4], [43.2, 33.4], [44.4, 32.53], [45.8, 31.3], [47.45, 31.0]],
  oxus: [[69.5, 37.1], [66.2, 37.9], [64.0, 39.2], [61.7, 40.9], [59.8, 42.6], [58.9, 43.4]],
  indus: [[75.5, 35.8], [73.4, 34.8], [72.6, 33.8], [71.5, 32.6], [70.9, 30.9], [69.2, 28.2], [68.3, 25.4], [67.35, 24.0]],
  hydaspes: [[74.4, 34.1], [73.5, 32.9], [72.1, 31.2], [70.9, 30.9]],
  hyphasis: [[76.6, 31.9], [75.3, 31.3], [74.3, 30.6], [72.1, 31.2]],
};

// Shared Aral Sea (historic 4th c. BC footprint)
const ARAL_SEA = [[58.6, 43.5], [59.2, 44.6], [60.2, 45.7], [61.4, 46.2], [61.8, 45.1], [61.1, 44.1], [59.9, 43.4], [58.6, 43.5]];

function buildAlexWest() {
  const proj = makeConicProj([19.5, 27.5, 47.0, 43.0], -33.2, [30, 40]);
  const m = createMapContext({ id: 'alx1', title: 'Alexander’s Western Campaign, 334–331 BC', proj });

  const persia = [
    [26.2, 39.8], [26.3, 36.2], [30.5, 35.8], [35.5, 35.8], [35.2, 31.0],
    [34.2, 31.2], [29.0, 31.4], [25.0, 31.6], [24.0, 26.0], [50.0, 26.0],
    [50.0, 43.5], [40.0, 41.2], [36.0, 41.8], [30.0, 41.3], [26.2, 39.8],
  ];
  const macedon = [
    [19.2, 42.5], [26.2, 41.8], [26.2, 39.8], [25.0, 36.2], [20.5, 36.2], [19.2, 39.5], [19.2, 42.5],
  ];

  const mainRoute = [
    [22.52, 40.76], [26.42, 40.15], [27.3, 40.2], [30.1, 39.9], [31.98, 39.65],
    [34.6, 37.0], [36.15, 36.86], [35.2, 33.27], [34.45, 31.5], [29.92, 31.2],
    [31.2, 30.0], [34.45, 31.5], [36.2, 33.5], [38.0, 36.2], [43.4, 36.35],
    [44.42, 32.54],
  ];
  const siwahRoute = [[29.92, 31.2], [27.2, 31.3], [25.52, 29.2]];

  return m.render({
    territoriesSvg:
      m.polyTint(persia, PAL.terracotta, 0.34) +
      m.polyTint(macedon, PAL.sapphire, 0.38),
    riversSvg:
      m.river(RIVERS.nile, 2.3) + m.river(RIVERS.nileEast, 1.5) +
      m.river(RIVERS.tigris, 2.1) + m.river(RIVERS.euphrates, 2.1),
    overlaySvg: [
      m.route(mainRoute, PAL.navyStroke, 3.6, '', 'arr-navy', false, true),
      m.route(siwahRoute, PAL.goldDash, 2.6, '6,5', 'arr-gold', false, false),
      m.regionText(33.5, 38.8, 'ANATOLIA', { color: '#6b2e1c', fontSize: 16, letterSpacing: 3.4 }),
      m.regionText(29.8, 33.8, 'Mediterranean Sea', { color: '#3b607a', fontSize: 20, italic: true, letterSpacing: 1.4, halo: false }),
      m.regionText(23.5, 39.2, 'MACEDON', { color: '#1b3859', fontSize: 13.5, letterSpacing: 2.0 }),
      m.pin(22.52, 40.76, 'Pella', -16, -26, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 15 }),
      m.pin(26.42, 40.15, 'Hellespont (334 BC)', -26, -42, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14.5 }),
      m.pin(27.3, 40.2, 'Granicus', 66, -14, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14.5 }),
      m.pin(31.98, 39.65, 'Gordium', 0, -28, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14.5 }),
      m.pin(36.15, 36.86, 'Issus (333 BC)', 80, -8, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 15 }),
      m.pin(35.2, 33.27, 'Tyre (332 BC)', -92, -6, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(29.92, 31.2, 'Alexandria (331 BC)', -100, -18, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14.5 }),
      m.pin(25.52, 29.2, 'Siwah Oasis', -76, -8, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14.5 }),
      m.pin(43.4, 36.35, 'Gaugamela (331 BC)', -24, -36, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 15 }),
      m.pin(44.42, 32.54, 'Babylon (331 BC)', -86, 20, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 15 }),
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

function buildAlexEmpire() {
  const proj = makeConicProj([18.0, 21.5, 78.5, 44.5], -48.0, [26, 40]);
  const m = createMapContext({ id: 'alx2', title: 'Alexander’s Empire: Macedon to India, 334–323 BC', proj });

  const empire = [
    [19.2, 42.5], [27.0, 42.0], [31.5, 41.2], [41.5, 41.6], [48.5, 39.2],
    [54.0, 38.0], [60.0, 40.5], [69.0, 41.2], [73.2, 37.2], [75.8, 33.8],
    [76.0, 30.2], [72.5, 27.5], [68.2, 23.8], [62.0, 25.0], [56.2, 27.0],
    [51.5, 28.0], [48.0, 29.8], [41.0, 31.8], [35.5, 30.0], [34.5, 24.5],
    [24.5, 24.5], [24.0, 31.8], [29.8, 31.8], [34.8, 32.0], [35.6, 36.2],
    [27.0, 36.2], [20.5, 36.2], [19.2, 42.5],
  ];

  const outbound = [
    [22.52, 40.76], [26.42, 40.15], [31.98, 39.65], [36.15, 36.86], [35.2, 33.27],
    [43.4, 36.35], [44.42, 32.54], [48.25, 32.19], [52.89, 29.93], [55.0, 34.0],
    [62.2, 34.35], [66.96, 39.65], [69.2, 34.55], [71.8, 34.7], [73.55, 32.7],
    [75.4, 31.3],
  ];
  const gedrosiaReturn = [
    [75.4, 31.3], [70.8, 29.4], [67.35, 25.1], [62.5, 25.5], [56.5, 27.1],
    [51.5, 28.8], [48.25, 32.19], [44.42, 32.54],
  ];

  return m.render({
    territoriesSvg: m.polyTint(empire, PAL.sapphire, 0.30, PAL.sapphireStroke, 1.3),
    inlandWaterSvg: m.lake(ARAL_SEA),
    riversSvg:
      m.river(RIVERS.nile, 2.0) + m.river(RIVERS.tigris, 1.8) + m.river(RIVERS.euphrates, 1.8) +
      m.river(RIVERS.oxus, 1.7) + m.river(RIVERS.indus, 2.0) + m.river(RIVERS.hydaspes, 1.3) + m.river(RIVERS.hyphasis, 1.3),
    overlaySvg: [
      m.route(outbound, PAL.navyStroke, 3.3, '', 'arr-navy', false, true),
      m.route(gedrosiaReturn, PAL.crimsonStroke, 3.0, '7,5', 'arr-crimson', false, true),
      m.regionText(52.8, 36.2, 'PERSIAN HEARTLAND', { color: '#1b3859', fontSize: 16.5, letterSpacing: 2.8 }),
      m.regionText(60.5, 20.6, 'Arabian Sea', { color: '#3b607a', fontSize: 18, italic: true, letterSpacing: 1.4, halo: false }),
      m.regionText(26.5, 34.4, 'Mediterranean', { color: '#3b607a', fontSize: 15, italic: true, letterSpacing: 1.0, halo: false }),
      m.pin(22.52, 40.76, 'Pella', -16, -24, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14.5 }),
      m.pin(43.4, 36.35, 'Gaugamela', -2, -26, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(44.42, 32.54, 'Babylon (323 BC)', -86, 22, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14.5 }),
      m.pin(48.25, 32.19, 'Susa', 46, -12, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14 }),
      m.pin(52.89, 29.93, 'Persepolis', 66, 22, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14 }),
      m.pin(66.96, 39.65, 'Maracanda', 0, -28, { stroke: PAL.purpleStroke, color: '#482356', dotColor: PAL.purple, fontSize: 14 }),
      m.pin(73.55, 32.7, 'Hydaspes (326 BC)', -10, -40, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(75.4, 31.3, 'Hyphasis (Mutiny)', 10, 44, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14.5 }),
      m.pill(m.pt(61.5, 25.4)[0] + 6, m.pt(61.5, 25.4)[1] + 54, 'Gedrosian Desert (325 BC)', {
        bg: '#fff7ed', stroke: PAL.crimsonStroke, color: '#6b2016', fontSize: 13.8,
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

function buildPersiaEmpire() {
  const proj = makeConicProj([19.5, 22.0, 75.0, 44.5], -47.0, [26, 40]);
  const m = createMapContext({ id: 'per1', title: 'The Achaemenid Persian Empire, c.500 BC', proj });

  const persia = [
    [25.6, 41.8], [26.2, 39.2], [27.0, 36.4], [34.5, 36.2], [35.0, 31.4],
    [24.2, 31.6], [23.8, 24.5], [32.0, 22.8], [34.2, 24.5], [35.4, 30.2],
    [40.5, 31.4], [48.2, 29.8], [51.5, 28.0], [56.2, 27.0], [62.5, 25.0],
    [68.0, 23.8], [72.0, 27.5], [73.2, 33.8], [72.5, 37.8], [67.8, 41.0],
    [60.5, 41.0], [54.0, 38.0], [49.0, 39.8], [43.5, 41.8], [36.0, 42.0],
    [28.2, 41.8], [25.6, 41.8],
  ];
  const greece = [
    [19.2, 42.2], [25.4, 41.6], [25.4, 36.2], [20.5, 36.2], [19.2, 39.5], [19.2, 42.2],
  ];
  const royalRoad = [
    [28.04, 38.49], [31.5, 39.2], [34.6, 38.9], [38.2, 37.6], [41.2, 37.3],
    [44.1, 35.8], [46.5, 34.4], [48.25, 32.19],
  ];

  return m.render({
    territoriesSvg:
      m.polyTint(persia, PAL.terracotta, 0.34, PAL.terracottaStroke, 1.3) +
      m.polyTint(greece, PAL.sapphire, 0.40, PAL.sapphireStroke, 1.1),
    inlandWaterSvg: m.lake(ARAL_SEA),
    riversSvg:
      m.river(RIVERS.nile, 2.1) + m.river(RIVERS.tigris, 1.9) + m.river(RIVERS.euphrates, 1.9) +
      m.river(RIVERS.oxus, 1.7) + m.river(RIVERS.indus, 2.0),
    overlaySvg: [
      m.route(royalRoad, PAL.goldDash, 4.2, '', '', true, true),
      m.regionText(56.5, 36.8, 'ACHAEMENID EMPIRE', { color: '#5d2415', fontSize: 17.5, letterSpacing: 3.0 }),
      m.regionText(59.8, 30.8, 'PERSIS', { color: '#5d2415', fontSize: 13.5, letterSpacing: 2.2 }),
      m.regionText(28.5, 27.6, 'EGYPT', { color: '#5d2415', fontSize: 14, letterSpacing: 2.4 }),
      m.regionText(65.8, 38.4, 'BACTRIA', { color: '#5d2415', fontSize: 13, letterSpacing: 2.0 }),
      m.regionText(21.8, 39.2, 'GREECE', { color: '#1b3859', fontSize: 13.5, letterSpacing: 2.0 }),
      m.pill(m.pt(37.6, 38.2)[0], m.pt(37.6, 38.2)[1] - 42, 'Royal Road (c.1,600 mi)', {
        bg: '#fff8e1', stroke: PAL.goldDash, color: '#6c4907', fontSize: 14.5, strokeWidth: 1.8,
      }),
      m.pin(28.04, 38.49, 'Sardis (Lydia)', -76, -12, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14.5 }),
      m.pin(31.25, 29.85, 'Memphis (525 BC)', -100, -14, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14.5 }),
      m.pin(44.42, 32.54, 'Babylon (539 BC)', -88, 22, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14.5 }),
      m.pin(47.44, 34.39, 'Bisitun (522 BC)', -8, -42, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(48.25, 32.19, 'Susa', 52, -4, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14.5 }),
      m.pin(53.17, 30.19, 'Pasargadae', 78, -28, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 14 }),
      m.pin(52.89, 29.93, 'Persepolis', 76, 22, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pill(m.pt(70.5, 27.5)[0] - 12, m.pt(70.5, 27.5)[1] + 22, 'Indus Satrapy', {
        bg: 'rgba(252,248,238,0.94)', stroke: PAL.terracottaStroke, color: '#5f2516', fontSize: 13.8,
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

function buildPersiaAegean() {
  const proj = makeConicProj([19.5, 34.8, 30.8, 42.0], -25.1, [36, 41]);
  const m = createMapContext({ id: 'per2', title: 'The Persian Wars: Ionia to Salamis, 499–479 BC', proj });

  const persia = [
    [25.6, 42.5], [32.5, 42.5], [32.5, 34.0], [26.8, 34.0], [26.75, 36.8],
    [26.45, 38.4], [26.25, 40.0], [25.6, 40.7], [25.6, 42.5],
  ];
  const greece = [
    [18.8, 42.2], [25.4, 41.6], [25.4, 40.2], [24.2, 37.2], [23.3, 36.2],
    [20.2, 36.2], [18.8, 39.0], [18.8, 42.2],
  ];
  // Darius 490 BC open-water fleet crossing across Aegean (avoiding islands cleanly)
  const fleet490 = [[27.15, 38.2], [26.1, 37.95], [25.2, 37.6], [24.25, 37.95], [24.0, 38.14]];
  // Xerxes 480 BC land/coastal advance via Hellespont Bridges -> Thrace -> Thermopylae -> Athens -> Salamis
  const xerxes480 = [
    [27.8, 39.3], [26.5, 40.18], [26.0, 40.82], [24.2, 40.85], [22.8, 40.4],
    [22.55, 39.2], [22.54, 38.8], [23.45, 38.15], [23.72, 37.98],
  ];

  return m.render({
    territoriesSvg:
      m.polyTint(persia, PAL.terracotta, 0.36, PAL.terracottaStroke, 1.1) +
      m.polyTint(greece, PAL.sapphire, 0.30, PAL.sapphireStroke, 1.0),
    overlaySvg: [
      m.route(fleet490, PAL.goldDash, 3.3, '7,5', 'arr-gold', true, true),
      m.route(xerxes480, PAL.crimsonStroke, 3.6, '', 'arr-crimson', true, true),
      m.regionText(24.8, 38.85, 'Aegean Sea', { color: '#3b607a', fontSize: 22, italic: true, letterSpacing: 1.5, halo: false }),
      m.regionText(28.8, 39.9, 'LYDIA / IONIA', { color: '#5d2415', fontSize: 16, letterSpacing: 2.8 }),
      m.regionText(21.4, 39.5, 'GREECE', { color: '#1b3859', fontSize: 17, letterSpacing: 2.8 }),
      m.pin(28.04, 38.49, 'Sardis', 68, 4, { stroke: PAL.terracottaStroke, color: '#5f2516', dotColor: PAL.terracotta, fontSize: 15 }),
      m.pin(26.42, 40.15, 'Hellespont Bridges (480 BC)', 22, -46, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(22.54, 38.8, 'Thermopylae (480 BC)', -116, -8, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 14.5 }),
      m.pin(23.97, 38.14, 'Marathon (490 BC)', 106, -12, { stroke: PAL.goldDash, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14.5 }),
      m.pin(23.72, 37.98, 'Athens', 68, 22, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 14.5 }),
      m.pin(23.51, 37.95, 'Salamis (480 BC)', -100, 20, { stroke: PAL.navyStroke, color: '#1a3150', dotColor: PAL.navy, fontSize: 14.5 }),
      m.pin(22.43, 37.07, 'Sparta', -70, 12, { stroke: PAL.sapphireStroke, color: '#1b3859', dotColor: PAL.sapphire, fontSize: 15 }),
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

function buildCleoMed() {
  const proj = makeConicProj([9.5, 24.6, 40.5, 44.0], -25.0, [30, 41]);
  const m = createMapContext({ id: 'cleo1', title: 'Cleopatra & Rome: The Eastern Mediterranean, 48–30 BC', proj });

  const romanWest = [
    [6.0, 47.0], [20.5, 47.0], [20.5, 38.0], [18.5, 35.0], [10.0, 32.0],
    [6.0, 32.0], [6.0, 47.0],
  ];
  const easternDonations = [
    [20.5, 45.0], [42.0, 45.0], [42.0, 31.2], [34.2, 31.2], [31.6, 33.8],
    [26.0, 35.2], [20.5, 37.8], [20.5, 45.0],
  ];
  const ptolemaicEgypt = [
    [24.0, 32.4], [34.5, 31.8], [35.5, 24.0], [24.0, 24.0], [24.0, 32.4],
  ];
  // Escape from Gulf of Actium south of Crete to Alexandria (100% open water!)
  const actiumEscape = [
    [20.75, 38.94], [19.8, 37.8], [20.6, 36.2], [22.8, 34.6], [26.8, 33.3], [29.92, 31.2],
  ];

  return m.render({
    territoriesSvg:
      m.polyTint(romanWest, PAL.crimson, 0.34, PAL.crimsonStroke, 1.1) +
      m.polyTint(easternDonations, PAL.purple, 0.28, PAL.purpleStroke, 1.1) +
      m.polyTint(ptolemaicEgypt, PAL.emerald, 0.32, PAL.ochreStroke, 1.2),
    riversSvg: m.river(RIVERS.nile, 2.3) + m.river(RIVERS.nileEast, 1.5),
    overlaySvg: [
      m.route(actiumEscape, PAL.emeraldStroke, 3.6, '7,5', 'arr-emerald', true, true),
      m.regionText(20.6, 35.2, 'Mediterranean Sea', { color: '#3b607a', fontSize: 20, italic: true, letterSpacing: 1.4, halo: false }),
      m.regionText(14.5, 41.2, 'ROME / WEST', { color: '#6b2016', fontSize: 15, letterSpacing: 2.2 }),
      m.regionText(31.2, 39.2, 'ANTONY’S EAST', { color: '#422052', fontSize: 15, letterSpacing: 2.2 }),
      m.regionText(28.0, 27.6, 'PTOLEMAIC', { color: '#0e4735', fontSize: 14, letterSpacing: 2.2 }),
      m.regionText(28.0, 26.8, 'EGYPT', { color: '#0e4735', fontSize: 14, letterSpacing: 2.2 }),
      m.pin(12.5, 41.9, 'Rome (Octavian)', -86, -24, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 15 }),
      m.pin(20.75, 38.94, 'Actium (31 BC)', -96, -8, { stroke: PAL.crimsonStroke, color: '#6b2016', dotColor: PAL.crimson, fontSize: 15 }),
      m.pin(34.64, 36.92, 'Tarsus (41 BC)', 72, -16, { stroke: PAL.purpleStroke, color: '#482356', dotColor: PAL.purple, fontSize: 14.5 }),
      m.pin(29.92, 31.2, 'Alexandria (30 BC)', -100, -18, { stroke: PAL.emeraldStroke, color: '#0e4735', dotColor: PAL.emerald, fontSize: 15 }),
      m.pin(32.67, 26.17, 'Dendera / Nile', 98, -12, { stroke: PAL.ochreStroke, color: '#6c4907', dotColor: PAL.ochre, fontSize: 14.5 }),
      m.pill(m.pt(23.2, 33.4)[0], m.pt(23.2, 33.4)[1] + 22, 'Cleopatra’s 60 ships escape', {
        bg: '#ecfdf5', stroke: PAL.emeraldStroke, color: '#0e4735', fontSize: 13.8,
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
]).catch((e) => {
  console.error(e);
  process.exit(1);
});
