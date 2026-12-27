/**
 * scripts/compile_gis_igcse_edexcel_germany.cjs
 * Pearson Edexcel International GCSE History (4HI1/01 Opt 3): Germany, 1918-45
 */
const path = require('path');
const { ROOT, verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
const { buildGermanyEra1, buildGermanyEra2, buildGermanyEra3 } = require('./lib/era_atlas_germany_builder.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'igcse_edexcel_germany', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

const cfg = {
  idPrefix: 'edxg',
  footerBadge: 'EDEXCEL 4HI1',
  era1Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/01 OPT 3) • GERMANY, 1918–45 • KT1: WEIMAR',
  era1Title: 'Weimar Germany: Revolution, Versailles, Crises & Recovery (1918–1929)',
  era1Pill: 'KT1 • 1918–1929',
  era1LegendTitle: 'KT1 • WEIMAR GERMANY (1918–1929)',
  era1Pin1Sub: 'Nov 1918 naval mutiny at Kiel sparked the German Revolution',
  era2Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/01 OPT 3) • GERMANY, 1918–45 • KT2–KT3: NAZI RULE',
  era2Title: 'Collapse of Weimar Democracy & Hitler’s Consolidation of Dictatorship (1929–1939)',
  era2Pill: 'KT2–KT3 • 1929–1939',
  era2LegendTitle: 'KT2–KT3 • DEPRESSION & REICH (1929–39)',
  era3Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/01 OPT 3) • GERMANY, 1918–45 • KT4–KT5: WAR & COLLAPSE',
  era3Title: 'Police State, Racial Persecution, Total War & German Resistance (1939–1945)',
  era3Pill: 'KT4–KT5 • 1939–1945',
  era3LegendTitle: 'KT4–KT5 • TOTAL WAR & TERROR (1939–45)',
};

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_germany_era_1_weimar_1918_1929.svg'), build: () => buildGermanyEra1(cfg) },
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_germany_era_2_rise_nazi_1929_1939.svg'), build: () => buildGermanyEra2(cfg) },
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_germany_era_3_wwii_occupied_1939_1945.svg'), build: () => buildGermanyEra3(cfg) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
