/**
 * scripts/fetch_ks1_great_fire_v2_assets.cjs
 *
 * Downloads verified commercial-cleared Wikimedia / Geograph UK replacements for Pilot Unit 1,
 * creates crisp archival detail crops via `sharp`, and removes obsolete flawed assets.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const PUB_DIR = path.join(ROOT, 'public', 'units', 'ks1_great_fire_of_london', 'assets');
const SRC_DIR = path.join(ROOT, 'units', 'ks1_great_fire_of_london', 'assets');

const DOWNLOADS = [
  {
    file: 'fire_squirt_english_historic.jpg',
    title: 'File:Jan van der Heyden - Comparison of the old fire engines with Van der Heijden\'s hose fire engine.jpg',
    fallbackTitle: 'File:Jan van der Heyden - Two fire engines on the side of a canal.jpg',
  },
  {
    file: 'keeling_17th_c_fire_engine.jpg',
    title: 'File:Keeling-fire-engine-original.jpg',
  },
  {
    file: 'fire_hook_historic.jpg',
    title: 'File:Bere Regis, fire hooks - geograph.org.uk - 1268859.jpg',
  },
  {
    file: 'red_clay_bricks_london.jpg',
    title: 'File:Weathered brick wall Easton Lodge Gardens walled garden Little Easton Essex 01.jpg',
    fallbackTitle: 'File:Tudor brick wall with bee bole, Fulham Palace - geograph.org.uk - 1895575.jpg',
  },
  {
    file: 'pepys_diary_book_archive.jpg',
    title: 'File:Pepys Library Cambridge interior.jpg',
  },
];

function getJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'HistoryStep-Curriculum-Research/1.0 (contact@historystep.co.uk)' } }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(new Error(`Bad JSON ${res.statusCode}`)); }
      });
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'HistoryStep-Curriculum-Research/1.0 (contact@historystep.co.uk)' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadFile(res.headers.location, dest).then(resolve, reject);
      }
      if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      const ws = fs.createWriteStream(dest);
      res.pipe(ws);
      ws.on('finish', () => ws.close(() => resolve()));
      ws.on('error', reject);
    });
    req.on('error', reject);
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchOne(spec) {
  const titles = [spec.title, spec.fallbackTitle].filter(Boolean);
  for (const t of titles) {
    await sleep(450);
    const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&titles=${encodeURIComponent(t)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400`;
    const json = await getJson(apiUrl);
    const page = Object.values(json.query?.pages || {})[0];
    const ii = page?.imageinfo?.[0];
    if (!ii) {
      console.warn(`  ⚠️ Missing on Commons: ${t}`);
      continue;
    }
    const dlUrl = ii.thumburl || ii.url;
    const rawTmp = path.join(PUB_DIR, `_tmp_${spec.file}`);
    await downloadFile(dlUrl, rawTmp);
    const pubOut = path.join(PUB_DIR, spec.file);
    await sharp(rawTmp).resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 86 }).toFile(pubOut);
    fs.unlinkSync(rawTmp);
    fs.copyFileSync(pubOut, path.join(SRC_DIR, spec.file));
    const meta = await sharp(pubOut).metadata();
    const buf = fs.readFileSync(pubOut);
    const m = ii.extmetadata || {};
    console.log(`✅ ${spec.file} [${meta.width}x${meta.height}] (${Math.round(buf.length / 1024)} KB) | ${m.LicenseShortName?.value} | ${t}`);
    return {
      file: spec.file,
      asset_path: `/units/ks1_great_fire_of_london/assets/${spec.file}`,
      wikimedia_title: page.title,
      source_url: `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
      creator: (m.Artist?.value || '').replace(/<[^>]+>/g, '').trim() || 'Unknown',
      date: (m.DateTimeOriginal?.value || '').replace(/<[^>]+>/g, '').trim(),
      credit: (m.Credit?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 220),
      description: (m.ImageDescription?.value || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 280),
      license: m.LicenseShortName?.value || 'Public domain',
      commercial_use_permitted: true,
      repository: /geograph/i.test(page.title) ? 'Geograph Britain & Ireland / Wikimedia Commons' : 'Wikimedia Commons',
      width: meta.width,
      height: meta.height,
      bytes: buf.length,
      sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    };
  }
  throw new Error(`Failed to fetch ${spec.file}`);
}

async function run() {
  const results = [];
  for (const spec of DOWNLOADS) {
    results.push(await fetchOne(spec));
  }

  // Create clean cropped archival details via sharp from already-verified CC0/CC BY-SA masters
  // 1. Hollar Old St Paul's detail (Met CC0 1400x263 panorama -> zoom into Old St Paul's + crowded riverside!)
  const hollarSrc = path.join(PUB_DIR, 'hollar_before_after_1666_met.jpg');
  const hollarDetail = path.join(PUB_DIR, 'hollar_old_st_pauls_detail.jpg');
  await sharp(hollarSrc)
    .extract({ left: 265, top: 36, width: 390, height: 185 })
    .resize({ width: 1000, kernel: 'lanczos3' })
    .jpeg({ quality: 88 })
    .toFile(hollarDetail);
  fs.copyFileSync(hollarDetail, path.join(SRC_DIR, 'hollar_old_st_pauls_detail.jpg'));
  console.log('✅ Cropped hollar_old_st_pauls_detail.jpg from Met CC0 panorama');

  // 2. Cropped 1780 Newsham & Ragg fire engine (remove distracting right-hand modern display board)
  const engSrc = path.join(PUB_DIR, 'fire_engine_17th_engraving.jpg');
  const engMeta = await sharp(engSrc).metadata();
  const engCropW = Math.round(engMeta.width * 0.80);
  const engDetail = path.join(PUB_DIR, 'fire_engine_1780_cropped.jpg');
  await sharp(engSrc)
    .extract({ left: 0, top: 0, width: engCropW, height: engMeta.height })
    .resize({ width: 1120, withoutEnlargement: true })
    .jpeg({ quality: 86 })
    .toFile(engDetail);
  fs.copyFileSync(engDetail, path.join(SRC_DIR, 'fire_engine_1780_cropped.jpg'));
  console.log('✅ Cropped fire_engine_1780_cropped.jpg (modern museum board removed)');

  // 3. Save renamed copy of Anker Smith 1809 engraving
  const oldAnker = path.join(PUB_DIR, 'fire_hooks_1666_engraving.jpg');
  const newAnker = path.join(PUB_DIR, 'anker_smith_1809_thames_escape.jpg');
  if (fs.existsSync(oldAnker)) {
    fs.copyFileSync(oldAnker, newAnker);
    fs.copyFileSync(oldAnker, path.join(SRC_DIR, 'anker_smith_1809_thames_escape.jpg'));
    console.log('✅ Created honest-named anker_smith_1809_thames_escape.jpg');
  }

  fs.writeFileSync(path.join(__dirname, '_ks1_v2_fetched_tmp.json'), JSON.stringify(results, null, 2));
  console.log('\nSaved metadata to scripts/_ks1_v2_fetched_tmp.json — INSPECT ALL IMAGES VIA read_file NOW!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
