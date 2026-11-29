/**
 * scripts/fetch_aqa_conflict_interwar_commons.cjs
 *
 * 1. Copies verified commercial-cleared interwar assets already on disk (`aqa_germany` / `great_war_part2`)
 *    into `public/images/aqa_conflict_interwar/` with exact preserved provenance.
 * 2. Fetches fresh commercial-cleared (PD / CC0 / CC BY / CC BY-SA) archival photographs and
 *    worldwide Public Domain political cartoons (author died <= 1955) from Wikimedia Commons,
 *    normalizes every image via Sharp to sRGB JPEG, and writes
 *    `scripts/aqa_conflict_interwar_provenance.json`.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_conflict_interwar');
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'TheHistoryRevisionHub/2.0 (https://historyrevisionhub.co.uk; educational archival curation)';

const AQA_GERMANY_PROV = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'aqa_germany_provenance.json'), 'utf8'),
);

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
    date: (meta.DateTimeOriginal?.value || meta.DateTime?.value || 'Interwar Era (1918–1939)').replace(/<[^>]+>/g, '').trim().slice(0, 80),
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
  {
    src: 'public/images/great_war_part2/gw2_l5_b0_compiegne_armistice_carriage_1918.jpg',
    out: 'l01_b1_compiegne_armistice_1918.jpg',
    prov: {
      artifact_title: 'Allied and German Delegates Standing Outside Marshal Foch’s Railway Carriage at Compiègne After the Armistice (11 November 1918)',
      date: '11 November 1918',
      creator: 'French Official War Photographer (ECPAD / Public Domain)',
      repository: 'Wikimedia Commons / Public Domain Archive',
      accession_id: 'File:Armistice_train.jpg',
      rights_status: 'Public Domain (Published 1918 — Copyright Expired Worldwide)',
      source_url: 'https://commons.wikimedia.org/wiki/File:Armistice_train.jpg',
    },
  },
  {
    src: 'public/images/great_war_part2/gw2_l5_s2_big_four_paris_1919.jpg',
    out: 'l01_banner_big_four_paris_1919.jpg',
    prov: {
      artifact_title: 'The Council of Four at the Paris Peace Conference: David Lloyd George, Vittorio Orlando, Georges Clemenceau, and Woodrow Wilson (May 1919)',
      date: '27 May 1919',
      creator: 'Edward N. Jackson (U.S. Army Signal Corps)',
      repository: 'U.S. National Archives / Wikimedia Commons',
      accession_id: 'File:Big_four.jpg',
      rights_status: 'Public Domain (U.S. Federal Government Work / Pre-1929 Publication)',
      source_url: 'https://commons.wikimedia.org/wiki/File:Big_four.jpg',
    },
  },
  {
    src: 'public/images/great_war_part2/gw2_ki6_woodrow_wilson_1919.jpg',
    out: 'ki_woodrow_wilson.jpg',
    prov: {
      artifact_title: 'Official Studio Portrait of U.S. President Woodrow Wilson (1919)',
      date: '1919',
      creator: 'Harris & Ewing',
      repository: 'Library of Congress Prints and Photographs Division',
      accession_id: 'LOC cph.3c11258',
      rights_status: 'Public Domain (Published 1919 / Harris & Ewing Collection)',
      source_url: 'https://commons.wikimedia.org/wiki/File:Thomas_Woodrow_Wilson,_Harris_%26_Ewing_bw_photo_portrait,_1919.jpg',
    },
  },
  {
    src: 'public/images/great_war_part2/gw2_l5_cameo_georges_clemenceau_portrait.jpg',
    out: 'ki_georges_clemenceau.jpg',
    prov: {
      artifact_title: 'Portrait of French Prime Minister Georges Clemenceau (c. 1919)',
      date: 'c. 1919',
      creator: 'Henri Manuel / Bain News Service',
      repository: 'Library of Congress / Wikimedia Commons',
      accession_id: 'LOC ggbain.27932',
      rights_status: 'Public Domain (Pre-1929 Archival Portrait)',
      source_url: 'https://commons.wikimedia.org/wiki/File:Georges_Clemenceau_1.jpg',
    },
  },
  {
    src: 'public/images/great_war_part2/gw2_l4_cameo_david_lloyd_george_portrait.jpg',
    out: 'ki_david_lloyd_george.jpg',
    prov: {
      artifact_title: 'Portrait of British Prime Minister David Lloyd George (c. 1919)',
      date: 'c. 1919',
      creator: 'George Grantham Bain Collection',
      repository: 'Library of Congress / Wikimedia Commons',
      accession_id: 'LOC ggbain.28691',
      rights_status: 'Public Domain (Pre-1929 Archival Portrait)',
      source_url: 'https://commons.wikimedia.org/wiki/File:David_Lloyd_George.jpg',
    },
  },
  {
    src: 'public/images/great_war_part2/gw2_l5_b3_john_maynard_keynes_1929.jpg',
    out: 'ki_john_maynard_keynes.jpg',
    prov: {
      artifact_title: 'Portrait Photograph of Economist John Maynard Keynes (c. 1920s)',
      date: 'c. 1920s',
      creator: 'Walter Benington / National Portrait Gallery Public Domain Archive',
      repository: 'Wikimedia Commons',
      accession_id: 'File:Keynes_1933.jpg',
      rights_status: 'Public Domain (Copyright Expired)',
      source_url: 'https://commons.wikimedia.org/wiki/File:Keynes_1933.jpg',
    },
  },
  {
    src: 'public/images/great_war_part2/gw2_l5_b2_treaty_of_versailles_english_cover_1919.jpg',
    out: 'l02_b1_versailles_treaty_cover_1919.jpg',
    prov: {
      artifact_title: 'Printed Title Page of the Treaty of Peace Between the Allied and Associated Powers and Germany (Treaty of Versailles, 28 June 1919)',
      date: '28 June 1919',
      creator: 'H.M. Stationery Office / Allied Peace Conference',
      repository: 'Wikimedia Commons',
      accession_id: 'File:Treaty_of_Versailles,_English_version.jpg',
      rights_status: 'Public Domain (1919 Official Treaty Publication / Crown Copyright Expired)',
      source_url: 'https://commons.wikimedia.org/wiki/File:Treaty_of_Versailles,_English_version.jpg',
    },
  },
  {
    src: 'public/images/great_war_part2/gw2_l5_s4_will_dyson_cannon_fodder_1919.jpg',
    out: 'l04_src_b_dyson_cannon_fodder_1919.jpg',
    prov: {
      artifact_title: 'Political Cartoon: "Peace and Future Cannon Fodder" by Will Dyson (Daily Herald, 17 May 1919)',
      date: '17 May 1919',
      creator: 'Will Dyson (1880–1938)',
      repository: 'Daily Herald / Wikimedia Commons',
      accession_id: 'File:Peace_and_future_cannon_fodder.jpg',
      rights_status: 'Public Domain Worldwide (Creator Died 1938 — Life + 70 Expired)',
      source_url: 'https://commons.wikimedia.org/wiki/File:Peace_and_future_cannon_fodder.jpg',
    },
  },
  {
    src: 'public/images/aqa_germany/l03_b2_versailles_signing_1919.jpg',
    out: 'unit_cover_versailles_hall_of_mirrors_1919.jpg',
    prov: AQA_GERMANY_PROV['/images/aqa_germany/l03_b2_versailles_signing_1919.jpg'],
  },
  {
    src: 'public/images/aqa_germany/l03_src_a_reichstag_versailles_protest_1919.jpg',
    out: 'l03_b1_german_protest_versailles_1919.jpg',
    prov: AQA_GERMANY_PROV['/images/aqa_germany/l03_src_a_reichstag_versailles_protest_1919.jpg'],
  },
  {
    src: 'public/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg',
    out: 'l03_b2_ruhr_occupation_1923.jpg',
    prov: AQA_GERMANY_PROV['/images/aqa_germany/l03_banner_ruhr_occupation_dortmund_1923.jpg'],
  },
  {
    src: 'public/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg',
    out: 'l07_banner_locarno_1925.jpg',
    prov: AQA_GERMANY_PROV['/images/aqa_germany/l04_banner_locarno_treaties_1925.jpg'],
  },
  {
    src: 'public/images/aqa_germany/l04_b3_stresemann_geneva_1926.jpg',
    out: 'l07_b1_stresemann_league_1926.jpg',
    prov: AQA_GERMANY_PROV['/images/aqa_germany/l04_b3_stresemann_geneva_1926.jpg'],
  },
  {
    src: 'public/images/aqa_germany/l04_src_b_kellogg_briand_1928.jpg',
    out: 'l07_b2_kellogg_briand_1928.jpg',
    prov: AQA_GERMANY_PROV['/images/aqa_germany/l04_src_b_kellogg_briand_1928.jpg'],
  },
  {
    src: 'public/images/aqa_germany/ki_gustav_stresemann.jpg',
    out: 'ki_gustav_stresemann.jpg',
    prov: AQA_GERMANY_PROV['/images/aqa_germany/ki_gustav_stresemann.jpg'],
  },
  {
    src: 'public/images/aqa_germany/ki_adolf_hitler.jpg',
    out: 'ki_adolf_hitler.jpg',
    prov: AQA_GERMANY_PROV['/images/aqa_germany/ki_adolf_hitler.jpg'],
  },
];

// 2. Fresh Wikimedia Commons targets (strictly PD / CC0 / CC BY / CC BY-SA)
const COMMONS_TARGETS = [
  // PART 1: Peacemaking 1918–19
  {
    out: 'l01_b2_devastated_france_1918.jpg',
    candidates: ['File:Ypres_1919.jpg', 'File:Ruins_of_Ypres_1919.jpg', 'File:Vaux-devant-Damloup_1918.jpg'],
    searchFallback: 'Ypres ruins 1918 OR 1919 postcard',
  },
  {
    out: 'l01_src_c_wilson_overweighted_punch_1919.jpg',
    candidates: [
      'File:Punch_-_Overweighted_(1919).jpg',
      'File:Overweighted_(Punch_1919).jpg',
      'File:Woodrow_Wilson_dove_League_of_Nations_Punch_1919.jpg',
    ],
    searchFallback: 'Punch 1919 Woodrow Wilson League of Nations dove',
  },
  {
    out: 'l02_banner_versailles_crowd_1919.jpg',
    candidates: [
      'File:Treaty_of_Versailles_Signing,_Hall_of_Mirrors.jpg',
      'File:Versailles_1919_crowds.jpg',
      'File:Peace_conference_Paris_1919.jpg',
    ],
    searchFallback: 'Paris Peace Conference 1919 Quai d Orsay OR Versailles',
  },
  {
    out: 'l02_b4_german_weapons_destroyed_1919.jpg',
    candidates: [
      'File:Destroyed_German_aircraft_after_WW1.jpg',
      'File:Bundesarchiv_Bild_183-R15262,_Waffenvernichtung.jpg',
      'File:German_submarines_surrendered_Harwich_1918.jpg',
    ],
    searchFallback: 'surrendered German submarines 1918 OR German guns surrendered 1919',
  },
  {
    out: 'l02_src_b_versailles_cartoon_1919.jpg',
    candidates: [
      'File:Clemenceau_as_a_vampire.jpg',
      'File:Simplicissimus_Clemenceau_1919.jpg',
      'File:Versailles_treaty_cartoon_1919.jpg',
    ],
    searchFallback: 'Treaty of Versailles political cartoon 1919',
  },
  {
    out: 'l03_banner_paris_treaties_1919.jpg',
    candidates: [
      'File:Signing_of_the_Treaty_of_Saint-Germain.jpg',
      'File:Treaty_of_Trianon_signing.jpg',
      'File:Chateau_de_Saint-Germain-en-Laye_1919.jpg',
    ],
    searchFallback: 'Treaty of Saint-Germain 1919 OR Treaty of Trianon 1920',
  },
  {
    out: 'l03_b4_masaryk_czechoslovakia_1918.jpg',
    candidates: [
      'File:T._G._Masaryk_1918.jpg',
      'File:Tomas_Garrigue_Masaryk_1918.jpg',
      'File:Prague_28_October_1918.jpg',
    ],
    searchFallback: 'Prague 28 October 1918 Czechoslovakia independence',
  },
  {
    out: 'l04_banner_paris_conference_table_1919.jpg',
    candidates: [
      'File:Paris_Peace_Conference_1919_plenary_session.jpg',
      'File:Opening_of_the_Paris_Peace_Conference_1919.jpg',
      'File:Orpen_Signing_of_Peace_in_the_Hall_of_Mirrors.jpg',
    ],
    searchFallback: 'William Orpen Signing of Peace Hall of Mirrors',
  },
  {
    out: 'l04_b2_danzig_free_city_1920.jpg',
    candidates: [
      'File:Danzig_Langer_Markt_1920.jpg',
      'File:Freie_Stadt_Danzig_1920.jpg',
      'File:Gdansk_1920s.jpg',
    ],
    searchFallback: 'Danzig 1920 OR 1925 harbour',
  },

  // PART 2: League of Nations 1920–36
  {
    out: 'l05_banner_league_assembly_geneva_1920.jpg',
    candidates: [
      'File:League_of_Nations_Assembly_1920.jpg',
      'File:First_Assembly_of_the_League_of_Nations.jpg',
      'File:League_of_Nations_Opening_Session_1920.jpg',
    ],
    searchFallback: 'League of Nations Assembly Geneva 1920 OR 1926',
  },
  {
    out: 'l05_b2_palais_wilson_geneva.jpg',
    candidates: [
      'File:Palais_Wilson_Geneva_1920s.jpg',
      'File:League_of_Nations_headquarters_Geneva.jpg',
      'File:Palais_des_Nations_Geneva_1936.jpg',
    ],
    searchFallback: 'League of Nations headquarters Geneva Palais',
  },
  {
    out: 'l05_b3_peace_palace_hague.jpg',
    candidates: [
      'File:Peace_Palace_The_Hague_1920.jpg',
      'File:Vredespaleis_Den_Haag_1913.jpg',
      'File:Peace_Palace_The_Hague.jpg',
    ],
    searchFallback: 'Vredespaleis Peace Palace Hague postcard',
  },
  {
    out: 'l05_src_b_gap_in_the_bridge_1919.jpg',
    candidates: [
      'File:The_Gap_in_the_Bridge.png',
      'File:The_Gap_in_the_Bridge.jpg',
      'File:Gap_in_the_Bridge_Punch_1919.jpg',
    ],
    searchFallback: 'Gap in the Bridge Punch 1919',
  },
  {
    out: 'l05_src_d_us_senate_league_cartoon_1919.jpg',
    candidates: [
      'File:League_of_Nations_cartoon_1919.jpg',
      'File:Berryman_League_of_Nations_cartoon.jpg',
      'File:Interrupting_the_Ceremony.jpg',
    ],
    searchFallback: 'League of Nations cartoon 1919 OR 1920 Senate',
  },
  {
    out: 'l06_banner_upper_silesia_plebiscite_1921.jpg',
    candidates: [
      'File:Upper_Silesia_plebiscite_1921.jpg',
      'File:Oberschlesien_Abstimmung_1921.jpg',
      'File:Bundesarchiv_Bild_146-1985-021-15,_Oberschlesien,_Abstimmung.jpg',
    ],
    searchFallback: 'Oberschlesien Abstimmung 1921 OR Upper Silesia plebiscite 1921',
  },
  {
    out: 'l06_b3_corfu_italian_occupation_1923.jpg',
    candidates: [
      'File:Corfu_incident_1923.jpg',
      'File:Italian_occupation_of_Corfu_1923.jpg',
      'File:Corfu_fortress_1923.jpg',
    ],
    searchFallback: 'Corfu 1923 Italian OR Corfu old fortress 1920',
  },
  {
    out: 'l06_b5_nansen_passport_refugees.jpg',
    candidates: [
      'File:Nansen_passport.jpg',
      'File:Nansenpassport.jpg',
      'File:Fridtjof_Nansen_refugees.jpg',
    ],
    searchFallback: 'Nansen passport OR Nansen refugees League of Nations',
  },
  {
    out: 'l07_b4_wall_street_crash_1929.jpg',
    candidates: [
      'File:Crowd_outside_nyse.jpg',
      'File:Wall_Street_Crash_1929.jpg',
      'File:Black_Tuesday_1929.jpg',
    ],
    searchFallback: 'Wall Street crowd October 1929 NYSE',
  },
  {
    out: 'l07_src_d_disarmament_conference_1932.jpg',
    candidates: [
      'File:World_Disarmament_Conference_Geneva_1932.jpg',
      'File:Geneva_Disarmament_Conference_1932.jpg',
      'File:Disarmament_Conference_1932.jpg',
    ],
    searchFallback: 'Disarmament Conference Geneva 1932',
  },
  {
    out: 'l08_banner_japanese_troops_mukden_1931.jpg',
    candidates: [
      'File:Japanese_troops_entering_Shenyang.jpg',
      'File:Mukden_Incident_1931.jpg',
      'File:Japanese_troops_Mukden_1931.jpg',
    ],
    searchFallback: 'Japanese troops Mukden OR Shenyang 1931',
  },
  {
    out: 'l08_b2_lytton_commission_manchuria_1932.jpg',
    candidates: [
      'File:Lytton_Commission_Mukden_1932.jpg',
      'File:Lytton_Commission_1932.jpg',
      'File:Lytton_Commission_inspecting_railway.jpg',
    ],
    searchFallback: 'Lytton Commission 1932 Manchuria',
  },
  {
    out: 'l08_b3_matsuoka_league_walkout_1933.jpg',
    candidates: [
      'File:Yosuke_Matsuoka_League_of_Nations_1933.jpg',
      'File:Matsuoka_Geneva_1933.jpg',
      'File:Japan_leaves_League_of_Nations_1933.jpg',
    ],
    searchFallback: 'Matsuoka League of Nations 1933',
  },
  {
    out: 'l08_b4_italian_troops_abyssinia_1935.jpg',
    candidates: [
      'File:Italian_troops_Ethiopia_1935.jpg',
      'File:Second_Italo-Ethiopian_War_1935.jpg',
      'File:Ethiopian_soldiers_1935.jpg',
    ],
    searchFallback: 'Italo-Ethiopian War 1935 OR 1936 Ethiopia',
  },
  {
    out: 'l08_src_b_haile_selassie_geneva_1936.jpg',
    candidates: [
      'File:Haile_Selassie_at_the_League_of_Nations_1936.jpg',
      'File:Haile_Selassie_League_of_Nations_June_1936.jpg',
      'File:Haile_Selassie_Geneva_1936.jpg',
    ],
    searchFallback: 'Haile Selassie League of Nations 1936',
  },

  // PART 3: Origins & Outbreak of WWII 1933–39
  {
    out: 'l09_banner_rhineland_remilitarisation_1936.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_183-R99071,_Remilitarisierung_des_Rheinlandes.jpg',
      'File:German_troops_Rhineland_1936.jpg',
      'File:Bundesarchiv_Bild_102-17782,_Köln,_Einmarsch_deutscher_Truppen.jpg',
    ],
    searchFallback: 'Bundesarchiv Remilitarisierung Rheinland 1936',
  },
  {
    out: 'l09_b2_german_rearmament_1935.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_183-H28551,_Wehrmacht_Parade.jpg',
      'File:Bundesarchiv_Bild_102-16748,_Wehrpflicht_1935.jpg',
      'File:Wehrmacht_1935_rearmament.jpg',
    ],
    searchFallback: 'Bundesarchiv Wehrmacht 1935 OR 1936 Parade',
  },
  {
    out: 'l09_b3_saar_plebiscite_1935.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_183-R98574,_Saarabstimmung.jpg',
      'File:Saar_plebiscite_1935.jpg',
      'File:Saarabstimmung_1935.jpg',
    ],
    searchFallback: 'Saarabstimmung 1935 Bundesarchiv',
  },
  {
    out: 'l10_banner_anschluss_vienna_1938.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_183-1987-0922-500,_Wien,_Heldenplatz,_Anschluss.jpg',
      'File:Anschluss_Vienna_1938.jpg',
      'File:Bundesarchiv_Bild_146-1972-048-06,_Anschluss_Österreichs.jpg',
    ],
    searchFallback: 'Bundesarchiv Anschluss Wien 1938',
  },
  {
    out: 'l10_b1_guernica_ruins_1937.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_183-H25224,_Guernica,_Ruinen.jpg',
      'File:Guernica_ruins_1937.jpg',
      'File:Ruins_of_Guernica_1937.jpg',
    ],
    searchFallback: 'Guernica ruins 1937 Bundesarchiv',
  },
  {
    out: 'l10_b2_hitler_mussolini_axis_1937.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_183-H12631,_Besuch_Benito_Mussolini_in_München.jpg',
      'File:Hitler_Mussolini_Munich_1937.jpg',
      'File:Bundesarchiv_Bild_146-1969-065-24,_Hitler_und_Mussolini.jpg',
    ],
    searchFallback: 'Bundesarchiv Hitler Mussolini 1937 OR 1938',
  },
  {
    out: 'l10_src_c_anschluss_ballot_1938.jpg',
    candidates: [
      'File:Stimmzettel-Anschluss.jpg',
      'File:Anschluss_plebiscite_ballot_1938.jpg',
      'File:Volksabstimmung_10_April_1938_Stimmzettel.jpg',
    ],
    searchFallback: 'Stimmzettel Anschluss 1938',
  },
  {
    out: 'l11_banner_munich_conference_1938.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_183-R69173,_Münchener_Abkommen,_Staatschefs.jpg',
      'File:Munich_Agreement_1938.jpg',
      'File:Chamberlain_Daladier_Hitler_Mussolini_1938.jpg',
    ],
    searchFallback: 'Münchener Abkommen 1938 Chamberlain Hitler',
  },
  {
    out: 'l11_b2_chamberlain_heston_1938.jpg',
    candidates: [
      'File:Chamberlain_at_Heston_Aerodrome_1938.jpg',
      'File:Neville_Chamberlain_Peace_for_our_time_1938.jpg',
      'File:Neville_Chamberlain_holding_Munich_Agreement.jpg',
    ],
    searchFallback: 'Neville Chamberlain Heston 1938 OR Munich paper',
  },
  {
    out: 'l11_b5_german_troops_prague_1939.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_183-E04199,_Prag,_Einmarsch_deutscher_Truppen.jpg',
      'File:German_troops_Prague_March_1939.jpg',
      'File:Prague_15_March_1939.jpg',
    ],
    searchFallback: 'Prag 1939 Einmarsch Bundesarchiv OR Prague March 1939',
  },
  {
    out: 'l11_src_c_appeasement_cartoon_berryman_1938.jpg',
    candidates: [
      'File:Berryman_Munich_1938.jpg',
      'File:Clifford_Berryman_1938_Hitler.jpg',
      'File:Clifford_Berryman_1939_Europe.jpg',
    ],
    searchFallback: 'Clifford Berryman Hitler OR Chamberlain OR Europe 1938 1939',
  },
  {
    out: 'l12_banner_nazi_soviet_pact_1939.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_183-H27337,_Moskau,_Stalin_und_Ribbentrop_im_Kreml.jpg',
      'File:Molotov-Ribbentrop_Pact_signing_1939.jpg',
      'File:Bundesarchiv_Bild_183-S52480,_Unterzeichnung_des_deutsch-sowjetischen_Nichtangriffspakts.jpg',
    ],
    searchFallback: 'Ribbentrop Stalin Molotov 1939 Moskau',
  },
  {
    out: 'l12_b3_invasion_of_poland_1939.jpg',
    candidates: [
      'File:Bundesarchiv_Bild_183-S55480,_Polen,_Grenze,_Beseitigung_Schlagbaum.jpg',
      'File:German_soldiers_removing_Polish_border_barrier_1939.jpg',
      'File:Schleswig-Holstein_Westerplatte_1939.jpg',
    ],
    searchFallback: 'Bundesarchiv Polen 1939 Schlagbaum OR Westerplatte 1939',
  },
  {
    out: 'l12_src_a_berryman_honeymoon_1939.jpg',
    candidates: [
      'File:Wonder_how_long_the_honeymoon_will_last.jpg',
      'File:Berryman_Hitler_Stalin_1939.jpg',
      'File:Clifford_Berryman_1939_Stalin_Hitler.jpg',
    ],
    searchFallback: 'Wonder how long the honeymoon will last Berryman',
  },
  {
    out: 'l12_b4_britain_declares_war_1939.jpg',
    candidates: [
      'File:Chamberlain_broadcasts_war_1939.jpg',
      'File:Daily_Mail_war_declared_September_1939.jpg',
      'File:London_crowds_Downing_Street_3_September_1939.jpg',
    ],
    searchFallback: '3 September 1939 Britain war OR London air raid shelter 1939',
  },

  // KEY INDIVIDUAL PORTRAITS (additional to local copies)
  {
    out: 'ki_fridtjof_nansen.jpg',
    candidates: ['File:Fridtjof_Nansen_LOC_03377u-3.jpg', 'File:Fridtjof_Nansen_1922.jpg', 'File:Fridtjof_Nansen.jpg'],
    searchFallback: 'Fridtjof Nansen portrait',
  },
  {
    out: 'ki_rachel_crowdy.jpg',
    candidates: ['File:Dame_Rachel_Crowdy.jpg', 'File:Rachel_Crowdy.jpg', 'File:Rachel_Crowdy_LOC.jpg'],
    searchFallback: 'Rachel Crowdy League of Nations',
  },
  {
    out: 'ki_aristide_briand.jpg',
    candidates: ['File:Aristide_Briand_1926.jpg', 'File:Aristide_Briand_c1925.jpg', 'File:Aristide_Briand.jpg'],
    searchFallback: 'Aristide Briand portrait',
  },
  {
    out: 'ki_lord_lytton.jpg',
    candidates: ['File:Victor_Bulwer-Lytton,_2nd_Earl_of_Lytton.jpg', 'File:Lord_Lytton_1932.jpg'],
    searchFallback: 'Victor Bulwer-Lytton Earl of Lytton',
  },
  {
    out: 'ki_haile_selassie.jpg',
    candidates: ['File:Haile_Selassie_I_of_Ethiopia_1930.jpg', 'File:Haile_Selassie_1936.jpg', 'File:Haile_Selassie_I.jpg'],
    searchFallback: 'Haile Selassie portrait 1930 OR 1936',
  },
  {
    out: 'ki_benito_mussolini.jpg',
    candidates: ['File:Benito_Mussolini_portrait.jpg', 'File:Mussolini_mezzobusto.jpg', 'File:Benito_Mussolini_1930.jpg'],
    searchFallback: 'Benito Mussolini portrait 1930s',
  },
  {
    out: 'ki_kurt_schuschnigg.jpg',
    candidates: ['File:Kurt_Schuschnigg_1936.jpg', 'File:Kurt_von_Schuschnigg.jpg', 'File:Kurt_Schuschnigg.jpg'],
    searchFallback: 'Kurt Schuschnigg portrait',
  },
  {
    out: 'ki_edvard_benes.jpg',
    candidates: ['File:Edvard_Benes_1935.jpg', 'File:Edvard_Beneš_portrait.jpg', 'File:Edvard_Benes.jpg'],
    searchFallback: 'Edvard Benes portrait 1930s',
  },
  {
    out: 'ki_neville_chamberlain.jpg',
    candidates: ['File:Neville_Chamberlain_1938.jpg', 'File:Arthur_Neville_Chamberlain.jpg', 'File:Neville_Chamberlain_portrait.jpg'],
    searchFallback: 'Neville Chamberlain portrait 1938',
  },
  {
    out: 'ki_winston_churchill.jpg',
    candidates: ['File:Winston_Churchill_1939.jpg', 'File:Sir_Winston_Churchill_-_19086236948.jpg', 'File:Winston_Churchill_c1935.jpg'],
    searchFallback: 'Winston Churchill 1939 OR 1940 IWM',
  },
  {
    out: 'ki_joseph_stalin.jpg',
    candidates: ['File:Joseph_Stalin_1937.jpg', 'File:Stalin_1932.jpg', 'File:Iosif_Stalin_1935.jpg'],
    searchFallback: 'Joseph Stalin portrait 1932 OR 1937',
  },
  {
    out: 'ki_eleanor_rathbone.jpg',
    candidates: ['File:Eleanor_Rathbone_1930s.jpg', 'File:Eleanor_Rathbone.jpg'],
    searchFallback: 'Eleanor Rathbone MP',
  },
];

async function main() {
  const provenance = {};

  console.log('--- Copying 16 already-cleared local assets ---');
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
    provenance[`/images/aqa_conflict_interwar/${item.out}`] = item.prov;
    console.log(`  ✔ Copied & normalized ${item.out}`);
  }

  console.log('\n--- Fetching fresh commercial-cleared Wikimedia Commons assets ---');
  const failed = [];
  for (const t of COMMONS_TARGETS) {
    const dstAbs = path.join(OUT_DIR, t.out);
    let found = null;
    for (const cand of t.candidates || []) {
      try {
        found = await queryCommonsFile(cand);
        if (found) break;
      } catch (e) {
        // ignore and try next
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
      provenance[`/images/aqa_conflict_interwar/${t.out}`] = {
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

  const provPath = path.join(ROOT, 'scripts', 'aqa_conflict_interwar_provenance.json');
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
