/**
 * scripts/compile_gis_aqa_cold_war.cjs (v2 — Historical GIS)
 * AQA GCSE (9–1) History Paper 1 Sec B (8145/1B/C): East and West, 1945–1972
 */
const path = require('path');
const { ROOT, verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
const { buildColdWarEuropeEra1, buildColdWarAsiaEra2, buildColdWarGlobalEra3 } = require('./lib/era_atlas_cold_war_builder.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_cold_war', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

const cfg = {
  idPrefix: 'aqacw',
  footerBadge: 'AQA 8145/1B/C',
  era1Eyebrow: 'AQA GCSE HISTORY (8145/1B/C) • PART 1: ORIGINS OF THE COLD WAR, 1945–1949',
  era1Title: 'Divided Europe: Yalta, Potsdam, Iron Curtain, Tito’s Yugoslavia & Berlin Airlift (1945–49)',
  era1Pill: 'PART 1 • 1945–1949',
  era1LegendTitle: 'PART 1 • DIVIDED EUROPE (1945–1949)',
  era2Eyebrow: 'AQA GCSE HISTORY (8145/1B/C) • PART 2: THE COLD WAR IN ASIA, 1949–1960',
  era2Title: 'Cold War in Asia: Mao’s China (1949), the Korean War (1950–53) & Early Vietnam',
  era2Pill: 'PART 2 • 1949–1960',
  era2LegendTitle: 'PART 2 • COLD WAR IN ASIA (1949–1960)',
  era3Eyebrow: 'AQA GCSE HISTORY (8145/1B/C) • PART 3: TRANSFORMATION, 1961–1972',
  era3Title: 'From Brinkmanship to Détente: Berlin Wall, Cuba (1962), Prague Spring & SALT I (1972)',
  era3Pill: 'PART 3 • 1961–1972',
  era3LegendTitle: 'PART 3 • CRISIS TO DÉTENTE (1961–1972)',
};

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'aqa_cold_war_era_1_divided_europe_1945_1949.svg'), build: () => buildColdWarEuropeEra1(cfg) },
  { outSvg: path.join(OUT_DIR, 'aqa_cold_war_era_2_asia_korea_vietnam_1949_1960.svg'), build: () => buildColdWarAsiaEra2(cfg) },
  { outSvg: path.join(OUT_DIR, 'aqa_cold_war_era_3_cuba_prague_detente_1961_1972.svg'), build: () => buildColdWarGlobalEra3(cfg) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
