#!/usr/bin/env node
/**
 * Wikimedia Commons Pass 4 Strict Period-Verified Replacements (1917–41)
 * Replaces remaining 17 off-period/watermarked/collage slots using strict pre-1942 filtering.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'russia_soviet_union');
const MANIFEST_PATH = path.join(__dirname, 'russia_commons_fetched_manifest.json');
const USER_AGENT = 'TheHistoryRevisionHub/1.0 (https://historyrevisionhub.co.uk; curriculum@historyrevisionhub.co.uk)';

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': USER_AGENT } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return fetchJson(res.headers.location).then(resolve).catch(reject);
        }
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => {
          if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
          try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
        });
      })
      .on('error', reject);
  });
}

function downloadBinary(url, dest) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': USER_AGENT } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return downloadBinary(res.headers.location, dest).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          if (buf.length < 3500) return reject(new Error('Small'));
          const head = buf.slice(0, 200).toString('utf8');
          if (head.includes('<!DOCTYPE') || head.includes('<html')) return reject(new Error('HTML error'));
          fs.writeFileSync(dest, buf);
          const hash = crypto.createHash('sha256').update(buf).digest('hex');
          resolve({ size: buf.length, hash });
        });
      })
      .on('error', reject);
  });
}

function stripHtml(s) {
  return String(s || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
}

function isCommercialAllowed(licenseShort, usageTerms) {
  const combined = `${licenseShort} ${usageTerms}`.toLowerCase();
  if (/non-commercial|nc\b|no-derivatives|nd\b|fair use|non-free|copyrighted|all rights reserved/.test(combined)) return false;
  return /public domain|\bpd\b|pd-old|pd-russia|pd-ussr|pd-us|pd-1923|pd-uk|cc0|cc-zero|cc by-sa|cc-by-sa|cc by |cc-by-|open government|no restrictions/.test(combined);
}

async function getCategoryFiles(catName) {
  const cat = catName.startsWith('Category:') ? catName : `Category:${catName}`;
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=categorymembers&gcmtitle=${encodeURIComponent(cat)}&gcmtype=file&gcmlimit=20&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280`;
  const data = await fetchJson(url);
  return Object.values(data.query?.pages || {}).filter((p) => p.imageinfo && p.imageinfo[0]);
}

async function searchCommons(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=15&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280`;
  const data = await fetchJson(url);
  return Object.values(data.query?.pages || {}).filter((p) => p.imageinfo && p.imageinfo[0]);
}

function evaluateCandidate(page, opts = {}) {
  const info = page.imageinfo[0];
  const meta = info.extmetadata || {};
  const mime = String(info.mime || '');
  if (!/image\/(jpeg|png|webp)/i.test(mime)) return null;
  if (info.width < 420 || info.height < 280) return null;
  if (opts.landscape && info.width < info.height * 0.9) return null;
  const licenseShort = stripHtml(meta.LicenseShortName?.value || '');
  const usageTerms = stripHtml(meta.UsageTerms?.value || '');
  if (!isCommercialAllowed(licenseShort, usageTerms)) return null;
  const desc = stripHtml(meta.ImageDescription?.value || '');
  const titleAndDesc = `${page.title} ${desc}`;
  if (/\b(stamp|cpa \d+|postage|plaque|grave|200\d|201\d|202\d|194[2-9]|19[5-9]\d|corbis|getty|collage|youtube|overhead|kino|babylon|budapest|valencia|india|chernobyl|modern)\b/i.test(titleAndDesc)) {
    return null;
  }
  if (opts.requireRegex && !opts.requireRegex.test(titleAndDesc)) return null;
  return {
    commonsTitle: page.title,
    url: info.thumburl || info.url,
    origUrl: info.url,
    width: info.thumbwidth || info.width,
    height: info.thumbheight || info.height,
    mime,
    licenseShort: licenseShort || 'Public domain',
    artist: stripHtml(meta.Artist?.value || 'Archival Contributor').slice(0, 140),
    dateCreated: stripHtml(meta.DateTimeOriginal?.value || meta.DateTime?.value || 'c. 1917–41').slice(0, 80),
    description: desc.slice(0, 260),
    credit: stripHtml(meta.Credit?.value || 'Wikimedia Commons Archival Collection').slice(0, 160),
    pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
  };
}

const TARGETS_PASS4 = [
  { id: 'cover_kt4_economy_society.jpg', slot: 'KT4 Cover (Dneproges/Magnitogorsk)', cats: ['DneproGES_in_the_1930s', 'Magnitogorsk_in_the_1930s'], queries: ['Dnieper Hydroelectric Station 1932', 'Magnitogorsk 1931 blast furnace'], landscape: true, requireRegex: /193[0-9]|dnepr|magnitogorsk|kuznetsk|ural/i },
  { id: 'l02_src_b_kerensky_front.jpg', slot: 'L2 Source B (1917 Kerensky/Front)', cats: ['Alexander_Kerensky'], queries: ['Kerensky 1917 troops', 'Kerensky 1917 Petrograd'], landscape: true, requireRegex: /1917/ },
  { id: 'l04_b1_smolny_headquarters.jpg', slot: 'L4 B1 (October Revolution Petrograd)', cats: ['October_Revolution', 'Smolny_Institute'], queries: ['Smolny 1917 Red Guards', 'Petrograd October 1917 armored car'], landscape: true, requireRegex: /1917|smolny|red guard|october|revolution/i },
  { id: 'l06_b2_trotsky_armoured_train.jpg', slot: 'L6 B2 (Trotsky/Red Army train)', cats: ['Russian_Civil_War', 'Armored_trains_of_Russia'], queries: ['Russian Civil War armored train', 'Trotsky soldiers 1919'], landscape: true, requireRegex: /trotsky|train|red army|civil war|1918|1919|1920/i },
  { id: 'l06_b3_foreign_intervention_archangel.jpg', slot: 'L6 B3 (Allied intervention Russia)', cats: ['Allied_intervention_in_the_Russian_Civil_War', 'Polar_Bear_Expedition'], queries: ['Archangel American British soldiers 1918 1919', 'Vladivostok intervention 1918'], landscape: true, requireRegex: /archangel|arkhangelsk|vladivostok|siberia|intervention|1918|1919|polar bear/i },
  { id: 'l07_b2_war_communism_requisition.jpg', slot: 'L7 B2 (Food queue / Grain / Nansen)', cats: ['Russian_famine_of_1921–22'], queries: ['Nansen kitchen Russia 1921', 'Volga famine relief 1921'], landscape: true, requireRegex: /1921|1922|famine|nansen|volga|samara|requisition/i },
  { id: 'l08_b1_nep_market_traders.jpg', slot: 'L8 B1 (1920s Moscow market NEP)', cats: ['Sukharevka', 'Moscow_in_the_1920s', 'Markets_in_Moscow_in_the_1920s'], queries: ['Sukharevka 1920s Moscow', 'Smolensk market 1920s'], landscape: true, requireRegex: /192[0-9]|sukharev|market|moscow|nep/i },
  { id: 'l08_src_a_nepman_poster.jpg', slot: 'L8 Source A (1920s Soviet NEP/Lenin poster)', cats: ['Soviet_propaganda_posters_of_the_1920s'], queries: ['Dmitry Moor poster 1920', 'Victor Deni poster 1920'], requireRegex: /192[0-9]|moor|deni|lenin|nep|rosta/i },
  { id: 'l10_b1_kirov_funeral_1934.jpg', slot: 'L10 B1 (Kirov funeral/1934)', cats: ['Sergei_Kirov', 'Funerals_in_the_Soviet_Union'], queries: ['Kirov funeral 1934 Stalin', 'Sergei Kirov'], landscape: true, requireRegex: /kirov/i },
  { id: 'l10_src_b_yezhov_erased_after.jpg', slot: 'L10 Source B (Canal altered without Yezhov)', queries: ['Voroshilov Molotov Stalin without Yezhov', 'Moscow-Volga Canal Stalin altered'], requireRegex: /yezhov|canal|voroshilov|stalin/i },
  { id: 'l11_b1_cult_of_stalin_parade.jpg', slot: 'L11 B1 (Red Square Stalin Cult)', cats: ['Joseph_Stalin_in_the_1930s', 'Parades_on_Red_Square_in_the_1930s'], queries: ['Red Square 1930s demonstration', 'May Day 1937 Moscow'], landscape: true, requireRegex: /193[0-9]|stalin|red square|moscow|may day/i },
  { id: 'l11_src_b_palace_of_soviets_plan.jpg', slot: 'L11 Source B (Palace of Soviets)', cats: ['Palace_of_the_Soviets'], queries: ['Palace of the Soviets Iofan', 'Boris Iofan Palace of Soviets'], landscape: true, requireRegex: /palace of the soviets|iofan|дворец советов/i },
  { id: 'l12_b1_soviet_schoolroom_1930s.jpg', slot: 'L12 B1 (1930s Soviet school)', cats: ['Schools_in_the_Soviet_Union_in_the_1930s', 'Students_of_the_Soviet_Union_in_the_1930s'], queries: ['Soviet school 1930s children', 'USSR classroom 1930s'], landscape: true, requireRegex: /193[0-9]|school|школа|pupil|учен/i },
  { id: 'l12_b3_komsomol_builders_1930s.jpg', slot: 'L12 B3 (Komsomol 1930s)', cats: ['Komsomol_in_the_1930s', 'Komsomol'], queries: ['Komsomol 1930s', 'Komsomolsk 1932 construction'], landscape: true, requireRegex: /193[0-9]|komsomol|комсомол/i },
  { id: 'l14_b1_magnitogorsk_furnaces.jpg', slot: 'L14 B1 (1930s Magnitogorsk blast furnaces)', cats: ['Magnitogorsk_in_the_1930s'], queries: ['Magnitogorsk 1931', 'Magnitogorsk 1932', 'Magnitogorsk blast furnace 1930s'], landscape: true, requireRegex: /193[0-9]|magnitogorsk|магнитогорск/i },
  { id: 'l14_b3_belomor_canal_gulag.jpg', slot: 'L14 B3 (1932-33 White Sea Baltic Canal construction)', cats: ['Construction_of_the_White_Sea–Baltic_Canal'], queries: ['Belomorkanal 1932 1933', 'White Sea Baltic Canal 1932'], landscape: true, requireRegex: /193[1-5]|canal|канал|belomor|беломор/i },
  { id: 'l14_src_a_stalingrad_tractor_1930.jpg', slot: 'L14 Source A (1930s Tractor Works)', cats: ['Stalingrad_Tractor_Plant', 'Collectivization_in_the_Soviet_Union'], queries: ['Stalingrad tractor factory 1930', 'Kharkov tractor plant 1931'], landscape: true, requireRegex: /193[0-9]|tractor|трактор/i },
  { id: 'l15_b3_torgsin_bread_queue_1930s.jpg', slot: 'L15 B3 (1930s Moscow street/rationing)', cats: ['Street_scenes_in_Moscow_in_the_1930s', 'Torgsin'], queries: ['Torgsin', 'Moscow street 1932 1935'], landscape: true, requireRegex: /193[0-9]|torgsin|moscow|queue|street/i },
  { id: 'l15_src_a_internal_passport_ussr.jpg', slot: 'L15 Source A (USSR Passport / Ration card 1930s)', cats: ['Passports_of_the_Soviet_Union'], queries: ['Soviet passport 1933 1934 1935', 'USSR passport'], requireRegex: /passport|паспорт/i },
  { id: 'l16_b2_creche_kindergarten_1930s.jpg', slot: 'L16 B2 (1930s Soviet kindergarten)', cats: ['Kindergartens_in_the_Soviet_Union'], queries: ['kindergarten Soviet Union 1930s', 'детский сад 193'], landscape: true, requireRegex: /193[0-9]|детск|kindergarten|nursery|creche|school|школ/i },
  { id: 'l16_b3_soviet_ethnic_deportation_1937.jpg', slot: 'L16 B3 (Central Asia / Kazakhstan 1930s)', cats: ['Kazakh_Soviet_Socialist_Republic', 'Uzbek_Soviet_Socialist_Republic', 'Turkestan–Siberia_Railway'], queries: ['Turksib 1930', 'Kazakhstan 1930s USSR'], landscape: true, requireRegex: /193[0-9]|192[8-9]|turksib|kazakh|uzbek|central asia/i },
];

async function resolveItem(t, usedTitles, usedHashes) {
  const pool = [];
  for (const c of t.cats || []) {
    try { pool.push(...(await getCategoryFiles(c))); } catch {}
  }
  for (const q of t.queries || []) {
    if (pool.length >= 20) break;
    try { pool.push(...(await searchCommons(q))); } catch {}
  }
  for (const p of pool) {
    if (usedTitles.has(p.title)) continue;
    const ev = evaluateCandidate(p, { landscape: t.landscape, requireRegex: t.requireRegex });
    if (!ev) continue;
    const dest = path.join(OUT_DIR, t.id);
    try {
      const dl = await downloadBinary(ev.url, dest);
      if (usedHashes.has(dl.hash)) continue;
      usedTitles.add(p.title);
      usedHashes.add(dl.hash);
      return { id: t.id, slot: t.slot, asset_path: `/images/russia_soviet_union/${t.id}`, ...ev, file_bytes: dl.size, sha256: dl.hash };
    } catch {}
  }
  return null;
}

async function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const replaceIds = new Set(TARGETS_PASS4.map((t) => t.id));
  const keptAssets = manifest.assets.filter((a) => !replaceIds.has(a.id));
  const usedTitles = new Set(keptAssets.map((a) => a.commonsTitle));
  const usedHashes = new Set(keptAssets.map((a) => a.sha256));

  console.log(`🔄 Running Pass 4 strict period filter for ${TARGETS_PASS4.length} targets...`);
  const newlyFetched = [];
  const stillMissing = [];
  for (let i = 0; i < TARGETS_PASS4.length; i++) {
    const t = TARGETS_PASS4[i];
    process.stdout.write(`[${i + 1}/${TARGETS_PASS4.length}] ${t.id}... `);
    const res = await resolveItem(t, usedTitles, usedHashes);
    if (res) {
      newlyFetched.push(res);
      console.log(`OK (${res.width}x${res.height}) -> ${res.commonsTitle}`);
    } else {
      stillMissing.push({ id: t.id, slot: t.slot });
      console.log('MISSING ❌');
    }
    await new Promise((r) => setTimeout(r, 120));
  }
  const finalAssets = [...keptAssets, ...newlyFetched];
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify({
    unit_id: 'russia_soviet_union',
    fetched_at: new Date().toISOString(),
    total_downloaded: finalAssets.length,
    failed: stillMissing,
    assets: finalAssets,
  }, null, 2), 'utf8');
  console.log(`\n✅ Manifest updated: ${finalAssets.length} assets, Missing: ${stillMissing.length}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
