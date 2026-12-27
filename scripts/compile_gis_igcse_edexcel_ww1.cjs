/**
 * scripts/compile_gis_igcse_edexcel_ww1.cjs (NEW — Historical GIS)
 * Pearson Edexcel International GCSE History (4HI1/02 Opt A1): First World War, 1905–18
 */
const path = require('path');
const { ROOT, verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
const { buildWw1DepthEra1, buildWw1DepthEra2, buildWw1DepthEra3 } = require('./lib/era_atlas_ww1_depth_builder.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'igcse_edexcel_ww1', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

const cfg = {
  idPrefix: 'edxww1_',
  footerBadge: 'EDEXCEL 4HI1',
  era1Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/02 OPT A1) • FIRST WORLD WAR, 1905–18 • KT1–KT2',
  era1Title: 'The Western Front: Schlieffen Plan, Trenches & Attrition (1914–1916)',
  era1Pill: 'KT1–KT2 • 1914–1916',
  era1LegendTitle: 'KT1–KT2 • WESTERN FRONT',
  era2Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/02 OPT A1) • FIRST WORLD WAR, 1905–18 • KT3–KT4',
  era2Title: 'War at Sea & Global Fronts: Jutland, Gallipoli, Eastern & Middle East (1914–1917)',
  era2Pill: 'KT3–KT4 • 1914–1917',
  era2LegendTitle: 'KT3–KT4 • SEA & GLOBAL FRONTS',
  era3Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/02 OPT A1) • FIRST WORLD WAR, 1905–18 • KT5',
  era3Title: 'Home Fronts, German Collapse & Armistice (1917–1918)',
  era3Pill: 'KT5 • 1917–1918',
  era3LegendTitle: 'KT5 • COLLAPSE & ARMISTICE',
};

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_ww1_era_1_western_front_1914_1916.svg'), build: () => buildWw1DepthEra1(cfg) },
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_ww1_era_2_sea_global_1914_1917.svg'), build: () => buildWw1DepthEra2(cfg) },
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_ww1_era_3_defeat_armistice_1917_1918.svg'), build: () => buildWw1DepthEra3(cfg) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
