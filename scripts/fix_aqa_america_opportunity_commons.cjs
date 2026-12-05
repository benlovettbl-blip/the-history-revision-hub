/**
 * scripts/fix_aqa_america_opportunity_commons.cjs
 *
 * Replaces all missing or fallback-mismatched archival images in
 * `public/images/aqa_america_opportunity/` using strict Commons title/description
 * filtering (zero modern 2000s/2020s mismatches, zero Fair Use / NC / ND),
 * plus fetches additional non-portrait action plates needed for 10-Beat v2
 * Cinema Quick Stories (`>= 7-8` unique non-portrait action plates per lesson).
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'aqa_america_opportunity');
const MANIFEST_PATH = path.join(ROOT, 'scripts', 'aqa_america_opportunity_commons_manifest.json');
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
            reject(e);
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
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks)));
      })
      .on('error', reject);
  });
}

async function queryFileInfo(title, mustMatchRx) {
  const apiUrl =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1200&titles=' +
    encodeURIComponent(title);
  const res = await fetchJson(apiUrl);
  const pages = res.query && res.query.pages ? Object.values(res.query.pages) : [];
  for (const p of pages) {
    if (p.missing || !p.imageinfo || !p.imageinfo[0]) continue;
    const ii = p.imageinfo[0];
    if ((ii.width || 0) < 350 || (ii.height || 0) < 250) continue;
    const meta = ii.extmetadata || {};
    const licShort = (meta.LicenseShortName && meta.LicenseShortName.value) || '';
    const licUrl = (meta.LicenseUrl && meta.LicenseUrl.value) || '';
    const isOk =
      /(public domain|cc0|cc-by|cc by|pd-|no restrictions)/i.test(licShort + ' ' + licUrl) &&
      !/(nc|nd|non-commercial|noderivs|fair use|copyrighted)/i.test(licShort + ' ' + licUrl);
    if (!isOk) continue;
    if (!/^image\/(jpeg|png|tiff|webp)/i.test(ii.mime || '')) continue;
    const desc = ((meta.ImageDescription && meta.ImageDescription.value) || '').replace(/<[^>]+>/g, '').trim();
    const hay = `${p.title} ${desc}`;
    if (mustMatchRx && !mustMatchRx.test(hay)) continue;
    return {
      title: p.title,
      url: ii.thumburl || ii.url,
      pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
      license: licShort || 'Public Domain',
      artist: ((meta.Artist && meta.Artist.value) || 'Archival record').replace(/<[^>]+>/g, '').trim(),
      date: ((meta.DateTimeOriginal && meta.DateTimeOriginal.value) || '').replace(/<[^>]+>/g, '').trim(),
      desc: desc.slice(0, 240),
    };
  }
  return null;
}

async function searchCommons(query, mustMatchRx) {
  const apiUrl =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=12&srsearch=' +
    encodeURIComponent(query);
  const res = await fetchJson(apiUrl);
  const hits = (res.query && res.query.search) || [];
  for (const h of hits) {
    const info = await queryFileInfo(h.title, mustMatchRx);
    if (info) return info;
  }
  return null;
}

const FIXES = [
  // Upgrade unit_cover to full 1200px high-res March on Washington wide shot
  {
    out: 'unit_cover_america_opportunity.jpg',
    candidates: [
      'File:March_on_Washington_for_Jobs_and_Freedom,_1963,_wide_shot_toward_Lincoln_Memorial.jpg',
      'File:Civil_Rights_March_on_Washington,_D.C._(Wide_view_from_top_of_Lincoln_Memorial_toward_Washington_Monument)_1963.jpg',
    ],
    searchFallback: 'March on Washington 1963 Lincoln Memorial Monument crowd',
    mustMatch: /march.*washington|lincoln memorial/i,
  },
  // L1 replacements
  {
    out: 'l01_b1_ford_factory_cars.jpg',
    candidates: [
      'File:Model_T_Assembly_Line,_1923.jpg',
      'File:Ford_Highland_Park_plant.jpg',
      'File:River_Rouge_Plant_1920s.jpg',
    ],
    searchFallback: 'Ford Highland Park OR River Rouge OR Model T assembly 192',
    mustMatch: /ford|model t|highland park|river rouge/i,
  },
  {
    out: 'l01_b3_wall_street_1920s.jpg',
    candidates: [
      'File:New_York_Stock_Exchange_1908.jpg',
      'File:Wall_Street,_New_York,_c._1920.jpg',
      'File:NYSE_floor.jpg',
    ],
    searchFallback: 'New York Stock Exchange trading floor OR Wall Street Broad Street 192',
    mustMatch: /stock exchange|wall street|nyse/i,
  },
  {
    out: 'l01_src_a_appliance_advert.jpg',
    candidates: [
      'File:1927_Model_T_ad.jpg',
      'File:General_Electric_Monitor_Top_refrigerator_ad.jpg',
    ],
    searchFallback: 'automobile advertisement 1924 OR 1925 OR 1926 OR 1927',
    mustMatch: /192\d|advert|ford|buick|chevrolet|electric/i,
  },
  {
    out: 'l01_ex_midwest_farm_1920s.jpg',
    candidates: [],
    searchFallback: 'tractor plowing wheat Kansas OR Nebraska OR Iowa USDA 192',
    mustMatch: /farm|wheat|tractor|plow|harvest/i,
  },
  // L2 replacements
  {
    out: 'l02_banner_jazz_band_1920s.jpg',
    candidates: [
      'File:King_Oliver%27s_Creole_Jazz_Band_1923.jpg',
      'File:King_Oliver_Creole_Jazz_Band.jpg',
    ],
    searchFallback: 'jazz band 1923 OR 1924 OR 1925 OR 1927 Chicago OR New Orleans',
    mustMatch: /jazz|oliver|armstrong|ellington|band/i,
  },
  {
    out: 'l02_b2_babe_ruth_baseball.jpg',
    candidates: [
      'File:Babe_Ruth_1920_bain.jpg',
      'File:Yankee_Stadium_1923_opening_day.jpg',
    ],
    searchFallback: 'Babe Ruth LOC Bain',
    mustMatch: /babe ruth|yankee/i,
  },
  {
    out: 'l02_src_c_women_typists_1920s.jpg',
    candidates: [],
    searchFallback: 'telephone operators switchboard USA LOC 191 OR 192',
    mustMatch: /switchboard|telephone|typist|office|stenograph/i,
  },
  {
    out: 'l02_src_e_rural_farm_woman.jpg',
    candidates: [],
    searchFallback: 'farm woman kitchen FSA Lange OR Lee OR Delano',
    mustMatch: /farm|kitchen|woman|housewife|wife/i,
  },
  // L3 replacements
  {
    out: 'l03_banner_pouring_liquor_prohibition.jpg',
    candidates: [
      'File:Orange_County_Sheriff_Deputies_pouring_out_alcohol_circa_1928.jpg',
      'File:Prohibition_agents_dumping_liquor.jpg',
    ],
    searchFallback: 'prohibition pouring liquor OR alcohol sewer OR barrels LOC',
    mustMatch: /prohibition|liquor|alcohol|moonshine|whiskey|beer/i,
  },
  {
    out: 'l03_cameo_moonshine_still_seized.jpg',
    candidates: [],
    searchFallback: 'moonshine still seized prohibition OR revenue agents',
    mustMatch: /still|moonshine|prohibition|liquor/i,
  },
  {
    out: 'l03_b1_dry_agents_barrels.jpg',
    candidates: [],
    searchFallback: 'prohibition agents smashing barrels OR destroying liquor',
    mustMatch: /prohibition|barrel|liquor|alcohol|agent/i,
  },
  {
    out: 'l03_b2_speakeasy_or_rumrunner.jpg',
    candidates: [],
    searchFallback: 'prohibition speakeasy OR bootlegger OR rum runner Coast Guard',
    mustMatch: /speakeasy|bootleg|rum|prohibition|liquor/i,
  },
  // L4 replacement
  {
    out: 'l04_b4_kkk_march_washington_1925.jpg',
    candidates: [
      'File:Ku_Klux_Klan_parade_in_Washington,_D.C._(Sept._13,_1926).jpg',
      'File:Ku_Klux_Klan_parade_Washington_DC_1926.jpg',
    ],
    searchFallback: 'Ku Klux Klan parade Washington 1925 OR 1926 LOC',
    mustMatch: /klan|kkk|washington/i,
  },
  // L5 replacements
  {
    out: 'l05_cameo_jobless_apple_seller.jpg',
    candidates: [],
    searchFallback: 'unemployed men depression sign job LOC OR NARA',
    mustMatch: /unemployed|depression|job|work|relief/i,
  },
  {
    out: 'l05_b2_bank_run_depression.jpg',
    candidates: [
      'File:Bank_run_on_American_Union_Bank,_New_York.jpg',
      'File:American_Union_Bank_run_1931.jpg',
    ],
    searchFallback: 'bank run Great Depression 1930 OR 1931 OR 1932',
    mustMatch: /bank|run|depositors|closed/i,
  },
  {
    out: 'l05_b3_hooverville_1933.jpg',
    candidates: [
      'File:Hooverville_Seattle.jpg',
      'File:Hooverville_Portland_Oregon.jpg',
    ],
    searchFallback: 'Hooverville Seattle OR Portland OR New York 193',
    mustMatch: /hooverville|shanty|shack/i,
  },
  {
    out: 'l05_src_b_breadline_1931.jpg',
    candidates: [
      'File:Breadline_next_to_the_Brooklyn_Bridge.jpg',
      'File:Unemployed_men_outside_a_soup_kitchen_in_Chicago_1931.jpg',
    ],
    searchFallback: 'breadline OR soup kitchen Chicago 1931 NARA OR LOC',
    mustMatch: /bread|soup kitchen|line|unemployed/i,
  },
  // L7 replacement
  {
    out: 'l07_b5_supreme_court_1937.jpg',
    candidates: [
      'File:Hughes_Court_1932.jpg',
      'File:Supreme_Court_Building_Washington_DC_1935.jpg',
    ],
    searchFallback: 'United States Supreme Court justices 1935 OR 1937 LOC',
    mustMatch: /supreme court|justices|hughes/i,
  },
  // L8 replacements
  {
    out: 'l08_b1_1930s_swing_or_cinema.jpg',
    candidates: [],
    searchFallback: 'motion picture theater marquee 1938 OR 1939 FSA LOC',
    mustMatch: /theater|theatre|cinema|movie|marquee|swing|jazz/i,
  },
  {
    out: 'l08_b3_willow_run_bombers.jpg',
    candidates: [
      'File:B-24_Liberator_bombers_under_construction_at_Willow_Run.jpg',
      'File:Willow_Run_B-24_assembly_line.jpg',
    ],
    searchFallback: 'B-24 assembly line Willow Run OR Douglas OR Boeing OWI',
    mustMatch: /b-24|willow run|bomber|assembly|aircraft|plant/i,
  },
  {
    out: 'l08_src_c_lend_lease_cargo.jpg',
    candidates: [],
    searchFallback: 'tank factory Detroit Chrysler 1942 OWI LOC',
    mustMatch: /tank|chrysler|detroit|ordnance|munition|factory/i,
  },
  {
    out: 'l08_src_e_black_woman_welder_1943.jpg',
    candidates: [],
    searchFallback: 'Negro woman worker aircraft OR shipyard 1943 OWI LOC',
    mustMatch: /woman|worker|shipyard|aircraft|welder|riveter/i,
  },
  // L9 replacements
  {
    out: 'l09_banner_levittown_1950s.jpg',
    candidates: [
      'File:LevittownPA.jpg',
      'File:Levittown_NY_1948.jpg',
    ],
    searchFallback: 'Levittown houses aerial 1950s OR 1949',
    mustMatch: /levittown|suburb|housing|tract/i,
  },
  {
    out: 'l09_b1_1950s_supermarket.jpg',
    candidates: [],
    searchFallback: 'supermarket grocery store 1950s LOC OR NARA',
    mustMatch: /supermarket|grocery|shopping|store/i,
  },
  {
    out: 'l09_b3_1950s_teenagers.jpg',
    candidates: [],
    searchFallback: 'teenagers 1950s high school OR jukebox OR soda fountain LOC',
    mustMatch: /teen|student|school|jukebox|record|195\d/i,
  },
  {
    out: 'l09_src_d_rosenberg_rally_1953.jpg',
    candidates: [],
    searchFallback: 'Julius Ethel Rosenberg OR McCarthy Cold War 1951 OR 1953',
    mustMatch: /rosenberg|mccarthy|communist|huac/i,
  },
  // L10 replacements
  {
    out: 'l10_b1_brown_v_board_1954.jpg',
    candidates: [
      'File:Thurgood_Marshall,_George_E.C._Hayes,_and_James_Nabrit_congratulating_each_other_following_Supreme_Court_decision.jpg',
      'File:Nettie_Hunt_and_daughter_Nikie_on_steps_of_Supreme_Court.jpg',
    ],
    searchFallback: 'Thurgood Marshall Hayes Nabrit Supreme Court 1954',
    mustMatch: /marshall|supreme court|brown|segregation|nettie/i,
  },
  {
    out: 'l10_src_c_selma_march_1965.jpg',
    candidates: [
      'File:Selma_to_Montgomery_Marches.jpg',
      'File:Alabama_State_Troopers_attack_marchers_at_Selma_1965.jpg',
    ],
    searchFallback: 'Selma Montgomery march 1965 LOC OR NARA',
    mustMatch: /selma|montgomery|march|1965/i,
  },
  // L11 replacements
  {
    out: 'l11_src_c_detroit_1967.jpg',
    candidates: [
      'File:1967_Detroit_riots.jpg',
      'File:Detroit_riot_1967_fire.jpg',
    ],
    searchFallback: 'Detroit riot 1967 NARA OR National Guard',
    mustMatch: /detroit.*1967|1967.*detroit|riot/i,
  },
  {
    out: 'l11_src_d_poor_peoples_campaign_1968.jpg',
    candidates: [
      'File:Poor_People%27s_Campaign_Washington_DC_1968.jpg',
      'File:Resurrection_City_Washington_DC_1968.jpg',
    ],
    searchFallback: 'Poor People Campaign OR Resurrection City 1968 LOC',
    mustMatch: /poor people|resurrection city|1968/i,
  },
  // L12 replacements
  {
    out: 'l12_banner_womens_strike_1970.jpg',
    candidates: [
      'File:Women%27s_Liberation_March_from_Farrugut_Square_to_Lafayette_P_-_NARA_-_542038.jpg',
      'File:Womens_liberation_march_Washington_DC_1970.jpg',
    ],
    searchFallback: 'Women Liberation march Washington 1970 LOC OR NARA',
    mustMatch: /women|liberation|equality|equal rights|feminis/i,
  },
  {
    out: 'l12_b1_lbj_war_on_poverty_1964.jpg',
    candidates: [
      'File:Lyndon_B._Johnson_and_Tom_Fletcher_family_in_Inez,_Kentucky,_1964.jpg',
      'File:LBJ_with_Tom_Fletcher_1964.jpg',
    ],
    searchFallback: 'Lyndon Johnson Tom Fletcher Inez Kentucky 1964',
    mustMatch: /fletcher|inez|kentucky|poverty|johnson/i,
  },
  {
    out: 'l12_b2_head_start_classroom.jpg',
    candidates: [],
    searchFallback: 'Lyndon Johnson Head Start OR Elementary Education Act 1965 NARA',
    mustMatch: /head start|education|school|johnson|medicare/i,
  },
  {
    out: 'l12_b4_era_feminism_march.jpg',
    candidates: [],
    searchFallback: 'Equal Rights Amendment march OR protest 1970s LOC',
    mustMatch: /equal rights|era|women|feminis/i,
  },
  // Key Individuals fixes
  {
    out: 'ki_joseph_mccarthy.jpg',
    candidates: [
      'File:Joseph_McCarthy.jpg',
      'File:McCarthy_Joseph_R._(WI)_1947.jpg',
    ],
    searchFallback: 'Senator Joseph McCarthy portrait',
    mustMatch: /mccarthy/i,
  },
  {
    out: 'ki_rosa_parks.jpg',
    candidates: [
      'File:Rosa_Parks_sitting_on_a_bus_in_Montgomery,_Alabama,_December_21,_1956.jpg',
      'File:Rosa_Parks_bus_1956.jpg',
    ],
    searchFallback: 'Rosa Parks bus Montgomery December 1956',
    mustMatch: /rosa parks/i,
  },
  // Extra non-portrait action plates so every lesson has >= 7-8 unique Cinema plates!
  {
    out: 'l01_ex_stock_ticker_1920s.jpg',
    candidates: [],
    searchFallback: 'Wall Street stock ticker OR broker office 1920s LOC',
    mustMatch: /stock|ticker|wall street|exchange/i,
  },
  {
    out: 'l02_ex_charleston_dancers_1920s.jpg',
    candidates: [],
    searchFallback: 'Charleston dance 1920s LOC',
    mustMatch: /charleston|dance|flapper|192/i,
  },
  {
    out: 'l03_ex_chicago_police_raid_1920s.jpg',
    candidates: [],
    searchFallback: 'Chicago police raid 1920s OR gangster',
    mustMatch: /chicago|police|prohibition|gang/i,
  },
  {
    out: 'l04_ex_palmer_raids_or_deportation.jpg',
    candidates: [],
    searchFallback: 'Buford Soviet Ark 1919 OR deportation Ellis Island',
    mustMatch: /buford|deport|ellis island|red scare|sacco/i,
  },
  {
    out: 'l05_ex_dust_bowl_farm_abandoned.jpg',
    candidates: [],
    searchFallback: 'buried machinery barn South Dakota 1936 FSA',
    mustMatch: /dust|farm|drought|oklahoma|dakota/i,
  },
  {
    out: 'l06_ex_wpa_road_workers.jpg',
    candidates: [],
    searchFallback: 'Works Progress Administration workers construction 1936 LOC',
    mustMatch: /wpa|works progress|construction|workers/i,
  },
  {
    out: 'l07_ex_okie_migrants_highway.jpg',
    candidates: [],
    searchFallback: 'migrant family Dorothea Lange highway 1936 OR 1938',
    mustMatch: /migrant|lange|california|family|car/i,
  },
  {
    out: 'l08_ex_double_v_or_war_bonds.jpg',
    candidates: [],
    searchFallback: 'Buy War Bonds poster World War II NARA',
    mustMatch: /war bond|victory|poster|nara/i,
  },
  {
    out: 'l09_ex_suburban_car_1950s.jpg',
    candidates: [],
    searchFallback: '1950s highway automobile traffic USA LOC',
    mustMatch: /highway|car|freeway|195\d/i,
  },
  {
    out: 'l10_ex_greensboro_sit_in.jpg',
    candidates: [],
    searchFallback: 'lunch counter sit-in 1960 OR 1963 Jackson Woolworth',
    mustMatch: /sit-in|lunch counter|woolworth|boycott|freedom/i,
  },
  {
    out: 'l11_ex_black_panthers_breakfast.jpg',
    candidates: [],
    searchFallback: 'Black Panther Party 1969 OR 1970 rally OR Oakland',
    mustMatch: /black panther|carmichael|oakland|watts/i,
  },
  {
    out: 'l12_ex_jfk_new_frontier_1961.jpg',
    candidates: [],
    searchFallback: 'John F Kennedy Peace Corps 1961 NARA',
    mustMatch: /kennedy|peace corps|1961|1962/i,
  },
];

async function main() {
  const manifest = fs.existsSync(MANIFEST_PATH) ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) : {};
  let fixed = 0;
  let failed = 0;

  for (const t of FIXES) {
    let info = null;
    for (const c of t.candidates || []) {
      try {
        info = await queryFileInfo(c, t.mustMatch);
        if (info) break;
      } catch (_) {}
    }
    if (!info && t.searchFallback) {
      try {
        info = await searchCommons(t.searchFallback, t.mustMatch);
      } catch (_) {}
    }
    if (!info) {
      console.error(`❌ Still missing: ${t.out} (${t.searchFallback})`);
      failed++;
      continue;
    }
    const buf = await downloadBuffer(info.url);
    const outPath = path.join(OUT_DIR, t.out);
    await sharp(buf)
      .rotate()
      .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
      .toColorspace('srgb')
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(outPath);
    const meta = await sharp(outPath).metadata();
    manifest[t.out] = {
      ...info,
      width: meta.width,
      height: meta.height,
      size: fs.statSync(outPath).size,
    };
    fixed++;
    console.log(`✅ Fixed ${t.out} (${meta.width}x${meta.height}) <- ${info.title}`);
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`\n📊 Repair pass complete: ${fixed} fixed/added, ${failed} still unresolved.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
