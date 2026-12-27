/**
 * scripts/compile_gis_igcse_edexcel_ussr.cjs (NEW — Historical GIS)
 * Pearson Edexcel International GCSE History (4HI1/01 Opt 5): USSR, 1924–53
 */
const path = require('path');
const { ROOT, verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
const { buildRussiaEra2CivilWar, buildRussiaEra3Stalin, buildUssrGulagsWar1934_1953 } = require('./lib/era_atlas_russia_builder.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'igcse_edexcel_ussr', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

const cfg = {
  idPrefix: 'edxu',
  footerBadge: 'EDEXCEL 4HI1',
  era2Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/01 OPT 5) • KT1: LEADERSHIP STRUGGLE (1924–1929)',
  era2Title: 'After Lenin: The Power Struggle, NEP & Stalin’s Rise (1924–1929)',
  era2Pill: 'KT1 • 1924–1929',
  era2LegendTitle: 'KT1 • USSR POWER STRUGGLE',
  era2FooterLeft: 'Following the Civil War and NEP, Stalin used his post as General Secretary in Moscow to outmanoeuvre Trotsky and rivals.',
  era2FooterSub: 'Reference Map: Petrograd/Leningrad, Kronstadt, Moscow, Tsaritsyn/Stalingrad, Ekaterinburg & Omsk.',
  era2Callout1Title: '1. From Kronstadt to Lenin’s NEP',
  era2Callout1Sub: 'Ban on factions (1921) later let Stalin silence party rivals',
  era2Callout2Title: '2. Siberia & Provincial Party Control',
  era2Callout2Sub: 'Stalin appointed loyal local secretaries across the USSR',
  era3Eyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/01 OPT 5) • KT2–KT3: PLANS & COLLECTIVISATION (1928–41)',
  era3Title: 'Five-Year Plans, Collectivisation Famine & Industrial Transformation (1928–1941)',
  era3Pill: 'KT2–KT3 • 1928–1941',
  era3LegendTitle: 'KT2–KT3 • PLANS & FAMINE',
  era3gEyebrow: 'PEARSON EDEXCEL IGCSE (4HI1/01 OPT 5) • KT4–KT5: TERROR & WWII (1934–1953)',
  era3gTitle: 'Great Terror, Siberian Gulag Network & the Great Patriotic War (1934–1953)',
  era3gPill: 'KT4–KT5 • 1934–1953',
  era3gLegendTitle: 'KT4–KT5 • GULAGS & WWII',
};

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_ussr_era_1_power_struggle_1924_1929.svg'), build: () => buildRussiaEra2CivilWar(cfg) },
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_ussr_era_2_plans_terror_1928_1941.svg'), build: () => buildRussiaEra3Stalin(cfg) },
  { outSvg: path.join(OUT_DIR, 'igcse_edexcel_ussr_era_3_gulags_war_1934_1953.svg'), build: () => buildUssrGulagsWar1934_1953(cfg) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
