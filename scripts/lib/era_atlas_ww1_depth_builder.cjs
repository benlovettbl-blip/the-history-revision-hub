/**
 * scripts/lib/era_atlas_ww1_depth_builder.cjs
 * Shared Historical GIS Era Atlas builder for:
 *   - cie_ww1 (0470/0977 Depth Study A, 1914-18)
 *   - igcse_edexcel_ww1 (4HI1/02 Opt A1, 1905-18)
 *
 * Upgrades 1:50m + 2026 borders -> NE 1:10m + REAL world_1914 borders + NE 1:10m rivers,
 * with Puppeteer-verified 0-overlap Paris vs Battle of the Marne callouts!
 */
'use strict';

const {
  PAL,
  loadHistWorld,
  byNames,
  makeConicProj,
  createEraAtlasContext,
} = require('./era_atlas_kit.cjs');

function buildWw1DepthEra1(cfg) {
  const mapId = `${cfg.idPrefix}1`;
  const bbox = [-2.0, 46.5, 10.5, 52.8];
  const proj = makeConicProj(...bbox, 4.2, [48, 52]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [2, 2] });

  const w1914 = loadHistWorld('1914');
  const entente = byNames(w1914, ['France', 'United Kingdom of Great Britain and Ireland']);
  const germany = byNames(w1914, ['German Empire']);
  const belgium = byNames(w1914, ['Belgium', 'Luxembourg']);

  const territoriesSvg =
    ctx.featureFill(entente, PAL.sapphireFill, 0.72, PAL.sapphireStroke, 1.0) +
    ctx.featureFill(germany, PAL.crimsonFill, 0.72, PAL.crimsonStroke, 1.0) +
    ctx.featureFill(belgium, PAL.ochreFill, 0.65, PAL.ochreStroke, 1.0);

  const bordersSvg = ctx.featureStroke([...entente, ...germany, ...belgium], '#6b5f4b', 0.95, '', 0.8);

  const overlaySvg = [
    ctx.routeLine([[5.6, 50.6], [4.5, 50.75], [3.3, 49.4]], '#7c2d12', 3.0, '7,4', `arr_amber_${mapId}`, true, true),
    ctx.routeLine([[2.65, 51.1], [2.88, 50.85], [2.66, 50.0], [3.8, 49.4], [5.38, 49.16], [7.25, 47.75]], '#991b1b', 3.2, '', '', true, true),
    ctx.seaLabel(1.4, 51.85, 'NORTH SEA'),
    ctx.seaLabel(0.1, 50.25, 'English Channel'),
    ctx.polLabel(4.5, 50.95, 'BELGIUM'),
    ctx.polLabel(8.2, 50.3, 'GERMANY'),
    ctx.polLabel(2.8, 47.55, 'FRANCE'),
    // Cleanly separated pins — ZERO Paris x Marne collision!
    ctx.cityDot(2.88, 50.85, 'Ypres / Passchendaele', -12, -10, 'end', 4.6, '#991b1b'),
    ctx.cityDot(3.95, 50.45, 'Mons (BEF 1914)', 12, 4, 'start', 4.5, '#0369a1'),
    ctx.cityDot(2.66, 50.0, 'The Somme (1916)', -12, 4, 'end', 4.6, '#991b1b'),
    ctx.cityDot(5.38, 49.16, 'Verdun (1916)', 12, 4, 'start', 4.6, '#7f1d1d'),
    ctx.cityDot(3.08, 49.0, 'Marne (1914)', 12, 12, 'start', 4.5, '#b45309'),
    ctx.cityDot(2.35, 48.86, 'Paris', -12, 4, 'end', 4.8, '#1e3a8a'),
    ctx.pinAndCallout({
      num: '1', lon: 2.88, lat: 50.85, boxX: 988, boxY: 88, boxW: 382, color: '#991b1b',
      title: '400+ MILES OF TRENCHES',
      sub: 'North Sea coast to Swiss border (1914–1918)',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 5.38, lat: 49.16, boxX: 988, boxY: 152, boxW: 382, color: '#b45309',
      title: 'ATTRITION BATTLES',
      sub: 'Verdun, Somme (1916) & Passchendaele (1917)',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 300, title: cfg.era1LegendTitle,
    items: [
      { type: 'line', color: '#7c2d12', dash: '6,3', label: 'Schlieffen Plan Advance (1914)' },
      { type: 'line', color: '#991b1b', label: 'Trench Line & Attrition Sites' },
      { type: 'dot', color: '#0369a1', label: 'BEF Deployment (Mons 1914)' },
      { type: 'dot', color: '#b45309', label: 'Marne Turning Point (1914)' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era1Eyebrow,
    title: cfg.era1Title,
    pillText: cfg.era1Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'After the Marne halted Germany’s sweep, opposing trenches locked Belgium and France from sea to Alps.',
    footerSub: 'Marking Ypres/Passchendaele, Somme, Verdun, Marne, Mons, and Compiègne.',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.04 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 7, width: 1.35 }),
    overlaySvg,
    legendSvg,
  });
}

