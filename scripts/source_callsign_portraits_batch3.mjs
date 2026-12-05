#!/usr/bin/env node
/**
 * Phase 2 Callsign Portrait & Artifact Batch 3 Sourcer (`scripts/source_callsign_portraits_batch3.mjs`)
 *
 * 1. Verifies 61 commercial-cleared local Hub matches (`LOCAL_HUB_BATCH3`) for remaining roles, units,
 *    movements, breakthroughs, and persons.
 * 2. Queries Wikimedia Commons (PD / CC0 / CC BY / CC BY-SA / OGL only) with tailored historical queries
 *    for the remaining ~105 unportraited Callsigns, saving images to `public/images/callsigns/`
 *    and metadata to `scripts/.callsign_portraits_batch3_meta.json`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOSSIERS_PATH = path.join(ROOT, 'public', 'data', 'callsign_dossiers.json');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'callsigns');
const META_PATH = path.join(__dirname, '.callsign_portraits_batch3_meta.json');

const USER_AGENT = 'HistoryRevisionHub/1.0 (https://historyrevisionhub.co.uk; educational portrait curation)';

const LOCAL_HUB_BATCH3 = {
  'Sir Thomas Fairfax': '/images/ks3_mrp/mrp_l4_b2_sir_thomas_fairfax_portrait.jpg',
  'Seebohm Rowntree': '/images/aqa_health_people/ki_seebohm_rowntree.jpg',
  'George Loveless': '/images/crime_punishment/kt3_tolpuddle_martyrs_memorial_portrait.jpg',
  'The Tudor Spymaster': '/images/aqa_elizabethan_england/ki_walsingham.jpg',
  'The Bar Lev Defender': '/images/cme_bar_lev_line_fortifications_1970.jpg',
  'The Iron Curtain': '/images/cold_war/berlin_wall_barbed_wire_1961.jpg',
  'The Abolitionist Envoy': '/images/first_british_empire/wedgwood_abolitionist_medallion_1786.jpg',
  'The Maroon Strategist': '/images/first_british_empire/maroon_captain_leonard_parkinson_1796.jpg',
  'The Blue Mountain Scout': '/images/ks3_fbe/fbe_l3_b3_blue_mountains_windward_maroons_jamaica.jpg',
  'The Boston Printer': '/images/ks3_fbe/fbe_l4_b2_crispus_attucks_boston_massacre_1770.jpg',
  'The Parliamentary Clerk': '/images/henry_viii_ministers/l07_b3_parliament_of_henry_viii_1523.jpg',
  'The Chancery Scribe': '/images/anglo_saxon_norman/l08_b4_william_great_seal.jpg',
  'The Witan Elder': '/images/anglo_saxon_norman/l01_b2_edward_sealed_writ.jpg',
  'The Saxon Housecarl': '/images/anglo_saxon_norman/l04_src_a_bayeux_harold_death.jpg',
  'The Domesday Scribe': '/images/anglo_saxon_norman/l07_b4_domesday_warwickshire_folio.jpg',
  'The Shield-Wall Captain': '/images/anglo_saxon_norman/l04_b2_bayeux_infantry_cavalry_scene52.jpg',
  'The Norman Archer': '/images/anglo_saxon_norman/l04_b4_bayeux_william_unmasks.jpg',
  'The Royal Castellan': '/images/anglo_saxon_norman/l08_banner_norwich_castle_keep.jpg',
  'The Tower Mason': '/images/anglo_saxon_norman/l09_banner_white_tower_thames.jpg',
  'The Stamford Scout': '/images/anglo_saxon_norman/l03_b4_stamford_bridge_derwent.jpg',
  'The Portchester Garrison': '/images/anglo_saxon_norman/l09_b3_portchester_castle_keep.jpg',
  'The Pevensey Pilot': '/images/anglo_saxon_norman/l04_b1_pevensey_castle_keep.jpg',
  'The Westminster Monk': '/images/anglo_saxon_norman/l02_src_b_edward_funeral_westminster.jpg',
  'The Border Warden': '/images/anglo_saxon_norman/l05_b4_shrewsbury_castle_march.jpg',
  'The Longboat Navigator': '/images/anglo_saxon_norman/l03_b2_gokstad_viking_longship.jpg',
  'The Broad Street Mapper': '/images/aqa_health_people/l11_b5_john_snow_map_1854.jpg',
  'The Scutari Matron': '/images/edexcel_medicine/kt3/med_kt3_l3_b1_scutari_ward_simpson.jpg',
  'The Tilbury Standard-Bearer': '/images/aqa_elizabethan_england/l12_elizabeth_tilbury_speech.jpg',
  'The Helsinki Accord Envoy': '/images/gcse_cold_war/ford_brezhnev_helsinki_1975.jpg',
  'The Camp David Mediator': '/images/cme_new/kt3/cme_l9_cameo_carter_sadat_begin_camp_david_1978.jpg',
  'The Sinai Peacekeeper': '/images/cme_plate_unef_peacekeepers_sinai_1957.jpg',
  'The Oregon Trail Scout': '/images/american_west/l04_p3_old_oregon_trail_map.jpg',
  'The Weimar Envoy': '/images/aqa_germany/l02_b5_weimar_assembly_1919.jpg',
  'The H Division Detective': '/images/crime_punishment/cinema/kt5_iln_whitechapel_night_search_1888.jpg',
  'The Somme Stretcher-Bearer': '/images/edexcel_medicine/kt5/med_kt5_l54_b2_stretcher_bearers_ginchy_q1303.jpg',
  'The Ypres Tunneller': '/images/edexcel_medicine/kt5/med_kt5_l51_banner_menin_road_ypres_1917.jpg',
  'The Passchendaele Runner': '/images/edexcel_medicine/kt5/med_kt5_l52_banner_passchendaele_mud_q5943.jpg',
  'The Arras Quarry Sapper': '/images/edexcel_medicine/kt5/med_kt5_l51_b3_arras_christchurch_tunnel_1917.jpg',
  'The Munitionette Inspector': '/images/great_war_part2/gw2_l4_b1_ministry_of_munitions_shells_q30013.jpg',
  'The Casualty Clearing Nurse': '/images/casualty_clearing_station_ww1.jpg',
  'The Guild Barber-Surgeon': '/images/aqa_health_people/l07_banner_barber_surgeons.jpg',
  'The Tudor Apothecary': '/images/aqa_health_people/l02_b5_apothecary_herbs.jpg',
  'The Royal Society Fellow': '/images/crime_punishment/cinema/cp_gresham_college_royal_society.jpg',
  'The FANY Ambulance Driver': '/images/edexcel_medicine/kt5/med_kt5_l54_cameo_fany_drivers_1917.jpg',
  'The Penicillin Lab Chemist': '/images/aqa_health_people/l13_b2_oxford_penicillin_vessel.jpg',
  'The NHS District Midwife': '/images/med_banner_kt4_3_nhs_1948_ward.jpg',
  'The Genome Researcher': '/images/aqa_health_people/l14_b3_dna_double_helix_1953.jpg',
  'The Wessex Burh Captain': '/images/anglo_saxon_norman/l01_b4_wareham_burh_ramparts.jpg',
  'The Motte-and-Bailey Builder': '/images/anglo_saxon_norman/l05_src_d_old_sarum_motte_bailey.jpg',
  'The Runnymede Witness': '/images/ks3_med7/med7_l4_s3_magna_carta_1215_cotton_augustus.jpg',
  'The Canterbury Pilgrim': '/images/anglo_saxon_norman/l10_b1_canterbury_cathedral_towers.jpg',
  'The Hampton Court Steward': '/images/aqa_elizabethan_england/l01_banner_hampton_court.jpg',
  'The Globe Stage Manager': '/images/aqa_elizabethan_england/l06_globe_theatre_hollar_1647.jpg',
  'The Cipher Secretary': '/images/aqa_elizabethan_england/l11_babington_cipher.jpg',
  'The Golden Hind Navigator': '/images/aqa_elizabethan_england/l08_golden_hind_cacafuego.jpg',
  'The Roanoke Naturalist': '/images/aqa_elizabethan_england/l08_roanoke_colony_chart.jpg',
  'The Empire Windrush Pioneer': '/images/migrants_britain/l13_b4_empire_windrush_arrival_june_1948.jpg',
  'The Huguenot Master Silk-Weaver': '/images/migrants_britain/q09_huguenot_silver_paul_de_lamerie.jpg',
  'Exoduster Pioneer': '/images/american_west/l09_p3_exodusters_nicodemus_homestead.jpg',
  'Homestead Sodbuster': '/images/american_west/l05_p2_homestead_certificate.jpg',
  'The Geneva Summit Envoy': '/images/cold_war/reagan_gorbachev_geneva_summit_1985.jpg',
};

const COMMONS_QUERIES_BATCH3 = {
  // Iconic historical artifacts, roles, units, movements
  'The Shuttle Diplomat': 'Henry Kissinger Egypt Sadat 1974',
  'The Silk Road Envoy': 'Silk Road caravan Catalan Atlas',
  'The Western Front Sapper': 'Royal Engineers tunnelling World War I',
  'The Archival Detective': 'National Archives Kew medieval parchment charter',
  'The Maritime Cartographer': '18th century nautical astrolabe sextant chart',
  'The Courtroom Chronicler': 'Old Bailey courtroom 18th century engraving',
  'The Mughal Envoy': 'Jahangir court Mughal miniature painting',
  'The Treaty Negotiator': 'Treaty of Paris 1783 Benjamin West',
  'The Pamphlet Publisher': '17th century printing press woodcut engraving',
  'The Hansard Reporter': 'House of Commons interior 1834 painting',
  'The Port Ledger Clerk': '18th century sailing ships London docks painting',
  'The Petition Organiser': 'Chartist demonstration Kennington Common 1848',
  'The Admiralty Surveyor': 'HMS Endeavour Cook engraving ship',
  'The Papal Envoy': 'Medieval illuminated manuscript pope bishop',
  'The Fyrd Watchman': 'Anglo-Saxon warrior helmet shield manuscript',
  'The Exchequer Clerk': 'Exchequer tally sticks medieval England',
  'The Shire Reeve': 'Medieval English court manuscript illumination',
  'The Abbey Illuminator': 'Medieval monk scriptorium illuminated manuscript',
  'The Senlac Standard-Bearer': 'Bayeux Tapestry dragon standard Harold',
  'The Feudal Baron': 'Medieval knight homage oath manuscript',
  'The Manor Reeve': 'Luttrell Psalter ploughing peasants medieval',
  'The Reliquary Keeper': 'Thomas Becket reliquary casket Limoges',
  'The Royal Marshal': 'Medieval knight jousting tournament manuscript',
  'The Pony Express Rider': 'Pony Express rider painting western',
  'The Transcontinental Surveyor': 'Golden Spike Promontory Summit 1869',
  'The Suffragette Printer': 'Votes for Women WSPU suffragettes newspaper',
  'The Vimy Ridge Mapper': 'Vimy Ridge Canadian troops 1917',
  'The Jutland Signaller': 'Battle of Jutland HMS Lion 1916',
  'The Atlantic Convoy Escort': 'World War I Atlantic convoy dazzle ship',
  'The Sopwith Camel Pilot': 'Sopwith Camel RFC World War I aircraft',
  'The Cambrai Tank Pioneer': 'Mark IV tank Battle of Cambrai 1917',
  'The Spitfire Ferry Pilot': 'Air Transport Auxiliary Spitfire woman pilot',
  'The Mulberry Harbour Engineer': 'Mulberry harbour Arromanches 1944',
  'The Dowding System Plotter': 'WAAF Fighter Command operations room 1940',
  'The Normandy Pathfinder': 'D-Day paratroopers Normandy June 1944',
  'The Billeting Officer': 'British child evacuees World War II station',
  'The Monastery Herbalist': 'Medieval herbal manuscript illumination plants',
  'The Public Health Inspector': 'Victorian London sewer construction Bazalgette',
  'The Clean Air Campaigner': 'Great Smog of London 1952 Nelson Column',
  'The Lindisfarne Illuminator': 'Lindisfarne Gospels carpet page',
  'The Model Parliament Burgess': 'Edward I parliament medieval miniature',
  'The Calais Wool Stapler': 'Medieval wool trade merchant illumination',
  'The Master Guild Weaver': 'Medieval loom weaver manuscript illumination',
  'The Agincourt Longbowman': 'Battle of Agincourt longbowmen miniature',
  'The Cinque Ports Pilot': 'Medieval cog sailing ship miniature',
  'The Cistercian Chronicler': 'Fountains Abbey Cistercian ruins Yorkshire',
  'The Guildhall Alderman': 'Guildhall London historic engraving',
  'The Exchequer Tally-Clerk': 'Medieval tally sticks wooden Exchequer',
  'The New Model Ironside': 'Battle of Naseby 1645 English Civil War',
  'The Putney Debater': 'St Mary Church Putney interior historic',
  'The Greenwich Astronomer': 'Royal Observatory Greenwich Flamsteed House',
  'The Bryant and May Striker': 'Matchgirls strike 1888 Bryant and May',
  'The Clydeside Rent Striker': 'Glasgow rent strike 1915 demonstration',
  'The Flemish Clothier': 'Medieval cloth hall Ypres Bruges weaving',
  'The Lascars Maritime Steward': 'Lascar sailors British steamship historical photo',
  'The Vindolanda Scribe': 'Vindolanda writing tablet Roman Britain',
  'The Hadrians Wall Centurion': 'Hadrian Wall Housesteads Roman fort',
  'The Athenian Trireme Trierarch': 'Lenormant Relief Athenian trireme Acropolis',
  'The Persepolis Royal Envoy': 'Persepolis Apadana stairs relief Persian',
  'The Rosetta Hieroglyphist': 'Rosetta Stone British Museum',
  'The Ostpolitik Diplomat': 'Willy Brandt Warsaw Genuflection 1970',
  'The Gdansk Shipyard Delegate': 'Gdansk Shipyard Solidarity strike 1980',
  'The Velvet Revolution Chronicler': 'Velvet Revolution Prague Wenceslas Square 1989',

  // Remaining persons with better targeted Wikimedia Commons queries
  'Mir Dast': 'Mir Dast Victoria Cross 1915',
  'Hardit Singh Malik': 'Hardit Singh Malik Royal Flying Corps',
  'Bill Tutte': 'Bletchley Park Colossus Lorenz cipher',
  'Diane Nash': 'Diane Nash 1961 Civil Rights',
  'Suzette La Flesche': 'Suzette La Flesche Tibbles portrait',
  'Lucius Quinctius Cincinnatus': 'Cincinnatus statue sculpture Roman',
  'Fatima al-Fihri': 'Al-Qarawiyyin Mosque Fez courtyard',
  'Sundiata Keita': 'Great Mosque of Djenne Mali heritage',
  'Gorgo of Sparta': 'Sparta ancient Greek bronze warrior',
  'Queen Atossa': 'Achaemenid Persian royal relief Persepolis',
  'Barbara Castle': 'Barbara Castle MP portrait',
  'Hannah Mitchell': 'Hannah Mitchell suffragette',
  'Gerrard Winstanley': 'The True Levellers Standard Advanced 1649',
  'Manteo of Croatoan': 'John White Algonquian village Secoton 1585',
  'Beachy Head Lady': 'Beachy Head cliffs East Sussex Roman',
  'Margery Kempe': 'Book of Margery Kempe medieval manuscript',
  'Jacques Francis': 'Mary Rose Tudor warship Anthony Roll',
  'Catalina of Motril': 'Catherine of Aragon Tudor court tapestry',
  'Brilliana Harley': 'Brampton Bryan Castle ruins Herefordshire',
  'Dame Cicely Saunders': 'St Christopher Hospice London historic',
  'Jean Purdy': 'IVF embryology microscope laboratory historic',
  'Septima Clark': 'Highlander Folk School civil rights Tennessee',
  'Jo Ann Robinson': 'Montgomery Bus Boycott 1955 bus',
  'Sam King': 'Windrush Square Brixton memorial London',
  'Roy Hackett': 'Bristol Bus Boycott 1963 historic',
  'Jayaben Desai': 'Grunwick strike 1977 London',
  'Darcus Howe': 'Mangrove Nine Notting Hill 1970',
};

const ALLOWED_LICENSE_RE =
  /public domain|^pd\b|^pd-|cc0|cc-zero|cc-by-sa|cc by-sa|cc-by(?:\s|$|\d|-)|cc by(?:\s|$|\d)|ogl|open government|usgov|nasa|no restrictions|copyright expired/i;
const REJECT_LICENSE_RE =
  /non-commercial|\bnc\b|no derivatives|\bnd\b|fair use|copyrighted|all rights reserved/i;
const BAD_EXT_RE = /\.(svg|pdf|tif|tiff|djvu|ogv|webm|ogg|mp3|wav|flac|gif)$/i;
const BAD_TITLE_RE =
  /signature|autograph|grave|tombstone|headstone|plaque|blue_plaque|memorial_stone|coat_of_arms|flag_of|map_of|logo|emblem|stamp_of/i;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchJson(url, retries = 3) {
  for (let i = 0; i <= retries; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (res.status === 429 || res.status === 503) {
      const wait = 2500 * (i + 1);
      await sleep(wait);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }
  throw new Error('HTTP 429');
}

function stripHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkLicense(ext) {
  const short = stripHtml(ext?.LicenseShortName?.value || '');
  const full = stripHtml(ext?.License?.value || '');
  const terms = stripHtml(ext?.UsageTerms?.value || '');
  const combined = `${short} ${full} ${terms}`;
  if (REJECT_LICENSE_RE.test(combined)) return null;
  if (!ALLOWED_LICENSE_RE.test(combined)) return null;
  return short || full || 'Public Domain / CC';
}

async function searchCommonsFile(query) {
  const api =
    'https://commons.wikimedia.org/w/api.php?' +
    new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrnamespace: '6',
      gsrsearch: query,
      gsrlimit: '8',
      prop: 'imageinfo',
      iiprop: 'url|extmetadata|size|mime',
      iiurlwidth: '900',
      format: 'json',
    });

  const data = await fetchJson(api);
  const pages = Object.values(data?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));

  for (const p of pages) {
    const title = p.title || '';
    if (BAD_EXT_RE.test(title) || BAD_TITLE_RE.test(title)) continue;
    const info = p.imageinfo?.[0];
    if (!info) continue;
    if (!/^image\/(jpeg|png|webp)$/i.test(info.mime || '')) continue;
    if ((info.width || 0) < 320 || (info.height || 0) < 240) continue;
    const lic = checkLicense(info.extmetadata);
    if (!lic) continue;
    return {
      fileTitle: title,
      thumbUrl: info.thumburl || info.url,
      origUrl: info.url,
      descriptionUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(title)}`,
      license: lic,
      artist: stripHtml(info.extmetadata?.Artist?.value || 'Historical Archive').slice(0, 120),
      date: stripHtml(info.extmetadata?.DateTimeOriginal?.value || '').slice(0, 60),
      width: info.thumbwidth || info.width,
      height: info.thumbheight || info.height,
    };
  }
  return null;
}

async function downloadFile(url, destPath) {
  for (let i = 0; i < 3; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (res.status === 429 || res.status === 503) {
      await sleep(3000 * (i + 1));
      continue;
    }
    if (!res.ok) throw new Error(`Download HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 4000) throw new Error('Image too small');
    fs.writeFileSync(destPath, buf);
    return buf.length;
  }
  throw new Error('Download HTTP 429');
}

async function main() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  const dossiers = JSON.parse(fs.readFileSync(DOSSIERS_PATH, 'utf8'));
  const retryOnly = process.argv.includes('--retry-429');

  const meta = fs.existsSync(META_PATH)
    ? JSON.parse(fs.readFileSync(META_PATH, 'utf8'))
    : { localMatches: {}, wikimedia: {}, skipped: [] };

  // 1. Verify LOCAL_HUB_BATCH3
  let localOk = 0;
  for (const [name, rel] of Object.entries(LOCAL_HUB_BATCH3)) {
    const abs = path.join(ROOT, 'public', rel.replace(/^\//, ''));
    if (fs.existsSync(abs) && dossiers[name] && !dossiers[name].portrait) {
      meta.localMatches[name] = rel;
      localOk++;
    } else if (!fs.existsSync(abs)) {
      console.warn(`⚠️ Missing local Hub file for ${name}: ${rel}`);
    }
  }
  console.log(`✅ Verified ${localOk} local Hub matches for Batch 3.`);

  // 2. Query Wikimedia Commons for COMMONS_QUERIES_BATCH3
  const targets = Object.entries(COMMONS_QUERIES_BATCH3).filter(([name]) => {
    if (!dossiers[name] || dossiers[name].portrait || meta.localMatches[name]) return false;
    if (retryOnly && meta.wikimedia[name]) return false;
    if (!retryOnly && meta.wikimedia[name]) return false;
    return true;
  });

  console.log(`🔎 Sourcing Wikimedia Commons candidates for ${targets.length} Callsigns...`);
  let found = 0;
  let misses = 0;

  for (let i = 0; i < targets.length; i++) {
    const [name, query] = targets[i];
    const slug = dossiers[name].slug;
    try {
      const hit = await searchCommonsFile(query);
      if (!hit) {
        misses++;
        if (!meta.skipped.includes(name)) meta.skipped.push(name);
        console.log(`[${i + 1}/${targets.length}] ❌ No cleared match: ${name}`);
      } else {
        const ext = /\.png$/i.test(hit.fileTitle) ? '.png' : '.jpg';
        const outFile = path.join(OUT_DIR, `${slug}${ext}`);
        const bytes = await downloadFile(hit.thumbUrl, outFile);
        meta.wikimedia[name] = {
          slug,
          localPath: `/images/callsigns/${slug}${ext}`,
          fileTitle: hit.fileTitle,
          descriptionUrl: hit.descriptionUrl,
          license: hit.license,
          artist: hit.artist,
          date: hit.date,
          query,
          bytes,
        };
        meta.skipped = meta.skipped.filter((x) => x !== name);
        found++;
        console.log(`[${i + 1}/${targets.length}] ✅ ${name} -> ${hit.fileTitle} (${hit.license}, ${(bytes / 1024).toFixed(0)} KB)`);
      }
      if ((i + 1) % 10 === 0) {
        fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2));
      }
      await sleep(750);
    } catch (err) {
      misses++;
      console.log(`[${i + 1}/${targets.length}] ⚠️ Error (${name}): ${err.message}`);
      await sleep(1500);
    }
  }

  fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2));
  console.log(
    `\n🏁 Batch 3 sourcing complete: ${Object.keys(meta.localMatches).length} local Hub + ${Object.keys(meta.wikimedia).length} Wikimedia downloaded (${found} new, ${misses} misses).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
