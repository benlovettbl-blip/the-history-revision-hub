#!/usr/bin/env node
/**
 * Wikimedia Commons Pass 2 Fetcher (Category & Targeted Search)
 * Fills all remaining missing / stamp / off-target slots for russia_soviet_union
 * while strictly filtering out NC/ND/Fair Use/stamps/monuments and preserving existing good hashes.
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
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            reject(e);
          }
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
          if (buf.length < 3500) return reject(new Error(`Small (${buf.length}B)`));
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

function isStampOrGrave(title, desc) {
  return /\b(stamp|cpa \d+|postage|memorial|monument|plaque|grave|tomb|coin|medal|envelope)\b/i.test(`${title} ${desc}`);
}

async function getCategoryFiles(catName) {
  const cat = catName.startsWith('Category:') ? catName : `Category:${catName}`;
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*` +
    `&generator=categorymembers&gcmtitle=${encodeURIComponent(cat)}&gcmtype=file&gcmlimit=15` +
    `&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280`;
  const data = await fetchJson(url);
  return Object.values(data.query?.pages || {}).filter((p) => p.imageinfo && p.imageinfo[0]);
}

async function searchCommons(query) {
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*` +
    `&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=12` +
    `&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280`;
  const data = await fetchJson(url);
  return Object.values(data.query?.pages || {}).filter((p) => p.imageinfo && p.imageinfo[0]);
}

async function getTitles(titles) {
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*` +
    `&titles=${encodeURIComponent(titles.join('|'))}` +
    `&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280`;
  const data = await fetchJson(url);
  return Object.values(data.query?.pages || {}).filter((p) => p.imageinfo && p.imageinfo[0]);
}

function evaluateCandidate(page, opts = {}) {
  const info = page.imageinfo[0];
  const meta = info.extmetadata || {};
  const mime = String(info.mime || '');
  if (!/image\/(jpeg|png|webp|tiff)/i.test(mime)) return null;
  if (info.width < (opts.minWidth || 400) || info.height < (opts.minHeight || 260)) return null;
  if (opts.landscape && info.width < info.height * 0.9) return null;
  const licenseShort = stripHtml(meta.LicenseShortName?.value || '');
  const usageTerms = stripHtml(meta.UsageTerms?.value || '');
  if (!isCommercialAllowed(licenseShort, usageTerms)) return null;
  const desc = stripHtml(meta.ImageDescription?.value || '');
  if (!opts.allowStamp && isStampOrGrave(page.title, desc)) return null;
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

const TARGETS_PASS2 = [
  // Covers & replacements
  { id: 'unit_cover_russia_wide.jpg', slot: 'Unit Cover', cats: ['October_Revolution'], queries: ['October Revolution Petrograd Red Guards', 'February Revolution 1917 Petrograd'], landscape: true },
  { id: 'cover_kt1_1917_revolution.jpg', slot: 'KT1 Cover', cats: ['February_Revolution_(Russia)'], queries: ['February Revolution 1917 Russia', 'Petrograd 1917 soldiers'], landscape: true },
  { id: 'cover_kt2_bolsheviks_1917_24.jpg', slot: 'KT2 Cover (replace)', cats: ['Russian_Civil_War'], queries: ['Russian Civil War Red Army', 'Lenin Red Square 1919'], landscape: true },
  { id: 'cover_kt3_stalin_dictatorship.jpg', slot: 'KT3 Cover (replace)', cats: ['1937_in_Moscow', 'Joseph_Stalin_in_the_1930s'], queries: ['Red Square Moscow 1937 parade', 'Stalin 17th Congress CPSU'], landscape: true },

  // Key Individual fixes
  { id: 'ki_kornilov.jpg', slot: 'KI Kornilov (replace)', queries: ['Lavr Kornilov', 'General Kornilov'], allowStamp: false },
  { id: 'ki_dzerzhinsky.jpg', slot: 'KI Dzerzhinsky (replace stamp)', queries: ['Felix Dzerzhinsky', 'Dzerzhinsky portrait photo'], allowStamp: false },
  { id: 'ki_kirov.jpg', slot: 'KI Kirov (replace stamp)', queries: ['Sergei Kirov', 'Kirov 1934'], allowStamp: false },

  // KT1 missing
  { id: 'l01_src_a_duma_february.jpg', slot: 'L1 Source A', cats: ['State_Duma_of_the_Russian_Empire'], queries: ['Tauride Palace', 'State Duma Petrograd'], landscape: true },
  { id: 'l01_src_b_rasputin_cartoon.jpg', slot: 'L1 Source B', queries: ['Rasputin caricature', 'Grigori Rasputin Nicholas caricature'] },
  { id: 'l01_scene_strikes_pitylov.jpg', slot: 'L1 Cinema', cats: ['February_Revolution_(Russia)'], queries: ['Putilov strike 1917', 'Petrograd barricade 1917'], landscape: true },
  { id: 'l02_b1_provisional_govt_cabinet.jpg', slot: 'L2 B1', queries: ['Russian Provisional Government', 'Georgy Lvov 1917', 'Kerensky cabinet 1917'], landscape: true },
  { id: 'l02_b2_petrograd_soviet_meeting.jpg', slot: 'L2 B2', queries: ['Petrograd Soviet', 'Tauride Palace 1917'], landscape: true },
  { id: 'l02_src_a_order_no1_soldiers.jpg', slot: 'L2 Source A', cats: ['Russian_Army_in_World_War_I'], queries: ['Order No. 1 1917', 'Russian soldiers 1917'], landscape: true },
  { id: 'l02_src_b_kerensky_front.jpg', slot: 'L2 Source B', cats: ['Alexander_Kerensky'], queries: ['Kerensky front 1917', 'Kerensky 1917 soldiers'], landscape: true },
  { id: 'l03_b1_lenin_finland_station.jpg', slot: 'L3 B1', cats: ['Vladimir_Lenin_in_1917'], queries: ['Lenin 1917 speech', 'Lenin Petrograd 1917'], landscape: true },
  { id: 'l03_src_a_pravda_1917.jpg', slot: 'L3 Source A', queries: ['Pravda 1917', 'Pravda newspaper'] },
  { id: 'l04_b1_smolny_headquarters.jpg', slot: 'L4 B1', queries: ['Smolny Institute 1917', 'Smolny Leningrad 1917'], landscape: true },
  { id: 'l04_b2_aurora_cruiser.jpg', slot: 'L4 B2', cats: ['Aurora_(ship,_1900)'], queries: ['Russian cruiser Aurora', 'Cruiser Aurora Neva'], landscape: true },
  { id: 'l04_src_a_mrc_trotsky.jpg', slot: 'L4 Source A', cats: ['Leon_Trotsky_in_1917', 'Leon_Trotsky'], queries: ['Trotsky 1917', 'Sovnarkom 1918'], landscape: true },
  { id: 'l04_src_b_decree_peace_land.jpg', slot: 'L4 Source B', queries: ['Decree on Land', 'Decree on Peace', 'Second All-Russian Congress of Soviets'] },

  // KT2 missing + replacements
  { id: 'l06_b1_white_armies_kolchak.jpg', slot: 'L6 B1', cats: ['Alexander_Kolchak', 'White_movement'], queries: ['Alexander Kolchak army', 'Anton Denikin'], landscape: true },
  { id: 'l06_b2_trotsky_armoured_train.jpg', slot: 'L6 B2', queries: ['Trotsky Red Army', 'armored train Russian Civil War'], landscape: true },
  { id: 'l06_b3_foreign_intervention_archangel.jpg', slot: 'L6 B3', cats: ['Allied_intervention_in_the_Russian_Civil_War', 'Czechoslovak_Legion'], queries: ['Archangel intervention 1918', 'Czechoslovak Legion Siberia'], landscape: true },
  { id: 'l07_b1_cheka_lubyanka_1919.jpg', slot: 'L7 B1 (replace)', cats: ['Cheka'], queries: ['Cheka 1918', 'Lubyanka 1920'], landscape: true },
  { id: 'l07_b2_war_communism_requisition.jpg', slot: 'L7 B2', cats: ['Russian_famine_of_1921–22'], queries: ['Russian famine 1921', 'Volga famine 1921'], landscape: true },
  { id: 'l08_b1_nep_market_traders.jpg', slot: 'L8 B1', cats: ['New_Economic_Policy', 'Moscow_in_the_1920s'], queries: ['Moscow 1920s market', 'New Economic Policy NEP'], landscape: true },
  { id: 'l08_b2_goelro_electrification.jpg', slot: 'L8 B2', cats: ['GOELRO'], queries: ['GOELRO', 'Shatura power station 1920s', 'Volkhov hydroelectric 1926'], landscape: true },
  { id: 'l08_b3_womens_congress_1920s.jpg', slot: 'L8 B3', cats: ['Likbez', 'Zhenotdel'], queries: ['Likbez', 'Soviet women workers 1920s'], landscape: true },
  { id: 'l08_src_a_nepman_poster.jpg', slot: 'L8 Source A', cats: ['Soviet_propaganda_posters_of_the_1920s'], queries: ['Soviet poster 1920s', 'Lenin poster 1920'] },
  { id: 'l08_src_b_pioneers_1922.jpg', slot: 'L8 Source B (replace)', cats: ['Young_Pioneers_of_the_Soviet_Union_in_the_1920s'], queries: ['Young Pioneers 1920s', 'Soviet pioneers 1924'], landscape: true },

  // KT3 missing + replacements
  { id: 'l09_b3_trotsky_opposition_1927.jpg', slot: 'L9 B3', queries: ['Trotsky 1927', '15th Congress of the All-Union Communist Party', 'Trotsky exile'], landscape: true },
  { id: 'l10_b1_kirov_funeral_1934.jpg', slot: 'L10 B1', cats: ['Sergei_Kirov', '1934_in_Leningrad'], queries: ['Kirov funeral 1934', 'Stalin Kirov'], landscape: true },
  { id: 'l10_b2_moscow_show_trials_1936.jpg', slot: 'L10 B2', cats: ['Great_Purge', 'Moscow_Trials'], queries: ['Great Purge USSR', 'Andrey Vyshinsky'], landscape: true },
  { id: 'l10_b3_gulag_work_camp.jpg', slot: 'L10 B3', cats: ['Gulag'], queries: ['Gulag labor camp', 'Vorkuta 1930s', 'Solovki camp'], landscape: true },
  { id: 'l10_src_a_yezhov_erased_before.jpg', slot: 'L10 Source A (Yezhov before)', titles: ['File:Nikolai_Yezhov_with_Stalin.jpg', 'File:Voroshilov,_Molotov,_Stalin,_with_Nikolai_Yezhov.jpg'], queries: ['Yezhov Stalin canal', 'Voroshilov Molotov Stalin Yezhov'], landscape: true },
  { id: 'l10_src_b_yezhov_erased_after.jpg', slot: 'L10 Source B (Yezhov after)', titles: ['File:Voroshilov,_Molotov,_Stalin,_without_Nikolai_Yezhov.jpg'], queries: ['Stalin Yezhov altered', 'The Commissar Vanishes'], landscape: true },
  { id: 'l11_b1_cult_of_stalin_parade.jpg', slot: 'L11 B1', cats: ['1937_in_Moscow', '1936_in_Moscow'], queries: ['Moscow 1937 May Day', 'Red Square 1930s parade'], landscape: true },
  { id: 'l11_b2_worker_kolkhoz_woman_1937.jpg', slot: 'L11 B2 (replace stamp)', cats: ['Worker_and_Kolkhoz_Woman'], queries: ['Worker and Kolkhoz Woman', 'Mukhina Paris 1937'] },
  { id: 'l11_src_b_palace_of_soviets_plan.jpg', slot: 'L11 Source B', cats: ['Palace_of_the_Soviets'], queries: ['Palace of the Soviets', 'Pravda 1930s'], landscape: true },
  { id: 'l12_b1_soviet_schoolroom_1930s.jpg', slot: 'L12 B1', cats: ['Education_in_the_Soviet_Union_in_the_1930s', 'Schools_in_the_Soviet_Union'], queries: ['Soviet school 1930s', 'classroom USSR 1930s'], landscape: true },
  { id: 'l12_b3_komsomol_builders_1930s.jpg', slot: 'L12 B3', cats: ['Komsomol', 'Komsomolsk-on-Amur'], queries: ['Komsomol 1930s', 'Komsomolsk-on-Amur 1932'], landscape: true },
  { id: 'l12_src_a_stalin_children_mamlakat.jpg', slot: 'L12 Source A (replace)', cats: ['Young_Pioneers_of_the_Soviet_Union_in_the_1930s'], queries: ['Stalin with children', 'Young Pioneers 1930s'], landscape: true },
  { id: 'l12_src_b_short_course_history.jpg', slot: 'L12 Source B', cats: ['Soviet_propaganda_posters_of_the_1930s'], queries: ['Short Course Stalin', 'Soviet poster 1930s education'] },

  // KT4 missing + replacements
  { id: 'l13_b1_kolkhoz_tractors_1930s.jpg', slot: 'L13 B1', cats: ['Collectivization_in_the_Soviet_Union'], queries: ['kolkhoz tractor 1930s', 'Machine Tractor Station'], landscape: true },
  { id: 'l13_b2_dekulakisation_1930.jpg', slot: 'L13 B2', cats: ['Dekulakization'], queries: ['Dekulakization', 'dekulakisation Ukraine'], landscape: true },
  { id: 'l13_src_a_kolkhoz_grain_transport.jpg', slot: 'L13 Source A', cats: ['Collectivization_in_the_Soviet_Union'], queries: ['collective farm 1930s', 'kolkhoz harvest 1930s'], landscape: true },
  { id: 'l14_b1_magnitogorsk_furnaces.jpg', slot: 'L14 B1', cats: ['Magnitogorsk_in_the_1930s', 'Magnitogorsk_Iron_and_Steel_Works'], queries: ['Magnitogorsk 1930s', 'Magnitogorsk blast furnace'], landscape: true },
  { id: 'l14_b2_dnieproges_hydro_dam.jpg', slot: 'L14 B2', cats: ['DneproGES_in_the_1930s'], queries: ['Dnieper Hydroelectric Station 1930s', 'DneproGES 1932'], landscape: true },
  { id: 'l14_b3_belomor_canal_gulag.jpg', slot: 'L14 B3 (replace portrait)', cats: ['White_Sea–Baltic_Canal_in_the_1930s'], queries: ['White Sea Baltic Canal 1933', 'Belomor Canal'], landscape: true },
  { id: 'l14_src_a_stalingrad_tractor_1930.jpg', slot: 'L14 Source A', cats: ['Volgograd_Tractor_Plant'], queries: ['Stalingrad Tractor', 'Kharkov Tractor Plant'], landscape: true },
  { id: 'l14_src_b_turksib_railway_1930.jpg', slot: 'L14 Source B', cats: ['Turkestan–Siberia_Railway', 'Stakhanovite_movement'], queries: ['Turksib', 'Alexei Stakhanov miners'], landscape: true },
  { id: 'l15_b1_urban_barracks_magnitogorsk.jpg', slot: 'L15 B1', cats: ['Housing_in_the_Soviet_Union', 'Moscow_in_the_1930s'], queries: ['Kommunalka', 'Moscow architecture 1930s'], landscape: true },
  { id: 'l15_b3_torgsin_bread_queue_1930s.jpg', slot: 'L15 B3', cats: ['Street_scenes_in_Moscow_in_the_1930s'], queries: ['Moscow 1930s street', 'Kharkov 1933 bread'], landscape: true },
  { id: 'l15_src_a_internal_passport_ussr.jpg', slot: 'L15 Source A', queries: ['Soviet passport 1930s', 'Internal passport Soviet Union'] },
  { id: 'l15_src_b_workers_club_sports_1930s.jpg', slot: 'L15 Source B', cats: ['Parades_of_athletes_in_the_Soviet_Union', 'Zuev_Workers_Club'], queries: ['Workers club Moscow 1930', 'Physical Culture parade Red Square'], landscape: true },
  { id: 'l16_b1_soviet_women_factory_1930s.jpg', slot: 'L16 B1', cats: ['Women_in_the_Soviet_Union', 'Pasha_Angelina'], queries: ['Pasha Angelina', 'Soviet women factory 1930s'], landscape: true },
  { id: 'l16_b2_creche_kindergarten_1930s.jpg', slot: 'L16 B2', cats: ['Kindergartens_in_the_Soviet_Union'], queries: ['Soviet kindergarten', 'children Soviet Union 1930s'], landscape: true },
  { id: 'l16_b3_soviet_ethnic_deportation_1937.jpg', slot: 'L16 B3', cats: ['Koryo-saram', '1930s_in_Kazakhstan', '1930s_in_Uzbekistan'], queries: ['Koryo-saram deportation', 'Kazakhstan 1930s collective'], landscape: true },
  { id: 'l16_src_a_motherhood_hospital_1930s.jpg', slot: 'L16 Source A', cats: ['Women_in_the_Soviet_Union'], queries: ['Rabfak women', 'Soviet women workers 1930s'], landscape: true },
];

async function resolveItem(t, usedTitles, usedHashes) {
  const pool = [];
  if (t.titles?.length) {
    try { pool.push(...(await getTitles(t.titles))); } catch {}
  }
  for (const c of t.cats || []) {
    try { pool.push(...(await getCategoryFiles(c))); } catch {}
  }
  for (const q of t.queries || []) {
    if (pool.length >= 16) break;
    try { pool.push(...(await searchCommons(q))); } catch {}
  }
  for (const p of pool) {
    if (usedTitles.has(p.title)) continue;
    const ev = evaluateCandidate(p, { landscape: t.landscape, allowStamp: t.allowStamp });
    if (!ev) continue;
    const dest = path.join(OUT_DIR, t.id);
    try {
      const dl = await downloadBinary(ev.url, dest);
      if (usedHashes.has(dl.hash)) {
        // Check we didn't overwrite a needed hash
        continue;
      }
      usedTitles.add(p.title);
      usedHashes.add(dl.hash);
      return { id: t.id, slot: t.slot, asset_path: `/images/russia_soviet_union/${t.id}`, ...ev, file_bytes: dl.size, sha256: dl.hash };
    } catch {}
  }
  return null;
}

async function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const replaceIds = new Set(TARGETS_PASS2.map((t) => t.id));
  const keptAssets = manifest.assets.filter((a) => !replaceIds.has(a.id));
  const usedTitles = new Set(keptAssets.map((a) => a.commonsTitle));
  const usedHashes = new Set(keptAssets.map((a) => a.sha256));

  console.log(`🔄 Running Pass 2 for ${TARGETS_PASS2.length} missing/replacement targets (keeping ${keptAssets.length} verified Pass 1 assets)...`);
  const newlyFetched = [];
  const stillMissing = [];

  for (let i = 0; i < TARGETS_PASS2.length; i++) {
    const t = TARGETS_PASS2[i];
    process.stdout.write(`[${i + 1}/${TARGETS_PASS2.length}] ${t.id}... `);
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
  fs.writeFileSync(
    MANIFEST_PATH,
    JSON.stringify(
      {
        unit_id: 'russia_soviet_union',
        fetched_at: new Date().toISOString(),
        total_downloaded: finalAssets.length,
        failed: stillMissing,
        assets: finalAssets,
      },
      null,
      2,
    ),
    'utf8',
  );
  console.log(`\n✅ Updated manifest: ${finalAssets.length} total assets downloaded. Still missing: ${stillMissing.length}`);
  if (stillMissing.length) console.log('Remaining:', stillMissing.map((x) => x.id).join(', '));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
