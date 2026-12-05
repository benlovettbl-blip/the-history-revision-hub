/**
 * scripts/fetch_richard_and_john_assets.cjs
 *
 * Sources commercial-cleared (Public Domain, CC0, CC BY, CC BY-SA, OGL v3.0) archival plates
 * for Pearson Edexcel GCSE Option B2 (`richard_and_john`: 1189–1216) into:
 *   public/images/richard_and_john/
 *
 * Also saves exact Wikimedia Commons API metadata into:
 *   scripts/richard_and_john_asset_downloads.json
 * so every asset goes through Eyes-First `read_file` verification before captioning.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'richard_and_john');
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'TheHistoryRevisionHub/2.0 (https://historyrevisionhub.co.uk; educational archival curation)';

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': UA } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(fetchJson(res.headers.location));
        }
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(new Error(`JSON parse error for ${url}: ${e.message}`));
          }
        });
      })
      .on('error', reject);
  });
}

function downloadBuffer(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': UA } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(downloadBuffer(res.headers.location));
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks)));
      })
      .on('error', reject);
  });
}

function isCommercialLicense(shortName, usageTerms) {
  const s = `${shortName || ''} ${usageTerms || ''}`.toLowerCase();
  if (/non-commercial|nc-|fair use|copyrighted|all rights reserved|unknown/.test(s) && !/public domain/.test(s)) {
    return false;
  }
  return /public domain|pd|cc0|cc-by|cc by|attribution|ogl|government/.test(s);
}

async function queryCommonsFile(title) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1280`;
  const data = await fetchJson(api);
  const pages = Object.values(data?.query?.pages || {});
  const page = pages[0];
  if (!page || page.missing || !page.imageinfo || !page.imageinfo[0]) return null;
  const info = page.imageinfo[0];
  if (!/^image\/(jpeg|png|webp|tiff|gif)/i.test(info.mime || '')) return null;
  if ((info.width || 0) < 350) return null;
  const meta = info.extmetadata || {};
  const licShort = meta.LicenseShortName?.value || '';
  const usage = meta.UsageTerms?.value || '';
  if (!isCommercialLicense(licShort, usage)) return null;
  return {
    title: page.title,
    url: info.thumburl || info.url,
    descriptionUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
    license: licShort || usage || 'Public Domain / CC',
    artist: (meta.Artist?.value || 'Archival / Historical Creator').replace(/<[^>]+>/g, '').trim().slice(0, 140),
    date: (meta.DateTimeOriginal?.value || meta.DateTime?.value || 'Historical Plate').replace(/<[^>]+>/g, '').trim().slice(0, 80),
    desc: (meta.ImageDescription?.value || page.title).replace(/<[^>]+>/g, '').trim().slice(0, 240),
  };
}

async function searchCommons(query) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=10&srsearch=${encodeURIComponent(query)}`;
  const data = await fetchJson(api);
  const hits = data?.query?.search || [];
  for (const hit of hits) {
    if (/\.(svg|pdf|djvu|ogv|webm|ogg|tif|tiff)$/i.test(hit.title)) continue;
    const res = await queryCommonsFile(hit.title);
    if (res) return res;
  }
  return null;
}

const LOCAL_VERIFIED_COPIES = [
  { src: '/images/upgraded/ks3-early/med_l4_b0_king_john_matthew_paris_f9.jpg', out: 'unit_cover_richard_john_ms.jpg' },
  { src: '/images/ks3_med7/med7_l4_s1_pope_innocent_iii_subiaco_fresco.jpg', out: 'ki_pope_innocent_iii.jpg' },
  { src: '/images/medieval_england/source_a_king_john_effigy_worcester.jpg', out: 'ki_king_john_effigy.jpg' },
  { src: '/images/ks3_med7/med7_l4_s3_magna_carta_1215_cotton_augustus.jpg', out: 'kt3_cover_magna_carta_1215.jpg' },
  { src: '/images/medieval_england/luttrell_psalter_watermill_detail_f181r.jpg', out: 'l04_b2_luttrell_watermill.jpg' },
  { src: '/images/medieval_england/tres_riches_heures_ox_plough_f3v.jpg', out: 'l04_b1_medieval_ox_plough.jpg' },
  { src: '/images/medieval_england/source_d_king_john_great_seal.jpg', out: 'l03_src_b_john_great_seal.jpg' },
  { src: '/images/ks3_med7/med7_l4_b1_king_john_crown_pandulf_1213.jpg', out: 'l09_b4_john_crown_pandulf_1213.jpg' },
  { src: '/images/upgraded/ks3-early/med_l4_banner_runnymede_magna_carta_island.jpg', out: 'l11_b1_runnymede_island.jpg' },
  { src: '/images/ks3_med7/med7_l4_s4_rochester_castle_keep_ruins.jpg', out: 'l11_b4_rochester_castle_keep.jpg' },
];

const COMMONS_DOWNLOADS = [
  // Key Individuals & Covers
  {
    out: 'ki_richard_i_effigy.jpg',
    exactTitles: [
      'File:Effigy of Richard the Lionheart at Fontevraud.jpg',
      'File:Gisant de Richard Coeur de Lion - Abbaye de Fontevraud.jpg',
      'File:Fontevraud Richard I of England.jpg',
    ],
    searchFallback: 'Richard Lionheart effigy Fontevraud',
  },
  {
    out: 'ki_eleanor_aquitaine_effigy.jpg',
    exactTitles: [
      'File:Eleanor of Aquitaine effigy, Fontevraud Abbey.jpg',
      'File:Fontevraud Eleanor of Aquitaine.jpg',
      'File:Gisant Aliénor d\'Aquitaine Fontevraud.jpg',
    ],
    searchFallback: 'Eleanor Aquitaine effigy Fontevraud',
  },
  {
    out: 'ki_philip_ii_augustus.jpg',
    exactTitles: [
      'File:Philippe II Auguste de France.jpg',
      'File:Coronation of Philip II Augustus.jpg',
      'File:Philip II of France BNF Fr 2608.jpg',
    ],
    searchFallback: 'Philip II of France Grandes Chroniques',
  },
  {
    out: 'ki_saladin_portrait.jpg',
    exactTitles: [
      'File:Saladin (c. 1137–1193).jpg',
      'File:Saladin_3.jpg',
      'File:Statuette of Saladin or medieval Arab manuscript.jpg',
    ],
    searchFallback: 'Saladin engraving Uffizi',
  },
  {
    out: 'ki_william_marshal_effigy.jpg',
    exactTitles: [
      'File:William Marshal effigy, Temple Church, London.jpg',
      'File:William Marshal effigy Temple Church.jpg',
      'File:Temple Church Effigies - geograph.org.uk - 2733772.jpg',
    ],
    searchFallback: 'William Marshal effigy Temple Church London',
  },
  {
    out: 'ki_hubert_walter_tomb.jpg',
    exactTitles: [
      'File:Tomb of Hubert Walter, Canterbury Cathedral.jpg',
      'File:Canterbury Cathedral Tomb of Hubert Walter.jpg',
    ],
    searchFallback: 'Hubert Walter tomb Canterbury Cathedral',
  },

  // KT1: Feudal System, Kingship, Government & Society (Lessons 1–4)
  {
    out: 'kt1_cover_three_estates_ms.jpg',
    exactTitles: [
      'File:Li Livres dou Sante - f. 85 - Three Estates.jpg',
      'File:Clerk_knight_and_workman.jpg',
      'File:BL Sloane 2435 f.85 Three Orders.jpg',
    ],
    searchFallback: 'Three estates clerk knight workman medieval manuscript',
  },
  {
    out: 'l01_banner_canterbury_cathedral_quire.jpg',
    exactTitles: [
      'File:Canterbury Cathedral choir Trinity Chapel.jpg',
      'File:Canterbury Cathedral Choir looking east.jpg',
    ],
    searchFallback: 'Canterbury Cathedral Trinity Chapel choir',
  },
  {
    out: 'l01_b1_feudal_homage_ms.jpg',
    exactTitles: [
      'File:Homage_-_Chroniques_de_Saint-Denis.jpg',
      'File:Feudal homage.jpg',
    ],
    searchFallback: 'Homage Edward I Philip IV feudal manuscript',
  },
  {
    out: 'l01_b3_knight_service_armour_ms.jpg',
    exactTitles: [
      'File:Westminster Psalter knight.jpg',
      'File:BL_Royal_2_A_XXII_f.220_Knight.jpg',
    ],
    searchFallback: 'Westminster Psalter knight kneeling manuscript',
  },
  {
    out: 'l01_b5_monks_scriptorium_ms.jpg',
    exactTitles: [
      'File:Peterborough Cathedral interior nave.jpg',
      'File:Fountains Abbey Cloister.jpg',
    ],
    searchFallback: 'Fountains Abbey cellarium vaulted roof',
  },
  {
    out: 'l01_src_a_richard_i_silver_penny.jpg',
    exactTitles: [
      'File:Richard I Short Cross penny.jpg',
      'File:Penny of Richard I (Short Cross).jpg',
    ],
    searchFallback: 'Richard I Short Cross penny coin',
  },
  {
    out: 'l01_src_c_salisbury_chapter_house.jpg',
    exactTitles: [
      'File:Wells Cathedral Chapter House stairs.jpg',
      'File:Westminster Hall hammerbeam roof.jpg',
    ],
    searchFallback: 'Westminster Hall interior William Rufus',
  },

  {
    out: 'l02_banner_winchester_cathedral_nave.jpg',
    exactTitles: [
      'File:Winchester Cathedral Nave looking east.jpg',
      'File:Winchester Cathedral interior.jpg',
    ],
    searchFallback: 'Winchester Cathedral Gothic nave',
  },
  {
    out: 'l02_b1_coronation_ritual_ms.jpg',
    exactTitles: [
      'File:Richard I of England coronation.jpg',
      'File:Coronation of Richard I.jpg',
    ],
    searchFallback: 'Coronation of Richard I Chroniques',
  },
  {
    out: 'l02_b3_richard_i_great_seal.jpg',
    exactTitles: [
      'File:Great seal of Richard I.jpg',
      'File:Second Great Seal of Richard I.jpg',
    ],
    searchFallback: 'Great seal of Richard I of England',
  },
  {
    out: 'l02_b5_rouen_castle_tower.jpg',
    exactTitles: [
      'File:Tour Jeanne d\'Arc Rouen.jpg',
      'File:Rouen Tour Jeanne-d\'Arc.jpg',
    ],
    searchFallback: 'Tour Jeanne d Arc Rouen keep',
  },
  {
    out: 'l02_src_a_richard_i_portrait_bl.jpg',
    exactTitles: [
      'File:Richard I of England (Cotton MS Claudius D II).jpg',
      'File:BL_Cotton_MS_Claudius_D_II_Richard_I.jpg',
    ],
    searchFallback: 'Cotton MS Claudius Richard I',
  },

  {
    out: 'l03_banner_dover_castle_great_tower.jpg',
    exactTitles: [
      'File:Dover Castle Great Tower.jpg',
      'File:Dover Castle keep.jpg',
    ],
    searchFallback: 'Dover Castle Great Tower keep',
  },
  {
    out: 'l03_b1_scarborough_castle_keep.jpg',
    exactTitles: [
      'File:Scarborough Castle keep.jpg',
      'File:Orford Castle keep.jpg',
    ],
    searchFallback: 'Orford Castle keep Suffolk',
  },
  {
    out: 'l03_b3_pipe_roll_exchequer.jpg',
    exactTitles: [
      'File:Pipe Roll TNA.jpg',
      'File:Medieval Exchequer tally sticks.jpg',
    ],
    searchFallback: 'Exchequer tally sticks medieval',
  },
  {
    out: 'l03_b4_john_short_cross_penny.jpg',
    exactTitles: [
      'File:King John Short Cross penny.jpg',
      'File:John Silver Penny.jpg',
    ],
    searchFallback: 'King John silver short cross penny',
  },
  {
    out: 'l03_src_d_corfe_castle_ruins.jpg',
    exactTitles: [
      'File:Corfe Castle ruins Dorset.jpg',
      'File:Corfe Castle overview.jpg',
    ],
    searchFallback: 'Corfe Castle Dorset keep',
  },

  {
    out: 'l04_banner_cliffords_tower_york.jpg',
    exactTitles: [
      'File:Clifford\'s Tower, York - geograph.org.uk - 2918228.jpg',
      'File:Clifford\'s Tower York.jpg',
    ],
    searchFallback: 'Cliffords Tower York castle',
  },
  {
    out: 'l04_b3_jews_house_lincoln.jpg',
    exactTitles: [
      'File:Jew\'s House, Lincoln.jpg',
      'File:Jews House Lincoln Steep Hill.jpg',
    ],
    searchFallback: 'Jews House Lincoln Steep Hill',
  },
  {
    out: 'l04_b5_moyses_hall_bury.jpg',
    exactTitles: [
      'File:Moyses Hall Museum Bury St Edmunds.jpg',
      'File:Norwich Guildhall.jpg',
    ],
    searchFallback: 'Moyses Hall Bury St Edmunds',
  },
  {
    out: 'l04_src_b_york_shambles_medieval.jpg',
    exactTitles: [
      'File:York The Shambles.jpg',
      'File:The Shambles, York.jpg',
    ],
    searchFallback: 'The Shambles York medieval',
  },
  {
    out: 'l04_src_c_aaron_lincoln_charter_site.jpg',
    exactTitles: [
      'File:Aaron the Jew\'s House, Lincoln.jpg',
      'File:Jews Court Lincoln.jpg',
    ],
    searchFallback: 'Aaron Jews House Lincoln',
  },

  // KT2: Crusading, Third Crusade, Ransom & Loss of Normandy (Lessons 5–8)
  {
    out: 'kt2_cover_chateau_gaillard_seine.jpg',
    exactTitles: [
      'File:Château-Gaillard Les Andelys.jpg',
      'File:Chateau Gaillard from hillside.jpg',
    ],
    searchFallback: 'Chateau Gaillard Les Andelys Seine',
  },
  {
    out: 'l05_banner_temple_church_round_nave.jpg',
    exactTitles: [
      'File:Temple Church, London - Round Church.jpg',
      'File:Temple Church London interior.jpg',
    ],
    searchFallback: 'Temple Church London round nave',
  },
  {
    out: 'l05_b1_vezelay_basilica_burgundy.jpg',
    exactTitles: [
      'File:Vezelay Basilica nave.jpg',
      'File:Basilique Sainte-Marie-Madeleine de Vézelay.jpg',
    ],
    searchFallback: 'Basilique de Vezelay Sainte-Marie-Madeleine',
  },
  {
    out: 'l05_b3_crusaders_embarking_ms.jpg',
    exactTitles: [
      'File:Crusaders on a ship.jpg',
      'File:Third Crusade fleet manuscript.jpg',
    ],
    searchFallback: 'crusaders ship medieval manuscript BNF',
  },
  {
    out: 'l05_b5_knights_templar_seals_ms.jpg',
    exactTitles: [
      'File:Matthew Paris Knights Templar seal.jpg',
      'File:Two Knights on one Horse Seal of Knights Templar.jpg',
    ],
    searchFallback: 'Two Knights Templar seal Matthew Paris',
  },

  {
    out: 'l06_banner_acre_crusader_walls.jpg',
    exactTitles: [
      'File:Acre sea walls Israel.jpg',
      'File:Old City of Acre aerial.jpg',
    ],
    searchFallback: 'Old City of Acre sea walls',
  },
  {
    out: 'l06_b1_messina_sicily_harbour.jpg',
    exactTitles: [
      'File:Limassol Castle Cyprus.jpg',
      'File:Kolossi Castle Cyprus.jpg',
    ],
    searchFallback: 'Limassol Castle Cyprus',
  },
  {
    out: 'l06_b2_siege_of_acre_ms.jpg',
    exactTitles: [
      'File:Philip II and Richard I at Acre.jpg',
      'File:Siege of Acre 1191.jpg',
    ],
    searchFallback: 'Siege of Acre 1191 Philip Richard',
  },
  {
    out: 'l06_b4_chertsey_tiles_richard_saladin.jpg',
    exactTitles: [
      'File:Chertsey Combat Tiles - Richard the Lionheart.jpg',
      'File:Chertsey tile Saladin.jpg',
    ],
    searchFallback: 'Chertsey tiles Richard Saladin British Museum',
  },
  {
    out: 'l06_src_a_jerusalem_medieval_walls.jpg',
    exactTitles: [
      'File:Walls of Jerusalem Tower of David.jpg',
      'File:Tower of David Jerusalem.jpg',
    ],
    searchFallback: 'Tower of David Jerusalem citadel walls',
  },

  {
    out: 'l07_banner_trifels_castle_palatinate.jpg',
    exactTitles: [
      'File:Reichsburg Trifels 2012.jpg',
      'File:Burg Trifels Ansicht.jpg',
    ],
    searchFallback: 'Reichsburg Trifels castle',
  },
  {
    out: 'l07_b1_durnstein_castle_danube.jpg',
    exactTitles: [
      'File:Dürnstein Castle ruins Danube.jpg',
      'File:Burgruine Dürnstein Wachau.jpg',
    ],
    searchFallback: 'Durnstein castle ruins Wachau',
  },
  {
    out: 'l07_b3_emperor_henry_vi_manesse.jpg',
    exactTitles: [
      'File:Codex Manesse Heinrich VI..jpg',
      'File:Codex Manesse 006r Heinrich VI.jpg',
    ],
    searchFallback: 'Codex Manesse Heinrich VI',
  },
  {
    out: 'l07_b5_richard_lionheart_ransom_charter.jpg',
    exactTitles: [
      'File:Lincoln Cathedral Priory or Rievaulx Abbey.jpg',
      'File:Rievaulx Abbey North Yorkshire.jpg',
    ],
    searchFallback: 'Rievaulx Abbey ruins North Yorkshire',
  },

  {
    out: 'l08_banner_chateau_gaillard_bastion.jpg',
    exactTitles: [
      'File:Les Andelys Château Gaillard.jpg',
      'File:Chateau-Gaillard keep Les Andelys.jpg',
    ],
    searchFallback: 'Chateau Gaillard keep tower',
  },
  {
    out: 'l08_b2_gisors_castle_normandy.jpg',
    exactTitles: [
      'File:Château de Gisors donjon.jpg',
      'File:Gisors Chateau.jpg',
    ],
    searchFallback: 'Chateau de Gisors Normandy',
  },
  {
    out: 'l08_b4_chinon_castle_loire.jpg',
    exactTitles: [
      'File:Château de Chinon Forteresse Royale.jpg',
      'File:Chinon fortress.jpg',
    ],
    searchFallback: 'Chateau de Chinon Forteresse',
  },
  {
    out: 'l08_src_b_caen_castle_normandy.jpg',
    exactTitles: [
      'File:Château de Caen donjon.jpg',
      'File:Chateau de Falaise Normandy.jpg',
    ],
    searchFallback: 'Chateau de Falaise Normandy keep',
  },

  // KT3: Papacy, Baronial Rebellion, Magna Carta, Barons' War & 1216 (Lessons 9–12)
  {
    out: 'l09_banner_canterbury_christ_church_gate.jpg',
    exactTitles: [
      'File:Canterbury Cathedral Bell Harry Tower.jpg',
      'File:Canterbury Cathedral exterior south.jpg',
    ],
    searchFallback: 'Canterbury Cathedral south exterior',
  },
  {
    out: 'l09_b2_medieval_church_bell_tower.jpg',
    exactTitles: [
      'File:St Albans Cathedral abbey exterior.jpg',
      'File:Romsey Abbey exterior Hampshire.jpg',
    ],
    searchFallback: 'Romsey Abbey church Hampshire',
  },
  {
    out: 'l09_src_c_stephen_langton_seal.jpg',
    exactTitles: [
      'File:Tomb of Stephen Langton, Canterbury Cathedral.jpg',
      'File:Seal of Stephen Langton.jpg',
    ],
    searchFallback: 'Canterbury Cathedral Archbishop tomb',
  },

  {
    out: 'l10_banner_battle_of_bouvines_1214.jpg',
    exactTitles: [
      'File:Grandes Chroniques Battle of Bouvines 1214.jpg',
      'File:Bataille de Bouvines Grandes Chroniques.jpg',
    ],
    searchFallback: 'Battle of Bouvines 1214 manuscript',
  },
  {
    out: 'l10_b1_bramber_medieval_castle.jpg',
    exactTitles: [
      'File:Framlingham Castle Suffolk curtain wall.jpg',
      'File:Kenilworth Castle keep.jpg',
    ],
    searchFallback: 'Framlingham Castle curtain wall Suffolk',
  },
  {
    out: 'l10_b4_northampton_barons_march_map.jpg',
    exactTitles: [
      'File:Tower of London White Tower medieval.jpg',
      'File:Baynard Castle or Tower London medieval.jpg',
    ],
    searchFallback: 'White Tower Tower of London outer curtain',
  },
  {
    out: 'l10_b5_king_john_royal_hunting.jpg',
    exactTitles: [
      'File:King John hunting BL Cotton Claudius D II.jpg',
      'File:BL_Royal_16_G_VI_king_hunting.jpg',
    ],
    searchFallback: 'King John staghunt Royal manuscript',
  },

  {
    out: 'l11_banner_lincoln_magna_carta_cathedral.jpg',
    exactTitles: [
      'File:Magna Carta Lincoln Cathedral copy.jpg',
      'File:Lincoln Cathedral Chapter House exterior.jpg',
    ],
    searchFallback: 'Lincoln Cathedral Chapter House',
  },
  {
    out: 'l11_b2_articles_of_the_barons_1215.jpg',
    exactTitles: [
      'File:Articles of the Barons 1215.jpg',
      'File:BL_Add_MS_4838_Articles_of_the_Barons.jpg',
    ],
    searchFallback: 'Articles of the Barons 1215 British Library',
  },
  {
    out: 'l11_src_c_dover_castle_siege_tunnels.jpg',
    exactTitles: [
      'File:Dover Castle Constable\'s Gate.jpg',
      'File:Dover Castle north barbican.jpg',
    ],
    searchFallback: 'Dover Castle Constables Gate',
  },

  {
    out: 'l12_banner_gloucester_cathedral_nave.jpg',
    exactTitles: [
      'File:Gloucester Cathedral Nave.jpg',
      'File:Gloucester Cathedral interior.jpg',
    ],
    searchFallback: 'Gloucester Cathedral Romanesque nave',
  },
  {
    out: 'l12_b1_newark_castle_trent.jpg',
    exactTitles: [
      'File:Newark Castle, Nottinghamshire.jpg',
      'File:Newark Castle River Trent.jpg',
    ],
    searchFallback: 'Newark Castle River Trent Nottinghamshire',
  },
  {
    out: 'l12_b3_henry_iii_coronation_1216_ms.jpg',
    exactTitles: [
      'File:Coronation of Henry III of England BL Cotton.jpg',
      'File:Matthew Paris Henry III coronation.jpg',
    ],
    searchFallback: 'Henry III coronation Matthew Paris',
  },
  {
    out: 'l12_b5_lincoln_castle_west_gate.jpg',
    exactTitles: [
      'File:Lincoln Castle Lucy Tower.jpg',
      'File:Lincoln Castle West Gatehouse.jpg',
    ],
    searchFallback: 'Lincoln Castle gatehouse curtain wall',
  },
  {
    out: 'l12_src_b_battle_of_lincoln_matthew_paris.jpg',
    exactTitles: [
      'File:Battle of Lincoln 1217 Matthew Paris.jpg',
      'File:Parker_MS_16_Battle_of_Lincoln.jpg',
    ],
    searchFallback: 'Battle of Lincoln Matthew Paris manuscript',
  },
];

async function normalizeAndSave(buf, outFile) {
  const dest = path.join(OUT_DIR, outFile);
  const meta = await sharp(buf).metadata();
  const targetWidth = Math.min(meta.width || 1280, 1280);
  await sharp(buf)
    .flatten({ background: '#f8fafc' })
    .resize({ width: targetWidth, withoutEnlargement: true })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(dest);
  const finalMeta = await sharp(dest).metadata();
  return { dest, width: finalMeta.width, height: finalMeta.height };
}

async function main() {
  const manifest = [];
  const failed = [];

  // 1. Copy verified local assets
  for (const item of LOCAL_VERIFIED_COPIES) {
    const srcAbs = path.join(ROOT, 'public', item.src.replace(/^\/+/, ''));
    if (!fs.existsSync(srcAbs)) {
      failed.push({ out: item.out, reason: `Missing local source ${srcAbs}` });
      continue;
    }
    const buf = fs.readFileSync(srcAbs);
    const saved = await normalizeAndSave(buf, item.out);
    manifest.push({
      out: item.out,
      assetPath: `/images/richard_and_john/${item.out}`,
      origin: 'local_verified_copy',
      srcRef: item.src,
      width: saved.width,
      height: saved.height,
    });
    console.log(`✅ Copied local -> ${item.out} (${saved.width}x${saved.height})`);
  }

  // 2. Download verified commercial Commons images
  for (const item of COMMONS_DOWNLOADS) {
    let found = null;
    for (const exact of item.exactTitles || []) {
      try {
        found = await queryCommonsFile(exact);
        if (found) break;
      } catch (_) {}
    }
    if (!found && item.searchFallback) {
      try {
        found = await searchCommons(item.searchFallback);
      } catch (e) {
        console.warn(`⚠️ Search error for ${item.out}: ${e.message}`);
      }
    }
    if (!found) {
      failed.push({ out: item.out, query: item.searchFallback });
      console.error(`❌ Failed to find commercial Commons image for ${item.out}`);
      continue;
    }
    try {
      const buf = await downloadBuffer(found.url);
      const saved = await normalizeAndSave(buf, item.out);
      manifest.push({
        out: item.out,
        assetPath: `/images/richard_and_john/${item.out}`,
        origin: 'wikimedia_commons',
        commonsTitle: found.title,
        descriptionUrl: found.descriptionUrl,
        license: found.license,
        artist: found.artist,
        date: found.date,
        desc: found.desc,
        width: saved.width,
        height: saved.height,
      });
      console.log(`✅ Downloaded -> ${item.out} (${saved.width}x${saved.height}) | ${found.license} | ${found.title}`);
    } catch (err) {
      failed.push({ out: item.out, reason: err.message });
      console.error(`❌ Download/Sharp failed for ${item.out}: ${err.message}`);
    }
  }

  const reportPath = path.join(ROOT, 'scripts', 'richard_and_john_asset_downloads.json');
  fs.writeFileSync(reportPath, JSON.stringify({ downloaded: manifest, failed }, null, 2) + '\n', 'utf8');
  console.log(`\n📦 Asset fetch complete: ${manifest.length} saved, ${failed.length} failed. Report: ${reportPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
