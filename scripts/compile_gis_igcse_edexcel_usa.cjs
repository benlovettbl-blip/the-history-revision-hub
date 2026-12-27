/**
 * scripts/compile_gis_igcse_edexcel_usa.cjs (NEW — Historical GIS + 48 US States)
 * Pearson Edexcel International GCSE History (4HI1/02 Opt A3): The USA, 1918–41
 */
const path = require('path');
const { ROOT, verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
const { buildUsaEra1, buildUsaEra2, buildUsaEra3 } = require('./lib/era_atlas_usa_builder.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'igcse_edexcel_usa', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

const cfg = {
  idPrefix: 'edxusa_',
  footerBadge: 'EDEXCEL 4HI1',
  era1Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/02 OPT A3) • THE USA, 1918–41 • KT1–KT2',
  era1Title: 'The Roaring Twenties: Boom, Migration & Division (1918–1929)',
  era1Pill: 'KT1–KT2 • 1918–1929',
  era1LegendTitle: 'KT1–KT2 • 1918–1929',
  era2Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/02 OPT A3) • THE USA, 1918–41 • KT3',
  era2Title: 'Wall Street Crash, Dust Bowl & Great Depression (1929–1933)',
  era2Pill: 'KT3 • 1929–1933',
  era2LegendTitle: 'KT3 • 1929–1933',
  era3Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/02 OPT A3) • THE USA, 1918–41 • KT4–KT5',
  era3Title: 'FDR’s New Deal, Opposition & Recovery (1933–1941)',
  era3Pill: 'KT4–KT5 • 1933–1941',
  era3LegendTitle: 'KT4–KT5 • 1933–1941',
};

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_usa_era_1_boom_1918_1929.svg'), build: () => buildUsaEra1(cfg) },
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_usa_era_2_depression_1929_1933.svg'), build: () => buildUsaEra2(cfg) },
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_usa_era_3_new_deal_1933_1941.svg'), build: () => buildUsaEra3(cfg) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