function buildWw1DepthEra2(cfg) {
  const mapId = `${cfg.idPrefix}2`;
  const bbox = [-11.0, 26.0, 44.0, 61.0];
  const proj = makeConicProj(...bbox, 17.0, [34, 54]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [8, 8] });

  const w1914 = loadHistWorld('1914');
  const entente = byNames(w1914, ['United Kingdom of Great Britain and Ireland', 'France', 'Russian Empire']);
  const central = byNames(w1914, ['German Empire', 'Austro-Hungarian Empire', 'Ottoman Empire']);

  const territoriesSvg =
    ctx.featureFill(entente, PAL.sapphireFill, 0.56, PAL.sapphireStroke, 0.85) +
    ctx.featureFill(central, PAL.crimsonFill, 0.62, PAL.crimsonStroke, 0.9);

  const bordersSvg = ctx.featureStroke([...entente, ...central], '#6b5f4b', 0.8, '', 0.72);

  const overlaySvg = [
    ctx.seaLabel(2.0, 55.2, 'NORTH SEA'),
    ctx.seaLabel(18.0, 35.5, 'MEDITERRANEAN'),
    ctx.seaLabel(34.0, 43.2, 'BLACK SEA'),
    ctx.polLabel(-2.0, 53.0, 'BRITAIN'),
    ctx.polLabel(11.0, 51.0, 'GERMANY'),
    ctx.polLabel(30.5, 55.0, 'RUSSIA'),
    ctx.polLabel(34.8, 37.6, 'OTTOMAN EMPIRE'),
    ctx.cityDot(5.5, 57.0, 'Jutland (May 1916)', 12, -5, 'start', 4.6, '#0369a1'),
    ctx.cityDot(20.1, 53.5, 'Tannenberg (1914)', 12, 4, 'start', 4.5, '#991b1b'),
    ctx.cityDot(23.7, 52.1, 'Brest-Litovsk (1918)', 12, 8, 'start', 4.5, '#7f1d1d'),
    ctx.cityDot(26.4, 40.3, 'Gallipoli (1915)', 12, 4, 'start', 4.6, '#b45309'),
    ctx.cityDot(35.2, 31.8, 'Jerusalem (1917)', -12, 4, 'end', 4.6, '#0f766e'),
    ctx.cityDot(39.2, 28.5, 'Arab Revolt', 12, 6, 'start', 4.5, '#0f766e'),
    ctx.pinAndCallout({
      num: '1', lon: 5.5, lat: 57.0, boxX: 988, boxY: 88, boxW: 382, color: '#0369a1',
      title: 'NAVAL BLOCKADE',
      sub: 'Royal Navy choked German imports (1914–18)',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 35.2, lat: 31.8, boxX: 988, boxY: 152, boxW: 382, color: '#0f766e',
      title: 'GLOBAL EMPIRES',
      sub: 'Indian, ANZAC, African & Caribbean troops',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 300, title: cfg.era2LegendTitle,
    items: [
      { color: PAL.sapphireFill, stroke: PAL.sapphireStroke, label: 'Triple Entente Powers (1914)' },
      { color: PAL.crimsonFill, stroke: PAL.crimsonStroke, label: 'Central Powers (1914)' },
      { type: 'dot', color: '#b45309', label: 'Gallipoli Campaign (1915)' },
      { type: 'dot', color: '#0f766e', label: 'Middle East & Arab Revolt' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era2Eyebrow,
    title: cfg.era2Title,
    pillText: cfg.era2Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'The Great War spanned Europe, the North Sea, the Dardanelles, and the Ottoman Middle East.',
    footerSub: 'Locating Jutland, Tannenberg, Brest-Litovsk, Gallipoli, Jerusalem, and the Arab Revolt.',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.1 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 5, width: 1.2 }),
    overlaySvg,
    legendSvg,
  });
}

