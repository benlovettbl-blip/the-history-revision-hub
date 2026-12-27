/**
 * scripts/compile_gis_cie_usa.cjs (v2 — Historical GIS + 48 US States)
 * Cambridge IGCSE History (0470/0977) Depth Study D: The USA, 1919–41
 */
const path = require('path');
const { ROOT, verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
const { buildUsaEra1, buildUsaEra2, buildUsaEra3 } = require('./lib/era_atlas_usa_builder.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'cie_usa', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

const cfg = {
  idPrefix: 'cieusa_',
  footerBadge: 'CIE 0470/0977',
  era1Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY D • ERA ATLAS 1',
  era1Title: 'The Roaring Twenties: Boom, Migration & Division (1919–1929)',
  era1Pill: 'FOCUS 1 & 2 • 1919–1929',
  era1LegendTitle: 'FOCUS 1 & 2 • 1919–1929',
  era2Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY D • ERA ATLAS 2',
  era2Title: 'Wall Street Crash, Dust Bowl & Depression (1929–1933)',
  era2Pill: 'FOCUS 3 • 1929–1933',
  era2LegendTitle: 'FOCUS 3 • 1929–1933',
  era3Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY D • ERA ATLAS 3',
  era3Title: 'FDR’s New Deal, Alphabet Agencies & War Recovery (1933–1941)',
  era3Pill: 'FOCUS 4 • 1933–1941',
  era3LegendTitle: 'FOCUS 4 • 1933–1941',
};

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'cie_usa_era_1_boom_1919_1929.svg'), build: () => buildUsaEra1(cfg) },
  { outSvg: path.join(OUT_DIR, 'cie_usa_era_2_crash_depression_1929_1933.svg'), build: () => buildUsaEra2(cfg) },
  { outSvg: path.join(OUT_DIR, 'cie_usa_era_3_new_deal_1933_1941.svg'), build: () => buildUsaEra3(cfg) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
