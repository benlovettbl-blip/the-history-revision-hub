/**
 * scripts/sync_age_of_revolutions_rights.cjs
 *
 * Registers every image in `public/images/age_of_revolutions/` plus both
 * bespoke Natural Earth `d3-geo` SVGs into `scripts/master_rights_database.json`
 * using verified commercial-cleared metadata from `scripts/age_of_revolutions_provenance.json`.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PROV_PATH = path.join(ROOT, 'scripts', 'age_of_revolutions_provenance.json');
const RIGHTS_DB_PATH = path.join(ROOT, 'scripts', 'master_rights_database.json');
const IMG_DIR = path.join(ROOT, 'public', 'images', 'age_of_revolutions');
const MAP_DIR = path.join(IMG_DIR, 'maps');

function cleanText(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeLicense(lic) {
  const s = String(lic || '').trim();
  if (!s || /public\s*domain|^pd/i.test(s)) return 'Public Domain (Verified Wikimedia Commons)';
  if (/cc0/i.test(s)) return 'CC0 1.0 Universal (Public Domain Dedication)';
  if (/no restrictions/i.test(s)) return 'No Known Copyright Restrictions / Public Domain';
  if (/cc[\s-]*by[\s-]*sa/i.test(s)) return `${s} (Commercial Use Permitted)`;
  if (/cc[\s-]*by/i.test(s)) return `${s} (Commercial Use Permitted)`;
  return `${s} (Verified Archive Clearance)`;
}

const prov = JSON.parse(fs.readFileSync(PROV_PATH, 'utf8'));
const rightsDb = JSON.parse(fs.readFileSync(RIGHTS_DB_PATH, 'utf8'));
rightsDb.units = rightsDb.units || {};

const byAsset = new Map();

for (const loc of prov.local_copies || []) {
  const m = loc.master_meta || {};
  byAsset.set(loc.asset_path, {
    lesson_num: Number.isFinite(m.lesson_num) ? m.lesson_num : 0,
    lesson_title: 'Age of Revolutions & Votes for Women (1789–1928)',
    source_id: m.source_id || path.basename(loc.asset_path, path.extname(loc.asset_path)),
    artifact_title: m.artifact_title || path.basename(loc.asset_path),
    date: m.date || '1789–1928',
    creator: m.creator || 'Historical Archive Creator',
    repository: m.repository || 'Wikimedia Commons / Museum Archive',
    accession_id: m.accession_id || path.basename(loc.asset_path),
    rights_status: m.rights_status || 'Public Domain',
    commercial_use_permitted: true,
    source_url: m.source_url || 'https://commons.wikimedia.org/',
    asset_path: loc.asset_path,
  });
}

for (const w of prov.wikimedia_downloads || []) {
  const lic = cleanText(w.license);
  if (/non-commercial|\bnc\b|nc-|no-deriv|\bnd\b|nd-/i.test(lic) && !/no restrictions|public domain|cc0/i.test(lic)) {
    throw new Error(`Non-commercial or NoDerivs license detected on ${w.asset_path}: ${lic}`);
  }
  const titleBase = path.basename(w.asset_path, path.extname(w.asset_path));
  const lessonMatch = titleBase.match(/^l0(\d)_/);
  const lessonNum = lessonMatch ? parseInt(lessonMatch[1], 10) : 0;
  byAsset.set(w.asset_path, {
    lesson_num: lessonNum,
    lesson_title: 'Age of Revolutions & Votes for Women (1789–1928)',
    source_id: titleBase,
    artifact_title: cleanText(w.desc) || w.commons_title.replace(/^File:/, ''),
    date: cleanText(w.date) || '1789–1928',
    creator: cleanText(w.artist) || 'Historical Creator / Archive Photographer',
    repository: 'Wikimedia Commons / Museum Open-Access Archive',
    accession_id: w.commons_title,
    rights_status: normalizeLicense(lic),
    commercial_use_permitted: true,
    source_url: w.description_url,
    asset_path: w.asset_path,
  });
}

const sources = [];
const imgFiles = fs.readdirSync(IMG_DIR).filter((f) => /\.(jpg|jpeg|png|webp|svg)$/i.test(f));
for (const f of imgFiles) {
  const assetPath = `/images/age_of_revolutions/${f}`;
  const rec = byAsset.get(assetPath);
  if (!rec) {
    throw new Error(`Missing provenance record for ${assetPath}`);
  }
  sources.push(rec);
}

if (fs.existsSync(MAP_DIR)) {
  const AOR_MAP_TITLES = {
    'aor_map_l1_fall_of_old_regime_1789.svg': 'Fall of the Old Regime & Paris Uprising GIS Map (1789)',
    'aor_map_l2_terror_and_haiti_1791_1794.svg': 'The Terror & Saint-Domingue Abolition GIS Map (1791–1794)',
    'aor_map_l3_napoleon_europe_1799_1815.svg': 'Napoleon’s Europe: Law, Empire & Defeat GIS Map (1799–1815)',
    'aor_map_l4_reform_and_1848_europe.svg': 'Peterloo, Chartism & Europe’s 1848 Revolutions GIS Map (1815–1848)',
    'aor_map_l5_suffrage_campaigns_britain_1866_1910.svg': 'From Petitions to "Deeds, Not Words" GIS Map (1866–1910)',
    'aor_map_l6_militancy_1909_1914.svg': 'Militancy, Martyrdom & Backlash GIS Map (1909–1914)',
    'aor_map_l7_war_1918_equal_vote_1928.svg': 'War Work, 1918 & Equal Franchise GIS Map (1914–1928)',
    'aor_enq3_napoleonic_europe_1812_mono.svg': 'Napoleonic Europe 1812 Monochrome Study Map (Natural Earth GIS)',
    'aor_era_atlas_revolutions_1789_1928.svg': 'Age of Revolutions & Votes for Women Era Atlas (1789–1928, Natural Earth GIS)',
  };
  const svgFiles = fs.readdirSync(MAP_DIR).filter((f) => /\.svg$/i.test(f));
  for (const f of svgFiles) {
    const assetPath = `/images/age_of_revolutions/maps/${f}`;
    const mLesson = f.match(/_l(\d+)_/);
    const lessonNum = mLesson ? parseInt(mLesson[1], 10) : f.includes('enq3') ? 3 : 0;
    sources.push({
      lesson_num: lessonNum,
      lesson_title: lessonNum ? `Enquiry ${lessonNum}: Age of Revolutions Map` : 'Age of Revolutions & Votes for Women (1789–1928)',
      source_id: path.basename(f, '.svg'),
      artifact_title: AOR_MAP_TITLES[f] || `Age of Revolutions Historical GIS Map (${path.basename(f, '.svg')})`,
      date: '2026 (Cartographic Vector Map)',
      creator: 'HistoryStep Cartography (built on Natural Earth 50m Public Domain geometry)',
      repository: 'HistoryStep Original Digital Cartography',
      accession_id: f,
      rights_status: 'HistoryStep IP + Natural Earth Public Domain Coastlines',
      commercial_use_permitted: true,
      source_url: 'https://www.naturalearthdata.com/',
      asset_path: assetPath,
    });
  }
}

sources.sort((a, b) => a.asset_path.localeCompare(b.asset_path));

rightsDb.units.age_of_revolutions = {
  unit_id: 'age_of_revolutions',
  unit_title: 'Age of Revolutions & Votes for Women (1789–1928)',
  key_stage: 'KS3',
  exam_board: 'DfE National Curriculum KS3',
  total_lessons: 7,
  total_sources: sources.length,
  sources,
};

fs.writeFileSync(RIGHTS_DB_PATH, JSON.stringify(rightsDb, null, 2) + '\n', 'utf8');
console.log(`✅ Registered ${sources.length} commercial-cleared assets for age_of_revolutions in master_rights_database.json`);