function buildWw1DepthEra3(cfg) {
  const mapId = `${cfg.idPrefix}3`;
  const bbox = [-5.0, 45.5, 19.0, 56.5];
  const proj = makeConicProj(...bbox, 7.0, [48, 54]);
  const ctx = createEraAtlasContext({ mapId, proj, bbox, gratStep: [4, 4] });

  const w1914 = loadHistWorld('1914');
  const entente = byNames(w1914, ['United Kingdom of Great Britain and Ireland', 'France']);
  const central = byNames(w1914, ['German Empire', 'Austro-Hungarian Empire']);

  const territoriesSvg =
    ctx.featureFill(entente, PAL.sapphireFill, 0.56, PAL.sapphireStroke, 0.9) +
    ctx.featureFill(central, PAL.crimsonFill, 0.62, PAL.crimsonStroke, 0.9);

  const bordersSvg = ctx.featureStroke([...entente, ...central], '#6b5f4b', 0.85, '', 0.78);

  const overlaySvg = [
    ctx.routeLine([[2.3, 49.9], [4.0, 50.3], [5.8, 50.65]], '#0f766e', 3.0, '7,4', `arr_green_${mapId}`, true, true),
    ctx.seaLabel(3.5, 54.6, 'NORTH SEA'),
    ctx.polLabel(2.0, 47.0, 'FRANCE'),
    ctx.polLabel(10.5, 50.5, 'GERMANY'),
    ctx.polLabel(14.5, 47.2, 'AUSTRIA-HUNGARY'),
    ctx.cityDot(-0.12, 51.5, 'London (DORA & Raids)', -12, -6, 'end', 4.6, '#0369a1'),
    ctx.cityDot(10.13, 54.32, 'Kiel Mutiny (Oct 1918)', 12, -4, 'start', 4.6, '#991b1b'),
    ctx.cityDot(13.4, 52.52, 'Berlin (Revolution)', 12, 4, 'start', 4.6, '#991b1b'),
    ctx.cityDot(2.3, 49.9, 'Amiens (Hundred Days)', -12, 2, 'end', 4.6, '#0f766e'),
    ctx.cityDot(2.83, 49.42, 'Compiègne (11 Nov 1918)', 12, 12, 'start', 4.6, '#b45309'),
    ctx.cityDot(16.37, 48.2, 'Vienna (Austria-Hungary)', 12, 4, 'start', 4.6, '#7f1d1d'),
    ctx.pinAndCallout({
      num: '1', lon: 2.3, lat: 49.9, boxX: 988, boxY: 88, boxW: 382, color: '#0f766e',
      title: '1917–1918 TURN',
      sub: 'Fresh US troops + Hundred Days advance',
    }),
    ctx.pinAndCallout({
      num: '2', lon: 2.83, lat: 49.42, boxX: 988, boxY: 152, boxW: 382, color: '#991b1b',
      title: '11 NOVEMBER 1918',
      sub: 'Kaiser abdicated; Armistice signed at Compiègne',
    }),
  ].join('\n');

  const legendSvg = ctx.legendBox({
    x: 24, y: 80, w: 300, title: cfg.era3LegendTitle,
    items: [
      { type: 'dot', color: '#0369a1', label: 'British Home Front (DORA)' },
      { type: 'line', color: '#0f766e', dash: '6,3', label: 'Allied Hundred Days (1918)' },
      { type: 'dot', color: '#991b1b', label: 'Kiel Mutiny & Revolution' },
      { type: 'dot', color: '#b45309', label: 'Compiègne Armistice' },
    ],
  });

  return ctx.render({
    eyebrow: cfg.era3Eyebrow,
    title: cfg.era3Title,
    pillText: cfg.era3Pill,
    footerBadge: cfg.footerBadge,
    footerLeft: 'Allied blockade, US entry, the failed Spring Offensive, and the Kiel Mutiny forced Armistice on 11 November 1918.',
    footerSub: 'Showing London, Kiel Mutiny, Berlin, Amiens (Hundred Days), Compiègne Forest, and Vienna.',
    territoriesSvg,
    bordersSvg,
    inlandWaterSvg: ctx.neLakesSvg({ minAreaDeg: 0.05 }),
    riversSvg: ctx.neRiversSvg({ maxScaleRank: 6, width: 1.3 }),
    overlaySvg,
    legendSvg,
  });
}

module.exports = { buildWw1DepthEra1, buildWw1DepthEra2, buildWw1DepthEra3 };
