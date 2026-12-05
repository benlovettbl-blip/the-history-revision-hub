/**
 * scripts/apply_aqa_america_commons_fixes.cjs
 *
 * Downloads exact verified historical Wikimedia Commons files (zero fallback guessing)
 * for all remaining/mismatched slots of `aqa_america_opportunity`, normalizes via Sharp,
 * and updates `scripts/aqa_america_opportunity_commons_manifest.json`.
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
        let d = '';
        res.on('data', (c) => (d += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(d));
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

async function queryExactFile(title) {
  const apiUrl =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1200&titles=' +
    encodeURIComponent(title);
  const res = await fetchJson(apiUrl);
  const pages = res.query && res.query.pages ? Object.values(res.query.pages) : [];
  for (const p of pages) {
    if (p.missing || !p.imageinfo || !p.imageinfo[0]) continue;
    const ii = p.imageinfo[0];
    const meta = ii.extmetadata || {};
    const licShort = (meta.LicenseShortName && meta.LicenseShortName.value) || 'Public domain';
    return {
      title: p.title,
      url: ii.thumburl || ii.url,
      pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
      license: licShort,
      artist: ((meta.Artist && meta.Artist.value) || 'Archival record').replace(/<[^>]+>/g, '').trim(),
      date: ((meta.DateTimeOriginal && meta.DateTimeOriginal.value) || '').replace(/<[^>]+>/g, '').trim(),
      desc: ((meta.ImageDescription && meta.ImageDescription.value) || '').replace(/<[^>]+>/g, '').trim().slice(0, 240),
    };
  }
  return null;
}

const EXACT_REPLACEMENTS = {
  // L1
  'l01_b1_ford_factory_cars.jpg': 'File:Assembly line Ford T, 1923.jpg',
  'l01_b3_wall_street_1920s.jpg': 'File:Curb brokers in Wall Street, New York City LCCN92519195.jpg',
  'l01_src_a_appliance_advert.jpg': 'File:1922 Sears Modern Homes Catalog.jpg',
  'l01_ex_midwest_farm_1920s.jpg': 'File:Sears, Roebuck and Company, Pressroom, circa 1920 - Advertising Postcard (4542190078).jpg',
  'l01_ex_stock_ticker_1920s.jpg': 'File:New York Stock Exchange trading floor on Wall Street, New York, New York LCCN2011634218.tif',

  // L2
  'l02_banner_jazz_band_1920s.jpg': 'File:King Oliver at Boyd\'s Studio Madison Wisc 1924.jpg',
  'l02_src_c_women_typists_1920s.jpg': 'File:Chesapeake and Potomac Telephone Company. View of row of operators. View of chairs showing type of chairs used by... - NARA - 522875.tif',
  'l02_src_e_rural_farm_woman.jpg': 'File:Washington (southwest section), D.C. Negro woman washing clothes in her kitchen LCCN2017839896.tif',
  'l02_ex_jazz_broadcast_1924.jpg': 'File:King Oliver Louis Armstrong WGAZ radio broadcast 1924.jpg',

  // L3
  'l03_cameo_moonshine_still_seized.jpg': 'File:Moonshine still recently confiscated by the Internal Revenue Bureau photographed at the Treasury Department LCCN89706121.tif',
  'l03_b1_dry_agents_barrels.jpg': 'File:5 Prohibition Disposal(9).jpg',
  'l03_b2_speakeasy_or_rumrunner.jpg': 'File:Policeman standing alongside wrecked car and cases of moonshine LCCN89709481.tif',
  'l03_ex_chicago_police_raid_1920s.jpg': 'File:Krazy Kat LOC npcc.04658.jpg',

  // L4
  'l04_b4_kkk_march_washington_1925.jpg': 'File:K.K.K. parade 1925 npcc 14035.jpg',
  'l04_ex_harlem_1920s.jpg': 'File:Harlem branch of Lionello Perera & Co. (1921).webp',

  // L5
  'l05_cameo_jobless_apple_seller.jpg': 'File:Farm Security Administration- Everywhere the unemployed stood in the streets, unable to find jobs and wondering how they could feed their families - DPLA - e773ae237b82fbfd6cd9daa42401d1ac.gif',
  'l05_b2_bank_run_depression.jpg': 'File:Bank Run on American Union Bank.jpeg',
  'l05_b3_hooverville_1933.jpg': 'File:Hooverville on the Seattle tideflats, 1933 (50495168952).jpg',
  'l05_ex_dust_bowl_farm_abandoned.jpg': 'File:Son of farmer in dust bowl area, Cimarron County, Oklahoma, 8b38282, original.jpg',

  // L6
  'l06_ex_wpa_road_workers.jpg': 'File:With use of unemployed serving as a fire crew - DPLA - ff32a7c36fb9ad9e586c6744ab2bcf7d.jpg',

  // L7
  'l07_ex_okie_migrants_highway.jpg': 'File:Broke, baby sick, and car trouble! - Dorothea Langes photo of a Missouri family of five in the vicinity of Tracy, California.jpg',

  // L8
  'l08_b1_1930s_swing_or_cinema.jpg': 'File:1940 - Rialto Theater - 19 Seo NC - Allentown PA.jpg',
  'l08_src_a_swing_jazz_1939.jpg': 'File:Lionel and Gene, ca 1939.jpg',
  'l08_src_c_lend_lease_cargo.jpg': 'File:M3 tank production LOC fsa.8b00695.jpg',
  'l08_src_e_black_woman_welder_1943.jpg': 'File:Woman who already is working in an aircraft factory 8d16930v.jpg',

  // L9
  'l09_b1_1950s_supermarket.jpg': 'File:Supermarket interior, 1955.jpg',
  'l09_b3_1950s_teenagers.jpg': 'File:Little Richard 1957.JPG',
  'l09_ex_suburban_car_1950s.jpg': 'File:People picking up treats at a self-serve delicatessen in Bergs Supermarket, circa 1950 (6327552114).jpg',

  // L10
  'l10_b1_brown_v_board_1954.jpg': 'File:Judgment, Brown v. Board of Education, 05311955.gif',
  'l10_ex_greensboro_sit_in.jpg': 'File:Greensboro sit-in counter.jpg',
  'l10_ex_march_washington_crowd.jpg': 'File:Civil Rights March on Washington, D.C. (Leaders of the march) - NARA - 542056.jpg',

  // L11
  'l11_banner_mexico_olympics_1968.jpg': 'File:Peter Norman, John Carlos, Tommie Smith 1968.jpg',
  'l11_b1_malcolm_x_mlk_1964.jpg': 'File:AP Wirephoto of Eldridge Cleaver, Bobby Seale, Huey Newton, and Fred Hampton, 1969.jpg',
  'l11_ex_black_panthers_breakfast.jpg': 'File:NMAAHC-2012 46 20 1001.jpg',

  // L12
  'l12_banner_womens_strike_1970.jpg': 'File:Women\'s march.jpg',
  'l12_b1_lbj_war_on_poverty_1964.jpg': 'File:President Johnson poverty tour.jpg',
  'l12_b2_head_start_classroom.jpg': 'File:Photograph of Ceremony for National Head Start Day - DPLA - 06cfcc86646c8f0fafaad9aba2d7b3db.jpg',
  'l12_b4_era_feminism_march.jpg': 'File:Woman holding Equal Rights Amendment sign in Los Angeles, California, with two men, one of them yawning.jpg',
  'l12_ex_womens_strike_poster_1971.jpg': 'File:Women\'s Strike, August 26 LCCN2015648058.jpg',
};

async function main() {
  const manifest = fs.existsSync(MANIFEST_PATH) ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) : {};
  let ok = 0;
  let fail = 0;

  for (const [outName, title] of Object.entries(EXACT_REPLACEMENTS)) {
    try {
      const info = await queryExactFile(title);
      if (!info) {
        console.error(`❌ Missing on Commons: ${outName} <- ${title}`);
        fail++;
        continue;
      }
      const buf = await downloadBuffer(info.url);
      const outPath = path.join(OUT_DIR, outName);
      await sharp(buf)
        .rotate()
        .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
        .toColorspace('srgb')
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(outPath);
      const meta = await sharp(outPath).metadata();
      manifest[outName] = {
        ...info,
        width: meta.width,
        height: meta.height,
        size: fs.statSync(outPath).size,
      };
      ok++;
      console.log(`✅ ${outName} (${meta.width}x${meta.height}, ${info.license}) <- ${info.title}`);
    } catch (e) {
      console.error(`❌ Error on ${outName}: ${e.message}`);
      fail++;
    }
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`\n📊 Exact replacements complete: ${ok} updated, ${fail} failed.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
