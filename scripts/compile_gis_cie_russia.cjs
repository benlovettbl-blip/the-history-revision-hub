/**
 * scripts/compile_gis_cie_russia.cjs (v2 — Historical GIS)
 * Cambridge IGCSE History (0470/0977) Depth Study C: Russia, 1905–41
 */
const path = require('path');
const { ROOT, verifySvgBatch } = require('./lib/era_atlas_kit.cjs');
const { buildRussiaEra1Tsarist, buildRussiaEra2CivilWar, buildRussiaEra3Stalin } = require('./lib/era_atlas_russia_builder.cjs');

const OUT_DIR = path.join(ROOT, 'public', 'images', 'cie_russia', 'atlas');
const QA_DIR = 'C:/Users/fives/.gemini/antigravity/brain/d7fbb398-4b01-4620-9794-5a7444a18c34/scratch/wave4_qa';

const cfg = {
  idPrefix: 'cr',
  footerBadge: 'CIE 0470/0977',
  era1Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY C • COLLAPSE OF TSARISM (1905–1917)',
  era1Title: 'Tsarist Russia, 1905 Revolution, First World War & 1917 Abdication',
  era1Pill: 'FOCUS 1 • 1905–1917',
  era1LegendTitle: 'FOCUS 1 • 1905–1917',
  era2Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY C • BOLSHEVIK RULE & CIVIL WAR (1917–1928)',
  era2Title: 'Brest-Litovsk Losses, Russian Civil War & NEP Recovery (1917–1928)',
  era2Pill: 'FOCUS 2 • 1917–1928',
  era2LegendTitle: 'FOCUS 2 • 1917–1928',
  era2FooterLeft: 'Trotsky’s Red Army controlled the industrial heartland to beat divided Whites before Kronstadt forced the NEP.',
  era2FooterSub: 'Reference Map: Petrograd, Kronstadt, Moscow, Tsaritsyn, Ekaterinburg, Omsk & Brest-Litovsk (HistoryStep GIS).',
  era2Callout1Title: '1. Kronstadt Mutiny (March 1921)',
  era2Callout1Sub: 'Sailors demanded "Soviets without Bolsheviks", forcing Lenin’s NEP',
  era2Callout2Title: '2. Divided White Armies',
  era2Callout2Sub: 'Kolchak, Denikin & Wrangel fought separately with poor supply',
  era3Eyebrow: 'CAMBRIDGE IGCSE (0470/0977) • DEPTH STUDY C • STALIN’S USSR (1928–1941)',
  era3Title: 'Five-Year Plans, Collectivisation Famine & Gulag Network (1928–1941)',
  era3Pill: 'FOCUS 3 & 4 • 1928–1941',
  era3LegendTitle: 'FOCUS 3 & 4 • 1928–1941',
};

verifySvgBatch([
  { outSvg: path.join(OUT_DIR, 'cie_russia_era_1_tsarist_revolution_1905_1917.svg'), build: () => buildRussiaEra1Tsarist(cfg) },
  { outSvg: path.join(OUT_DIR, 'cie_russia_era_2_civil_war_nep_1917_1928.svg'), build: () => buildRussiaEra2CivilWar(cfg) },
  { outSvg: path.join(OUT_DIR, 'cie_russia_era_3_stalin_plans_terror_1928_1941.svg'), build: () => buildRussiaEra3Stalin(cfg) },
], { qaDir: QA_DIR, savePng: true }).catch((e) => { console.error(e); process.exit(1); });
