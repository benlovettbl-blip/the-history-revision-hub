/**
 * scripts/compile_gis_aqa_germany.cjs
 * AQA GCSE (9-1) History Paper 1 Sec A (8145/1A/B): Germany, 1890-1945
 */
const path = require('path');
const { ROOT, verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
const { buildGermanyEra1, buildGermanyEra2, buildGermanyEra3 } = require('./lib/era_atlas_germany_builder.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_germany', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

const cfg = {
  idPrefix: 'aqag',
  footerBadge: 'AQA 8145/1A/B',
  era1Eyebrow: 'AQA GCSE HISTORY (8145/1A/B) • PART 1: GERMANY & THE GROWTH OF DEMOCRACY, 1890–1929',
  era1Title: 'From Imperial Germany to the Weimar Republic: Naval Power, Versailles & Recovery',
  era1Pill: 'PART 1 • 1890–1929',
  era1LegendTitle: 'PART 1 • IMPERIAL TO WEIMAR (1890–1929)',
  era1Pin1Sub: 'Navy Laws built High Seas Fleet; Nov 1918 mutiny sparked revolution',
  era2Eyebrow: 'AQA GCSE HISTORY (8145/1A/B) • PART 2: GERMANY & THE DEPRESSION, 1929–1934',
  era2Title: 'Collapse of Weimar Democracy & Hitler’s Consolidation of Dictatorship (1929–1934)',
  era2Pill: 'PART 2 • 1929–1934',
  era2LegendTitle: 'PART 2 • DEPRESSION & DICTATORSHIP (1929–34)',
  era3Eyebrow: 'AQA GCSE HISTORY (8145/1A/B) • PART 3: EXPERIENCES UNDER THE NAZIS, 1933–1945',
  era3Title: 'Police State, Racial Persecution, Total War & German Resistance (1933–1945)',
  era3Pill: 'PART 3 • 1933–1945',
  era3LegendTitle: 'PART 3 • NAZI GERMANY & WAR (1933–1945)',
};

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'aqa_germany_era_1_imperial_weimar_1890_1929.svg'), build: () => buildGermanyEra1(cfg) },
  { outSvg: path.join(OUT_DIR, 'aqa_germany_era_2_depression_dictatorship_1929_1934.svg'), build: () => buildGermanyEra2(cfg) },
  { outSvg: path.join(OUT_DIR, 'aqa_germany_era_3_nazi_germany_war_1933_1945.svg'), build: () => buildGermanyEra3(cfg) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
