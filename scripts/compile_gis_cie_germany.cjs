/**
 * scripts/compile_gis_cie_germany.cjs
 * Cambridge IGCSE History (0470/0977) Depth Study B: Germany, 1918-45
 */
const path = require('path');
const { ROOT, verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
const { buildGermanyEra1, buildGermanyEra2, buildGermanyEra3 } = require('./lib/era_atlas_germany_builder.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'cie_germany', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

const cfg = {
  idPrefix: 'cieg',
  footerBadge: 'CIE 0470/0977',
  era1Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY B • FOCUS 1: WEIMAR REPUBLIC, 1918–1929',
  era1Title: 'The Weimar Republic: Revolution, Versailles, Crises & Recovery (1918–1929)',
  era1Pill: 'FOCUS 1 • 1918–1929',
  era1LegendTitle: 'FOCUS 1 • WEIMAR REPUBLIC (1918–1929)',
  era1Pin1Sub: 'Nov 1918 naval mutiny at Kiel sparked the German Revolution',
  era2Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY B • FOCUS 2: RISE OF DICTATORSHIP, 1929–1934',
  era2Title: 'Collapse of Weimar Democracy & Hitler’s Consolidation of Dictatorship (1929–1934)',
  era2Pill: 'FOCUS 2 • 1929–1934',
  era2LegendTitle: 'FOCUS 2 • DICTATORSHIP (1929–1934)',
  era3Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY B • FOCUS 3 & 4: NAZI GERMANY, 1933–1945',
  era3Title: 'Police State, Racial Persecution, Total War & German Resistance (1933–1945)',
  era3Pill: 'FOCUS 3 & 4 • 1933–1945',
  era3LegendTitle: 'FOCUS 3 & 4 • NAZI GERMANY (1933–1945)',
};

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'cie_germany_era_1_weimar_1918_1929.svg'), build: () => buildGermanyEra1(cfg) },
  { outSvg: path.join(OUT_DIR, 'cie_germany_era_2_rise_dictatorship_1929_1934.svg'), build: () => buildGermanyEra2(cfg) },
  { outSvg: path.join(OUT_DIR, 'cie_germany_era_3_nazi_germany_war_1933_1945.svg'), build: () => buildGermanyEra3(cfg) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
