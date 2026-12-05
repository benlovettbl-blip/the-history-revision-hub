const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PROV_PATH = path.join(ROOT, 'scripts', 'aqa_cold_war_provenance.json');
const IMG_DIR = path.join(ROOT, 'public', 'images', 'aqa_cold_war');

const d = JSON.parse(fs.readFileSync(PROV_PATH, 'utf8'));

if (d['/images/aqa_cold_war/l07_s1_cartoon_herblock_1951.png.jpg']) {
  d['/images/aqa_cold_war/l07_s1_cartoon_herblock_1951.jpg'] =
    d['/images/aqa_cold_war/l07_s1_cartoon_herblock_1951.png.jpg'];
  delete d['/images/aqa_cold_war/l07_s1_cartoon_herblock_1951.png.jpg'];
}

delete d['/images/aqa_cold_war/l04_s1_berryman_berlin_cartoon_1948.jpg'];
delete d['/images/aqa_cold_war/l12_s1_nixon_brezhnev_toast_1972.jpg'];

for (const bad of ['l04_s1_berryman_berlin_cartoon_1948.jpg', 'l12_s1_nixon_brezhnev_toast_1972.jpg']) {
  const p = path.join(IMG_DIR, bad);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

if (d['/images/aqa_cold_war/l08_s4_u2_wreckage_moscow_1960.jpg']) {
  d['/images/aqa_cold_war/l08_s4_u2_wreckage_moscow_1960.jpg'].artifact_title =
    'Captured Escape Survival Kit (Wire Pacsaw and Pliers) Recovered from CIA Pilot Francis Gary Powers and Exhibited in Moscow (1960)';
}
if (d['/images/aqa_cold_war/l09_s1_conrad_schumann_1961.jpg']) {
  d['/images/aqa_cold_war/l09_s1_conrad_schumann_1961.jpg'].artifact_title =
    'Armed East German Kampfgruppen Militia Guarding the Brandenburg Gate Sector Boundary During Berlin Wall Construction (August 1961)';
}
if (d['/images/aqa_cold_war/l11_b1_alexander_dubcek_1968.jpg']) {
  d['/images/aqa_cold_war/l11_b1_alexander_dubcek_1968.jpg'].artifact_title =
    'Demonstrators Carrying "VIVA DUBČEK!" Placards in Helsinki Protesting the Warsaw Pact Invasion of Czechoslovakia (August 1968)';
}

// Register the 3 d3-geo Era Atlases in provenance
const atlases = [
  [
    '/images/aqa_cold_war/atlas/aqa_cold_war_era_1_divided_europe_1945_1949.svg',
    'Reference Map: Divided Europe — Yalta, Potsdam, Iron Curtain, Tito’s Yugoslavia & Berlin Airlift (1945–1949)',
    '1945–1949 (2026 Digital GIS Edition)',
  ],
  [
    '/images/aqa_cold_war/atlas/aqa_cold_war_era_2_asia_korea_vietnam_1949_1960.svg',
    'Reference Map: Cold War in Asia — Mao’s China (1949), the Korean War (1950–53) & Early Vietnam',
    '1949–1960 (2026 Digital GIS Edition)',
  ],
  [
    '/images/aqa_cold_war/atlas/aqa_cold_war_era_3_cuba_prague_detente_1961_1972.svg',
    'Reference Map: From Brinkmanship to Détente — Berlin Wall (1961), Cuba (1962), Prague Spring (1968) & SALT I (1972)',
    '1961–1972 (2026 Digital GIS Edition)',
  ],
];

for (const [webPath, title, date] of atlases) {
  d[webPath] = {
    artifact_title: title,
    date,
    creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
    repository: 'The History Revision Hub Original IP',
    accession_id: path.basename(webPath),
    rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
    commercial_use_permitted: true,
    source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
  };
}

fs.writeFileSync(PROV_PATH, JSON.stringify(d, null, 2) + '\n', 'utf8');
console.log('✅ Cleaned provenance:', Object.keys(d).length, 'records');
