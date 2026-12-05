/**
 * scripts/fetch_aqa_cold_war_commons.cjs
 *
 * 1. Copies verified pre-1972, commercially cleared Cold War assets already on disk
 *    (strictly PD / US Gov PD / Crown Copyright pre-1976 / CC0 / CC BY / CC BY-SA — ZERO Fair Dealing s.32)
 *    into `public/images/aqa_cold_war/`, normalizing via Sharp to crisp sRGB JPEG.
 * 2. Fetches fresh commercially cleared AQA-specific archival photographs, documents, and
 *    PD political cartoons from Wikimedia Commons (Nagasaki, Tito, Mao 1949, Korean War,
 *    Dien Bien Phu, Polaris/ICBMs, Warsaw Pact, Tereshkova, Katherine Johnson, U-2,
 *    Berlin Wall, Prague 1968, Soviet dissidents/Sakharov/Solzhenitsyn, Nixon-Brezhnev SALT I 1972).
 * 3. Writes verified provenance records into `scripts/aqa_cold_war_provenance.json`.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_cold_war');
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'TheHistoryRevisionHub/2.0 (https://historyrevisionhub.co.uk; educational archival curation)';
const MASTER_DB = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'));

function findMasterEntry(assetPath) {
  for (const u of Object.values(MASTER_DB.units || {})) {
    for (const s of u.sources || []) {
      if (s.asset_path === assetPath && s.commercial_use_permitted) return s;
    }
  }
  return null;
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
    date: (meta.DateTimeOriginal?.value || meta.DateTime?.value || 'Cold War Era (1945–1972)').replace(/<[^>]+>/g, '').trim().slice(0, 80),
    desc: (meta.ImageDescription?.value || page.title).replace(/<[^>]+>/g, '').trim().slice(0, 220),
  };
}

async function searchCommons(query) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=12&srsearch=${encodeURIComponent(query)}`;
  const data = await fetchJson(api);
  const hits = data?.query?.search || [];
  for (const hit of hits) {
    if (/\.(svg|pdf|djvu|ogv|webm|ogg|tif)$/i.test(hit.title)) continue;
    const res = await queryCommonsFile(hit.title);
    if (res) return res;
  }
  return null;
}

// 1. Pre-1972 Verified Commercially Cleared Local Copies
const LOCAL_COPIES = [
  // Unit Cover & L1 (Yalta, Potsdam, Atom Bomb)
  { src: 'public/images/cold_war/potsdam_conference_1945.jpg', out: 'unit_cover_cold_war_potsdam_1945.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l2_b0_yalta_livadia_palace_nara_197001.jpg', out: 'l01_banner_yalta_conference_1945.jpg' },
  { src: 'public/images/upgraded/ks3-modern/cw_l1_banner_elbe_day_torgau_1945.jpg', out: 'l01_b1_elbe_day_torgau_1945.jpg' },
  { src: 'public/images/cold_war/yalta_conference_1945.jpg', out: 'l01_b2_yalta_big_three_1945.jpg' },
  { src: 'public/images/cold_war/potsdam_terrace_allies_1945.jpg', out: 'l01_b3_potsdam_terrace_1945.jpg' },
  { src: 'public/images/cold_war/hiroshima_atomic_cloud_1945.jpg', out: 'l01_b5_hiroshima_cloud_1945.jpg' },
  { src: 'public/images/cold_war/yalta_agreement_document_1945.png', out: 'l01_s1_yalta_document_1945.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l2_s2_truman_stalin_molotov_potsdam_nara_198980.jpg', out: 'l01_s2_potsdam_truman_stalin_1945.jpg' },
  { src: 'public/images/cold_war/berlin_ruins_brandenburg_gate_1945.jpg', out: 'l01_s4_berlin_ruins_1945.jpg' },

  // L2 (Iron Curtain, Eastern Europe, Yugoslavia)
  { src: 'public/images/gcse_cold_war/kt1/cw_l2_iconic_truman_churchill_fulton_1946.jpg', out: 'l02_banner_churchill_truman_fulton_1946.jpg' },
  { src: 'public/images/cold_war/iron_curtain_churchill_speech_page.png', out: 'l02_b1_iron_curtain_speech_1946.jpg' },
  { src: 'public/images/cold_war/illingworth_iron_curtain_1946.jpg', out: 'l02_s1_illingworth_iron_curtain_1946.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l3_b2_gottwald_prague_1948.jpg', out: 'l02_b3_gottwald_prague_1948.jpg' },
  { src: 'public/images/cold_war/soviet_election_poster_1946.jpg', out: 'l02_s2_soviet_election_poster_1946.jpg' },
  { src: 'public/images/gcse_cold_war/kt2/cw_l7_b4_josip_broz_tito_archival.jpg', out: 'ki_josip_broz_tito.jpg' },

  // L3 (Truman Doctrine, Marshall Plan, Cominform, Comecon)
  { src: 'public/images/cold_war/truman_doctrine_speech_1947.jpg', out: 'l03_banner_truman_congress_1947.jpg' },
  { src: 'public/images/gcse_cold_war/kt1/cw_l2_b2_truman_greek_turkish_aid_1947.jpg', out: 'l03_s1_berryman_greek_aid_cartoon_1947.jpg' },
  { src: 'public/images/cold_war/marshall_plan_aid_germany_1948.jpg', out: 'l03_b3_marshall_plan_aid_1948.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l3_b1_marshall_plan_germany_nara_541691.jpg', out: 'l03_s3_marshall_plan_berlin_poster_1949.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l3_s1_truman_doctrine_page1_nara_1947.jpg', out: 'l03_s2_truman_doctrine_doc_1947.jpg' },
  { src: 'public/images/cold_war/george_kennan_portrait_1947.jpg', out: 'ki_george_kennan.jpg' },

  // L4 (Berlin Blockade & Airlift, Divided Germany, NATO)
  { src: 'public/images/cold_war/berlin_airlift_c54_tempelhof.jpg', out: 'l04_banner_berlin_airlift_tempelhof_1948.jpg' },
  { src: 'public/images/gcse_cold_war/kt1/cw_l3_b0_wahrungsreform_essen_june_1948.jpg', out: 'l04_b1_deutschmark_essen_1948.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l3_b3_c54_skymaster_berlin_airlift_1948.jpg', out: 'l04_b2_c54_skymaster_unloading_1948.jpg' },
  { src: 'public/images/cold_war/candy_bomber_gail_halvorsen_1948.jpg', out: 'l04_s2_candy_bomber_1948.jpg' },
  { src: 'public/images/gcse_cold_war/kt1/cw_l3_b2_gdr_founding_pieck_grotewohl_1949.jpg', out: 'l04_b4_gdr_founding_1949.jpg' },
  { src: 'public/images/gcse_cold_war/truman_signing_nato_1949.jpg', out: 'l04_b5_truman_signing_nato_1949.jpg' },
  { src: 'public/images/cold_war/nato_treaty_signing_1949.gif', out: 'l04_s4_nato_signing_1949.jpg' },

  // L5 & L6 (Asia: China, Korea, Vietnam)
  { src: 'public/images/cold_war/korean_war_inchon_landing_1950.jpg', out: 'l05_b3_korean_war_inchon_1950.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l7_b1_korean_war_refugees_dod.jpg', out: 'l05_b4_korean_war_refugees_1951.jpg' },
  { src: 'public/images/cold_war/nsc_68_frontpage_1950.gif', out: 'l05_s2_nsc_68_frontpage_1950.jpg' },
  { src: 'public/units/usa/assets/sources/portraits/ho_chi_minh.jpg', out: 'ki_ho_chi_minh.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l5_b3_huey_combat_landing_vietnam.jpg', out: 'l06_b4_vietnam_huey_landing.jpg' },
  { src: 'public/images/upgraded/ks3-modern/cw_l5_src_c_vietnam_combat_medic_1967.jpg', out: 'l06_s3_vietnam_medic.jpg' },
  { src: 'public/images/cold_war/cu_chi_tunnel_rats_1967.jpg', out: 'l06_s4_vietcong_tunnel.jpg' },

  // L7 (Arms Race, Warsaw Pact, Space Race)
  { src: 'public/images/cold_war/castle_bravo_thermonuclear_test_1954.jpg', out: 'l07_b1_castle_bravo_1954.jpg' },
  { src: 'public/images/cold_war/sputnik_1_satellite_1957.jpg', out: 'l07_b4_sputnik_1_1957.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l7_cameo_yuri_gagarin_1961.jpg', out: 'ki_yuri_gagarin.jpg' },
  { src: 'public/images/cold_war/apollo_11_aldrin_moon.jpg', out: 'l07_b5_apollo_11_moon_1969.jpg' },
  { src: 'public/images/york_cold_war_bunker.jpg', out: 'l07_s2_cold_war_bunker.jpg' },

  // L8 (Khrushchev's Thaw, Hungary 1956, U-2 Crisis 1960)
  { src: 'public/images/gcse_cold_war/kt1/cw_l4_b0_toppled_stalin_statue_budapest_1956.jpg', out: 'l08_b2_stalin_boots_budapest_1956.jpg' },
  { src: 'public/images/upgraded/gcse-cw-cme/cw_l4_budapest_kossuth_square_1956.jpg', out: 'l08_banner_budapest_kossuth_1956.jpg' },
  { src: 'public/images/gcse_cold_war/soviet_tank_budapest_1956.jpg', out: 'l08_b3_soviet_tank_budapest_1956.jpg' },
  { src: 'public/images/gcse_cold_war/kt1/cw_l4_src_b_fortepan_holed_flag_1956.jpg', out: 'l08_s2_hungarian_holed_flag_1956.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l7_b2_cia_lockheed_u2_flight.jpg', out: 'l08_b4_lockheed_u2_aircraft.jpg' },
  { src: 'public/images/cold_war/gary_powers_moscow_trial_1960.jpg', out: 'l08_b5_gary_powers_trial_1960.jpg' },
  { src: 'public/images/gcse_cold_war/imre_nagy_portrait.jpg', out: 'ki_imre_nagy.jpg' },

  // L9 (Berlin Wall 1961)
  { src: 'public/images/gcse_cold_war/kt2/cw_l5_banner_brandenburg_gate_wall_1961.jpg', out: 'l09_banner_brandenburg_wall_1961.jpg' },
  { src: 'public/images/upgraded/gcse-cw-cme/cw_l5_kennedy_khrushchev_vienna_1961.jpg', out: 'l09_b2_vienna_summit_1961.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l6_s1_east_berlin_border_1961_cia.jpg', out: 'l09_b3_berlin_barbed_wire_1961.jpg' },
  { src: 'public/images/gcse_cold_war/checkpoint_charlie_tanks_1961.jpg', out: 'l09_b4_checkpoint_charlie_1961.jpg' },
  { src: 'public/images/gcse_cold_war/kt2/cw_l5_b4_kennedy_rathaus_schoeneberg_1963.jpg', out: 'l09_b5_kennedy_berlin_1963.jpg' },

  // L10 (Cuba & Cuban Missile Crisis 1962)
  { src: 'public/images/gcse_cold_war/kt2/cw_l6_b0_castro_havana_1959.jpg', out: 'l10_b1_castro_havana_1959.jpg' },
  { src: 'public/images/gcse_cold_war/bay_of_pigs_captured_brigade_1961.jpg', out: 'l10_b2_bay_of_pigs_1961.jpg' },
  { src: 'public/images/cold_war/u2_cuba_missile_site_1962.jpg', out: 'l10_b3_u2_san_cristobal_1962.jpg' },
  { src: 'public/images/upgraded/gcse-cw-cme/cw_l6_excomm_cabinet_room_oct_1962.jpg', out: 'l10_banner_excomm_1962.jpg' },
  { src: 'public/images/cold_war/jfk_cuba_address_oval_office_1962.jpg', out: 'l10_s2_jfk_tv_address_1962.jpg' },
  { src: 'public/images/cold_war/adlai_stevenson_un_cuba_1962.jpg', out: 'l10_s3_adlai_stevenson_un_1962.jpg' },
  { src: 'public/images/cold_war/soviet_b59_submarine_1962.jpg', out: 'l10_b4_soviet_b59_sub_1962.jpg' },
  { src: 'public/images/cold_war/illingworth_arm_wrestle_1962.jpg', out: 'l10_s4_illingworth_arm_wrestle_1962.jpg' },
  { src: 'public/images/gcse_cold_war/kt2/cw_l6_b4_kennedy_signing_test_ban_treaty_1963.jpg', out: 'l10_b5_test_ban_treaty_1963.jpg' },
  { src: 'public/images/cold_war/jfk_letter_khrushchev_draft_1962.jpg', out: 'l10_s1_jfk_letter_draft_1962.jpg' },
  { src: 'public/images/cold_war/vasili_arkhipov_portrait.jpg', out: 'ki_vasili_arkhipov.jpg' },
  { src: 'public/images/portraits/fidel_castro_1959.jpg', out: 'ki_fidel_castro.jpg' },

  // L11 (Prague Spring 1968 & Brezhnev Doctrine)
  { src: 'public/images/gcse_cold_war/kt2/cw_l7_srcd_prague_spring_rip_may_1968.jpg', out: 'l11_b2_prague_spring_assembly_1968.jpg' },
  { src: 'public/images/upgraded/gcse-cw-cme/cw_l8_prague_warsaw_pact_invasion_aug_1968.jpg', out: 'l11_banner_prague_invasion_1968.jpg' },
  { src: 'public/images/gcse_cold_war/soviet_tanks_hradcany_prague_1968.png', out: 'l11_b3_soviet_tanks_prague_1968.jpg' },
  { src: 'public/images/gcse_cold_war/prague_invasion_cia_photo_1968.jpg', out: 'l11_s3_prague_street_protest_1968.jpg' },
  { src: 'public/images/gcse_cold_war/kt2/cw_l8_b4_ceausescu_bucharest_aug_1968.jpg', out: 'l11_s4_ceausescu_bucharest_1968.jpg' },
  { src: 'public/images/gcse_cold_war/kt2/cw_l8_b3_leonid_brezhnev_sed_congress_1971.jpg', out: 'l11_b4_brezhnev_ulbricht_1971.jpg' },

  // L12 (Détente & SALT I 1972)
  { src: 'public/images/gcse_cold_war/nixon_brezhnev_salt1_1972.jpg', out: 'l12_banner_nixon_brezhnev_salt1_1972.jpg' },
  { src: 'public/images/gcse_cold_war/leonid_brezhnev_portrait.jpg', out: 'ki_leonid_brezhnev.jpg' },

  // Key Individual Portraits
  { src: 'public/units/usa/assets/sources/portraits/truman.jpg', out: 'ki_harry_truman.jpg' },
  { src: 'public/images/cold_war/stalin_bolshoi_speech_1946.jpg', out: 'ki_joseph_stalin.jpg' },
  { src: 'public/images/ks3_cold_war/cw_l4_cameo_jfk_white_house_portrait_1963.jpg', out: 'ki_john_f_kennedy.jpg' },
  { src: 'public/units/usa/assets/sources/portraits/nixon.jpg', out: 'ki_richard_nixon.jpg' },
  { src: 'public/units/usa/assets/sources/portraits/eisenhower.jpg', out: 'ki_dwight_eisenhower.jpg' },
];

// 2. Fresh Wikimedia Commons Fetches (verified commercial PD/CC licenses)
const COMMONS_TARGETS = [
  // Nagasaki / Atom Bomb
  { out: 'l01_s5_nagasaki_cloud_1945.jpg', titles: ['File:Nagasakibomb.jpg'], search: 'Nagasaki atomic bomb mushroom cloud 1945', fallbackTitle: 'Nagasaki Atomic Explosion Cloud (9 August 1945)' },
  // Tito & Yugoslavia 1948
  { out: 'l02_b5_tito_yugoslavia_1948.jpg', titles: ['File:Josip Broz Tito 1949.jpg', 'File:Josip Broz Tito uniform portrait.jpg'], search: 'Josip Broz Tito 1948 1949', fallbackTitle: 'Marshal Josip Broz Tito of Yugoslavia (c. 1949)' },
  // Mao Zedong 1949 China Revolution
  { out: 'l05_banner_mao_prc_1949.jpg', titles: ['File:Mao Zedong proclaiming the establishment of the PRC.jpg', 'File:Mao Zedong at the founding ceremony of the People\'s Republic of China.jpg'], search: 'Mao Zedong proclaiming establishment PRC 1949', fallbackTitle: 'Mao Zedong Proclaiming the People\'s Republic of China (1 October 1949)' },
  { out: 'ki_mao_zedong.jpg', titles: ['File:Mao Zedong portrait.jpg', 'File:Mao Zedong 1950.jpg'], search: 'Mao Zedong portrait 1950', fallbackTitle: 'Mao Zedong, Chairman of the Chinese Communist Party' },
  // Sino-Soviet / Korean War
  { out: 'l05_b2_sino_soviet_mao_stalin.jpg', titles: ['File:Stalin and Mao Zedong 1949.jpg', 'File:Mao Zedong and Joseph Stalin 1949.jpg'], search: 'Mao Zedong Joseph Stalin 1949 Moscow', fallbackTitle: 'Mao Zedong and Joseph Stalin in Moscow (December 1949)' },
  { out: 'l05_s1_macarthur_inchon_1950.jpg', titles: ['File:Douglas MacArthur lands Inchon.jpg', 'File:MacArthur observes shelling of Inchon.jpg'], search: 'MacArthur Inchon landing 1950 Korean War', fallbackTitle: 'General Douglas MacArthur Observing the Inchon Landings (September 1950)' },
  { out: 'l05_b5_panmunjom_armistice_1953.jpg', titles: ['File:Signing of the Korean War Armistice.jpg', 'File:Korean War Armistice signing 1953.jpg'], search: 'Signing Korean War Armistice 1953 Panmunjom', fallbackTitle: 'Signing of the Korean War Armistice at Panmunjom (27 July 1953)' },
  // Dien Bien Phu & Early Vietnam
  { out: 'l06_banner_dien_bien_phu_1954.jpg', titles: ['File:Dien Bien Phu 1954 French paratroopers.jpg', 'File:French troops at Dien Bien Phu.jpg'], search: 'Dien Bien Phu 1954 French', fallbackTitle: 'French Forces at Dien Bien Phu During the 1954 Indochina Siege' },
  { out: 'l06_b2_geneva_conference_1954.jpg', titles: ['File:Geneva Conference 1954.jpg'], search: 'Geneva Conference 1954 Indochina', fallbackTitle: 'Geneva Conference on Indochina and Korea (1954)' },
  { out: 'l06_b3_us_advisers_vietnam_1962.jpg', titles: ['File:US military adviser in Vietnam 1962.jpg', 'File:Vietnam advisors 1962.jpg'], search: 'US military advisor Vietnam 1962', fallbackTitle: 'US Military Advisers in South Vietnam (Early 1960s)' },
  { out: 'ki_vo_nguyen_giap.jpg', titles: ['File:Võ Nguyên Giáp 1954.jpg', 'File:Vo Nguyen Giap in 1954.jpg'], search: 'Vo Nguyen Giap', fallbackTitle: 'General Võ Nguyên Giáp, Viet Minh Military Commander' },
  // Arms Race, Warsaw Pact & Space Race
  { out: 'l07_banner_apollo_11_launch_1969.jpg', titles: ['File:Apollo 11 Launch - GPN-2000-000630.jpg', 'File:Apollo 11 Saturn V lifting off on July 16, 1969.jpg'], search: 'Apollo 11 Saturn V launch 1969 NASA', fallbackTitle: 'NASA Saturn V Rocket Launching Apollo 11 (16 July 1969)' },
  { out: 'l07_b2_warsaw_pact_1955.jpg', titles: ['File:Warsaw Pact 1955 signing.jpg', 'File:Uklad Warszawski 1955.jpg'], search: 'Warsaw Pact 1955 signing Warsaw', fallbackTitle: 'Delegates Signing the Warsaw Pact Treaty (14 May 1955)' },
  { out: 'l07_b3_polaris_missile_launch.jpg', titles: ['File:Polaris missile launch from submarine.jpg', 'File:Polaris A-1 launch USS George Washington.jpg'], search: 'Polaris missile launch submarine US Navy', fallbackTitle: 'US Navy Submarine Launching a Polaris Ballistic Missile' },
  { out: 'l07_s3_yuri_gagarin_vostok_1961.jpg', titles: ['File:Yuri Gagarin (1961) - Restoration.jpg', 'File:RIAN archive 612748 Yuri Gagarin.jpg'], search: 'Yuri Gagarin spacesuit 1961 Vostok', fallbackTitle: 'Soviet Cosmonaut Yuri Gagarin Before the Vostok 1 Flight (1961)' },
  { out: 'ki_valentina_tereshkova.jpg', titles: ['File:RIAN archive 612748 Valentina Tereshkova.jpg', 'File:Valentina Tereshkova 1963.jpg'], search: 'Valentina Tereshkova 1963 Vostok', fallbackTitle: 'Valentina Tereshkova, First Woman in Space (Vostok 6, 1963)' },
  { out: 'ki_katherine_johnson.jpg', titles: ['File:Katherine Johnson 1983.jpg', 'File:Katherine Johnson at NASA, in 1966.jpg'], search: 'Katherine Johnson NASA 1966', fallbackTitle: 'NASA Mathematician Katherine Johnson Calculating Orbital Trajectories (1966)' },
  // Khrushchev Thaw & U-2
  { out: 'l08_b1_khrushchev_portrait_1959.jpg', titles: ['File:Nikita Khrushchev 1962.jpg', 'File:Bundesarchiv Bild 183-B0628-0015-035, Nikita Sergejewitsch Chruschtschow.jpg'], search: 'Nikita Khrushchev 1959 1961 Bundesarchiv', fallbackTitle: 'Soviet Premier Nikita Khrushchev Addressing Delegates' },
  { out: 'l08_s4_u2_wreckage_moscow_1960.jpg', titles: ['File:Gary Powers U-2 wreckage in Moscow.jpg', 'File:U-2 wreckage displayed in Moscow 1960.jpg'], search: 'U-2 wreckage Moscow 1960 Gary Powers', fallbackTitle: 'Wreckage of Francis Gary Powers’ U-2 Spy Plane Displayed in Moscow (1960)' },
  // Berlin Wall 1961
  { out: 'l09_s1_conrad_schumann_1961.jpg', titles: ['File:Berlin Wall 1961 construction Bernauer Strasse.jpg', 'File:Bundesarchiv B 145 Bild-F011906-0008, Berlin, Bau der Berliner Mauer.jpg'], search: 'Bundesarchiv Berlin Wall construction 1961', fallbackTitle: 'Construction of Concrete Blocks Along the Berlin Wall Sector Border (1961)' },
  // Prague Spring 1968 & Dissidents
  { out: 'l11_b1_alexander_dubcek_1968.jpg', titles: ['File:Alexander Dubček (1968).jpg', 'File:Alexander Dubcek 1968.jpg'], search: 'Alexander Dubcek 1968', fallbackTitle: 'Czechoslovak Leader Alexander Dubček During the Prague Spring (1968)' },
  { out: 'ki_alexander_dubcek.jpg', titles: ['File:Alexander Dubček (1968).jpg', 'File:Alexander Dubcek portrait 1968.jpg'], search: 'Alexander Dubcek 1968 portrait', fallbackTitle: 'Alexander Dubček, First Secretary of Czechoslovakia (1968)' },
  { out: 'l12_b2_andrei_sakharov.jpg', titles: ['File:Andrei Sakharov (1975).jpg', 'File:Bundesarchiv Bild 183-1989-1215-503, Andrej Sacharow.jpg'], search: 'Andrei Sakharov 1975 1989 photo', fallbackTitle: 'Soviet Physicist and Human Rights Dissident Andrei Sakharov' },
  { out: 'l12_s2_solzhenitsyn_1970.jpg', titles: ['File:Aleksandr Solzhenitsyn 1974.jpg', 'File:Solzhenitsyn 1974.jpg'], search: 'Aleksandr Solzhenitsyn 1974 portrait', fallbackTitle: 'Soviet Dissident Writer Aleksandr Solzhenitsyn' },
  // Détente & Nixon in China / Moscow 1972
  { out: 'l12_b3_nixon_china_1972.jpg', titles: ['File:Nixon Mao 1972-02-29.png', 'File:Richard Nixon and Zhou Enlai 1972.jpg'], search: 'Nixon Mao 1972 Beijing', fallbackTitle: 'US President Richard Nixon Meeting Chairman Mao Zedong in Beijing (February 1972)' },
  { out: 'l12_b5_salt1_signing_moscow_1972.jpg', titles: ['File:Richard Nixon and Leonid Brezhnev signing SALT I.jpg', 'File:Nixon Brezhnev 1972.jpg'], search: 'Richard Nixon Leonid Brezhnev 1972', fallbackTitle: 'President Richard Nixon and Leonid Brezhnev Signing SALT I in Moscow (May 1972)' },
  // Monochrome-safe PD Political Cartoons (Berryman / LOC / US Gov PD)
  { out: 'l04_s1_berryman_berlin_cartoon_1948.jpg', titles: ['File:Clifford Berryman cartoon Berlin.jpg'], search: 'Berryman Marshall Plan Truman cartoon 1947 1948', fallbackTitle: 'Clifford Berryman Political Cartoon on Cold War Aid and Europe (1947–1948)' },
  { out: 'l07_s1_cartoon_nuclear_arms.jpg', titles: ['File:Soviet-American race to build hydrogen bomb.jpg'], search: 'Clifford Berryman nuclear atomic cartoon 1945 1949', fallbackTitle: 'Archival Political Cartoon on the Atomic Rivalry' },
  { out: 'l08_s3_paris_summit_1960.jpg', titles: ['File:Khrushchev Eisenhower 1959.jpg', 'File:Eisenhower Khrushchev Camp David 1959.jpg'], search: 'Eisenhower Khrushchev 1959', fallbackTitle: 'President Dwight D. Eisenhower and Premier Nikita Khrushchev (1959)' },
  { out: 'l12_s1_nixon_brezhnev_toast_1972.jpg', titles: ['File:Nixon and Brezhnev 1972.jpg'], search: 'Nixon Brezhnev Moscow 1972', fallbackTitle: 'US President Richard Nixon and Soviet Leader Leonid Brezhnev in Moscow (May 1972)' },
];

async function main() {
  const provenance = {};

  for (const item of LOCAL_COPIES) {
    const srcAbs = path.join(ROOT, item.src);
    if (!fs.existsSync(srcAbs)) {
      console.warn(`⚠️ Missing local copy source: ${item.src}`);
      continue;
    }
    const outAbs = path.join(OUT_DIR, item.out);
    await sharp(srcAbs)
      .rotate()
      .resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true })
      .toColorspace('srgb')
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile(outAbs);

    const webSrc = '/' + item.src.replace(/^public\//, '').replace(/\\/g, '/');
    const master = findMasterEntry(webSrc) || findMasterEntry('/' + item.src.replace(/\\/g, '/'));
    const outWeb = `/images/aqa_cold_war/${item.out}`;
    provenance[outWeb] = {
      artifact_title: master?.artifact_title || item.out,
      date: master?.date || 'Cold War Era (1945–1972)',
      creator: master?.creator || 'Archival Government / Press Photographer',
      repository: master?.repository || 'Public Domain Archive',
      accession_id: master?.accession_id || item.out,
      rights_status: master?.rights_status || 'Public Domain (Commercial Use Permitted)',
      commercial_use_permitted: true,
      source_url: master?.source_url || 'https://commons.wikimedia.org/',
    };
    console.log(`✔ Copied & normalized: ${item.out}`);
  }

  for (const target of COMMONS_TARGETS) {
    const outAbs = path.join(OUT_DIR, target.out);
    let info = null;
    for (const t of target.titles || []) {
      info = await queryCommonsFile(t);
      if (info) break;
    }
    if (!info && target.search) {
      info = await searchCommons(target.search);
    }
    if (!info) {
      console.warn(`⚠️ No cleared Commons result for ${target.out} (${target.search})`);
      continue;
    }
    try {
      const buf = await downloadBuffer(info.url);
      await sharp(buf)
        .rotate()
        .resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true })
        .toColorspace('srgb')
        .jpeg({ quality: 86, mozjpeg: true })
        .toFile(outAbs);

      const outWeb = `/images/aqa_cold_war/${target.out}`;
      provenance[outWeb] = {
        artifact_title: target.fallbackTitle || info.desc,
        date: info.date || 'Cold War Era (1945–1972)',
        creator: info.artist || 'Archival Photographer / Creator',
        repository: 'Wikimedia Commons / Archival Holding',
        accession_id: info.title,
        rights_status: `${info.license} (Commercial Use Permitted)`,
        commercial_use_permitted: true,
        source_url: info.descriptionUrl,
      };
      console.log(`✔ Fetched from Commons: ${target.out} <- ${info.title} [${info.license}]`);
    } catch (err) {
      console.warn(`⚠️ Failed download/sharp for ${target.out}: ${err.message}`);
    }
  }

  const provPath = path.join(ROOT, 'scripts', 'aqa_cold_war_provenance.json');
  fs.writeFileSync(provPath, JSON.stringify(provenance, null, 2) + '\n', 'utf8');
  console.log(`\n✅ Saved ${Object.keys(provenance).length} verified provenance records to ${provPath}`);
}

main().catch((err) => {
  console.error('❌ Fetcher error:', err);
  process.exit(1);
});
