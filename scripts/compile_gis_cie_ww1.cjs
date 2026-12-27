/**
 * scripts/compile_gis_cie_ww1.cjs (v2 — Historical GIS)
 * Cambridge IGCSE History (0470/0977) Depth Study A: First World War, 1914–18
 */
const path = require('path');
const { ROOT, verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
const { buildWw1DepthEra1, buildWw1DepthEra2, buildWw1DepthEra3 } = require('./lib/era_atlas_ww1_depth_builder.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'cie_ww1', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

const cfg = {
  idPrefix: 'cieww1_',
  footerBadge: 'CIE 0470/0977',
  era1Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY A • ERA ATLAS 1',
  era1Title: 'The Western Front: Schlieffen Plan, Trenches & Attrition (1914–1917)',
  era1Pill: 'FOCUS 1 • 1914–1917',
  era1LegendTitle: 'FOCUS 1 • WESTERN FRONT',
  era2Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY A • ERA ATLAS 2',
  era2Title: 'Other Fronts & War at Sea: Eastern, Gallipoli, Middle East & Jutland',
  era2Pill: 'FOCUS 2 • 1914–1918',
  era2LegendTitle: 'FOCUS 2 • GLOBAL FRONTS',
  era3Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY A • ERA ATLAS 3',
  era3Title: 'Home Fronts, German Collapse & Armistice (1917–1918)',
  era3Pill: 'FOCUS 3 & 4 • 1917–1918',
  era3LegendTitle: 'FOCUS 3 & 4 • 1917–1918',
};

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'cie_ww1_era_1_western_front_1914_1916.svg'), build: () => buildWw1DepthEra1(cfg) },
  { outSvg: path.join(OUT_DIR, 'cie_ww1_era_2_global_fronts_sea_1914_1917.svg'), build: () => buildWw1DepthEra2(cfg) },
  { outSvg: path.join(OUT_DIR, 'cie_ww1_era_3_collapse_armistice_1917_1918.svg'), build: () => buildWw1DepthEra3(cfg) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
