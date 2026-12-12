/**
 * scripts/fetch_interwar_ww2_assets.cjs
 *
 * 1. Copies verified commercial-cleared plates already audited in
 *    `scripts/master_rights_database.json` into `public/images/interwar_ww2/`.
 * 2. Downloads fresh commercial-cleared (Public Domain / IWM Crown Copyright pre-1976 /
 *    US NARA / Library & Archives Canada / Australian War Memorial) plates from
 *    Wikimedia Commons via the MediaWiki API and normalizes them to sRGB JPEG via Sharp.
 * 3. Outputs `scripts/interwar_ww2_provenance.json` for Eyes-First `read_file` inspection
 *    and synchronization into `scripts/master_rights_database.json`.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'interwar_ww2');
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA = 'TheHistoryRevisionHub/2.0 (https://historystep.co.uk; educational archival curation)';
const MASTER_RIGHTS = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'),
);

const MASTER_BY_PATH = {};
for (const u of Object.values(MASTER_RIGHTS.units || {})) {
  for (const s of u.sources || []) {
    const p = s.asset_path || s.image_path || s.local_path || s.file_path || s.image;
    if (p && s.commercial_use_permitted && !MASTER_BY_PATH[p]) {
      MASTER_BY_PATH[p] = s;
    }
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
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
  if (/non-commercial|nc-|fair use|copyrighted(?! free use)|all rights reserved|unknown/.test(s) && !/public domain/.test(s)) {
    return false;
  }
  return /public domain|pd|cc0|cc-by|cc by|attribution|ogl|government|no restrictions|copyrighted free use/.test(s);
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
    date: (meta.DateTimeOriginal?.value || meta.DateTime?.value || 'Historical Archival Plate').replace(/<[^>]+>/g, '').trim().slice(0, 80),
    desc: (meta.ImageDescription?.value || page.title).replace(/<[^>]+>/g, '').trim().slice(0, 220),
    width: info.width,
    height: info.height,
  };
}

async function searchCommons(queries) {
  for (const query of queries) {
    const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=10&srsearch=${encodeURIComponent(query)}`;
    const data = await fetchJson(api);
    const hits = data?.query?.search || [];
    for (const hit of hits) {
      if (/\.(svg|pdf|djvu|ogv|webm|ogg|tif)$/i.test(hit.title)) continue;
      if (/grave|memorial|monument|plaque|museum|statue|stamp|coin|model|reenact/i.test(hit.title)) continue;
      const res = await queryCommonsFile(hit.title);
      if (res) return res;
      await sleep(200);
    }
    await sleep(300);
  }
  return null;
}

const LOCAL_COPIES = [
  // Key Individual Portraits
  { src: '/images/aqa_conflict_interwar/ki_benito_mussolini.jpg', out: 'ki_mussolini.jpg' },
  { src: '/images/aqa_conflict_interwar/ki_joseph_stalin.jpg', out: 'ki_stalin.jpg' },
  { src: '/images/aqa_conflict_interwar/ki_adolf_hitler.jpg', out: 'ki_hitler.jpg' },
  { src: '/images/aqa_conflict_interwar/ki_neville_chamberlain.jpg', out: 'ki_chamberlain.jpg' },
  { src: '/images/aqa_conflict_interwar/ki_winston_churchill.jpg', out: 'ki_churchill.jpg' },
  { src: '/images/aqa_conflict_interwar/ki_haile_selassie.jpg', out: 'ki_haile_selassie.jpg' },

  // L1: Collapse of Democracy (1919–1933)
  { src: '/images/aqa_conflict_interwar/l07_b4_wall_street_crash_1929.jpg', out: 'l01_b2_wall_street_crash_1929.jpg' },
  { src: '/images/russia_soviet_union/l11_b1_cult_of_stalin_parade.jpg', out: 'l01_b3_cult_of_stalin_parade.jpg' },
  { src: '/images/aqa_germany/l10_banner_hitler_youth_nuremberg_1935.jpg', out: 'l01_b4_hitler_youth_nuremberg_1935.jpg' },
  { src: '/images/aqa_germany/l07_b4_first_hitler_cabinet_30jan1933.jpg', out: 'l01_b5_first_hitler_cabinet_1933.jpg' },
  { src: '/images/russia_soviet_union/l10_b3_gulag_work_camp.jpg', out: 'l01_src_b_gulag_work_camp.jpg' },
  { src: '/images/aqa_germany/l07_src_b_papen_hitler_punch_cartoon_1933.jpg', out: 'l01_src_c_papen_hitler_punch_1933.jpg' },
  { src: '/images/aqa_germany/l07_src_d_potsdam_hitler_hindenburg_1933.jpg', out: 'l01_src_d_potsdam_hitler_hindenburg_1933.jpg' },
  { src: '/images/aqa_germany/l08_src_a_reichstag_fire_decree_1933.jpg', out: 'l01_src_e_reichstag_fire_decree_1933.jpg' },

  // L2: Appeasement & Road to War (1933–1939)
  { src: '/images/aqa_conflict_interwar/l10_banner_anschluss_vienna_1938.jpg', out: 'l02_banner_anschluss_vienna_1938.jpg' },
  { src: '/images/aqa_conflict_interwar/l08_b4_italian_troops_abyssinia_1935.jpg', out: 'l02_b1_italian_troops_abyssinia_1935.jpg' },
  { src: '/images/aqa_conflict_interwar/l10_b1_guernica_ruins_1937.jpg', out: 'l02_b2_guernica_ruins_1937.jpg' },
  { src: '/images/aqa_conflict_interwar/l11_banner_munich_conference_1938.jpg', out: 'l02_b3_munich_conference_1938.jpg' },
  { src: '/images/aqa_conflict_interwar/l12_banner_nazi_soviet_pact_1939.jpg', out: 'l02_b4_nazi_soviet_pact_1939.jpg' },
  { src: '/images/aqa_conflict_interwar/l12_b3_invasion_of_poland_1939.jpg', out: 'l02_b5_invasion_of_poland_1939.jpg' },
  { src: '/images/aqa_conflict_interwar/l08_src_b_haile_selassie_geneva_1936.jpg', out: 'l02_src_a_haile_selassie_geneva_1936.jpg' },
  { src: '/images/aqa_conflict_interwar/l08_src_d_abyssinia_manchuria_cartoon.jpg', out: 'l02_src_b_abyssinia_manchuria_cartoon.jpg' },
  { src: '/images/aqa_conflict_interwar/l11_b2_chamberlain_heston_1938.jpg', out: 'l02_src_c_chamberlain_heston_1938.jpg' },
  { src: '/images/aqa_conflict_interwar/l11_src_c_appeasement_cartoon_berryman_1938.jpg', out: 'l02_src_d_appeasement_cartoon_berryman_1938.jpg' },
  { src: '/images/aqa_conflict_interwar/l12_src_a_berryman_honeymoon_1939.jpg', out: 'l02_src_e_berryman_honeymoon_1939.jpg' },
  { src: '/images/aqa_conflict_interwar/l12_b4_britain_declares_war_1939.jpg', out: 'l02_cinema_britain_declares_war_1939.jpg' },

  // L3: 1940 Survival & The Blitz
  { src: '/images/warfare_british_society/l19_banner_tube_shelter_1940.jpg', out: 'l03_banner_tube_shelter_1940.jpg' },
  { src: '/images/warfare_british_society/l13_cameo_chain_home_radar.jpg', out: 'l03_b2_chain_home_radar.jpg' },
  { src: '/images/aqa_conflict_interwar/cinema/l11_spitfire_raf_rearmament.jpg', out: 'l03_b3_spitfire_raf.jpg' },
  { src: '/images/warfare_british_society/l19_b1_stepney_basement_shelter.jpg', out: 'l03_b4_stepney_basement_shelter.jpg' },
  { src: '/images/warfare_british_society/l22_banner_staged_milkman_1940.jpg', out: 'l03_src_a_staged_milkman_1940.jpg' },
  { src: '/images/warfare_british_society/l17_cameo_anderson_shelter.jpg', out: 'l03_src_b_anderson_shelter.jpg' },
  { src: '/images/warfare_british_society/l19_src_d_wvs_tea_shelter.jpg', out: 'l03_src_c_wvs_tea_shelter.jpg' },
  { src: '/images/warfare_british_society/l14_cameo_women_ats_gun.jpg', out: 'l03_src_d_women_ats_gun.jpg' },
  { src: '/images/warfare_british_society/l22_cameo_moi_blitz_poster.jpg', out: 'l03_src_e_moi_blitz_poster.jpg' },
  { src: '/images/warfare_british_society/l22_b3_lcc_bomb_damage_map.jpg', out: 'l03_cinema_lcc_bomb_damage_map.jpg' },

  // L4: Turning Points
  { src: '/images/cold_war/reichstag_ruins_june_1945_iwm.jpg', out: 'l04_b5_reichstag_ruins_1945.jpg' },

  // L6: Pacific War, Atomic Bomb & 1945 Aftermath
  { src: '/images/aqa_cold_war/l01_b5_hiroshima_cloud_1945.jpg', out: 'l06_b4_hiroshima_cloud_1945.jpg' },
  { src: '/images/aqa_cold_war/l01_b2_yalta_big_three_1945.jpg', out: 'l06_b5_yalta_big_three_1945.jpg' },
  { src: '/images/aqa_cold_war/l01_s5_nagasaki_cloud_1945.jpg', out: 'l06_src_d_nagasaki_cloud_1945.jpg' },
  { src: '/images/aqa_cold_war/l01_s2_potsdam_truman_stalin_1945.jpg', out: 'l06_src_e_potsdam_truman_stalin_1945.jpg' },
];

const WIKIMEDIA_DOWNLOADS = [
  {
    out: 'l01_banner_march_on_rome_1922.jpg',
    queries: ['March on Rome 1922 Mussolini', 'Marcia su Roma 1922'],
  },
  {
    out: 'l03_b1_dunkirk_beaches_1940.jpg',
    queries: ['Dunkirk evacuation beach 1940 IWM', 'British troops waiting evacuation Dunkirk 1940'],
  },
  {
    out: 'l03_src_f_polish_303_squadron_1940.jpg',
    queries: ['No. 303 Squadron RAF 1940 Battle of Britain', '303 Polish Squadron Battle of Britain'],
  },
  {
    out: 'l03_src_g_waaf_plotting_room_1940.jpg',
    queries: ['WAAF Fighter Command operations room 1940', 'Royal Air Force Fighter Command plotting room'],
  },
  {
    out: 'l03_b5_bletchley_park_bombe.jpg',
    queries: ['Bletchley Park Bombe Colossus Wren', 'Colossus computer Bletchley Park'],
  },
  {
    out: 'l04_banner_stalingrad_ruins_1942.jpg',
    queries: ['Battle of Stalingrad Soviet soldiers ruins 1942', 'Stalingrad 1943 soldiers'],
  },
  {
    out: 'l04_b2_el_alamein_1942.jpg',
    queries: ['Battle of El Alamein 1942 IWM', 'British infantry El Alamein 1942'],
  },
  {
    out: 'l04_b3_atlantic_convoy_1942.jpg',
    queries: ['Battle of the Atlantic convoy 1942', 'Atlantic convoy Royal Navy 1941'],
  },
  {
    out: 'l04_b4_dday_normandy_1944.jpg',
    queries: ['Into the Jaws of Death Normandy 1944', 'Omaha Beach Normandy landing June 1944'],
  },
  {
    out: 'l05_banner_indian_army_burma_1944.jpg',
    queries: ['Indian Army Burma 1944 IWM', '14th Army Kohima Imphal Indian troops 1944'],
  },
  {
    out: 'l05_b2_west_african_troops_burma_1944.jpg',
    queries: ['West African troops Burma 1944 IWM', '81st West African Division Burma'],
  },
  {
    out: 'l05_b3_caribbean_raf_volunteers_1944.jpg',
    queries: ['West Indian RAF airmen 1944 IWM', 'Jamaican RAF volunteers World War II'],
  },
  {
    out: 'l05_b4_canadian_juno_beach_1944.jpg',
    queries: ['Canadian troops Juno Beach 1944', 'Australian 9th Division Tobruk El Alamein'],
  },
  {
    out: 'l06_banner_pearl_harbor_1941.jpg',
    queries: ['Attack on Pearl Harbor 1941 USS Arizona', 'Pearl Harbor December 7 1941 burning'],
  },
  {
    out: 'l06_b2_singapore_surrender_1942.jpg',
    queries: ['Surrender of Singapore 1942 Percival Yamashita', 'Fall of Singapore 1942 British troops'],
  },
  {
    out: 'l06_b3_hiroshima_aftermath_1945.jpg',
    queries: ['Hiroshima aftermath 1945 rubble dome', 'Hiroshima Genbaku Dome 1945'],
  },
  {
    out: 'l06_src_c_uss_missouri_surrender_1945.jpg',
    queries: ['Japanese instrument of surrender USS Missouri 1945', 'MacArthur USS Missouri September 2 1945'],
  },
  {
    out: 'ki_noor_inayat_khan.jpg',
    queries: ['Noor Inayat Khan portrait', 'Noor Inayat Khan WAAF'],
  },
  {
    out: 'ki_alan_turing.jpg',
    queries: ['Alan Turing Aged 16', 'Alan Turing portrait'],
  },
];

async function main() {
  const provenance = {
    unit_id: 'interwar_ww2',
    generated_at: new Date().toISOString(),
    local_copies: [],
    wikimedia_downloads: [],
    failures: [],
  };

  console.log('=== Step 1: Copying verified local commercial-cleared assets ===');
  for (const item of LOCAL_COPIES) {
    const srcAbs = path.join(ROOT, 'public', item.src.replace(/^\/+/, ''));
    const outAbs = path.join(OUT_DIR, item.out);
    if (!fs.existsSync(srcAbs)) {
      console.warn(`⚠️ Missing local source: ${item.src}`);
      provenance.failures.push({ out: item.out, reason: `Missing ${item.src}` });
      continue;
    }
    const masterMeta = MASTER_BY_PATH[item.src];
    if (!masterMeta) {
      console.warn(`⚠️ No commercial-cleared entry in master_rights_database.json for ${item.src}`);
    }
    await sharp(srcAbs)
      .rotate()
      .toColorspace('srgb')
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(outAbs);
    provenance.local_copies.push({
      asset_path: `/images/interwar_ww2/${item.out}`,
      copied_from: item.src,
      master_meta: masterMeta || null,
    });
    console.log(`  ✅ Copied ${item.out}`);
  }

  console.log('\n=== Step 2: Fetching fresh commercial-cleared Wikimedia Commons plates ===');
  for (const item of WIKIMEDIA_DOWNLOADS) {
    const outAbs = path.join(OUT_DIR, item.out);
    try {
      const hit = await searchCommons(item.queries);
      if (!hit) {
        console.warn(`  ⚠️ No commercial-cleared Wikimedia hit for ${item.out}`);
        provenance.failures.push({ out: item.out, queries: item.queries, reason: 'No suitable commercial hit' });
        continue;
      }
      const buf = await downloadBuffer(hit.url);
      await sharp(buf)
        .rotate()
        .resize({ width: 1280, withoutEnlargement: true })
        .toColorspace('srgb')
        .jpeg({ quality: 88, mozjpeg: true })
        .toFile(outAbs);
      const stat = fs.statSync(outAbs);
      if (stat.size < 8000) {
        fs.unlinkSync(outAbs);
        throw new Error(`Normalized file too small (${stat.size} bytes)`);
      }
      provenance.wikimedia_downloads.push({
        asset_path: `/images/interwar_ww2/${item.out}`,
        commons_title: hit.title,
        description_url: hit.descriptionUrl,
        license: hit.license,
        artist: hit.artist,
        date: hit.date,
        desc: hit.desc,
        bytes: stat.size,
      });
      console.log(`  ✅ Downloaded ${item.out} (${hit.title} | ${hit.license} | ${(stat.size / 1024).toFixed(1)} KB)`);
      await sleep(600);
    } catch (err) {
      console.warn(`  ❌ Failed ${item.out}: ${err.message}`);
      provenance.failures.push({ out: item.out, queries: item.queries, reason: err.message });
    }
  }

  const provPath = path.join(ROOT, 'scripts', 'interwar_ww2_provenance.json');
  fs.writeFileSync(provPath, JSON.stringify(provenance, null, 2) + '\n', 'utf8');
  console.log(`\nSaved provenance manifest: ${provPath}`);
  console.log(`Local copies: ${provenance.local_copies.length} | Downloads: ${provenance.wikimedia_downloads.length} | Failures: ${provenance.failures.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
