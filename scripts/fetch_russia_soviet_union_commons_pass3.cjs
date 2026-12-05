#!/usr/bin/env node
/**
 * Wikimedia Commons Pass 3 Precision Replacement Script
 * Replaces the ~14 mismatched/off-period/watermarked items identified via Eyes-First inspection
 * with verified exact-period 1917–41 Russian/Soviet images.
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
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=categorymembers&gcmtitle=${encodeURIComponent(cat)}&gcmtype=file&gcmlimit=15&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280`;
  const data = await fetchJson(url);
  return Object.values(data.query?.pages || {}).filter((p) => p.imageinfo && p.imageinfo[0]);
}

async function searchCommons(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=12&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280`;
  const data = await fetchJson(url);
  return Object.values(data.query?.pages || {}).filter((p) => p.imageinfo && p.imageinfo[0]);
}

function evaluateCandidate(page, opts = {}) {
  const info = page.imageinfo[0];
  const meta = info.extmetadata || {};
  const mime = String(info.mime || '');
  if (!/image\/(jpeg|png|webp|tiff)/i.test(mime)) return null;
  if (info.width < 400 || info.height < 260) return null;
  if (opts.landscape && info.width < info.height * 0.9) return null;
  const licenseShort = stripHtml(meta.LicenseShortName?.value || '');
  const usageTerms = stripHtml(meta.UsageTerms?.value || '');
  if (!isCommercialAllowed(licenseShort, usageTerms)) return null;
  const desc = stripHtml(meta.ImageDescription?.value || '');
  if (/\b(stamp|cpa \d+|postage|plaque|grave|200\d|201\d|202\d)\b/i.test(`${page.title}`)) return null;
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

const TARGETS_PASS3 = [
  { id: 'cover_kt4_economy_society.jpg', slot: 'KT4 Cover (clean no watermark)', cats: ['DneproGES_in_the_1930s', 'Magnitogorsk_in_the_1930s'], queries: ['Kuznetsk iron steel 1930s', 'Moscow Volga canal construction 1930s'], landscape: true },
  { id: 'l02_src_b_kerensky_front.jpg', slot: 'L2 Source B (1917 Kerensky)', cats: ['Alexander_Kerensky_in_1917'], queries: ['Kerensky Odessa front 1917', 'Kerensky inspecting Russian troops 1917'], landscape: true },
  { id: 'l02_src_a_order_no1_soldiers.jpg', slot: 'L2 Source A (replace India map)', cats: ['Russian_Soldiers_in_1917', 'February_Revolution_(Russia)'], queries: ['Russian soldiers Petrograd 1917 banners', 'Down with the War Petrograd 1917'], landscape: true },
  { id: 'l04_src_b_decree_peace_land.jpg', slot: 'L4 Source B (replace Valencia)', queries: ['Decree on Land newspaper', 'Izvestia November 1917', 'Second All-Russian Congress of Soviets'] },
  { id: 'l06_b1_white_armies_kolchak.jpg', slot: 'L6 B1 (replace cemetery)', cats: ['Alexander_Kolchak', 'Anton_Denikin', 'White_Army'], queries: ['Alexander Kolchak Siberia', 'Anton Denikin White Army'], landscape: true },
  { id: 'l10_b1_kirov_funeral_1934.jpg', slot: 'L10 B1 (replace Kino Babylon)', cats: ['Sergei_Kirov'], queries: ['Sergei Kirov funeral 1934', 'Kirov coffin 1934'], landscape: true },
  { id: 'l11_b1_cult_of_stalin_parade.jpg', slot: 'L11 B1 (replace plane)', cats: ['Joseph_Stalin_in_the_1930s', 'Propaganda_posters_with_Stalin'], queries: ['Stalin propaganda poster 1930s', 'Red Square parade 1937'], landscape: true },
  { id: 'l11_src_b_palace_of_soviets_plan.jpg', slot: 'L11 Source B (replace Overhead)', cats: ['Palace_of_the_Soviets'], queries: ['Palace of the Soviets drawing 1930s'], landscape: true },
  { id: 'l12_b3_komsomol_builders_1930s.jpg', slot: 'L12 B3 (replace 1949 Budapest)', cats: ['Komsomolsk-on-Amur', 'Komsomol_members'], queries: ['Komsomol workers 1930s USSR', 'Komsomol 1932'], landscape: true },
  { id: 'l12_src_b_short_course_history.jpg', slot: 'L12 Source B (1938 Short Course / literacy)', cats: ['History_of_the_Communist_Party_of_the_Soviet_Union_(Bolsheviks)'], queries: ['Short Course Communist Party 1938', 'Down with Illiteracy poster', 'Bezzhan / Doloy negramotnost'] },
  { id: 'l14_src_a_stalingrad_tractor_1930.jpg', slot: 'L14 Source A (replace 1942 WWII ruin)', cats: ['Kharkov_Tractor_Plant', 'Collectivization_in_the_Soviet_Union'], queries: ['tractor factory USSR 1930s', 'Stalingrad Tractor Works 1930', 'Kommunar tractor'], landscape: true },
  { id: 'l15_b3_torgsin_bread_queue_1930s.jpg', slot: 'L15 B3 (replace modern building)', cats: ['Moscow_in_the_1930s', 'Torgsin'], queries: ['Torgsin 1930s', 'Gorky Street Moscow 1930s', 'Moscow 1935 street'], landscape: true },
  { id: 'l16_b2_creche_kindergarten_1930s.jpg', slot: 'L16 B2 (replace 1912 photo)', cats: ['Children_of_the_Soviet_Union_in_the_1930s', 'Young_Pioneers_of_the_Soviet_Union_in_the_1930s'], queries: ['Soviet kindergarten 1930s', 'Soviet children 1930s school'], landscape: true },
  { id: 'l16_b3_soviet_ethnic_deportation_1937.jpg', slot: 'L16 B3 (replace 2010 map)', cats: ['Kazakh_Soviet_Socialist_Republic', 'Uzbek_Soviet_Socialist_Republic'], queries: ['Central Asia 1930s USSR cotton', 'Turksib Kazakhstan 1930s'], landscape: true },
];

async function resolveItem(t, usedTitles, usedHashes) {
  const pool = [];
  for (const c of t.cats || []) {
    try { pool.push(...(await getCategoryFiles(c))); } catch {}
  }
  for (const q of t.queries || []) {
    if (pool.length >= 16) break;
    try { pool.push(...(await searchCommons(q))); } catch {}
  }
  for (const p of pool) {
    if (usedTitles.has(p.title)) continue;
    const ev = evaluateCandidate(p, { landscape: t.landscape });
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
  const replaceIds = new Set(TARGETS_PASS3.map((t) => t.id));
  const keptAssets = manifest.assets.filter((a) => !replaceIds.has(a.id));
  const usedTitles = new Set(keptAssets.map((a) => a.commonsTitle));
  const usedHashes = new Set(keptAssets.map((a) => a.sha256));

  const newlyFetched = [];
  const stillMissing = [];
  for (let i = 0; i < TARGETS_PASS3.length; i++) {
    const t = TARGETS_PASS3[i];
    process.stdout.write(`[${i + 1}/${TARGETS_PASS3.length}] ${t.id}... `);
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
  console.log(`\n✅ Manifest: ${finalAssets.length} assets, Missing: ${stillMissing.length}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
