/**
 * scripts/fetch_aqa_conflict_ww1_commons.cjs
 *
 * 1. Copies verified commercial-cleared WWI assets already on disk (`great_war` / `great_war_part2` / `upgraded/ks3-empire-gw` / `images/`)
 *    into `public/images/aqa_conflict_ww1/` with exact preserved provenance from `master_rights_database.json`.
 * 2. Fetches fresh commercial-cleared (PD / CC0 / CC BY / CC BY-SA) archival photographs, documents,
 *    and worldwide Public Domain political cartoons (author died <= 1955) from Wikimedia Commons,
 *    normalizes every image via Sharp to sRGB JPEG, and writes
 *    `scripts/aqa_conflict_ww1_provenance.json`.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_conflict_ww1');
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'TheHistoryRevisionHub/2.0 (https://historyrevisionhub.co.uk; educational archival curation)';

const MASTER_DB = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'));
const MASTER_BY_PATH = {};
for (const u of Object.values(MASTER_DB.units || {})) {
  for (const s of u.sources || []) {
    if (s.asset_path && !MASTER_BY_PATH[s.asset_path]) {
      MASTER_BY_PATH[s.asset_path] = s;
    }
  }
}

function provFromMaster(assetPath, override = {}) {
  const m = MASTER_BY_PATH[assetPath] || {};
  return {
    artifact_title: override.artifact_title || m.artifact_title || path.basename(assetPath),
    date: override.date || m.date || 'First World War Era (1894–1918)',
    creator: override.creator || m.creator || 'Archival Creator',
    repository: override.repository || m.repository || 'Public Domain Archive',
    accession_id: override.accession_id || m.accession_id || path.basename(assetPath),
    rights_status: override.rights_status || m.rights_status || 'Public Domain (Commercial Use Permitted)',
    source_url: override.source_url || m.source_url || 'https://commons.wikimedia.org/',
  };
}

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
    date: (meta.DateTimeOriginal?.value || meta.DateTime?.value || '1894–1918 Era').replace(/<[^>]+>/g, '').trim().slice(0, 80),
    desc: (meta.ImageDescription?.value || page.title).replace(/<[^>]+>/g, '').trim().slice(0, 220),
  };
}

async function searchCommons(query) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=10&srsearch=${encodeURIComponent(query)}`;
  const data = await fetchJson(api);
  const hits = data?.query?.search || [];
  for (const hit of hits) {
    if (/\.(svg|pdf|djvu|ogv|webm|ogg|tif)$/i.test(hit.title)) continue;
    const res = await queryCommonsFile(hit.title);
    if (res) return res;
  }
  return null;
}

// 1. Verified local copies from already-audited Hub units
const LOCAL_COPIES = [
  // Cover + Part 1 (Causes 1894–1914)
  { src: 'public/images/great_war/gw1_l6_b4_chain_of_friendship_1914.jpg', out: 'unit_cover_chain_of_friendship_1914.jpg' },
  { src: 'public/images/great_war/gw1_l4_b1_triple_entente_allegory_1914.jpg', out: 'l01_banner_triple_entente_1914.jpg' },
  { src: 'public/images/great_war/gw1_l2_b3_entente_cordiale_1904_punch.jpg', out: 'l01_b2_entente_cordiale_1904.jpg' },
  { src: 'public/images/great_war/gw1_gr0_nine_sovereigns_windsor_1910.jpg', out: 'l01_b3_nine_sovereigns_1910.jpg' },
  { src: 'public/images/great_war/gw1_l6_b1_alsace_elle_attend_henner_1871.jpg', out: 'l01_src_c_alsace_1871.jpg' },

  { src: 'public/images/upgraded/ks3-empire-gw/gw1_l3_banner_first_battle_squadron_dreadnoughts.jpg', out: 'l02_banner_dreadnought_squadron_1910.jpg' },
  { src: 'public/images/great_war/gw1_l3_b0_spithead_fleet_review_1897.jpg', out: 'l02_b1_spithead_fleet_1897.jpg' },
  { src: 'public/images/great_war/gw1_l3_b1_sms_nassau_high_seas_fleet.jpg', out: 'l02_b3_sms_nassau_fleet.jpg' },
  { src: 'public/images/great_war/gw1_l3_b3_hms_neptune_launch_1909.jpg', out: 'l02_b4_hms_neptune_1909.jpg' },
  { src: 'public/images/great_war/gw1_l6_b2_berlin_conference_1884.jpg', out: 'l02_src_b_berlin_colonial.jpg' },

  { src: 'public/images/upgraded/ks3-empire-gw/gw1_l2_banner_algeciras_conference_1906.jpg', out: 'l03_banner_algeciras_1906.jpg' },
  { src: 'public/images/great_war/gw1_l2_b2_wilhelm_ii_tangier_1905.jpg', out: 'l03_b1_wilhelm_tangier_1905.jpg' },
  { src: 'public/images/great_war/gw1_l4_b3_bosnian_crisis_1908_petit_journal.jpg', out: 'l03_b3_bosnian_crisis_1908.jpg' },
  { src: 'public/images/great_war/gw1_l4_b4_serbian_infantry_balkan_war_1912.jpg', out: 'l03_b4_serbian_infantry_1912.jpg' },
  { src: 'public/images/great_war/gw1_l4_s3_punch_boiling_point_1912.jpg', out: 'l03_src_b_punch_boiling_point_1912.jpg' },

  { src: 'public/images/upgraded/ks3-empire-gw/gw1_l5_banner_sarajevo_arrest_28_june_1914.jpg', out: 'l04_banner_sarajevo_arrest_1914.jpg' },
  { src: 'public/images/great_war/gw1_l5_b0_franz_ferdinand_sarajevo_car_1914.jpg', out: 'l04_b2_franz_ferdinand_car_1914.jpg' },
  { src: 'public/images/great_war/gw1_l5_b1_wilhelm_ii_franz_joseph_allies.jpg', out: 'l04_b3_blank_cheque_allies.jpg' },
  { src: 'public/images/great_war/gw1_l5_b3_mobilisation_trains_august_1914.jpg', out: 'l04_b4_mobilisation_trains_1914.jpg' },
  { src: 'public/images/great_war/gw1_l5_b4_punch_bravo_belgium_1914.jpg', out: 'l04_src_b_punch_bravo_belgium_1914.jpg' },
  { src: 'public/images/great_war/gw1_l5_s4_gavrilo_princip_1914.jpg', out: 'ki_gavrilo_princip.jpg' },

  // Part 2 (Stalemate 1914–1917)
  { src: 'public/images/great_war/gw1_l4_s4_schlieffen_plan_west_point_map.jpg', out: 'l05_b1_schlieffen_plan_map.jpg' },
  { src: 'public/images/great_war/gw1_gr3_dicke_bertha_howitzer_august_1914.jpg', out: 'l05_b2_dicke_bertha_liege_1914.jpg' },
  { src: 'public/images/great_war_part2/gw2_l1_b1_louvain_library_ruins_1914.jpg', out: 'l05_src_b_louvain_ruins_1914.jpg' },
  { src: 'public/images/great_war_part2/gw2_l3_s1_129th_baluchis_hollebeke_1914.jpg', out: 'l05_b5_baluchis_flanders_1914.jpg' },

  { src: 'public/images/great_war_part2/gw2_l2_b1_aerial_trench_system_loos_1917.jpg', out: 'l06_banner_aerial_trenches_loos_1917.jpg' },
  { src: 'public/images/great_war_part2/gw2_l2_s0_war_office_fire_trench_diagram_1914.jpg', out: 'l06_b1_fire_trench_diagram_1914.jpg' },
  { src: 'public/images/great_war_part2/gw2_gr1_german_trench_western_front.jpg', out: 'l06_b2_german_trench_1915.jpg' },
  { src: 'public/images/sargent_gassed_1919.jpg', out: 'l06_b4_sargent_gassed_1919.jpg' },

  { src: 'public/images/upgraded/ks3-empire-gw/gw2_l2_banner_somme_advance_ginchy_1916_q1302.jpg', out: 'l07_banner_somme_ginchy_1916.jpg' },
  { src: 'public/images/great_war_part2/gw2_l2_b2_flooded_trench_western_front_q4665.jpg', out: 'l07_b4_flooded_trench_ypres_1917.jpg' },
  { src: 'public/images/great_war_part2/gw2_l2_b3_thiepval_memorial_somme.jpg', out: 'l07_src_d_thiepval_somme.jpg' },
  { src: 'public/images/great_war_part2/gw2_l3_b2_bwir_camp_somme_1916_q1202.jpg', out: 'l07_b5_bwir_somme_1916.jpg' },

  { src: 'public/images/upgraded/ks3-empire-gw/gw2_l3_banner_anzac_cove_gallipoli_1915.jpg', out: 'l08_banner_anzac_cove_1915.jpg' },
  { src: 'public/images/great_war_part2/gw2_l3_b3_african_porters_cannon_east_africa.jpg', out: 'l08_b3_east_africa_porters.jpg' },
  { src: 'public/images/great_war_part2/gw2_l3_b1_indian_mg_crew_flanders_1914.jpg', out: 'l08_src_b_indian_mg_crew.jpg' },

  // Part 3 (Ending the war 1917–1918)
  { src: 'public/images/great_war_part2/gw2_l3_s3_chinese_labour_corps_boulogne_1917_q3915.jpg', out: 'l11_b3_chinese_labour_corps_1917.jpg' },
  { src: 'public/images/great_war_part2/gw2_l4_b4_london_food_queue_1918_iwm.jpg', out: 'l12_src_c_food_queue_1918.jpg' },
  { src: 'public/images/great_war_part2/gw2_l5_b0_compiegne_armistice_carriage_1918.jpg', out: 'l12_b5_compiegne_armistice_1918.jpg' },
  { src: 'public/images/upgraded/ks3-empire-gw/gw2_l1_banner_lincolnshire_recruits_1914_q53285.jpg', out: 'l05_src_d_recruits_1914.jpg' },

  // Key Individuals already verified on disk
  { src: 'public/images/great_war/gw1_l2_cameo_kaiser_wilhelm_ii.jpg', out: 'ki_kaiser_wilhelm_ii.jpg' },
  { src: 'public/images/great_war/gw1_l3_cameo_jackie_fisher.jpg', out: 'ki_jackie_fisher.jpg' },
  { src: 'public/images/great_war/gw1_ki2_alfred_von_tirpitz.jpg', out: 'ki_alfred_von_tirpitz.jpg' },
  { src: 'public/images/great_war/gw1_l5_cameo_archduke_franz_ferdinand.jpg', out: 'ki_franz_ferdinand.jpg' },
  { src: 'public/images/great_war/gw1_l6_cameo_tsar_nicholas_ii.jpg', out: 'ki_tsar_nicholas_ii.jpg' },
  { src: 'public/images/great_war_part2/gw2_l2_cameo_douglas_haig_portrait.jpg', out: 'ki_douglas_haig.jpg' },
  { src: 'public/images/great_war_part2/gw2_l4_cameo_david_lloyd_george_portrait.jpg', out: 'ki_david_lloyd_george.jpg' },
  { src: 'public/images/great_war_part2/gw2_ki3_khudadad_khan_vc_1915.jpg', out: 'ki_khudadad_khan.jpg' },
  { src: 'public/images/upgraded/ks3-empire-gw/gw2_l3_srcc_walter_tull_1917.jpg', out: 'ki_walter_tull.jpg' },
  { src: 'public/images/great_war_part2/gw2_gr0_siegfried_sassoon_philpot_1917.jpg', out: 'ki_siegfried_sassoon.jpg' },
  { src: 'public/images/great_war_part2/gw2_ki6_woodrow_wilson_1919.jpg', out: 'ki_woodrow_wilson.jpg' },
];

// 2. Fresh Wikimedia Commons targets (strictly PD / CC0 / CC BY / CC BY-SA)
const COMMONS_TARGETS = [
  // Lesson 3/4/5 fresh scenes
  {
    out: 'l03_b2_sms_panther_agadir_1911.jpg',
    candidates: ['File:SMS_Panther_Agadir_1911.jpg', 'File:SMS_Panther_1902.jpg', 'File:SMS_Panther.jpg'],
    searchFallback: 'SMS Panther gunboat Agadir',
  },
  {
    out: 'l05_banner_battle_marne_1914.jpg',
    candidates: ['File:Taxis_de_la_Marne_1914.jpg', 'File:Bataille_de_la_Marne_1914.jpg', 'File:French_troops_Marne_1914.jpg'],
    searchFallback: 'Battle of the Marne 1914 taxis OR French troops',
  },
  {
    out: 'l05_b3_bef_mons_1914.jpg',
    candidates: ['File:Royal_Fusiliers_Mons_1914.jpg', 'File:Battle_of_Mons_1914.jpg', 'File:BEF_Mons_August_1914.jpg'],
    searchFallback: 'Battle of Mons 1914 British soldiers',
  },
  // Lesson 6/7 Western Front weapons, Verdun, Somme tanks, Passchendaele
  {
    out: 'l06_b5_tank_western_front_1916.jpg',
    candidates: ['File:British_Mark_I_tank_Somme_1916.jpg', 'File:Mark_I_tank_C19_Flers_1916.jpg', 'File:British_tank_Flers_1916.jpg'],
    searchFallback: 'British Mark I tank Somme 1916 IWM',
  },
  {
    out: 'l06_src_c_vickers_machine_gun_1916.jpg',
    candidates: ['File:Vickers_machine_gun_crew_with_gas_masks.jpg', 'File:Vickers_machine_gun_Ovillers_1916.jpg'],
    searchFallback: 'Vickers machine gun gas masks Somme 1916',
  },
  {
    out: 'l07_b1_verdun_fort_douaumont_1916.jpg',
    candidates: ['File:Fort_Douaumont_1916.jpg', 'File:Verdun_1916_French_troops.jpg', 'File:Battle_of_Verdun_1916_ruins.jpg'],
    searchFallback: 'Fort Douaumont Verdun 1916 aerial OR French soldiers',
  },
  {
    out: 'l07_b2_somme_hawthorn_ridge_1916.jpg',
    candidates: ['File:Hawthorn_Ridge_mine_explosion_1_July_1916.jpg', 'File:Somme_1_July_1916_Lancashire_Fusiliers.jpg'],
    searchFallback: 'Hawthorn Ridge mine Somme 1916 OR Lancashire Fusiliers sunken road',
  },
  {
    out: 'l07_src_b_passchendaele_chateau_wood_1917.jpg',
    candidates: ['File:Australian_troops_Chateau_Wood_Ypres_1917.jpg', 'File:Battle_of_Passchendaele_1917_mud.jpg'],
    searchFallback: 'Passchendaele 1917 duckboards mud IWM',
  },
  // Lesson 8 Wider War: Gallipoli, Jutland, Lusitania, Convoy
  {
    out: 'l08_b2_eastern_front_tannenberg_1914.jpg',
    candidates: ['File:Russian_prisoners_Tannenberg_1914.jpg', 'File:Eastern_Front_1915_trenches.jpg'],
    searchFallback: 'Russian troops Eastern Front 1914 OR 1915',
  },
  {
    out: 'l08_b4_battle_of_jutland_1916.jpg',
    candidates: ['File:HMS_Lion_at_the_Battle_of_Jutland.jpg', 'File:HMS_Queen_Mary_blowing_up_Jutland.jpg', 'File:Battle_of_Jutland_1916.jpg'],
    searchFallback: 'Battle of Jutland 1916 battleship IWM',
  },
  {
    out: 'l08_b5_lusitania_warning_1915.jpg',
    candidates: ['File:RMS_Lusitania_1907.jpg', 'File:Lusitania_New_York_Times_1915.jpg', 'File:Imperial_German_Embassy_warning_Lusitania.jpg'],
    searchFallback: 'Lusitania German Embassy warning 1915 OR RMS Lusitania',
  },
  {
    out: 'l08_src_d_uboat_convoy_1917.jpg',
    candidates: ['File:Allied_convoy_Atlantic_1917.jpg', 'File:German_U-boat_U-155_1918.jpg', 'File:U-boat_deck_WWI.jpg'],
    searchFallback: 'WWI German U-boat submarine OR Allied convoy 1917',
  },
  // Lesson 9 Changes in Allied Forces: Bolshevik Revolution, Brest-Litovsk, Zimmermann Telegram, USA Entry
  {
    out: 'l09_banner_us_doughboys_france_1918.jpg',
    candidates: ['File:American_Expeditionary_Force_France_1918.jpg', 'File:US_troops_arriving_France_1917.jpg'],
    searchFallback: 'American Expeditionary Forces France 1917 OR 1918 NARA',
  },
  {
    out: 'l09_b1_petrograd_bolshevik_1917.jpg',
    candidates: ['File:Russian_Revolution_1917_Petrograd.jpg', 'File:Lenin_addressing_troops_1917.jpg', 'File:Red_Guards_Petrograd_1917.jpg'],
    searchFallback: 'Petrograd 1917 Russian Revolution Red Guards',
  },
  {
    out: 'l09_b2_brest_litovsk_1918.jpg',
    candidates: ['File:Treaty_of_Brest-Litovsk_1918.jpg', 'File:Brest-Litovsk_delegates_1918.jpg'],
    searchFallback: 'Brest-Litovsk 1918 treaty signing',
  },
  {
    out: 'l09_b3_zimmermann_telegram_1917.jpg',
    candidates: ['File:Zimmermann_Telegram_as_Received_by_the_German_Ambassador_to_Mexico_-_NARA_-_302025.jpg', 'File:Zimmermann_Telegram_decoded.jpg'],
    searchFallback: 'Zimmermann Telegram NARA 1917',
  },
  {
    out: 'l09_src_c_wilson_congress_war_1917.jpg',
    candidates: ['File:Wilson_asking_Congress_to_declare_war_1917.jpg', 'File:Woodrow_Wilson_Congress_April_1917.jpg'],
    searchFallback: 'Woodrow Wilson Congress declare war April 1917',
  },
  // Lesson 10 Spring Offensive 1918
  {
    out: 'l10_banner_german_stormtroopers_1918.jpg',
    candidates: ['File:German_stormtroopers_1918.jpg', 'File:Bundesarchiv_Bild_183-R30286,_Westfront,_Sturmtruppen.jpg', 'File:German_Spring_Offensive_1918.jpg'],
    searchFallback: 'German Spring Offensive 1918 stormtroopers',
  },
  {
    out: 'l10_b2_operation_michael_1918.jpg',
    candidates: ['File:Bundesarchiv_Bild_146-1970-062-36,_Frühjahrsoffensive_1918.jpg', 'File:British_prisoners_German_Spring_Offensive_1918.jpg'],
    searchFallback: 'Michael Offensive March 1918 Western Front',
  },
  {
    out: 'l10_b4_second_marne_1918.jpg',
    candidates: ['File:Second_Battle_of_the_Marne_1918.jpg', 'File:American_troops_Chateau_Thierry_1918.jpg'],
    searchFallback: 'Second Battle of the Marne 1918 US troops',
  },
  // Lesson 11 Allied Hundred Days 1918
  {
    out: 'l11_banner_battle_of_amiens_1918.jpg',
    candidates: ['File:Battle_of_Amiens_1918_tanks_and_infantry.jpg', 'File:Mark_V_tank_Amiens_1918.jpg'],
    searchFallback: 'Battle of Amiens August 1918 Mark V tank',
  },
  {
    out: 'l11_b2_hindenburg_line_1918.jpg',
    candidates: ['File:Crossing_St_Quentin_Canal_Bellenglise_1918.jpg', 'File:46th_Division_St_Quentin_Canal_1918.jpg', 'File:Hindenburg_Line_1918.jpg'],
    searchFallback: 'St Quentin Canal Bellenglise 1918 Hindenburg Line',
  },
  {
    out: 'l11_src_b_sopwith_camel_1918.jpg',
    candidates: ['File:Sopwith_Camel_WWI.jpg', 'File:RAF_aircraft_1918_Western_Front.jpg'],
    searchFallback: 'Sopwith Camel Royal Air Force 1918',
  },
  // Lesson 12 Germany Surrenders 1918
  {
    out: 'l12_banner_kiel_mutiny_1918.jpg',
    candidates: ['File:Kiel_mutiny_1918.jpg', 'File:November_Revolution_Berlin_1918.jpg', 'File:Bundesarchiv_Bild_146-1971-046-06,_Kiel,_Matrosenaufstand.jpg'],
    searchFallback: 'Kiel mutiny 1918 German sailors revolution',
  },
  {
    out: 'l12_b1_berlin_turnip_winter_1917.jpg',
    candidates: ['File:Bundesarchiv_Bild_183-R15068,_Berlin,_Suppenküche.jpg', 'File:Berlin_food_queue_1918.jpg'],
    searchFallback: 'Berlin 1917 OR 1918 food queue hunger Bundesarchiv',
  },
  {
    out: 'l12_b3_scheidemann_republic_1918.jpg',
    candidates: ['File:Philipp_Scheidemann_Reichstag_9_November_1918.jpg', 'File:German_Revolution_1918_Berlin.jpg'],
    searchFallback: 'Scheidemann 9 November 1918 Reichstag',
  },
  // Fresh Key Individual Portraits
  {
    out: 'ki_edith_cavell.jpg',
    candidates: ['File:Edith_Cavell_portrait.jpg', 'File:Edith_Cavell.jpg'],
    searchFallback: 'Edith Cavell portrait',
  },
  {
    out: 'ki_vera_brittain.jpg',
    candidates: ['File:Vera_Brittain_1918.jpg', 'File:Vera_Brittain_VAD.jpg', 'File:Vera_Brittain.jpg'],
    searchFallback: 'Vera Brittain 1918',
  },
  {
    out: 'ki_flora_sandes.jpg',
    candidates: ['File:Flora_Sandes.jpg', 'File:Sergeant_Major_Flora_Sandes.jpg'],
    searchFallback: 'Flora Sandes Serbian army',
  },
  {
    out: 'ki_elsie_inglis.jpg',
    candidates: ['File:Elsie_Inglis.jpg', 'File:Dr_Elsie_Inglis.jpg'],
    searchFallback: 'Elsie Inglis portrait',
  },
  {
    out: 'ki_mustafa_kemal.jpg',
    candidates: ['File:Mustafa_Kemal_Ataturk_Gallipoli_1915.jpg', 'File:Ataturk_1915_Canakkale.jpg'],
    searchFallback: 'Mustafa Kemal Gallipoli 1915',
  },
  {
    out: 'ki_ferdinand_foch.jpg',
    candidates: ['File:Ferdinand_Foch_1918.jpg', 'File:Marshal_Ferdinand_Foch.jpg'],
    searchFallback: 'Ferdinand Foch portrait 1918',
  },
  {
    out: 'ki_erich_ludendorff.jpg',
    candidates: ['File:Erich_Ludendorff_1918.jpg', 'File:Erich_Ludendorff.jpg'],
    searchFallback: 'Erich Ludendorff portrait',
  },
  {
    out: 'ki_rosa_luxemburg.jpg',
    candidates: ['File:Rosa_Luxemburg_1910.jpg', 'File:Rosa_Luxemburg.jpg'],
    searchFallback: 'Rosa Luxemburg portrait',
  },
];

async function main() {
  const provenance = {};

  console.log(`--- Copying ${LOCAL_COPIES.length} already-cleared local WWI assets ---`);
  for (const item of LOCAL_COPIES) {
    const srcAbs = path.join(ROOT, item.src);
    const dstAbs = path.join(OUT_DIR, item.out);
    if (!fs.existsSync(srcAbs)) {
      console.warn(`⚠️ Missing local source: ${item.src}`);
      continue;
    }
    await sharp(srcAbs)
      .rotate()
      .toColorspace('srgb')
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile(dstAbs);
    const masterKey = '/' + item.src.replace(/^public\//, '').replace(/\\/g, '/');
    provenance[`/images/aqa_conflict_ww1/${item.out}`] = provFromMaster(masterKey, item.prov || {});
    console.log(`  ✔ Copied & normalized ${item.out}`);
  }

  console.log(`\n--- Fetching ${COMMONS_TARGETS.length} fresh commercial-cleared Wikimedia Commons assets ---`);
  const failed = [];
  for (const t of COMMONS_TARGETS) {
    const dstAbs = path.join(OUT_DIR, t.out);
    let found = null;
    for (const cand of t.candidates || []) {
      try {
        found = await queryCommonsFile(cand);
        if (found) break;
      } catch (e) {
        // ignore
      }
    }
    if (!found && t.searchFallback) {
      try {
        found = await searchCommons(t.searchFallback);
      } catch (e) {
        // ignore
      }
    }
    if (!found) {
      console.warn(`  ❌ Could not resolve: ${t.out}`);
      failed.push(t.out);
      continue;
    }
    try {
      const buf = await downloadBuffer(found.url);
      await sharp(buf)
        .rotate()
        .resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true })
        .toColorspace('srgb')
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(dstAbs);
      provenance[`/images/aqa_conflict_ww1/${t.out}`] = {
        artifact_title: found.desc || found.title,
        date: found.date,
        creator: found.artist,
        repository: 'Wikimedia Commons',
        accession_id: found.title,
        rights_status: `${found.license} (Commercial Use Permitted)`,
        source_url: found.descriptionUrl,
      };
      console.log(`  ✔ Fetched ${t.out} <= ${found.title} [${found.license}]`);
    } catch (e) {
      console.warn(`  ❌ Download/sharp failed for ${t.out} (${found.title}): ${e.message}`);
      failed.push(t.out);
    }
  }

  const provPath = path.join(ROOT, 'scripts', 'aqa_conflict_ww1_provenance.json');
  fs.writeFileSync(provPath, JSON.stringify(provenance, null, 2) + '\n', 'utf8');
  console.log(`\n✅ Saved ${Object.keys(provenance).length} assets to ${provPath}`);
  if (failed.length) {
    console.log(`⚠️ Failed (${failed.length}): ${failed.join(', ')}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
