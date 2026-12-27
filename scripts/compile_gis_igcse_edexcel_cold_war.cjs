/**
 * scripts/compile_gis_igcse_edexcel_cold_war.cjs (NEW — Historical GIS)
 * Pearson Edexcel International GCSE History (4HI1/01 Opt 6): Superpower Relations, 1943–72
 */
const path = require('path');
const { ROOT, verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
const { buildColdWarEuropeEra1, buildColdWarAlliances1949_1956, buildColdWarGlobalEra3 } = require('./lib/era_atlas_cold_war_builder.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'igcse_edexcel_cold_war', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

const cfg = {
  idPrefix: 'edxcw',
  footerBadge: 'EDEXCEL 4HI1',
  era1Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/01 OPT 6) • KT1–KT2: ORIGINS & DIVIDED EUROPE (1943–49)',
  era1Title: 'Divided Europe: Yalta, Potsdam, Iron Curtain, Tito’s Yugoslavia & Berlin Airlift (1945–49)',
  era1Pill: 'KT1–KT2 • 1943–1949',
  era1LegendTitle: 'KT1–KT2 • DIVIDED EUROPE (1943–1949)',
  era2Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/01 OPT 6) • KT3: ALLIANCES & CRISES (1949–1956)',
  era2Title: 'Rival Military Alliances: NATO (1949), Warsaw Pact (1955) & Hungary (1956)',
  era2Pill: 'KT3 • 1949–1956',
  era2LegendTitle: 'KT3 • ALLIANCES & HUNGARY (1949–56)',
  era3Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/01 OPT 6) • KT4–KT5: CRISES & DÉTENTE (1958–1972)',
  era3Title: 'From Brinkmanship to Détente: Berlin Wall, Cuba (1962), Prague Spring & SALT I (1972)',
  era3Pill: 'KT4–KT5 • 1958–1972',
  era3LegendTitle: 'KT4–KT5 • CRISES & DÉTENTE (1958–72)',
};

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_cold_war_era_1_europe_1945_1949.svg'), build: () => buildColdWarEuropeEra1(cfg) },
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_cold_war_era_2_alliances_1949_1956.svg'), build: () => buildColdWarAlliances1949_1956(cfg) },
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_cold_war_era_3_crises_detente_1958_1972.svg'), build: () => buildColdWarGlobalEra3(cfg) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
